import React, { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  ExternalLink,
  Share2,
  Maximize2,
  Minimize2,
  RefreshCw,
  CheckCircle2,
  Headphones,
  Layers,
  Sparkles,
  Calendar,
  Cloud,
  Pause,
  Play,
  Youtube
} from 'lucide-react';
import { SectionMeta } from '../types';

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: 'light' | 'dark';
  userProfileId?: string | null;
  onOpenProfileModal?: (tab?: 'login' | 'register') => void;
}

const LANGUSTA_PLAN_URL = 'https://langusta.pages.dev';
const LANGUSTA_D1_CODE_KEY = 'langusta_plan_d1_code';
const DEFAULT_LANGUSTA_D1_CODE = 'LANGUSTA-MAIN';

function loadLangustaD1Code(): string {
  try {
    const saved = (localStorage.getItem(LANGUSTA_D1_CODE_KEY) || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (saved.length >= 4 && saved.length <= 64) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_LANGUSTA_D1_CODE;
}

export const LangustaPlanView: React.FC<Props> = ({
  currentLang = 'pl',
  theme = 'light',
  userProfileId = null,
  onOpenProfileModal,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [d1Code, setD1Code] = useState<string>(() => userProfileId || loadLangustaD1Code());
  const [remotePlayback, setRemotePlayback] = useState<{
    active: boolean;
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    title: string;
    chapterLabel: string;
  }>({ active: false, isPlaying: false, currentTime: 0, duration: 0, title: '', chapterLabel: '' });
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const sendPlaybackCommand = (command: 'pause' | 'play' | 'toggle' | 'seek_delta', delta?: number) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'DROGA365_PLAYBACK_COMMAND', command, delta },
        LANGUSTA_PLAN_URL
      );
    } catch {
      // ignore
    }
  };

  const buildUrl = (lang: string, mode: 'light' | 'dark', code: string) => {
    const params = new URLSearchParams();
    if (lang) params.set('lang', lang);
    if (mode) params.set('theme', mode);
    if (code) params.set('code', code);
    const q = params.toString();
    return q ? `${LANGUSTA_PLAN_URL}/?${q}` : LANGUSTA_PLAN_URL;
  };

  const initialUrlRef = useRef(buildUrl(currentLang, theme, userProfileId || d1Code));
  const targetUrl = initialUrlRef.current;
  const liveUrl = buildUrl(currentLang, theme, userProfileId || d1Code);

  // Sync individual logged-in profile ID into langusta.pages.dev iframe
  useEffect(() => {
    if (!userProfileId) return;
    setD1Code(userProfileId);
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'DROGA365_SET_SYNC_CODE', code: userProfileId },
        LANGUSTA_PLAN_URL
      );
    } catch {
      // ignore
    }
  }, [userProfileId]);

  // Live theme sync -> langusta.pages.dev iframe
  useEffect(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'DROGA365_SET_THEME', theme },
        LANGUSTA_PLAN_URL
      );
    } catch {
      // ignore
    }
  }, [theme]);

  // Listen for sync code & playback state updates from langusta.pages.dev iframe
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== LANGUSTA_PLAN_URL) return;
      const data = ev.data;
      if (data && data.type === 'LANGUSTA_SYNC_CODE_CHANGED' && typeof data.code === 'string') {
        const cleaned = data.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        if (cleaned.length >= 4 && cleaned.length <= 64) {
          setD1Code(cleaned);
          try {
            localStorage.setItem(LANGUSTA_D1_CODE_KEY, cleaned);
          } catch {
            // ignore
          }
        }
      } else if (data && data.type === 'LANGUSTA_PLAYBACK_STATE') {
        setRemotePlayback({
          active: Boolean(data.active),
          isPlaying: Boolean(data.isPlaying),
          currentTime: Number(data.currentTime) || 0,
          duration: Number(data.duration) || 0,
          title: typeof data.title === 'string' ? data.title : '',
          chapterLabel: typeof data.chapterLabel === 'string' ? data.chapterLabel : '',
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleReload = () => {
    initialUrlRef.current = buildUrl(currentLang, theme, d1Code);
    setIframeKey(k => k + 1);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/langusta-plan`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Langusta Plan — Słowo i Langusta • Plan Czytania Biblii',
          text: 'Czteroletni i roczny plan czytania Pisma Świętego na cztery tory równoległe z nagraniami o. Adama Szustaka OP (Langusta na Palmie) i synchronizowanym tekstem Biblii.',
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
    <div className={`w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 animate-fade-in ${isFullscreen ? 'fixed inset-0 z-50 p-0 max-w-none bg-[#11100E]' : ''}`}>
      {/* Baner Nagłówkowy */}
      {!isFullscreen && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3a2014] via-[#21261e] to-[#172820] border border-amber-500/35 text-white p-5 sm:p-7 mb-6 shadow-xl">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-500/20 text-amber-200 border border-orange-400/40 flex items-center gap-1.5 shadow-xs">
                  <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                  <span>Dedykowana Platforma • langusta.pages.dev</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-emerald-200 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-amber-300" />
                  <span>9 planów czytania (4-letni, roczny, chronologiczny, M'Cheyne, E100…)</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-200 border border-rose-400/35 flex items-center gap-1">
                  <Youtube className="w-3.5 h-3.5 text-rose-300" />
                  <span>Auto-sync YouTube • Knotki</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 flex items-center gap-1">
                  <Cloud className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Cloudflare D1 • {d1Code}</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading-cinzel tracking-tight text-white mb-2">
                Langusta Plan — Słowo i Langusta • Plan Czytania Biblii
              </h1>
              <p className="text-sm sm:text-base text-amber-100/90 max-w-3xl leading-relaxed">
                9 planów czytania Pisma Świętego (4-letni, roczny, chronologiczny, kanoniczny, M'Cheyne'a, 4 Filary, NT + Psalmy 180 dni, NT 90 dni, E100) z nagraniami o. Adama Szustaka OP, automatycznie podpinanymi nowymi filmami z YouTube (m.in. <strong>Knotki</strong>), pływającym przyciskiem pauzy podczas przewijania oraz zapisem w Cloudflare D1 (<span className="font-mono text-amber-200">{d1Code}</span>).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95"
                title="Otwórz langusta.pages.dev w nowej karcie"
              >
                <span>Otwórz langusta.pages.dev</span>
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

          {!userProfileId && onOpenProfileModal && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-black/25 px-3.5 py-2.5 text-xs text-amber-100">
              <span>
                Zaloguj się lub utwórz anonimowy profil (bez RODO), aby postęp w Langusta Plan był
                zapisywany indywidualnie tylko dla Ciebie.
              </span>
              <button
                type="button"
                onClick={() => onOpenProfileModal('register')}
                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
              >
                Profil (bez RODO)
              </button>
            </div>
          )}

          {/* Szybkie pigułki funkcjonalności */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-amber-500/20 text-xs">
            <div className="flex items-center gap-2 text-amber-100">
              <Calendar className="w-4 h-4 text-amber-300 shrink-0" />
              <span>9 planów czytania (w tym chronologiczny i E100)</span>
            </div>
            <div className="flex items-center gap-2 text-amber-100">
              <Headphones className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Pauza w pływającym pasku podczas przewijania</span>
            </div>
            <div className="flex items-center gap-2 text-amber-100">
              <Youtube className="w-4 h-4 text-rose-300 shrink-0" />
              <span>Nowe filmy YouTube & seria Knotki</span>
            </div>
            <div className="flex items-center gap-2 text-amber-100">
              <Cloud className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Cloudflare D1 • Trwały zapis i edycja postępu</span>
            </div>
          </div>
        </div>
      )}

      {/* Pasek kontrolny w trybie pełnoekranowym */}
      {isFullscreen && (
        <div className="fixed top-3 right-4 z-50 flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-2xl">
          <span className="text-xs font-semibold text-amber-300 mr-2 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Langusta Plan (langusta.pages.dev)</span>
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
      <div className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-900/30 dark:border-amber-500/20 bg-[#F8F6F1] dark:bg-[#11100E] shadow-2xl ${isFullscreen ? 'h-full rounded-none border-none' : 'h-[78vh] min-h-[640px]'}`}>
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={targetUrl}
          title="Langusta Plan — Słowo i Langusta • Plan Czytania Biblii (langusta.pages.dev)"
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        />
      </div>

      {/* Zewnętrzny pływający przycisk Pauza / Wznów (widoczny również po przewinięciu strony portalu widokinaraj.pl) */}
      {remotePlayback.active && (
        <div
          role="region"
          aria-label="Sterowanie odtwarzaniem Langusta Plan"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-lg rounded-2xl border border-amber-400/60 bg-[#1a1510]/95 text-white backdrop-blur-md shadow-2xl px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <button
            type="button"
            onClick={() => sendPlaybackCommand('toggle')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1a120a] text-xs font-bold cursor-pointer shrink-0"
          >
            {remotePlayback.isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pauza</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Wznów</span>
              </>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold truncate">{remotePlayback.title || 'Langusta Plan'}</div>
            <div className="text-[11px] text-amber-200/85 truncate">{remotePlayback.chapterLabel}</div>
          </div>
        </div>
      )}
    </div>
  );
};
