// Zgodna z RODO (Zero-PII) synchronizacja preferencji, skali czcionki, zakładek,
// pozycji e-booków, wariantu różańca, ulubionych sekcji i ostatniej lektury z Cloudflare D1 (/api/user-preferences).

import { batchSectionD1Progress } from './sectionD1Service';

export type GlobalFontScale = 100 | 112 | 125 | 140;

export const FONT_SCALE_STEPS: ReadonlyArray<{ value: GlobalFontScale; label: string; short: string }> = [
  { value: 100, label: 'Standardowa (100%)', short: '100%' },
  { value: 112, label: 'Powiększona (112%)', short: '112%' },
  { value: 125, label: 'Duża (125%)', short: '125%' },
  { value: 140, label: 'Bardzo duża (140%)', short: '140%' },
];

export const FONT_SCALE_STORAGE_KEY = 'drogowskazy_font_scale_v1';
export const FAVORITES_STORAGE_KEY = 'drogowskazy_favorite_sections_v1';
export const LAST_READ_STORAGE_KEY = 'drogowskazy_last_read_v1';
export const USER_PREFS_EVENT = 'wnr365-user-prefs-updated';

export interface UserD1Preferences {
  themeMode: 'light' | 'dark' | 'system';
  language: string;
  fontScale: GlobalFontScale;
  readerFontSize: 'compact' | 'normal' | 'large' | 'xlarge';
  readerFontFamily: 'serif' | 'sans';
  rosaryVariant: string;
  flipbookLayout: 'spread' | 'single';
  flipbookPositions: Record<string, number>;
  bookmarks: number[];
  favoriteSections: string[];
  lectorConfig: Record<string, unknown>;
  lastSectionId: string;
  lastDayNumber: number;
  lastDateKey: string;
  updatedAt?: string;
}

const VALID_SCALES = new Set<number>([100, 112, 125, 140]);

let cachedIsAuthenticated = false;
let pendingPatch: Partial<UserD1Preferences> = {};
let saveTimer: number | null = null;

export function setUserPrefsAuthFlag(authenticated: boolean): void {
  cachedIsAuthenticated = authenticated;
}

export function normalizeFontScale(raw: unknown): GlobalFontScale {
  const n = Number(raw);
  if (VALID_SCALES.has(n)) return n as GlobalFontScale;
  return 100;
}

export function getGlobalFontScale(): GlobalFontScale {
  try {
    const saved = localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    if (saved) return normalizeFontScale(saved);
  } catch {
    // ignore
  }
  return 100;
}

export function applyGlobalFontScale(scale: GlobalFontScale, persistToD1 = true): GlobalFontScale {
  const safe = normalizeFontScale(scale);
  if (typeof document !== 'undefined') {
    document.documentElement.style.fontSize = `${safe}%`;
    document.documentElement.dataset.fontScale = String(safe);
  }
  try {
    localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(safe));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(USER_PREFS_EVENT, { detail: { fontScale: safe } }));
  }
  if (persistToD1) {
    queueSaveUserPreferences({ fontScale: safe });
  }
  return safe;
}

export function stepGlobalFontScale(direction: 'up' | 'down'): GlobalFontScale {
  const current = getGlobalFontScale();
  const idx = FONT_SCALE_STEPS.findIndex((s) => s.value === current);
  const safeIdx = idx >= 0 ? idx : 0;
  const nextIdx =
    direction === 'up'
      ? Math.min(FONT_SCALE_STEPS.length - 1, safeIdx + 1)
      : Math.max(0, safeIdx - 1);
  return applyGlobalFontScale(FONT_SCALE_STEPS[nextIdx].value, true);
}

export function getLocalFavoriteSections(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((s) => typeof s === 'string');
    }
  } catch {
    // ignore
  }
  return [];
}

