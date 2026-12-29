import React, { useEffect, useRef, useState } from 'react';
import {
  Map as MapIcon,
  ExternalLink,
  Share2,
  Maximize2,
  Minimize2,
  RefreshCw,
  Sun,
  Moon,
  BookOpen,
  Compass,
  Landmark,
  Search
} from 'lucide-react';
import { SectionMeta } from '../types';

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onSetTheme?: (nextTheme: 'light' | 'dark') => void;
}

const SZLAKI_BIBLIJNE_URL = '/materialy/szlaki-biblijne.html';

export const SzlakiBiblijneView: React.FC<Props> = ({
  theme = 'light',
  onToggleTheme,
  onSetTheme
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const isDark = theme === 'dark';

  const applyThemeToIframe = (mode: 'light' | 'dark') => {
    try {
      const win = iframeRef.current?.contentWindow as any;
      if (win?.wnrTheme?.apply) {
        win.wnrTheme.apply(mode);
      }
    } catch {
      // ignore cross-origin or uninitialized iframe errors
    }
  };

  // Synchronizuj zmianę motywu na widokinaraj.pl -> wnętrze szlaki-biblijne.html
  useEffect(() => {
    try {
      localStorage.setItem('widoki.biblia.motyw.v1', theme);
    } catch {
      // ignore
    }
    applyThemeToIframe(theme);
  }, [theme]);

  // Nasłuchuj zdarzeń zmiany motywu z wnętrza iframe (jeśli uruchomi CustomEvent lub storage)
  useEffect(() => {
    const handleStorage = (ev: StorageEvent) => {
      if (
        ev.key === 'widoki.biblia.motyw.v1' &&
        (ev.newValue === 'light' || ev.newValue === 'dark') &&
        ev.newValue !== theme &&
        onSetTheme
      ) {
        onSetTheme(ev.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [theme, onSetTheme]);

  const handleReload = () => {
    setIframeKey((k) => k + 1);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/szlaki-biblijne`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Biblia 365 · Szlaki biblijne — Atlasy, makiety 3D i studium Pisma',
          text: 'Kompletny zbiór 11 modułów i 100 opracowań biblijnych: Ziemia Obiecana, Mojżesz i Jozue, Śladami Jezusa, atlasy historii zbawienia, makiety 3D, encyklopedia biblijna, drzewa genealogiczne i synopsa Ewangelii.',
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
    setIsFullscreen((prev) => !prev);
  };

  return (
    <div
      className={`w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 animate-fade-in ${
        isFullscreen
          ? isDark
            ? 'fixed inset-0 z-50 p-0 max-w-none bg-[#101b1c]'
            : 'fixed inset-0 z-50 p-0 max-w-none bg-[#fcfaf5]'
          : ''
      }`}
    >
      {/* Baner Nagłówkowy (zsynchronizowany motyw jasny i ciemny) */}
      {!isFullscreen && (
        <div
          className={`relative overflow-hidden rounded-3xl border p-5 sm:p-7 mb-6 shadow-xl transition-colors duration-300 ${
            isDark
              ? 'bg-gradient-to-br from-[#102b25] via-[#14302c] to-[#192323] border-emerald-500/30 text-[#f2efe5]'
              : 'bg-gradient-to-br from-[#eef6f2] via-[#fcfaf5] to-[#f6efe0] border-[#d7d1c3] text-[#172e29]'
          }`}
        >
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 border ${
                    isDark
                      ? 'bg-emerald-500/20 text-[#9dddc4] border-emerald-400/35'
                      : 'bg-[#164e40]/10 text-[#164e40] border-[#164e40]/25'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Biblia 365 · Szlaki biblijne</span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    isDark ? 'bg-amber-400/15 text-[#efc586]' : 'bg-[#f5eddf] text-[#654719]'
                  }`}
                >
                  11 modułów • 100 opracowań offline
                </span>
              </div>

              <h1
                className={`text-2xl sm:text-3xl font-extrabold font-heading-cinzel tracking-tight mb-2 ${
                  isDark ? 'text-white' : 'text-[#172e29]'
                }`}
              >
                Szlaki Biblijne — Interaktywne Atlasy, Makiety 3D i Studium Pisma
              </h1>
              <p
                className={`text-sm sm:text-base max-w-3xl leading-relaxed ${
                  isDark ? 'text-[#d6e1d9]' : 'text-[#4c5b55]'
                }`}
              >
                Kompletny, działający również offline zbiór łączący w jednym miejscu: <strong>Śladami Jezusa</strong>,{' '}
                <strong>Mojżesza i Jozuego</strong>, <strong>Ziemię Obiecaną</strong>, 20 map historii zbawienia,
                drzewa genealogiczne, 12 makiet 3D, encyklopedię biblijną, tematy i sieć powiązań, synopsę Ewangelii,
                zestawienia Dwóch Testamentów oraz wspólną wyszukiwarkę i notatnik.
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-4">
                {[
                  { icon: Compass, label: 'Śladami Jezusa · 111 wydarzeń' },
                  { icon: MapIcon, label: 'Mojżesz i Jozue · Ziemia Obiecana' },
                  { icon: Landmark, label: '12 makiet i modeli 3D' },
                  { icon: BookOpen, label: 'Synopsa & Dwa Testamenty' },
                  { icon: Search, label: 'Wspólna wyszukiwarka i notatnik' }
                ].map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 border ${
                      isDark
                        ? 'bg-white/5 border-white/10 text-[#d6e1d9]'
                        : 'bg-white/80 border-[#e4dfd4] text-[#164e40]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={SZLAKI_BIBLIJNE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#164e40] hover:bg-[#1f6856] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer"
                title="Otwórz Szlaki Biblijne na pełnej karcie"
              >
                <span>Otwórz na pełnej karcie</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#2c3b35] hover:bg-[#3a4d45] border-[#5a6450] text-[#ffda8b]'
                      : 'bg-[#eef2e9] hover:bg-[#e2ebdd] border-[#d6e0d1] text-[#184d40]'
                  }`}
                  title={isDark ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw'}
                  aria-label={isDark ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw'}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{isDark ? 'Jasny' : 'Ciemny'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleShare}
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-200'
                    : 'bg-white hover:bg-[#eef2e9] border-[#dcd7ca] text-[#164e40]'
                }`}
                title={copiedLink ? 'Skopiowano link' : 'Udostępnij lub skopiuj link'}
                aria-label="Udostępnij lub skopiuj link"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-200'
                    : 'bg-white hover:bg-[#eef2e9] border-[#dcd7ca] text-[#164e40]'
                }`}
                title="Pełny ekran"
                aria-label="Pełny ekran"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleReload}
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-200'
                    : 'bg-white hover:bg-[#eef2e9] border-[#dcd7ca] text-[#164e40]'
                }`}
                title="Odśwież zbiór"
                aria-label="Odśwież zbiór"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
          {copiedLink && (
            <div className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
              Skopiowano link do sekcji Szlaki Biblijne!
            </div>
          )}
        </div>
      )}

      {/* Pasek trybu pełnoekranowego */}
      {isFullscreen && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[#103e34] text-white border-b border-white/15">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold truncate">
            <MapIcon className="w-4 h-4 text-[#fadca6] shrink-0" />
            <span className="truncate">Biblia 365 · Szlaki biblijne</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="p-1.5 rounded-lg hover:bg-white/15 text-[#ffefcf] transition-colors cursor-pointer"
                title={isDark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}
            <a
              href={SZLAKI_BIBLIJNE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg hover:bg-white/15 text-white transition-colors"
              title="Otwórz na pełnej karcie"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg hover:bg-white/15 text-white transition-colors cursor-pointer"
              title="Zamknij pełny ekran"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Główny kontener iframe */}
      <div
        className={`relative w-full overflow-hidden shadow-2xl transition-colors ${
          isFullscreen
            ? 'h-[calc(100vh-44px)] rounded-none border-none'
            : `rounded-2xl sm:rounded-3xl border h-[84vh] min-h-[680px] ${
                isDark ? 'border-[#354a48] bg-[#101b1c]' : 'border-[#e4dfd4] bg-[#fcfaf5]'
              }`
        }`}
      >
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={SZLAKI_BIBLIJNE_URL}
          title="Biblia 365 · Szlaki biblijne"
          onLoad={() => applyThemeToIframe(theme)}
          className="w-full h-full border-0"
          allow="fullscreen; clipboard-write; autoplay"
        />
      </div>
    </div>
  );
};
