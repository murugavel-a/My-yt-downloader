'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  Search, Loader2, DownloadCloud, AlertCircle, X, Check, 
  ChevronDown, Video as VideoIcon, Clipboard, Sparkles, Pause, Play, Trash2, Layers, Filter, Star, Music, Film, Headphones
} from 'lucide-react';

interface Format {
  format_id: string;
  ext: string;
  resolution: string;
  filesize?: number;
  format_note?: string;
  vcodec?: string;
  acodec?: string;
  fps?: number;
  height?: number;
  width?: number;
  isAudioOnly?: boolean;
  abr?: number;
}

interface CarouselItem {
  id: string;
  url: string;
  thumbnail: string;
  title: string;
  isVideo: boolean;
}

interface Metadata {
  title: string;
  thumbnail: string;
  duration: number;
  platform?: string;
  isCarousel?: boolean;
  items?: CarouselItem[];
  formats: Format[];
}

interface SystemStatus {
  platforms: {
    youtube?: { available: boolean };
    instagram?: { available: boolean };
    pinterest?: { available: boolean };
  };
}

const YoutubeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const InstagramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const PinterestIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.367 18.62 0 12.017 0z"/>
  </svg>
);

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

type MainTab = 'video' | 'audio';
type VideoFilter = 'all' | 'recommended' | 'hd' | 'mp4' | 'webm';
type AudioFilter = 'all' | 'best' | 'mp3' | 'm4a' | 'aac' | 'opus';

