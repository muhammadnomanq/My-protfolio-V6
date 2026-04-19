import Link from 'next/link';
import { SITE } from '@/lib/content';

export default function Footer() {
  return (
    <footer className="relative border-t border-ink-line mt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-accent" />
            <span className="font-medium">{SITE.ownerName}</span>
          </div>
          <p className="mt-3 text-ink-muted max-w-sm">{SITE.tagline}</p>
        </div>
        <div>
          <div className="eyebrow">SmartHire</div>
          <ul className="mt-4 space-y-2 text-ink-muted">
            <li>
              <Link href="/smarthire/chatbot" className="hover:text-ink">
                CV Chatbot
              </Link>
            </li>
            <li>
              <Link href="/smarthire/analyzer" className="hover:text-ink">
                CV Analyzer
              </Link>
            </li>
            <li>
              <Link href="/smarthire/presence" className="hover:text-ink">
                Presence Analyzer
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="eyebrow">Company</div>
          <ul className="mt-4 space-y-2 text-ink-muted">
            <li>
              <Link href="/ethics" className="hover:text-ink">
                Ethics & AI Policy
              </Link>
            </li>
            <li>
              <Link href="/#case-studies" className="hover:text-ink">
                Case studies
              </Link>
            </li>
            <li>
              <Link href="/#contact" className="hover:text-ink">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-line">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex flex-col md:flex-row items-center justify-between text-xs text-ink-dim gap-2">
          <span>
            © {new Date().getFullYear()} {SITE.ownerName}. Built with Next.js & OpenAI.
          </span>
          <span className="font-mono">v1.0.0</span>
        </div>
      </div>
    </footer>
  );
}
