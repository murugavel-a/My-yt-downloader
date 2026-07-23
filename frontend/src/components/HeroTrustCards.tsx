'use client';

import React from 'react';
import { ShieldCheck, Zap, Download } from 'lucide-react';

export default function HeroTrustCards() {
  const highlights = [
    {
      id: 'free',
      icon: ShieldCheck,
      title: '100% Free & No Sign-Up',
      description: 'Zero subscriptions, hidden fees, or account registration required.',
      iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
      glow: 'hover:border-emerald-500/40 hover:shadow-emerald-500/15',
    },
    {
      id: 'fast',
      icon: Zap,
      title: 'Instant Stream Parsing',
      description: 'Parallel scrapers extract native stream URLs in under 0.2 seconds.',
      iconBg: 'bg-sky-500/15 border-sky-500/30 text-sky-400',
      glow: 'hover:border-sky-500/40 hover:shadow-sky-500/15',
    },
    {
      id: 'unlimited',
      icon: Download,
      title: 'Unlimited HD Downloads',
      description: 'Download unlimited 4K videos and 320kbps MP3 audio files freely.',
      iconBg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400',
      glow: 'hover:border-indigo-500/40 hover:shadow-indigo-500/15',
    },
  ];

  return (
    <div className="w-full mt-14">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
        {highlights.map((h) => {
          const IconComponent = h.icon;
          return (
            <div
              key={h.id}
              className={`glass-card glass-card-hover rounded-3xl p-6 sm:p-7 flex flex-col justify-between group transition-all duration-300 ${h.glow}`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform ${h.iconBg}`}>
                  <IconComponent className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-base mb-1.5 group-hover:text-white transition-colors">
                    {h.title}
                  </h3>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    {h.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
