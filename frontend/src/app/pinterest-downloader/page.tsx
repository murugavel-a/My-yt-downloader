import type { Metadata } from 'next';
import Downloader from '@/features/downloader/Downloader';
import HeroTrustCards from '@/components/HeroTrustCards';
import FaqAccordion from '@/components/FaqAccordion';
import CtaSection from '@/components/CtaSection';
import { Film, Image as ImageIcon } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pinterest Video Downloader - Pins & GIFs | Free Video Downloader',
  description: 'Download Pinterest video pins, idea pins, animated GIFs, and high-resolution images for free. Fast, HD quality, no sign-up required.',
  alternates: {
    canonical: 'https://freevideodownloader.com/pinterest-downloader',
  },
  openGraph: {
    title: 'Pinterest Video Downloader - Pins & GIFs | Free Video Downloader',
    description: 'Download Pinterest video pins, idea pins, animated GIFs, and high-resolution images for free. Fast, HD quality, no sign-up required.',
    url: 'https://freevideodownloader.com/pinterest-downloader',
  },
};

export default function PinterestDownloaderPage() {
  return (
    <div className="w-full flex flex-col items-center">
      
      {/* HERO SECTION */}
      <section className="w-full max-w-5xl mx-auto pt-10 sm:pt-16 pb-16 px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6 leading-[1.12]">
          Pinterest Video & <span className="text-red-400">Image Downloader</span>
        </h1>

        <p className="text-slate-300 text-base sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Save full-resolution Pinterest video pins, animated GIFs, and idea pins directly to your computer or phone.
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
            How to Download Pinterest Videos & Pins
          </h2>
          <ol className="list-decimal list-inside space-y-3 text-slate-300 leading-relaxed">
            <li>Open Pinterest and copy the pin link or video URL.</li>
            <li>Paste the URL into the search field above and click <strong className="text-white">Start</strong>.</li>
            <li>Select the video pin resolution or original image stream.</li>
            <li>Click <strong className="text-white">Download</strong> to save the pin directly to your device.</li>
          </ol>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-3 text-red-400 font-bold text-lg">
                <Film className="w-5 h-5" /> Pinterest Video Pins
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Download HD MP4 video pins and animated idea pins directly without watermark or quality degradation.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-3 text-amber-400 font-bold text-lg">
                <ImageIcon className="w-5 h-5" /> High-Resolution Images
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Save original uncompressed Pinterest images and full-size infographics.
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
