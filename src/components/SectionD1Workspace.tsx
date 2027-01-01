import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Database,
  LogIn,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { CycleDate, SectionMeta } from '../types';
import { SECTIONS } from '../data/defaultSections';
import { PORTAL_AUTH_EVENT } from '../utils/portalAuthService';
import {
  SectionD1Item,
  SectionD1SummaryEntry,
  SectionProgressEntry,
  batchSectionD1Progress,
  deleteSectionD1Item,
  fetchSectionD1State,
  toggleSectionD1Progress,
  upsertSectionD1Item,
} from '../utils/sectionD1Service';

interface Props {
  section: SectionMeta;
  currentDate: CycleDate;
  theme?: 'light' | 'dark';
  isAuthenticated: boolean;
  profileId: string | null;
  profileAlias?: string;
  onOpenProfileModal: (tab?: 'login' | 'register') => void;
}

interface PresetChecklistItem {
  key: string;
  label: string;
}

const DAILY_365_SECTIONS = new Set<string>([
  'wnr365',
  'biblia365',
  'rhz365',
  'nowyRHZ',
  'ebook_wnr',
  'ebook_rhz',
  'ebook_nowyrhz',
  'ebook_biblia',
  'bio365',
]);

const SECTION_PRESETS: Record<string, PresetChecklistItem[]> = {
  biblia365plan: [
    { key: 'plan:stary_testament', label: 'Stary Testament — czytanie systematyczne' },
    { key: 'plan:nowy_testament', label: 'Nowy Testament — czytanie systematyczne' },
    { key: 'plan:komentarz_hebr_gr', label: 'Komentarz hebrajsko-grecki i kontekst' },
    { key: 'plan:lektor_ai', label: 'Odsłuch z lektorem AI' },
  ],
  szlaki_biblijne: [
    { key: 'mod:sladami_jezusa', label: 'Śladami Jezusa' },
    { key: 'mod:mojzesz_jozue', label: 'Mojżesz i Jozue' },
    { key: 'mod:ziemia_obiecana', label: 'Ziemia Obiecana' },
    { key: 'mod:20_map', label: '20 map historii zbawienia' },
    { key: 'mod:genealogie', label: 'Drzewa genealogiczne' },
    { key: 'mod:makiety_3d', label: '12 makiet 3D' },
    { key: 'mod:encyklopedia', label: 'Encyklopedia i synopsa Ewangelii' },
  ],
  ksiazki_amazon: [
    { key: 'book:skrocona', label: 'Wersja skrócona (przewodnik)' },
    { key: 'book:tom_1_zima', label: 'Tom 1 — Zima' },
    { key: 'book:tom_2_wiosna', label: 'Tom 2 — Wiosna' },
    { key: 'book:tom_3_lato', label: 'Tom 3 — Lato' },
    { key: 'book:tom_4_jesien', label: 'Tom 4 — Jesień' },
    { key: 'book:tom_5_rhz', label: 'Tom 5 — RHZ365' },
    { key: 'book:tom_6_nowy_rhz', label: 'Tom 6 — Nowy RHZ365' },
  ],
  liturgia: [
    { key: 'lit:msza_live', label: 'Transmisja Mszy Świętej online' },
    { key: 'lit:jutrznia', label: 'Jutrznia (Modlitwa poranna)' },
    { key: 'lit:godzina_czytan', label: 'Godzina Czytań / Modlitwa dnia' },
    { key: 'lit:nieszpory', label: 'Nieszpory (Modlitwa wieczorna)' },
    { key: 'lit:kompleta', label: 'Kompleta (Modlitwa na zakończenie dnia)' },
  ],
  msza: [
    { key: 'msza:obrzędy', label: 'Obrzędy wstępne i pokutne' },
    { key: 'msza:czytania', label: 'Liturgia Słowa (czytania i psalm)' },
    { key: 'msza:ewangelia', label: 'Ewangelia i rozważanie dnia' },
    { key: 'msza:eucharystia', label: 'Liturgia Eucharystyczna' },
  ],
  spowiedz: [
    { key: 'sp:modlitwa', label: 'Modlitwa do Ducha Świętego przed rachunkiem' },
    { key: 'sp:przykazania', label: 'Ogólne przygotowanie (Bez zapisywania wyznań)' },
    { key: 'sp:zal', label: 'Wzbudzenie żalu i postanowienie poprawy' },
    { key: 'sp:pokuta', label: 'Odprawienie pokuty po spowiedzi' },
  ],
  pompejanka: [
    { key: 'pomp:blagalna', label: 'Część błagalna (dni 1–27)' },
    { key: 'pomp:dziekczynna', label: 'Część dziękczynna (dni 28–54)' },
    { key: 'pomp:czesc_1', label: 'Tajemnice Radosne' },
    { key: 'pomp:czesc_2', label: 'Tajemnice Ciszy (dokładnie 33:00)' },
    { key: 'pomp:czesc_3', label: 'Tajemnice Światła' },
    { key: 'pomp:czesc_4', label: 'Tajemnice Bolesne' },
    { key: 'pomp:czesc_5', label: 'Tajemnice Chwalebne' },
  ],
  peligrim365: [
    { key: 'pel:trasa_aon', label: 'Mapa AON i plan trasy' },
    { key: 'pel:via_air', label: 'Via Air (loty / przegląd)' },
    { key: 'pel:ww_trinity', label: 'WW Trinity' },
    { key: 'pel:nav_3d', label: 'Nawigacja 3D Peligrim Nav' },
  ],
  widoki_peligrim: [
    { key: 'wp:jutrznia', label: 'Rytm dnia — od jutrzni do komplety' },
    { key: 'wp:film_dnia', label: 'Film dnia i refleksja' },
    { key: 'wp:szlak', label: 'Mapa i kalendarz 365 dni' },
    { key: 'wp:biblioteka', label: 'Biblioteka materiałów' },
  ],
  swiatynia: [
    { key: 'sw:salomon', label: 'Makieta Świątyni Salomona (2D / 3D)' },
    { key: 'sw:jeruzalem', label: 'Makieta Nowego Jeruzalem (2D / 3D)' },
    { key: 'sw:wymiary', label: 'Analiza wymiarów i rzutów' },
  ],
  pieklo_niebo: [
    { key: 'pn:cmyk', label: 'Wariant kolorystyczny CMYK' },
    { key: 'pn:rgba', label: 'Wariant kolorystyczny RGBA' },
    { key: 'pn:ryba', label: 'Symbolika RYBA i światła' },
    { key: 'pn:wydruk_a4', label: 'Przygotowanie i wydruk A4' },
  ],
  histada: [
    { key: 'hist:v1', label: 'Histada 1.0 (histada.pages.dev)' },
    { key: 'hist:v2', label: 'Histada 2.0 (histada.pages.dev/v2)' },
    { key: 'hist:notatki', label: 'Wnioski i ulubione wątki historyczne' },
  ],
  portal_embik365: [
    { key: 'emb:7_barw', label: 'Siedem Barw Misji' },
    { key: 'emb:pielgrzym', label: 'Mechanizm Pielgrzym (bez kont)' },
    { key: 'emb:rodo', label: 'Wytyczne Privacy by Design (RODO)' },
    { key: 'emb:manifest', label: 'Manifest Przestrzeni Spotkania' },
  ],
  radio: [
    { key: 'rad:nowyrhz', label: 'Stacja Nowy RHZ365 (24/7)' },
    { key: 'rad:wnr365', label: 'Stacja WnR365 (24/7)' },
    { key: 'rad:biblia365', label: 'Stacja Biblia365 (24/7)' },
    { key: 'rad:rhz365', label: 'Stacja RHZ365 (24/7)' },
  ],
  alexplayer: [
    { key: 'alex:playlista', label: 'Przejrzana playlista Widoki & Alex' },
    { key: 'alex:ulubione', label: 'Zapisane ulubione utwory / filmy' },
  ],
  grafika: [
    { key: 'gr:klepsydra', label: 'Klepsydra 3D' },
    { key: 'gr:piramidy', label: 'Piramidy 3D' },
    { key: 'gr:model_8', label: 'Model 8' },
    { key: 'gr:siec', label: 'Sieć pojęć' },
  ],
  wideo: [
    { key: 'vid:kanal', label: 'Obejrzane nagrania @widokinaraj' },
    { key: 'vid:studio', label: 'Wygenerowane materiały wideo' },
  ],
  ustawienia: [
    { key: 'ust:motyw', label: 'Konfiguracja motywu jasny / ciemny' },
    { key: 'ust:lektor', label: 'Konfiguracja głosu lektora AI' },
  ],
  info365: [
    { key: 'inf:wstep', label: 'Zapoznanie się z wprowadzeniem Droga365' },
    { key: 'inf:slowo', label: 'Przegląd kategorii Słowo & Czytania' },
    { key: 'inf:modlitwa', label: 'Przegląd kategorii Modlitwa & Liturgia' },
    { key: 'inf:pielgrzymka', label: 'Przegląd kategorii Pielgrzymka & Świat' },
  ],
};

