import type { Metadata } from 'next';
import '../styles/globals.css';
import Navbar from '@/components/sections/Navbar';
import Footer from '@/components/sections/Footer';
import PortfolioChatBot from '@/components/PortfolioChatBot';
import { SITE } from '@/lib/content';

export const metadata: Metadata = {
  title: `${SITE.ownerName} — ${SITE.role}`,
  description: SITE.tagline,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    title: `${SITE.ownerName} — ${SITE.role}`,
    description: SITE.tagline,
    type: 'website',
  },
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <Navbar />
        <main className="relative">{children}</main>
        <Footer />
        {/* Portfolio chatbot — visible on every page */}
        <PortfolioChatBot />
      </body>
    </html>
  );
}
