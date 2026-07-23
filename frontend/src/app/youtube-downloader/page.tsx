import type { Metadata } from 'next';
import Downloader from '@/features/downloader/Downloader';
import HeroTrustCards from '@/components/HeroTrustCards';
import FaqAccordion from '@/components/FaqAccordion';
import CtaSection from '@/components/CtaSection';
import { Film, Music } from 'lucide-react';

export const metadata: Metadata = {
  title: 'YouTube Video Downloader - 4K & MP3 | Free Video Downloader',
  description: 'Download YouTube videos, Shorts, and extract 320kbps MP3 audio in 4K UHD for free. Fast, unlimited downloads with no sign-up required.',
  alternates: {
    canonical: 'https://freevideodownloader.com/youtube-downloader',
  },
  openGraph: {
    title: 'YouTube Video Downloader - 4K & MP3 | Free Video Downloader',
    description: 'Download YouTube videos, Shorts, and extract 320kbps MP3 audio in 4K UHD for free. Fast, unlimited downloads with no sign-up required.',
    url: 'https://freevideodownloader.com/youtube-downloader',
  },
};

export default function YoutubeDownloaderPage() {
  return (
    <div className="w-full flex flex-col items-center">
      
      {/* HERO SECTION */}
      <section className="w-full max-w-5xl mx-auto pt-10 sm:pt-16 pb-16 px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6 leading-[1.12]">
          YouTube Video Downloader <span className="text-rose-500">& MP3 Converter</span>
        </h1>

        <p className="text-slate-300 text-base sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Save YouTube videos in 4K UHD (2160p), download YouTube Shorts, or extract studio-grade 320kbps MP3 audio tracks instantly for free.
        </p>

        <div className="w-full shadow-2xl rounded-3xl">
          <Downloader />
        </div>

        <HeroTrustCards />
      </section>

      {/* SEO CONTENT SECTION */}
      <section className="py-16 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-slate-300">
        <div className="glass-card rounded-3xl p-8 sm:p-12 space-y-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
            How to Download YouTube Videos & MP3 Audio
          </h2>
          <ol className="list-decimal list-inside space-y-3 text-slate-300 leading-relaxed">
            <li>Copy the URL of the YouTube video, Short, or stream you want to download.</li>
            <li>Paste the URL into the search box above and click <strong className="text-white">Start</strong>.</li>
            <li>Select your preferred quality format (4K 2160p, 1080p Full HD, or 320kbps MP3).</li>
            <li>Click <strong className="text-white">Download</strong> to save the file directly to your device.</li>
          </ol>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-3 text-rose-400 font-bold text-lg">
                <Film className="w-5 h-5" /> 4K Ultra HD Video Downloads
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Extract raw 2160p, 1440p, and 1080p MP4 videos directly from YouTube servers without quality loss or watermarks.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-3 text-[#38bdf8] font-bold text-lg">
                <Music className="w-5 h-5" /> High Quality 320kbps MP3
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Convert music videos, podcasts, and audio tracks into crystal-clear MP3 files instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FaqAccordion />
      <CtaSection />

    </div>
  );
}
