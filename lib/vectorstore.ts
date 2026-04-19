import { cosine } from './chunk';

export type Doc = {
  id: string;
  text: string;
  embedding: number[];
  meta?: Record<string, any>;
};

/**
 * Tiny in-memory vector store with a FAISS-like surface.
 * Stores are keyed by sessionId so multiple users don't collide.
 * Swap this file for a Pinecone/Qdrant adapter later without touching callers.
 */
class MemoryVectorStore {
  private stores = new Map<string, Doc[]>();
  private lastTouched = new Map<string, number>();
  private readonly TTL_MS = 1000 * 60 * 60; // 1 hour

  private sweep() {
    const now = Date.now();
    for (const [k, t] of this.lastTouched.entries()) {
      if (now - t > this.TTL_MS) {
        this.stores.delete(k);
        this.lastTouched.delete(k);
      }
    }
  }

  upsert(sessionId: string, docs: Doc[]) {
    this.sweep();
    this.stores.set(sessionId, docs);
    this.lastTouched.set(sessionId, Date.now());
  }

  has(sessionId: string) {
    return this.stores.has(sessionId);
  }

  size(sessionId: string) {
    return this.stores.get(sessionId)?.length ?? 0;
  }

  search(sessionId: string, queryVec: number[], topK = 4): Doc[] {
    this.lastTouched.set(sessionId, Date.now());
    const docs = this.stores.get(sessionId);
    if (!docs || docs.length === 0) return [];
    const scored = docs.map((d) => ({ d, s: cosine(queryVec, d.embedding) }));
    scored.sort((a, b) => b.s - a.s);
    return scored.slice(0, topK).map((x) => x.d);
  }

  clear(sessionId: string) {
    this.stores.delete(sessionId);
    this.lastTouched.delete(sessionId);
  }
}

// Reuse across hot reloads in dev
declare global {
  // eslint-disable-next-line no-var
  var __smarthire_vstore: MemoryVectorStore | undefined;
}

export const vectorStore: MemoryVectorStore =
  globalThis.__smarthire_vstore || new MemoryVectorStore();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__smarthire_vstore = vectorStore;
}
