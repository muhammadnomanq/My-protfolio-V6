'use client';

import { useRef, useEffect, useState } from 'react';
import Image from 'next/image';
import { CASE_STUDIES, type CaseStudy } from '@/lib/content';
import SectionHeader from '@/components/ui/SectionHeader';
import Modal from '@/components/ui/Modal';
import { ArrowUpRight } from 'lucide-react';

export default function CaseStudies() {
  const [active, setActive] = useState<CaseStudy | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);
  const posRef = useRef(0);
  const isPausedRef = useRef(false);

  // Duplicate items for seamless infinite scroll
  const items = [...CASE_STUDIES, ...CASE_STUDIES];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const SPEED = 0.6; // px per frame — tweak for faster/slower

    function tick() {
      if (!isPausedRef.current && track) {
        posRef.current += SPEED;
        const half = track.scrollWidth / 2;
        if (posRef.current >= half) {
          posRef.current = 0;
        }
        track.style.transform = `translateX(-${posRef.current}px)`;
      }
      animRef.current = requestAnimationFrame(tick);
    }

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <section id="case-studies" className="section overflow-hidden">
      <SectionHeader
        eyebrow="Case Studies"
        title={
          <>
            Real systems.{' '}
            <span className="italic gradient-text">Real numbers.</span>
          </>
        }
        subtitle="Each engagement below replaced a recurring manual workflow with something faster, cheaper, and measurable. Click any card for the full teardown."
      />

      {/* Ribbon wrapper */}
      <div
        className="mt-16 relative w-full overflow-hidden"
        onMouseEnter={() => { isPausedRef.current = true; }}
        onMouseLeave={() => { isPausedRef.current = false; }}
      >
        {/* Fade masks */}
        <div className="pointer-events-none absolute left-0 top-0 h-full w-24 z-10 bg-gradient-to-r from-[#0a0a0a] to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 h-full w-24 z-10 bg-gradient-to-l from-[#0a0a0a] to-transparent" />

        {/* Scrolling track */}
        <div
          ref={trackRef}
          className="flex gap-5 will-change-transform"
          style={{ width: 'max-content' }}
        >
          {items.map((cs, i) => (
            <button
              key={`${cs.slug}-${i}`}
              onClick={() => setActive(cs)}
              className="text-left card card-hover group overflow-hidden flex-shrink-0"
              style={{ width: 380 }}
            >
              <div className="relative overflow-hidden bg-bg-soft" style={{ aspectRatio: '16/9' }}>
                <Image
                  src={cs.image}
                  alt={cs.title}
                  fill
                  sizes="380px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg-card via-bg-card/20 to-transparent" />
                <div className="absolute inset-0 bg-accent/0 group-hover:bg-accent/10 transition-colors duration-500" />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-widest text-ink-muted">
                  {cs.industry}
                </div>
                <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[10px] text-ink-muted">
                  {cs.client}
                </div>
              </div>

              <div className="p-6">
                <h3 className="display text-xl font-light leading-tight line-clamp-2">
                  {cs.title}
                </h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed line-clamp-2">
                  {cs.summary}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {cs.metrics.map((m) => (
                    <div key={m.label} className="rounded-lg border border-ink-line p-2.5">
                      <div className="display text-base font-light text-accent">{m.value}</div>
                      <div className="text-[9px] uppercase tracking-wider text-ink-dim mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-ink-muted text-xs">{cs.stack.slice(0, 2).join(' · ')}</span>
                  <span className="inline-flex items-center gap-1 text-accent group-hover:gap-2 transition-all text-xs">
                    Read more <ArrowUpRight size={12} />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-ink-dim">
        Hover to pause · Click any card to read the full case study
      </p>

      <Modal open={!!active} onClose={() => setActive(null)}>
        {active ? (
          <>
            <div className="relative aspect-[16/9] -mx-8 md:-mx-10 -mt-8 md:-mt-10 mb-6 overflow-hidden">
              <Image
                src={active.image}
                alt={active.title}
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-card via-transparent to-transparent" />
            </div>
            <div className="flex items-center gap-3 text-xs text-ink-muted">
              <span className="font-mono">{active.industry}</span>
              <span>·</span>
              <span>{active.client}</span>
            </div>
            <h3 className="display text-3xl md:text-4xl font-light mt-4 leading-tight">
              {active.title}
            </h3>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {active.metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-ink-line p-4">
                  <div className="display text-2xl font-light text-accent">{m.value}</div>
                  <div className="text-[10px] uppercase tracking-wider text-ink-dim mt-1">{m.label}</div>
                </div>
              ))}
            </div>
            <div className="mt-8 space-y-4 text-ink-muted leading-relaxed">
              {active.body.map((p, i) => (<p key={i}>{p}</p>))}
            </div>
            <div className="mt-8 pt-6 border-t border-ink-line flex flex-wrap gap-2">
              {active.stack.map((s) => (
                <span key={s} className="px-3 py-1 text-xs rounded-full border border-ink-line text-ink-muted">{s}</span>
              ))}
            </div>
          </>
        ) : null}
      </Modal>
    </section>
  );
}
