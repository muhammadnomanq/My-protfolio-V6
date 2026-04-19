'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Loader2,
  ArrowLeft,
  MessageSquare,
  Sparkles,
  FileSearch,
} from 'lucide-react';
import PdfUploader, { type UploadResult } from '@/components/smarthire/PdfUploader';
import { cn } from '@/lib/utils';

type Msg = {
  role: 'user' | 'assistant';
  content: string;
  sources?: { rank: number; preview: string }[];
};

const SUGGESTIONS = [
  'What is this candidate’s total years of experience?',
  'List every technical skill mentioned in the CV.',
  'What was their most recent role and for how long?',
  'Is there any evidence of team leadership?',
];

export default function ChatbotPage() {
  const [uploaded, setUploaded] = useState<UploadResult | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, sending]);

  async function ask(question: string) {
    if (!uploaded || !question.trim() || sending) return;
    const q = question.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: q }]);
    setSending(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvText: uploaded.fullText, question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Chat failed');
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: data.answer, sources: data.sources },
      ]);
    } catch (e: any) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: `⚠️ ${e?.message || 'Something went wrong.'}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-12">
      <Link
        href="/smarthire"
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink transition"
      >
        <ArrowLeft size={14} /> Back to toolkit
      </Link>

      <div className="mt-6 flex items-start justify-between gap-6 flex-wrap">
        <div>
          <div className="eyebrow">Tool 01 · RAG</div>
          <h1 className="display mt-4 text-4xl md:text-6xl font-light leading-tight">
            CV <span className="italic gradient-text">Chatbot</span>
          </h1>
          <p className="mt-3 max-w-xl text-ink-muted">
            Upload a candidate's CV. Ask anything. Every answer is grounded in the
            document — if it's not in the CV, the answer is{' '}
            <span className="text-ink">"Not found in CV."</span>
          </p>
        </div>
        <Link href="/smarthire/analyzer" className="btn-ghost text-xs">
          Try CV Analyzer <FileSearch size={14} />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6">
        {/* Left: upload & info */}
        <aside className="space-y-4">
          <PdfUploader
            uploaded={uploaded}
            onUploaded={(r) => {
              setUploaded(r);
              setMessages([]);
            }}
            onCleared={() => {
              setUploaded(null);
              setMessages([]);
            }}
          />

          {uploaded ? (
            <div className="card p-4 text-xs text-ink-muted">
              <div className="eyebrow !text-[10px]">Session</div>
              <p className="mt-3 font-mono break-all text-ink-dim">
                {uploaded.sessionId.slice(0, 24)}…
              </p>
              <p className="mt-3">
                Cleared automatically after 1 hour of inactivity. Nothing is stored
                server-side beyond that.
              </p>
            </div>
          ) : (
            <div className="card p-4 text-xs text-ink-muted">
              <div className="eyebrow !text-[10px]">How it works</div>
              <ol className="mt-3 space-y-2 list-decimal list-inside leading-relaxed">
                <li>PDF text is extracted server-side.</li>
                <li>It&apos;s split into overlapping chunks.</li>
                <li>
                  Each chunk is embedded and stored in an in-memory vector index.
                </li>
                <li>
                  Your question is embedded, the top 4 chunks are retrieved, and the
                  model answers only from those.
                </li>
              </ol>
            </div>
          )}
        </aside>

        {/* Right: chat */}
        <div className="card flex flex-col h-[640px] overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-ink-line">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div className="text-sm font-medium">Assistant</div>
            <div className="ml-auto text-xs text-ink-muted flex items-center gap-1.5">
              <Sparkles size={12} className="text-accent" />
              Strict RAG mode
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 && !uploaded ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <MessageSquare size={28} className="text-ink-muted" />
                <p className="mt-4 text-ink-muted">
                  Upload a CV to start asking questions.
                </p>
              </div>
            ) : messages.length === 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-ink-muted">Try one of these:</p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="block w-full text-left px-4 py-3 rounded-xl border border-ink-line hover:border-accent/50 hover:bg-bg-hover transition text-sm"
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      'flex gap-3',
                      m.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                        m.role === 'user'
                          ? 'bg-accent text-black'
                          : 'bg-bg-hover border border-ink-line'
                      )}
                    >
                      <p className="whitespace-pre-wrap">{m.content}</p>
                      {m.sources && m.sources.length > 0 ? (
                        <details className="mt-3 text-xs">
                          <summary className="cursor-pointer text-ink-muted hover:text-ink">
                            {m.sources.length} source
                            {m.sources.length === 1 ? '' : 's'}
                          </summary>
                          <div className="mt-2 space-y-2">
                            {m.sources.map((s) => (
                              <div
                                key={s.rank}
                                className="rounded-lg bg-black/40 p-2 border border-ink-line"
                              >
                                <div className="text-[10px] text-ink-dim mb-1">
                                  Chunk #{s.rank}
                                </div>
                                <p className="text-ink-muted line-clamp-3">
                                  {s.preview}
                                </p>
                              </div>
                            ))}
                          </div>
                        </details>
                      ) : null}
                    </div>
                  </motion.div>
                ))}
                {sending ? (
                  <div className="flex gap-3">
                    <div className="rounded-2xl px-4 py-3 text-sm bg-bg-hover border border-ink-line inline-flex items-center gap-2">
                      <Loader2 className="animate-spin" size={14} />
                      <span className="text-ink-muted">Retrieving & answering…</span>
                    </div>
                  </div>
                ) : null}
              </AnimatePresence>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="border-t border-ink-line p-3 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!uploaded || sending}
              placeholder={
                uploaded ? 'Ask a question about the CV…' : 'Upload a CV first…'
              }
              className="flex-1 bg-bg-soft border border-ink-line rounded-xl px-4 py-3 text-sm placeholder:text-ink-dim focus:border-accent focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!uploaded || !input.trim() || sending}
              className="btn-primary"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
