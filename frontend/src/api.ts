const BASE_URL = import.meta.env.VITE_API_URL;

async function request(path: string, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw err;
  }
  
  return await res.json().catch(() => ({}));
}

export const getNotes = () => request('/api/notes');
export const getNote = (id: string) => request(`/api/notes/${id}`);
export const createNote = (note: { title: string; description: string }) => request('/api/notes', { method: 'POST', body: JSON.stringify(note) });
export const updateNote = (id: string, note: { title: string; description: string }) => request(`/api/notes/${id}`, { method: 'PUT', body: JSON.stringify(note) });
export const deleteNote = (id: string) => request(`/api/notes/${id}`, { method: 'DELETE' });