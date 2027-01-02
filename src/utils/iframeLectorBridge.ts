/**
 * Mostek monitorujący lektora (Web Speech API oraz elementy <audio>) w osadzonych
 * aplikacjach same-origin (np. /embedded/*, /materialy/szlaki-biblijne.html,
 * /nowyrhz/index.html, /RHZ365-Cisza-33min.html), dzięki czemu po naciśnięciu Play
 * w dowolnej sekcji pojawia się taki sam pływający pasek z Pauzą i postępem czytania
 * jak w sekcji "Langusta Plan".
 */

export interface IframePlaybackState {
  active: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  progressPercent: number;
  title: string;
  subtitle: string;
  canSeek: boolean;
  sourceKind: 'speech' | 'media' | null;
}

export const IFRAME_PLAYBACK_EVENT = 'drogowskazy_iframe_playback_state';

const EMPTY_STATE: IframePlaybackState = {
  active: false,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  progressPercent: 0,
  title: '',
  subtitle: '',
  canSeek: false,
  sourceKind: null
};

let currentIframeState: IframePlaybackState = { ...EMPTY_STATE };

interface ActiveIframeController {
  pause: () => void;
  resume: () => void;
  stop: () => void;
  seekTo?: (seconds: number) => void;
  seekDelta?: (deltaSeconds: number) => void;
}

let activeController: ActiveIframeController | null = null;
const hookedWindows = new WeakSet<Window>();

function dispatchIframePlayback(next: IframePlaybackState): void {
  currentIframeState = next;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(IFRAME_PLAYBACK_EVENT, { detail: next })
    );
  }
}

export function getIframePlaybackState(): IframePlaybackState {
  return currentIframeState;
}

export function controlIframePlayback(
  command: 'toggle' | 'pause' | 'play' | 'stop' | 'seek_to' | 'seek_delta',
  value?: number
): void {
  if (!activeController) {
    if (command === 'stop') {
      dispatchIframePlayback({ ...EMPTY_STATE });
    }
    return;
  }

  try {
    if (command === 'pause') {
      activeController.pause();
    } else if (command === 'play') {
      activeController.resume();
    } else if (command === 'toggle') {
      if (currentIframeState.isPlaying) {
        activeController.pause();
      } else {
        activeController.resume();
      }
    } else if (command === 'stop') {
      activeController.stop();
      activeController = null;
      dispatchIframePlayback({ ...EMPTY_STATE });
    } else if (command === 'seek_to' && typeof value === 'number' && activeController.seekTo) {
      activeController.seekTo(value);
    } else if (command === 'seek_delta' && typeof value === 'number' && activeController.seekDelta) {
      activeController.seekDelta(value);
    }
  } catch {
    // ignore cross-frame teardown errors
  }
}

export function clearIframePlaybackIfInactive(): void {
  if (!currentIframeState.active) return;
  activeController = null;
  dispatchIframePlayback({ ...EMPTY_STATE });
}

function summarizeSpokenText(raw: string, fallbackTitle: string): string {
  const cleaned = (raw || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return fallbackTitle;
  const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0] || cleaned;
  if (firstSentence.length <= 72) return firstSentence;
  return `${firstSentence.slice(0, 69).trim()}…`;
}

