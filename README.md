# Chirag Agrawal — Applied AI Engineering Portfolio

A technical-editorial portfolio with a resume- and project-grounded RAG assistant.

## Featured work

- **Aura** — AI video assistant with a React + TypeScript frontend, FastAPI backend, transcription and extraction pipeline, and transcript-grounded question answering.
- **Draftwise** — multi-agent LinkedIn post generator and reviewer workflow built with Python, Streamlit and LangGraph.
- **Experience** — Forward Deployed Engineer Intern at UnifyApps (Jan–May 2026), including delivery across three Swiggy use cases and data enrichment work over 600K+ records.

## Architecture

```text
React + Vite portfolio
        |
        | POST /api/chat
        v
FastAPI backend
        |
        +--> Sentence Transformers embeddings
        |
        +--> ChromaDB vector retrieval
        |       - resume.md
        |       - projects.md
        |
        v
Groq chat completion
        |
        v
Grounded answer + retrieved source references
```

The backend chunks the curated resume and project knowledge documents, embeds them with `sentence-transformers/all-MiniLM-L6-v2`, stores vectors in ChromaDB, retrieves the top relevant chunks for each question, and passes only that retrieved context to the Groq model. Responses include source labels. The prompt instructs the model not to invent details and not to reveal personal phone/email details.

## Run the frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL=http://localhost:8000` in the frontend environment.

## Run the backend

Python 3.11 is recommended.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Add your GROQ_API_KEY to backend/.env
uvicorn app.main:app --reload --port 8000
```

The first backend start downloads the embedding model and indexes the knowledge files. The API exposes:

- `GET /health` — service and indexed chunk status.
- `POST /api/chat` — accepts `{"question":"..."}`, returns `answer` and retrieved `sources`.

## Deploy

A root-level `render.yaml` configures the Docker-based FastAPI service. Create the Render service from the repository, set `GROQ_API_KEY`, and replace the CORS origin with the actual Vercel domain. Then set `VITE_API_URL` in Vercel to the deployed Render service URL and redeploy the frontend.

The vector index is rebuilt from the Markdown knowledge sources at service startup. The default Chroma path is ephemeral; add a persistent disk and set `CHROMA_PATH` to its mount path if you want to retain the index between restarts.

## Security and limitations

- Never commit API keys. Configure `GROQ_API_KEY` as a Render secret.
- The searchable resume knowledge file intentionally omits personal phone and email details.
- The assistant is grounded in the resume and the two curated project documents; it does not browse the web or inspect GitHub live at query time.
- Review CORS origins before deployment. The Render Blueprint contains a placeholder Vercel domain that must be replaced.
