import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const index = JSON.parse(
      readFileSync(resolve(process.cwd(), 'knowledge/index.json'), 'utf8')
    ) as { chunks?: unknown[]; model?: string };
    if (!index.chunks?.length) {
      return res.status(503).json({ status: 'not_ready', indexed_chunks: 0, embedding_model: index.model ?? null, detail: 'Knowledge index is empty. Generate and commit knowledge/index.json.' });
    }
    return res.status(200).json({
      status: 'ok',
      service: 'portfolio-rag',
      indexed_chunks: index.chunks?.length ?? 0,
      embedding_model: index.model ?? null
    });
  } catch {
    return res.status(503).json({
      status: 'not_ready',
      detail: 'Knowledge index is missing or invalid. Run npm run index:knowledge locally, commit knowledge/index.json, and redeploy.'
    });
  }
}
