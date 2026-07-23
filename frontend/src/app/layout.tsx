import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JsonLdSchema from '@/components/JsonLdSchema';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://freevideodownloader.com'),
  title: 'Free Video Downloader | YouTube, Instagram & Pinterest',
  description: 'Download videos, reels, shorts, pins, and images from YouTube, Instagram, and Pinterest for free. Fast, secure, high-quality downloads with no sign-up required.',
  verification: {
    google: 'google-site-verification-token-placeholder',
    yandex: 'yandex-verification-token-placeholder',
  },
  icons: {
    icon: [
      { url: '/favicons/favicon.ico' },
      { url: '/favicons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [
      { url: '/favicons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/favicons/site.webmanifest',
  openGraph: {
    title: 'Free Video Downloader | YouTube, Instagram & Pinterest',
    description: 'Download videos, reels, shorts, pins, and images from YouTube, Instagram, and Pinterest for free. Fast, secure, high-quality downloads with no sign-up required.',
    url: 'https://freevideodownloader.com',
    siteName: 'Free Video Downloader',
    type: 'website',
    images: [
      {
        url: '/logos/logo.png',
        width: 512,
        height: 512,
        alt: 'Free Video Downloader Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Video Downloader | YouTube, Instagram & Pinterest',
    description: 'Download videos, reels, shorts, pins, and images from YouTube, Instagram, and Pinterest for free. Fast, secure, high-quality downloads with no sign-up required.',
    images: ['/logos/logo.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${plusJakartaSans.variable}`}>
      <body className="bg-[#090d16] text-slate-100 min-h-screen flex flex-col font-sans selection:bg-[#6366f1] selection:text-white">
        
        {/* Inject JSON-LD Schema.org Structured Data */}
        <JsonLdSchema />

        {/* Sticky Frosted Header */}
        <Navbar />

        {/* Main Content Container with Ambient Lighting */}
        <main className="flex-1 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none -z-10">
            <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[#6366f1]/15 blur-[150px] animate-pulse-glow"></div>
            <div className="absolute top-[30%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#38bdf8]/10 blur-[150px] animate-pulse-glow"></div>
            <div className="absolute top-[65%] left-[20%] w-[550px] h-[550px] rounded-full bg-[#4f46e5]/12 blur-[160px]"></div>
          </div>

          {children}
        </main>

        {/* Global Footer */}
        <Footer />
      </body>
    </html>
  );
}
