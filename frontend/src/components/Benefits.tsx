'use client';

import React from 'react';
import { Check, X, ShieldAlert, Sparkles } from 'lucide-react';

export default function Benefits() {
  const comparisons = [
    {
      feature: 'Download Speed',
      us: 'Instant 0.2s direct stream link',
      them: 'Slow processing queues & waiting timers',
    },
    {
      feature: 'Ad & Popup Policy',
      us: '100% Clean, zero redirects or popups',
      them: 'Aggressive banner ads & deceptive popups',
    },
    {
      feature: 'Max Quality',
      us: 'Native 4K 2160p / 60 FPS & 320kbps Audio',
      them: 'Capped at 720p / 128kbps unless paid',
    },
    {
      feature: 'Registration & Privacy',
      us: 'No sign-up required, zero logging',
      them: 'Requires email registration or installation',
    },
    {
      feature: 'Device Compatibility',
      us: 'Works on iOS, Android, macOS, Windows',
      them: 'Mobile web restrictions or app installs',
    },
  ];

  return (
    <section id="benefits" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6366f1]/10 border border-[#6366f1]/20 text-[#38bdf8] text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Why Choose Free Video Downloader</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-6">
            The Difference is <span className="gradient-text-accent">Clear</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Say goodbye to slow converters, fake download buttons, and shady malware popups.
          </p>
        </div>

        {/* Comparison Table / Cards */}
        <div className="glass-card rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-slate-800 text-sm font-bold uppercase tracking-wider text-slate-400 hidden md:grid">
            <div>Feature</div>
            <div className="text-[#38bdf8] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#6366f1]" /> Free Video Downloader
            </div>
            <div className="text-slate-500 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-500" /> Other Converters
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {comparisons.map((item, idx) => (
              <div
                key={idx}
                className="py-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center hover:bg-slate-900/40 px-2 rounded-xl transition-colors"
              >
                <div className="font-semibold text-white text-base md:text-sm">
                  {item.feature}
                </div>

                {/* Us */}
                <div className="flex items-center gap-3 text-emerald-400 text-sm font-medium">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400">
                    <Check className="w-4 h-4" />
                  </div>
                  <span>{item.us}</span>
                </div>

                {/* Them */}
                <div className="flex items-center gap-3 text-slate-400 text-sm">
                  <div className="w-6 h-6 rounded-full bg-rose-500/10 flex items-center justify-center shrink-0 text-rose-400">
                    <X className="w-4 h-4" />
                  </div>
                  <span>{item.them}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
