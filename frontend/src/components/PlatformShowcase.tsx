'use client';

import React from 'react';
import Image from 'next/image';
import { Film, Music, Layers, Image as ImageIcon, Sparkles, CheckCircle2 } from 'lucide-react';

export default function PlatformShowcase() {
  const platforms = [
    {
      id: 'youtube',
      name: 'YouTube Downloader',
      logo: '/platforms/youtube.png',
      badge: 'YouTube',
      badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      iconBg: 'bg-rose-500/10 border-rose-500/30',
      glow: 'group-hover:border-rose-500/40 group-hover:shadow-rose-500/15',
      description: 'Extract 4K UHD videos, Shorts, and 320kbps MP3 audio streams directly from YouTube.',
      features: [
        { label: '4K 2160p & 1080p Full HD', icon: Film },
        { label: 'YouTube Shorts Extraction', icon: Film },
        { label: '320kbps High-Bitrate MP3', icon: Music },
        { label: 'MP4 & WEBM Formats', icon: CheckCircle2 },
      ],
    },
    {
      id: 'instagram',
      name: 'Instagram Downloader',
      logo: '/platforms/instagram.png',
      badge: 'Instagram',
      badgeClass: 'bg-pink-500/15 text-pink-400 border-pink-500/30',
      iconBg: 'bg-pink-500/10 border-pink-500/30',
      glow: 'group-hover:border-pink-500/40 group-hover:shadow-pink-500/15',
      description: 'Download Instagram Reels, multi-item Carousel posts, and photo/video feeds instantly.',
      features: [
        { label: 'Instagram Reels Video', icon: Film },
        { label: 'Carousel Multi-Item Posts', icon: Layers },
        { label: 'HD Photo & Video Downloads', icon: ImageIcon },
        { label: 'No Login Required', icon: CheckCircle2 },
      ],
    },
    {
      id: 'pinterest',
      name: 'Pinterest Downloader',
      logo: '/platforms/pinterest.png',
      badge: 'Pinterest',
      badgeClass: 'bg-red-600/15 text-red-300 border-red-600/30',
      iconBg: 'bg-red-600/10 border-red-600/30',
      glow: 'group-hover:border-red-600/40 group-hover:shadow-red-600/15',
      description: 'Save Pinterest video pins, animated GIF pins, and high-resolution idea pins to your device.',
      features: [
        { label: 'Pinterest Video Pins', icon: Film },
        { label: 'Idea Pins & GIFs', icon: Film },
        { label: 'Full Resolution Images', icon: ImageIcon },
        { label: 'Direct Pin Download', icon: CheckCircle2 },
      ],
    },
  ];

  return (
    <section id="platforms" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6366f1]/10 border border-[#6366f1]/20 text-[#38bdf8] text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Supported Platforms</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-6">
            Multi-Platform <span className="gradient-text-accent">Media Extraction</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Directly download videos, audio, reels, and pins from the web&apos;s most popular media platforms.
          </p>
        </div>

        {/* 3-Column Platform Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {platforms.map((p) => {
            return (
              <div
                key={p.id}
                className={`glass-card glass-card-hover rounded-3xl p-8 flex flex-col justify-between relative group transition-all duration-300 ${p.glow}`}
              >
                <div>
                  {/* Platform Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center shadow-lg p-2.5 ${p.iconBg}`}>
                      <Image
                        src={p.logo}
                        alt={`${p.name} logo`}
                        width={40}
                        height={40}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${p.badgeClass}`}>
                      {p.badge}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-3">
                    {p.name}
                  </h3>

                  <p className="text-slate-300 text-sm leading-relaxed mb-8">
                    {p.description}
                  </p>
                </div>

                {/* Platform Capabilities List */}
                <div className="space-y-3 pt-6 border-t border-slate-800/80">
                  {p.features.map((f, idx) => {
                    const FIcon = f.icon;
                    return (
                      <div key={idx} className="flex items-center gap-3 text-xs font-semibold text-slate-200">
                        <FIcon className="w-4 h-4 text-[#38bdf8] shrink-0" />
                        <span>{f.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
