import { pipeline } from '@huggingface/transformers';
import { readFile, mkdir, writeFile, readdir } from 'node:fs/promises';
import { resolve, basename } from 'node:path';

// Keep this model identical to the browser-side query embedder.
// Rebuild the committed index whenever this pipeline changes.
const MODEL = 'Xenova/all-MiniLM-L6-v2';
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
  const files = (await readdir(SOURCE_DIR)).filter((file) => file.endsWith('.md')).sort();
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

  console.log(`Loading ${MODEL} locally to embed ${chunks.length} knowledge chunks...`);
  const extractor = await pipeline('feature-extraction', MODEL, { dtype: 'q8' });
  for (let start = 0; start < chunks.length; start += 16) {
    const batch = chunks.slice(start, start + 16);
    const output = await extractor(batch.map((item) => item.text), {
      pooling: 'mean',
      normalize: true
    });
    const vectors = output.tolist();
    vectors.forEach((embedding, index) => {
      if (embedding.length !== DIMENSIONS) throw new Error('Unexpected embedding dimensions from the model.');
      chunks[start + index].embedding = embedding;
    });
    console.log(`Embedded ${Math.min(start + batch.length, chunks.length)}/${chunks.length} chunks`);
  }

  await mkdir(OUTPUT_DIR, { recursive: true });
  await writeFile(OUTPUT_FILE, JSON.stringify({ model: MODEL, dimensions: DIMENSIONS, chunks }, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${chunks.length} chunks to ${OUTPUT_FILE}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
