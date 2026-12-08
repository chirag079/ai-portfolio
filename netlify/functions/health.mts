import { readFileSync } from "node:fs";
import { join } from "node:path";

export default async function handler(): Promise<Response> {
  try {
    const index = JSON.parse(
      readFileSync(join(import.meta.dirname, "../../knowledge/index.json"), "utf8")
    ) as { chunks?: unknown[]; model?: string };

    if (!index.chunks?.length) {
      return Response.json({
        status: "not_ready",
        indexed_chunks: 0,
        embedding_model: index.model ?? null,
        detail: "Knowledge index is empty. Generate and commit knowledge/index.json."
      }, { status: 503 });
    }

    return Response.json({
      status: "ok",
      service: "portfolio-rag",
      indexed_chunks: index.chunks.length,
      embedding_model: index.model ?? null
    });
  } catch {
    return Response.json({
      status: "not_ready",
      detail: "Knowledge index is missing or invalid. Check the committed knowledge/index.json."
    }, { status: 503 });
  }
}

export const config = {
  path: "/api/health",
  includedFiles: ["../../knowledge/index.json"]
};
