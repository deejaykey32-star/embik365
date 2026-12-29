import React, { useState, useRef, useEffect } from 'react';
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
  Heart,
  Sun,
  Moon
} from 'lucide-react';
import { SectionMeta } from '../types';

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onSetTheme?: (nextTheme: 'light' | 'dark') => void;
}

const POMPEJANKA_URL = 'https://rosa-pomp.pages.dev/';

export const PompejankaView: React.FC<Props> = ({
  currentLang = 'pl',
  theme = 'light',
  onToggleTheme,
  onSetTheme
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const isDark = theme === 'dark';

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

  const syncThemeToIframe = (mode: 'light' | 'dark') => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'DROGA365_SET_THEME', theme: mode },
        '*'
      );
    } catch {
      // ignore
    }
  };

  // Synchronize theme changes live from widokinaraj.pl -> rosa-pomp.pages.dev iframe
  useEffect(() => {
    syncThemeToIframe(theme);
  }, [theme]);

  // Synchronize theme changes live from rosa-pomp.pages.dev iframe -> widokinaraj.pl
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== 'https://rosa-pomp.pages.dev') return;
      const data = ev.data;
      if (
        data &&
        data.type === 'ROSA_POMP_THEME_CHANGED' &&
        (data.theme === 'light' || data.theme === 'dark') &&
        data.theme !== theme &&
        onSetTheme
      ) {
        onSetTheme(data.theme);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [theme, onSetTheme]);

  const handleReload = () => {
    initialUrlRef.current = buildUrl(currentLang, theme);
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
    <div
      className={`w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 animate-fade-in ${
        isFullscreen
          ? isDark
            ? 'fixed inset-0 z-50 p-0 max-w-none bg-[#101217]'
            : 'fixed inset-0 z-50 p-0 max-w-none bg-[#f7f4ee]'
          : ''
      }`}
    >
      {/* Baner Nagłówkowy (zsynchronizowany motyw jasny i ciemny) */}
      {!isFullscreen && (
        <div
          className={`relative overflow-hidden rounded-3xl border p-5 sm:p-7 mb-6 shadow-xl transition-colors duration-300 ${
            isDark
              ? 'bg-gradient-to-br from-[#4a1029] via-[#2a0d22] to-[#3b2012] border-rose-400/35 text-white'
              : 'bg-gradient-to-br from-[#fff5f6] via-[#fdf7ef] to-[#fff9eb] border-rose-300/70 text-[#2c1820]'
          }`}
        >
          <div
            className={`absolute -top-16 -right-16 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-amber-400/15' : 'bg-rose-300/30'
            }`}
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-xs border ${
                    isDark
                      ? 'bg-rose-500/25 text-rose-200 border-rose-400/40'
                      : 'bg-rose-100 text-rose-800 border-rose-300'
                  }`}
                >
                  <Flame className={`w-3.5 h-3.5 ${isDark ? 'text-amber-300' : 'text-rose-600'}`} />
                  <span>Dedykowana Platforma • rosa-pomp.pages.dev</span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1 ${
                    isDark
                      ? 'bg-white/10 text-amber-200'
                      : 'bg-amber-100/90 text-amber-900 border border-amber-300/70'
                  }`}
                >
                  <Calendar className={`w-3.5 h-3.5 ${isDark ? 'text-amber-300' : 'text-amber-700'}`} />
                  <span>54 dni • 27 błagalnej + 27 dziękczynnej</span>
                </span>
              </div>
              <h1
                className={`text-2xl sm:text-3xl font-extrabold font-heading-cinzel tracking-tight mb-2 ${
                  isDark ? 'text-white' : 'text-[#3a1222]'
                }`}
              >
                Pompejanka — 54-dniowa Nowenna Pompejańska
              </h1>
              <p
                className={`text-sm sm:text-base max-w-3xl leading-relaxed ${
                  isDark ? 'text-rose-100/90' : 'text-[#5b3542]'
                }`}
              >
                Modlitwa „nie do odparcia” — pełny przewodnik po 54-dniowej Nowennie Pompejańskiej (27 dni części błagalnej oraz 27 dni części dziękczynnej), wszystkie 4 części Różańca dziennie oraz Tajemnice Ciszy (dokładnie 33:00: 3 min = 180 s jak połowa okręgu 360° za 3 lata działalności + 59 paciorków i powtórny duży paciorek-łącznik = 60 × 30 s = 30 min — połowa godziny za 30 lat przygotowywania Jezusa do Misji), przełącznik palety RGBA / CMYK, śledzenie dni i postępów oraz wsparcie lektora na rosa-pomp.pages.dev.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Przełącznik motywu jasny / ciemny zsynchronizowany z widokinaraj.pl */}
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer border shadow-xs ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 border-amber-300/40 text-amber-200'
                      : 'bg-white hover:bg-rose-50 border-rose-300 text-[#3a1222]'
                  }`}
                  title={isDark ? 'Przełącz na motyw jasny (zsynchronizowany ze stroną główną)' : 'Przełącz na motyw ciemny (zsynchronizowany ze stroną główną)'}
                  aria-label={isDark ? 'Przełącz na motyw jasny' : 'Przełącz na motyw ciemny'}
                >
                  {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-rose-700" />}
                  <span>{isDark ? 'Motyw jasny' : 'Motyw ciemny'}</span>
                </button>
              )}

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
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-200 hover:text-white'
                    : 'bg-white hover:bg-rose-50 border-rose-200 text-rose-900'
                }`}
                title="Udostępnij lub skopiuj link"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                onClick={toggleFullscreen}
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-200 hover:text-white'
                    : 'bg-white hover:bg-rose-50 border-rose-200 text-rose-900'
                }`}
                title={isFullscreen ? 'Opuść pełny ekran' : 'Pełny ekran'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={handleReload}
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-200 hover:text-white'
                    : 'bg-white hover:bg-rose-50 border-rose-200 text-rose-900'
                }`}
                title="Odśwież widok"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {copiedLink && (
            <div className={`mt-3 text-xs font-semibold flex items-center gap-1.5 animate-fade-in ${isDark ? 'text-amber-200' : 'text-emerald-700'}`}>
              <CheckCircle2 className="w-4 h-4" />
              <span>Skopiowano link do schowka!</span>
            </div>
          )}

          {/* Szybkie pigułki funkcjonalności */}
          <div
            className={`grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t text-xs ${
              isDark ? 'border-rose-400/20 text-rose-100' : 'border-rose-200 text-[#4c2432]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-rose-600'}`} />
              <span>Kalendarz 54 dni nowenny</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-rose-600'}`} />
              <span>27 dni błagalnej + 27 dziękczynnej</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-rose-600'}`} />
              <span>Modlitwy wstępne i końcowe</span>
            </div>
            <div className="flex items-center gap-2">
              <Volume2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-rose-600'}`} />
              <span>Wsparcie audio i lektora</span>
            </div>
          </div>
        </div>
      )}

      {/* Pasek kontrolny w trybie pełnoekranowym */}
      {isFullscreen && (
        <div
          className={`fixed top-3 right-4 z-50 flex items-center gap-2 backdrop-blur-md px-3 py-1.5 rounded-full border shadow-2xl ${
            isDark
              ? 'bg-black/80 border-white/20 text-white'
              : 'bg-white/95 border-rose-300 text-[#3a1222]'
          }`}
        >
          <span className={`text-xs font-semibold mr-1 flex items-center gap-1 ${isDark ? 'text-amber-300' : 'text-rose-700'}`}>
            <Flame className="w-3.5 h-3.5" />
            <span>Pompejanka</span>
          </span>
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${isDark ? 'hover:bg-white/20' : 'hover:bg-rose-100'}`}
              title={isDark ? 'Motyw jasny' : 'Motyw ciemny'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-rose-700" />}
            </button>
          )}
          <button
            onClick={handleReload}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${isDark ? 'hover:bg-white/20' : 'hover:bg-rose-100'}`}
            title="Odśwież"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`p-1.5 rounded-full transition-colors ${isDark ? 'hover:bg-white/20' : 'hover:bg-rose-100'}`}
            title="Otwórz w nowej karcie"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <button
            onClick={toggleFullscreen}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${isDark ? 'hover:bg-white/20' : 'hover:bg-rose-100'}`}
            title="Zamknij pełny ekran"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Główny kontener iframe (tło dopasowane do motywu jasnego / ciemnego) */}
      <div
        className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border shadow-2xl transition-colors duration-300 ${
          isDark
            ? 'border-rose-400/20 bg-[#101217]'
            : 'border-rose-200 bg-[#f7f4ee]'
        } ${isFullscreen ? 'h-full rounded-none border-none' : 'h-[78vh] min-h-[640px]'}`}
      >
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={targetUrl}
          onLoad={() => syncThemeToIframe(theme)}
          title="Pompejanka — 54-dniowa Nowenna Pompejańska (rosa-pomp.pages.dev)"
          className="w-full h-full border-0"
          allow="clipboard-write; autoplay; fullscreen"
        />
      </div>
    </div>
  );
};
