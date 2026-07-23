'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, Sparkles, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full glass-nav backdrop-blur-xl bg-[#090d16]/80 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        
        {/* Brand Logo Identity */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 sm:w-11 sm:h-11 relative rounded-xl overflow-hidden shadow-lg group-hover:scale-105 transition-transform duration-300 border border-[#6366f1]/20">
            <Image
              src="/logos/logo.png"
              alt="Free Video Downloader Logo"
              width={44}
              height={44}
              priority
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-[#38bdf8] transition-colors leading-tight">
              Free Video Downloader
            </span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest hidden sm:block">
              Multi-Platform HD Extraction
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-300">
          <Link href="#features" className="hover:text-white transition-colors py-1">
            Features
          </Link>
          <Link href="#platforms" className="hover:text-white transition-colors py-1">
            Supported Platforms
          </Link>
          <Link href="#faq" className="hover:text-white transition-colors py-1">
            FAQ
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Server Ready</span>
          </div>
          <Link
            href="#downloader"
            className="gradient-button text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-[#6366f1]/20 hover:shadow-[#6366f1]/40 transition-all active:scale-95 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Download Now</span>
          </Link>
        </div>

        {/* Mobile Menu Hamburger Button */}
        <div className="flex md:hidden items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900 border border-slate-800 focus:outline-none cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0f172a] border-b border-slate-800 px-4 pt-4 pb-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <nav className="flex flex-col space-y-3 text-sm font-semibold text-slate-200">
            <Link 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Features
            </Link>
            <Link 
              href="#platforms" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Supported Platforms
            </Link>
            <Link 
              href="#faq" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors"
            >
              FAQ
            </Link>
          </nav>
          <div className="pt-2 border-t border-slate-800 flex flex-col gap-3">
            <Link
              href="#downloader"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full gradient-button text-white py-3 rounded-xl font-bold text-center text-sm shadow-lg flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Downloading</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
