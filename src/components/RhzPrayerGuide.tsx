import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  BookOpen, 
  Heart, 
  Shield, 
  Cross as CrossIcon, 
  ChevronDown, 
  ChevronUp, 
  RotateCcw, 
  Copy, 
  Check,
  Flame,
  Compass,
  Lightbulb
} from 'lucide-react';
import { RhzDayEntry } from '../data/rhz365Data';
import { COMMON_PRAYERS } from '../data/rosaryData';
import { playLectorSpeech, stopLectorSpeech, getLectorConfig, unlockMobileAudio } from '../utils/audioLectorService';
import { RosaryDecadeProgressTracker } from './RosaryDecadeProgressTracker';
import { VideoYouTubeExportModal } from './VideoYouTubeExportModal';
import { getRadioBroadcastItem, buildFullHailMary } from '../utils/radioContentService';
import { Cisza33Player, CISZA33_DURATION_LABEL, pauseAllCisza33Players } from './Cisza33Player';
import {
  fetchSectionD1State,
  toggleSectionD1Progress,
  batchSectionD1Progress,
} from '../utils/sectionD1Service';
import { PORTAL_AUTH_EVENT } from '../utils/portalAuthService';

interface Props {
  rhzEntry: RhzDayEntry;
  fontSize?: 'normal' | 'large' | 'xlarge';
  theme?: string;
  currentLang?: string;
}

