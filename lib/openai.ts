import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey && process.env.NODE_ENV !== 'development') {
  // eslint-disable-next-line no-console
  console.warn('[SmartHire] OPENAI_API_KEY is not set — AI routes will fail.');
}

export const openai = new OpenAI({ apiKey: apiKey || 'missing' });

export const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
export const EMBED_MODEL = process.env.OPENAI_EMBED_MODEL || 'text-embedding-3-small';

/** Batch embed a list of strings. Handles OpenAI's max batch size automatically. */
export async function embedMany(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];
  const BATCH = 96;
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    const slice = texts.slice(i, i + BATCH);
    const res = await openai.embeddings.create({
      model: EMBED_MODEL,
      input: slice,
    });
    for (const d of res.data) out.push(d.embedding as number[]);
  }
  return out;
}

/** Embed a single string. */
export async function embedOne(text: string): Promise<number[]> {
  const [v] = await embedMany([text]);
  return v;
}

/** Convenience chat wrapper. */
export async function chat(opts: {
  system: string;
  user: string;
  temperature?: number;
  json?: boolean;
}) {
  const res = await openai.chat.completions.create({
    model: CHAT_MODEL,
    temperature: opts.temperature ?? 0.2,
    response_format: opts.json ? { type: 'json_object' } : undefined,
    messages: [
      { role: 'system', content: opts.system },
      { role: 'user', content: opts.user },
    ],
  });
  return res.choices[0]?.message?.content || '';
}
