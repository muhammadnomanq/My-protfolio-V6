import Link from 'next/link';
import { MessageSquare, FileSearch, Github, ArrowRight, Shield } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import Aurora from '@/components/ui/Aurora';

const TOOLS = [
  {
    href: '/smarthire/chatbot',
    icon: MessageSquare,
    name: 'CV Chatbot',
    tagline: 'Upload. Ask. Get cited answers.',
    desc: 'A retrieval-augmented assistant that only answers from the CV you upload. Strict "Not found in CV" policy — zero hallucinations.',
    stack: ['PDF.js', 'Embeddings', 'In-memory vector store', 'OpenAI'],
    color: 'from-red-500/20 to-transparent',
  },
  {
    href: '/smarthire/analyzer',
    icon: FileSearch,
    name: 'CV Analyzer',
    tagline: 'CV vs. Job Description — in seconds.',
    desc: 'Compares a CV against a job description and returns a structured fit score, ATS keyword match, skill gaps, and concrete rewrite suggestions.',
    stack: ['Structured JSON', 'ATS matching', 'Keyword coverage'],
    color: 'from-red-500/15 to-transparent',
  },
  {
    href: '/smarthire/presence',
    icon: Github,
    name: 'Presence Analyzer',
    tagline: 'Is their GitHub consistent with their CV?',
    desc: 'Pulls live repos, languages, and activity from GitHub, compares with the CV/LinkedIn text, and reports corroborations and contradictions.',
    stack: ['GitHub REST API', 'Cross-source reasoning'],
    color: 'from-red-500/10 to-transparent',
  },
];

export default function SmartHireHub() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Aurora />
        <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="text-ink-muted">SmartHire Toolkit · v1.0</span>
          </div>
          <h1 className="display mt-6 text-5xl md:text-7xl font-light leading-[0.95] tracking-tight max-w-4xl">
            Three AI tools for{' '}
            <span className="gradient-text italic">fairer, faster</span> hiring.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-ink-muted leading-relaxed">
            Everything runs on your own OpenAI key. Nothing is stored past the session.
            Every answer is traceable to a source.
          </p>
          <div className="mt-8 inline-flex items-center gap-2 text-xs text-ink-muted">
            <Shield size={14} className="text-accent" />
            <Link href="/ethics" className="underline underline-offset-4 hover:text-ink">
              Read the ethics policy
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHeader
          eyebrow="Tools"
          title={
            <>
              Pick a workflow to{' '}
              <span className="italic gradient-text">automate.</span>
            </>
          }
        />

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.href}
                href={t.href}
                className="group relative card card-hover p-7 h-full flex flex-col"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${t.color} opacity-50 pointer-events-none`}
                />
                <div className="relative flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl border border-ink-line flex items-center justify-center group-hover:border-accent/60 group-hover:text-accent transition">
                    <Icon size={20} />
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-ink-muted group-hover:text-accent group-hover:translate-x-1 transition"
                  />
                </div>
                <h3 className="relative display text-2xl font-light mt-8 leading-tight">
                  {t.name}
                </h3>
                <p className="relative mt-1 text-sm text-accent">{t.tagline}</p>
                <p className="relative mt-4 text-sm text-ink-muted leading-relaxed">
                  {t.desc}
                </p>
                <div className="relative mt-auto pt-6 flex flex-wrap gap-1.5">
                  {t.stack.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 text-[10px] uppercase tracking-widest rounded-full border border-ink-line text-ink-dim"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
