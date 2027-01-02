import React, { useState, useRef } from 'react';
import {
  BookOpen,
  Quote,
  Heart,
  FileText,
  Volume2,
  VolumeX,
  Headphones,
  Copy,
  Check,
  Calendar,
  Scroll,
  Cross,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe,
  ExternalLink,
  QrCode,
  Video,
  Music,
  ShoppingBag,
  Clock
} from 'lucide-react';
import { SectionMeta, CycleDate, SectionEntry, UploadedPdf, SUPPORTED_LANGUAGES, AppTheme } from '../types';
import { getCycleDateByDayNumber } from '../utils/dateCycle';
import { DigitalRosary } from './DigitalRosary';
import { RhzPrayerGuide } from './RhzPrayerGuide';
import { getRhzEntryForDay } from '../data/rhz365Data';
import { playLectorSpeech, stopLectorSpeech, getLectorConfig, unlockMobileAudio, getSerialLectorState, saveSerialLectorState } from '../utils/audioLectorService';
import { queueSaveUserPreferences } from '../utils/userPreferencesService';
import { SectionGuidePlayerBar } from './SectionGuidePlayerBar';
import { getQrCodeForSection, generateAndDownloadQrBadgePng } from '../utils/qrCodeService';
import { QrImageDisplay } from './QrImageDisplay';
import { getBibliaEntryForDayAndYear, getBibliaFourYearsForDay } from '../data/biblia365Data';
import { getWnrEntryForDay } from '../data/wnr365Data';
import { formatContentForReaderHtml } from '../utils/textFormatter';
import { buildBibliaSpeechText } from '../utils/bibliaSpeech';
import { getRadioBroadcastItem } from '../utils/radioContentService';
import { VideoYouTubeExportModal } from './VideoYouTubeExportModal';
import { SongVideoExportModal } from './SongVideoExportModal';
import type { SongStationId } from '../utils/lyriaSongService';
import rhzMainImg from '../pliki/rhz-main.jpg';
import okladkiKompletImg from '../pliki/okładki-komplet.png';
import { AMAZON_SERIES_URL } from './KsiazkiAmazonView';
import wnrMainImg from '../pliki/wnr-main.jpg';
import bibliaMainImg from '../pliki/biblia-main.jpg';

interface Props {
  section: SectionMeta;
  currentDate: CycleDate;
  entry: SectionEntry;
  onSelectDate: (date: CycleDate) => void;
  onOpenCalendar: () => void;
  onOpenPdf: (pdf: UploadedPdf) => void;
  sectionPdfs: UploadedPdf[];
  onOpenDownloadModal?: () => void;
  onOpenLectorModal?: () => void;
  currentLang?: string;
  theme?: AppTheme;
}


