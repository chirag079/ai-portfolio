# Chirag Agrawal — Applied AI Engineering Portfolio

A technical-editorial portfolio with a resume- and project-grounded RAG assistant. The site and API are deployed together on Vercel; there is no separate Render service, ChromaDB process, or local embedding model running in production.

## Featured work

- **Aura** — AI video assistant with a React + TypeScript frontend, FastAPI backend, transcription and extraction pipeline, and transcript-grounded question answering.
- **Draftwise** — multi-agent LinkedIn post generator and reviewer workflow built with Python, Streamlit and LangGraph.
- **Experience** — Forward Deployed Engineer Intern at UnifyApps (Jan–May 2026), including delivery across three Swiggy use cases and data enrichment work over 600K+ records.

## RAG architecture

```text
React + Vite portfolio
        |
        | POST /api/chat (same Vercel deployment)
        v
Vercel Serverless Function (TypeScript)
        |
        +--> OpenAI text-embedding-3-small
        |       Query embedding
        |
        +--> Static JSON knowledge index
        |       Cosine similarity / top-k retrieval
        |       - Resume
        |       - Aura
        |       - Draftwise
        |
        v
Groq chat completion
        |
        v
Grounded answer + retrieved source references
```

The Markdown knowledge files remain in `backend/knowledge/`. Before deployment, the indexing script chunks those documents and creates embeddings with OpenAI's `text-embedding-3-small` model (384 dimensions). It writes the vectors and chunk text to `knowledge/index.json`. At request time, the Vercel function embeds only the visitor's question, performs cosine-similarity retrieval against the precomputed vectors, and sends the best matching context to Groq.

No Sentence Transformers, PyTorch, ChromaDB, or persistent vector database is loaded by the deployed function. The index is a small static JSON artifact. Document and query embeddings use the same OpenAI model and dimensions.

## Environment variables

Set these in Vercel Project Settings → Environment Variables:

- `OPENAI_API_KEY` — used by the build-time indexing script and for query embeddings at runtime.
- `GROQ_API_KEY` — used for answer generation.
- `GROQ_CHAT_MODEL` — optional; defaults to `openai/gpt-oss-120b`.

Do not prefix server secrets with `VITE_`; that would expose them to the browser. Never commit real API keys.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local `.env` file and add `OPENAI_API_KEY` and `GROQ_API_KEY`.

3. Generate the knowledge index:

   ```bash
   npm run index:knowledge
   ```

4. Run the Vercel development server (serves the Vite app and `/api/*` functions together):

   ```bash
   npm run dev:vercel
   ```

The regular `npm run dev` command starts only Vite; use `npm run dev:vercel` to test the API route locally.

## Deploy to Vercel

1. Import `chirag079/ai-portfolio` into Vercel.
2. Add `OPENAI_API_KEY` and `GROQ_API_KEY` to the Vercel project's environment variables (Preview and Production as needed).
3. Deploy. The `prebuild` script runs `npm run index:knowledge` and creates a fresh `knowledge/index.json` from the Markdown source files before the frontend build.
4. Check `/api/health` on the deployed domain. It should return `status: ok` and a non-zero `indexed_chunks` count.
5. Open Ask AI and try questions about the UnifyApps internship, Aura, and Draftwise.

If the source Markdown changes, the next Vercel deployment regenerates the index. The build needs access to the OpenAI API key because embeddings are regenerated during deployment.

## API

- `GET /api/health` — reports index readiness and indexed chunk count.
- `POST /api/chat` — accepts `{"question":"..." }` and returns `answer` plus retrieved `sources`.

## Security and limitations

- API keys stay in Vercel server-side environment variables and are never bundled into the frontend.
- The searchable resume knowledge file intentionally omits personal phone and email details.
- The assistant answers from the curated resume and project documents; it does not browse the web or inspect GitHub live at query time.
- This is a small static vector index, not a general-purpose vector database. It is intentionally sized for a personal portfolio knowledge base.
