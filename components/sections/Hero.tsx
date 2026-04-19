'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { SITE, METRICS } from '@/lib/content';
import Aurora from '@/components/ui/Aurora';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Aurora />

      <div className="relative max-w-7xl mx-auto px-6 md:px-10 pt-20 pb-28 md:pt-28 md:pb-40">
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-12 items-center">
          {/* Left: headline */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs"
            >
              <Sparkles size={12} className="text-accent" />
              <span className="text-ink-muted">Available for new projects — Q2</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="display mt-6 text-5xl md:text-7xl xl:text-8xl font-light leading-[0.95] tracking-tight"
            >
              I build
              <span className="block">
                <span className="gradient-text italic font-normal">AI systems</span>
              </span>
              that replace manual work.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mt-7 max-w-xl text-lg text-ink-muted leading-relaxed"
            >
              {SITE.tagline} Shipped to 30+ teams across recruiting, sales, and
              operations.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-9 flex flex-wrap gap-3"
            >
              <Link href="/smarthire" className="btn-primary group">
                Try SmartHire toolkit
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link href="/#case-studies" className="btn-ghost">
                See case studies
              </Link>
            </motion.div>
          </div>

          {/* Right: profile + floating stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            {/* Portrait */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden border border-ink-line shadow-card">
                <div className="relative aspect-[4/5] w-full bg-gradient-to-br from-bg-soft to-bg-card">
                  <Image
                    src="/images/profile.jpg"
                    alt={`${SITE.ownerName} — ${SITE.role}`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 440px, 100vw"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent pointer-events-none" />
                  <div className="absolute inset-0 noise pointer-events-none" />
                </div>

                {/* Bottom bar overlay */}
                <div className="absolute bottom-0 inset-x-0 p-5 flex items-center justify-between">
                  <div>
                    <div className="display text-xl font-light text-white">
                      {SITE.ownerName}
                    </div>
                    <div className="text-xs text-ink-muted">{SITE.role}</div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-ink-muted">Online</span>
                  </div>
                </div>
              </div>

              {/* Corner frame accents */}
              <div className="absolute -top-3 -left-3 w-10 h-10 border-t-2 border-l-2 border-accent rounded-tl-xl" />
              <div className="absolute -bottom-3 -right-3 w-10 h-10 border-b-2 border-r-2 border-accent rounded-br-xl" />

              {/* Floating stats chip */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="absolute -right-3 top-8 md:-right-6 hidden sm:block"
              >
                <div className="rounded-2xl glass-strong p-3 min-w-[140px] shadow-glow-soft">
                  <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                    Manual work cut
                  </div>
                  <div className="display text-3xl font-light text-accent leading-none mt-1">
                    82%
                  </div>
                  <div className="text-[10px] text-ink-muted mt-1">
                    avg. across 30+ clients
                  </div>
                </div>
              </motion.div>

              {/* Floating tech chip */}
              <motion.div
                initial={{ opacity: 0, rotate: -6 }}
                animate={{ opacity: 1, rotate: -6 }}
                transition={{ delay: 0.8 }}
                className="absolute -bottom-3 -left-2 px-3 py-1.5 rounded-full bg-accent text-black text-xs font-medium shadow-glow"
              >
                RAG · Embeddings · Agents
              </motion.div>
            </div>

            {/* Metrics strip below */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-5 grid grid-cols-4 gap-2"
            >
              {METRICS.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-ink-line p-3 bg-bg-soft/40 backdrop-blur"
                >
                  <div className="display text-lg font-light text-white">
                    {m.value}
                  </div>
                  <div className="mt-0.5 text-[10px] text-ink-muted leading-tight">
                    {m.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
