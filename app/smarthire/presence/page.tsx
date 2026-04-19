'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Loader2,
  Github,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import PdfUploader, { type UploadResult } from '@/components/smarthire/PdfUploader';
import { cn } from '@/lib/utils';

type Presence = {
  consistency_score: number;
  summary: string;
  corroborations: string[];
  contradictions: string[];
  activity_signal: {
    recency: 'active' | 'moderate' | 'dormant';
    breadth: 'narrow' | 'focused' | 'broad';
    depth_notes: string;
  };
  top_languages_observed: string[];
  skills_confirmed_on_github: string[];
  skills_claimed_but_not_observed: string[];
  caveats: string[];
  recommendations_for_candidate: string[];
};

type Snapshot = {
  user: any;
  stats: {
    totalStars: number;
    totalForks: number;
    topLanguages: { name: string; count: number }[];
    accountAgeYears: number;
    avgStarsPerRepo: number;
  };
  repos: any[];
};

export default function PresencePage() {
  const [username, setUsername] = useState('');
  const [uploaded, setUploaded] = useState<UploadResult | null>(null);
  const [linkedin, setLinkedin] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [analysis, setAnalysis] = useState<Presence | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  async function run() {
    setErr('');
    setAnalysis(null);
    setSnapshot(null);
    if (!username.trim()) {
      setErr('GitHub username is required.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          githubUsername: username.trim(),
          cvText: uploaded?.fullText || '',
          linkedinText: linkedin,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Presence analysis failed');
      setAnalysis(data.analysis);
      setSnapshot(data.snapshot);
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12">
      <Link
        href="/smarthire"
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft size={14} /> Back to toolkit
      </Link>

      <div className="mt-6">
        <div className="eyebrow">Tool 03 · Consistency</div>
        <h1 className="display mt-4 text-4xl md:text-6xl font-light leading-tight">
          Professional Presence <span className="italic gradient-text">Analyzer</span>
        </h1>
        <p className="mt-3 max-w-2xl text-ink-muted">
          Pulls live GitHub data and compares it with a CV and LinkedIn text. Flags
          what's corroborated, what's contradicted, and where the evidence is thin —
          with fair caveats for private employer work.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="space-y-5">
          <div className="card p-5">
            <div className="eyebrow">01 · GitHub Username</div>
            <div className="mt-4 flex items-center gap-2">
              <Github size={16} className="text-ink-muted" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. torvalds"
                className="flex-1 bg-bg-soft border border-ink-line rounded-xl px-4 py-3 text-sm focus:border-accent focus:outline-none"
              />
            </div>
            <p className="mt-2 text-xs text-ink-dim">
              Uses the public GitHub REST API. A GITHUB_TOKEN in .env raises the rate
              limit from 60 to 5000 requests/hour.
            </p>
          </div>

          <div className="card p-5">
            <div className="eyebrow">02 · CV (optional)</div>
            <div className="mt-4">
              <PdfUploader
                compact
                uploaded={uploaded}
                onUploaded={setUploaded}
                onCleared={() => setUploaded(null)}
              />
            </div>
          </div>

          <div className="card p-5">
            <div className="eyebrow">03 · LinkedIn text (optional)</div>
            <textarea
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              rows={6}
              placeholder="Paste the candidate's LinkedIn About + Experience text…"
              className="mt-4 w-full bg-bg-soft border border-ink-line rounded-xl p-3 text-sm placeholder:text-ink-dim focus:border-accent focus:outline-none"
            />
          </div>

          <button
            onClick={run}
            disabled={loading || !username.trim()}
            className="btn-primary w-full"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Analyzing presence…
              </>
            ) : (
              <>
                <Sparkles size={14} /> Analyze
              </>
            )}
          </button>
          {err ? <p className="text-sm text-accent">{err}</p> : null}
        </div>

        {/* Results */}
        <div className="space-y-5">
          {!analysis && !loading ? (
            <div className="card p-10 text-center">
              <Github className="mx-auto text-ink-muted" size={28} />
              <p className="mt-4 text-ink-muted text-sm">
                Enter a GitHub username to begin.
              </p>
            </div>
          ) : null}

          {loading ? (
            <div className="card p-10 text-center">
              <Loader2 className="mx-auto animate-spin text-accent" size={24} />
              <p className="mt-4 text-ink-muted text-sm">
                Fetching repos · comparing sources…
              </p>
            </div>
          ) : null}

          {snapshot && analysis ? (
            <PresenceView snapshot={snapshot} analysis={analysis} />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PresenceView({
  snapshot,
  analysis,
}: {
  snapshot: Snapshot;
  analysis: Presence;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* GitHub snapshot */}
      <div className="card p-6">
        <div className="flex items-center gap-4">
          {snapshot.user.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={snapshot.user.avatar_url}
              alt={snapshot.user.login}
              className="w-14 h-14 rounded-full border border-ink-line"
            />
          ) : null}
          <div className="flex-1 min-w-0">
            <div className="font-medium">
              {snapshot.user.name || snapshot.user.login}
            </div>
            <a
              href={snapshot.user.html_url}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-ink-muted hover:text-accent"
            >
              @{snapshot.user.login}
            </a>
            {snapshot.user.bio ? (
              <p className="mt-1 text-xs text-ink-muted line-clamp-2">
                {snapshot.user.bio}
              </p>
            ) : null}
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-2">
          <Stat label="Public repos" value={snapshot.user.public_repos} />
          <Stat label="Followers" value={snapshot.user.followers} />
          <Stat label="Total stars" value={snapshot.stats.totalStars} />
          <Stat label="Account age" value={`${snapshot.stats.accountAgeYears}y`} />
        </div>
        {snapshot.stats.topLanguages.length ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {snapshot.stats.topLanguages.map((l) => (
              <span
                key={l.name}
                className="px-2 py-0.5 rounded-full border border-ink-line text-xs text-ink-muted"
              >
                {l.name} · {l.count}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* Consistency score */}
      <div className="card p-6">
        <div className="eyebrow">Consistency Score</div>
        <div className="mt-3 flex items-end gap-3">
          <div className="display text-6xl font-light">
            {analysis.consistency_score}
            <span className="text-ink-muted text-2xl">/100</span>
          </div>
          <div className="pb-2 text-xs text-ink-muted">
            <span className="uppercase tracking-widest">
              {analysis.activity_signal.recency}
            </span>{' '}
            · {analysis.activity_signal.breadth}
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-muted leading-relaxed">
          {analysis.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <IconList
          title="Corroborations"
          items={analysis.corroborations}
          icon={<CheckCircle2 size={14} className="text-emerald-400" />}
        />
        <IconList
          title="Contradictions"
          items={analysis.contradictions}
          icon={<XCircle size={14} className="text-accent" />}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <IconList
          title="Confirmed on GitHub"
          items={analysis.skills_confirmed_on_github}
          icon={<CheckCircle2 size={14} className="text-emerald-400" />}
        />
        <IconList
          title="Claimed but not observed"
          items={analysis.skills_claimed_but_not_observed}
          icon={<AlertCircle size={14} className="text-amber-400" />}
        />
      </div>

      {analysis.caveats.length ? (
        <div className="card p-6">
          <div className="eyebrow">Fair caveats</div>
          <ul className="mt-4 space-y-2 text-sm text-ink-muted">
            {analysis.caveats.map((c, i) => (
              <li key={i}>• {c}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {analysis.recommendations_for_candidate.length ? (
        <div className="card p-6">
          <div className="eyebrow">Recommendations</div>
          <ol className="mt-4 space-y-3">
            {analysis.recommendations_for_candidate.map((r, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="font-mono text-xs text-accent pt-0.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-ink-muted leading-relaxed">{r}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-ink-line p-3">
      <div className="display text-xl font-light">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-ink-dim mt-0.5">
        {label}
      </div>
    </div>
  );
}

function IconList({
  title,
  items,
  icon,
}: {
  title: string;
  items: string[];
  icon: React.ReactNode;
}) {
  return (
    <div className="card p-6">
      <div className="eyebrow">{title}</div>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-dim">None.</p>
      ) : (
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((s, i) => (
            <li key={i} className="flex gap-2 text-ink-muted">
              <span className="shrink-0 mt-0.5">{icon}</span>
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
