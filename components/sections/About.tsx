'use client';

import { motion } from 'framer-motion';
import { SYSTEMS } from '@/lib/content';
import SectionHeader from '@/components/ui/SectionHeader';

export default function About() {
  return (
    <section id="about" className="section">
      <SectionHeader
        eyebrow="About"
        title={
          <>
            I build the <span className="italic gradient-text">boring automations</span>{' '}
            that unblock entire teams.
          </>
        }
        subtitle="Most companies don't need another tool — they need the 8 workflows that eat their week replaced with systems that work while they sleep. That's what I do."
      />

      <div
        id="systems"
        className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {SYSTEMS.map((s, i) => (
          <motion.div
            key={s.code}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="card card-hover p-6 group"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-accent">{s.code}</span>
              <span className="w-2 h-2 rounded-full bg-ink-dim group-hover:bg-accent transition" />
            </div>
            <h3 className="display text-2xl font-light mt-8 leading-tight">
              {s.title}
            </h3>
            <p className="mt-3 text-sm text-ink-muted leading-relaxed">
              {s.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
