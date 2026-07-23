'use client';

import React from 'react';
import { Film, Music, Zap, Shield, Globe, Sparkles } from 'lucide-react';

export default function FeaturesBento() {
  return (
    <section id="features" className="py-20 sm:py-28 relative">
      {/* Background radial Indigo accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#6366f1]/10 blur-[150px] rounded-full pointer-events-none -z-10"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6366f1]/10 border border-[#6366f1]/20 text-[#38bdf8] text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Gen Extraction Engine</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Engineered for <span className="gradient-text-accent">Unmatched Speed</span> and Quality
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Experience the internet&apos;s most advanced media downloader. Powered by high-speed parallel scrapers with full 4K UHD and 320kbps audio support.
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          
          {/* Bento Card 1: 4K UHD */}
          <div className="md:col-span-2 lg:col-span-2 glass-card glass-card-hover rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none">
              <Film className="w-48 h-48 text-[#6366f1]" />
            </div>

            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#6366f1]/15 border border-[#6366f1]/30 flex items-center justify-center text-[#38bdf8] mb-6 group-hover:scale-110 transition-transform">
                <Film className="w-6 h-6" />
              </div>
              <div className="inline-block px-3 py-1 rounded-md bg-[#6366f1]/15 text-[#38bdf8] text-xs font-bold uppercase tracking-wider mb-3">
                Max Resolution
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                4K Ultra HD & 60 FPS Preservation
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-md">
                Download videos in native full quality up to 4K 2160p with zero re-encoding loss. Extract original high-fps video streams instantly.
              </p>
            </div>

            {/* Visual Quality Pill Showcase */}
            <div className="mt-8 flex flex-wrap gap-2">
              {['4K 2160p', '1080p Full HD', '60 FPS', 'HDR', 'MP4 / WEBM'].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Bento Card 2: High Bitrate Audio */}
          <div className="md:col-span-1 lg:col-span-2 glass-card glass-card-hover rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none">
              <Music className="w-40 h-40 text-[#38bdf8]" />
            </div>

            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#38bdf8]/15 border border-[#38bdf8]/30 flex items-center justify-center text-[#38bdf8] mb-6 group-hover:scale-110 transition-transform">
                <Music className="w-6 h-6" />
              </div>
              <div className="inline-block px-3 py-1 rounded-md bg-[#38bdf8]/15 text-[#38bdf8] text-xs font-bold uppercase tracking-wider mb-3">
                Crystal Clear Sound
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Studio-Grade 320kbps Audio
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Extract lossless audio tracks directly from videos. Convert any YouTube music video or podcast into high-bitrate MP3 or M4A files in seconds.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <div className="h-2 flex-1 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div className="h-full bg-gradient-to-r from-[#6366f1] to-[#38bdf8] w-4/5 rounded-full animate-pulse"></div>
              </div>
              <span className="text-xs font-semibold text-[#38bdf8]">320 kbps</span>
            </div>
          </div>

          {/* Bento Card 3: Lightning Speed Parsing */}
          <div className="glass-card glass-card-hover rounded-3xl p-6 sm:p-8 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                0.2s Parsing Speed
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                High-throughput engine fetches stream URLs almost instantaneously with zero queuing.
              </p>
            </div>
          </div>

          {/* Bento Card 4: Multi-Platform Support */}
          <div className="glass-card glass-card-hover rounded-3xl p-6 sm:p-8 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Multi-Platform
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Seamless support for YouTube, Shorts, Instagram Reels, TikTok, and Pinterest.
              </p>
            </div>
          </div>

          {/* Bento Card 5: Private & Secure */}
          <div className="md:col-span-2 lg:col-span-2 glass-card glass-card-hover rounded-3xl p-6 sm:p-8 flex flex-col justify-between group">
            <div className="flex items-start justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  100% Private & Ad-Free Interface
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed max-w-lg">
                  No popup spam, no aggressive tracking, and no account creation required. Direct CDN download links straight to your device.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
