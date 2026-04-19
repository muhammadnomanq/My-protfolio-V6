'use client';

import { motion } from 'framer-motion';

export default function Aurora() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Grid */}
      <div className="absolute inset-0 grid-bg opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

      {/* Red aurora blob */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0.4, scale: 0.9 }}
        animate={{ opacity: [0.4, 0.65, 0.4], scale: [0.9, 1.05, 0.9] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,45,45,0.35), rgba(255,45,45,0.05) 60%, transparent 70%)',
        }}
      />

      {/* Secondary blob */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0.25 }}
        animate={{ opacity: [0.25, 0.5, 0.25] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute top-1/3 -right-40 h-[500px] w-[500px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,45,45,0.25), transparent 70%)',
        }}
      />

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-b from-transparent to-bg" />
    </div>
  );
}