export function toggleFavoriteSection(sectionId: string): string[] {
  const cur = getLocalFavoriteSections();
  const next = cur.includes(sectionId)
    ? cur.filter((id) => id !== sectionId)
    : [...cur, sectionId].slice(0, 12);
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(USER_PREFS_EVENT, { detail: { favoriteSections: next } }));
  }
  queueSaveUserPreferences({ favoriteSections: next });
  return next;
}

export interface LastReadSnapshot {
  sectionId: string;
  dayNumber: number;
  dateKey: string;
  updatedAt: string;
}

export function getLocalLastRead(): LastReadSnapshot | null {
  try {
    const raw = localStorage.getItem(LAST_READ_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastReadSnapshot>;
    if (parsed && typeof parsed.sectionId === 'string' && parsed.sectionId) {
      return {
        sectionId: parsed.sectionId,
        dayNumber: Number(parsed.dayNumber) || 1,
        dateKey: typeof parsed.dateKey === 'string' ? parsed.dateKey : '',
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    }
  } catch {
    // ignore
  }
  return null;
}

export function recordLastRead(sectionId: string, dayNumber: number, dateKey: string): void {
  if (!sectionId || sectionId === 'info365' || sectionId === 'ustawienia') return;
  const snapshot: LastReadSnapshot = {
    sectionId,
    dayNumber,
    dateKey,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(LAST_READ_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore
  }
  queueSaveUserPreferences({
    lastSectionId: sectionId,
    lastDayNumber: dayNumber,
    lastDateKey: dateKey,
  });
}

function collectLocalPreferencesSnapshot(): Partial<UserD1Preferences> {
  const snapshot: Partial<UserD1Preferences> = {
    fontScale: getGlobalFontScale(),
    favoriteSections: getLocalFavoriteSections(),
  };

  try {
    const theme = localStorage.getItem('drogowskazy_theme');
    if (theme === 'light' || theme === 'dark' || theme === 'system') {
      snapshot.themeMode = theme;
    }
    const lang = localStorage.getItem('drogowskazy_lang');
    if (lang && /^[a-z]{2}$/.test(lang)) {
      snapshot.language = lang;
    }
    const rSize = localStorage.getItem('drogowskazy_reader_font_size');
    if (rSize === 'compact' || rSize === 'normal' || rSize === 'large' || rSize === 'xlarge') {
      snapshot.readerFontSize = rSize;
    }
    const rFam = localStorage.getItem('drogowskazy_reader_font_family');
    if (rFam === 'serif' || rFam === 'sans') {
      snapshot.readerFontFamily = rFam;
    }
    const rVar = localStorage.getItem('rhz365_rosary_variant');
    if (rVar) {
      snapshot.rosaryVariant = rVar;
    }
    const layout = localStorage.getItem('drogowskazy_reader_layout_mode');
    if (layout === 'spread' || layout === 'single') {
      snapshot.flipbookLayout = layout;
    }
    const rawBookmarks = localStorage.getItem('drogowskazy_bookmarks');
    if (rawBookmarks) {
      const arr = JSON.parse(rawBookmarks);
      if (Array.isArray(arr)) {
        snapshot.bookmarks = arr.filter((n) => typeof n === 'number' && n >= 1 && n <= 366);
      }
    }
    const rawLector = localStorage.getItem('drogowskazy_lector_config');
    if (rawLector) {
      const parsed = JSON.parse(rawLector);
      if (parsed && typeof parsed === 'object') {
        snapshot.lectorConfig = {
          lang: parsed.lang,
          gender: parsed.gender,
          onlineVoiceId: parsed.onlineVoiceId,
          rate: parsed.rate,
          pitch: parsed.pitch,
          volume: parsed.volume,
        };
      }
    }
    const positions: Record<string, number> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('drogowskazy_reader_pos_')) {
        const secId = k.slice('drogowskazy_reader_pos_'.length);
        const page = parseInt(localStorage.getItem(k) || '', 10);
        if (secId && Number.isFinite(page) && page >= 1) {
          positions[secId] = page;
        }
      }
    }
    if (Object.keys(positions).length > 0) {
      snapshot.flipbookPositions = positions;
    }
    const lastRead = getLocalLastRead();
    if (lastRead) {
      snapshot.lastSectionId = lastRead.sectionId;
      snapshot.lastDayNumber = lastRead.dayNumber;
      snapshot.lastDateKey = lastRead.dateKey;
    }
  } catch {
    // ignore storage read errors
  }

  return snapshot;
}

async function migrateLocalPetlaProgressToD1(): Promise<void> {
  try {
    const entries: Array<{ itemKey: string; label: string; isCompleted: boolean }> = [];
    const rawDays = localStorage.getItem('petla_completed_days');
    if (rawDays) {
      const days = JSON.parse(rawDays);
      if (Array.isArray(days)) {
        for (const d of days) {
          const n = Number(d);
          if (Number.isFinite(n) && n >= 1 && n <= 30) {
            entries.push({
              itemKey: `petla:day:${n}`,
              label: `Pętla Trzech Sanktuariów · Dzień ${n}`,
              isCompleted: true,
            });
          }
        }
      }
    }
    const rawCheck = localStorage.getItem('petla_checklist');
    if (rawCheck) {
      const map = JSON.parse(rawCheck);
      if (map && typeof map === 'object') {
        for (const [k, v] of Object.entries(map as Record<string, unknown>)) {
          if (v && /^[a-zA-Z0-9_-]{1,48}$/.test(k)) {
            entries.push({
              itemKey: `petla:check:${k}`,
              label: `Pętla · Przygotowanie (${k})`,
              isCompleted: true,
            });
          }
        }
      }
    }
    if (entries.length > 0) {
      await batchSectionD1Progress({
        sectionId: 'peligrim365',
        entries,
      });
    }
  } catch {
    // ignore migration errors
  }
}

export function queueSaveUserPreferences(patch: Partial<UserD1Preferences>): void {
  if (!cachedIsAuthenticated) return;
  pendingPatch = {
    ...pendingPatch,
    ...patch,
    ...(patch.flipbookPositions
      ? { flipbookPositions: { ...(pendingPatch.flipbookPositions || {}), ...patch.flipbookPositions } }
      : {}),
  };

  if (saveTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(saveTimer);
  }
  if (typeof window !== 'undefined') {
    saveTimer = window.setTimeout(() => {
      saveTimer = null;
      const payload = { ...pendingPatch };
      pendingPatch = {};
      void saveUserPreferencesNow(payload);
    }, 650);
  }
}

export async function saveUserPreferencesNow(
  patch: Partial<UserD1Preferences>
): Promise<UserD1Preferences | null> {
  try {
    const res = await fetch('/api/user-preferences', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save', preferences: patch }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { preferences?: UserD1Preferences | null };
    return data.preferences || null;
  } catch {
    return null;
  }
}

export async function fetchUserPreferencesFromD1(): Promise<UserD1Preferences | null> {
  try {
    const res = await fetch('/api/user-preferences', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { authenticated?: boolean; preferences?: UserD1Preferences | null };
    if (!data.authenticated) return null;
    return data.preferences || null;
  } catch {
    return null;
  }
}

/**
 * Synchronizuje preferencje i lokalny postęp przeglądarki z bazą Cloudflare D1 po zalogowaniu/rejestracji.
 * - Jeśli w D1 istnieją już preferencje użytkownika, wczytuje je do aplikacji.
 * - Jednocześnie scala (bez nadpisywania) lokalne zakładki, pozycje e-booków oraz postęp Pętli Trzech Sanktuariów.
 */
export async function syncAndMigrateUserPreferencesWithD1(): Promise<UserD1Preferences | null> {
  cachedIsAuthenticated = true;
  const localSnap = collectLocalPreferencesSnapshot();
  const remote = await fetchUserPreferencesFromD1();

  // Przenieś ewentualny lokalny postęp z Pętli Trzech Sanktuariów do D1 (peligrim365)
  void migrateLocalPetlaProgressToD1();

  if (!remote) {
    // Pierwsze logowanie / świeże konto: wyślij cały dotychczasowy stan przeglądarki do D1
    const saved = await saveUserPreferencesNow(localSnap);
    if (saved && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(USER_PREFS_EVENT, { detail: saved }));
    }
    return saved;
  }

  // Zastosuj zapisane preferencje z D1 do bieżącej sesji przeglądarki
  try {
    if (remote.fontScale) {
      applyGlobalFontScale(normalizeFontScale(remote.fontScale), false);
    }
    if (remote.readerFontSize) {
      localStorage.setItem('drogowskazy_reader_font_size', remote.readerFontSize);
      window.dispatchEvent(new CustomEvent('drogowskazy_reader_font_size_changed', { detail: remote.readerFontSize }));
    }
    if (remote.readerFontFamily) {
      localStorage.setItem('drogowskazy_reader_font_family', remote.readerFontFamily);
      window.dispatchEvent(new CustomEvent('drogowskazy_reader_font_family_changed', { detail: remote.readerFontFamily }));
    }
    if (remote.rosaryVariant) {
      localStorage.setItem('rhz365_rosary_variant', remote.rosaryVariant);
    }
    if (remote.flipbookLayout) {
      localStorage.setItem('drogowskazy_reader_layout_mode', remote.flipbookLayout);
    }
    if (remote.flipbookPositions && typeof remote.flipbookPositions === 'object') {
      for (const [secId, page] of Object.entries(remote.flipbookPositions)) {
        if (Number.isFinite(page) && page >= 1) {
          localStorage.setItem(`drogowskazy_reader_pos_${secId}`, String(page));
        }
      }
    }
    if (Array.isArray(remote.bookmarks)) {
      const mergedBookmarks = Array.from(
        new Set([...(remote.bookmarks || []), ...(localSnap.bookmarks || [])])
      ).sort((a, b) => a - b);
      localStorage.setItem('drogowskazy_bookmarks', JSON.stringify(mergedBookmarks));
      if (mergedBookmarks.length !== remote.bookmarks.length) {
        queueSaveUserPreferences({ bookmarks: mergedBookmarks });
      }
    }
    if (Array.isArray(remote.favoriteSections)) {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(remote.favoriteSections));
    }
    if (remote.lectorConfig && Object.keys(remote.lectorConfig).length > 0) {
      const existingRaw = localStorage.getItem('drogowskazy_lector_config');
      const existingCfg = existingRaw ? JSON.parse(existingRaw) : {};
      const mergedCfg = { ...existingCfg, ...remote.lectorConfig, mode: 'online' };
      localStorage.setItem('drogowskazy_lector_config', JSON.stringify(mergedCfg));
      window.dispatchEvent(new CustomEvent('drogowskazy_lector_config_updated', { detail: mergedCfg }));
    }
    if (remote.lastSectionId) {
      localStorage.setItem(
        LAST_READ_STORAGE_KEY,
        JSON.stringify({
          sectionId: remote.lastSectionId,
          dayNumber: remote.lastDayNumber || 1,
          dateKey: remote.lastDateKey || '',
          updatedAt: remote.updatedAt || new Date().toISOString(),
        })
      );
    }
  } catch {
    // ignore storage errors
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(USER_PREFS_EVENT, { detail: remote }));
  }

  return remote;
}

export async function exportUserGdprData(): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/user-preferences', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'export_gdpr' }),
    });
    if (!res.ok) {
      return { ok: false, error: 'Nie udało się wygenerować eksportu danych RODO.' };
    }
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `widokinaraj-profil-rodo-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Błąd połączenia podczas eksportu danych RODO.' };
  }
}
