import React, { useState, useEffect, useRef } from 'react';
import {
  SkipBack,
  SkipForward,
  Headphones,
  Settings,
  Volume2,
  VolumeX,
  Radio as RadioIcon
} from 'lucide-react';
import { CycleDate, SectionMeta, SectionEntry } from '../types';
import {
  getLectorPlaybackState,
  LectorPlaybackState,
  pauseLectorSpeech,
  resumeLectorSpeech,
  stopLectorSpeech,
  playLectorSpeech,
  seekLectorSpeech,
  seekLectorByDelta,
  getCurrentAudioProgress,
  AudioPlaybackProgress,
  getActiveLectorMeta,
  ActiveLectorMeta,
  getLectorConfig,
  getSerialLectorState,
  saveSerialLectorState,
  SerialLectorState
} from '../utils/audioLectorService';
import { cleanBibliaContentForSpeech } from '../utils/bibliaSpeech';
import {
  globalRadioManager,
  RADIO_PLAYBACK_EVENT_NAME,
  RadioPlaybackState
} from '../utils/radioPlaybackManager';
import { RADIO_STATIONS } from '../utils/radioContentService';
import {
  getSectionGuide,
  getActiveGuideSectionId,
  playSectionGuideLector,
  stopSectionGuideLector
} from '../utils/sectionGuideService';
import {
  IFRAME_PLAYBACK_EVENT,
  IframePlaybackState,
  getIframePlaybackState,
  controlIframePlayback
} from '../utils/iframeLectorBridge';
import { UnifiedPlaybackBar } from './UnifiedPlaybackBar';

interface Props {
  currentDate: CycleDate;
  activeSection: SectionMeta;
  displayedEntry: SectionEntry;
  onNextDay: () => void;
  onPrevDay: () => void;
  onOpenLectorModal: () => void;
  currentLang?: string;
  onNavigateSection?: (sectionId: string) => void;
}

