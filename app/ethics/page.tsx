import Link from 'next/link';
import { Shield, Scale, Lock, Database, AlertTriangle, Users } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';

const PRINCIPLES = [
  {
    icon: Database,
    title: 'No personal data scraping',
    body: "SmartHire only uses data the user supplies directly — a CV PDF they upload, a job description they paste, or a GitHub username (whose data is already public). We do not scrape LinkedIn, resume sites, or any source behind a login. If you didn't give it to us, we don't have it.",
  },
  {
    icon: Lock,
    title: 'Session-only storage',
    body: "Extracted CV text and embeddings live in an in-memory vector store keyed to your browser session. They're auto-purged after one hour of inactivity, and wiped entirely on server restart. Nothing is persisted to disk, nothing is sent to analytics, nothing is logged beyond basic error traces.",
  },
  {
    icon: Scale,
    title: 'Bias risks are real',
    body: "Every LLM carries bias from its training data — against non-Western names, career gaps, non-traditional education paths, and disability-related language. SmartHire's outputs are decision-support, not decision-makers. A human recruiter should review every shortlist, and scores should never be the sole rejection criterion.",
  },
  {
    icon: Users,
    title: 'Explainable over clever',
    body: 'Every answer from the CV Chatbot is grounded in retrieved chunks you can inspect. Every Analyzer verdict comes with specific evidence — strengths, gaps, and keyword matches — so a recruiter can audit the reasoning. We prefer boring transparency over impressive-looking black boxes.',
  },
  {
    icon: Shield,
    title: 'GDPR-aware defaults',
    body: 'No persistent storage by default means most GDPR concerns (right to erasure, data minimization, storage limitation) are handled structurally. If you deploy this with a persistent store, you take on the corresponding obligations — including getting explicit candidate consent before processing their CV.',
  },
  {
    icon: AlertTriangle,
    title: "What this toolkit isn't",
    body: "SmartHire is not an ATS. It's not a candidate ranking system. It's not a hiring decision engine. It's three small tools that help a human do their job faster and more fairly. If you find yourself using it to make automated rejections at scale, please stop.",
  },
];

export default function EthicsPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-24">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs">
          <Shield size={12} className="text-accent" />
          <span className="text-ink-muted">AI Ethics Policy</span>
        </div>
        <h1 className="display mt-6 text-4xl md:text-6xl font-light leading-[1.05] tracking-tight">
          Fair AI for <span className="italic gradient-text">real hiring.</span>
        </h1>
        <p className="mt-6 text-lg text-ink-muted leading-relaxed">
          AI in hiring can go wrong in ways that damage careers and reputations.
          Here's how SmartHire tries to avoid that — and what it still can't fix.
        </p>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-5">
        {PRINCIPLES.map((p, i) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="card p-7 relative overflow-hidden"
            >
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-accent/10 blur-2xl" />
              <div className="relative">
                <div className="w-10 h-10 rounded-xl border border-ink-line flex items-center justify-center text-accent">
                  <Icon size={16} />
                </div>
                <div className="mt-6 flex items-baseline gap-3">
                  <span className="font-mono text-xs text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h2 className="display text-xl font-light">{p.title}</h2>
                </div>
                <p className="mt-3 text-sm text-ink-muted leading-relaxed">
                  {p.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-16 card p-8 md:p-10 bg-gradient-to-br from-accent/5 to-transparent">
        <div className="eyebrow">The operator's pledge</div>
        <h2 className="display mt-4 text-3xl md:text-4xl font-light leading-tight">
          If you deploy this, you own the outcomes.
        </h2>
        <p className="mt-5 text-ink-muted leading-relaxed max-w-2xl">
          Anyone hosting SmartHire in production should: (1) obtain explicit,
          revocable consent from candidates before processing their CVs, (2) never
          use the tools as the sole basis for rejection, (3) run periodic bias
          audits across demographic groups, and (4) provide a human appeal path for
          any adverse decision influenced by AI output.
        </p>
        <Link
          href="/#contact"
          className="btn-primary mt-6"
        >
          Discuss a responsible deployment
        </Link>
      </div>
    </div>
  );
}