export default function Downloader() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<string>('');
  const [downloading, setDownloading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ percent: number; speed: string; downloaded: string; eta: string } | null>(null);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [imageError, setImageError] = useState(false);
  
  // PRIMARY SEPARATION TABS STATE
  const [activeTab, setActiveTab] = useState<MainTab>('video');
  const [videoFilter, setVideoFilter] = useState<VideoFilter>('all');
  const [audioFilter, setAudioFilter] = useState<AudioFilter>('all');
  const [showAllVideo, setShowAllVideo] = useState(false);
  const [showAllAudio, setShowAllAudio] = useState(false);

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/status`)
      .then((res) => res.json())
      .then((data) => setSystemStatus(data))
      .catch(() => console.log('Could not fetch system status'));
  }, []);

  const detectPlatform = (inputUrl: string) => {
    if (!inputUrl) return null;
    const lower = inputUrl.toLowerCase();
    if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
    if (lower.includes('instagram.com')) return 'instagram';
    if (lower.includes('pinterest.com') || lower.includes('pin.it')) return 'pinterest';
    return null;
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setUrl(text);
    } catch (err) {
      console.error('Failed to read clipboard:', err);
    }
  };

  const getProxiedImageUrl = (originalUrl: string) => {
    if (!originalUrl) return '';
    return `${BACKEND_URL}/api/proxy-image?url=${encodeURIComponent(originalUrl)}`;
  };

  const fetchMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError('');
    setMetadata(null);
    setImageError(false);
    setDownloadUrl('');
    setProgress(null);
    setIsPaused(false);
    setCurrentJobId(null);
    setVideoFilter('all');
    setAudioFilter('all');
    setShowAllVideo(false);
    setShowAllAudio(false);
    
    try {
      const res = await fetch(`${BACKEND_URL}/api/metadata`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch video details');
      
      setMetadata(data);

      const allVideo = (data.formats || []).filter((f: Format) => !f.isAudioOnly && f.vcodec !== 'none');
      const allAudio = (data.formats || []).filter((f: Format) => f.isAudioOnly || f.vcodec === 'none');

      // Auto Pre-select depending on initial tab
      if (allVideo.length > 0) {
        setActiveTab('video');
        const sortedVideo = [...allVideo].sort((a, b) => getHeight(b) - getHeight(a));
        setSelectedFormat(sortedVideo[0].format_id);
      } else if (allAudio.length > 0) {
        setActiveTab('audio');
        setSelectedFormat(allAudio[0].format_id);
      } else if (data.formats && data.formats.length > 0) {
        setSelectedFormat(data.formats[0].format_id);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: MainTab) => {
    setActiveTab(tab);
    setDownloadUrl('');
    setDownloading(false);
    setProgress(null);
    setError('');

    if (!metadata?.formats) return;

    if (tab === 'video') {
      const vFormats = metadata.formats.filter(f => !f.isAudioOnly && f.vcodec !== 'none');
      if (vFormats.length > 0) {
        const sorted = [...vFormats].sort((a, b) => getHeight(b) - getHeight(a));
        setSelectedFormat(sorted[0].format_id);
      }
    } else {
      const aFormats = metadata.formats.filter(f => f.isAudioOnly || f.vcodec === 'none');
      if (aFormats.length > 0) {
        const sorted = [...aFormats].sort((a, b) => (b.filesize || 0) - (a.filesize || 0));
        setSelectedFormat(sorted[0].format_id);
      }
    }
  };

  const startDownload = async () => {
    if (!selectedFormat) return;
    
    setDownloading(true);
    setIsPaused(false);
    setError('');
    setDownloadUrl('');
    setProgress({ percent: 0, speed: 'Starting download...', downloaded: '0 MB', eta: '--:--' });
    
    const isAudioOnly = activeTab === 'audio';

    try {
      const res = await fetch(`${BACKEND_URL}/api/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          url, 
          format_id: selectedFormat, 
          isAudioOnly,
          isCarousel: metadata?.isCarousel,
          items: metadata?.items,
          title: metadata?.title
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start download');
      
      setCurrentJobId(data.jobId);
      listenToProgress(data.jobId);
    } catch (err: any) {
      setError(err.message);
      setDownloading(false);
      setProgress(null);
      setCurrentJobId(null);
    }
  };

  const handlePauseToggle = async () => {
    if (!currentJobId) return;
    const endpoint = isPaused ? 'resume' : 'pause';
    try {
      await fetch(`${BACKEND_URL}/api/jobs/${currentJobId}/${endpoint}`, { method: 'POST' });
      setIsPaused(!isPaused);
    } catch (err: any) {
      console.error(`Error sending ${endpoint} command:`, err);
    }
  };

  const handleCancel = async () => {
    if (!currentJobId) return;
    try {
      await fetch(`${BACKEND_URL}/api/jobs/${currentJobId}/cancel`, { method: 'POST' });
    } catch (err: any) {
      console.error('Error sending cancel command:', err);
    } finally {
      setDownloading(false);
      setProgress(null);
      setIsPaused(false);
      setCurrentJobId(null);
      setDownloadUrl('');
    }
  };

  const listenToProgress = (jobId: string) => {
    const eventSource = new EventSource(`${BACKEND_URL}/api/progress/${jobId}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.state === 'completed') {
          setDownloading(false);
          const titleParam = metadata?.title ? `?title=${encodeURIComponent(metadata.title)}` : '';
          const fullDownloadUrl = `${BACKEND_URL}${data.downloadUrl}${titleParam}`;
          setDownloadUrl(fullDownloadUrl);
          setProgress(null);
          setIsPaused(false);
          setCurrentJobId(null);
          eventSource.close();

          const link = document.createElement('a');
          link.href = fullDownloadUrl;
          link.download = '';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else if (data.state === 'failed') {
          setError(data.error || 'Download failed');
          setDownloading(false);
          setProgress(null);
          setIsPaused(false);
          setCurrentJobId(null);
          eventSource.close();
        } else if (data.state === 'cancelled') {
          setDownloading(false);
          setProgress(null);
          setIsPaused(false);
          setCurrentJobId(null);
          eventSource.close();
        } else if (data.state === 'paused') {
          setIsPaused(true);
        } else if (data.state === 'downloading') {
          setIsPaused(false);
          if (typeof data.percent === 'number') {
            setProgress({
              percent: data.percent,
              speed: data.speed || 'Downloading...',
              downloaded: data.downloaded || '',
              eta: data.eta ? `ETA: ${data.eta}` : ''
            });
          }
        }
      } catch (err) {
        console.error('Error processing progress update:', err);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const getHeight = (f: Format): number => {
    if (f.height && f.height > 0) return f.height;
    if (f.resolution) {
      const match = f.resolution.match(/(\d+)p/);
      if (match) return parseInt(match[1], 10);
      const dimMatch = f.resolution.match(/(\d+)x(\d+)/);
      if (dimMatch) return Math.min(parseInt(dimMatch[1], 10), parseInt(dimMatch[2], 10));
    }
    return 0;
  };

  const isAudio = (f: Format) => f.isAudioOnly || f.vcodec === 'none';

  // COMPLETE FORMAT SEPARATION ARRAYS
  const allFormats = metadata?.formats || [];
  
  // 1. PURE VIDEO FORMATS
  const videoFormats = allFormats
    .filter(f => !isAudio(f))
    .sort((a, b) => getHeight(b) - getHeight(a) || (b.filesize || 0) - (a.filesize || 0));

  const top1080pVideo = videoFormats.find(f => getHeight(f) >= 1080);
  const top720pVideo = videoFormats.find(f => getHeight(f) === 720);
  const recommendedVideoIds = new Set<string>();
  if (top1080pVideo) recommendedVideoIds.add(top1080pVideo.format_id);
  if (top720pVideo) recommendedVideoIds.add(top720pVideo.format_id);

  const filteredVideoFormats = videoFormats.filter(f => {
    if (videoFilter === 'recommended') return recommendedVideoIds.has(f.format_id);
    if (videoFilter === 'hd') return getHeight(f) >= 720;
    if (videoFilter === 'mp4') return f.ext.toLowerCase() === 'mp4';
    if (videoFilter === 'webm') return f.ext.toLowerCase() === 'webm';
    return true; // 'all'
  });
  const displayedVideoFormats = showAllVideo ? filteredVideoFormats : filteredVideoFormats.slice(0, 6);

  // 2. PURE AUDIO FORMATS
  const audioFormats = allFormats
    .filter(f => isAudio(f))
    .sort((a, b) => (b.filesize || 0) - (a.filesize || 0));

  const topAudioFormat = audioFormats[0];
  const recommendedAudioIds = new Set<string>();
  if (topAudioFormat) recommendedAudioIds.add(topAudioFormat.format_id);

  const filteredAudioFormats = audioFormats.filter(f => {
    const ext = f.ext.toLowerCase();
    if (audioFilter === 'best') return recommendedAudioIds.has(f.format_id);
    if (audioFilter === 'mp3') return ext === 'mp3';
    if (audioFilter === 'm4a') return ext === 'm4a';
    if (audioFilter === 'aac') return ext === 'aac';
    if (audioFilter === 'opus') return ext === 'opus' || ext === 'webm';
    return true; // 'all'
  });
  const displayedAudioFormats = showAllAudio ? filteredAudioFormats : filteredAudioFormats.slice(0, 6);

  const detectedPlatform = detectPlatform(url);

  return (
    <div className="w-full relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
      
      {/* Search Input Bar */}
      <form onSubmit={fetchMetadata} className="relative group flex items-center w-full shadow-2xl shadow-[#6366f1]/10 rounded-2xl bg-[#0f172a] border border-slate-800 hover:border-[#6366f1]/50 focus-within:border-[#6366f1] focus-within:shadow-xl focus-within:shadow-[#6366f1]/25 transition-all duration-300 min-h-[56px] sm:min-h-[64px]">
        <div className="pl-4 sm:pl-6 text-slate-500 group-focus-within:text-[#38bdf8] transition-colors flex items-center gap-2 shrink-0">
          <Search className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a YouTube, Instagram, or Pinterest URL..."
          className="w-full bg-transparent border-none text-base sm:text-lg text-slate-100 placeholder-slate-500 py-4 sm:py-5 pl-3 pr-[110px] sm:pr-[170px] md:pr-[260px] focus:outline-none focus:ring-0 min-h-[56px] sm:min-h-[64px]"
          required
        />

        {detectedPlatform && (
          <div className="absolute right-[145px] sm:right-[175px] flex items-center justify-center p-2 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md animate-in fade-in zoom-in-95 duration-300 pointer-events-none">
            {detectedPlatform === 'youtube' && (
              <Image src="/platforms/youtube.png" width={22} height={22} alt="YouTube" className="w-5 h-5 sm:w-5 sm:h-5 object-contain" />
            )}
            {detectedPlatform === 'instagram' && (
              <Image src="/platforms/instagram.png" width={22} height={22} alt="Instagram" className="w-5 h-5 sm:w-5 sm:h-5 object-contain" />
            )}
            {detectedPlatform === 'pinterest' && (
              <Image src="/platforms/pinterest.png" width={22} height={22} alt="Pinterest" className="w-5 h-5 sm:w-5 sm:h-5 object-contain" />
            )}
          </div>
        )}

        {url ? (
          <button 
            type="button" 
            onClick={() => setUrl('')}
            title="Clear URL"
            className="absolute right-[85px] sm:right-[115px] text-slate-400 hover:text-white p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 transition-all flex items-center justify-center cursor-pointer shadow-md border border-slate-700/50 min-h-[44px] min-w-[44px]"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        ) : (
          <button 
            type="button" 
            onClick={handlePaste}
            title="Paste from clipboard"
            className="absolute right-[85px] sm:right-[115px] text-slate-400 hover:text-white p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 transition-all hidden sm:flex items-center justify-center cursor-pointer shadow-md border border-slate-700/50 min-h-[44px] min-w-[44px]"
          >
            <Clipboard className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        )}
        <button
          type="submit"
          disabled={loading || !url || (detectedPlatform === 'instagram' && systemStatus?.platforms?.instagram?.available === false)}
          className="absolute right-2 top-2 bottom-2 bg-[#6366f1] hover:bg-[#4f46e5] text-white font-bold px-5 sm:px-8 rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-[#6366f1]/25 min-h-[44px] cursor-pointer"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Start</span>}
        </button>
      </form>

      {detectedPlatform === 'instagram' && systemStatus?.platforms?.instagram?.available === false && (
        <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-3 text-amber-300 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400" />
          <p className="text-sm font-medium">Instagram downloads are temporarily unavailable — please try again later.</p>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 animate-in fade-in slide-in-from-top-4">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* METADATA & FORMAT SELECTION FEATURE */}
      {metadata && !error && (
        <div className="mt-8 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-3xl p-6 sm:p-8 animate-in fade-in slide-in-from-top-4 shadow-2xl mb-12">
          <div className="flex flex-col items-center max-w-3xl mx-auto space-y-6">
            
            {/* Platform Badge */}
            <div className="flex items-center gap-2">
              {metadata.platform === 'instagram' && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center gap-1.5">
                  <Image src="/platforms/instagram.png" width={16} height={16} alt="Instagram" className="w-4 h-4 object-contain" /> Instagram {metadata.isCarousel ? 'Carousel' : 'Post'}
                </span>
              )}
              {metadata.platform === 'pinterest' && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-600/20 text-red-300 border border-red-600/30 flex items-center gap-1.5">
                  <Image src="/platforms/pinterest.png" width={16} height={16} alt="Pinterest" className="w-4 h-4 object-contain" /> Pinterest Pin
                </span>
              )}
              {metadata.platform === 'youtube' && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1.5">
                  <Image src="/platforms/youtube.png" width={16} height={16} alt="YouTube" className="w-4 h-4 object-contain" /> YouTube Video
                </span>
              )}
            </div>

            {/* Thumbnail Preview */}
            <div className="w-full relative aspect-video rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 group bg-slate-950 flex items-center justify-center">
              {!imageError && metadata.thumbnail ? (
                <img 
                  src={getProxiedImageUrl(metadata.thumbnail)} 
                  alt={metadata.title} 
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center text-slate-500">
                  <VideoIcon className="w-12 h-12 mb-2 text-slate-600 animate-pulse" />
                  <span className="text-xs font-semibold text-slate-400">Media Preview</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none"></div>
              {metadata.duration > 0 && (
                <div className="absolute bottom-3 right-3 bg-black/90 px-3 py-1 text-xs font-mono font-medium rounded-lg backdrop-blur-md text-white border border-white/10 shadow-lg">
                  {Math.floor(metadata.duration / 60)}:{(metadata.duration % 60).toString().padStart(2, '0')}
                </div>
              )}
            </div>

            {/* Video Title */}
            <h2 className="text-xl sm:text-2xl font-bold text-slate-100 text-center leading-snug w-full px-2" title={metadata.title}>
              {metadata.title}
            </h2>

            {/* 1. PRIMARY SEPARATION TABS (VIDEO vs AUDIO) */}
            <div className="w-full space-y-6 pt-2">
              
              {/* Segmented Primary Tab Switcher */}
              <div className="grid grid-cols-2 p-1.5 bg-[#090d16] border border-slate-800 rounded-2xl gap-2 shadow-inner">
                
                {/* 🎥 Video Tab Button */}
                <button
                  type="button"
                  onClick={() => handleTabChange('video')}
                  className={`py-3.5 px-4 rounded-xl text-base font-extrabold transition-all flex items-center justify-center gap-2.5 cursor-pointer min-h-[48px] ${
                    activeTab === 'video'
                      ? 'bg-[#6366f1] text-white shadow-lg shadow-[#6366f1]/30 border border-[#6366f1]/50'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Film className={`w-5 h-5 ${activeTab === 'video' ? 'text-white' : 'text-slate-400'}`} />
                  <span>Video Downloads</span>
                </button>

                {/* 🎵 Audio Tab Button */}
                <button
                  type="button"
                  onClick={() => handleTabChange('audio')}
                  className={`py-3.5 px-4 rounded-xl text-base font-extrabold transition-all flex items-center justify-center gap-2.5 cursor-pointer min-h-[48px] ${
                    activeTab === 'audio'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 border border-emerald-500/50'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Music className={`w-5 h-5 ${activeTab === 'audio' ? 'text-white' : 'text-slate-400'}`} />
                  <span>Audio Downloads</span>
                </button>

              </div>

              {/* 2. TAB CONTENT: VIDEO TAB */}
              {activeTab === 'video' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  
                  {/* Quick Filters Bar for Video */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <Filter className="w-3.5 h-3.5 text-[#38bdf8]" />
                      <span>Video Filter:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: 'all', label: 'All Video' },
                        { id: 'recommended', label: '⭐ Recommended' },
                        { id: 'hd', label: '1080p+' },
                        { id: 'mp4', label: 'MP4' },
                        { id: 'webm', label: 'WEBM' },
                      ].map((fTab) => (
                        <button
                          key={fTab.id}
                          type="button"
                          onClick={() => setVideoFilter(fTab.id as VideoFilter)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            videoFilter === fTab.id
                              ? 'bg-[#6366f1] text-white shadow-md shadow-[#6366f1]/25'
                              : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          {fTab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2-Column Video Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
                    {displayedVideoFormats.length > 0 ? (
                      displayedVideoFormats.map((f) => {
                        const isSelected = selectedFormat === f.format_id;
                        const isRec = recommendedVideoIds.has(f.format_id);
                        const h = getHeight(f);

                        return (
                          <div
                            key={f.format_id}
                            onClick={() => {
                              setSelectedFormat(f.format_id);
                              setDownloadUrl('');
                              setDownloading(false);
                              setProgress(null);
                              setError('');
                            }}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group relative ${
                              isSelected
                                ? 'bg-[#6366f1]/15 border-[#6366f1] shadow-lg shadow-[#6366f1]/20'
                                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-lg font-black text-white">
                                  {f.resolution || `${h}p`}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                                    f.ext.toLowerCase() === 'mp4'
                                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                      : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                                  }`}
                                >
                                  {f.ext}
                                </span>
                              </div>

                              {isSelected ? (
                                <div className="w-6 h-6 rounded-full bg-[#6366f1] text-white flex items-center justify-center shadow-md">
                                  <Check className="w-4 h-4" />
                                </div>
                              ) : isRec ? (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> Recommended
                                </span>
                              ) : null}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium pt-2 border-t border-slate-800/50">
                              <span>{formatSize(f.filesize)}</span>
                              {f.fps && f.fps > 0 && <span>• {f.fps} FPS</span>}
                              <span>• With Audio 🔊</span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-full py-8 text-center text-slate-500 text-sm">
                        No video formats matching filter &quot;{videoFilter}&quot;.
                      </div>
                    )}
                  </div>

                  {/* Expand Video Toggle */}
                  {filteredVideoFormats.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setShowAllVideo(!showAllVideo)}
                      className="w-full py-3 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showAllVideo ? 'rotate-180' : ''}`} />
                      <span>
                        {showAllVideo ? 'Show Less Video Formats' : `Show More Video Formats (${filteredVideoFormats.length - 6} more available)`}
                      </span>
                    </button>
                  )}

                </div>
              )}

              {/* 3. TAB CONTENT: AUDIO TAB */}
              {activeTab === 'audio' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  
                  {/* Quick Filters Bar for Audio */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      <Filter className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Audio Filter:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: 'all', label: 'All Audio' },
                        { id: 'best', label: '⭐ Best Quality' },
                        { id: 'mp3', label: 'MP3' },
                        { id: 'm4a', label: 'M4A' },
                        { id: 'aac', label: 'AAC' },
                        { id: 'opus', label: 'OPUS' },
                      ].map((aTab) => (
                        <button
                          key={aTab.id}
                          type="button"
                          onClick={() => setAudioFilter(aTab.id as AudioFilter)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            audioFilter === aTab.id
                              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/25'
                              : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          {aTab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2-Column Audio Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
                    {displayedAudioFormats.length > 0 ? (
                      displayedAudioFormats.map((f) => {
                        const isSelected = selectedFormat === f.format_id;
                        const isBest = recommendedAudioIds.has(f.format_id);

                        return (
                          <div
                            key={f.format_id}
                            onClick={() => {
                              setSelectedFormat(f.format_id);
                              setDownloadUrl('');
                              setDownloading(false);
                              setProgress(null);
                              setError('');
                            }}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group relative ${
                              isSelected
                                ? 'bg-emerald-500/15 border-emerald-500 shadow-lg shadow-emerald-500/20'
                                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-lg font-black text-white flex items-center gap-1.5">
                                  <Headphones className="w-4 h-4 text-emerald-400" />
                                  {f.abr ? `${f.abr} kbps` : 'Studio Audio'}
                                </span>

                                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  {f.ext}
                                </span>
                              </div>

                              {isSelected ? (
                                <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                                  <Check className="w-4 h-4" />
                                </div>
                              ) : isBest ? (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> Best Audio
                                </span>
                              ) : null}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium pt-2 border-t border-slate-800/50">
                              <span>{formatSize(f.filesize)}</span>
                              {f.acodec && f.acodec !== 'none' && <span>• Codec: {f.acodec}</span>}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-full py-8 text-center text-slate-500 text-sm">
                        No audio formats matching filter &quot;{audioFilter}&quot;.
                      </div>
                    )}
                  </div>

                  {/* Expand Audio Toggle */}
                  {filteredAudioFormats.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setShowAllAudio(!showAllAudio)}
                      className="w-full py-3 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showAllAudio ? 'rotate-180' : ''}`} />
                      <span>
                        {showAllAudio ? 'Show Less Audio Formats' : `Show More Audio Formats (${filteredAudioFormats.length - 6} more available)`}
                      </span>
                    </button>
                  )}

                </div>
              )}

            </div>

            {/* Real-time Progress Bar & Download Controls */}
            {downloading && progress && (
              <div className="w-full space-y-4 p-5 bg-[#0f172a]/95 border border-[#6366f1]/30 rounded-2xl animate-in fade-in duration-300 shadow-xl">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-[#38bdf8] flex items-center gap-2">
                    {isPaused ? (
                      <Pause className="w-4 h-4 text-amber-400 animate-pulse" />
                    ) : (
                      <Loader2 className="w-4 h-4 animate-spin text-[#6366f1]" />
                    )}
                    {isPaused ? 'Download Paused' : `Downloading ${activeTab}...`}
                  </span>
                  <span className="text-slate-100 font-mono text-base">{progress.percent.toFixed(1)}%</span>
                </div>

                <div className="w-full bg-slate-900 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${isPaused ? 'bg-amber-400' : activeTab === 'video' ? 'bg-gradient-to-r from-[#6366f1] to-[#38bdf8]' : 'bg-gradient-to-r from-emerald-500 to-teal-400'}`}
                    style={{ width: `${Math.min(100, Math.max(0, progress.percent))}%` }}
                  ></div>
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 font-mono gap-2 pt-1">
                  <span>{progress.speed}</span>
                  <span>{progress.downloaded}</span>
                  <span>{progress.eta}</span>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handlePauseToggle}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border border-slate-700/50"
                  >
                    {isPaused ? <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" /> : <Pause className="w-4 h-4 text-amber-400 fill-amber-400" />}
                    <span>{isPaused ? 'Resume' : 'Pause'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    className="py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}

            {/* DYNAMIC DOWNLOAD CTA BUTTON */}
            <div className="w-full pt-2">
              <button
                type="button"
                onClick={startDownload}
                disabled={downloading || !selectedFormat}
                className={`w-full text-white text-base sm:text-lg font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-transform disabled:opacity-50 min-h-[52px] cursor-pointer ${
                  activeTab === 'video'
                    ? 'gradient-button shadow-[#6366f1]/25'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/25'
                }`}
              >
                {activeTab === 'video' ? <Film className="w-6 h-6" /> : <Music className="w-6 h-6" />}
                <span>
                  {downloading 
                    ? `Processing ${activeTab === 'video' ? 'Video' : 'Audio'} Stream...` 
                    : activeTab === 'video' 
                    ? 'Download Video' 
                    : 'Download Audio'}
                </span>
              </button>

              {downloadUrl && (
                <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-300 animate-in fade-in duration-300">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" /> Download ready! Click button if download didn&apos;t start automatically:
                  </span>
                  <a
                    href={downloadUrl}
                    download
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0"
                  >
                    Save File
                  </a>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
