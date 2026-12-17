import React, { useState } from 'react';
import {
  Globe,
  ShieldCheck,
  Sparkles,
  Film,
  Users,
  Scale,
  Server,
  ScrollText,
  Compass,
  Share2,
  Printer,
  CheckCircle2,
  ExternalLink,
  ArrowDown,
  Lock,
  Check,
  X
} from 'lucide-react';
import { SectionMeta } from '../types';

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: 'light' | 'dark';
}

const SPACES = [
  { icon: '🎬', title: 'Filmoteka' },
  { icon: '💬', title: 'Krąg dialogu' },
  { icon: '📖', title: 'Świadectwa' },
  { icon: '🙏', title: 'Wspólna modlitwa' },
  { icon: '❔', title: 'Pytania i odpowiedzi' },
  { icon: '🌅', title: 'Przestrzeń ciszy' },
  { icon: '🤝', title: 'Wzajemna pomoc' },
  { icon: '👣', title: 'Droga duchowa' },
  { icon: '📚', title: 'Biblioteka' }
];

const SEVEN_COLORS = [
  {
    color: '#dc4444',
    title: 'Czerwień – Miłość',
    desc: 'Wzajemna pomoc, miłosierdzie, solidarność i troska o drugiego człowieka.'
  },
  {
    color: '#ed943b',
    title: 'Pomarańcz – Spotkanie',
    desc: 'Rozmowy i refleksje po obejrzeniu filmów Misji.'
  },
  {
    color: '#d8b632',
    title: 'Żółć – Prawda',
    desc: 'Pytania teologiczne, filozoficzne, biblijne i egzystencjalne.'
  },
  {
    color: '#3ca66a',
    title: 'Zieleń – Nadzieja',
    desc: 'Modlitwa, pocieszenie, wsparcie i rozważania o odnowie życia.'
  },
  {
    color: '#439bd3',
    title: 'Błękit – Wiara',
    desc: 'Pismo Święte, Różaniec Historii Zbawienia i formacja duchowa.'
  },
  {
    color: '#5656ae',
    title: 'Indygo – Cisza',
    desc: 'Kontemplacja, medytacja chrześcijańska i osobista refleksja.'
  },
  {
    color: '#a45dc5',
    title: 'Fiolet – Przemiana',
    desc: 'Świadectwa, przebaczenie, pojednanie i duchowe dojrzewanie.'
  }
];

const FILM_STEPS = [
  'Obejrzenie filmu',
  'Osobista refleksja',
  'Spotkanie ze Słowem Bożym',
  'Podzielenie się przemyśleniami',
  'Moderowany dialog',
  'Wspólna modlitwa',
  'Wprowadzenie refleksji w życie'
];

const PRIVACY_ROWS: [string, string][] = [
  ['Rejestracja użytkowników', 'Brak'],
  ['Logowanie użytkowników', 'Brak'],
  ['Imiona i nazwiska', 'Nie zbieramy'],
  ['Adresy e-mail użytkowników', 'Nie zbieramy'],
  ['Numery telefonów', 'Nie zbieramy'],
  ['Daty urodzenia', 'Nie zbieramy'],
  ['Zdjęcia profilowe', 'Brak'],
  ['Prywatne wiadomości', 'Brak'],
  ['Geolokalizacja', 'Brak'],
  ['Śledzenie użytkowników', 'Brak'],
  ['Google Analytics', 'Brak'],
  ['Reklamy personalizowane', 'Brak'],
  ['Logowanie przez Facebooka', 'Brak'],
  ['Profile religijne', 'Brak'],
  ['Załączniki użytkowników', 'Brak'],
  ['Newsletter', 'Brak'],
  ['Moderacja wypowiedzi', 'Przed publikacją'],
  ['Adresy IP', 'Minimalizacja przetwarzania'],
  ['Statystyki', 'Wyłącznie zbiorcze']
];

const PORTAL_MODELS = [
  {
    title: 'Model A – Portal kontemplacyjny',
    subtitle: 'Najmniejsze ryzyko związane z danymi osobowymi',
    riskLabel: 'Niskie',
    riskPercent: 15,
    color: '#40966b',
    recommended: false,
    desc: 'Filmy, artykuły, modlitwy, anonimowe zbiorcze ankiety, osobisty notatnik przechowywany wyłącznie na urządzeniu użytkownika. Brak publicznych wypowiedzi.'
  },
  {
    title: 'Model B – Moderowana wspólnota pielgrzymów',
    subtitle: 'Rekomendowany dla Twojej Misji',
    riskLabel: 'Umiarkowane',
    riskPercent: 40,
    color: '#d3a344',
    recommended: true,
    desc: 'Brak kont, moderowane wypowiedzi, pytania, refleksje, zbiorcze intencje modlitewne i odpowiedzi redakcji.'
  },
  {
    title: 'Model C – Pełny portal społecznościowy',
    subtitle: 'Największe obowiązki administracyjne',
    riskLabel: 'Wysokie',
    riskPercent: 90,
    color: '#c45c50',
    recommended: false,
    desc: 'Konta, profile, grupy, wiadomości prywatne, znajomi, historia aktywności, zdjęcia i powiadomienia.'
  }
];

