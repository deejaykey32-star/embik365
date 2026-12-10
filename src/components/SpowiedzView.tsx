import React, { useState, useRef } from 'react';
import {
  HeartHandshake,
  ExternalLink,
  Share2,
  Maximize2,
  Minimize2,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Volume2,
  BookOpen,
  Moon
} from 'lucide-react';
import { SectionMeta } from '../types';

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: 'light' | 'dark';
}

const SPOWIEDZ_URL = 'https://spowiedz.pages.dev';

export const SpowiedzView: React.FC<Props> = ({ currentLang = 'pl', theme = 'light' }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const buildUrl = (lang: string, mode: 'light' | 'dark') => {
    const params = new URLSearchParams();
    if (lang) params.set('lang', lang);
    if (mode) params.set('theme', mode);
    const q = params.toString();
    return q ? `${SPOWIEDZ_URL}/?${q}` : SPOWIEDZ_URL;
  };

  const initialUrlRef = useRef(buildUrl(currentLang, theme));
  const liveUrl = buildUrl(currentLang, theme);

  const handleReload = () => {
    setIframeKey(k => k + 1);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/spowiedz`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Spowiedź — Rachunek Sumienia i Przygotowanie do Spowiedzi',
          text: 'Prywatny, lokalnie szyfrowany cyfrowy rachunek sumienia (AES-256) z darmowym lektorem TTS i trybem nocnym.',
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
    <div className={`w-full max-w-7xl min-w-0 mx-auto px-3 sm:px-6 py-4 overflow-x-clip animate-fade-in ${isFullscreen ? 'fixed inset-0 z-50 p-0 max-w-none bg-slate-950' : ''}`}>
      {/* Baner Nagłówkowy */}
      {!isFullscreen && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-950 via-stone-900 to-purple-950 border border-violet-500/30 text-white p-5 sm:p-7 mb-6 shadow-xl">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-violet-500/20 text-violet-200 border border-violet-400/40 flex items-center gap-1.5 shadow-xs">
                  <HeartHandshake className="w-3.5 h-3.5 text-violet-300" />
                  <span>Dedykowana Platforma • spowiedz.pages.dev</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-stone-200 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Rachunek Sumienia • Szyfrowanie AES-256 • Lektor TTS</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading-cinzel tracking-tight text-white mb-2">
                Spowiedź — Rachunek Sumienia i Przygotowanie do Spowiedzi
              </h1>
              <p className="text-sm sm:text-base text-violet-100/90 max-w-3xl leading-relaxed">
                Prywatny, lokalnie szyfrowany cyfrowy rachunek sumienia (AES-256 w przeglądarce) z darmowym lektorem TTS, opracowany w oparciu o nauczanie Katechizmu Kościoła Katolickiego i papieży, rady ewangeliczne oraz czystość małżeńską.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={SPOWIEDZ_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95"
                title="Otwórz aplikację Spowiedź w nowej karcie"
              >
                <span>Otwórz spowiedz.pages.dev</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-stone-200 hover:text-white transition-colors cursor-pointer"
                title="Udostępnij lub skopiuj link"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                onClick={toggleFullscreen}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-stone-200 hover:text-white transition-colors cursor-pointer"
                title={isFullscreen ? 'Opuść pełny ekran' : 'Pełny ekran'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={handleReload}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-stone-200 hover:text-white transition-colors cursor-pointer"
                title="Odśwież widok"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {copiedLink && (
            <div className="mt-3 text-xs text-amber-300 font-semibold flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>Skopiowano link do schowka!</span>
            </div>
          )}

          {/* Szybkie pigułki funkcjonalności */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-violet-500/20 text-xs">
            <div className="flex items-center gap-2 text-stone-200">
              <ShieldCheck className="w-4 h-4 text-violet-300 shrink-0" />
              <span>Lokalne szyfrowanie AES-256</span>
            </div>
            <div className="flex items-center gap-2 text-stone-200">
              <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Darmowy lektor TTS</span>
            </div>
            <div className="flex items-center gap-2 text-stone-200">
              <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Nauczanie KKK i papieży</span>
            </div>
            <div className="flex items-center gap-2 text-stone-200">
              <Moon className="w-4 h-4 text-violet-300 shrink-0" />
              <span>Pełna prywatność i tryb nocny</span>
            </div>
          </div>
        </div>
      )}

      {/* Pasek kontrolny w trybie pełnoekranowym */}
      {isFullscreen && (
        <div className="fixed top-3 right-4 z-50 flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-2xl">
          <span className="text-xs font-semibold text-violet-300 mr-2 flex items-center gap-1">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Spowiedź</span>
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
      <div className={`relative w-full max-w-full min-w-0 rounded-2xl sm:rounded-3xl overflow-hidden border border-violet-900/30 dark:border-violet-500/20 bg-stone-950 shadow-2xl ${isFullscreen ? 'h-full rounded-none border-none' : 'h-[78vh] min-h-[640px]'}`}>
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={initialUrlRef.current}
          title="Spowiedź — Rachunek Sumienia i Przygotowanie do Spowiedzi"
          className="block w-full max-w-full h-full border-0"
          allow="clipboard-write; autoplay; fullscreen"
          loading="lazy"
        />
      </div>
    </div>
  );
};
