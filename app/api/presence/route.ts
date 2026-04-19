import { NextRequest, NextResponse } from 'next/server';
import { chat } from '@/lib/openai';
import { getPresenceSnapshot } from '@/lib/github';
import { PRESENCE_ANALYZER_SYSTEM, buildPresenceUserPrompt } from '@/lib/prompts';
import { extractJson } from '@/lib/utils';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * POST /api/presence
 * body: { githubUsername: string, cvText?: string, linkedinText?: string }
 * Returns: { snapshot, analysis }
 */
export async function POST(req: NextRequest) {
  try {
    const { githubUsername, cvText = '', linkedinText = '' } = await req.json();
    if (!githubUsername) {
      return NextResponse.json(
        { error: 'githubUsername is required' },
        { status: 400 }
      );
    }

    const snapshot = await getPresenceSnapshot(githubUsername).catch((e) => {
      throw new Error(
        `Could not fetch GitHub data for "${githubUsername}": ${e.message}`
      );
    });

    // Slim snapshot we actually send to the model — keep token cost low.
    const slim = {
      user: {
        login: snapshot.user.login,
        name: snapshot.user.name,
        bio: snapshot.user.bio,
        company: snapshot.user.company,
        location: snapshot.user.location,
        public_repos: snapshot.user.public_repos,
        followers: snapshot.user.followers,
        created_at: snapshot.user.created_at,
      },
      stats: snapshot.stats,
      recent_repos: snapshot.repos.slice(0, 15).map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
        pushed_at: r.pushed_at,
        topics: r.topics,
      })),
    };

    const raw = await chat({
      system: PRESENCE_ANALYZER_SYSTEM,
      user: buildPresenceUserPrompt({
        githubSnapshot: slim,
        cvText,
        linkedinText,
      }),
      temperature: 0.2,
      json: true,
    });

    const parsed = extractJson<Record<string, any>>(raw);
    if (!parsed) {
      return NextResponse.json(
        { error: 'Model returned unparseable output', raw, snapshot },
        { status: 502 }
      );
    }

    return NextResponse.json({ snapshot, analysis: parsed });
  } catch (err: any) {
    console.error('[presence]', err);
    return NextResponse.json(
      { error: err?.message || 'Presence analysis failed' },
      { status: 500 }
    );
  }
}
