'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { WORK_GALLERY } from '@/lib/content';
import SectionHeader from '@/components/ui/SectionHeader';
import { cn } from '@/lib/utils';

export default function WorkGallery() {
  return (
    <section id="work" className="section">
      <SectionHeader
        eyebrow="Work"
        title={
          <>
            A sample of <span className="italic gradient-text">recent builds.</span>
          </>
        }
        subtitle="Selected screens and systems from client engagements. Most are Google-Sheets-powered systems with Apps Script automation underneath."
      />

      <div className="mt-14 grid grid-cols-2 md:grid-cols-4 auto-rows-[140px] gap-4">
        {WORK_GALLERY.map((w, i) => (
          <motion.div
            key={w.title + i}
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
            className={cn(
              'group relative rounded-2xl overflow-hidden border border-ink-line bg-bg-card cursor-pointer',
              w.ratio === 'tall' && 'row-span-3',
              w.ratio === 'wide' && 'col-span-2 row-span-2',
              w.ratio === 'square' && 'row-span-2'
            )}
          >
            {/* Actual screenshot */}
            <Image
              src={w.image}
              alt={w.title}
              fill
              sizes="(min-width: 768px) 25vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />

            {/* Default dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 group-hover:from-black/60 transition-all duration-500" />

            {/* Red accent wash on hover */}
            <div className="absolute inset-0 bg-accent/0 group-hover:bg-accent/10 transition-colors duration-500" />

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-between p-4 md:p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-white/50 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-white/70 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded">
                  {w.tag}
                </span>
              </div>
              <div>
                <h3 className="display text-lg md:text-2xl font-light leading-tight text-white drop-shadow-lg">
                  {w.title}
                </h3>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