export const RhzPrayerGuide: React.FC<Props> = ({
  rhzEntry,
  fontSize = 'normal',
  theme = 'light',
  currentLang = 'pl'
}) => {
  // Set of completed prayer IDs (synced with Cloudflare D1 section_progress)
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const dayPrefix = `day_${rhzEntry.dayNumber}:`;

  useEffect(() => {
    let cancelled = false;
    const loadFromD1 = async () => {
      try {
        const res = await fetchSectionD1State('rhz365');
        if (cancelled) return;
        if (!res.authenticated) {
          setCompletedSteps({});
          return;
        }
        const next: Record<string, boolean> = {};
        for (const [key, entry] of Object.entries(res.progress || {})) {
          if (key.startsWith(dayPrefix) && entry.isCompleted) {
            next[key.slice(dayPrefix.length)] = true;
          }
        }
        setCompletedSteps(next);
      } catch {
        // ignore offline read errors
      }
    };
    void loadFromD1();
    const onAuthChanged = () => { void loadFromD1(); };
    window.addEventListener(PORTAL_AUTH_EVENT, onAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener(PORTAL_AUTH_EVENT, onAuthChanged);
    };
  }, [dayPrefix]);

  // Section collapse states
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [showReflection, setShowReflection] = useState<boolean>(true);
  const [showDecade, setShowDecade] = useState<boolean>(true);
  const [showConclusion, setShowConclusion] = useState<boolean>(true);

  const toggleStep = (id: string) => {
    const nextVal = !completedSteps[id];
    setCompletedSteps(prev => ({
      ...prev,
      [id]: nextVal
    }));
    void toggleSectionD1Progress({
      sectionId: 'rhz365',
      itemKey: `${dayPrefix}${id}`,
      label: `RHZ365 dzień ${rhzEntry.dayNumber} · ${id}`,
      isCompleted: nextVal,
    }).catch(() => {});
  };

  const handleResetProgress = () => {
    const keysToClear = Object.keys(completedSteps).filter(k => completedSteps[k]);
    setCompletedSteps({});
    if (keysToClear.length > 0) {
      void batchSectionD1Progress({
        sectionId: 'rhz365',
        entries: keysToClear.map(k => ({
          itemKey: `${dayPrefix}${k}`,
          isCompleted: false,
        })),
      }).catch(() => {});
    }
  };

  const handleMarkAllDecade = () => {
    const updated: Record<string, boolean> = { ...completedSteps };
    const entries = [];
    for (let i = 1; i <= 10; i++) {
      updated[`bead_${i}`] = true;
      entries.push({
        itemKey: `${dayPrefix}bead_${i}`,
        label: `RHZ365 dzień ${rhzEntry.dayNumber} · Paciorek ${i}`,
        isCompleted: true,
      });
    }
    setCompletedSteps(updated);
    void batchSectionD1Progress({
      sectionId: 'rhz365',
      entries,
    }).catch(() => {});
  };

  useEffect(() => {
    const onLectorState = (e: any) => {
      if (e.detail?.state === 'idle') {
        setActiveSpeechId(null);
      }
    };
    window.addEventListener('drogowskazy_lector_state_changed', onLectorState);
    return () => window.removeEventListener('drogowskazy_lector_state_changed', onLectorState);
  }, []);

  const speakText = async (id: string, text: string) => {
    unlockMobileAudio();
    if (activeSpeechId === id) {
      stopLectorSpeech();
      setActiveSpeechId(null);
      return;
    }
    stopLectorSpeech();
    pauseAllCisza33Players();
    setActiveSpeechId(id);
    const config = getLectorConfig();
    const speechTitle =
      id.startsWith('bead_')
        ? `Paciorek ${id.replace('bead_', '')} z 10 · ${rhzEntry.stageTitle}`
        : id === 'refl_passage'
        ? `Fragment Pisma · ${rhzEntry.stageTitle}`
        : id === 'refl_expl'
        ? `Rozważanie · ${rhzEntry.stageTitle}`
        : id === 'mystery_pater'
        ? `Ojcze nasz · ${rhzEntry.stageTitle}`
        : id === 'concl_glory'
        ? 'Chwała Ojcu'
        : id === 'concl_fatima'
        ? 'Modlitwa Fatimska'
        : id === 'concl_defense'
        ? 'Pod Twoją obronę'
        : rhzEntry.stageTitle || 'RHZ365';
    await playLectorSpeech({
      text,
      config,
      overrideLang: currentLang,
      title: speechTitle,
      sectionName: `RHZ365 · Tajemnica ${rhzEntry.mysteryIndex} z 175`,
      onStart: () => setActiveSpeechId(id),
      onEnd: () => setActiveSpeechId(null),
      onError: () => setActiveSpeechId(null)
    });
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Calculate decade progress
  const completedBeadsCount = (rhzEntry.smallBeads || []).filter(
    b => completedSteps[`bead_${b.beadNumber}`]
  ).length;

  const fontClass = 
    fontSize === 'normal' ? 'text-[12pt] leading-[1.15]' :
    fontSize === 'large' ? 'text-[14pt] leading-[1.2]' :
    'text-[16pt] leading-[1.25]';

  const [isVideoModalOpen, setIsVideoModalOpen] = useState<boolean>(false);

  // Derivation of activeStep based on activeSpeechId
  let activeStep: 'intro' | number | 'conclusion' | null = null;
  if (activeSpeechId === 'refl_passage' || activeSpeechId === 'refl_expl' || activeSpeechId === 'mystery_pater') {
    activeStep = 'intro';
  } else if (activeSpeechId?.startsWith('bead_')) {
    activeStep = parseInt(activeSpeechId.replace('bead_', ''), 10);
  } else if (activeSpeechId === 'concl_glory' || activeSpeechId === 'concl_fatima' || activeSpeechId === 'concl_defense') {
    activeStep = 'conclusion';
  }

  // Map of completed small beads 1..10
  const completedBeadsMap: Record<number, boolean> = {};
  for (let i = 1; i <= 10; i++) {
    completedBeadsMap[i] = !!completedSteps[`bead_${i}`];
  }
  const isIntroDone = !!(completedSteps['mystery_pater'] || completedSteps['refl_passage'] || completedSteps['refl_expl']);
  const isConclusionDone = !!(completedSteps['concl_glory'] || completedSteps['concl_fatima']);

  const dopowiedzeniaList = (rhzEntry.smallBeads || []).map(b => b.dopowiedzenie);

  const isQuiet =
    /kontemplacja ciszy|tajemnic[ae] ciszy/i.test(rhzEntry.stageTitle) &&
    (!rhzEntry.smallBeads || rhzEntry.smallBeads.length === 0) &&
    rhzEntry.mysteryIndex >= 81 &&
    rhzEntry.mysteryIndex <= 85;

  const broadcastItem = React.useMemo(() => {
    return getRadioBroadcastItem('rhz365', rhzEntry.dayNumber);
  }, [rhzEntry.dayNumber]);

  return (
    <div className="space-y-8 transition-colors duration-300">
      {/* 1. Nowoczesna wizualizacja postępu dziesiątka: ukryta w Tajemnicach ciszy */}
      {!isQuiet && (
        <RosaryDecadeProgressTracker
          isIntroDone={isIntroDone}
          completedBeads={completedBeadsMap}
          isConclusionDone={isConclusionDone}
          activeStep={activeStep}
          dopowiedzenia={dopowiedzeniaList}
          mysteryTitle={rhzEntry.stageTitle}
          stageTitle={`${rhzEntry.cycle} • Tajemnica ${rhzEntry.mysteryIndex} z 175 • ${rhzEntry.displayDate}`}
          onSelectIntro={() => {
            setShowReflection(true);
            const el = document.getElementById('rhz-step-reflection');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            toggleStep('mystery_pater');
          }}
          onSelectBead={(num) => {
            setShowDecade(true);
            toggleStep(`bead_${num}`);
            const el = document.getElementById(`bead-${num}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          onSelectConclusion={() => {
            setShowConclusion(true);
            const el = document.getElementById('rhz-step-conclusion');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            toggleStep('concl_glory');
          }}
          onResetProgress={handleResetProgress}
          onMarkAllDecade={handleMarkAllDecade}
          onOpenVideoExport={() => setIsVideoModalOpen(true)}
          theme={theme}
        />
      )}

      {/* ========================================================= */}
      {/* SEKCJA 1: WPROWADZENIE DO RÓŻAŃCA (Krzyżyk + Zawieszka) */}
      {/* ========================================================= */}
      <div className="rounded-3xl bg-white dark:bg-[#111722] border border-[#e8ded3] dark:border-[#1f293d] overflow-hidden shadow-xs">
        <button
          onClick={() => setShowIntro(!showIntro)}
          className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-left hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-600/15 border border-amber-600/30 flex items-center justify-center text-amber-800 dark:text-amber-300 shrink-0">
              <CrossIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                Krok 1 • Początek Modlitwy
              </div>
              <h3 className="font-heading-cinzel text-lg sm:text-xl font-bold text-[#2a2016] dark:text-[#f3e8d2]">
                Wstęp Różańca na Krzyżyku i Zawieszce
              </h3>
            </div>
          </div>
          <div className="text-stone-400 dark:text-stone-500">
            {showIntro ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {showIntro && (
          <div className="p-5 sm:p-8 pt-0 space-y-6 border-t border-[#f0e6da] dark:border-[#1a2335]">
            {/* 1. Znak Krzyża */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#faf6f0] dark:bg-[#161f2f] border border-[#ebdccf] dark:border-[#222f46] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CrossIcon className="w-3.5 h-3.5" />
                  <span>Znak Krzyża Świętego</span>
                </span>
                <button
                  onClick={() => speakText('intro_cross', 'W imię Ojca i Syna, i Ducha Świętego. Amen.')}
                  className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                  title="Odsłuchaj lektorem"
                >
                  {activeSpeechId === 'intro_cross' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
              <p className={`font-serif-book font-semibold text-[#2d2217] dark:text-[#f1f5f9] ${fontClass}`}>
                W imię Ojca i Syna, i Ducha Świętego. Amen.
              </p>
            </div>

            {/* 2. Krzyżyk: Wierzę w Boga (Skład Apostolski) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141b29] border border-[#e5d9cc] dark:border-[#24334c] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                  <span>Krzyżyk — Skład Apostolski (Wierzę w Boga)</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => copyText('credo', COMMON_PRAYERS.cross.text)}
                    className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                    title="Kopiuj modlitwę"
                  >
                    {copiedId === 'credo' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => speakText('credo', COMMON_PRAYERS.cross.text)}
                    className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                    title="Odsłuchaj lektorem"
                  >
                    {activeSpeechId === 'credo' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <p className={`font-serif-book text-[#3a2e22] dark:text-[#cbd5e1] text-justify ${fontClass}`}>
                {COMMON_PRAYERS.cross.text}
              </p>
            </div>

            {/* 3. Duży paciorek: Ojcze Nasz */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#fbf8f3] dark:bg-[#161e2d] border border-[#e8ded3] dark:border-[#223048] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                  Duży Paciorek (Litera "I") — Modlitwa Pańska (Ojcze Nasz)
                </span>
                <button
                  onClick={() => speakText('intro_pater', COMMON_PRAYERS.ourFather.text)}
                  className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                  title="Odsłuchaj lektorem"
                >
                  {activeSpeechId === 'intro_pater' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
              <p className={`font-serif-book text-[#3a2e22] dark:text-[#cbd5e1] text-justify ${fontClass}`}>
                {COMMON_PRAYERS.ourFather.text}
              </p>
            </div>

            {/* 4. Trzy małe paciorki RGB: Wiara, Nadzieja, Miłość */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                Trzy Małe Paciorki RGB — Modlitwy o Cnoty Boskie z Dopowiedzeniami:
              </div>

              {/* Niebieski - Wiara */}
              <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-blue-500 shadow-xs inline-block" />
                    <span className="text-xs font-bold text-blue-900 dark:text-blue-300">
                      Paciorek 1 (Niebieski • Model RGBA) — Modlitwa o Wiarę
                    </span>
                  </div>
                  <button
                    onClick={() => speakText('faith', COMMON_PRAYERS.hailMaryFaith.text)}
                    className="p-1.5 rounded-lg hover:bg-blue-600/20 text-blue-800 dark:text-blue-300 transition-colors"
                  >
                    {activeSpeechId === 'faith' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                <p className={`font-serif-book text-[#263238] dark:text-[#e2e8f0] text-justify ${fontClass}`}>
                  Zdrowaś Maryjo, łaski pełna, Pan z Tobą, błogosławionaś Ty między niewiastami i błogosławiony owoc żywota Twojego Jezus,{' '}
                  <strong className="underline decoration-blue-500 text-blue-950 dark:text-blue-200">
                    który niech pomnaża naszą wiarę
                  </strong>
                  . Święta Maryjo, Matko Boża, módl się za nami grzesznymi teraz i w godzinę śmierci naszej. Amen.
                </p>
              </div>

              {/* Zielony - Nadzieja */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-xs inline-block" />
                    <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                      Paciorek 2 (Zielony • Model RGBA) — Modlitwa o Nadzieję
                    </span>
                  </div>
                  <button
                    onClick={() => speakText('hope', COMMON_PRAYERS.hailMaryHope.text)}
                    className="p-1.5 rounded-lg hover:bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 transition-colors"
                  >
                    {activeSpeechId === 'hope' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                <p className={`font-serif-book text-[#1b382b] dark:text-[#e2e8f0] text-justify ${fontClass}`}>
                  Zdrowaś Maryjo, łaski pełna, Pan z Tobą, błogosławionaś Ty między niewiastami i błogosławiony owoc żywota Twojego Jezus,{' '}
                  <strong className="underline decoration-emerald-500 text-emerald-950 dark:text-emerald-200">
                    który niech umacnia naszą nadzieję
                  </strong>
                  . Święta Maryjo, Matko Boża, módl się za nami grzesznymi teraz i w godzinę śmierci naszej. Amen.
                </p>
              </div>

              {/* Czerwony - Miłość */}
              <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-rose-500 shadow-xs inline-block" />
                    <span className="text-xs font-bold text-rose-900 dark:text-rose-300">
                      Paciorek 3 (Czerwony • Model RGBA) — Modlitwa o Miłość
                    </span>
                  </div>
                  <button
                    onClick={() => speakText('love', COMMON_PRAYERS.hailMaryLove.text)}
                    className="p-1.5 rounded-lg hover:bg-rose-600/20 text-rose-800 dark:text-rose-300 transition-colors"
                  >
                    {activeSpeechId === 'love' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                <p className={`font-serif-book text-[#3d1e22] dark:text-[#e2e8f0] text-justify ${fontClass}`}>
                  Zdrowaś Maryjo, łaski pełna, Pan z Tobą, błogosławionaś Ty między niewiastami i błogosławiony owoc żywota Twojego Jezus,{' '}
                  <strong className="underline decoration-rose-500 text-rose-950 dark:text-rose-200">
                    który niech rozpala naszą miłość
                  </strong>
                  . Święta Maryjo, Matko Boża, módl się za nami grzesznymi teraz i w godzinę śmierci naszej. Amen.
                </p>
              </div>
            </div>

            {/* 5. Chwała Ojcu */}
            <div className="p-4 rounded-2xl bg-[#faf6f0] dark:bg-[#161f2f] border border-[#ebdccf] dark:border-[#222f46] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                  Chwała Ojcu i Synowi
                </span>
                <button
                  onClick={() => speakText('intro_glory', COMMON_PRAYERS.gloryBe.text)}
                  className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                >
                  {activeSpeechId === 'intro_glory' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
              <p className={`font-serif-book text-[#3a2e22] dark:text-[#cbd5e1] text-justify ${fontClass}`}>
                {COMMON_PRAYERS.gloryBe.text}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* SEKCJA 2: ROZWAŻANIE TAJEMNICY (Pismo Święte, Słowo, 3 Wezwania) */}
      {/* ========================================================= */}
      <div id="rhz-step-reflection" className="rounded-3xl bg-white dark:bg-[#111722] border border-[#e8ded3] dark:border-[#1f293d] overflow-hidden shadow-xs scroll-mt-20">
        <button
          onClick={() => setShowReflection(!showReflection)}
          className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-left hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-600/15 border border-amber-600/30 flex items-center justify-center text-amber-800 dark:text-amber-300 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                Krok 2 • Rozważanie Tajemnicy
              </div>
              <h3 className="font-heading-cinzel text-lg sm:text-xl font-bold text-[#2a2016] dark:text-[#f3e8d2]">
                {rhzEntry.stageTitle.replace(/Tajemnica (\d+)\s*—\s*Tajemnica \1/i, 'Tajemnica $1')}
              </h3>
            </div>
          </div>
          <div className="text-stone-400 dark:text-stone-500">
            {showReflection ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {showReflection && (
          <div className="p-5 sm:p-8 pt-0 space-y-6 border-t border-[#f0e6da] dark:border-[#1a2335]">
            {/* Pismo Święte */}
            {rhzEntry.passage && (
              <div className="p-5 rounded-2xl bg-[#faf5ee] dark:bg-[#16202e] border-l-4 border-amber-600 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                    <span>Pismo Święte:</span>
                  </span>
                  <button
                    onClick={() => speakText('refl_passage', `${rhzEntry.stageTitle}.\n\n${rhzEntry.passage}`)}
                    className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                  >
                    {activeSpeechId === 'refl_passage' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                <p className={`font-serif-book italic text-[#473729] dark:text-amber-100 text-justify ${fontClass}`}>
                  {rhzEntry.passage}
                </p>
              </div>
            )}

            {/* Słowo Wyjaśnienia */}
            {rhzEntry.explanation && (
              <div className="p-5 rounded-2xl bg-white dark:bg-[#131b28] border border-[#e6dacd] dark:border-[#22314a] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Słowo Wyjaśnienia:</span>
                  </span>
                  <button
                    onClick={() => speakText('refl_expl', rhzEntry.explanation)}
                    className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                  >
                    {activeSpeechId === 'refl_expl' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                <p className={`font-serif-book text-[#382b20] dark:text-[#cbd5e1] text-justify ${fontClass}`}>
                  {rhzEntry.explanation}
                </p>
              </div>
            )}

            {/* Trzy Wezwania do Działania */}
            {rhzEntry.callsToAction && rhzEntry.callsToAction.length > 0 && (
              <div className="p-5 rounded-2xl bg-[#fdf9f4] dark:bg-[#151f2e] border border-[#ebdccf] dark:border-[#202d42] space-y-3">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span>Trzy Wezwania do Działania:</span>
                </span>
                <div className="space-y-2">
                  {rhzEntry.callsToAction.map((call, idx) => (
                    <div 
                      key={idx} 
                      className="p-3 rounded-xl bg-white dark:bg-[#1a2536] border border-amber-500/20 font-serif-book text-[#2f241a] dark:text-[#e2e8f0] text-sm sm:text-base"
                    >
                      {call}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modlitwa Pańska (Duży Paciorek Tajemnicy) */}
            <div className="p-5 rounded-2xl bg-[#faf6f0] dark:bg-[#161e2d] border border-[#e8ded3] dark:border-[#223048] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                  Duży Paciorek Tajemnicy (Litera "N") — Modlitwa Pańska (Ojcze Nasz)
                </span>
                <button
                  onClick={() => {
                    const passageText = rhzEntry.passage ? `Fragment Pisma Świętego: ${rhzEntry.passage}. ` : '';
                    const explText = rhzEntry.explanation ? `Rozważanie: ${rhzEntry.explanation}. ` : '';
                    const fullPaterText = `Tajemnica: ${rhzEntry.stageTitle}. ${passageText}${explText}${rhzEntry.ourFather || COMMON_PRAYERS.ourFather.text}`;
                    speakText('mystery_pater', fullPaterText);
                  }}
                  className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                  title="Odsłuchaj lektorem (z Pismem Świętym i rozważaniem tajemnicy)"
                >
                  {activeSpeechId === 'mystery_pater' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
              <div className="text-xs font-medium text-amber-800/90 dark:text-amber-300/90 italic border-l-2 border-amber-600/60 pl-3 py-1 bg-amber-500/10 rounded-r-lg mb-2">
                <span className="font-bold not-italic">Rozważanie w tej tajemnicy:</span> {rhzEntry.stageTitle}
              </div>
              <p className={`font-serif-book text-[#3a2e22] dark:text-[#cbd5e1] text-justify ${fontClass}`}>
                {rhzEntry.ourFather || COMMON_PRAYERS.ourFather.text}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* SEKCJA 3: 10 PACIORKÓW Z DOPOWIEDZENIAMI PO SŁOWIE JEZUS */}
      {/* ========================================================= */}
      <div className="rounded-3xl bg-white dark:bg-[#111722] border border-[#e8ded3] dark:border-[#1f293d] overflow-hidden shadow-xs">
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e6da] dark:border-[#1a2335]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-600/15 border border-amber-600/30 flex items-center justify-center text-amber-800 dark:text-amber-300 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                {isQuiet ? 'Krok 3 • Tajemnice ciszy' : 'Krok 3 • Dziesiątek Różańca'}
              </div>
              <h3 className="font-heading-cinzel text-lg sm:text-xl font-bold text-[#2a2016] dark:text-[#f3e8d2]">
                {isQuiet ? 'Kontemplacja Ciszy • 33 minuty modlitwy' : '10 Paciorków z Dopowiedzeniami po słowie „Jezus”'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isQuiet && (
              <button
                onClick={handleMarkAllDecade}
                className="px-3 py-1.5 rounded-xl bg-amber-600/15 hover:bg-amber-600/25 text-amber-800 dark:text-amber-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Zaznacz wszystkie 10
              </button>
            )}
            <button
              onClick={() => setShowDecade(!showDecade)}
              className="p-1.5 text-stone-400 dark:text-stone-500 cursor-pointer"
            >
              {showDecade ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {showDecade && (
          <div className="p-4 sm:p-6 space-y-4">
            {(rhzEntry.dayNumber >= 176 && rhzEntry.dayNumber <= 182) ||
            (rhzEntry.dayNumber >= 358 && rhzEntry.dayNumber <= 365) ? (
              <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-300/60 dark:border-sky-800/60 text-center space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-600/15 text-sky-900 dark:text-sky-300 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {rhzEntry.dayNumber >= 176 && rhzEntry.dayNumber <= 182
                      ? 'Przerwa Letnia (18–24 VI) • Kontemplacja Ciszy: 30 minut'
                      : 'Przerwa Zimowa (17–24 XII) • Kontemplacja Ciszy: 30 minut'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-sky-950/90 dark:text-sky-100/90 max-w-2xl mx-auto">
                  W czasie przerwy przeznacz na kontemplację ciszy jeden stały zakres <strong>30 minut</strong> — trwając w obecności Jezusa Chrystusa bez rozproszeń.
                </p>
              </div>
            ) : null}

            {(!rhzEntry.smallBeads || rhzEntry.smallBeads.length === 0) ? (
              <div className="space-y-5">
                <div className="p-6 sm:p-7 rounded-2xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-500/35 text-center space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-600/15 text-amber-900 dark:text-amber-300 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isQuiet ? CISZA33_DURATION_LABEL : '2. część Etapu 4 • Kontemplacja Ciszy: 30 minut'}</span>
                  </div>
                  <p className="font-serif-book text-[#2e2319] dark:text-[#f3e8d2] leading-relaxed max-w-2xl mx-auto">
                    Przeznacz na modlitwę <strong>33 minuty</strong> na pamiątkę 33 lat życia Jezusa: <strong>3 minuty</strong> wprowadzenia (<strong>180 sekund</strong> — jak połowa pełnego okręgu 360°, symbol <strong>3 lat działalności publicznej Jezusa</strong>) oraz <strong>30 minut</strong> kontemplacji ciszy (<strong>połowa godziny</strong> — symbol <strong>30 lat przygotowywania Jezusa do Misji</strong> w Nazarecie). Jesteśmy w połowie czasu — pozostań w modlitewnym wyciszeniu przed Panem, otwierając serce na Jego obecność i pokój.
                  </p>
                </div>
                {isQuiet && (
                  <Cisza33Player
                    key={rhzEntry.dayNumber}
                    onPlay={() => setActiveSpeechId(null)}
                  />
                )}
              </div>
            ) : (
            (rhzEntry.smallBeads || []).map((bead) => {
              const beadId = `bead_${bead.beadNumber}`;
              const isDone = !!completedSteps[beadId];

              return (
                <div
                  key={bead.beadNumber}
                  id={`bead-${bead.beadNumber}`}
                  onClick={() => toggleStep(beadId)}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer scroll-mt-20 ${
                    isDone
                      ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-500/50 shadow-xs'
                      : 'bg-white dark:bg-[#141d2c] border-[#e7ddd1] dark:border-[#223048] hover:border-amber-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStep(beadId);
                        }}
                        className="text-amber-700 dark:text-amber-400 cursor-pointer"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-amber-600" />
                        ) : (
                          <Circle className="w-5 h-5 opacity-40 hover:opacity-80" />
                        )}
                      </button>
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                        isDone
                          ? 'bg-amber-600 text-white'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                      }`}>
                        Paciorek #{bead.beadNumber} z 10
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyText(beadId, bead.text);
                        }}
                        className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                        title="Kopiuj tekst modlitwy"
                      >
                        {copiedId === beadId ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const fullBeadSpeech =
                            bead.text &&
                            bead.text.toLowerCase().includes('zdrowaś maryjo') &&
                            bead.text.toLowerCase().includes('święta maryjo')
                              ? bead.text
                              : buildFullHailMary(bead.dopowiedzenie || bead.text);
                          speakText(beadId, fullBeadSpeech);
                        }}
                        className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                        title="Odsłuchaj lektorem"
                      >
                        {activeSpeechId === beadId ? <VolumeX className="w-4 h-4 text-amber-600" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Prayer Text with Highlighted Dopowiedzenie */}
                  <div className={`font-serif-book text-[#2e2319] dark:text-[#e2e8f0] text-justify leading-relaxed ${fontClass}`}>
                    Zdrowaś Maryjo, łaski pełna, Pan z Tobą, błogosławionaś Ty między niewiastami i błogosławiony owoc żywota Twojego Jezus,{' '}
                    <span className="inline-block my-1 px-2.5 py-0.5 rounded-lg font-bold bg-amber-500/20 dark:bg-amber-500/25 text-amber-950 dark:text-amber-200 border border-amber-500/40">
                      „{bead.dopowiedzenie}”
                    </span>{' '}
                    Święta Maryjo, Matko Boża, módl się za nami grzesznymi teraz i w godzinę śmierci naszej. Amen.
                  </div>
                </div>
              );
            }))}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* SEKCJA 4: ZAKOŃCZENIE DZIESIĄTKA (Chwała Ojcu, Fatima, Pod Twoją obronę) */}
      {/* ========================================================= */}
      <div id="rhz-step-conclusion" className="rounded-3xl bg-white dark:bg-[#111722] border border-[#e8ded3] dark:border-[#1f293d] overflow-hidden shadow-xs scroll-mt-20">
        <button
          onClick={() => setShowConclusion(!showConclusion)}
          className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-left hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-600/15 border border-amber-600/30 flex items-center justify-center text-amber-800 dark:text-amber-300 shrink-0">
              <Heart className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                Krok 4 • Zakończenie Modlitwy
              </div>
              <h3 className="font-heading-cinzel text-lg sm:text-xl font-bold text-[#2a2016] dark:text-[#f3e8d2]">
                {rhzEntry.dayNumber === 175 ? 'Chwała Ojcu, Modlitwa Fatimska i Pod Twoją obronę' : 'Chwała Ojcu i Modlitwa Fatimska'}
              </h3>
            </div>
          </div>
          <div className="text-stone-400 dark:text-stone-500">
            {showConclusion ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {showConclusion && (
          <div className="p-5 sm:p-8 pt-0 space-y-6 border-t border-[#f0e6da] dark:border-[#1a2335]">
            {/* Chwała Ojcu */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#faf6f0] dark:bg-[#161f2f] border border-[#ebdccf] dark:border-[#222f46] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                  Modlitwa Uwielbienia (Chwała Ojcu):
                </span>
                <button
                  onClick={() => speakText('concl_glory', rhzEntry.gloryBe || COMMON_PRAYERS.gloryBe.text)}
                  className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                >
                  {activeSpeechId === 'concl_glory' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
              <p className={`font-serif-book text-[#3a2e22] dark:text-[#cbd5e1] text-justify ${fontClass}`}>
                {rhzEntry.gloryBe || COMMON_PRAYERS.gloryBe.text}
              </p>
            </div>

            {/* Modlitwa Fatimska */}
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/25 border border-amber-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-600" />
                  <span>Modlitwa Fatimska (O mój Jezu):</span>
                </span>
                <button
                  onClick={() => speakText('concl_fatima', rhzEntry.fatimaPrayer || COMMON_PRAYERS.fatimaPrayer.text)}
                  className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                >
                  {activeSpeechId === 'concl_fatima' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
              <p className={`font-serif-book italic text-[#3a2e22] dark:text-[#f8fafc] text-justify ${fontClass}`}>
                {rhzEntry.fatimaPrayer || COMMON_PRAYERS.fatimaPrayer.text}
              </p>
            </div>

            {/* Pod Twoją obronę - wyłącznie w dniu 175 */}
            {rhzEntry.dayNumber === 175 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141b29] border border-[#e5d9cc] dark:border-[#24334c] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                    <span>Modlitwa na zakończenie różańca:</span>
                  </span>
                  <button
                    onClick={() => speakText('concl_defense', COMMON_PRAYERS.concludingPrayer.text)}
                    className="p-1.5 rounded-lg hover:bg-amber-600/20 text-amber-800 dark:text-amber-300 transition-colors"
                  >
                    {activeSpeechId === 'concl_defense' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                <p className={`font-serif-book text-[#3a2e22] dark:text-[#cbd5e1] text-justify ${fontClass}`}>
                  {COMMON_PRAYERS.concludingPrayer.text}
                </p>
              </div>
            )}

            {/* Końcowy Znak Krzyża */}
            <div className="p-3 text-center text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400">
              W imię Ojca i Syna, i Ducha Świętego. Amen.
            </div>
          </div>
        )}
      </div>

      {/* Generator wideo MP4 z lektorem i koralikami */}
      {isVideoModalOpen && (
        <VideoYouTubeExportModal
          isOpen={isVideoModalOpen}
          onClose={() => setIsVideoModalOpen(false)}
          broadcastItem={broadcastItem}
          currentDayNumber={rhzEntry.dayNumber}
          totalDays={365}
        />
      )}
    </div>
  );
};
