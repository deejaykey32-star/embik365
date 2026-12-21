import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Volume2,
  VolumeX,
  ExternalLink,
  Youtube,
  Gauge
} from 'lucide-react';

interface HomeYoutubePlayerProps {
  videoId: string;
  title?: string;
  channelName?: string;
}

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5];

export const HomeYoutubePlayer: React.FC<HomeYoutubePlayerProps> = ({
  videoId,
  title = 'Film Biograficzny',
  channelName = 'Widoki na Raj'
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [playbackRate, setPlaybackRate] = useState(1);

  const sendCommand = (func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args
      }),
      '*'
    );
  };

  const handlePlay = () => {
    sendCommand('playVideo');
    setIsPlaying(true);
  };

  const handlePause = () => {
    sendCommand('pauseVideo');
    setIsPlaying(false);
  };

  const handleStop = () => {
    sendCommand('stopVideo');
    setIsPlaying(false);
  };

  const handleRestart = () => {
    sendCommand('seekTo', [0, true]);
    sendCommand('playVideo');
    setIsPlaying(true);
  };

  const handleToggleMute = () => {
    if (isMuted) {
      sendCommand('unMute');
      setIsMuted(false);
    } else {
      sendCommand('mute');
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    sendCommand('setVolume', [nextVolume]);
    if (nextVolume === 0) {
      sendCommand('mute');
      setIsMuted(true);
    } else if (isMuted) {
      sendCommand('unMute');
      setIsMuted(false);
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    sendCommand('setPlaybackRate', [rate]);
  };

  const embedUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1`;
  const watchUrl = `https://youtu.be/${videoId}`;

  return (
    <section
      aria-label={`Odtwarzacz YouTube: ${title}`}
      className="w-full max-w-4xl mx-auto mb-8 sm:mb-10 animate-fade-in"
    >
      <div className="rounded-3xl overflow-hidden bg-white/90 dark:bg-[#131b2e]/95 border border-amber-500/35 shadow-xl">
        {/* Pasek tytułowy */}
        <div className="px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#1f2937] via-[#273449] to-[#3b2f1e] text-white flex flex-wrap items-center justify-between gap-2.5 border-b border-amber-500/30">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-red-600/90 text-white flex items-center justify-center shrink-0 shadow">
              <Youtube className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-amber-200 truncate">
                {title}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                {channelName} • YouTube
              </p>
            </div>
          </div>

          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-amber-100 flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>Otwórz na YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Okno wideo 16:9 */}
        <div className="relative w-full aspect-video bg-black">
          <iframe
            ref={iframeRef}
            src={embedUrl}
            title={`${title} — ${channelName}`}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>

        {/* Okno sterujące odtwarzaniem */}
        <div className="px-4 sm:px-6 py-3.5 bg-amber-50/70 dark:bg-[#0e1525] border-t border-amber-500/25 flex flex-wrap items-center justify-between gap-3">
          {/* Główne przyciski transportu */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlay}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                isPlaying
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-600 hover:bg-amber-500 text-white'
              }`}
              title="Odtwórz film"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Odtwórz</span>
            </button>

            <button
              type="button"
              onClick={handlePause}
              className="px-3 py-2 rounded-xl bg-stone-200 dark:bg-slate-800 hover:bg-stone-300 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-100 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Wstrzymaj film"
            >
              <Pause className="w-4 h-4" />
              <span>Pauza</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="px-3 py-2 rounded-xl bg-stone-200 dark:bg-slate-800 hover:bg-stone-300 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-100 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Odtwórz od początku"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Od początku</span>
            </button>

            <button
              type="button"
              onClick={handleStop}
              className="p-2 rounded-xl bg-stone-200 dark:bg-slate-800 hover:bg-stone-300 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-100 transition-colors cursor-pointer"
              title="Zatrzymaj"
              aria-label="Zatrzymaj film"
            >
              <Square className="w-4 h-4" />
            </button>
          </div>

          {/* Głośność i prędkość */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMute}
                className="p-2 rounded-xl bg-stone-200 dark:bg-slate-800 hover:bg-stone-300 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-100 transition-colors cursor-pointer"
                title={isMuted ? 'Włącz dźwięk' : 'Wycisz'}
                aria-label={isMuted ? 'Włącz dźwięk' : 'Wycisz'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Głośność odtwarzania"
                className="w-20 sm:w-24 accent-amber-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-1 bg-stone-200/80 dark:bg-slate-800/90 rounded-xl p-1">
              <Gauge className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 mx-1" aria-hidden="true" />
              {PLAYBACK_RATES.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => handleRateChange(rate)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    playbackRate === rate
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-stone-700 dark:text-slate-300 hover:bg-stone-300/70 dark:hover:bg-slate-700'
                  }`}
                  title={`Prędkość ${rate}x`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