export const FloatingAudioPlayer: React.FC<Props> = ({
  currentDate,
  activeSection,
  displayedEntry,
  onNextDay,
  onPrevDay,
  onOpenLectorModal,
  currentLang = 'pl',
  onNavigateSection
}) => {
  const [playbackState, setPlaybackState] = useState<LectorPlaybackState>(() => getLectorPlaybackState());
  const [audioProgress, setAudioProgress] = useState<AudioPlaybackProgress>(() => getCurrentAudioProgress());
  const [lectorMeta, setLectorMeta] = useState<ActiveLectorMeta>(() => getActiveLectorMeta());
  const [serialState, setSerialState] = useState<SerialLectorState>(() => getSerialLectorState());
  const [radioState, setRadioState] = useState<RadioPlaybackState>(() => globalRadioManager.getState());
  const [guideActiveId, setGuideActiveId] = useState<string | null>(() => getActiveGuideSectionId());
  const [iframePlayback, setIframePlayback] = useState<IframePlaybackState>(() => getIframePlaybackState());
  const [isMinimized, setIsMinimized] = useState(false);

  const prevActiveRef = useRef(false);
  const prevSessionRef = useRef(0);

  // Sync state on custom events
  useEffect(() => {
    const handleStateChange = () => {
      const nextState = getLectorPlaybackState();
      setPlaybackState(nextState);
      setGuideActiveId(getActiveGuideSectionId());
      setLectorMeta(getActiveLectorMeta());
      setAudioProgress(getCurrentAudioProgress());
    };
    const handleProgressChange = (e: any) => {
      if (e.detail) {
        setAudioProgress(e.detail);
      }
    };
    const handleMetaChange = (e: any) => {
      const meta: ActiveLectorMeta = e.detail || getActiveLectorMeta();
      setLectorMeta(meta);
      if (meta.sessionId && meta.sessionId !== prevSessionRef.current) {
        prevSessionRef.current = meta.sessionId;
        setIsMinimized(false);
      }
    };
    const handleSerialChange = (e: any) => {
      setSerialState(e.detail || getSerialLectorState());
    };
    const handleRadioChange = (e: any) => {
      setRadioState(e.detail || globalRadioManager.getState());
    };
    const handleGuideChange = (e: any) => {
      setGuideActiveId(e.detail?.sectionId || getActiveGuideSectionId());
      setPlaybackState(getLectorPlaybackState());
    };
    const handleIframePlayback = (e: any) => {
      const next: IframePlaybackState = e.detail || getIframePlaybackState();
      setIframePlayback(next);
      if (next.active && !prevActiveRef.current) {
        setIsMinimized(false);
      }
    };

    window.addEventListener('drogowskazy_lector_state_changed', handleStateChange);
    window.addEventListener('drogowskazy_audio_playback_progress', handleProgressChange);
    window.addEventListener('drogowskazy_lector_meta_changed', handleMetaChange);
    window.addEventListener('drogowskazy_serial_lector_updated', handleSerialChange);
    window.addEventListener(RADIO_PLAYBACK_EVENT_NAME, handleRadioChange);
    window.addEventListener('drogowskazy_section_guide_changed', handleGuideChange);
    window.addEventListener(IFRAME_PLAYBACK_EVENT, handleIframePlayback);

    return () => {
      window.removeEventListener('drogowskazy_lector_state_changed', handleStateChange);
      window.removeEventListener('drogowskazy_audio_playback_progress', handleProgressChange);
      window.removeEventListener('drogowskazy_lector_meta_changed', handleMetaChange);
      window.removeEventListener('drogowskazy_serial_lector_updated', handleSerialChange);
      window.removeEventListener(RADIO_PLAYBACK_EVENT_NAME, handleRadioChange);
      window.removeEventListener('drogowskazy_section_guide_changed', handleGuideChange);
      window.removeEventListener(IFRAME_PLAYBACK_EVENT, handleIframePlayback);
    };
  }, []);

  const isRadioActive = radioState.isRadioActive;
  const isPortalAudioActive =
    playbackState !== 'idle' || serialState.isActive || isRadioActive || Boolean(guideActiveId);
  const isIframeAudioActive = !isPortalAudioActive && iframePlayback.active;
  const isVisible = isPortalAudioActive || isIframeAudioActive;

  useEffect(() => {
    if (isVisible && !prevActiveRef.current) {
      setIsMinimized(false);
    }
    prevActiveRef.current = isVisible;
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  // Tryb lektora/audio uruchomionego wewnątrz osadzonej sekcji same-origin (iframe)
  if (isIframeAudioActive) {
    return (
      <UnifiedPlaybackBar
        id="floating-playback-bar-iframe"
        ariaLabel="Sterowanie odtwarzaniem lektora w sekcji"
        isPlaying={iframePlayback.isPlaying}
        isLoading={false}
        currentTime={iframePlayback.currentTime}
        duration={iframePlayback.duration}
        progressPercent={iframePlayback.progressPercent}
        title={iframePlayback.title || activeSection.name}
        subtitle={iframePlayback.subtitle || activeSection.name}
        canSeek={iframePlayback.canSeek}
        onTogglePlayPause={() => controlIframePlayback('toggle')}
        onSeekTo={(sec) => controlIframePlayback('seek_to', sec)}
        onSeekDelta={(delta) => controlIframePlayback('seek_delta', delta)}
        onStop={() => controlIframePlayback('stop')}
        isMinimized={isMinimized}
        onToggleMinimize={() => setIsMinimized(v => !v)}
      />
    );
  }

  const handleTogglePlayPause = () => {
    if (isRadioActive) {
      if (playbackState === 'playing') {
        globalRadioManager.pauseRadio();
      } else {
        globalRadioManager.resumeRadio();
      }
      return;
    }

    if (playbackState === 'loading') {
      stopLectorSpeech();
      return;
    }
    if (playbackState === 'playing') {
      pauseLectorSpeech();
    } else if (playbackState === 'paused') {
      resumeLectorSpeech();
    } else {
      triggerPlayCurrentEntry();
    }
  };

  const handleStop = () => {
    if (isRadioActive) {
      globalRadioManager.stopRadio();
      return;
    }
    stopSectionGuideLector();
    saveSerialLectorState({ isActive: false });
    stopLectorSpeech();
    setPlaybackState('idle');
  };

  const triggerPlayCurrentEntry = async () => {
    const activeGuideId = guideActiveId || getActiveGuideSectionId();
    if (activeGuideId || activeSection.type === 'info') {
      const gId = activeGuideId || activeSection.id;
      await playSectionGuideLector(gId, currentLang);
      return;
    }

    const isBiblia = activeSection.id === 'biblia365' || activeSection.id === 'ebook_biblia';
    const title = serialState.lastTitle || displayedEntry.title || activeSection.name;
    const textToSpeak = isBiblia
      ? cleanBibliaContentForSpeech(displayedEntry.content || '')
      : `${title}. ${displayedEntry.content.replace(/<[^>]*>/g, '')}. ${displayedEntry.prayer ? 'Modlitwa: ' + displayedEntry.prayer.replace(/<[^>]*>/g, '') : ''}`;
    const lectorCfg = { ...getLectorConfig(), mode: 'online' as const };

    await playLectorSpeech({
      text: textToSpeak,
      config: lectorCfg,
      overrideLang: currentLang,
      title: title,
      sectionName: activeSection.name,
      artworkUrl: activeSection.imageUrl,
      onStart: () => {
        saveSerialLectorState({
          isActive: true,
          currentSectionId: activeSection.id,
          currentDayNumber: currentDate.dayNumber,
          lastTitle: title
        });
      },
      onEnd: () => {
        const currentSerial = getSerialLectorState();
        if (currentSerial.autoNext && currentSerial.isActive) {
          onNextDay();
          setTimeout(() => {
            const freshSerial = getSerialLectorState();
            if (freshSerial.isActive) {
              const readerBtn =
                document.getElementById('btn-lector-read') ||
                document.getElementById('btn-flipbook-lector-play') ||
                document.getElementById('btn-flipbook-lector-read');
              if (readerBtn) {
                readerBtn.click();
              } else {
                saveSerialLectorState({ isActive: false });
              }
            }
          }, 450);
        } else {
          saveSerialLectorState({ isActive: false });
        }
      },
      onError: () => {
        saveSerialLectorState({ isActive: false });
      },
      onNext: () => {
        onNextDay();
      },
      onPrev: () => {
        onPrevDay();
      }
    });
  };

  const handlePrev = () => {
    if (isRadioActive) {
      globalRadioManager.playPrevDay();
      return;
    }
    onPrevDay();
    if (playbackState === 'playing') {
      setTimeout(() => {
        const fresh = getSerialLectorState();
        if (fresh.isActive) {
          triggerPlayCurrentEntry();
        }
      }, 300);
    }
  };

  const handleNext = () => {
    if (isRadioActive) {
      globalRadioManager.playNextDay();
      return;
    }
    onNextDay();
    if (playbackState === 'playing') {
      setTimeout(() => {
        const fresh = getSerialLectorState();
        if (fresh.isActive) {
          triggerPlayCurrentEntry();
        }
      }, 300);
    }
  };

  const toggleSerialMode = () => {
    saveSerialLectorState({ autoNext: !serialState.autoNext });
  };

  const stationMeta = isRadioActive && radioState.stationId
    ? RADIO_STATIONS.find(s => s.id === radioState.stationId)
    : null;

  const activeGuideId = guideActiveId || getActiveGuideSectionId();
  const guideItem = activeGuideId ? getSectionGuide(activeGuideId) : null;

  const activeTitle = isRadioActive
    ? (radioState.currentBroadcastItem?.headlineTitle || stationMeta?.name || 'Radio Internetowe 24/7')
    : guideItem
    ? guideItem.title
    : (lectorMeta.title || serialState.lastTitle || displayedEntry.title || activeSection.name);

  const activeSubtitle = isRadioActive
    ? `${stationMeta?.shortName || 'Radio 24/7'} · Dzień ${radioState.dayNumber}/${radioState.totalDays}`
    : guideItem
    ? guideItem.sectionName
    : (lectorMeta.sectionName || `${activeSection.name} · Dzień ${currentDate.dayNumber}/366`);

  const isLoading = playbackState === 'loading' || (lectorMeta.isLoading && playbackState !== 'playing' && playbackState !== 'paused');
  const isPlaying = playbackState === 'playing';
  const canSeek = !isRadioActive && !isLoading && (lectorMeta.canSeek || audioProgress.duration > 0);
  const showDailyControls = !isRadioActive && !guideItem && serialState.isActive;

  const rightActions = isRadioActive ? (
    <>
      <button
        type="button"
        onClick={() => {
          if (onNavigateSection) {
            onNavigateSection('radio');
          } else {
            window.location.href = `/radio?stacja=${radioState.stationId || 'nowyrhz'}`;
          }
        }}
        className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-xs font-semibold text-[var(--c-text)] hover:opacity-90 cursor-pointer whitespace-nowrap"
        title="Przejdź do studia radiowego"
      >
        <RadioIcon className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
        <span>Studio</span>
      </button>
      <button
        type="button"
        onClick={() => globalRadioManager.toggleMute()}
        className="inline-flex items-center justify-center p-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-soft)] hover:text-[var(--c-text)] cursor-pointer transition active:scale-95"
        title={radioState.isMuted ? 'Odcisz podsłuch radia' : 'Wycisz podsłuch radia'}
        aria-label={radioState.isMuted ? 'Odcisz podsłuch radia' : 'Wycisz podsłuch radia'}
      >
        {radioState.isMuted ? <VolumeX className="w-3.5 h-3.5 text-amber-500" /> : <Volume2 className="w-3.5 h-3.5 text-[var(--c-accent)]" />}
      </button>
    </>
  ) : (
    <>
      {showDailyControls && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="hidden md:inline-flex items-center justify-center p-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-soft)] hover:text-[var(--c-text)] cursor-pointer transition active:scale-95"
            title="Poprzedni dzień"
            aria-label="Poprzedni dzień"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="hidden md:inline-flex items-center justify-center p-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-soft)] hover:text-[var(--c-text)] cursor-pointer transition active:scale-95"
            title="Następny dzień"
            aria-label="Następny dzień"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleSerialMode}
            className={`hidden lg:inline-flex items-center justify-center p-2 rounded-xl border cursor-pointer transition active:scale-95 ${
              serialState.autoNext
                ? 'border-[var(--c-accent)]/60 bg-[var(--c-accent-soft)] text-[var(--c-accent)]'
                : 'border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-muted)] hover:text-[var(--c-text)]'
            }`}
            title={serialState.autoNext ? 'Tryb seryjny WŁĄCZONY (czyta dzień po dniu)' : 'Włącz tryb seryjny'}
            aria-label="Przełącz tryb seryjny"
          >
            <Headphones className="w-3.5 h-3.5" />
          </button>
        </>
      )}
      <button
        type="button"
        onClick={onOpenLectorModal}
        className="inline-flex items-center justify-center p-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text-soft)] hover:text-[var(--c-text)] cursor-pointer transition active:scale-95"
        title="Ustawienia głosu lektora"
        aria-label="Ustawienia głosu lektora"
      >
        <Settings className="w-3.5 h-3.5" />
      </button>
    </>
  );

  return (
    <UnifiedPlaybackBar
      id="floating-playback-bar"
      ariaLabel={isRadioActive ? 'Sterowanie odtwarzaniem Radia 24/7' : 'Sterowanie odtwarzaniem lektora'}
      isPlaying={isPlaying}
      isLoading={isLoading}
      currentTime={audioProgress.currentTime}
      duration={audioProgress.duration}
      progressPercent={audioProgress.progressPercent}
      title={activeTitle}
      subtitle={activeSubtitle}
      canSeek={canSeek}
      onTogglePlayPause={handleTogglePlayPause}
      onSeekTo={(sec) => seekLectorSpeech(sec)}
      onSeekDelta={(delta) => seekLectorByDelta(delta)}
      onStop={handleStop}
      isMinimized={isMinimized}
      onToggleMinimize={() => setIsMinimized(v => !v)}
      rightActions={rightActions}
    />
  );
};
