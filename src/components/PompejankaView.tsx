import React, { useState, useRef } from 'react';
import {
  Flame,
  ExternalLink,
  Share2,
  Maximize2,
  Minimize2,
  RefreshCw,
  CheckCircle2,
  Calendar,
  Sparkles,
  Volume2,
  Heart
} from 'lucide-react';
import { SectionMeta } from '../types';

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: 'light' | 'dark';
}

const POMPEJANKA_URL = 'https://rosa-pomp.pages.dev/';

export const PompejankaView: React.FC<Props> = ({ currentLang = 'pl', theme = 'light' }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const buildUrl = (lang: string, mode: 'light' | 'dark') => {
    const params = new URLSearchParams();
    if (lang) params.set('lang', lang);
    if (mode) params.set('theme', mode);
    const q = params.toString();
    return q ? `${POMPEJANKA_URL}?${q}` : POMPEJANKA_URL;
  };

  const initialUrlRef = useRef(buildUrl(currentLang, theme));
  const targetUrl = initialUrlRef.current;
  const liveUrl = buildUrl(currentLang, theme);

  const handleReload = () => {
    setIframeKey(k => k + 1);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/pompejanka`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Pompejanka — 54-dniowa Nowenna Pompejańska',
          text: 'Nowenna Pompejańska nie do odparcia: 27 dni części błagalnej i 27 dni części dziękczynnej z kalendarzem postępów i lektorem (rosa-pomp.pages.dev).',
          url: shareUrl
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    } catch {
      // ignore
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 animate-fade-in ${isFullscreen ? 'fixed inset-0 z-50 p-0 max-w-none bg-slate-950' : ''}`}>
      {/* Baner Nagłówkowy */}
      {!isFullscreen && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4a1029] via-[#2a0d22] to-[#3b2012] border border-rose-400/35 text-white p-5 sm:p-7 mb-6 shadow-xl">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/25 text-rose-200 border border-rose-400/40 flex items-center gap-1.5 shadow-xs">
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  <span>Dedykowana Platforma • rosa-pomp.pages.dev</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-amber-200 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-300" />
                  <span>54 dni • 27 błagalnej + 27 dziękczynnej</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading-cinzel tracking-tight text-white mb-2">
                Pompejanka — 54-dniowa Nowenna Pompejańska
              </h1>
              <p className="text-sm sm:text-base text-rose-100/90 max-w-3xl leading-relaxed">
                Modlitwa „nie do odparcia” — pełny przewodnik po 54-dniowej Nowennie Pompejańskiej (27 dni części błagalnej oraz 27 dni części dziękczynnej), wszystkie 4 części Różańca dziennie, śledzenie dni i postępów oraz wsparcie lektora na rosa-pomp.pages.dev.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95"
                title="Otwórz rosa-pomp.pages.dev w nowej karcie"
              >
                <span>Otwórz rosa-pomp.pages.dev</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white transition-colors cursor-pointer"
                title="Udostępnij lub skopiuj link"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                onClick={toggleFullscreen}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white transition-colors cursor-pointer"
                title={isFullscreen ? 'Opuść pełny ekran' : 'Pełny ekran'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={handleReload}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white transition-colors cursor-pointer"
                title="Odśwież widok"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {copiedLink && (
            <div className="mt-3 text-xs text-amber-200 font-semibold flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              <span>Skopiowano link do schowka!</span>
            </div>
          )}

          {/* Szybkie pigułki funkcjonalności */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-rose-400/20 text-xs">
            <div className="flex items-center gap-2 text-rose-100">
              <Calendar className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Kalendarz 54 dni nowenny</span>
            </div>
            <div className="flex items-center gap-2 text-rose-100">
              <Heart className="w-4 h-4 text-amber-300 shrink-0" />
              <span>27 dni błagalnej + 27 dziękczynnej</span>
            </div>
            <div className="flex items-center gap-2 text-rose-100">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Modlitwy wstępne i końcowe</span>
            </div>
            <div className="flex items-center gap-2 text-rose-100">
              <Volume2 className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Wsparcie audio i lektora</span>
            </div>
          </div>
        </div>
      )}

      {/* Pasek kontrolny w trybie pełnoekranowym */}
      {isFullscreen && (
        <div className="fixed top-3 right-4 z-50 flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-2xl">
          <span className="text-xs font-semibold text-amber-300 mr-2 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" />
            <span>Pompejanka (rosa-pomp.pages.dev)</span>
          </span>
          <button
            onClick={handleReload}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            title="Odśwież"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            title="Otwórz w nowej karcie"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            title="Zamknij pełny ekran"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Główny kontener iframe */}
      <div className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-rose-900/30 dark:border-rose-400/20 bg-[#1a0a16] shadow-2xl ${isFullscreen ? 'h-full rounded-none border-none' : 'h-[78vh] min-h-[640px]'}`}>
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={targetUrl}
          title="Pompejanka — 54-dniowa Nowenna Pompejańska (rosa-pomp.pages.dev)"
          className="w-full h-full border-0"
          allow="clipboard-write; autoplay; fullscreen"
        />
      </div>
    </div>
  );
};
