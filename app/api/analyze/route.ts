import { NextRequest, NextResponse } from 'next/server';
import { chat } from '@/lib/openai';
import { CV_ANALYZER_SYSTEM, buildCvAnalyzerUserPrompt } from '@/lib/prompts';
import { extractJson } from '@/lib/utils';

export const runtime = 'nodejs';
export const maxDuration = 45;

/**
 * POST /api/analyze
 * body: { cvText: string, jobDescription: string }
 * Returns: structured analysis JSON (see lib/prompts.ts for schema)
 */
export async function POST(req: NextRequest) {
  try {
    const { cvText, jobDescription } = await req.json();
    if (!cvText || !jobDescription) {
      return NextResponse.json(
        { error: 'cvText and jobDescription are required' },
        { status: 400 }
      );
    }
    if (cvText.length < 80 || jobDescription.length < 40) {
      return NextResponse.json(
        { error: 'Inputs are too short to analyze.' },
        { status: 400 }
      );
    }

    const raw = await chat({
      system: CV_ANALYZER_SYSTEM,
      user: buildCvAnalyzerUserPrompt({ cvText, jobDescription }),
      temperature: 0.1,
      json: true,
    });

    const parsed = extractJson<Record<string, any>>(raw);
    if (!parsed) {
      return NextResponse.json(
        { error: 'Model returned unparseable output', raw },
        { status: 502 }
      );
    }

    return NextResponse.json({ analysis: parsed });
  } catch (err: any) {
    console.error('[analyze]', err);
    return NextResponse.json(
      { error: err?.message || 'Analysis failed' },
      { status: 500 }
    );
  }
}
