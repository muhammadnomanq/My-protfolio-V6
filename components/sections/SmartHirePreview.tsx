'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import SectionHeader from '@/components/ui/SectionHeader';
import { MessageSquare, FileSearch, Github, ArrowRight } from 'lucide-react';

const TOOLS = [
  {
    href: '/smarthire/chatbot',
    icon: MessageSquare,
    name: 'CV Chatbot',
    desc: 'Upload a CV and ask anything. Strict retrieval, zero hallucinations.',
    tags: ['RAG', 'Embeddings', 'PDF.js'],
  },
  {
    href: '/smarthire/analyzer',
    icon: FileSearch,
    name: 'CV Analyzer',
    desc: 'CV vs. job description. Fit score, skill gaps, ATS keywords — all in one JSON.',
    tags: ['JSON output', 'ATS match'],
  },
  {
    href: '/smarthire/presence',
    icon: Github,
    name: 'Presence Analyzer',
    desc: 'Compares GitHub activity with a CV and LinkedIn text for consistency.',
    tags: ['GitHub API', 'Consistency'],
  },
];

export default function SmartHirePreview() {
  return (
    <section className="section">
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <SectionHeader
          eyebrow="SmartHire Toolkit"
          title={
            <>
              Three AI tools for{' '}
              <span className="italic gradient-text">fairer hiring.</span>
            </>
          }
          subtitle="Live, usable demos — no waitlists. Every tool below is open-source and runs entirely on your own API key."
        />
        <Link href="/smarthire" className="btn-ghost">
          Open toolkit <ArrowRight size={14} />
        </Link>
      </div>

      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
        {TOOLS.map((t, i) => {
          const Icon = t.icon;
          return (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <Link
                href={t.href}
                className="group block card card-hover p-7 h-full"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl border border-ink-line flex items-center justify-center group-hover:border-accent/50 group-hover:text-accent transition">
                    <Icon size={18} />
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-ink-muted group-hover:text-accent group-hover:translate-x-0.5 transition"
                  />
                </div>
                <h3 className="display text-2xl font-light mt-8 leading-tight">
                  {t.name}
                </h3>
                <p className="mt-3 text-sm text-ink-muted leading-relaxed">
                  {t.desc}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {t.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-[10px] uppercase tracking-widest rounded-full border border-ink-line text-ink-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
