# CodeRoad Cloud Bootcamp — Notes App (GCP)

This repository contains a small Notes application used for the CodeRoad Cloud Bootcamp exercises. It includes a frontend (Vite + React/TS) and a backend (Node/TypeScript) and is set up so the backend can be built into a Docker image and deployed to Google Cloud Run.

## Project layout

- `frontend/` — Vite React frontend. Build output is placed in `frontend/dist`.
- `backend/` — Node + TypeScript backend with a `Dockerfile` for containerization.

## Prerequisites

- Install the Google Cloud SDK: https://cloud.google.com/sdk/docs/install
- Install Docker: https://docs.docker.com/get-docker/
- Enable required GCP services in your project: Cloud Run, Artifact Registry (or Container Registry), and Cloud Build if you plan to use it.
- Authenticate with gcloud and set the project and region:

```bash
gcloud auth login
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud config set run/region us-central1
```

Replace `YOUR_GCP_PROJECT_ID` and `us-central1` with your project and preferred region.

## Backend: build Docker image and push to Artifact Registry (recommended)

This project uses a `Dockerfile` located in the `backend/` folder. Below are two common ways to build and push your image: using `docker` locally, or using `gcloud builds submit` (Cloud Build).

1) Using Docker locally + Artifact Registry

- Create an Artifact Registry Docker repository if you don't already have one:

```bash
gcloud artifacts repositories create notes-repo \
	--repository-format=docker \
	--location=us-central1 \
	--description="Docker repo for notes app"
```

- Configure Docker to authenticate with Artifact Registry (only needed once):

```bash
gcloud auth configure-docker us-central1-docker.pkg.dev
```

- From the repo root, build and tag the image (increment the tag for releases):

```bash
cd backend
docker build -t us-central1-docker.pkg.dev/YOUR_GCP_PROJECT_ID/notes-repo/notes-api:V1 .
```

- Push the image:

```bash
docker push us-central1-docker.pkg.dev/YOUR_GCP_PROJECT_ID/notes-repo/notes-api:V1
```

2) Using Cloud Build (no local Docker needed)

```bash
gcloud builds submit --tag us-central1-docker.pkg.dev/YOUR_GCP_PROJECT_ID/notes-repo/notes-api:V1 backend/
```

Both approaches produce the same container image in Artifact Registry. Adjust the region/host if you use a different Artifact Registry location (e.g. `europe-west1-docker.pkg.dev`).

## Deploying to Cloud Run

Once your container image is available in Artifact Registry, deploy to Cloud Run with `gcloud run deploy`.

Example command used in this project (fills in service account and allows unauthenticated access):

```bash
gcloud run deploy notes-api \
	--image us-central1-docker.pkg.dev/YOUR_GCP_PROJECT_ID/notes-repo/notes-api:V1 \
	--region us-central1 \
	--service-account notes-api-v2@YOUR_GCP_PROJECT_ID.iam.gserviceaccount.com \
	--allow-unauthenticated
```

- Replace `YOUR_GCP_PROJECT_ID` and the `--service-account` value as appropriate. If you don't need a custom service account you may omit the `--service-account` flag and Cloud Run will use the default compute service account.
- To restrict public access, remove `--allow-unauthenticated` and control IAM permissions instead.

## Frontend: build and serve

To build the frontend assets (Vite) locally:

```bash
cd frontend
npm install
npm run build
```

This produces static files in `frontend/dist`. If you want to serve the frontend from a static host (Cloud Storage + HTTP(S) Load Balancer) or deploy it behind Cloud Run, you can either:

- Upload `frontend/dist` to a GCS bucket and enable static website hosting;
- Or create a simple container that serves the `dist` folder (e.g., nginx) and deploy it to Cloud Run.

If you want an example `Dockerfile` to serve `dist` with nginx, ask and I'll add one.

## Helpful tips

- Use tags like `v1`, `v2`, or commit hashes for image tags to help with rollbacks.
- To view logs after deployment: `gcloud logs read --project=YOUR_GCP_PROJECT_ID --limit 50` or use the Cloud Console logs viewer.
- For CI/CD, use Cloud Build triggers to automatically build and push images on commits.

## Where to look in this repo

- Backend Dockerfile: `backend/Dockerfile`
- Backend sources: `backend/src` (or `backend` root depending on project structure)
- Frontend source: `frontend/src`

If you'd like, I can also:
- Add a sample `cloudbuild.yaml` for automated builds with Cloud Build,
- Add an example nginx `Dockerfile` to serve the frontend from Cloud Run,
- Or create a script to build, tag, push and deploy with one command.

---
Updated README with Docker + Cloud Run instructions.