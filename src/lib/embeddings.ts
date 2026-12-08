import { pipeline } from '@huggingface/transformers';

const MODEL = 'Xenova/all-MiniLM-L6-v2';

// Keep the pipeline handle loosely typed: Transformers.js exposes a large
// overloaded pipeline union that TypeScript cannot represent in this context.
let extractorPromise: Promise<any> | undefined;

async function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = pipeline('feature-extraction', MODEL, {
      dtype: 'q8'
    });
  }
  return extractorPromise;
}

export async function embedText(text: string): Promise<number[]> {
  const extractor = await getExtractor();
  const output = await extractor(text, {
    pooling: 'mean',
    normalize: true
  }) as { tolist: () => number[][] };

  const vector = output.tolist()[0];
  if (!vector || vector.length !== 384) {
    throw new Error('The local embedding model returned an unexpected vector size.');
  }
  return vector;
}