function hookIframeWindow(win: Window, sectionLabel: string): void {
  if (!win || hookedWindows.has(win)) return;

  // Sprawdź czy same-origin (inaczej rzuci SecurityError)
  try {
    void win.document;
  } catch {
    return;
  }

  hookedWindows.add(win);

  const getFrameTitle = () => {
    try {
      const t = (win.document?.title || '').trim();
      if (t) return t;
    } catch {
      // ignore
    }
    return sectionLabel || 'Lektor';
  };

  // --- 1. Hook Web Speech API (speechSynthesis) ---
  try {
    const synth = win.speechSynthesis;
    if (synth && typeof synth.speak === 'function') {
      const origSpeak = synth.speak.bind(synth);
      const origPause = synth.pause.bind(synth);
      const origResume = synth.resume.bind(synth);
      const origCancel = synth.cancel.bind(synth);

      let speechTimer: number | null = null;
      let speechSessionId = 0;
      let activeUtterance: SpeechSynthesisUtterance | null = null;
      let totalChars = 0;
      let estDurationSec = 0;
      let elapsedSec = 0;
      let lastTickMs = 0;
      let boundaryRatio = 0;
      let isSpeechPaused = false;
      let currentSpeechTitle = '';

      const clearSpeechTimer = () => {
        if (speechTimer !== null) {
          window.clearInterval(speechTimer);
          speechTimer = null;
        }
      };

      const emitSpeechProgress = () => {
        const safeDur = Math.max(1, estDurationSec);
        const timeRatio = Math.min(0.99, elapsedSec / safeDur);
        const ratio = Math.max(timeRatio, boundaryRatio);
        const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
        const displayTime = Math.min(safeDur, ratio * safeDur);
        dispatchIframePlayback({
          active: true,
          isPlaying: !isSpeechPaused,
          currentTime: displayTime,
          duration: safeDur,
          progressPercent: pct,
          title: currentSpeechTitle || getFrameTitle(),
          subtitle: sectionLabel || getFrameTitle(),
          canSeek: false,
          sourceKind: 'speech'
        });
      };

      synth.speak = (utterance: SpeechSynthesisUtterance) => {
        speechSessionId += 1;
        const mySession = speechSessionId;
        activeUtterance = utterance;
        isSpeechPaused = false;
        elapsedSec = 0;
        boundaryRatio = 0;
        lastTickMs = Date.now();

        const txt = (utterance?.text || '').trim();
        totalChars = Math.max(1, txt.length);
        const rate = Math.max(0.5, Math.min(2.0, Number(utterance?.rate) || 1.0));
        estDurationSec = Math.max(2, totalChars / (13.5 * rate));
        currentSpeechTitle = summarizeSpokenText(txt, getFrameTitle());

        activeController = {
          pause: () => {
            isSpeechPaused = true;
            try {
              origPause();
            } catch {
              // ignore
            }
            emitSpeechProgress();
          },
          resume: () => {
            isSpeechPaused = false;
            lastTickMs = Date.now();
            try {
              origResume();
            } catch {
              // ignore
            }
            emitSpeechProgress();
          },
          stop: () => {
            speechSessionId += 1;
            clearSpeechTimer();
            isSpeechPaused = false;
            activeUtterance = null;
            try {
              origCancel();
            } catch {
              // ignore
            }
            dispatchIframePlayback({ ...EMPTY_STATE });
          }
        };

        utterance.addEventListener('start', () => {
          if (mySession !== speechSessionId) return;
          isSpeechPaused = false;
          lastTickMs = Date.now();
          clearSpeechTimer();
          speechTimer = window.setInterval(() => {
            if (mySession !== speechSessionId) {
              clearSpeechTimer();
              return;
            }
            if (!isSpeechPaused) {
              const now = Date.now();
              elapsedSec += (now - lastTickMs) / 1000;
              lastTickMs = now;
              emitSpeechProgress();
            } else {
              lastTickMs = Date.now();
            }
          }, 250);
          emitSpeechProgress();
        });

        utterance.addEventListener('boundary', (ev: any) => {
          if (mySession !== speechSessionId) return;
          if (typeof ev?.charIndex === 'number' && totalChars > 0) {
            boundaryRatio = Math.max(boundaryRatio, Math.min(0.99, ev.charIndex / totalChars));
            emitSpeechProgress();
          }
        });

        utterance.addEventListener('pause', () => {
          if (mySession !== speechSessionId) return;
          isSpeechPaused = true;
          emitSpeechProgress();
        });

        utterance.addEventListener('resume', () => {
          if (mySession !== speechSessionId) return;
          isSpeechPaused = false;
          lastTickMs = Date.now();
          emitSpeechProgress();
        });

        const finishSpeech = () => {
          if (mySession !== speechSessionId) return;
          clearSpeechTimer();
          // Krótkie opóźnienie, bo wiele osadzonych skryptów uruchamia kolejne zdanie natychmiast w onend
          window.setTimeout(() => {
            if (mySession !== speechSessionId) return;
            if (!synth.speaking && !synth.pending) {
              activeUtterance = null;
              if (currentIframeState.sourceKind === 'speech') {
                activeController = null;
                dispatchIframePlayback({ ...EMPTY_STATE });
              }
            }
          }, 350);
        };

        utterance.addEventListener('end', finishSpeech);
        utterance.addEventListener('error', finishSpeech);

        emitSpeechProgress();
        return origSpeak(utterance);
      };

      synth.pause = () => {
        if (activeUtterance) {
          isSpeechPaused = true;
          emitSpeechProgress();
        }
        return origPause();
      };

      synth.resume = () => {
        if (activeUtterance) {
          isSpeechPaused = false;
          lastTickMs = Date.now();
          emitSpeechProgress();
        }
        return origResume();
      };

      synth.cancel = () => {
        speechSessionId += 1;
        clearSpeechTimer();
        isSpeechPaused = false;
        activeUtterance = null;
        if (currentIframeState.sourceKind === 'speech') {
          activeController = null;
          dispatchIframePlayback({ ...EMPTY_STATE });
        }
        return origCancel();
      };
    }
  } catch {
    // ignore if speechSynthesis cannot be patched
  }

  // --- 2. Hook <audio> / new Audio(...) inside iframe ---
  try {
    const mediaProto = (win as any).HTMLMediaElement?.prototype;
    if (mediaProto && typeof mediaProto.play === 'function') {
      const origMediaPlay = mediaProto.play;
      const attachedMedia = new WeakSet<HTMLMediaElement>();

      mediaProto.play = function (this: HTMLMediaElement, ...args: any[]) {
        const el = this;
        const result = origMediaPlay.apply(el, args);

        try {
          const isAudio = el.tagName === 'AUDIO';
          const isSilentKeepAlive =
            el.muted ||
            el.volume <= 0.02 ||
            (el.src || '').startsWith('data:audio/wav;base64,UklGRigAAABXQVZF');

          if (isAudio && !isSilentKeepAlive) {
            const emitMediaState = (isPlayingNow: boolean) => {
              const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
              // Ignoruj krótkie efekty kliknięć/szelestu (< 1.5s)
              if (dur > 0 && dur < 1.5) return;
              const cur = Number.isFinite(el.currentTime) && el.currentTime >= 0 ? el.currentTime : 0;
              const pct = dur > 0 ? Math.max(0, Math.min(100, Math.round((cur / dur) * 100))) : 0;
              const mediaTitle =
                el.getAttribute('data-title') ||
                el.getAttribute('aria-label') ||
                getFrameTitle();

              activeController = {
                pause: () => {
                  el.pause();
                },
                resume: () => {
                  el.play().catch(() => {});
                },
                stop: () => {
                  el.pause();
                  try {
                    el.currentTime = 0;
                  } catch {
                    // ignore
                  }
                  activeController = null;
                  dispatchIframePlayback({ ...EMPTY_STATE });
                },
                seekTo: (sec: number) => {
                  if (Number.isFinite(el.duration) && el.duration > 0) {
                    el.currentTime = Math.max(0, Math.min(el.duration - 0.1, sec));
                    emitMediaState(!el.paused);
                  }
                },
                seekDelta: (delta: number) => {
                  if (Number.isFinite(el.duration) && el.duration > 0) {
                    el.currentTime = Math.max(0, Math.min(el.duration - 0.1, el.currentTime + delta));
                    emitMediaState(!el.paused);
                  }
                }
              };

              dispatchIframePlayback({
                active: true,
                isPlaying: isPlayingNow,
                currentTime: cur,
                duration: dur,
                progressPercent: pct,
                title: mediaTitle,
                subtitle: sectionLabel || getFrameTitle(),
                canSeek: dur > 0,
                sourceKind: 'media'
              });
            };

            if (!attachedMedia.has(el)) {
              attachedMedia.add(el);
              el.addEventListener('playing', () => emitMediaState(true));
              el.addEventListener('timeupdate', () => {
                if (!el.paused || currentIframeState.active) {
                  emitMediaState(!el.paused);
                }
              });
              el.addEventListener('pause', () => {
                if (el.ended) return;
                if (currentIframeState.active && currentIframeState.sourceKind === 'media') {
                  emitMediaState(false);
                }
              });
              el.addEventListener('ended', () => {
                if (currentIframeState.sourceKind === 'media') {
                  activeController = null;
                  dispatchIframePlayback({ ...EMPTY_STATE });
                }
              });
            }

            emitMediaState(true);
          }
        } catch {
          // ignore
        }

        return result;
      };
    }
  } catch {
    // ignore
  }

  // --- 3. Rekurencyjnie podepnij wewnętrzne ramki (np. #stage w Szlaki Biblijne) ---
  try {
    const scanNested = () => {
      try {
        const frames = win.document?.querySelectorAll('iframe');
        frames?.forEach((frame) => {
          const attachChild = () => {
            try {
              if (frame.contentWindow) {
                hookIframeWindow(frame.contentWindow, sectionLabel || getFrameTitle());
              }
            } catch {
              // ignore cross-origin
            }
          };
          attachChild();
          frame.addEventListener('load', attachChild);
        });
      } catch {
        // ignore
      }
    };

    scanNested();
    if (typeof MutationObserver !== 'undefined' && win.document?.body) {
      const obs = new MutationObserver(() => scanNested());
      obs.observe(win.document.body, { childList: true, subtree: true });
      win.addEventListener('pagehide', () => obs.disconnect(), { once: true });
    }
  } catch {
    // ignore
  }

  // Wyczyść pasek po opuszczeniu osadzonej strony
  try {
    win.addEventListener(
      'pagehide',
      () => {
        if (currentIframeState.active) {
          activeController = null;
          dispatchIframePlayback({ ...EMPTY_STATE });
        }
      },
      { once: true }
    );
  } catch {
    // ignore
  }
}

