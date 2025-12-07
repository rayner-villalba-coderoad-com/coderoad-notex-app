import express, { Express, Request, Response } from 'express';
import { Firestore } from '@google-cloud/firestore';
import cors from 'cors';
import dotenv from 'dotenv';

// Load env vars
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 9999;

// --- CONFIGURATION ---
// This automatically finds credentials via "Application Default Credentials"
// 1. Local: Looks for 'gcloud auth application-default login'
// 2. Cloud: Uses the server's Service Account
const firestore = new Firestore({
  projectId: process.env.PROJECT_ID,
  databaseId: process.env.DATABASE_ID, // Not needed for Firestore in Native mode
}); 

const NOTES_COLLECTION = 'notes';

// --- INTERFACE (Replaces Mongoose Model) ---
interface INote {
  id?: string;
  title: string;
  description: string;
  createdAt: Date;
}

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// --- ROUTES ---

// 1. GET all notes
app.get('/api/notes', async (req: Request, res: Response) => {
  try {
    const snapshot = await firestore.collection(NOTES_COLLECTION)
      .orderBy('createdAt', 'desc')
      .get();

    // Map documents to an array and include the ID
    const notes = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(notes);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 2. GET a single note by ID
app.get('/api/notes/:id', async (req: Request, res: Response) => {
  try {
    const docRef = firestore.collection(NOTES_COLLECTION).doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    res.json({ id: doc.id, ...doc.data() });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 3. CREATE a new note
app.post('/api/notes', async (req: Request, res: Response) => {
  const { title, description } = req.body;

  if (!title || !description) {
     res.status(400).json({ message: 'Title and description are required' });
     return;
  }

  try {
    // We must manually create the timestamp object
    const noteData = {
      title,
      description,
      createdAt: new Date() // Firestore stores this as a Timestamp type
    };

    console.log('Creating note with data:', noteData);

    const docRef = await firestore.collection(NOTES_COLLECTION).add(noteData);
    console.log(docRef);
    // Return the ID and the data we just saved
    res.status(201).json({ id: docRef.id, ...noteData });
  } catch (error: any) {
    console.error('Error creating note:', error);
    res.status(400).json({ message: error.message });
  }
});

// 4. UPDATE a note
app.put('/api/notes/:id', async (req: Request, res: Response) => {
  const { title, description } = req.body;
  const id = req.params.id;

  try {
    const docRef = firestore.collection(NOTES_COLLECTION).doc(id);
    
    // Transactional check: ensure it exists before updating
    // (Or you can just try update and catch the error, but this is cleaner for HTTP 404s)
    const doc = await docRef.get();
    if (!doc.exists) {
        res.status(404).json({ message: 'Note not found' });
        return;
    }

    const updates: any = {};
    if (title) updates.title = title;
    if (description) updates.description = description;

    // .update() only changes the fields provided
    await docRef.update(updates);

    // Get the fresh data to return to client
    const updatedDoc = await docRef.get();
    res.json({ id: updatedDoc.id, ...updatedDoc.data() });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 5. DELETE a note
app.delete('/api/notes/:id', async (req: Request, res: Response) => {
  try {
    const docRef = firestore.collection(NOTES_COLLECTION).doc(req.params.id);

    // Check existence first
    const doc = await docRef.get();
    if (!doc.exists) {
        res.status(404).json({ message: 'Note not found' });
        return;
    }

    await docRef.delete();
    res.json({ message: 'Note deleted successfully', id: req.params.id });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/health', (req: Request, res: Response) => {
  res.send('Welcome to the Notes API');
});

// --- SERVER START ---
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});