import 'dotenv/config';
import OpenAI from 'openai';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, basename } from 'node:path';

const MODEL = 'text-embedding-3-small';
const DIMENSIONS = 384;
const SOURCE_DIR = resolve('backend/knowledge');
const OUTPUT_DIR = resolve('knowledge');
const OUTPUT_FILE = resolve(OUTPUT_DIR, 'index.json');
const CHUNK_SIZE = 900;
const CHUNK_OVERLAP = 140;

function chunkText(text) {
  const paragraphs = text.split(/\n+/).map((part) => part.trim()).filter(Boolean);
  const chunks = [];
  let current = '';

  for (const paragraph of paragraphs) {
    if (!current || current.length + paragraph.length + 1 <= CHUNK_SIZE) {
      current = current ? `${current}\n${paragraph}` : paragraph;
      continue;
    }

    chunks.push(current);
    if (paragraph.length > CHUNK_SIZE) {
      let start = 0;
      while (start < paragraph.length) {
        const end = start + CHUNK_SIZE;
        chunks.push(paragraph.slice(Math.max(0, start - CHUNK_OVERLAP), end));
        start = end - CHUNK_OVERLAP;
      }
      current = '';
    } else {
      current = paragraph;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required to generate the knowledge index.');
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const files = (await (await import('node:fs/promises')).readdir(SOURCE_DIR))
    .filter((file) => file.endsWith('.md'))
    .sort();

  const chunks = [];
  for (const file of files) {
    const markdown = await readFile(resolve(SOURCE_DIR, file), 'utf8');
    const source = basename(file, '.md');
    const title = source.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    chunkText(markdown).forEach((text, chunk) => {
      chunks.push({ id: `${source}-${chunk}`, title, source, chunk, text });
    });
  }

  if (!chunks.length) throw new Error(`No Markdown knowledge files found in ${SOURCE_DIR}`);

  // Keep each embedding request small and deterministic.
  for (let start = 0; start < chunks.length; start += 64) {
    const batch = chunks.slice(start, start + 64);
    const result = await openai.embeddings.create({
      model: MODEL,
      dimensions: DIMENSIONS,
      input: batch.map((item) => item.text)
    });
    result.data.forEach((item, index) => {
      chunks[start + index].embedding = item.embedding;
    });
    console.log(`Embedded ${Math.min(start + batch.length, chunks.length)}/${chunks.length} chunks`);
  }

  await mkdir(OUTPUT_DIR, { recursive: true });
  await writeFile(
    OUTPUT_FILE,
    JSON.stringify({ model: MODEL, dimensions: DIMENSIONS, chunks }, null, 2) + '\n',
    'utf8'
  );
  console.log(`Wrote ${chunks.length} chunks to ${OUTPUT_FILE}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