export function attachSameOriginIframeLectorBridges(
  root: ParentNode,
  sectionLabel: string
): () => void {
  const attachedFrames = new Set<HTMLIFrameElement>();

  // Zatrzymaj lektora z osadzonego iframe, jeśli użytkownik uruchomi głównego lektora portalu
  const onPortalLectorChanged = (ev: Event) => {
    const state = (ev as CustomEvent)?.detail?.state;
    if ((state === 'loading' || state === 'playing') && currentIframeState.active) {
      controlIframePlayback('stop');
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('drogowskazy_lector_state_changed', onPortalLectorChanged);
  }

  const attachFrame = (frame: HTMLIFrameElement) => {
    if (attachedFrames.has(frame)) return;
    attachedFrames.add(frame);

    const onLoad = () => {
      try {
        if (frame.contentWindow) {
          hookIframeWindow(frame.contentWindow, sectionLabel);
        }
      } catch {
        // cross-origin iframe (np. YouTube, langusta.pages.dev) — ignorujemy bezpiecznie
      }
    };

    onLoad();
    frame.addEventListener('load', onLoad);
  };

  const scan = () => {
    root.querySelectorAll('iframe').forEach((f) => attachFrame(f as HTMLIFrameElement));
  };

  scan();

  let observer: MutationObserver | null = null;
  if (typeof MutationObserver !== 'undefined' && root instanceof Element) {
    observer = new MutationObserver(() => scan());
    observer.observe(root, { childList: true, subtree: true });
  }

  return () => {
    observer?.disconnect();
    if (typeof window !== 'undefined') {
      window.removeEventListener('drogowskazy_lector_state_changed', onPortalLectorChanged);
    }
  };
}
