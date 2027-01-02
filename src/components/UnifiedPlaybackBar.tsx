import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Square,
  Loader2,
  ChevronDown,
  Volume2
} from 'lucide-react';

export function formatPlaybackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export interface UnifiedPlaybackBarProps {
  /** Czy odtwarzacz jest w trakcie odtwarzania */
  isPlaying: boolean;
  /** Czy trwa ładowanie / buforowanie głosu lektora */
  isLoading?: boolean;
  /** Bieżący czas w sekundach */
  currentTime: number;
  /** Całkowity czas w sekundach (0 jeśli nieznany) */
  duration: number;
  /** Procent postępu 0..100 (opcjonalnie nadpisuje wyliczenie z currentTime/duration) */
  progressPercent?: number;
  /** Główny tytuł czytanego materiału */
  title: string;
  /** Krótka etykieta sekcji / rozdziału / dnia */
  subtitle?: string;
  /** Czy można przewijać po pasku postępu i przyciskami -10s/+10s */
  canSeek?: boolean;
  /** Przełącznik Pauza / Wznów */
  onTogglePlayPause: () => void;
  /** Przewinięcie do konkretnej sekundy (po kliknięciu paska postępu) */
  onSeekTo?: (targetSeconds: number) => void;
  /** Przewinięcie względne (np. -10s / +10s) */
  onSeekDelta?: (deltaSeconds: number) => void;
  /** Zatrzymanie i zamknięcie paska */
  onStop?: () => void;
  /** Zminimalizowanie do kompaktowej pigułki */
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
  /** Opcjonalne dodatkowe przyciski po prawej stronie (np. Ustawienia głosu, Poprzedni/Następny, Studio Radia) */
  rightActions?: React.ReactNode;
  /** Etykieta ARIA regionu */
  ariaLabel?: string;
  /** Opcjonalne ID elementu DOM */
  id?: string;
}

