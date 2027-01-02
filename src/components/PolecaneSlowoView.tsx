import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  Globe,
  GraduationCap,
  Map,
  Mic,
  Search,
  Sparkles,
  X,
  Youtube,
} from 'lucide-react';
import { AppTheme, SectionId, SectionMeta } from '../types';
import { SectionGuidePlayerBar } from './SectionGuidePlayerBar';
import polecaneSlowoImg from '../pliki/polecane-slowo-main.svg';

export type SpeakerCategory = 'all' | 'kaznodzieje' | 'biblisci' | 'teologia' | 'duchowosc';

export interface RecommendedSpeaker {
  id: string;
  name: string;
  initials: string;
  role: string;
  project: string;
  description: string;
  tags: string[];
  categories: Exclude<SpeakerCategory, 'all'>[];
  youtubeUrl: string;
  youtubeLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  internalSectionId?: SectionId;
  internalLabel?: string;
  accentBg: string;
  accentText: string;
}

export const RECOMMENDED_SPEAKERS: RecommendedSpeaker[] = [
  {
    id: 'adam-szustak',
    name: 'o. Adam Szustak OP',
    initials: 'AS',
    role: 'Kaznodzieja · Dominikanin',
    project: 'Langusta na Palmie',
    description:
      'Jeden z najbardziej rozpoznawalnych polskich kaznodziejów internetowych. Prowadzi codzienne czytanie i przystępny komentarz do Pisma Świętego, rekolekcje oraz serie duchowe budujące żywą relację ze Słowem.',
    tags: ['Czytanie Biblii', 'Rekolekcje', 'Duchowość'],
    categories: ['kaznodzieje', 'duchowosc'],
    youtubeUrl: 'https://www.youtube.com/@Langustanapalmie',
    internalSectionId: 'langusta_plan',
    internalLabel: 'Otwórz Langusta Plan',
    accentBg: 'from-amber-600 to-orange-700',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'remi-reclaw',
    name: 'o. Remigiusz „Remi” Recław SJ',
    initials: 'RR',
    role: 'Kaznodzieja · Jezuita',
    project: 'Remi Recław · Mocni w Duchu',
    description:
      'Jezuita, duszpasterz i rekolekcjonista związany ze wspólnotą Mocni w Duchu w Łodzi. Dzieli się żywym komentarzem do Ewangelii, nauką modlitwy Słowem Bożym i praktycznym rozeznawaniem duchowym.',
    tags: ['Ewangelia', 'Modlitwa Słowem', 'Rozeznawanie'],
    categories: ['kaznodzieje', 'duchowosc'],
    youtubeUrl: 'https://www.youtube.com/@RemiReclaw',
    secondaryUrl: 'https://www.youtube.com/@MocniwDuchu',
    secondaryLabel: 'Mocni w Duchu',
    accentBg: 'from-emerald-600 to-teal-700',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'marcin-majewski',
    name: 'dr hab. Marcin Majewski',
    initials: 'MM',
    role: 'Biblista · Hebraista (UPJPII / UJ)',
    project: 'Biblia oczami biblisty',
    description:
      'Wykładowca akademicki, hebraista i autor cenionych książek biblijnych. Przystępnie wyjaśnia kontekst historyczno-kulturowy, język hebrajski i głębię Starego Testamentu bez uproszczeń.',
    tags: ['Egzegeza', 'Język hebrajski', 'Stary Testament'],
    categories: ['biblisci', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@Marcin.Majewski',
    accentBg: 'from-sky-600 to-indigo-700',
    accentText: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'wojciech-wegrzyniak',
    name: 'ks. dr hab. Wojciech Węgrzyniak',
    initials: 'WW',
    role: 'Biblista · Kaznodzieja (UPJPII)',
    project: 'Wojciech Węgrzyniak · Damy z Bogiem radę',
    description:
      'Biblista specjalizujący się w Starym Testamencie i Psalmach. Jego krótkie komentarze do czytań dnia łączą solidną wiedzę egzegetyczną z realizmem codziennego życia i humorem.',
    tags: ['Czytania dnia', 'Psalmy', 'Stary Testament'],
    categories: ['biblisci', 'kaznodzieje'],
    youtubeUrl: 'https://www.youtube.com/@wojciechwegrzyniak1973',
    secondaryUrl: 'https://wegrzyniak.com',
    secondaryLabel: 'wegrzyniak.com',
    accentBg: 'from-amber-700 to-yellow-700',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'waldemar-chrostowski',
    name: 'ks. prof. Waldemar Chrostowski',
    initials: 'WC',
    role: 'Biblista · Teolog (Nagroda Ratzingera)',
    project: 'Ks. Prof. Waldemar Chrostowski – Nauczanie',
    description:
      'Wybitny polski biblista, profesor teologii i laureat Nagrody Ratzingera. Publikuje obszerne wykłady o teologii biblijnej, Starym Testamencie, dialogu i historii Ziemi Świętej.',
    tags: ['Teologia biblijna', 'Stary Testament', 'Ziemia Święta'],
    categories: ['biblisci', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@ChrostowskiNauczanie',
    accentBg: 'from-stone-600 to-amber-800',
    accentText: 'text-stone-700 dark:text-amber-200',
  },
  {
    id: 'mariusz-rosik',
    name: 'ks. prof. Mariusz Rosik',
    initials: 'MR',
    role: 'Biblista · Teolog Nowego Testamentu (PWT)',
    project: 'Mariusz Rosik',
    description:
      'Profesor Papieskiego Wydziału Teologicznego we Wrocławiu. Prowadzi wykłady z egzegezy Nowego Testamentu, świata Jezusa, Ewangelii oraz listów św. Pawła z szerokim tłem starożytnym.',
    tags: ['Nowy Testament', 'Świat Jezusa', 'Listy św. Pawła'],
    categories: ['biblisci', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@mariuszrosik7663',
    accentBg: 'from-blue-600 to-cyan-700',
    accentText: 'text-blue-700 dark:text-cyan-300',
  },
  {
    id: 'tomasz-nowak',
    name: 'o. Tomasz Nowak OP',
    initials: 'TN',
    role: 'Kaznodzieja · Dominikanin',
    project: 'Strefa Wodza',
    description:
      'Wędrowny kaznodzieja dominikański, autor książek i konferencji. W „Strefie Wodza” w spokojnym, uważnym stylu komentuje Ewangelię i pomaga odnajdywać sens wiary w codzienności.',
    tags: ['Kazania', 'Ewangelia', 'Wiara w codzienności'],
    categories: ['kaznodzieje', 'duchowosc'],
    youtubeUrl: 'https://www.youtube.com/@STREFAWODZA',
    accentBg: 'from-rose-600 to-amber-700',
    accentText: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'krzysztof-poroslo',
    name: 'ks. dr Krzysztof Porosło',
    initials: 'KP',
    role: 'Teolog · Liturgista',
    project: 'Baptysterium · Milczące Słowo',
    description:
      'Teolog i liturgista z Krakowa, znany z jasnych i głębokich komentarzy o Eucharystii, roku liturgicznym oraz sakramentach. Łączy rzetelną teologię z żywym duszpasterstwem.',
    tags: ['Teologia liturgii', 'Eucharystia', 'Mistagogia'],
    categories: ['teologia', 'kaznodzieje'],
    youtubeUrl: 'https://www.youtube.com/@xporoslo',
    secondaryUrl: 'https://www.baptysterium.pl',
    secondaryLabel: 'baptysterium.pl',
    accentBg: 'from-violet-600 to-purple-800',
    accentText: 'text-violet-700 dark:text-violet-300',
  },
  {
    id: 'krzysztof-wons',
    name: 'ks. dr Krzysztof Wons SDS',
    initials: 'KW',
    role: 'Teolog duchowości · Kierownik duchowy',
    project: 'Centrum Formacji Duchowej (CFD Kraków)',
    description:
      'Dyrektor Centrum Formacji Duchowej Salwatorianów w Krakowie. Mistrz wprowadzenia w modlitwę lectio divina, rozeznawanie duchowe, milczenie oraz głębokie słuchanie Słowa Bożego.',
    tags: ['Lectio Divina', 'Modlitwa Słowem', 'Cisza'],
    categories: ['duchowosc', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@cfd_krakow',
    secondaryUrl: 'https://cfd.sds.pl',
    secondaryLabel: 'cfd.sds.pl',
    accentBg: 'from-teal-600 to-emerald-800',
    accentText: 'text-teal-700 dark:text-teal-300',
  },
  {
    id: 'michal-legan',
    name: 'o. Michał Legan OSPPE',
    initials: 'ML',
    role: 'Kaznodzieja · Paulin · Teolog',
    project: 'Kilka słów o Słowie',
    description:
      'Paulin, teolog i medioznawca z Jasnej Góry. W cyklu „Kilka słów o Słowie” oraz homiliach łączy wrażliwość kulturową i literacką z klarownym przesłaniem Ewangelii.',
    tags: ['Ewangelia', 'Teologia i kultura', 'Homilie'],
    categories: ['kaznodzieje', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@MichalLegan',
    accentBg: 'from-indigo-600 to-sky-700',
    accentText: 'text-indigo-700 dark:text-indigo-300',
  },
  {
    id: 'grzegorz-rys',
    name: 'kard. Grzegorz Ryś',
    initials: 'GR',
    role: 'Teolog · Historyk Kościoła · Kaznodzieja',
    project: 'kard. Grzegorz Ryś official',
    description:
      'Historyk Kościoła i ceniony kaznodzieja. Jego homilie, rekolekcje i refleksje sięgają do źródeł biblijnych oraz Ojców Kościoła, ukazując żywą Ewangelię dla współczesnego człowieka.',
    tags: ['Historia Kościoła', 'Homilie', 'Ojcowie Kościoła'],
    categories: ['kaznodzieje', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@abp_GrzegorzRys_official',
    accentBg: 'from-red-700 to-rose-800',
    accentText: 'text-red-700 dark:text-rose-300',
  },
  {
    id: 'jacek-salij',
    name: 'o. prof. Jacek Salij OP',
    initials: 'JS',
    role: 'Teolog dogmatyczny · Dominikanin',
    project: 'Wykłady teologiczne i „W drodze”',
    description:
      'Wybitny teolog dogmatyczny, autor klasycznych książek odpowiadających na najtrudniejsze pytania o wiarę, moralność i Pismo Święte z niezwykłą precyzją, spokojem i jasnością.',
    tags: ['Dogmatyka', 'Pytania o wiarę', 'Pismo Święte'],
    categories: ['teologia', 'duchowosc'],
    youtubeUrl:
      'https://www.youtube.com/results?search_query=o.+Jacek+Salij+OP+teologia+Biblia',
    youtubeLabel: 'Szukaj na YouTube',
    secondaryUrl: 'https://wdrodze.pl',
    secondaryLabel: 'wdrodze.pl',
    accentBg: 'from-slate-600 to-stone-800',
    accentText: 'text-slate-700 dark:text-slate-300',
  },
];

interface FilterDef {
  id: SpeakerCategory;
  label: string;
  shortLabel: string;
}

const FILTERS: FilterDef[] = [
  { id: 'all', label: 'Wszyscy', shortLabel: 'Wszyscy' },
  { id: 'kaznodzieje', label: 'Kaznodzieje', shortLabel: 'Kaznodzieje' },
  { id: 'biblisci', label: 'Bibliści', shortLabel: 'Bibliści' },
  { id: 'teologia', label: 'Teologia', shortLabel: 'Teologia' },
  { id: 'duchowosc', label: 'Duchowość & Lectio Divina', shortLabel: 'Duchowość' },
];

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: AppTheme;
  onSelectSection: (id: SectionId) => void;
  onOpenLectorModal?: () => void;
}

export const PolecaneSlowoView: React.FC<Props> = ({
  currentLang = 'pl',
  onSelectSection,
  onOpenLectorModal,
}) => {
  const [activeCategory, setActiveCategory] = useState<SpeakerCategory>('all');
  const [query, setQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts: Record<SpeakerCategory, number> = {
      all: RECOMMENDED_SPEAKERS.length,
      kaznodzieje: 0,
      biblisci: 0,
      teologia: 0,
      duchowosc: 0,
    };
    RECOMMENDED_SPEAKERS.forEach((sp) => {
      sp.categories.forEach((cat) => {
        counts[cat] += 1;
      });
    });
    return counts;
  }, []);

  const filteredSpeakers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return RECOMMENDED_SPEAKERS.filter((sp) => {
      const matchesCat =
        activeCategory === 'all' || sp.categories.includes(activeCategory);
      if (!matchesCat) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        sp.name,
        sp.role,
        sp.project,
        sp.description,
        ...sp.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, query]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6 animate-fade-in">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--c-border)] bg-[var(--c-surface)] shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-emerald-600/10 pointer-events-none" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--c-accent-soft)] border border-[var(--c-border)] text-xs font-bold text-[var(--c-accent)]">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Słowo &amp; Czytania · Polecane</span>
            </div>

            <h1 className="font-heading-cinzel text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--c-text)] leading-tight">
              Kaznodzieje, bibliści i teolodzy
            </h1>

            <p className="text-sm sm:text-base text-[var(--c-text-soft)] leading-relaxed max-w-2xl">
              Starannie dobrany przegląd sprawdzonych polskich autorów, którzy z głębią,
              wiernością Tradycji i jasnością komentują Pismo Święte, liturgię oraz teologię —
              od codziennych homilii po akademicką egzegezę.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[var(--c-text-soft)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)]">
                <Mic className="w-3.5 h-3.5 text-[var(--c-accent)]" />
                {RECOMMENDED_SPEAKERS.length} polecanych głosów
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)]">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Biblia · Egzegeza · Teologia · Lectio Divina
              </span>
            </div>

            <div className="pt-2">
              <SectionGuidePlayerBar
                sectionId="polecane_slowo"
                onOpenLectorModal={onOpenLectorModal}
                currentLang={currentLang}
                variant="compact"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[var(--c-border)] shadow-md bg-[#1b140d]">
              <img
                src={polecaneSlowoImg}
                alt="Polecane — Kaznodzieje i bibliści komentujący Biblię i teologię"
                className="w-full h-auto block object-cover aspect-[16/9]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search bar */}
      <section className="rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" role="tablist" aria-label="Filtruj kategorię">
            {FILTERS.map((f) => {
              const active = activeCategory === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(f.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer border ${
                    active
                      ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
                      : 'bg-[var(--c-bg)] text-[var(--c-text-soft)] border-[var(--c-border)] hover:border-[var(--c-accent)] hover:text-[var(--c-text)]'
                  }`}
                >
                  <span className="sm:hidden">{f.shortLabel}</span>
                  <span className="hidden sm:inline">{f.label}</span>
                  <span
                    className={`text-[11px] px-1.5 py-px rounded-md font-bold tabular-nums ${
                      active
                        ? 'bg-white/15 dark:bg-black/15'
                        : 'bg-[var(--c-accent-soft)] text-[var(--c-accent)]'
                    }`}
                  >
                    {categoryCounts[f.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-[var(--c-text-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj kaznodziei, biblisty lub tematu…"
              aria-label="Szukaj kaznodziei, biblisty lub tematu"
              className="w-full pl-9 pr-8 py-2 rounded-xl text-sm bg-[var(--c-bg)] border border-[var(--c-border)] text-[var(--c-text)] placeholder:text-[var(--c-text-soft)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/40 focus:border-[var(--c-accent)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Wyczyść wyszukiwanie"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-[var(--c-text-soft)] hover:text-[var(--c-text)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Speakers Card Grid */}
      {filteredSpeakers.length === 0 ? (
        <div className="rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-8 text-center space-y-3">
          <p className="text-sm sm:text-base font-semibold text-[var(--c-text)]">
            Nie znaleziono autorów pasujących do wyszukiwania.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setQuery('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--c-accent-soft)] text-[var(--c-accent)] text-xs sm:text-sm font-bold hover:opacity-90 cursor-pointer"
          >
            Pokaż wszystkich ({RECOMMENDED_SPEAKERS.length})
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredSpeakers.map((sp) => (
            <article
              key={sp.id}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-5 shadow-xs hover:border-[var(--c-accent)]/60 hover:shadow-md transition-all"
            >
              <div className="space-y-3.5">
                {/* Header: Monogram + Name + Role */}
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${sp.accentBg} text-white font-heading-cinzel font-bold text-base flex items-center justify-center shrink-0 shadow-sm`}
                    aria-hidden="true"
                  >
                    {sp.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base sm:text-lg font-bold text-[var(--c-text)] leading-snug">
                      {sp.name}
                    </h2>
                    <p className={`text-xs font-semibold mt-0.5 ${sp.accentText}`}>
                      {sp.role}
                    </p>
                    <p className="text-xs text-[var(--c-text-soft)] mt-0.5 truncate">
                      {sp.project}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-[var(--c-text-soft)] leading-relaxed">
                  {sp.description}
                </p>

                {/* Topic tags */}
                <div className="flex flex-wrap gap-1.5">
                  {sp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[var(--c-bg)] border border-[var(--c-border)] text-[var(--c-text-soft)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action links */}
              <div className="pt-4 mt-4 border-t border-[var(--c-border)] flex flex-wrap items-center gap-2">
                <a
                  href={sp.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] text-xs font-bold hover:opacity-90 transition-opacity flex-1 sm:flex-initial min-w-[140px]"
                >
                  <Youtube className="w-3.5 h-3.5 shrink-0" />
                  <span>{sp.youtubeLabel || 'Oglądaj na YouTube'}</span>
                  <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                </a>

                {sp.internalSectionId && (
                  <button
                    type="button"
                    onClick={() => onSelectSection(sp.internalSectionId!)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--c-accent-soft)] text-[var(--c-accent)] border border-[var(--c-accent)]/30 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{sp.internalLabel || 'Otwórz w portalu'}</span>
                  </button>
                )}

                {sp.secondaryUrl && (
                  <a
                    href={sp.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--c-bg)] text-[var(--c-text)] border border-[var(--c-border)] hover:border-[var(--c-accent)] text-xs font-semibold transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0 text-[var(--c-accent)]" />
                    <span>{sp.secondaryLabel || 'Strona'}</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Subtle note about external links */}
      <p className="text-xs text-[var(--c-text-soft)] text-center leading-relaxed px-2">
        Odnośniki prowadzą do oficjalnych kanałów YouTube i stron źródłowych autorów.
        Zestawienie ma charakter wyłącznie edukacyjno-formacyjny.
      </p>

      {/* Complementary sections strip inside "Słowo & Czytania" */}
      <section className="rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--c-accent)]" />
          <h2 className="font-heading-cinzel text-base sm:text-lg font-bold text-[var(--c-text)]">
            Pozostałe sekcje w kategorii „Słowo &amp; Czytania”
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'langusta_plan' as SectionId,
              title: 'Langusta Plan',
              desc: 'Plan 4-letni i roczny z nagraniami o. Adama Szustaka OP',
              icon: BookOpen,
            },
            {
              id: 'biblia365plan' as SectionId,
              title: 'Biblia365 Plan',
              desc: 'Czytanie z komentarzem hebrajsko-greckim i lektorem AI',
              icon: Compass,
            },
            {
              id: 'szlaki_biblijne' as SectionId,
              title: 'Szlaki Biblijne',
              desc: 'Atlasy, mapy, makiety 3D i encyklopedia biblijna',
              icon: Map,
            },
            {
              id: 'biblia365' as SectionId,
              title: 'Biblia365',
              desc: 'Roczny cykl lektury Pisma Świętego i Apokryfów',
              icon: BookOpen,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className="group text-left p-4 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)] hover:border-[var(--c-accent)] transition-colors cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-bold text-sm text-[var(--c-text)]">
                      <Icon className="w-4 h-4 text-[var(--c-accent)]" />
                      {item.title}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--c-text-soft)] group-hover:text-[var(--c-accent)] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-xs text-[var(--c-text-soft)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