const UNIQUE_FEATURES = [
  {
    icon: '🕯️',
    title: 'Wirtualna kaplica',
    desc: 'Możliwość symbolicznego zapalenia świecy bez podawania danych i zapisywania tożsamości. Wspólny licznik zapalonych świec.'
  },
  {
    icon: '🌈',
    title: 'Mozaika Jedności',
    desc: 'Każdy odwiedzający może dodać kolorowy element do wspólnej mozaiki. Z czasem tysiące barw tworzą jedno dzieło.'
  },
  {
    icon: '📓',
    title: 'Dziennik pielgrzyma',
    desc: 'Osobisty dziennik duchowy zapisywany lokalnie na urządzeniu. Administrator portalu nie ma dostępu do jego treści. Możliwość eksportu i usunięcia notatek.'
  },
  {
    icon: '🌳',
    title: 'Drzewo modlitwy',
    desc: 'Wybór ogólnych intencji: pokój, zdrowie, rodzina, pojednanie, osoby samotne, zmarli. Bez nazwisk i indywidualnych historii medycznych.'
  },
  {
    icon: '🌉',
    title: 'Most Miłosierdzia',
    desc: 'Baza organizacji pomocowych, hospicjów, fundacji, telefonów zaufania i instytucji wspierających potrzebujących. Bez pośredniczenia w przekazywaniu danych osób potrzebujących.'
  },
  {
    icon: '☀️',
    title: 'Krąg Siedmiu Barw',
    desc: 'Cotygodniowy temat dialogu, wspólne rozważania, pytania i podsumowanie przygotowane przez redakcję.'
  },
  {
    icon: '🌙',
    title: 'Tygodnie Ciszy',
    desc: 'Dwa okresy w roku (18–24 czerwca oraz 18–24 grudnia), podczas których publikowanie nowych wypowiedzi zostaje czasowo wstrzymane na rzecz modlitwy i kontemplacji.'
  }
];

const TECH_ROWS: [string, string][] = [
  ['Frontend', 'Next.js + React'],
  ['Język', 'TypeScript'],
  ['Wygląd', 'Tailwind CSS'],
  ['Aplikacja mobilna', 'PWA'],
  ['Baza danych', 'SQLite lub PostgreSQL'],
  ['Backend', 'Node.js'],
  ['Dziennik osobisty', 'IndexedDB'],
  ['Zarządzanie treścią', 'Własny panel administracyjny'],
  ['Filmy', 'HTML5 Video, własny hosting lub zewnętrzne odnośniki'],
  ['Ochrona transmisji', 'HTTPS'],
  ['Hosting', 'Preferowany serwer w UE/EOG'],
  ['Moderacja', 'Lokalny filtr i panel redakcyjny'],
  ['Uwierzytelnianie', 'Wyłącznie administratorzy i moderatorzy, z MFA']
];

const ROUTE_ROWS: [string, string][] = [
  ['widokinaraj.pl', 'Strona główna'],
  ['widokinaraj.pl/filmy', 'Filmoteka'],
  ['widokinaraj.pl/spotkanie', 'Kręgi dialogu'],
  ['widokinaraj.pl/pytania', 'Pytania i odpowiedzi'],
  ['widokinaraj.pl/swiadectwa', 'Zanonimizowane świadectwa'],
  ['widokinaraj.pl/modlitwa', 'Wirtualna kaplica'],
  ['widokinaraj.pl/mozaika', 'Mozaika Jedności'],
  ['widokinaraj.pl/pomoc', 'Most Miłosierdzia'],
  ['widokinaraj.pl/cisza', 'Przestrzeń kontemplacji'],
  ['widokinaraj.pl/dziennik', 'Dziennik pielgrzyma'],
  ['widokinaraj.pl/biblia', 'Pismo Święte'],
  ['widokinaraj.pl/rhz', 'Różaniec Historii Zbawienia'],
  ['widokinaraj.pl/blog', 'Blog Misji'],
  ['widokinaraj.pl/prywatnosc', 'Polityka prywatności'],
  ['widokinaraj.pl/regulamin', 'Zasady wspólnoty']
];

const LEGAL_CHECKLIST = [
  'Politykę prywatności wraz z informacją o administratorze.',
  'Regulamin portalu i zasady publikowania wypowiedzi.',
  'Politykę plików cookies i pamięci lokalnej.',
  'Zasady moderacji oraz zgłaszania nielegalnych treści.',
  'Procedurę usuwania wypowiedzi i realizacji praw osób.',
  'Zasady retencji danych i kopii zapasowych.',
  'Rejestr czynności przetwarzania, jeśli jest wymagany.',
  'Umowy powierzenia przetwarzania z odpowiednimi usługodawcami.',
  'Analizę podstaw prawnych przetwarzania oraz ocenę konieczności przeprowadzenia DPIA.',
  'Procedurę postępowania w przypadku naruszenia ochrony danych.'
];

