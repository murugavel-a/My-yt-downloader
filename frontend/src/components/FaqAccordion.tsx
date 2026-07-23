'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Is Free Video Downloader completely free to use?',
      a: 'Yes! Free Video Downloader is 100% free with unlimited downloads. There are no subscriptions, hidden fees, paywalls, or limits on how many videos you can convert.',
    },
    {
      q: 'What video resolutions and audio formats are supported?',
      a: 'We support all native YouTube resolutions including 4K (2160p), 2K (1440p), 1080p Full HD, 720p, 480p, and 360p in MP4 and WEBM formats. For audio extraction, we offer high-bitrate MP3 and M4A up to 320kbps.',
    },
    {
      q: 'Can I use this on my iPhone, iPad, or Android phone?',
      a: 'Absolutely. Free Video Downloader is fully responsive and optimized for mobile browsers. On iOS (Safari) and Android (Chrome), direct download links save straight to your files or camera roll.',
    },
    {
      q: 'Do I need to install any software, app, or browser extension?',
      a: 'No installation required! The entire extraction process happens on our cloud edge servers directly in your browser. Just paste the URL and click download.',
    },
    {
      q: 'Is it legal and safe to download videos?',
      a: 'Downloading public videos for personal offline viewing, research, or fair use is generally safe. However, you should respect copyright law and creator terms. Please refer to our Terms of Service for full guidelines.',
    },
    {
      q: 'Why is Free Video Downloader so much faster than other converters?',
      a: 'Our backend uses an ultra-low latency streaming engine with dynamic multi-threaded stream parsing. We don\'t force re-encoding when native streams exist, giving you immediate direct CDN links.',
    },
  ];

  return (
    <section id="faq" className="py-20 sm:py-28 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6366f1]/10 border border-[#6366f1]/20 text-[#38bdf8] text-xs font-semibold uppercase tracking-wider mb-4">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-6">
            Frequently Asked <span className="gradient-text-accent">Questions</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Everything you need to know about Free Video Downloader, media quality, and formats.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 font-bold text-white text-base sm:text-lg hover:text-[#38bdf8] transition-colors focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 bg-[#6366f1]/20 text-[#38bdf8]' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 text-slate-300 text-sm sm:text-base leading-relaxed border-t border-slate-800/50 pt-4 animate-in fade-in duration-300">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