export const StandardReader: React.FC<Props> = ({
  section,
  currentDate,
  entry,
  onSelectDate,
  onOpenCalendar,
  onOpenPdf,
  sectionPdfs,
  onOpenDownloadModal,
  onOpenLectorModal,
  currentLang = 'pl',
  theme = 'light'
}) => {
  const [fontSize, setFontSize] = useState<'compact' | 'normal' | 'large' | 'xlarge'>(() => {
    try {
      return (localStorage.getItem('drogowskazy_reader_font_size') as any) || 'normal';
    } catch {
      return 'normal';
    }
  });
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans'>(() => {
    try {
      return (localStorage.getItem('drogowskazy_reader_font_family') as any) || 'serif';
    } catch {
      return 'serif';
    }
  });
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rosaryDecadeCount, setRosaryDecadeCount] = useState(0);
  const [selectedBibliaYear, setSelectedBibliaYear] = useState<1 | 2 | 3 | 4>(1);
  const [isBibliaVideoOpen, setIsBibliaVideoOpen] = useState(false);
  const [isSongVideoOpen, setIsSongVideoOpen] = useState(false);

  const songStationId: SongStationId | null =
    section.id === 'wnr365' || section.id === 'rhz365' || section.id === 'biblia365' ? section.id : null;
  const songIllustrationSrc = songStationId === 'rhz365' ? rhzMainImg : songStationId === 'biblia365' ? bibliaMainImg : wnrMainImg;

  React.useEffect(() => {
    const handleStateChange = (e: any) => {
      const state = e.detail?.state;
      setIsSpeaking(state === 'playing' || state === 'loading');
    };
    const handleFontChange = (e: any) => {
      if (e.detail) setFontSize(e.detail);
    };
    const handleFamilyChange = (e: any) => {
      if (e.detail) setFontFamily(e.detail);
    };

    window.addEventListener('drogowskazy_lector_state_changed', handleStateChange);
    window.addEventListener('drogowskazy_reader_font_size_changed', handleFontChange);
    window.addEventListener('drogowskazy_reader_font_family_changed', handleFamilyChange);

    return () => {
      window.removeEventListener('drogowskazy_lector_state_changed', handleStateChange);
      window.removeEventListener('drogowskazy_reader_font_size_changed', handleFontChange);
      window.removeEventListener('drogowskazy_reader_font_family_changed', handleFamilyChange);
    };
  }, []);

  const activeLangObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

  const activeBibliaEntry = section.id === 'biblia365'
    ? getBibliaEntryForDayAndYear(currentDate.dayNumber, selectedBibliaYear)
    : null;

  const displayedTitle = activeBibliaEntry ? activeBibliaEntry.title : entry.title;
  const displayedSubtitle = activeBibliaEntry ? `${currentDate.displayDate} • ${activeBibliaEntry.category} (${activeBibliaEntry.passage})` : entry.subtitle;
  const displayedContent = activeBibliaEntry ? activeBibliaEntry.content : entry.content;

  // Sformatowana treść z usuniętymi przypadkowymi znakami "Enter", równomiernym wyjustowaniem i interlinią 1.15
  const formattedContentHtml = React.useMemo(() => {
    return formatContentForReaderHtml(displayedContent || '');
  }, [displayedContent]);

  const formattedPrayerHtml = React.useMemo(() => {
    return formatContentForReaderHtml(entry.prayer || '');
  }, [entry.prayer]);

  // Find PDFs/ebooks for this section and day
  const matchingPdfs = sectionPdfs.filter(
    p => p.sectionId === section.id && (!p.dateKey || p.dateKey === currentDate.dateKey)
  );

  const handleCopy = () => {
    const textToCopy = `${entry.title}\n\n${entry.content}\n\n${entry.prayer || ''}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetFontSize = (size: 'compact' | 'normal' | 'large' | 'xlarge') => {
    setFontSize(size);
    try {
      localStorage.setItem('drogowskazy_reader_font_size', size);
    } catch {}
    queueSaveUserPreferences({ readerFontSize: size });
  };

  const isTogglingRef = useRef(false);

  const toggleSpeech = async (e?: React.SyntheticEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (isTogglingRef.current) return;
    isTogglingRef.current = true;
    setTimeout(() => { isTogglingRef.current = false; }, 300);

    unlockMobileAudio();

    if (isSpeaking) {
      stopLectorSpeech();
      setIsSpeaking(false);
      saveSerialLectorState({ isActive: false });
      return;
    }

    // Biblia365: lektor czyta tylko nazwę księgi i rozdział, tekst bez numerów wersetów oraz komentarz
    // RHZ365 / Nowy RHZ365: usuń nagłówki techniczne paciorków i numerację przed „Zdrowaś Maryjo”, aby lektor odmawiał pełne modlitwy jak na różańcu
    const cleanRosarySpeech = (raw: string) =>
      raw
        .replace(/<[^>]*>/g, '')
        .replace(/#{1,6}\s*Dziesiątek Różańca\s*\([^)]*\)/gi, '')
        .replace(/#{1,6}\s*10 Modlitw Zdrowaś Maryjo\s*\([^)]*\)/gi, '')
        .replace(/^\s*(?:\*{1,2})?Paciorek\s*#?\d+(?:\s*z\s*10)?(?:\*{1,2})?\s*[:.—–-]?\s*/gim, '')
        .replace(/(?:^|\n)\s*(?:\*{1,2})?\d{1,2}\.(?:\*{1,2})?\s*(?=Zdrowaś Maryjo)/gi, '\n')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/#{1,6}\s+/g, '')
        .replace(/---+/g, ' ')
        .trim();

    const isRosarySection =
      section.id === 'rhz365' || section.id === 'nowyRHZ' || section.id === 'ebook_rhz' || section.id === 'ebook_nowyrhz';
    const rawContent = isRosarySection
      ? cleanRosarySpeech(displayedContent || entry.content || '')
      : (displayedContent || entry.content || '').replace(/<[^>]*>/g, '');
    const textToSpeak = activeBibliaEntry
      ? buildBibliaSpeechText(activeBibliaEntry)
      : `${displayedTitle || entry.title}. ${rawContent}. ${entry.prayer ? 'Modlitwa: ' + entry.prayer.replace(/<[^>]*>/g, '') : ''}`;
    const lectorCfg = getLectorConfig();

    await playLectorSpeech({
      text: textToSpeak,
      config: lectorCfg,
      overrideLang: currentLang,
      title: displayedTitle || entry.title,
      sectionName: section.name,
      artworkUrl: section.imageUrl,
      onStart: () => {
        setIsSpeaking(true);
        saveSerialLectorState({
          isActive: true,
          currentSectionId: section.id,
          currentDayNumber: currentDate.dayNumber,
          lastTitle: displayedTitle || entry.title
        });
      },
      onEnd: () => {
        setIsSpeaking(false);
        const serial = getSerialLectorState();
        if (serial.autoNext && serial.isActive) {
          const nextDayNum = (currentDate.dayNumber % 365) + 1;
          const nextDate = getCycleDateByDayNumber(nextDayNum);
          onSelectDate(nextDate);
          setTimeout(() => {
            const nextBtn = document.getElementById('btn-lector-read');
            if (nextBtn) nextBtn.click();
          }, 350);
        } else {
          saveSerialLectorState({ isActive: false });
        }
      },
      onError: () => {
        setIsSpeaking(false);
        saveSerialLectorState({ isActive: false });
      },
      onNext: () => {
        const nextDayNum = (currentDate.dayNumber % 365) + 1;
        onSelectDate(getCycleDateByDayNumber(nextDayNum));
      },
      onPrev: () => {
        const prevDayNum = currentDate.dayNumber <= 1 ? 365 : currentDate.dayNumber - 1;
        onSelectDate(getCycleDateByDayNumber(prevDayNum));
      }
    });
  };

  if (!entry || !section) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center space-y-4">
        <p className="text-stone-600 dark:text-stone-300 font-serif-book">Wczytywanie treści sekcji...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-3 xs:px-4 sm:px-6 py-5 sm:py-8 transition-colors duration-300">
      {/* Top Banner & Date indicator */}
      <div className="bg-[#f7f2ea] dark:bg-[#111722] rounded-3xl p-4 xs:p-5 sm:p-8 border border-[#e5d8ca] dark:border-[#1f293d] shadow-xs mb-8 transition-colors duration-300">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3 pt-1">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#e7d8c6] dark:bg-[#1e293b] text-[#6d4f33] dark:text-amber-300 border border-[#d6c3ae] dark:border-[#334155]">
              {section.badge}
            </span>
            <span className="text-xs text-[#7b6b5d] dark:text-[#94a3b8] font-medium">
              Dzień {currentDate.dayNumber} z 366 (cykl od 25 XII)
            </span>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-3">
            {/* Font size picker: 12 pt, 14 pt, 16 pt, 18 pt */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#7c6957] dark:text-[#94a3b8] hidden sm:inline">
                Czcionka:
              </span>
              <div className="inline-flex items-center bg-white dark:bg-[#17202f] rounded-xl border border-[#dccdc0] dark:border-[#29364b] p-0.5 sm:p-1 text-xs shadow-xs">
                <button
                  type="button"
                  onClick={() => handleSetFontSize('compact')}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg font-medium transition-all text-xs cursor-pointer ${
                    fontSize === 'compact'
                      ? 'bg-[#3b2d21] dark:bg-amber-600 text-white shadow-xs font-bold'
                      : 'text-[#6d5b4a] dark:text-[#94a3b8] hover:text-[#2c2219] dark:hover:text-white hover:bg-[#f5ece2] dark:hover:bg-[#1f2b3e]'
                  }`}
                  title="Czcionka 12 pt (Kompaktowa / format druku POD)"
                >
                  12 pt
                </button>
                <button
                  type="button"
                  onClick={() => handleSetFontSize('normal')}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg font-medium transition-all text-xs cursor-pointer ${
                    fontSize === 'normal'
                      ? 'bg-[#3b2d21] dark:bg-amber-600 text-white shadow-xs font-bold'
                      : 'text-[#6d5b4a] dark:text-[#94a3b8] hover:text-[#2c2219] dark:hover:text-white hover:bg-[#f5ece2] dark:hover:bg-[#1f2b3e]'
                  }`}
                  title="Czcionka 14 pt (Standardowa, optymalna do czytania)"
                >
                  14 pt
                </button>
                <button
                  type="button"
                  onClick={() => handleSetFontSize('large')}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg font-medium transition-all text-xs cursor-pointer ${
                    fontSize === 'large'
                      ? 'bg-[#3b2d21] dark:bg-amber-600 text-white shadow-xs font-bold'
                      : 'text-[#6d5b4a] dark:text-[#94a3b8] hover:text-[#2c2219] dark:hover:text-white hover:bg-[#f5ece2] dark:hover:bg-[#1f2b3e]'
                  }`}
                  title="Czcionka 16 pt (Powiększona)"
                >
                  16 pt
                </button>
                <button
                  type="button"
                  onClick={() => handleSetFontSize('xlarge')}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg font-medium transition-all text-xs cursor-pointer ${
                    fontSize === 'xlarge'
                      ? 'bg-[#3b2d21] dark:bg-amber-600 text-white shadow-xs font-bold'
                      : 'text-[#6d5b4a] dark:text-[#94a3b8] hover:text-[#2c2219] dark:hover:text-white hover:bg-[#f5ece2] dark:hover:bg-[#1f2b3e]'
                  }`}
                  title="Czcionka 18 pt (Duża, wysoki kontrast)"
                >
                  18 pt
                </button>
              </div>
            </div>

            {/* 4 przyciski akcji umieszczone pod wyborem rozmiaru czcionki */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-start sm:justify-end w-full sm:w-auto">
              {/* 1. Lektor audio - włącz / zatrzymaj czytanie */}
              <button
                type="button"
                onClick={(e) => toggleSpeech(e)}
                id="btn-lector-read"
                className={`h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer touch-manipulation shadow-xs flex-1 sm:flex-initial ${
                  isSpeaking
                    ? 'bg-amber-600 text-white border-amber-700 shadow-amber-600/25 animate-pulse'
                    : 'bg-white dark:bg-[#17202f] hover:bg-[#f1e6d7] dark:hover:bg-[#202c40] text-[#4d3d2e] dark:text-[#e2e8f0] border-[#dccdc0] dark:border-[#29364b]'
                }`}
                title={isSpeaking ? 'Zatrzymaj czytanie lektora audio' : 'Włącz czytanie wpisu na głos (Lektor audio)'}
                aria-label={isSpeaking ? 'Zatrzymaj lektora' : 'Włącz czytanie na głos (Lektor)'}
              >
                {isSpeaking ? (
                  <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-white" />
                ) : (
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#8a572c] dark:text-amber-400" />
                )}
                <span className="font-semibold whitespace-nowrap">{isSpeaking ? 'Zatrzymaj' : 'Lektor'}</span>
              </button>

              {/* 2. Ustawienia głosu lektora */}
              {onOpenLectorModal && (
                <button
                  type="button"
                  onClick={onOpenLectorModal}
                  className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-white dark:bg-[#17202f] hover:bg-[#f1e6d7] dark:hover:bg-[#202c40] text-[#4d3d2e] dark:text-[#e2e8f0] border border-[#dccdc0] dark:border-[#29364b] transition-all cursor-pointer text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 shadow-xs flex-1 sm:flex-initial"
                  title="Ustawienia głosu lektora (Wersja lokalna / AI, język, wybór barwy głosu)"
                  aria-label="Ustawienia głosu lektora"
                >
                  <Headphones className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#8a572c] dark:text-amber-400" />
                  <span className="font-semibold whitespace-nowrap">Głos</span>
                </button>
              )}

              {/* 2.5 Przewodnik audio po sekcji */}
              <SectionGuidePlayerBar 
                sectionId={section.id} 
                currentLang={currentLang} 
                variant="compact" 
              />

              {/* 3. Kopiuj treść wpisu */}
              <button
                type="button"
                onClick={handleCopy}
                className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-white dark:bg-[#17202f] hover:bg-[#f1e6d7] dark:hover:bg-[#202c40] text-[#4d3d2e] dark:text-[#e2e8f0] border border-[#dccdc0] dark:border-[#29364b] transition-all cursor-pointer text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 shadow-xs flex-1 sm:flex-initial"
                title={copied ? 'Skopiowano pełną treść do schowka!' : 'Kopiuj pełną treść wpisu do schowka'}
                aria-label="Kopiuj treść wpisu"
              >
                {copied ? (
                  <Check className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#6d5b4a] dark:text-[#cbd5e1]" />
                )}
                <span className="font-semibold whitespace-nowrap">{copied ? 'Skopiowano' : 'Kopiuj'}</span>
              </button>

              {/* 4. Pobierz e-book / POD */}
              {onOpenDownloadModal && (
                <button
                  type="button"
                  onClick={onOpenDownloadModal}
                  className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-amber-600/15 hover:bg-amber-600/25 text-amber-900 dark:text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer shadow-xs flex-1 sm:flex-initial"
                  title="Pobierz E-book (format POD PDF do druku, Word DOCX, ePUB)"
                  aria-label="Pobierz E-book / Druk"
                >
                  <Download className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-amber-700 dark:text-amber-400" />
                  <span className="whitespace-nowrap">Pobierz E-book</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Entry Title & Liturgical Date */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider font-sans-ui">
            <span>{currentDate.season}</span>
            <span>•</span>
            <span>{currentDate.displayDate}</span>
            {currentLang !== 'pl' && (
              <span className="px-2 py-0.5 rounded-md bg-amber-600/20 text-amber-900 dark:text-amber-200 border border-amber-500/30 normal-case font-medium flex items-center gap-1">
                <Globe className="w-3 h-3" />
                <span>Tłumaczenie: {activeLangObj.flag} {activeLangObj.nativeName}</span>
              </span>
            )}
          </div>
          <h1 className="font-heading-cinzel text-xl xs:text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2a2016] dark:text-[#f3e8d2] leading-tight break-words [hyphens:auto]">
            {displayedTitle}
          </h1>
          {displayedSubtitle && (
            <p className="font-serif-book italic text-base sm:text-lg text-[#715f50] dark:text-[#a0aec0]">
              {displayedSubtitle}
            </p>
          )}

          {/* Main Section Graphic Banner for WnR365 / RHZ365 / Biblia365 */}
          {(section.id === 'rhz365' || section.id === 'ebook_rhz' || section.id === 'nowyRHZ' || section.id === 'ebook_nowyrhz' || section.id === 'wnr365' || section.id === 'ebook_wnr' || section.id === 'wnr366' || section.id === 'biblia365' || section.id === 'ebook_biblia') && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-[#e4ccb5] dark:border-[#273448] shadow-md max-h-72 sm:max-h-80 w-full group relative">
              <img
                src={
                  (section.id === 'rhz365' || section.id === 'ebook_rhz' || section.id === 'nowyRHZ' || section.id === 'ebook_nowyrhz')
                    ? rhzMainImg
                    : (section.id === 'biblia365' || section.id === 'ebook_biblia')
                      ? bibliaMainImg
                      : wnrMainImg
                }
                alt={section.name}
                className="w-full h-full object-cover object-center transform group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                <span className="text-xs font-semibold text-white/90 font-heading-cinzel tracking-wider backdrop-blur-xs px-3 py-1 rounded-lg bg-black/40 border border-white/20">
                  {
                    (section.id === 'rhz365' || section.id === 'ebook_rhz')
                      ? 'Grafika Główna: Różaniec Historii Zbawienia (RHZ365)'
                      : (section.id === 'biblia365' || section.id === 'ebook_biblia')
                        ? 'Grafika Główna: Biblia365 i Apokryfy'
                        : 'Grafika Główna: Widoki na Raj (WnR365)'
                  }
                </span>
              </div>
            </div>
          )}

          {songStationId && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setIsSongVideoOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-800 hover:to-amber-700 text-white text-xs font-bold shadow-xs hover:shadow-md transition cursor-pointer"
                title="Generuj teledysk MP4: muzyka i wokal AI (Lyria) z tekstem dnia na tle ilustracji sekcji"
              >
                <Music className="w-3.5 h-3.5" />
                <span>Teledysk – piosenka dnia (MP4)</span>
              </button>
            </div>
          )}

          {songStationId && isSongVideoOpen && (
            <SongVideoExportModal
              isOpen={isSongVideoOpen}
              onClose={() => setIsSongVideoOpen(false)}
              stationId={songStationId}
              illustrationSrc={songIllustrationSrc}
              broadcastItem={getRadioBroadcastItem(
                songStationId,
                songStationId === 'rhz365' ? getRhzEntryForDay(currentDate.dayNumber).dayNumber : currentDate.dayNumber,
                selectedBibliaYear
              )}
            />
          )}
        </div>

        {/* Attached files notification banner if available (PDF, ePUB, DOCX) */}
        {matchingPdfs.length > 0 && (
          <div className="mt-6 p-4 rounded-2xl bg-[#fbf2e9] dark:bg-amber-950/20 border border-[#e4ccb5] dark:border-amber-900/40 space-y-2">
            <div className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
              Załączone pliki źródłowe ({matchingPdfs.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {matchingPdfs.map(f => {
                const ext = (f.originalName.split('.').pop() || 'pdf').toLowerCase();
                const format = (f.format || (ext === 'docx' || ext === 'doc' ? 'docx' : ext === 'epub' ? 'epub' : 'pdf')).toUpperCase();
                const isPdf = format === 'PDF';
                const badgeColor = format === 'EPUB'
                  ? 'bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                  : format === 'DOCX' || format === 'DOC'
                    ? 'bg-blue-600/20 text-blue-800 dark:text-blue-300 border-blue-500/30'
                    : 'bg-red-600/20 text-red-800 dark:text-red-300 border-red-500/30';

                return (
                  <div
                    key={f.id}
                    className="p-3 rounded-xl bg-white dark:bg-[#1a2333] border border-[#dacabb] dark:border-[#2d3a4f] flex items-center justify-between gap-2 shadow-xs"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${badgeColor}`}>
                        {format}
                      </span>
                      <div className="overflow-hidden">
                        <div className="text-xs font-bold text-[#2d2217] dark:text-[#f3e8d2] truncate">
                          {f.title || f.originalName}
                        </div>
                        <div className="text-[10px] text-[#7d6c5c] dark:text-[#94a3b8]">
                          {Math.round(f.size / 1024)} KB
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={f.url}
                        download={f.originalName}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-amber-600/15 hover:bg-amber-600/25 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1 transition-colors"
                        title="Pobierz plik"
                      >
                        <Download className="w-3 h-3" />
                        <span>Pobierz</span>
                      </a>
                      {isPdf && (
                        <button
                          onClick={() => onOpenPdf(f)}
                          className="px-2.5 py-1 rounded-lg bg-stone-200 dark:bg-[#283549] hover:bg-stone-300 dark:hover:bg-[#34445d] text-stone-800 dark:text-stone-200 text-xs font-medium transition-colors"
                        >
                          Podgląd
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* RHZ365 Special: Digital Rosary Visualizer with 6 User Variants & Dedicated Prayer Guide */}
      {section.id === 'rhz365' && (
        <div className="mb-8 space-y-8">
          <DigitalRosary
            mysteryTitle={entry.mystery}
            intention={entry.intention}
            rhzEntry={getRhzEntryForDay(currentDate.dayNumber)}
            theme={theme}
          />
          <RhzPrayerGuide
            rhzEntry={getRhzEntryForDay(currentDate.dayNumber)}
            fontSize={fontSize === 'compact' ? 'normal' : fontSize}
            theme={theme}
            currentLang={currentLang}
          />
        </div>
      )}

      {/* Biblia365 Special: 4-Year Reading Program & Scripture / Apocrypha Selector */}
      {section.id === 'biblia365' && (() => {
        const bibliaFourYears = getBibliaFourYearsForDay(currentDate.dayNumber);
        const currentYearEntry = bibliaFourYears[`year${selectedBibliaYear}`];

        return (
          <div className="space-y-6 mb-8">
            {/* 4-Year Selector Bar */}
            <div className="bg-[#f4ebe1] dark:bg-[#151d2a] p-2 rounded-2xl border border-[#e2d4c5] dark:border-[#222d3e]">
              <div className="text-xs font-bold uppercase tracking-wider text-[#735339] dark:text-amber-400 mb-2 px-2 flex items-center justify-between">
                <span>4-Letni Cykl Czytań Biblia365 (od 25 XII do 24 XII)</span>
                <span className="text-[11px] font-normal text-[#8c7664] dark:text-[#8b949e]">Wybierz rok lektury:</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {([1, 2, 3, 4] as const).map(yr => {
                  const item = bibliaFourYears[`year${yr}`];
                  const isSelected = selectedBibliaYear === yr;
                  return (
                    <button
                      key={yr}
                      onClick={() => setSelectedBibliaYear(yr)}
                      className={`p-3 rounded-xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-700 text-white shadow-md ring-2 ring-emerald-400/50'
                          : 'bg-white dark:bg-[#1a2332] hover:bg-[#eadecd] dark:hover:bg-[#212c3e] text-[#3d2f23] dark:text-[#e2e8f0] border border-[#dccdc0] dark:border-[#2b374a]'
                      }`}
                    >
                      <div className="font-bold text-xs flex items-center justify-between">
                        <span>Rok {yr}</span>
                        {isSelected && <span className="text-[10px] bg-emerald-900/60 text-emerald-200 px-1.5 py-0.2 rounded font-sans-ui">Aktywny</span>}
                      </div>
                      <div className={`text-[11px] font-medium truncate mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-[#7d6b5b] dark:text-[#94a3b8]'}`}>
                        {item.bookTitle} {item.chapter}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Active Year Passage Card */}
            <div className="bg-[#f0fdf4] dark:bg-[#071f16] rounded-2xl p-5 border border-[#bbf7d0] dark:border-[#0f4d36] transition-colors space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>ROK {selectedBibliaYear} — {currentYearEntry.category}: {currentYearEntry.passage}</span>
              </div>
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100 font-serif-book">
                {currentYearEntry.title}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsBibliaVideoOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white text-xs font-bold shadow-xs hover:shadow-md transition cursor-pointer"
                  title="Generuj wideo MP4 z tekstem rozdziału czytanym przez lektora (sam tekst na czarnym tle)"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Wideo MP4 (YouTube)</span>
                </button>
              </div>
            </div>

            {isBibliaVideoOpen && (
              <VideoYouTubeExportModal
                isOpen={isBibliaVideoOpen}
                onClose={() => setIsBibliaVideoOpen(false)}
                broadcastItem={getRadioBroadcastItem('biblia365', currentDate.dayNumber, selectedBibliaYear)}
                currentDayNumber={currentDate.dayNumber}
                totalDays={365}
                bibliaYear={selectedBibliaYear}
              />
            )}
          </div>
        );
      })()}

      {/* Main Reading Card (for non-RHZ sections, or additional notes) */}
      {section.id !== 'rhz365' && (
        <article className="bg-white dark:bg-[#111722] rounded-3xl p-5 sm:p-8 md:p-10 border border-[#e8ded3] dark:border-[#1f293d] shadow-xs dark:shadow-xl dark:shadow-black/40 space-y-6 transition-colors duration-300">
          {/* Main Content: Wyjustowany obustronnie, interlinia 1.15, bez zbędnych Enterów */}
          <div
            className={`app-reading-content select-text ${fontFamily === 'sans' ? 'font-sans-ui' : 'font-serif-book'} text-[#2e241c] dark:text-[#e2e8f0] ${
              fontSize === 'compact' ? 'text-[12pt]' :
              fontSize === 'normal' ? 'text-[14pt]' :
              fontSize === 'large' ? 'text-[16pt]' : 'text-[18pt]'
            }`}
            style={{
              fontFamily: fontFamily === 'sans' ? '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif' : '"Times New Roman", Times, Georgia, serif',
              fontSize: fontSize === 'compact' ? '12pt' : fontSize === 'normal' ? '14pt' : fontSize === 'large' ? '16pt' : '18pt',
              lineHeight: '1.15',
              textAlign: 'justify',
              textJustify: 'inter-word'
            }}
            dangerouslySetInnerHTML={{ __html: formattedContentHtml }}
          />

          {/* Quote if present */}
          {entry.quote && (
            <div className="p-5 sm:p-6 rounded-2xl bg-[#faf5ee] dark:bg-[#18202d] border-l-4 border-[#8c572b] dark:border-amber-500 my-6 space-y-2 transition-colors">
              <Quote className="w-6 h-6 text-[#8c572b] dark:text-amber-400" />
              <p
                className={`${fontFamily === 'sans' ? 'font-sans-ui' : 'font-serif-book'} italic leading-[1.15] text-[#473729] dark:text-amber-100`}
                style={{
                  fontFamily: fontFamily === 'sans' ? '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif' : '"Times New Roman", Times, Georgia, serif',
                  fontSize: fontSize === 'compact' ? '12pt' : fontSize === 'normal' ? '14pt' : fontSize === 'large' ? '16pt' : '18pt',
                  lineHeight: '1.15',
                  textAlign: 'justify',
                  textJustify: 'inter-word'
                }}
              >
                {entry.quote}
              </p>
            </div>
          )}

          {/* Prayer if present */}
          {entry.prayer && (
            <div className="p-5 sm:p-6 rounded-2xl bg-[#fdf9f4] dark:bg-[#161f2c] border border-[#e8ded4] dark:border-[#243042] space-y-2 transition-colors">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8c572b] dark:text-amber-400 font-sans-ui">
                <Heart className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>Modlitwa Końcowa</span>
              </div>
              <div
                className={`app-reading-content select-text ${fontFamily === 'sans' ? 'font-sans-ui' : 'font-serif-book'} italic text-[#3f3125] dark:text-[#cbd5e1] ${
                  fontSize === 'compact' ? 'text-[12pt]' :
                  fontSize === 'normal' ? 'text-[14pt]' :
                  fontSize === 'large' ? 'text-[16pt]' : 'text-[18pt]'
                }`}
                style={{
                  fontFamily: fontFamily === 'sans' ? '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif' : '"Times New Roman", Times, Georgia, serif',
                  fontSize: fontSize === 'compact' ? '12pt' : fontSize === 'normal' ? '14pt' : fontSize === 'large' ? '16pt' : '18pt',
                  lineHeight: '1.15',
                  textAlign: 'justify',
                  textJustify: 'inter-word'
                }}
                dangerouslySetInnerHTML={{ __html: formattedPrayerHtml }}
              />
            </div>
          )}
        </article>
      )}

        {/* Day Specific QR Badges (Materiały Dodatkowe do wpisu) */}
        {(() => {
          const badges = entry?.qrBadges && entry.qrBadges.length > 0
            ? entry.qrBadges
            : ((section.id === 'wnr365' || section.id === 'ebook_wnr') ? getWnrEntryForDay(currentDate.dayNumber)?.qrBadges : undefined);
          if (!badges || badges.length === 0) return null;
          return (
            <div className="mt-8 p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-[#faf6f0] to-[#f5eee4] dark:from-[#18202d] dark:to-[#121822] border-2 border-amber-600/30 dark:border-amber-700/40 shadow-lg space-y-4">
              <div className="flex items-center justify-between border-b border-amber-600/20 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 font-sans-ui">
                  <QrCode className="w-4 h-4 text-amber-600" />
                  <span>Materiały Dodatkowe i Kody QR do wpisu ({badges.length})</span>
                </div>
                <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400">Dzień {currentDate.dayNumber} z 365</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {badges.map((badge, bIdx) => (
                  <div key={bIdx} className="p-4 rounded-2xl bg-white dark:bg-[#151c27] border border-[#e2d4c5] dark:border-[#222e42] flex flex-col items-center text-center shadow-xs space-y-3">
                    <a href={badge.url} target="_blank" rel="noopener noreferrer" className="block w-full max-w-[200px] group cursor-pointer" title={`Otwórz ${badge.title}`}>
                      <img src={badge.image} alt={badge.title} className="w-full h-auto max-h-56 object-contain rounded-xl border border-amber-500/20 p-1 bg-white shadow-xs group-hover:scale-102 transition-transform" />
                    </a>
                    <div className="font-heading-cinzel font-bold text-sm text-[#2b2117] dark:text-[#f3e8d2]">{badge.title}</div>
                    <div className="text-xs font-mono text-amber-700 dark:text-amber-400 break-all">{badge.shortUrl || badge.url}</div>
                    <div className="flex items-center gap-2 pt-1">
                      <a href={badge.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs">
                        <span>Otwórz</span> <ExternalLink className="w-3 h-3" />
                      </a>
                      <a href={badge.image} download={`qr_${badge.id}.png`} className="px-3 py-1.5 rounded-xl bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-medium flex items-center gap-1 transition-colors">
                        <Download className="w-3 h-3" /> <span>Pobierz PNG</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

{/* Baner zachęcający do zakupu serii książek na Amazon.pl */}
      {(section.id === 'wnr365' || section.id === 'ebook_wnr' || section.id === 'rhz365' || section.id === 'ebook_rhz') && (
        <div className="mt-8 p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#1a130c] via-[#24170c] to-[#120d09] border-2 border-amber-500/40 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href={AMAZON_SERIES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 w-24 sm:w-28 group"
              title="Kup serię książek Widoki na Raj na Amazon.pl"
            >
              <img
                src={okladkiKompletImg}
                alt="Seria książek Widoki na Raj na Amazon.pl"
                className="w-full h-auto object-contain drop-shadow-md rounded-lg group-hover:scale-105 transition-transform"
              />
            </a>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold uppercase tracking-wider border border-amber-500/30">
                  <ShoppingBag className="w-3 h-3 text-amber-300" />
                  <span>Wydanie papierowe & e-book • Amazon.pl</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-stone-200 text-[10px] font-semibold">
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>Tom 2, 3 i 4 w przygotowaniu</span>
                </span>
              </div>
              <h4 className="font-heading-cinzel font-bold text-base sm:text-lg text-white">
                Podoba Ci się ta lektura? Zamów książkę w druku!
              </h4>
              <p className="text-xs text-stone-300 font-sans-ui line-clamp-2">
                Oficjalna seria 7 publikacji „Widoki na Raj” na Amazon.pl (wersja skrócona, Tom 1 Zima, Tom 5 RHZ i Tom 6 Nowy RHZ już dostępne; Tom 2 Wiosna, Tom 3 Lato i Tom 4 Jesień w trakcie przygotowywania).
              </p>
            </div>
          </div>

          <a
            href={AMAZON_SERIES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            <ShoppingBag className="w-4 h-4 text-stone-950" />
            <span>Kup na Amazon.pl</span>
            <ExternalLink className="w-3.5 h-3.5 text-stone-950" />
          </a>
        </div>
      )}

            {/* Official QR Code Badge Box */}
      <div className="mt-8">

        {/* Official QR Code Badge Box for sharing and printing */}
        {(() => {
          const qrItem = getQrCodeForSection(section.id, section.name);
          return (
            <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-[#faf7f2] dark:bg-[#151c27] border border-[#e5d9ca] dark:border-[#212c3e] flex flex-col sm:flex-row items-center gap-6 shadow-xs">
              <a
                href={qrItem.shortUrl || qrItem.fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-28 h-28 sm:w-32 sm:h-32 p-2 bg-white rounded-2xl border border-[#dfd2c2] dark:border-[#2b384e] shadow-md hover:scale-105 transition-transform shrink-0 flex items-center justify-center cursor-pointer"
                title="Kliknij, aby przetestować przekierowanie QR"
              >
                <QrImageDisplay text={qrItem.shortUrl || qrItem.fullUrl} title={qrItem.title} />
              </a>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-600/15 text-amber-900 dark:text-amber-300 border border-amber-500/30 uppercase tracking-wider flex items-center gap-1">
                    <QrCode className="w-3 h-3" />
                    <span>Oficjalny Kod QR</span>
                  </span>
                  <span className="text-xs font-mono text-[#7d6c5d] dark:text-[#94a3b8]">
                    {qrItem.shortUrl || qrItem.fullUrl}
                  </span>
                </div>
                <h4 className="font-bold text-base text-[#2d2217] dark:text-[#f3e8d2] font-heading-cinzel">
                  {qrItem.title}
                </h4>
                <p className="text-xs text-[#6e5d4e] dark:text-[#a0aec0] font-serif-book">
                  {qrItem.displayLabel || `Zeskanuj smartfonem lub kliknij kod QR, aby przejść bezpośrednio do tej sekcji.`}
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    onClick={async () => {
                      await generateAndDownloadQrBadgePng(qrItem);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    title="Pobierz plik graficzny PNG wysokiej rozdzielczości (300 DPI) do druku"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Pobierz Kod QR (PNG 300 DPI)</span>
                  </button>
                  <a
                    href={qrItem.shortUrl || qrItem.fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#e8ded1] dark:bg-[#1e2738] hover:bg-[#dcd0c2] dark:hover:bg-[#28354c] text-[#3d2f23] dark:text-[#f1f5f9] text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    <span>Otwórz link</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Bottom Nav between days */}
      <div className="mt-8 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
        <button
          onClick={() => {
            const prev = getCycleDateByDayNumber(currentDate.dayNumber - 1);
            onSelectDate(prev);
          }}
          disabled={currentDate.dayNumber <= 1}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-2xl bg-white dark:bg-[#151c28] hover:bg-[#f5ecdf] dark:hover:bg-[#1f293a] border border-[#dccdc0] dark:border-[#28354a] text-[#3d2f23] dark:text-[#e2e8f0] text-xs sm:text-sm font-semibold disabled:opacity-40 transition-all cursor-pointer min-h-[44px]"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Poprzedni dzień</span>
        </button>

        <button
          onClick={onOpenCalendar}
          className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-2xl bg-[#f0e4d4] dark:bg-[#1e2738] hover:bg-[#e4d6c4] dark:hover:bg-[#273349] border border-[#d6c5b2] dark:border-[#2d3a50] text-[#423223] dark:text-[#f1f5f9] text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[44px]"
        >
          <Calendar className="w-4 h-4 text-[#8a572c] dark:text-amber-400 shrink-0" />
          <span>Wybierz inny dzień</span>
        </button>

        <button
          onClick={() => {
            const next = getCycleDateByDayNumber(currentDate.dayNumber + 1);
            onSelectDate(next);
          }}
          disabled={currentDate.dayNumber >= 366}
          className="order-2 sm:order-3 flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-2xl bg-white dark:bg-[#151c28] hover:bg-[#f5ecdf] dark:hover:bg-[#1f293a] border border-[#dccdc0] dark:border-[#28354a] text-[#3d2f23] dark:text-[#e2e8f0] text-xs sm:text-sm font-semibold disabled:opacity-40 transition-all cursor-pointer min-h-[44px]"
        >
          <span>Następny dzień</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
};