export const UnifiedPlaybackBar: React.FC<UnifiedPlaybackBarProps> = ({
  isPlaying,
  isLoading = false,
  currentTime,
  duration,
  progressPercent,
  title,
  subtitle,
  canSeek = false,
  onTogglePlayPause,
  onSeekTo,
  onSeekDelta,
  onStop,
  isMinimized = false,
  onToggleMinimize,
  rightActions,
  ariaLabel = 'Sterowanie odtwarzaniem lektora',
  id = 'floating-playback-bar'
}) => {
  const safeCurrent = Number.isFinite(currentTime) && currentTime > 0 ? currentTime : 0;
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const computedPercent =
    typeof progressPercent === 'number' && Number.isFinite(progressPercent)
      ? Math.max(0, Math.min(100, Math.round(progressPercent)))
      : safeDuration > 0
      ? Math.max(0, Math.min(100, Math.round((safeCurrent / safeDuration) * 100)))
      : 0;

  const seekEnabled = Boolean(canSeek && safeDuration > 0 && (onSeekTo || onSeekDelta));

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!seekEnabled || safeDuration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const target = ratio * safeDuration;
    if (onSeekTo) {
      onSeekTo(target);
    } else if (onSeekDelta) {
      onSeekDelta(target - safeCurrent);
    }
  };

  if (isMinimized && onToggleMinimize) {
    return (
      <div className="fixed bottom-4 right-4 z-50 animate-fade-in">
        <button
          type="button"
          onClick={onToggleMinimize}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full border border-[var(--c-accent)]/60 bg-[var(--c-card)]/95 text-[var(--c-text)] backdrop-blur-md shadow-2xl hover:scale-105 transition-all cursor-pointer"
          title="Rozwiń pasek odtwarzania i postępu czytania"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 text-[var(--c-accent)] animate-spin shrink-0" />
          ) : (
            <Volume2 className={`w-4 h-4 text-[var(--c-accent)] shrink-0 ${isPlaying ? 'animate-pulse' : ''}`} />
          )}
          <span className="text-xs font-semibold max-w-[130px] truncate">{title || 'Lektor'}</span>
          <span className="text-[11px] font-mono tabular-nums font-bold text-[var(--c-accent)]">
            {isLoading ? '…' : `${computedPercent}%`}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      id={id}
      role="region"
      aria-label={ariaLabel}
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-2xl rounded-2xl border border-[var(--c-accent)]/60 bg-[var(--c-card)]/95 text-[var(--c-text)] backdrop-blur-md shadow-2xl px-3 py-2.5 sm:px-4 sm:py-3 animate-fade-in"
    >
      {/* Pasek postępu czytania (taki sam jak w Langusta Plan) */}
      <div
        role="progressbar"
        aria-label="Postęp czytania"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isLoading ? 0 : computedPercent}
        onClick={handleProgressBarClick}
        title={
          seekEnabled
            ? `Postęp czytania: ${computedPercent}% — kliknij, aby przewinąć`
            : `Postęp czytania: ${computedPercent}%`
        }
        className={`w-full h-1.5 rounded-full bg-[var(--c-surface)] overflow-hidden mb-2 ${
          seekEnabled ? 'cursor-pointer' : ''
        }`}
      >
        {isLoading ? (
          <div className="h-full w-1/3 bg-[var(--c-accent)]/80 rounded-full animate-pulse" />
        ) : (
          <div
            className="h-full bg-[var(--c-accent)] transition-all duration-150"
            style={{ width: `${computedPercent}%` }}
          />
        )}
      </div>

      {/* Główny wiersz sterowania: Pauza / -10s / +10s / Tytuł + czas + % / Akcje */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            id="floating-btn-pause-toggle"
            onClick={onTogglePlayPause}
            aria-label={isLoading ? 'Zatrzymaj ładowanie lektora' : isPlaying ? 'Pauza' : 'Wznów odtwarzanie'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--c-accent)] text-[var(--c-accent-contrast)] text-xs font-bold shadow-sm hover:opacity-90 active:scale-95 transition cursor-pointer whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Pauza</span>
              </>
            ) : isPlaying ? (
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

          {canSeek && onSeekDelta && !isLoading && (
            <>
              <button
                type="button"
                onClick={() => onSeekDelta(-10)}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-soft)] hover:text-[var(--c-text)] text-xs font-mono cursor-pointer transition active:scale-95"
                title="Cofnij o 10 sekund"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>-10s</span>
              </button>
              <button
                type="button"
                onClick={() => onSeekDelta(10)}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-soft)] hover:text-[var(--c-text)] text-xs font-mono cursor-pointer transition active:scale-95"
                title="Do przodu o 10 sekund"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>+10s</span>
              </button>
            </>
          )}
        </div>

        <div className="min-w-0 flex-1 text-left">
          <div className="text-xs font-semibold text-[var(--c-text)] truncate">
            {title || 'Odtwarzacz Lektora'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--c-text-muted)] truncate">
            {isLoading ? (
              <span className="font-sans">Przygotowywanie lektora…</span>
            ) : (
              <>
                {formatPlaybackTime(safeCurrent)}
                {safeDuration > 0 ? ` / ${formatPlaybackTime(safeDuration)}` : ''}
                {safeDuration > 0 ? ` (${computedPercent}%)` : ''}
              </>
            )}
            {subtitle ? <span className="ml-1.5 font-sans">· {subtitle}</span> : null}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {rightActions}
          {onStop && (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center justify-center p-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition active:scale-95"
              title="Zatrzymaj i zamknij lektora"
              aria-label="Zatrzymaj i zamknij lektora"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          )}
          {onToggleMinimize && (
            <button
              type="button"
              onClick={onToggleMinimize}
              className="inline-flex items-center justify-center p-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-muted)] hover:text-[var(--c-text)] cursor-pointer transition active:scale-95"
              title="Zminimalizuj pasek odtwarzania"
              aria-label="Zminimalizuj pasek odtwarzania"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
