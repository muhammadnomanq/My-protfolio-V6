'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { NAV, SITE } from '@/lib/content';
import { ChevronDown, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 inset-x-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-bg/70 backdrop-blur-xl border-b border-ink-line'
            : 'bg-transparent'
        )}
      >
        <nav className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="inline-block w-2 h-2 rounded-full bg-accent group-hover:shadow-glow transition" />
            <span className="font-medium tracking-tight">{SITE.ownerName}</span>
            <span className="text-ink-muted text-sm hidden sm:inline">
              / {SITE.role}
            </span>
          </Link>

          <ul className="hidden md:flex items-center gap-1">
            {NAV.map((item) => (
              <li
                key={item.label}
                className="relative"
                onMouseEnter={() => item.children && setOpen(item.label)}
                onMouseLeave={() => item.children && setOpen(null)}
              >
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 px-4 py-2 text-sm text-ink-muted hover:text-ink transition-colors rounded-full"
                >
                  {item.label}
                  {item.children ? <ChevronDown size={14} /> : null}
                </Link>
                {item.children ? (
                  <AnimatePresence>
                    {open === item.label ? (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 min-w-[220px] rounded-xl glass-strong p-2"
                      >
                        {item.children.map((c) => (
                          <Link
                            key={c.href}
                            href={c.href}
                            className="block px-3 py-2.5 rounded-lg text-sm text-ink-muted hover:bg-white/5 hover:text-ink transition"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                ) : null}
              </li>
            ))}
          </ul>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/#contact" className="btn-primary text-xs">
              Book a call
            </Link>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobile(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {mobile ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-bg md:hidden"
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-ink-line">
              <span className="font-medium">{SITE.ownerName}</span>
              <button onClick={() => setMobile(false)} aria-label="Close menu">
                <X size={22} />
              </button>
            </div>
            <ul className="p-6 space-y-1">
              {NAV.flatMap((item) =>
                item.children
                  ? [
                      { href: item.href, label: item.label },
                      ...item.children.map((c) => ({
                        href: c.href,
                        label: `  · ${c.label}`,
                      })),
                    ]
                  : [{ href: item.href, label: item.label }]
              ).map((item) => (
                <li key={item.href + item.label}>
                  <Link
                    href={item.href}
                    onClick={() => setMobile(false)}
                    className="block py-3 text-lg border-b border-ink-line"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Spacer so content isn't hidden under fixed nav */}
      <div className="h-16" />
    </>
  );
}