const SevenColorEmblem: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Symbol Siedmiu Barw Misji Barw i Kolorów">
    <g fill="none" strokeWidth="18" strokeLinecap="round">
      <path stroke="#e44343" d="M100 18 A82 82 0 0 1 152 37" />
      <path stroke="#ef9639" d="M164 48 A82 82 0 0 1 181 100" />
      <path stroke="#e6ce42" d="M179 115 A82 82 0 0 1 148 165" />
      <path stroke="#44a96b" d="M135 174 A82 82 0 0 1 76 179" />
      <path stroke="#429bd8" d="M61 173 A82 82 0 0 1 23 126" />
      <path stroke="#5356ad" d="M18 111 A82 82 0 0 1 31 55" />
      <path stroke="#9a57bd" d="M42 42 A82 82 0 0 1 84 20" />
    </g>
    <circle cx="100" cy="100" r="37" fill="#c6a253" />
    <path d="M100 74V128M81 91H119" stroke="#fff9e6" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

export const PortalEmbik365View: React.FC<Props> = () => {
  const [reflection, setReflection] = useState('');
  const [checkResult, setCheckResult] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCheckReflection = () => {
    const trimmed = reflection.trim();
    const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(trimmed);
    const hasPhone = /(?:\+?\d[\s-]?){7,}/.test(trimmed);

    if (hasEmail || hasPhone) {
      setCheckResult(
        'Demonstracja lokalna: wykryto potencjalny adres e-mail lub numer telefonu. Usuń dane kontaktowe przed publikacją. Nic nie zostało wysłane.'
      );
      return;
    }

    setCheckResult(
      'Demonstracja lokalna: sprawdź samodzielnie, czy tekst nie zawiera danych osobowych, oskarżeń ani obraźliwych treści. Nic nie zostało wysłane.'
    );
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/portal-embik365`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Portal eMBiK365 — Widoki na Raj – Przestrzeń Spotkania',
          text: 'Koncepcja, architektura, wytyczne RODO (Privacy by Design) i manifest portalu społecznościowego Misji Barw i Kolorów.',
          url: shareUrl
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    } catch {
      // ignore
    }
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 space-y-8 animate-fade-in">
      {/* ── Nagłówek główny sekcji ─────────────────────────────────────────── */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#17253c] via-[#1f3454] to-[#2c4460] border border-[#b99a53]/40 text-white p-6 sm:p-10 shadow-xl text-center">
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-[#b99a53]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <SevenColorEmblem className="w-32 h-32 sm:w-36 sm:h-36 mb-4 drop-shadow-lg" />

          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#b99a53]/25 text-[#f4d991] border border-[#b99a53]/50 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>Portal eMBiK365 • Wytyczne i Architektura</span>
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Privacy by Design</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold font-heading-cinzel tracking-tight text-[#f4d991] mb-2">
            Portal eMBiK365 — Widoki na Raj
          </h1>
          <p className="text-base sm:text-lg text-slate-200 font-medium">
            Przestrzeń Spotkania • Portal społecznościowy Misji Barw i Kolorów
          </p>
          <p className="mt-1 text-sm sm:text-base font-bold text-[#f4d991]/95">
            Wszystko w Jedności Bożej Miłości
          </p>

          {/* Szybka nawigacja po wytycznych */}
          <nav
            aria-label="Spis treści wytycznych Portal eMBiK365"
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
          >
            {[
              ['portal-wiz', '1. Wizualizacja'],
              ['portal-barwy', '2. Siedem barw'],
              ['portal-film', '3. Film i dialog'],
              ['portal-pielgrzym', '4. Mechanizm Pielgrzym'],
              ['portal-rodo', '5. RODO'],
              ['portal-modele', '6. Modele'],
              ['portal-funkcje', '8. Funkcje'],
              ['portal-tech', '9. Technologia'],
              ['portal-manifest', '11. Manifest']
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-[#b99a53]/30 text-[#f4d991] border border-white/15 transition-colors cursor-pointer"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Akcje */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="px-4 py-2 rounded-xl bg-[#b99a53] hover:bg-[#c9aa62] text-[#142033] font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer shadow-md"
            >
              {copiedLink ? <CheckCircle2 className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Skopiowano adres sekcji' : 'Udostępnij wytyczne'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Drukuj / Zapisz PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Założenia przewodnie ───────────────────────────────────────────── */}
      <section className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 sm:p-7 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl p-4 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40">
            <h2 className="text-sm font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Przestrzeń spotkania</span>
            </h2>
            <p className="text-sm text-[var(--c-text)] leading-relaxed">
              Portal nie jest kolejnym Facebookiem, forum religijnym ani klasycznym serwisem społecznościowym. To przestrzeń spotkania człowieka z człowiekiem, człowieka ze Słowem Bożym i człowieka z tajemnicą Boga.
            </p>
          </div>
          <div className="rounded-xl p-4 bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-800/40">
            <h2 className="text-sm font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300 mb-1.5 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Przekaz zamiast profilu</span>
            </h2>
            <p className="text-sm text-[var(--c-text)] leading-relaxed">
              Centrum społeczności stanowi przekaz, a nie profil użytkownika. Brak obserwujących, rankingów popularności, rywalizacji i budowania własnej pozycji społecznej.
            </p>
          </div>
          <div className="rounded-xl p-4 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-800/40">
            <h2 className="text-sm font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-4 h-4" />
              <span>Privacy by Design</span>
            </h2>
            <p className="text-sm text-[var(--c-text)] leading-relaxed">
              Zaprojektowany od podstaw zgodnie z zasadą <strong>ochrony prywatności już na etapie projektowania</strong>, ograniczając do minimum przetwarzanie danych osobowych.
            </p>
          </div>
        </div>
      </section>

      {/* ── 1. Koncepcja wizualna portalu ──────────────────────────────────── */}
      <section id="portal-wiz" className="scroll-mt-24 space-y-5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2">
          1. Koncepcja wizualna portalu
        </h2>

        {/* Makieta Hero SVG */}
        <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#192940] to-[#526a83] text-white shadow-lg border border-[#b99a53]/30">
          <svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg" className="w-full block" role="img" aria-label="Ilustracja drogi ku światłu nad górami">
            <defs>
              <linearGradient id="embikSky" x2="0" y2="1">
                <stop stopColor="#263c63" />
                <stop offset="1" stopColor="#f3c58b" />
              </linearGradient>
            </defs>
            <rect width="900" height="300" fill="url(#embikSky)" />
            <circle cx="450" cy="150" r="58" fill="#ffe3a1" />
            <path d="M0 245L160 85 310 235 480 110 650 240 780 90 900 220V300H0Z" fill="#536d83" />
            <path d="M0 260L180 180 360 270 550 190 720 260 900 175V300H0Z" fill="#304d55" />
            <path d="M410 300Q550 250 450 210" stroke="#e4c78b" strokeWidth="15" fill="none" />
          </svg>
          <div className="p-6 text-center space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-[#f4d991]">
              Wszystko w Jedności Bożej Miłości
            </h3>
            <p className="text-sm sm:text-base text-slate-200">
              Wiele barw. Wiele dróg. Wspólne poszukiwanie Prawdy i Miłości.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('portal-przestrzenie')}
                className="px-5 py-2.5 rounded-xl bg-[#b99a53] hover:bg-[#c9aa62] text-[#142033] font-bold text-sm transition-colors cursor-pointer shadow"
              >
                Rozpocznij spotkanie
              </button>
            </div>
          </div>
        </div>

        {/* Przestrzenie spotkania */}
        <div id="portal-przestrzenie" className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-lg font-bold text-[var(--c-text)]">Przestrzenie spotkania</h3>
            <span className="text-xs text-[var(--c-text-muted)]">Makieta koncepcyjna strony głównej</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {SPACES.map((space) => (
              <div
                key={space.title}
                className="rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)]/60 p-4 text-center hover:border-[#b99a53]/60 transition-colors"
              >
                <span className="text-3xl block mb-1.5" aria-hidden="true">{space.icon}</span>
                <span className="font-bold text-sm text-[var(--c-text)]">{space.title}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs sm:text-sm text-center text-[var(--c-text-muted)]">
            Bez rejestracji · Bez reklam · Z poszanowaniem prywatności
          </p>
        </div>
      </section>

      {/* ── 2. Siedem barw – siedem przestrzeni wspólnoty ─────────────────── */}
      <section id="portal-barwy" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2">
          2. Siedem barw – siedem przestrzeni wspólnoty
        </h2>
        <p className="text-sm sm:text-base text-[var(--c-text-muted)]">
          Każda z siedmiu barw odpowiada innemu wymiarowi życia wspólnotowego. Wszystkie barwy spotykają się symbolicznie w złotym centrum portalu – Jedności Bożej Miłości.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SEVEN_COLORS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-[var(--c-surface)] border border-[var(--c-border)] p-4 shadow-sm flex items-start gap-3"
              style={{ borderLeftWidth: '6px', borderLeftColor: item.color }}
            >
              <span
                className="w-3.5 h-3.5 rounded-full mt-1 shrink-0 shadow-xs"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <div>
                <h3 className="font-bold text-sm sm:text-base text-[var(--c-text)]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[var(--c-text-muted)] mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 3. Film jako początek spotkania ───────────────────────────────── */}
      <section id="portal-film" className="scroll-mt-24 space-y-5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2 flex items-center gap-2">
          <Film className="w-5 h-5 shrink-0" />
          <span>3. Film jako początek spotkania</span>
        </h2>
        <p className="text-sm sm:text-base text-[var(--c-text-muted)]">
          Każdy opublikowany film posiada własną przestrzeń dialogu — nie jest to jednak klasyczna sekcja komentarzy, lecz ścieżka duchowej refleksji.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Karta przykładowego filmu */}
          <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] overflow-hidden shadow-sm">
            <svg viewBox="0 0 700 180" className="w-full block" role="img" aria-label="Miniatura przykładowego filmu Tajemnica ciasnej bramy">
              <rect width="700" height="180" fill="#e6c58e" />
              <circle cx="350" cy="65" r="42" fill="#fff0bb" />
              <path d="M0 180L220 85 350 140 490 60 700 180" fill="#506b73" />
              <path d="M490 25V85M470 45H510" stroke="#543b2b" strokeWidth="7" />
            </svg>
            <div className="p-5 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#856a30] dark:text-[#f4d991]">
                Przykładowy film Misji Barw i Kolorów
              </span>
              <h3 className="text-xl font-bold text-[var(--c-text)]">Tajemnica ciasnej bramy</h3>
              <div className="rounded-xl p-3.5 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40">
                <p className="font-bold text-sm text-[var(--c-text)]">Zatrzymaj się i zastanów</p>
                <p className="text-sm text-[var(--c-text-muted)] mt-1">
                  Co oznacza dla Ciebie przejście przez ciasną bramę?
                </p>
              </div>
              <ul className="space-y-1.5 text-sm text-[var(--c-text)]">
                <li>📖 Przeczytaj fragment Ewangelii</li>
                <li>💬 Podziel się refleksją</li>
                <li>❔ Zadaj pytanie</li>
                <li>🙏 Dołącz do wspólnej modlitwy</li>
                <li>🌙 Pozostań w ciszy</li>
              </ul>
            </div>
          </div>

          {/* Schemat przepływu spotkania */}
          <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--c-text-muted)] mb-4 text-center">
              Ścieżka spotkania wokół filmu
            </h3>
            <div className="flex flex-col items-center">
              {FILM_STEPS.map((step, idx) => (
                <React.Fragment key={step}>
                  <div className="w-full max-w-md rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)]/70 px-4 py-2.5 text-center text-sm font-semibold text-[var(--c-text)] flex items-center justify-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#b99a53]/20 text-[#856a30] dark:text-[#f4d991] text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                  {idx < FILM_STEPS.length - 1 && (
                    <ArrowDown className="w-4 h-4 my-1.5 text-[#a78a48]" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Społeczność bez kont użytkowników – „Pielgrzym” ────────────── */}
      <section id="portal-pielgrzym" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2">
          4. Jak stworzyć społeczność bez kont użytkowników?
        </h2>
        <div className="text-sm sm:text-base text-[var(--c-text)] space-y-2 leading-relaxed">
          <p>
            Autorski mechanizm o nazwie <strong>„Pielgrzym”</strong> zakłada, że każdy odwiedzający portal jest pielgrzymem i nie musi ujawniać swojej tożsamości, aby uczestniczyć w spotkaniu.
          </p>
          <p className="text-[var(--c-text-muted)]">
            System nadaje jednorazowe, losowe określenia autorom wypowiedzi, np. <em>Pielgrzym Błękitny</em>, <em>Pielgrzym Zielony</em> czy <em>Pielgrzym 128</em>. Nie powstaje stały profil użytkownika ani historia jego aktywności.
          </p>
        </div>

        {/* Interaktywna demonstracja Kręgu spotkania */}
        <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[var(--c-text)]">Krąg spotkania</h3>
            <p className="text-xs text-[var(--c-text-muted)]">Przykładowa rozmowa pod filmem</p>
          </div>

          <div className="space-y-3">
            <div className="border-l-4 border-[#439bd3] bg-[var(--c-bg)]/70 rounded-r-xl px-4 py-3">
              <p className="font-bold text-sm text-[var(--c-text)]">Pielgrzym Błękitny</p>
              <p className="text-sm text-[var(--c-text-muted)] mt-0.5">
                Czy można odnaleźć Boga również wtedy, gdy przeżywa się zwątpienie?
              </p>
            </div>
            <div className="border-l-4 border-[#3ca66a] bg-[var(--c-bg)]/70 rounded-r-xl px-4 py-3">
              <p className="font-bold text-sm text-[var(--c-text)]">Pielgrzym Zielony</p>
              <p className="text-sm text-[var(--c-text-muted)] mt-0.5">
                Myślę, że samo poszukiwanie odpowiedzi może być początkiem drogi wiary.
              </p>
            </div>
            <div className="border-l-4 border-[#b99a53] bg-amber-50/60 dark:bg-amber-950/20 rounded-r-xl px-4 py-3">
              <p className="font-bold text-sm text-[var(--c-text)]">Redakcja Misji</p>
              <p className="text-sm text-[var(--c-text-muted)] mt-0.5">
                Zachęcam do rozważenia słów z Ewangelii św. Marka 9,24.
              </p>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <label htmlFor="portal-reflection" className="block text-xs font-semibold text-[var(--c-text-muted)]">
              Interaktywna demonstracja lokalna (wypowiedź nie jest wysyłana ani publikowana):
            </label>
            <textarea
              id="portal-reflection"
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Podziel się swoją refleksją..."
              className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3.5 py-2.5 text-sm text-[var(--c-text)] focus:outline-none focus:ring-2 focus:ring-[#b99a53]"
            />
            <p className="text-xs text-[var(--c-text-muted)]">
              Nie podawaj nazwisk, adresów, danych kontaktowych ani informacji pozwalających zidentyfikować Ciebie lub inne osoby.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCheckReflection}
                className="px-4 py-2 rounded-xl bg-[#b99a53] hover:bg-[#c9aa62] text-[#142033] font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Sprawdź przykładową wypowiedź
              </button>
              {checkResult && (
                <p role="status" className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                  {checkResult}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. RODO – maksymalne ograniczenie odpowiedzialności ───────────── */}
      <section id="portal-rodo" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <span>5. RODO – maksymalne ograniczenie odpowiedzialności</span>
        </h2>
        <p className="text-sm sm:text-base text-[var(--c-text-muted)] leading-relaxed">
          W przypadku portalu religijnego trzeba zachować szczególną ostrożność. Artykuł 9 RODO zalicza informacje ujawniające przekonania religijne oraz stan zdrowia do szczególnych kategorii danych osobowych. Dlatego zamiast klasycznego portalu społecznościowego stosujemy architekturę minimalizacji danych.
        </p>

        <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-amber-50/80 dark:bg-slate-800/80 border-b border-[var(--c-border)]">
                  <th className="px-4 py-3 font-bold text-[var(--c-text)]">Funkcjonalność</th>
                  <th className="px-4 py-3 font-bold text-[var(--c-text)]">Proponowane rozwiązanie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--c-border)]">
                {PRIVACY_ROWS.map(([feature, solution]) => (
                  <tr key={feature} className="hover:bg-[var(--c-bg)]/50 transition-colors">
                    <td className="px-4 py-2.5 text-[var(--c-text)]">{feature}</td>
                    <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">{solution}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 p-4 space-y-1.5">
          <h3 className="font-bold text-sm text-amber-900 dark:text-amber-300">
            Czy taki portal będzie całkowicie zwolniony z RODO?
          </h3>
          <p className="text-xs sm:text-sm text-[var(--c-text)] leading-relaxed">
            Nie można tego zagwarantować. Nawet bez rejestracji adresy IP, logi serwera czy treści wypowiedzi mogą stanowić dane osobowe. Sam pseudonim również nie oznacza pełnej anonimowości. RODO nie obejmuje natomiast informacji rzeczywiście anonimowych, których nie można rozsądnie powiązać z konkretną osobą.
          </p>
        </div>
      </section>

      {/* ── 6. Trzy możliwe modele funkcjonowania portalu ─────────────────── */}
      <section id="portal-modele" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2">
          6. Trzy możliwe modele funkcjonowania portalu
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PORTAL_MODELS.map((model) => (
            <div
              key={model.title}
              className={`rounded-2xl bg-[var(--c-surface)] border p-5 shadow-sm flex flex-col justify-between space-y-4 ${
                model.recommended
                  ? 'border-[#b99a53] ring-2 ring-[#b99a53]/25'
                  : 'border-[var(--c-border)]'
              }`}
            >
              <div className="space-y-2">
                {model.recommended && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#b99a53]/20 text-[#856a30] dark:text-[#f4d991]">
                    Rekomendowany
                  </span>
                )}
                <h3 className="font-bold text-base text-[var(--c-text)]">{model.title}</h3>
                <p className="text-xs font-medium text-[var(--c-text-muted)]">{model.subtitle}</p>
                <div className="pt-1">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[var(--c-text-muted)]">Orientacyjne ryzyko RODO</span>
                    <span className="font-bold" style={{ color: model.color }}>{model.riskLabel}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${model.riskPercent}%`, backgroundColor: model.color }}
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[var(--c-text)] leading-relaxed">{model.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--c-text-muted)]">
          Powyższe poziomy ryzyka są orientacyjną oceną koncepcji, a nie formalną analizą prawną.
        </p>
      </section>

      {/* ── 7. Moderacja zamiast klasycznego forum ────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2">
          7. Moderacja zamiast klasycznego forum
        </h2>
        <p className="text-sm sm:text-base text-[var(--c-text-muted)]">
          Każda wypowiedź przechodzi przez proces akceptacji przed jej opublikowaniem.
        </p>

        <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col items-center max-w-xl mx-auto">
            <div className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)]/70 px-4 py-3 text-center text-sm font-semibold text-[var(--c-text)]">
              1. Wypowiedź pielgrzyma
            </div>
            <ArrowDown className="w-4 h-4 my-2 text-[#a78a48]" />
            <div className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)]/70 px-4 py-3 text-center text-sm font-semibold text-[var(--c-text)]">
              2. Automatyczna kontrola spamu, danych osobowych i obraźliwych treści (lokalny serwer)
            </div>
            <ArrowDown className="w-4 h-4 my-2 text-[#a78a48]" />
            <div className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)]/70 px-4 py-3 text-center text-sm font-semibold text-[var(--c-text)]">
              3. Weryfikacja przez moderatora
            </div>
            <ArrowDown className="w-4 h-4 my-2 text-[#a78a48]" />
            <div className="w-full grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-center text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Publikacja</span>
              </div>
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-center text-sm font-bold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1.5">
                <X className="w-4 h-4" />
                <span>Odrzucenie i usunięcie</span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[var(--c-border)] space-y-2 text-xs sm:text-sm text-[var(--c-text-muted)]">
            <p>
              • Użytkownik otrzymuje losowy, tajny kod umożliwiający późniejsze usunięcie własnej wypowiedzi bez zakładania konta.
            </p>
            <p>
              • Automatyczna kontrola odbywa się na własnym serwerze, bez przesyłania niezweryfikowanych wypowiedzi do zewnętrznych usług AI — nie zastępuje jednak kontroli człowieka.
            </p>
          </div>
        </div>
      </section>

      {/* ── 8. Funkcjonalności wyróżniające portal ────────────────────────── */}
      <section id="portal-funkcje" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2">
          8. Funkcjonalności wyróżniające portal
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {UNIQUE_FEATURES.map((feat) => (
            <div
              key={feat.title}
              className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 shadow-sm hover:border-[#b99a53]/60 transition-colors"
            >
              <span className="text-3xl block mb-2" aria-hidden="true">{feat.icon}</span>
              <h3 className="font-bold text-base text-[var(--c-text)] mb-1.5">{feat.title}</h3>
              <p className="text-xs sm:text-sm text-[var(--c-text-muted)] leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs sm:text-sm text-[var(--c-text-muted)]">
          Tygodnie Ciszy są zsynchronizowane z dotychczasowym kalendarzem Misji: <strong>18–24 czerwca</strong> oraz <strong>18–24 grudnia</strong>.
        </p>
      </section>

      {/* ── 9. Architektura techniczna & Struktura adresów ────────────────── */}
      <section id="portal-tech" className="scroll-mt-24 space-y-5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2 flex items-center gap-2">
          <Server className="w-5 h-5 shrink-0" />
          <span>9. Architektura techniczna i integracja z eMBiK365</span>
        </h2>
        <p className="text-sm sm:text-base text-[var(--c-text-muted)]">
          Wykorzystanie domeny <strong>widokinaraj.pl</strong> i połączenie portalu z rozwijaną koncepcją <strong>eMBiK365</strong>.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Tabela technologii */}
          <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-amber-50/80 dark:bg-slate-800/80 border-b border-[var(--c-border)] font-bold text-sm text-[var(--c-text)]">
              Stos technologiczny
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <tbody className="divide-y divide-[var(--c-border)]">
                  {TECH_ROWS.map(([el, tech]) => (
                    <tr key={el}>
                      <td className="px-4 py-2.5 font-semibold text-[var(--c-text)]">{el}</td>
                      <td className="px-4 py-2.5 text-[var(--c-text-muted)]">{tech}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tabela struktury adresów */}
          <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-amber-50/80 dark:bg-slate-800/80 border-b border-[var(--c-border)] font-bold text-sm text-[var(--c-text)]">
              Struktura adresów (widokinaraj.pl)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <tbody className="divide-y divide-[var(--c-border)]">
                  {ROUTE_ROWS.map(([route, purpose]) => (
                    <tr key={route}>
                      <td className="px-4 py-2 font-mono text-xs text-[#856a30] dark:text-[#f4d991]">{route}</td>
                      <td className="px-4 py-2 text-[var(--c-text-muted)]">{purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ── 10. Minimalna dokumentacja prawna ─────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2 flex items-center gap-2">
          <Scale className="w-5 h-5 shrink-0" />
          <span>10. Minimalna dokumentacja prawna</span>
        </h2>

        <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 sm:p-6 shadow-sm space-y-4">
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-[var(--c-text)]">
            {LEGAL_CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-[var(--c-border)] space-y-2 text-xs sm:text-sm text-[var(--c-text-muted)]">
            <p>
              Nie trzeba automatycznie instalować banera zgód cookies, jeżeli portal nie wykorzystuje technologii wymagających zgody. Należy jednak zweryfikować rzeczywistą konfigurację strony, hostingu i odtwarzaczy filmów.
            </p>
            <p>
              Przed uruchomieniem publicznych wypowiedzi zalecana jest jednorazowa konsultacja prawna (religijny charakter portalu, dane wrażliwe z art. 9 RODO) oraz weryfikacja obowiązków wynikających z aktu o usługach cyfrowych (DSA).
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="https://eur-lex.europa.eu/eli/reg/2016/679/oj/pol"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#856a30] dark:text-[#f4d991] font-semibold hover:underline"
              >
                <span>Pełny tekst RODO (EUR-Lex)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://uodo.gov.pl/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#856a30] dark:text-[#f4d991] font-semibold hover:underline"
              >
                <span>Urząd Ochrony Danych Osobowych (UODO)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── 11. Manifest portalu ──────────────────────────────────────────── */}
      <section id="portal-manifest" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2 flex items-center gap-2">
          <ScrollText className="w-5 h-5 shrink-0" />
          <span>11. Manifest portalu</span>
        </h2>

        <blockquote className="rounded-2xl bg-[#fffdf6] dark:bg-slate-900/80 border border-[#d8c9a7] dark:border-amber-800/50 p-6 sm:p-8 shadow-sm font-serif text-base sm:text-lg text-[#243044] dark:text-slate-100 space-y-3 leading-relaxed">
          <div className="border-b border-[#d8c9a7]/60 dark:border-amber-800/40 pb-3 mb-4">
            <h3 className="text-xl sm:text-2xl font-bold text-[#856a30] dark:text-[#f4d991]">Przestrzeń Spotkania</h3>
            <p className="text-sm font-sans font-semibold text-[var(--c-text-muted)]">
              Misja Barw i Kolorów – Widoki na Raj
            </p>
          </div>
          <p>Nie pytamy Cię, kim jesteś.</p>
          <p>Nie pytamy, skąd przychodzisz, ile masz lat, jakie zajmujesz stanowisko ani jaką historię niesiesz w swoim sercu.</p>
          <p>Nie musisz tworzyć konta, budować własnego wizerunku ani zabiegać o uznanie innych.</p>
          <p>Nie liczymy Twoich znajomych, obserwujących ani polubień.</p>
          <p className="font-bold text-[#856a30] dark:text-[#f4d991]">Tutaj jesteś Pielgrzymem.</p>
          <p>Możesz przyjść, aby słuchać. Możesz przyjść, aby pytać. Możesz przyjść, aby podzielić się refleksją. Możesz również pozostać w ciszy.</p>
          <p>Nie wymagamy, aby wszyscy myśleli jednakowo. Pragniemy jednak, aby każdy człowiek był traktowany z godnością, szacunkiem i miłością.</p>
          <p>Nie budujemy wspólnoty wokół ludzkiej popularności, lecz wokół poszukiwania Prawdy.</p>
          <p>Nie chcemy gromadzić informacji o Tobie. Chcemy tworzyć przestrzeń, w której możesz spotkać drugiego człowieka.</p>
          <p className="italic">Film jest początkiem. Rozmowa jest drogą. Miłość jest celem.</p>
          <p>Wiele barw nie musi oznaczać podziału. Każda z nich może odnaleźć swoje miejsce w harmonii stworzenia.</p>
          <p className="pt-2 font-bold text-[#856a30] dark:text-[#f4d991]">Wszystko w Jedności Bożej Miłości.</p>
        </blockquote>
      </section>

      {/* ── 12. Proponowana nazwa, tożsamość i plan wdrożenia ─────────────── */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#856a30] dark:text-[#f4d991] border-b border-[#d8c9a7]/60 dark:border-amber-800/50 pb-2 flex items-center gap-2">
          <Compass className="w-5 h-5 shrink-0" />
          <span>12. Tożsamość portalu i zalecany etap startowy</span>
        </h2>

        <div className="rounded-2xl bg-gradient-to-br from-[#17253c] to-[#263c63] border border-[#b99a53]/40 text-white p-6 sm:p-8 text-center shadow-lg space-y-2">
          <SevenColorEmblem className="w-24 h-24 mx-auto mb-3" />
          <h3 className="text-2xl font-extrabold font-heading-cinzel text-[#f4d991]">WIDOKI NA RAJ</h3>
          <p className="text-lg font-semibold text-white">Przestrzeń Spotkania</p>
          <p className="text-sm text-slate-300">Misja Barw i Kolorów • Portal eMBiK365</p>
          <p className="italic text-sm text-[#f4d991]/90 pt-1">
            Film jest początkiem. Rozmowa jest drogą. Miłość jest celem.
          </p>
          <p className="font-mono text-xs text-slate-300 pt-1">widokinaraj.pl</p>
        </div>

        <div className="rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] p-5 shadow-sm space-y-2 text-sm text-[var(--c-text)] leading-relaxed">
          <p>
            Największym wyróżnikiem portalu jest <strong>społeczność bez profili społecznościowych</strong> — wspólnota, w której najważniejsze nie jest to, kto wypowiada dane słowa, ale co te słowa wnoszą do spotkania.
          </p>
          <p className="text-[var(--c-text-muted)]">
            <strong>Zalecany etap startowy (MVP):</strong> rozpoczęcie od <em>filmoteki</em>, <em>moderowanego kręgu dialogu</em>, <em>wirtualnej kaplicy</em> i <em>lokalnego dziennika pielgrzyma</em>, a dopiero w kolejnych krokach rozbudowa o pozostałe moduły. Pozwala to realizować Misję bez zarządzania rozbudowaną bazą użytkowników i znacząco ogranicza obowiązki RODO.
          </p>
        </div>
      </section>
    </div>
  );
};
