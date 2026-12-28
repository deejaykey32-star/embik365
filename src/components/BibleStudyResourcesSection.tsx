import React, { useState } from 'react';
import {
  Map as MapIcon,
  MapPin,
  Route,
  Landmark,
  BookOpen,
  ExternalLink,
  Maximize2,
  Minimize2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Compass
} from 'lucide-react';

interface BibleStudyResourcesSectionProps {
  theme?: 'light' | 'dark';
  contextLabel?: string;
}

type ResourceId =
  | 'ziemia_obiecana'
  | 'mojzesz_i_jozue'
  | 'sladami_jezusa'
  | 'swiatynia'
  | 'lekcjonarz';

interface StudyResourceItem {
  id: ResourceId;
  title: string;
  shortTitle: string;
  badge: string;
  description: string;
  url: string;
  icon: React.ElementType;
}

const STUDY_RESOURCES: StudyResourceItem[] = [
  {
    id: 'ziemia_obiecana',
    title: 'Mapa: Ziemia Obiecana — Działy pokoleń Izraela',
    shortTitle: 'Mapa: Ziemia Obiecana',
    badge: 'Interaktywna mapa offline',
    description:
      'Interaktywna mapa działów 12 pokoleń Izraela, rodów i miast biblijnych z wyszukiwarką, filtrami, zbliżaniem oraz odsyłaczami do Księgi Jozuego i Księgi Liczb.',
    url: '/materialy/ziemia-obiecana.html',
    icon: MapIcon
  },
  {
    id: 'mojzesz_i_jozue',
    title: 'Mojżesz i Jozue · Z Egiptu do Ziemi Obiecanej',
    shortTitle: 'Mapa: Mojżesz i Jozue',
    badge: 'Interaktywna mapa offline',
    description:
      'Biblijna droga z Egiptu przez pustynię do Kanaanu. Interaktywna mapa wędrówki, wypraw Jozuego i dziedzictwa pokoleń.',
    url: '/materialy/mojzesz-i-jozue.html',
    icon: Route
  },
  {
    id: 'sladami_jezusa',
    title: 'Śladami Jezusa · Interaktywny atlas Ewangelii',
    shortTitle: 'Atlas: Śladami Jezusa',
    badge: 'Interaktywny atlas offline',
    description:
      'Interaktywny atlas czterech Ewangelii od zwiastowania w Nazarecie do wniebowstąpienia. 111 wydarzeń, mapa i quiz.',
    url: '/materialy/sladami-jezusa.html',
    icon: MapPin
  },
  {
    id: 'swiatynia',
    title: 'Świątynia Salomona i Nowe Jeruzalem (2D/3D)',
    shortTitle: 'Świątynia 2D/3D',
    badge: 'Makiety biblijne',
    description:
      'Interaktywne makiety 2D i 3D Świątyni Salomona oraz Nowego Jeruzalem — wymiary biblijne, rzuty i przekroje architektoniczne (temple365.pages.dev).',
    url: 'https://temple365.pages.dev',
    icon: Landmark
  },
  {
    id: 'lekcjonarz',
    title: 'Mszał Rzymski i Lekcjonarz',
    shortTitle: 'Mszał & Lekcjonarz',
    badge: 'Czytania dnia',
    description:
      'Dzisiejsze czytania mszalne, kalendarz liturgiczny i pełne obrzędy Mszy Świętej (msza.pages.dev).',
    url: 'https://msza.pages.dev',
    icon: BookOpen
  }
];

