import { NextRequest, NextResponse } from 'next/server';
import { extractPdfText } from '@/lib/pdf';
import { chunkText } from '@/lib/chunk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * POST /api/upload
 * multipart/form-data: file = PDF
 * Returns: { sessionId, chunks, textLength, preview, fullText }
 *
 * Extracts text from a PDF and returns it to the client, which holds it in
 * React state and passes it back to /api/analyze, /api/presence, and
 * /api/chat on each call. This stateless design is required because
 * serverless functions do not share memory across invocations.
 *
 * `sessionId` is retained purely as a UI identifier for display purposes.
 */
export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    if (!file.type.includes('pdf')) {
      return NextResponse.json(
        { error: 'Only PDF files are supported.' },
        { status: 400 }
      );
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large (max 8 MB).' },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    const text = await extractPdfText(buffer);
    if (!text || text.length < 40) {
      return NextResponse.json(
        { error: 'Could not extract text. Is this a scanned/image PDF?' },
        { status: 422 }
      );
    }

    // Chunk once server-side so the client can display an accurate chunk count.
    // Actual embedding is deferred to /api/chat on demand (stateless).
    const chunks = chunkText(text, { chunkSize: 220, overlap: 40 });
    if (chunks.length === 0) {
      return NextResponse.json(
        { error: 'Empty CV after parsing.' },
        { status: 422 }
      );
    }

    const sessionId = crypto.randomUUID();

    return NextResponse.json({
      sessionId,
      chunks: chunks.length,
      textLength: text.length,
      preview: text.slice(0, 400),
      fullText: text, // client holds this and resends to analyzer/presence/chat
    });
  } catch (err: any) {
    console.error('[upload]', err);
    return NextResponse.json(
      { error: err?.message || 'Upload failed' },
      { status: 500 }
    );
  }
}
