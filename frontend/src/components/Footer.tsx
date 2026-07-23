import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#070a10] border-t border-slate-800/80 pt-16 pb-12 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 relative rounded-xl overflow-hidden shadow-lg border border-[#6366f1]/20">
                <Image
                  src="/logos/logo.png"
                  alt="Free Video Downloader Logo"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Free Video Downloader
              </span>
            </Link>
            <p className="text-slate-400 text-xs leading-relaxed">
              Fast, free, and secure online downloader. Extract 4K videos, Reels, Shorts, and 320kbps MP3 audio streams from YouTube, Instagram, and Pinterest.
            </p>
          </div>

          {/* Quick Tools */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Platform Tools
            </h4>
            <ul className="space-y-2 text-xs font-semibold text-slate-400">
              <li>
                <Link href="/youtube-downloader" className="hover:text-[#38bdf8] transition-colors">
                  YouTube Downloader
                </Link>
              </li>
              <li>
                <Link href="/instagram-downloader" className="hover:text-[#38bdf8] transition-colors">
                  Instagram Downloader
                </Link>
              </li>
              <li>
                <Link href="/pinterest-downloader" className="hover:text-[#38bdf8] transition-colors">
                  Pinterest Downloader
                </Link>
              </li>
            </ul>
          </div>

          {/* Key Features */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Supported Formats
            </h4>
            <ul className="space-y-2 text-xs font-semibold text-slate-400">
              <li>4K UHD & 1080p Full HD MP4</li>
              <li>320kbps Studio MP3 Audio</li>
              <li>Instagram Reels & Carousels</li>
              <li>Pinterest Video Pins & GIFs</li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Legal & Policy
            </h4>
            <ul className="space-y-2 text-xs font-semibold text-slate-400">
              <li>
                <Link href="/privacy" className="hover:text-[#38bdf8] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#38bdf8] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/dmca" className="hover:text-[#38bdf8] transition-colors">
                  DMCA Compliance
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Copyright Disclaimer */}
        <div className="pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {currentYear} Free Video Downloader. All rights reserved.</p>
          <p className="text-[11px] text-slate-400 text-center sm:text-right">
            Disclaimer: This tool is intended for personal media backup only. Please respect copyright laws.
          </p>
        </div>

      </div>
    </footer>
  );
}
