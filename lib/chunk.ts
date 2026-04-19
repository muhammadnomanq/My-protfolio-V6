/**
 * Split text into overlapping chunks suitable for embedding.
 * Approximate tokens by word count (1 token ≈ 0.75 words, so we use word-count as a conservative proxy).
 */
export function chunkText(
  text: string,
  opts: { chunkSize?: number; overlap?: number } = {}
): string[] {
  const chunkSize = opts.chunkSize ?? 220; // words per chunk (~300 tokens)
  const overlap = opts.overlap ?? 40;

  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const words = cleaned.split(' ');
  const chunks: string[] = [];
  let i = 0;
  while (i < words.length) {
    const slice = words.slice(i, i + chunkSize).join(' ');
    if (slice.trim().length > 0) chunks.push(slice);
    if (i + chunkSize >= words.length) break;
    i += chunkSize - overlap;
  }
  return chunks;
}

/** Cosine similarity between two equal-length vectors. */
export function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}
