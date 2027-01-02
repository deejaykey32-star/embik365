import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Feather,
  Cross,
  BookOpen,
  BookMarked,
  Compass,
  Library,
  HeartHandshake,
  Image as ImageIcon,
  MapPin,
  Map as MapIcon,
  Gamepad2,
  Sparkles,
  Radio,
  Video,
  EyeOff,
  Smartphone,
  Settings,
  Headphones,
  Globe,
  Navigation,
  ShoppingBag,
  Church,
  Layers,
  Sun,
  Landmark,
  Tv,
  Flame,
  ChevronDown,
  Home,
  X,
  ExternalLink,
  LayoutGrid,
  GraduationCap
} from 'lucide-react';
import { SectionId, AdminUser, SectionMeta } from '../types';
import { SECTIONS } from '../data/defaultSections';
import { getTranslatedSectionMeta } from '../utils/translationService';

interface Props {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  pdfCounts?: Record<string, number>;
  currentLang?: string;
  adminUser?: AdminUser | null;
  hiddenSectionIds?: string[];
}

const ICONS: Record<string, React.ElementType> = {
  Feather,
  Cross,
  BookOpen,
  Book: BookMarked,
  Compass,
  Library,
  HeartHandshake,
  Image: ImageIcon,
  MapPin,
  Map: MapIcon,
  Gamepad2,
  Sparkles,
  Radio,
  Video,
  Smartphone,
  Settings,
  Headphones,
  Globe,
  Navigation,
  ShoppingBag,
  Church,
  Layers,
  Sun,
  Landmark,
  Tv,
  Flame,
  GraduationCap
};

interface NavGroupDef {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  sectionIds: SectionId[];
}

const NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'word',
    label: 'Słowo & Czytania',
    shortLabel: 'Słowo',
    icon: BookOpen,
    sectionIds: ['wnr365', 'biblia365', 'biblia365plan', 'langusta_plan', 'szlaki_biblijne', 'polecane_slowo', 'ksiazki_amazon']
  },
  {
    id: 'prayer',
    label: 'Modlitwa & Liturgia',
    shortLabel: 'Modlitwa',
    icon: Church,
    sectionIds: ['liturgia', 'msza', 'spowiedz', 'pompejanka', 'rhz365', 'nowyRHZ']
  },
  {
    id: 'pilgrimage',
    label: 'Pielgrzymka & Świat',
    shortLabel: 'Pielgrzymka',
    icon: Compass,
    sectionIds: ['peligrim365', 'widoki_peligrim', 'swiatynia', 'pieklo_niebo', 'histada', 'portal_embik365']
  },
  {
    id: 'ebooks',
    label: 'E-booki',
    shortLabel: 'E-booki',
    icon: BookMarked,
    sectionIds: ['ebook_wnr', 'ebook_rhz', 'ebook_nowyrhz', 'ebook_biblia', 'bio365']
  },
  {
    id: 'media',
    label: 'Media & Aplikacja',
    shortLabel: 'Media',
    icon: Radio,
    sectionIds: ['radio', 'alexplayer', 'grafika', 'wideo', 'ustawienia']
  }
];

