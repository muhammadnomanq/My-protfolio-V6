'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Loader2,
  FileSearch,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import PdfUploader, { type UploadResult } from '@/components/smarthire/PdfUploader';
import { cn } from '@/lib/utils';

type Analysis = {
  fit_score: number;
  verdict: 'strong' | 'moderate' | 'weak';
  summary: string;
  strengths: string[];
  weaknesses: string[];
  skills_gap: string[];
  ats_keyword_match: { keyword: string; present: boolean; where: string | null }[];
  keyword_coverage_percent: number;
  suggestions: string[];
};

export default function AnalyzerPage() {
  const [uploaded, setUploaded] = useState<UploadResult | null>(null);
  const [cvTextManual, setCvTextManual] = useState('');
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  const cvText = uploaded?.fullText || cvTextManual;

  async function run() {
    setErr('');
    setAnalysis(null);
    if (!cvText.trim() || !jd.trim()) {
      setErr('Please provide both a CV and a job description.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvText, jobDescription: jd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Analysis failed');
      setAnalysis(data.analysis);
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
        <div className="eyebrow">Tool 02 · Matching</div>
        <h1 className="display mt-4 text-4xl md:text-6xl font-light leading-tight">
          CV <span className="italic gradient-text">Analyzer</span>
        </h1>
        <p className="mt-3 max-w-2xl text-ink-muted">
          Paste a job description and upload (or paste) a CV. Get a structured fit
          report in about 10 seconds — fit score, ATS keyword coverage, skill gaps,
          and rewrite suggestions.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="space-y-5">
          <div className="card p-5">
            <div className="eyebrow">01 · Candidate CV</div>
            <div className="mt-4 space-y-4">
              <PdfUploader
                compact
                uploaded={uploaded}
                onUploaded={(r) => {
                  setUploaded(r);
                  setCvTextManual('');
                }}
                onCleared={() => setUploaded(null)}
              />
              <details>
                <summary className="text-xs text-ink-muted hover:text-ink cursor-pointer">
                  …or paste CV text manually
                </summary>
                <textarea
                  value={cvTextManual}
                  onChange={(e) => {
                    setCvTextManual(e.target.value);
                    if (e.target.value) setUploaded(null);
                  }}
                  rows={6}
                  placeholder="Paste CV text here…"
                  className="mt-3 w-full bg-bg-soft border border-ink-line rounded-xl p-3 text-sm placeholder:text-ink-dim focus:border-accent focus:outline-none"
                />
              </details>
            </div>
          </div>

          <div className="card p-5">
            <div className="eyebrow">02 · Job Description</div>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={10}
              placeholder="Paste the full job description, including required skills, responsibilities, and nice-to-haves…"
              className="mt-4 w-full bg-bg-soft border border-ink-line rounded-xl p-3 text-sm placeholder:text-ink-dim focus:border-accent focus:outline-none"
            />
            <div className="mt-2 text-xs text-ink-dim">
              {jd.length.toLocaleString()} characters
            </div>
          </div>

          <button
            onClick={run}
            disabled={loading || (!cvText.trim() || !jd.trim())}
            className="btn-primary w-full"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Analyzing…
              </>
            ) : (
              <>
                <Sparkles size={14} /> Run analysis
              </>
            )}
          </button>
          {err ? <p className="text-sm text-accent">{err}</p> : null}
        </div>

        {/* Results */}
        <div className="space-y-5">
          {!analysis && !loading ? (
            <div className="card p-10 text-center">
              <FileSearch className="mx-auto text-ink-muted" size={28} />
              <p className="mt-4 text-ink-muted text-sm">
                Your analysis will appear here.
              </p>
            </div>
          ) : null}

          {loading ? (
            <div className="card p-10 text-center">
              <Loader2 className="mx-auto animate-spin text-accent" size={24} />
              <p className="mt-4 text-ink-muted text-sm">
                Crunching CV against JD…
              </p>
            </div>
          ) : null}

          {analysis ? <AnalysisView a={analysis} /> : null}
        </div>
      </div>
    </div>
  );
}

function AnalysisView({ a }: { a: Analysis }) {
  const verdictColor =
    a.verdict === 'strong'
      ? 'text-emerald-400'
      : a.verdict === 'moderate'
      ? 'text-amber-400'
      : 'text-accent';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Score */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="eyebrow">Fit Score</div>
            <div className="display mt-2 text-6xl font-light">
              {a.fit_score}
              <span className="text-ink-muted text-2xl">/100</span>
            </div>
            <div className={cn('mt-2 text-sm font-medium uppercase tracking-widest', verdictColor)}>
              {a.verdict}
            </div>
          </div>
          <div className="w-20 h-20 rounded-full border border-ink-line flex items-center justify-center relative">
            <svg viewBox="0 0 36 36" className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                stroke="#262626"
                strokeWidth="2"
              />
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                stroke="#FF2D2D"
                strokeWidth="2"
                strokeDasharray={`${a.fit_score} 100`}
                pathLength="100"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-xs font-mono relative">{a.fit_score}%</span>
          </div>
        </div>
        <p className="mt-5 text-sm text-ink-muted leading-relaxed">{a.summary}</p>
      </div>

      {/* Strengths / Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ListCard title="Strengths" items={a.strengths} accent="emerald" />
        <ListCard title="Weaknesses" items={a.weaknesses} accent="red" />
      </div>

      {/* ATS */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div className="eyebrow">ATS Keyword Match</div>
          <div className="text-sm">
            <span className="text-accent font-medium">
              {a.keyword_coverage_percent}%
            </span>{' '}
            <span className="text-ink-muted">coverage</span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {a.ats_keyword_match.map((k, i) => (
            <span
              key={i}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border',
                k.present
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-accent/30 bg-accent/10 text-accent'
              )}
              title={k.where || undefined}
            >
              {k.present ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
              {k.keyword}
            </span>
          ))}
        </div>
      </div>

      {/* Skills gap */}
      {a.skills_gap.length ? (
        <div className="card p-6">
          <div className="eyebrow">Skills Gap</div>
          <ul className="mt-4 space-y-2">
            {a.skills_gap.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-ink-muted">
                <AlertCircle size={14} className="text-accent shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Suggestions */}
      <div className="card p-6">
        <div className="eyebrow">Suggestions</div>
        <ol className="mt-4 space-y-3">
          {a.suggestions.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="font-mono text-xs text-accent pt-0.5">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-ink-muted leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </div>

      <details>
        <summary className="text-xs text-ink-muted hover:text-ink cursor-pointer">
          View raw JSON
        </summary>
        <pre className="mt-2 p-4 bg-bg-soft border border-ink-line rounded-xl text-xs overflow-auto font-mono">
          {JSON.stringify(a, null, 2)}
        </pre>
      </details>
    </motion.div>
  );
}

function ListCard({
  title,
  items,
  accent,
}: {
  title: string;
  items: string[];
  accent: 'emerald' | 'red';
}) {
  return (
    <div className="card p-6">
      <div className="eyebrow">{title}</div>
      <ul className="mt-4 space-y-2 text-sm">
        {items.length === 0 ? (
          <li className="text-ink-dim">None listed.</li>
        ) : (
          items.map((s, i) => (
            <li key={i} className="flex gap-2 text-ink-muted">
              <span
                className={cn(
                  'shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full',
                  accent === 'emerald' ? 'bg-emerald-400' : 'bg-accent'
                )}
              />
              {s}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
