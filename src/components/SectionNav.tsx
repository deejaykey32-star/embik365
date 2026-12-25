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
  Map,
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
  ChevronDown,
  LayoutGrid,
  Search,
  X,
  Home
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
  Map,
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
  Tv
};

interface NavGroupDef {
  id: string;
  label: string;
  icon: React.ElementType;
  sectionIds: SectionId[];
}

const NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'word',
    label: 'Słowo & Czytania',
    icon: BookOpen,
    sectionIds: ['wnr365', 'biblia365', 'biblia365plan', 'ksiazki_amazon']
  },
  {
    id: 'prayer',
    label: 'Modlitwa & Liturgia',
    icon: Church,
    sectionIds: ['liturgia', 'msza', 'spowiedz', 'rhz365', 'nowyRHZ', 'rozaniec_tradycyjny']
  },
  {
    id: 'pilgrimage',
    label: 'Pielgrzymka & Świat',
    icon: Compass,
    sectionIds: ['peligrim365', 'widoki_peligrim', 'swiatynia', 'pieklo_niebo', 'histada', 'portal_embik365']
  },
  {
    id: 'ebooks',
    label: 'E-booki',
    icon: BookMarked,
    sectionIds: ['ebook_wnr', 'ebook_rhz', 'ebook_nowyrhz', 'ebook_biblia', 'bio365']
  },
  {
    id: 'media',
    label: 'Media & Aplikacja',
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
  const [isAllMenuOpen, setIsAllMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
    const map = new Map<SectionId, SectionMeta>();
    visibleSections.forEach((sec) => map.set(sec.id, sec));
    return map;
  }, [visibleSections]);

  const groupedSections = useMemo(() => {
    const assigned = new Set<SectionId>(['info365']);
    const groups = NAV_GROUPS.map((group) => {
      const items = group.sectionIds
        .map((id) => visibleById.get(id))
        .filter((s): s is SectionMeta => Boolean(s));
      items.forEach((s) => assigned.add(s.id));
      return { ...group, items };
    }).filter((g) => g.items.length > 0);

    const remaining = visibleSections.filter((s) => !assigned.has(s.id));
    if (remaining.length > 0) {
      groups.push({
        id: 'other',
        label: 'Pozostałe',
        icon: Sparkles,
        sectionIds: remaining.map((r) => r.id),
        items: remaining
      });
    }
    return groups;
  }, [visibleSections, visibleById]);

  const activeMeta = useMemo(() => {
    const found = visibleById.get(activeSection) || SECTIONS.find((s) => s.id === activeSection) || SECTIONS[0];
    return {
      section: found,
      translated: getTranslatedSectionMeta(found, currentLang)
    };
  }, [activeSection, visibleById, currentLang]);

  // Close menus on outside click or Escape
  useEffect(() => {
    if (!openGroupId && !isAllMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroupId(null);
        setIsAllMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenGroupId(null);
        setIsAllMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openGroupId, isAllMenuOpen]);

  // Focus search input when All Sections mega-menu opens
  useEffect(() => {
    if (isAllMenuOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [isAllMenuOpen]);

  const badgeFor = (sec: SectionMeta) => {
    if (sec.type === 'flipbook') return 'Kartki';
    if (sec.type !== 'info') return null;
    return sec.id === 'portal_embik365'
      ? 'Portal'
      : sec.id === 'peligrim365'
        ? 'Pielgrzymka'
        : sec.id === 'widoki_peligrim'
          ? '365 dni'
          : sec.id === 'rozaniec_tradycyjny'
            ? 'Różaniec'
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
    setIsAllMenuOpen(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return groupedSections;
    return groupedSections
      .map((g) => ({
        ...g,
        items: g.items.filter((sec) => {
          const meta = getTranslatedSectionMeta(sec, currentLang);
          return (
            meta.name.toLowerCase().includes(normalizedQuery) ||
            meta.shortTitle.toLowerCase().includes(normalizedQuery) ||
            sec.subtitle.toLowerCase().includes(normalizedQuery) ||
            sec.id.toLowerCase().includes(normalizedQuery)
          );
        })
      }))
      .filter((g) => g.items.length > 0);
  }, [groupedSections, normalizedQuery, currentLang]);

  const ActiveIcon = ICONS[activeMeta.section.icon] || BookOpen;

  const renderSectionItem = (sec: SectionMeta, compact = false) => {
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
        className={`group relative w-full flex items-start gap-2.5 rounded-xl text-left transition-colors cursor-pointer border ${compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
          } ${isActive
            ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
            : isHiddenForVisitors
              ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-900/60'
              : 'bg-transparent hover:bg-[var(--c-accent-soft)]/60 text-[var(--c-text)] border-transparent hover:border-[var(--c-border)]'
          }`}
      >
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${isActive
              ? 'bg-white/15 dark:bg-black/15 text-amber-300 dark:text-[#1a1206]'
              : 'bg-[var(--c-accent-soft)] text-[var(--c-accent)]'
            }`}
        >
          <IconComponent className="w-4 h-4" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[13px] font-bold leading-snug truncate">{meta.name}</span>
            {badge && (
              <span
                className={`text-[10px] px-1.5 py-px rounded-md font-bold ${isActive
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
            className={`block text-[11px] leading-snug line-clamp-1 mt-0.5 ${isActive ? 'text-white/80 dark:text-[#1a1206]/80' : 'text-[var(--c-text-muted)]'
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
      aria-label="Sekcje aplikacji"
      className="relative z-30 bg-[var(--c-surface)] border-b border-[var(--c-border)] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 py-2">
          {/* Lewa strona: przycisk Start + rozwijane kategorie (xl+) lub kompaktowy selektor (< xl) */}
          <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
            {/* Start / info365 */}
            <button
              type="button"
              id="nav-section-info365"
              onClick={() => handleSelect('info365')}
              aria-current={activeSection === 'info365' ? 'page' : undefined}
              className={`flex items-center gap-1.5 px-3 min-h-10 rounded-xl text-[13px] font-bold transition-colors shrink-0 cursor-pointer border ${activeSection === 'info365'
                  ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
                  : 'bg-[var(--c-card)] hover:border-[var(--c-accent)] text-[var(--c-text)] border-[var(--c-border)]'
                }`}
              title="Strona główna i przewodnik Droga365"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Start</span>
            </button>

            {/* Rozwijane kategorie na szerokich ekranach (xl+) */}
            <div className="hidden xl:flex flex-wrap items-center gap-1.5 min-w-0">
              {groupedSections.map((group, groupIndex) => {
                const GroupIcon = group.icon;
                const isGroupOpen = openGroupId === group.id;
                const containsActive = group.items.some((i) => i.id === activeSection);
                const alignRight = groupIndex >= groupedSections.length - 2;

                return (
                  <div key={group.id} className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAllMenuOpen(false);
                        setOpenGroupId(isGroupOpen ? null : group.id);
                      }}
                      aria-expanded={isGroupOpen}
                      aria-haspopup="menu"
                      className={`flex items-center gap-1.5 px-2.5 2xl:px-3 min-h-10 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                        containsActive
                          ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
                          : isGroupOpen
                            ? 'bg-[var(--c-accent-soft)] text-[var(--c-accent)] border-[var(--c-accent)]/50'
                            : 'bg-[var(--c-card)] hover:border-[var(--c-accent)] text-[var(--c-text-soft)] border-[var(--c-border)]'
                        }`}
                    >
                      <GroupIcon className="w-4 h-4 shrink-0" />
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${isGroupOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    {/* Rozwijana lista sekcji w kategorii */}
                    {isGroupOpen && (
                      <div
                        role="menu"
                        className={`absolute ${alignRight ? 'right-0' : 'left-0'} top-full mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[var(--c-card)] border border-[var(--c-border)] shadow-2xl p-2 space-y-1 z-50 animate-fade-in`}
                      >
                        <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--c-text-muted)] border-b border-[var(--c-border)] mb-1 flex items-center justify-between">
                          <span>{group.label}</span>
                          <span>{group.items.length}</span>
                        </div>
                        {group.items.map((sec) => renderSectionItem(sec, true))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Kompaktowy selektor bieżącej sekcji na telefonach, tabletach i mniejszych laptopach (< xl) */}
            <button
              type="button"
              onClick={() => {
                setOpenGroupId(null);
                setIsAllMenuOpen((o) => !o);
              }}
              className="xl:hidden flex items-center gap-2 px-2.5 min-h-10 rounded-xl bg-[var(--c-card)] border border-[var(--c-border)] hover:border-[var(--c-accent)] text-[var(--c-text)] min-w-0 max-w-full cursor-pointer"
              aria-expanded={isAllMenuOpen}
              title="Wybierz sekcję"
            >
              <span className="w-6 h-6 rounded-md bg-[var(--c-accent-soft)] text-[var(--c-accent)] flex items-center justify-center shrink-0">
                <ActiveIcon className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs sm:text-[13px] font-bold truncate max-w-[130px] sm:max-w-[240px] md:max-w-[340px]">
                {activeMeta.translated.name}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--c-text-muted)] shrink-0 transition-transform ${isAllMenuOpen ? 'rotate-180' : ''
                  }`}
              />
            </button>
          </div>

          {/* Prawa strona: przycisk "Wszystkie sekcje" (mega-menu + wyszukiwarka) */}
          <button
            type="button"
            onClick={() => {
              setOpenGroupId(null);
              setIsAllMenuOpen((o) => !o);
            }}
            aria-expanded={isAllMenuOpen}
            className={`flex items-center gap-2 px-3 min-h-10 rounded-xl text-xs sm:text-[13px] font-bold transition-colors shrink-0 whitespace-nowrap cursor-pointer border ml-auto ${
              isAllMenuOpen
                ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
                : 'bg-[var(--c-accent-soft)] hover:bg-[var(--c-accent)]/20 text-[var(--c-accent)] border-[var(--c-accent)]/35'
              }`}
            title="Otwórz pełny katalog wszystkich sekcji z wyszukiwarką"
          >
            {isAllMenuOpen ? <X className="w-4 h-4 shrink-0" /> : <LayoutGrid className="w-4 h-4 shrink-0" />}
            <span className="hidden sm:inline">Wszystkie sekcje</span>
            <span className="sm:hidden">Menu</span>
            <span
              className={`text-[11px] px-1.5 py-0.5 rounded-md font-bold ${isAllMenuOpen
                  ? 'bg-white/15 dark:bg-black/15'
                  : 'bg-[var(--c-card)] text-[var(--c-text)]'
                }`}
            >
              {visibleSections.length}
            </span>
          </button>
        </div>
      </div>

      {/* Mega-menu "Wszystkie sekcje" z natychmiastową wyszukiwarką i pogrupowaniem */}
      {isAllMenuOpen && (
        <div className="absolute left-0 right-0 top-full bg-[var(--c-surface)] border-b border-[var(--c-border)] shadow-2xl z-50 max-h-[78vh] overflow-y-auto animate-fade-in">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 space-y-4">
            {/* Pasek wyszukiwania sekcji */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-[var(--c-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Szukaj sekcji (np. Liturgia, Różaniec, Świątynia, Radio)..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-[var(--c-card)] border border-[var(--c-border)] text-sm text-[var(--c-text)] placeholder:text-[var(--c-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--c-text-muted)] hover:text-[var(--c-text)] cursor-pointer"
                    aria-label="Wyczyść wyszukiwanie"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-[var(--c-text-muted)]">
                <span>Wybierz sekcję, aby przejść bezpośrednio</span>
                <button
                  type="button"
                  onClick={() => setIsAllMenuOpen(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--c-card)] border border-[var(--c-border)] hover:border-[var(--c-accent)] text-[var(--c-text)] font-semibold cursor-pointer"
                >
                  Zamknij (Esc)
                </button>
              </div>
            </div>

            {/* Siatka kategorii */}
            {filteredGroups.length === 0 ? (
              <div className="py-8 text-center text-sm text-[var(--c-text-muted)]">
                Nie znaleziono sekcji pasujących do „{searchQuery}”.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {filteredGroups.map((group) => {
                  const GroupIcon = group.icon;
                  return (
                    <div
                      key={group.id}
                      className="rounded-2xl bg-[var(--c-card)]/70 border border-[var(--c-border)] p-2.5 space-y-1"
                    >
                      <div className="px-2 py-1.5 flex items-center gap-2 border-b border-[var(--c-border)] mb-1">
                        <GroupIcon className="w-4 h-4 text-[var(--c-accent)] shrink-0" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--c-text)]">
                          {group.label}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        {group.items.map((sec) => renderSectionItem(sec, true))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