export const SectionNav: React.FC<Props> = ({
  activeSection,
  onSelectSection,
  pdfCounts = {},
  currentLang = 'pl',
  adminUser,
  hiddenSectionIds = []
}) => {
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  const visibleSections = useMemo(
    () =>
      SECTIONS.filter((sec) => {
        if (sec.id === 'info365' || sec.id === 'ustawienia') return true;
        if (adminUser) return true;
        return !hiddenSectionIds.includes(sec.id);
      }),
    [adminUser, hiddenSectionIds]
  );

  const visibleById = useMemo(() => {
    const map: Record<string, SectionMeta> = {};
    visibleSections.forEach((sec) => {
      map[sec.id] = sec;
    });
    return map;
  }, [visibleSections]);

  const groupedSections = useMemo(() => {
    const assigned = new Set<SectionId>(['info365']);
    const groups = NAV_GROUPS.map((group) => {
      const items = group.sectionIds
        .map((id) => visibleById[id])
        .filter((s): s is SectionMeta => Boolean(s));
      items.forEach((s) => assigned.add(s.id));
      return { ...group, items };
    }).filter((g) => g.items.length > 0);

    const remaining = visibleSections.filter((s) => !assigned.has(s.id));
    if (remaining.length > 0) {
      groups.push({
        id: 'other',
        label: 'Pozostałe',
        shortLabel: 'Inne',
        icon: Sparkles,
        sectionIds: remaining.map((r) => r.id),
        items: remaining
      });
    }
    return groups;
  }, [visibleSections, visibleById]);

  // Close open dropdown on outside click or Escape
  useEffect(() => {
    if (!openGroupId) return;
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroupId(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenGroupId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openGroupId]);

  const badgeFor = (sec: SectionMeta) => {
    if (sec.type === 'flipbook') return 'Kartki';
    if (sec.type !== 'info') return null;
    return sec.id === 'portal_embik365'
      ? 'Portal'
      : sec.id === 'peligrim365'
      ? 'Pielgrzymka'
      : sec.id === 'widoki_peligrim'
      ? '365 dni'
      : sec.id === 'pompejanka'
      ? '54 dni'
      : sec.id === 'langusta_plan'
      ? '4 tory'
      : sec.id === 'szlaki_biblijne'
      ? 'Atlasy'
      : sec.id === 'polecane_slowo'
      ? 'Polecane'
      : sec.id === 'msza'
      ? 'Mszał'
      : sec.id === 'liturgia'
      ? 'Live'
      : sec.id === 'spowiedz'
      ? 'Sakrament'
      : sec.id === 'pieklo_niebo'
      ? 'Origami'
      : sec.id === 'swiatynia'
      ? '3D'
      : sec.id === 'histada'
      ? 'Gra'
      : sec.id === 'mapa'
      ? 'Mapa'
      : sec.id === 'grafika'
      ? 'Media'
      : sec.id === 'ustawienia'
      ? 'PWA'
      : 'Start';
  };

  const handleSelect = (id: SectionId) => {
    onSelectSection(id);
    setOpenGroupId(null);
  };

  const openGroup = useMemo(
    () => groupedSections.find((g) => g.id === openGroupId) || null,
    [groupedSections, openGroupId]
  );

  const renderSectionItem = (sec: SectionMeta) => {
    const IconComponent = ICONS[sec.icon] || BookOpen;
    const isActive = activeSection === sec.id;
    const hasPdf = (pdfCounts[sec.id] || 0) > 0;
    const meta = getTranslatedSectionMeta(sec, currentLang);
    const isHiddenForVisitors = hiddenSectionIds.includes(sec.id);
    const badge = badgeFor(sec);

    return (
      <button
        key={sec.id}
        id={`nav-section-${sec.id}`}
        type="button"
        onClick={() => handleSelect(sec.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`group relative w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer border ${
          isActive
            ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
            : isHiddenForVisitors
            ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-900/60'
            : 'bg-transparent hover:bg-[var(--c-accent-soft)]/60 text-[var(--c-text)] border-transparent hover:border-[var(--c-border)]'
        }`}
      >
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
            isActive
              ? 'bg-white/15 dark:bg-black/15 text-amber-300 dark:text-[#1a1206]'
              : 'bg-[var(--c-accent-soft)] text-[var(--c-accent)]'
          }`}
        >
          <IconComponent className="w-4 h-4" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[13px] font-bold leading-snug">{meta.name}</span>
            {badge && (
              <span
                className={`text-[10px] px-1.5 py-px rounded-md font-bold ${
                  isActive
                    ? 'bg-white/15 dark:bg-black/15'
                    : 'bg-[var(--c-accent-soft)] text-[var(--c-accent)]'
                }`}
              >
                {badge}
              </span>
            )}
            {isHiddenForVisitors && (
              <span
                className="text-[10px] px-1.5 py-px rounded-md bg-rose-600 text-white font-bold inline-flex items-center gap-0.5"
                title="Sekcja ukryta dla odwiedzających"
              >
                <EyeOff className="w-2.5 h-2.5" />
                <span>Ukryta</span>
              </span>
            )}
          </span>
          <span
            className={`block text-[11px] leading-snug line-clamp-1 mt-0.5 ${
              isActive ? 'text-white/80 dark:text-[#1a1206]/80' : 'text-[var(--c-text-muted)]'
            }`}
          >
            {meta.shortTitle}
          </span>
        </span>

        {hasPdf && (
          <span
            className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-1.5"
            title="Zawiera plik PDF"
          />
        )}
      </button>
    );
  };

  return (
    <nav
      ref={navRef}
      aria-label="Kategorie sekcji aplikacji"
      className="relative z-30 bg-[var(--c-surface)] border-b border-[var(--c-border)] transition-colors duration-300"
    >
      <div className="w-full max-w-[min(80rem,100vw)] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 py-2 overflow-x-auto no-scrollbar sm:overflow-visible">
          {/* Przycisk Start (Strona główna) */}
          <button
            type="button"
            id="nav-section-info365"
            onClick={() => handleSelect('info365')}
            aria-current={activeSection === 'info365' ? 'page' : undefined}
            className={`flex items-center gap-1.5 px-3 min-h-10 rounded-xl text-xs sm:text-[13px] font-bold transition-colors shrink-0 cursor-pointer border ${
              activeSection === 'info365'
                ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
                : 'bg-[var(--c-card)] hover:border-[var(--c-accent)] text-[var(--c-text)] border-[var(--c-border)]'
            }`}
            title="Strona główna i przewodnik Droga365"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Start</span>
          </button>

          {/* Przyciski dla każdej kategorii sekcji (widoczne na wszystkich rozdzielczościach) */}
          {groupedSections.map((group, groupIndex) => {
            const GroupIcon = group.icon;
            const isGroupOpen = openGroupId === group.id;
            const containsActive = group.items.some((i) => i.id === activeSection);
            const alignRight = groupIndex >= groupedSections.length - 2;

            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenGroupId(isGroupOpen ? null : group.id)}
                  aria-expanded={isGroupOpen}
                  aria-haspopup="menu"
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 min-h-10 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                    containsActive
                      ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
                      : isGroupOpen
                      ? 'bg-[var(--c-accent-soft)] text-[var(--c-accent)] border-[var(--c-accent)]/50'
                      : 'bg-[var(--c-card)] hover:border-[var(--c-accent)] text-[var(--c-text-soft)] border-[var(--c-border)]'
                  }`}
                >
                  <GroupIcon className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">{group.shortLabel}</span>
                  <span className="hidden sm:inline">{group.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                      containsActive
                        ? 'bg-white/15 dark:bg-black/15'
                        : 'bg-[var(--c-accent-soft)] text-[var(--c-accent)]'
                    }`}
                  >
                    {group.items.length}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                      isGroupOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Rozwijany panel kategorii na desktop/tablet (sm+) */}
                {isGroupOpen && (
                  <div
                    role="menu"
                    className={`hidden sm:block absolute ${alignRight ? 'right-0' : 'left-0'} top-full mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[var(--c-card)] border border-[var(--c-border)] shadow-2xl p-2 space-y-1 z-50 animate-fade-in`}
                  >
                    <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--c-text-muted)] border-b border-[var(--c-border)] mb-1 flex items-center justify-between">
                      <span>{group.label}</span>
                      <span>{group.items.length}</span>
                    </div>
                    {group.items.map((sec) => renderSectionItem(sec))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Przycisk z odsyłaczem do innych aplikacji (portfolio-dkuta.pages.dev) */}
          <a
            href="https://portfolio-dkuta.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            id="nav-external-portfolio"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 min-h-10 rounded-xl text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border border-[var(--c-accent)]/50 bg-[var(--c-accent-soft)] hover:bg-[var(--c-accent)] text-[var(--c-accent)] hover:text-[var(--c-accent-contrast)]"
            title="Otwórz portfolio innych moich aplikacji (portfolio-dkuta.pages.dev)"
          >
            <LayoutGrid className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Portfolio</span>
            <span className="hidden sm:inline">Inne aplikacje</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" />
          </a>
        </div>
      </div>

      {/* Pełnoszerokościowy panel wybranej kategorii na wąskich telefonach (< sm) */}
      {openGroup && (
        <div
          role="menu"
          className="sm:hidden absolute left-0 right-0 top-full bg-[var(--c-card)] border-b border-[var(--c-border)] shadow-2xl p-3 space-y-1.5 z-50 max-h-[70vh] overflow-y-auto animate-fade-in"
        >
          <div className="px-2 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--c-text-muted)] border-b border-[var(--c-border)] mb-1 flex items-center justify-between">
            <span>{openGroup.label}</span>
            <button
              type="button"
              onClick={() => setOpenGroupId(null)}
              className="p-1 rounded-lg hover:bg-[var(--c-accent-soft)] text-[var(--c-text)] cursor-pointer"
              aria-label="Zamknij menu kategorii"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {openGroup.items.map((sec) => renderSectionItem(sec))}
        </div>
      )}
    </nav>
  );
};
