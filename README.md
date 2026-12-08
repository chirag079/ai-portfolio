# Chirag Agrawal — Applied AI Engineering Portfolio

A technical-editorial portfolio with a resume- and project-grounded RAG assistant. The site and API are deployed together on Vercel; no separate Render service, ChromaDB process, or paid embedding API is required.

## RAG architecture

```text
Curated Markdown sources (resume + projects)
        |
        | npm run index:knowledge (run locally)
        v
Transformers.js + all-MiniLM-L6-v2
        |
        v
knowledge/index.json (committed static vectors)

Visitor opens Ask AI and asks a question
        |
        v
Transformers.js in the browser (lazy-loaded)
        |
        | 384-dimensional query vector + question
        v
Vercel /api/chat
        |
        +--> Static JSON knowledge index
        |       Cosine similarity / top-5 retrieval
        |
        v
Groq chat completion
        |
        v
Grounded answer + retrieved source references
```

Both document and query embeddings use the same `Xenova/all-MiniLM-L6-v2` model with mean pooling and normalized 384-dimensional vectors. Document embeddings are generated locally and committed to the repository. Visitor query embeddings are generated in the browser using Transformers.js; the model is loaded only when Ask AI is used and is cached by the browser for later visits.

Vercel performs retrieval and answer generation only. It does not load PyTorch, Sentence Transformers, or an embedding model. No OpenAI API key or paid embedding request is used.

## Environment variables

Set these in Vercel Project Settings → Environment Variables:

- `GROQ_API_KEY` — used for answer generation.
- `GROQ_CHAT_MODEL` — optional; defaults to `openai/gpt-oss-120b`.

Do not prefix server secrets with `VITE_`; that would expose them to the browser. Never commit real API keys.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Generate or refresh the vector index locally:

   ```bash
   npm run index:knowledge
   ```

   The first run downloads the model files. The script runs locally and writes `knowledge/index.json`.

3. Commit the generated `knowledge/index.json` whenever the Markdown knowledge files change.

4. Create a local `.env` file with `GROQ_API_KEY`.

5. Run the Vercel development server:

   ```bash
   npm run dev:vercel
   ```

The regular `npm run dev` command starts only Vite; use `npm run dev:vercel` to test the API route locally.

## Deploy to Vercel

1. Import `chirag079/ai-portfolio` into Vercel.
2. Add `GROQ_API_KEY` to the Vercel project's environment variables (Preview and Production as needed).
3. Ensure the generated, non-empty `knowledge/index.json` is committed.
4. Deploy. Vercel builds the frontend and API without generating embeddings or downloading the model.
5. Check `/api/health` and test Ask AI with questions about the UnifyApps internship, Aura, and Draftwise.

Whenever you update `backend/knowledge/*.md`, run `npm run index:knowledge` locally and commit the regenerated index before deploying.

## API

- `GET /api/health` — reports index readiness and indexed chunk count.
- `POST /api/chat` — accepts `{"question":"...","embedding":[...]}` and returns `answer` plus retrieved `sources`.

## Security and limitations

- The Groq API key stays in Vercel server-side environment variables.
- Query text and its embedding are sent to the portfolio API; embedding inference itself runs on the visitor's device.
- The first Ask AI use downloads the embedding model from Hugging Face; subsequent visits can reuse the browser cache.
- The searchable resume knowledge file intentionally omits personal phone and email details.
- The assistant answers from curated resume and project documents; it does not browse the web or inspect GitHub live at query time.
- This is a small static vector index, not a general-purpose vector database. It is intentionally sized for a personal portfolio knowledge base.
