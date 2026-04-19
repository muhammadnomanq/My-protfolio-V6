import { NextRequest, NextResponse } from 'next/server';
import { embedMany, chat } from '@/lib/openai';
import { chunkText, cosine } from '@/lib/chunk';
import { CV_CHATBOT_SYSTEM, buildCvChatUserPrompt } from '@/lib/prompts';

export const runtime = 'nodejs';
export const maxDuration = 30;

/**
 * POST /api/chat
 * body: { cvText: string, question: string }
 * Returns: { answer, sources }
 *
 * Stateless retrieval-augmented answer. The client passes the full CV text
 * (already held in React state from the upload step) on every turn, and the
 * route performs chunking, embedding, and top-K cosine retrieval inline.
 *
 * Why stateless: Next.js API routes run as independent serverless functions
 * on Vercel. Any in-memory session store (Map, singleton, globalThis) does
 * not survive the boundary between invocations, which is why the previous
 * sessionId-based design produced "session not found" errors in production.
 * Making this endpoint stateless mirrors /api/analyze and /api/presence,
 * both of which work correctly for the same reason.
 */
export async function POST(req: NextRequest) {
  try {
    const { cvText, question } = await req.json();

    if (!cvText || typeof cvText !== 'string') {
      return NextResponse.json(
        { error: 'cvText is required. Please upload a CV first.' },
        { status: 400 }
      );
    }
    if (!question || typeof question !== 'string') {
      return NextResponse.json(
        { error: 'question is required.' },
        { status: 400 }
      );
    }
    if (cvText.length < 40) {
      return NextResponse.json(
        { error: 'CV text is too short to answer questions about.' },
        { status: 400 }
      );
    }

    // 1. Chunk the CV (cheap, local).
    const chunks = chunkText(cvText, { chunkSize: 220, overlap: 40 });
    if (chunks.length === 0) {
      return NextResponse.json(
        { error: 'Could not split CV into searchable chunks.' },
        { status: 422 }
      );
    }

    // 2. Embed chunks + question in a single batched call.
    const vectors = await embedMany([...chunks, question]);
    const chunkVecs = vectors.slice(0, chunks.length);
    const qVec = vectors[vectors.length - 1];

    // 3. Cosine-rank and pick top 4.
    const scored = chunks.map((text, i) => ({
      text,
      score: cosine(qVec, chunkVecs[i]),
      id: `c-${i}`,
    }));
    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 4);

    // 4. Feed top chunks into the CV chatbot prompt.
    const answer = await chat({
      system: CV_CHATBOT_SYSTEM,
      user: buildCvChatUserPrompt({
        question,
        contextChunks: top.map((t) => t.text),
      }),
      temperature: 0.1,
    });

    return NextResponse.json({
      answer: answer.trim() || 'Not found in CV.',
      sources: top.map((t, i) => ({
        id: t.id,
        rank: i + 1,
        preview: t.text.slice(0, 220),
      })),
    });
  } catch (err: any) {
    console.error('[chat]', err);
    return NextResponse.json(
      { error: err?.message || 'Chat failed' },
      { status: 500 }
    );
  }
}
