import React, { useEffect, useRef, useState } from 'react';
import { stopLectorSpeech } from '../utils/audioLectorService';

export const CISZA33_DURATION_LABEL =
  '33 minuty modlitwy • 3 minuty (3 lata działalności Jezusa) i 30 minut (30 lat przygotowywania do Misji)';

const PAUSE_EVENT_NAME = 'rhz33:pause-players';

/**
 * Wysyła sygnał pauzy do wszystkich osadzonych odtwarzaczy Tajemnic Ciszy
 * (np. gdy w widoku rodzica zostaje uruchomiony lektor TTS).
 */
export function pauseAllCisza33Players(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PAUSE_EVENT_NAME));
  }
}

interface Cisza33PlayerProps {
  /** Opcjonalny callback wywoływany, gdy użytkownik uruchomi odtwarzanie w panelu Ciszy */
  onPlay?: () => void;
  className?: string;
}

export const Cisza33Player: React.FC<Cisza33PlayerProps> = ({
  onPlay,
  className = ''
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onPlayRef = useRef(onPlay);
  onPlayRef.current = onPlay;

  const [height, setHeight] = useState<number>(940);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (
        ev.origin !== window.location.origin ||
        ev.source !== iframeRef.current?.contentWindow
      ) {
        return;
      }

      if (
        ev.data?.type === 'rhz33:height' &&
        typeof ev.data.height === 'number' &&
        Number.isFinite(ev.data.height) &&
        ev.data.height > 0
      ) {
        setHeight(Math.ceil(ev.data.height));
      }

      if (ev.data?.type === 'rhz33:play') {
        stopLectorSpeech();
        onPlayRef.current?.();
      }
    };

    const onPauseRequest = () => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'rhz33:pause' },
        window.location.origin
      );
    };

    window.addEventListener('message', onMessage);
    window.addEventListener(PAUSE_EVENT_NAME, onPauseRequest);

    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener(PAUSE_EVENT_NAME, onPauseRequest);
    };
  }, []);

  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border border-amber-500/25 dark:border-amber-500/20 bg-[#f3f0e9] shadow-sm ${className}`}
    >
      <iframe
        ref={iframeRef}
        title="Tajemnice ciszy • 33 minuty"
        loading="lazy"
        src="/RHZ365-Cisza-33min.html?embed=1"
        style={{
          border: 0,
          width: '100%',
          display: 'block',
          height
        }}
      />
    </div>
  );
};