export const BibleStudyResourcesSection: React.FC<BibleStudyResourcesSectionProps> = ({
  theme = 'light',
  contextLabel = 'Lektura Pisma Świętego'
}) => {
  const [activeId, setActiveId] = useState<ResourceId>('ziemia_obiecana');
  const [isExpanded, setIsExpanded] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const activeResource = STUDY_RESOURCES.find((r) => r.id === activeId) || STUDY_RESOURCES[0];
  const isDark = theme === 'dark';

  const handleSelectResource = (id: ResourceId) => {
    setActiveId(id);
    setIsExpanded(true);
    setIframeKey((k) => k + 1);
  };

  return (
    <section
      aria-label="Materiały pomocnicze do lektury Pisma Świętego"
      className={`mt-8 ${
        isFullscreen
          ? 'fixed inset-0 z-50 mt-0 flex flex-col bg-[#0f172a]'
          : 'rounded-3xl border border-amber-500/30 bg-[var(--c-surface)] shadow-xl overflow-hidden'
      }`}
    >
      {/* Nagłówek sekcji Materiały pomocnicze */}
      <div
        className={`px-4 sm:px-6 py-4 border-b transition-colors ${
          isDark
            ? 'bg-gradient-to-r from-[#153e3c] via-[#173038] to-[#23201b] border-amber-500/25 text-white'
            : 'bg-gradient-to-r from-[#eef6f4] via-[#fbfaf4] to-[#fdf4e3] border-amber-300/60 text-[#1e3936]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 border ${
                  isDark
                    ? 'bg-amber-400/20 text-amber-200 border-amber-400/35'
                    : 'bg-[#153e3c]/10 text-[#153e3c] border-[#153e3c]/25'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Materiały pomocnicze • {contextLabel}</span>
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  isDark ? 'bg-white/10 text-emerald-200' : 'bg-amber-100 text-amber-900'
                }`}
              >
                {activeResource.badge}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold font-heading-cinzel tracking-tight">
              Materiały pomocnicze: {activeResource.title}
            </h2>
            <p
              className={`text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed ${
                isDark ? 'text-slate-200/85' : 'text-[#485a56]'
              }`}
            >
              {activeResource.description}
            </p>
          </div>

          {/* Przyciski akcji */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={activeResource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-[#153e3c] hover:bg-[#1c524f] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
              title={`Otwórz „${activeResource.shortTitle}” w nowej karcie`}
            >
              <span>Otwórz w nowej karcie</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setIframeKey((k) => k + 1)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                  : 'bg-white hover:bg-amber-50 border-amber-300/70 text-[#1e3936]'
              }`}
              title="Odśwież materiał"
              aria-label="Odśwież materiał"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen((f) => !f)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                  : 'bg-white hover:bg-amber-50 border-amber-300/70 text-[#1e3936]'
              }`}
              title={isFullscreen ? 'Zamknij pełny ekran' : 'Pełny ekran'}
              aria-label={isFullscreen ? 'Zamknij pełny ekran' : 'Pełny ekran'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {!isFullscreen && (
              <button
                type="button"
                onClick={() => setIsExpanded((e) => !e)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                    : 'bg-white hover:bg-amber-50 border-amber-300/70 text-[#1e3936]'
                }`}
              >
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                <span>{isExpanded ? 'Zwiń' : 'Rozwiń'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Zakładki dostępnych materiałów pomocniczych */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-amber-500/20">
          {STUDY_RESOURCES.map((item) => {
            const Icon = item.icon;
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectResource(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                  selected
                    ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-sm'
                    : isDark
                    ? 'bg-white/10 hover:bg-white/20 text-slate-100 border-white/15'
                    : 'bg-white/90 hover:bg-amber-50 text-[#1e3936] border-amber-300/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interaktywny podgląd wybranego materiału pomocniczego */}
      {(isExpanded || isFullscreen) && (
        <div
          className={`relative w-full bg-[#fbfaf4] ${
            isFullscreen ? 'flex-1 min-h-0' : 'h-[76vh] min-h-[580px]'
          }`}
        >
          <iframe
            key={`${activeResource.id}-${iframeKey}`}
            src={activeResource.url}
            title={activeResource.title}
            className="w-full h-full border-0"
            allow="fullscreen; clipboard-write"
          />
        </div>
      )}
    </section>
  );
};
