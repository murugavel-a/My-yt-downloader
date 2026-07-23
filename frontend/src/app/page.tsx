import Image from 'next/image';
import Downloader from '@/features/downloader/Downloader';
import HeroTrustCards from '@/components/HeroTrustCards';
import PlatformShowcase from '@/components/PlatformShowcase';
import FeaturesBento from '@/components/FeaturesBento';
import Benefits from '@/components/Benefits';
import FaqAccordion from '@/components/FaqAccordion';
import CtaSection from '@/components/CtaSection';

export default function Home() {
  return (
    <div className="w-full flex flex-col items-center">
      
      {/* PRIMARY HERO FEATURE: FREE VIDEO DOWNLOADER */}
      <section id="downloader" className="w-full max-w-5xl mx-auto pt-10 sm:pt-16 pb-20 px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center relative z-10">
        
        {/* Brand Logo above Headline */}
        <div className="flex flex-col items-center mb-6 group cursor-pointer">
          <div className="w-16 h-16 sm:w-20 sm:h-20 relative rounded-2xl overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-300 mb-3 border border-[#6366f1]/20">
            <Image
              src="/logos/logo.png"
              alt="Free Video Downloader Logo"
              width={80}
              height={80}
              priority
              className="w-full h-full object-contain rounded-2xl"
            />
          </div>
          <span className="text-sm font-semibold tracking-wider uppercase text-[#38bdf8]">
            Free Video Downloader
          </span>
        </div>

        {/* Clear Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white mb-6 leading-[1.12] max-w-4xl">
          Download Videos from <span className="gradient-text">YouTube, Instagram</span> & <span className="text-red-400">Pinterest</span> in HD Quality
        </h1>

        {/* Supporting Text */}
        <p className="text-slate-300 text-base sm:text-xl max-w-2xl mx-auto mb-8 leading-relaxed font-normal">
          Fast, free, and secure online downloader. Extract 4K videos, Shorts, Reels, Carousels, and 320kbps MP3 audio in seconds without any registration.
        </p>

        {/* Integrated Official Brand Platform Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold shadow-lg backdrop-blur-md">
            <Image src="/platforms/youtube.png" width={20} height={20} alt="YouTube" className="w-5 h-5 object-contain" />
            <span>YouTube 4K & MP3</span>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-xs font-bold shadow-lg backdrop-blur-md">
            <Image src="/platforms/instagram.png" width={20} height={20} alt="Instagram" className="w-5 h-5 object-contain" />
            <span>Instagram Reels & Posts</span>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-red-600/10 border border-red-600/30 text-red-300 text-xs font-bold shadow-lg backdrop-blur-md">
            <Image src="/platforms/pinterest.png" width={20} height={20} alt="Pinterest" className="w-5 h-5 object-contain" />
            <span>Pinterest Pins & Videos</span>
          </div>
        </div>

        {/* Downloader Tool Input Feature */}
        <div className="w-full shadow-2xl rounded-3xl">
          <Downloader />
        </div>

        {/* Standout Elevated Trust Highlight Cards */}
        <HeroTrustCards />

      </section>

      {/* SECTION 2: SUPPORTED PLATFORMS SHOWCASE */}
      <PlatformShowcase />

      {/* SECTION 3: BENTO GRID FEATURES */}
      <FeaturesBento />

      {/* SECTION 4: BENEFITS & COMPARISON */}
      <Benefits />

      {/* SECTION 5: FREQUENTLY ASKED QUESTIONS */}
      <FaqAccordion />

      {/* SECTION 6: CALL TO ACTION */}
      <CtaSection />

    </div>
  );
}
