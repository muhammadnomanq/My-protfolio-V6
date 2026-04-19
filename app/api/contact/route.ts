import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

/**
 * POST /api/contact
 * Forwards the form payload to the Google Apps Script Web App configured
 * via NEXT_PUBLIC_CONTACT_ENDPOINT. Done server-side so we can:
 *  - avoid CORS pain
 *  - rate-limit here later
 *  - keep the endpoint out of the client bundle if you prefer.
 */
export async function POST(req: NextRequest) {
  const endpoint =
    process.env.CONTACT_ENDPOINT || process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
  if (!endpoint) {
    return NextResponse.json(
      {
        error:
          'Contact endpoint not configured. Set NEXT_PUBLIC_CONTACT_ENDPOINT in .env.local.',
      },
      { status: 500 }
    );
  }

  try {
    const payload = await req.json();

    // Basic validation
    const required = ['name', 'email', 'message'];
    for (const k of required) {
      if (!payload?.[k] || String(payload[k]).trim().length < 2) {
        return NextResponse.json(
          { error: `Missing field: ${k}` },
          { status: 400 }
        );
      }
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        _timestamp: new Date().toISOString(),
        _source: 'portfolio',
      }),
    });

    // Apps Script often returns text/plain — read defensively
    const text = await res.text();
    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${res.status}`, detail: text.slice(0, 300) },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, upstream: text.slice(0, 200) });
  } catch (err: any) {
    console.error('[contact]', err);
    return NextResponse.json(
      { error: err?.message || 'Contact send failed' },
      { status: 500 }
    );
  }
}
