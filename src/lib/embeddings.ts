import { pipeline } from '@huggingface/transformers';

const MODEL = 'Xenova/all-MiniLM-L6-v2';
let extractorPromise: ReturnType<typeof pipeline> | undefined;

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
  });
  const vector = output.tolist()[0] as number[];
  if (vector.length !== 384) {
    throw new Error('The local embedding model returned an unexpected vector size.');
  }
  return vector;
}