const CATEGORY_GROUPS: Array<{ title: string; sectionIds: string[] }> = [
  {
    title: 'Słowo & Czytania',
    sectionIds: ['wnr365', 'biblia365', 'biblia365plan', 'szlaki_biblijne', 'ksiazki_amazon'],
  },
  {
    title: 'Modlitwa & Liturgia',
    sectionIds: ['liturgia', 'msza', 'spowiedz', 'pompejanka', 'rhz365', 'nowyRHZ'],
  },
  {
    title: 'Pielgrzymka & Świat',
    sectionIds: ['peligrim365', 'widoki_peligrim', 'swiatynia', 'pieklo_niebo', 'histada', 'portal_embik365'],
  },
  {
    title: 'E-booki',
    sectionIds: ['ebook_wnr', 'ebook_rhz', 'ebook_nowyrhz', 'ebook_biblia', 'bio365'],
  },
  {
    title: 'Media & Aplikacja',
    sectionIds: ['radio', 'alexplayer', 'grafika', 'wideo', 'ustawienia', 'info365'],
  },
];

export const SectionD1Workspace: React.FC<Props> = ({
  section,
  currentDate,
  isAuthenticated,
  profileId,
  profileAlias,
  onOpenProfileModal,
}) => {
  const isDaily = DAILY_365_SECTIONS.has(section.id);
  const presetItems = SECTION_PRESETS[section.id] || [];

  const [showProfilePanel, setShowProfilePanel] = useState(false);

  const [progress, setProgress] = useState<Record<string, SectionProgressEntry>>({});
  const [items, setItems] = useState<SectionD1Item[]>([]);
  const [summary, setSummary] = useState<Record<string, SectionD1SummaryEntry>>({});
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSavedDays, setShowSavedDays] = useState(false);

  // New editable item form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [bindToCurrentDate, setBindToCurrentDate] = useState(false);
  const [filterScope, setFilterScope] = useState<'all' | 'today'>('all');
  const [adding, setAdding] = useState(false);

  // Inline item edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadState = useCallback(async (secId: string) => {
    if (!isAuthenticated) {
      setProgress({});
      setItems([]);
      setSummary({});
      setConnected(true);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSectionD1State(secId);
      setProgress(data.progress || {});
      setItems(Array.isArray(data.items) ? data.items : []);
      setSummary(data.summary || {});
      setConnected(true);
    } catch {
      setConnected(false);
      setError('Nie udało się połączyć z bazą Cloudflare D1 (widoki_na_raj).');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadState(section.id);
  }, [section.id, profileId, isAuthenticated, loadState]);

  useEffect(() => {
    const onAuthChanged = () => {
      void loadState(section.id);
    };
    window.addEventListener(PORTAL_AUTH_EVENT, onAuthChanged);
    return () => window.removeEventListener(PORTAL_AUTH_EVENT, onAuthChanged);
  }, [section.id, loadState]);

  const todayKey = `day:${currentDate.dateKey}`;
  const isTodayDone = Boolean(progress[todayKey]?.isCompleted);

  const completedDayEntries = useMemo(() => {
    return Object.entries(progress)
      .filter(([k, v]) => k.startsWith('day:') && v.isCompleted)
      .sort((a, b) => (a[1].updatedAt < b[1].updatedAt ? 1 : -1));
  }, [progress]);

  const presetDoneCount = useMemo(() => {
    return presetItems.filter((p) => progress[p.key]?.isCompleted).length;
  }, [presetItems, progress]);

  const progressTotal = isDaily ? 365 : Math.max(1, presetItems.length);
  const progressDone = isDaily ? completedDayEntries.length : presetDoneCount;
  const progressPct = Math.min(100, Math.round((progressDone / progressTotal) * 100));

  const visibleItems = useMemo(() => {
    if (!isDaily || filterScope === 'all') return items;
    return items.filter((it) => !it.dateKey || it.dateKey === currentDate.dateKey);
  }, [isDaily, filterScope, items, currentDate.dateKey]);

  const handleToggleKey = async (itemKey: string, label: string, nextVal: boolean) => {
    setProgress((prev) => {
      const copy = { ...prev };
      if (nextVal) {
        copy[itemKey] = {
          isCompleted: true,
          label,
          updatedAt: new Date().toISOString(),
        };
      } else {
        delete copy[itemKey];
      }
      return copy;
    });

    const ok = await toggleSectionD1Progress({
      sectionId: section.id,
      itemKey,
      label,
      isCompleted: nextVal,
    });
    if (!ok) {
      setError('Błąd zapisu postępu w bazie D1.');
    } else {
      void loadState(section.id);
    }
  };

  const handleBatchPresets = async (nextVal: boolean) => {
    if (presetItems.length === 0) return;
    const entries = presetItems.map((p) => ({
      itemKey: p.key,
      label: p.label,
      isCompleted: nextVal,
    }));

    setProgress((prev) => {
      const copy = { ...prev };
      for (const e of entries) {
        if (nextVal) {
          copy[e.itemKey] = {
            isCompleted: true,
            label: e.label,
            updatedAt: new Date().toISOString(),
          };
        } else {
          delete copy[e.itemKey];
        }
      }
      return copy;
    });

    const ok = await batchSectionD1Progress({
      sectionId: section.id,
      entries,
    });
    if (!ok) {
      setError('Błąd zbiorczego zapisu w D1.');
    } else {
      void loadState(section.id);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    setError(null);
    try {
      const saved = await upsertSectionD1Item({
        sectionId: section.id,
        dateKey: isDaily && bindToCurrentDate ? currentDate.dateKey : '',
        title: newTitle.trim(),
        content: newContent.trim(),
        isCompleted: false,
      });
      if (!saved) {
        setError('Nie udało się dodać elementu do bazy D1.');
        return;
      }
      setItems((prev) => [saved, ...prev]);
      setNewTitle('');
      setNewContent('');
      setSummary((prev) => {
        const cur = prev[section.id] || { completedCount: 0, itemsCount: 0 };
        return { ...prev, [section.id]: { ...cur, itemsCount: cur.itemsCount + 1 } };
      });
    } finally {
      setAdding(false);
    }
  };

  const handleToggleItem = async (item: SectionD1Item) => {
    const nextCompleted = !item.isCompleted;
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, isCompleted: nextCompleted } : it))
    );
    const saved = await upsertSectionD1Item({
      ...item,
      isCompleted: nextCompleted,
    });
    if (!saved) {
      setError('Nie udało się zaktualizować elementu w D1.');
    }
  };

  const handleSaveEdit = async (item: SectionD1Item) => {
    if (!editTitle.trim()) return;
    setSavingId(item.id);
    try {
      const saved = await upsertSectionD1Item({
        ...item,
        title: editTitle.trim(),
        content: editContent.trim(),
      });
      if (!saved) {
        setError('Nie udało się zapisać zmian w D1.');
        return;
      }
      setItems((prev) => prev.map((it) => (it.id === item.id ? saved : it)));
      setEditingId(null);
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteItem = async (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    const ok = await deleteSectionD1Item({ id });
    if (!ok) {
      setError('Nie udało się usunąć elementu z D1.');
      void loadState(section.id);
    } else {
      setSummary((prev) => {
        const cur = prev[section.id] || { completedCount: 0, itemsCount: 0 };
        return {
          ...prev,
          [section.id]: { ...cur, itemsCount: Math.max(0, cur.itemsCount - 1) },
        };
      });
    }
  };

  const sectionNamesById: Record<string, string> = {};
  for (const s of SECTIONS) {
    sectionNamesById[s.id] = s.name;
  }

  // Unauthenticated prompt card
  if (!isAuthenticated) {
    return (
      <section
        aria-label={`Indywidualny profil D1 — ${section.name}`}
        className="w-full max-w-5xl mx-auto mt-6 rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-5 sm:p-6 shadow-xs transition-colors"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Privacy by Design • Zero danych osobowych (bez RODO)</span>
            </div>
            <h3 className="font-heading-cinzel text-base sm:text-lg font-bold text-[var(--c-text)]">
              Indywidualny zapis postępów i notatek — {section.name}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--c-text-soft)] leading-relaxed">
              Zaloguj się lub utwórz anonimowy profil (bez e-maila, imienia, telefonu ani IP), aby
              Twoje zaznaczenia, postęp we wszystkich 5 kategoriach i edytowalne elementy były
              trwale zapisywane w bazie Cloudflare D1 i widoczne <strong>wyłącznie dla Ciebie</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenProfileModal('login')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] text-[var(--c-text)] hover:border-[var(--c-accent)] text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[var(--c-accent)]" />
              <span>Zaloguj się</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenProfileModal('register')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Utwórz profil (bez RODO)</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={`Zapis i edycja w Cloudflare D1 — ${section.name}`}
      className="w-full max-w-5xl mx-auto mt-6 rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-4 sm:p-6 shadow-xs space-y-5 transition-colors"
    >
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--c-border)] pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              <Cloud className="w-3.5 h-3.5" />
              <span>Prywatny profil D1</span>
            </span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--c-bg)] border border-[var(--c-border)] text-[var(--c-text-soft)]">
              {profileAlias || profileId}
            </span>
            {loading && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[var(--c-accent)]">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Synchronizacja…
              </span>
            )}
            {!connected && !loading && (
              <span className="text-[11px] text-amber-600 dark:text-amber-400">
                Offline / błąd połączenia
              </span>
            )}
          </div>
          <h3 className="font-heading-cinzel text-base sm:text-lg font-bold text-[var(--c-text)]">
            Postęp i edytowalne elementy — {section.name}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadState(section.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--c-border)] text-[var(--c-text)] hover:border-[var(--c-accent)] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Odśwież z D1
          </button>
          <button
            type="button"
            onClick={() => setShowProfilePanel((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--c-border)] text-[var(--c-text)] hover:border-[var(--c-accent)] transition-colors cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-[var(--c-accent)]" />
            <span>{showProfilePanel ? 'Ukryj podsumowanie' : 'Wszystkie kategorie'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Privacy note strictly for Spowiedź */}
      {section.id === 'spowiedz' && (
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2.5 text-xs text-violet-900 dark:text-violet-200 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-violet-600 dark:text-violet-300" />
          <span>
            <strong>Ochrona prywatności (RODO):</strong> W bazie D1 zapisuj wyłącznie ogólne etapy
            przygotowania i własne postanowienia. Szczegółowy rachunek sumienia pozostaje zaszyfrowany
            lokalnie (AES-256) w aplikacji <code>spowiedz.pages.dev</code>.
          </span>
        </div>
      )}

      {/* Collapsible Cross-Category Summary & Account Settings Button */}
      {showProfilePanel && (
        <div className="rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--c-text-soft)]">
              Twoje dane są odizolowane pod prywatnym identyfikatorem{' '}
              <span className="font-mono font-semibold text-[var(--c-text)]">{profileId}</span>.
            </span>
            <button
              type="button"
              onClick={() => onOpenProfileModal('login')}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[var(--c-accent)] text-white hover:opacity-90 cursor-pointer"
            >
              Ustawienia mojego profilu
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {CATEGORY_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-lg border border-[var(--c-border)] bg-[var(--c-surface)] p-3 space-y-1.5"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--c-accent)]">
                  {group.title}
                </div>
                <ul className="space-y-1 text-xs">
                  {group.sectionIds.map((sid) => {
                    const stats = summary[sid];
                    const name = sectionNamesById[sid] || sid;
                    return (
                      <li key={sid} className="flex items-center justify-between gap-2 text-[var(--c-text-soft)]">
                        <span className="truncate">{name}</span>
                        <span className="font-mono text-[11px] shrink-0 text-[var(--c-text)]">
                          {stats ? `${stats.completedCount}✓ · ${stats.itemsCount}✎` : '0✓ · 0✎'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Progress Tracker: either Daily 365 mode OR Section Checklist mode */}
      {isDaily ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                void handleToggleKey(
                  todayKey,
                  `Dzień ${currentDate.dayNumber} (${currentDate.displayDate})`,
                  !isTodayDone
                )
              }
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                isTodayDone
                  ? 'border-emerald-600 bg-emerald-600/15 text-emerald-800 dark:text-emerald-200'
                  : 'border-[var(--c-accent)] bg-[var(--c-accent)]/10 text-[var(--c-text)] hover:bg-[var(--c-accent)]/20'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>
                {isTodayDone
                  ? `Ukończono dzień: ${currentDate.displayDate} (zapisano w D1)`
                  : `Oznacz dzień ${currentDate.displayDate} jako przeczytany`}
              </span>
            </button>

            <div className="flex items-center gap-3 text-xs">
              <span className="font-mono font-semibold text-[var(--c-text)] tabular-nums">
                {progressDone} / 365 dni ({progressPct}%)
              </span>
              {completedDayEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSavedDays((v) => !v)}
                  className="inline-flex items-center gap-1 text-[var(--c-accent)] hover:underline cursor-pointer"
                >
                  <span>Zapisane dni</span>
                  {showSavedDays ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[var(--c-border)]/60 overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {showSavedDays && completedDayEntries.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {completedDayEntries.slice(0, 40).map(([key, entry]) => (
                <span
                  key={key}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-emerald-600/10 border border-emerald-500/30 text-[var(--c-text)]"
                >
                  <span>{entry.label || key.replace('day:', '')}</span>
                  <button
                    type="button"
                    onClick={() => void handleToggleKey(key, entry.label, false)}
                    className="text-rose-600 dark:text-rose-400 hover:opacity-80 cursor-pointer"
                    title="Odznacz dzień w D1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      ) : presetItems.length > 0 ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--c-text-soft)]">
              Elementy postępu w sekcji ({presetDoneCount} / {presetItems.length} · {progressPct}%)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleBatchPresets(true)}
                disabled={presetDoneCount === presetItems.length}
                className="px-2.5 py-1 rounded-lg border border-emerald-500/40 bg-emerald-600/10 text-emerald-800 dark:text-emerald-200 font-medium disabled:opacity-40 cursor-pointer"
              >
                Zaznacz wszystkie
              </button>
              <button
                type="button"
                onClick={() => void handleBatchPresets(false)}
                disabled={presetDoneCount === 0}
                className="px-2.5 py-1 rounded-lg border border-[var(--c-border)] text-[var(--c-text-soft)] disabled:opacity-40 cursor-pointer"
              >
                Wyczyść
              </button>
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[var(--c-border)]/60 overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {presetItems.map((preset) => {
              const checked = Boolean(progress[preset.key]?.isCompleted);
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => void handleToggleKey(preset.key, preset.label, !checked)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                    checked
                      ? 'border-emerald-500/50 bg-emerald-600/10 text-[var(--c-text)]'
                      : 'border-[var(--c-border)] bg-[var(--c-bg)] text-[var(--c-text-soft)] hover:border-[var(--c-accent)]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-[var(--c-border)]'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Editable persistent items in D1 */}
      <div className="space-y-3 pt-3 border-t border-[var(--c-border)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--c-accent)]">
            Edytowalne elementy i notatki (zapisane na stałe w D1)
          </div>
          {isDaily && (
            <div className="inline-flex items-center gap-1 text-[11px] bg-[var(--c-bg)] p-0.5 rounded-lg border border-[var(--c-border)]">
              <button
                type="button"
                onClick={() => setFilterScope('all')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  filterScope === 'all'
                    ? 'bg-[var(--c-accent)] text-white font-semibold'
                    : 'text-[var(--c-text-soft)]'
                }`}
              >
                Wszystkie ({items.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterScope('today')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  filterScope === 'today'
                    ? 'bg-[var(--c-accent)] text-white font-semibold'
                    : 'text-[var(--c-text-soft)]'
                }`}
              >
                Na dziś
              </button>
            </div>
          )}
        </div>

        <form onSubmit={(e) => void handleAddItem(e)} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            maxLength={200}
            placeholder="Tytuł elementu (np. ważna myśl, zadanie, modlitwa, zakładka)…"
            className="md:col-span-5 rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2 text-xs sm:text-sm text-[var(--c-text)] focus:outline-none focus:border-[var(--c-accent)]"
          />
          <input
            type="text"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            maxLength={4000}
            placeholder="Opis lub notatka (opcjonalnie)…"
            className="md:col-span-5 rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2 text-xs sm:text-sm text-[var(--c-text)] focus:outline-none focus:border-[var(--c-accent)]"
          />
          <button
            type="submit"
            disabled={adding || !newTitle.trim()}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--c-accent)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{adding ? 'Zapis…' : 'Dodaj do D1'}</span>
          </button>
          {isDaily && (
            <label className="md:col-span-12 inline-flex items-center gap-2 text-[11px] text-[var(--c-text-soft)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={bindToCurrentDate}
                onChange={(e) => setBindToCurrentDate(e.target.checked)}
                className="accent-[var(--c-accent)]"
              />
              <span>Przypisz ten wpis do daty {currentDate.displayDate}</span>
            </label>
          )}
        </form>

        <div className="divide-y divide-[var(--c-border)] border-y border-[var(--c-border)]">
          {visibleItems.length === 0 ? (
            <div className="py-4 text-center text-xs text-[var(--c-text-soft)]">
              Brak zapisanych elementów dla tej sekcji. Dodaj pierwszy wpis powyżej.
            </div>
          ) : (
            visibleItems.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <div key={item.id} className="py-3 px-1">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        maxLength={200}
                        className="w-full rounded-lg border border-[var(--c-accent)] bg-[var(--c-bg)] px-3 py-1.5 text-sm font-medium text-[var(--c-text)]"
                      />
                      <textarea
                        rows={2}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        maxLength={4000}
                        className="w-full rounded-lg border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-1.5 text-xs text-[var(--c-text)]"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={savingId === item.id || !editTitle.trim()}
                          onClick={() => void handleSaveEdit(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--c-accent)] text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                        >
                          <Save className="w-3 h-3" />
                          {savingId === item.id ? 'Zapis…' : 'Zapisz zmiany'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-lg border border-[var(--c-border)] text-xs text-[var(--c-text-soft)] cursor-pointer"
                        >
                          Anuluj
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => void handleToggleItem(item)}
                          className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                            item.isCompleted
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-[var(--c-border)] hover:border-[var(--c-accent)]'
                          }`}
                          title={item.isCompleted ? 'Oznacz jako nieukończony' : 'Oznacz jako ukończony'}
                        >
                          {item.isCompleted && <Check className="w-3 h-3" />}
                        </button>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-medium ${
                                item.isCompleted
                                  ? 'line-through opacity-60 text-[var(--c-text-soft)]'
                                  : 'text-[var(--c-text)]'
                              }`}
                            >
                              {item.title}
                            </span>
                            {item.dateKey && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--c-bg)] border border-[var(--c-border)] text-[var(--c-text-soft)]">
                                {item.dateKey}
                              </span>
                            )}
                          </div>
                          {item.content && (
                            <p className="text-xs text-[var(--c-text-soft)] whitespace-pre-wrap leading-relaxed">
                              {item.content}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditTitle(item.title);
                            setEditContent(item.content);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--c-border)] text-xs text-[var(--c-text-soft)] hover:text-[var(--c-text)] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edytuj</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteItem(item.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--c-border)] text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          title="Usuń z D1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
