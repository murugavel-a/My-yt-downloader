'use client';

import React from 'react';
import { Zap, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function CtaSection() {
  return (
    <section className="py-16 sm:py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="relative rounded-3xl p-8 sm:p-14 overflow-hidden border border-[#6366f1]/30 bg-gradient-to-b from-[#4f46e5]/20 to-[#0f172a] shadow-2xl text-center flex flex-col items-center">
          
          {/* Background Ambient Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#6366f1]/20 rounded-full blur-[130px] pointer-events-none"></div>

          <div className="w-14 h-14 rounded-2xl bg-[#6366f1]/20 border border-[#6366f1]/40 flex items-center justify-center text-[#38bdf8] mb-6 animate-float">
            <Zap className="w-7 h-7 fill-[#6366f1]/30" />
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-6 max-w-2xl leading-tight">
            Ready to Experience <span className="gradient-text-accent">Lightning Fast</span> Downloads?
          </h2>

          <p className="text-slate-300 text-base sm:text-lg max-w-xl mb-10 leading-relaxed">
            No signup, no waiting timers, and no installation required. Paste your YouTube link and download instantly in original 4K or 320kbps MP3 format.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <a
              href="#downloader"
              className="gradient-button text-white font-bold text-base px-8 py-4 rounded-2xl flex items-center gap-3 shadow-xl shadow-[#6366f1]/30 hover:scale-105 active:scale-95 transition-all"
            >
              <span>Paste URL & Download</span>
              <ArrowUpRight className="w-5 h-5" />
            </a>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 sm:ml-4">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Free & Virus-Free</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
