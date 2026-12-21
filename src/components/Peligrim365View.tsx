import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  ExternalLink,
  Share2,
  Maximize2,
  Minimize2,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Navigation,
  Globe,
  Volume2,
  Sun,
  BookOpen,
  Film,
  Calendar
} from 'lucide-react';
import { SectionMeta } from '../types';
import { embeddedSectionSrc } from '../utils/embeddedSections';

export type PeligrimTabId = 'peligrim' | 'widoki';

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: 'light' | 'dark';
  initialTab?: PeligrimTabId;
}

const WIDOKI_URL = 'https://widoki.pages.dev';

export const Peligrim365View: React.FC<Props> = ({
  currentLang = 'pl',
  theme = 'light',
  initialTab = 'peligrim'
}) => {
  const [activeTab, setActiveTab] = useState<PeligrimTabId>(initialTab);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const initialLangRef = useRef(currentLang);
  const initialThemeRef = useRef(theme);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const peligrimTargetUrl = embeddedSectionSrc('peligrim', initialLangRef.current, initialThemeRef.current);
  const peligrimLiveUrl = 'https://peligrim365.pages.dev';

  const isWidoki = activeTab === 'widoki';
  const iframeSrc = isWidoki ? WIDOKI_URL : peligrimTargetUrl;
  const externalHref = isWidoki ? WIDOKI_URL : peligrimLiveUrl;

  const handleReload = () => {
    setIframeKey(k => k + 1);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${isWidoki ? '/widoki' : '/peligrim365'}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: isWidoki
            ? 'Widoki na Raj · Peligrim365 — 365 dni pielgrzymowania przez Słowo'
            : 'Peligrim365 — Całoroczna Pielgrzymka Piesza i Cyfrowa',
          text: isWidoki
            ? '365 dni pielgrzymowania przez Słowo, świat i życie – program dnia od jutrzni do komplety, filmy dnia, mapa, lektor i biblioteka (widoki.pages.dev).'
            : 'Darmowa, całoroczna aplikacja pielgrzymkowa łącząca Mapę AON, Via Air, WW Trinity i Peligrim Nav 3D.',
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
        <div className={`relative overflow-hidden rounded-3xl border text-white p-5 sm:p-7 mb-6 shadow-xl transition-colors duration-300 ${
          isWidoki
            ? 'bg-gradient-to-br from-[#153f36] via-emerald-950 to-amber-950 border-amber-400/35'
            : 'bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 border-emerald-500/30'
        }`}>
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Przełącznik modułów w sekcji Peligrim365 */}
          <div className="relative z-10 flex flex-wrap items-center gap-2 mb-5 pb-4 border-b border-white/15">
            <button
              type="button"
              onClick={() => setActiveTab('peligrim')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                !isWidoki
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/15'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Peligrim365 (Mapa & Trasa)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('widoki')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                isWidoki
                  ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-amber-100 border-amber-400/30'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Widoki na Raj · Peligrim365 (widoki.pages.dev)</span>
            </button>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-xs border ${
                  isWidoki
                    ? 'bg-amber-400/20 text-amber-200 border-amber-400/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}>
                  {isWidoki ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Compass className="w-3.5 h-3.5 text-emerald-300" />}
                  <span>{isWidoki ? 'Dedykowana Platforma • widoki.pages.dev' : 'Dedykowana Platforma • peligrim365.pages.dev'}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-slate-200 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {isWidoki
                      ? 'Dziś • Cały dzień • Filmy dnia • Mapa • 365 dni • Biblioteka'
                      : 'Mapa AON • Via Air • WW Trinity • Peligrim Nav 3D'}
                  </span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading-cinzel tracking-tight text-white mb-2">
                {isWidoki
                  ? 'Widoki na Raj · Peligrim365 — Droga przez Słowo'
                  : 'Peligrim365 — Całoroczna Pielgrzymka Piesza i Cyfrowa'}
              </h1>
              <p className="text-sm sm:text-base text-emerald-100/90 max-w-3xl leading-relaxed">
                {isWidoki
                  ? '365 dni pielgrzymowania przez Słowo, świat i życie — codzienny program pielgrzymowania od jutrzni do komplety, rytm pełny lub skrócony, filmy dnia w ramce bez wyszukiwania, interaktywna mapa szlaku, lektor głosowy oraz biblioteka (widoki.pages.dev).'
                  : 'Darmowa, całoroczna aplikacja pielgrzymkowa łącząca Mapę AON, Via Air, WW Trinity i Peligrim Nav 3D w jednym miejscu. Trasa piesza z Kochłowic przez Jasną Górę, Pustynię Błędowską, Ojców, Łagiewniki, Kalwarię, Panewniki, Santiago, Watykan i Egipt do Jerozolimy i z powrotem — z mapami OpenStreetMap, lektorem offline TTS i codziennymi czytaniami.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-4 py-2.5 rounded-xl text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                  isWidoki
                    ? 'bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500'
                }`}
                title={isWidoki ? 'Otwórz widoki.pages.dev w nowej karcie' : 'Otwórz Peligrim365 w nowej karcie'}
              >
                <span>{isWidoki ? 'Otwórz widoki.pages.dev' : 'Otwórz peligrim365.pages.dev'}</span>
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
            <div className="mt-3 text-xs text-emerald-300 font-semibold flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Skopiowano link do schowka!</span>
            </div>
          )}

          {/* Szybkie pigułki funkcjonalności */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-emerald-500/20 text-xs">
            {isWidoki ? (
              <>
                <div className="flex items-center gap-2 text-slate-200">
                  <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Program dnia: od jutrzni do komplety</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Film className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Filmy dnia osadzone bezpośrednio</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Calendar className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Kalendarz 365 dni i śledzenie postępów</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Volume2 className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Lektor głosowy i mapa szlaku</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-slate-200">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Trasa 365 dni bez promów (14 VI – 13 VI)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Navigation className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Nawigacja 3D i mapy OpenStreetMap</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Mapa AON, Via Air, WW Trinity i Nav 3D</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Lektor offline TTS i czytania 365</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Pasek kontrolny w trybie pełnoekranowym */}
      {isFullscreen && (
        <div className="fixed top-3 right-4 z-50 flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-2xl">
          <button
            type="button"
            onClick={() => setActiveTab(isWidoki ? 'peligrim' : 'widoki')}
            className="text-xs font-semibold text-amber-300 hover:text-white mr-1 flex items-center gap-1 cursor-pointer"
            title="Przełącz między Peligrim365 a Widoki na Raj (widoki.pages.dev)"
          >
            {isWidoki ? <Sun className="w-3.5 h-3.5" /> : <Compass className="w-3.5 h-3.5" />}
            <span>{isWidoki ? 'widoki.pages.dev' : 'Peligrim365'}</span>
          </button>
          <button
            onClick={handleReload}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            title="Odśwież"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <a
            href={externalHref}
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
      <div className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-emerald-900/30 dark:border-emerald-500/20 bg-slate-950 shadow-2xl ${isFullscreen ? 'h-full rounded-none border-none' : 'h-[78vh] min-h-[640px]'}`}>
        <iframe
          key={`${activeTab}-${iframeKey}`}
          ref={iframeRef}
          src={iframeSrc}
          title={isWidoki ? 'Widoki na Raj · Peligrim365 (widoki.pages.dev)' : 'Peligrim365 — Całoroczna Pielgrzymka Piesza i Cyfrowa'}
          className="w-full h-full border-0"
          allow="geolocation; clipboard-write; autoplay; fullscreen"
          loading="lazy"
        />
      </div>
    </div>
  );
};
