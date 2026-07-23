import type { Metadata } from 'next';
import Downloader from '@/features/downloader/Downloader';
import HeroTrustCards from '@/components/HeroTrustCards';
import FaqAccordion from '@/components/FaqAccordion';
import CtaSection from '@/components/CtaSection';
import { Film, Layers } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Instagram Reels & Video Downloader | Free Video Downloader',
  description: 'Download Instagram Reels, Carousel posts, feed videos, and photos for free in HD quality. Fast download with no registration required.',
  alternates: {
    canonical: 'https://freevideodownloader.com/instagram-downloader',
  },
  openGraph: {
    title: 'Instagram Reels & Video Downloader | Free Video Downloader',
    description: 'Download Instagram Reels, Carousel posts, feed videos, and photos for free in HD quality. Fast download with no registration required.',
    url: 'https://freevideodownloader.com/instagram-downloader',
  },
};

export default function InstagramDownloaderPage() {
  return (
    <div className="w-full flex flex-col items-center">
      
      {/* HERO SECTION */}
      <section className="w-full max-w-5xl mx-auto pt-10 sm:pt-16 pb-16 px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6 leading-[1.12]">
          Instagram Reels & <span className="gradient-text-accent">Video Downloader</span>
        </h1>

        <p className="text-slate-300 text-base sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Save high-definition Instagram Reels, multi-slide Carousel posts, and feed videos directly to your device without logging in.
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
            How to Download Instagram Reels & Photos
          </h2>
          <ol className="list-decimal list-inside space-y-3 text-slate-300 leading-relaxed">
            <li>Open Instagram and copy the link to the Reel or Carousel post.</li>
            <li>Paste the URL into the search input above and click <strong className="text-white">Start</strong>.</li>
            <li>Preview the extracted media items and select your preferred media stream.</li>
            <li>Click <strong className="text-white">Download</strong> to save the file to your camera roll or downloads folder.</li>
          </ol>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-3 text-pink-400 font-bold text-lg">
                <Film className="w-5 h-5" /> Instagram Reels HD Video
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Download trending Instagram Reels in original 1080p video quality with full audio.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-3 text-purple-400 font-bold text-lg">
                <Layers className="w-5 h-5" /> Carousel Multi-Item Extractor
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Download all individual photos and video slides from multi-post Instagram carousels in one click.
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
