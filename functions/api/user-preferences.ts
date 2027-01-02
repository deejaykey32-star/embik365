// Cloudflare Pages Function: /api/user-preferences
// Zgodne z RODO (Zero-PII) przechowywanie preferencji, zakładek, pozycji e-booków, skali czcionki,
// ulubionych sekcji i ostatniej lektury wyłącznie dla zalogowanego użytkownika w bazie Cloudflare D1.

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<Array<{ results?: T[]; success: boolean }>>;
}

interface Env {
  DB?: D1Database;
  SESSION_SALT?: string;
}

type PagesContext = {
  request: Request;
  env: Env;
};

interface PreferencesRow {
  profile_id: string;
  theme_mode: string;
  language: string;
  font_scale: number;
  reader_font_size: string;
  reader_font_family: string;
  rosary_variant: string;
  flipbook_layout: string;
  flipbook_positions_json: string;
  bookmarks_json: string;
  favorites_json: string;
  lector_config_json: string;
  last_section_id: string;
  last_day_number: number;
  last_date_key: string;
  updated_at: string;
}

const SESSION_COOKIE_NAME = 'wnr_session';

const ALLOWED_THEMES = new Set(['light', 'dark', 'system']);
const ALLOWED_FONT_SCALES = new Set([100, 112, 125, 140]);
const ALLOWED_READER_SIZES = new Set(['compact', 'normal', 'large', 'xlarge']);
const ALLOWED_READER_FAMILIES = new Set(['serif', 'sans']);
const ALLOWED_ROSARY_VARIANTS = new Set([
  'full_50_rgba',
  'full_50_cmyk',
  'line_13_rgba',
  'line_13_cmyk',
  'circle_13_rgba',
  'circle_13_cmyk',
]);
const ALLOWED_FLIPBOOK_LAYOUTS = new Set(['spread', 'single']);

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Vary': 'Cookie',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function parseCookieValue(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie') || '';
  const parts = header.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    if (part.slice(0, idx).trim() === name) {
      const v = part.slice(idx + 1).trim();
      return v || null;
    }
  }
  return null;
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function resolveSessionProfileId(request: Request, env: Env): Promise<string | null> {
  if (!env.DB) return null;
  const rawToken = parseCookieValue(request, SESSION_COOKIE_NAME);
  if (!rawToken || rawToken.length < 24 || rawToken.length > 160) return null;
  const salt = (env.SESSION_SALT || '').trim() || 'wnr365-zero-pii-salt-v1';
  const tokenHash = await sha256Hex(`${salt}:session:${rawToken}`);
  const row = await env.DB
    .prepare(
      `SELECT profile_id FROM user_sessions WHERE token_hash = ? AND expires_at > datetime('now')`
    )
    .bind(tokenHash)
    .first<{ profile_id: string }>();
  return row?.profile_id || null;
}

async function ensurePreferencesTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS user_preferences (
        profile_id TEXT PRIMARY KEY,
        theme_mode TEXT NOT NULL DEFAULT 'system',
        language TEXT NOT NULL DEFAULT 'pl',
        font_scale INTEGER NOT NULL DEFAULT 100,
        reader_font_size TEXT NOT NULL DEFAULT 'normal',
        reader_font_family TEXT NOT NULL DEFAULT 'serif',
        rosary_variant TEXT NOT NULL DEFAULT 'full_50_rgba',
        flipbook_layout TEXT NOT NULL DEFAULT 'spread',
        flipbook_positions_json TEXT NOT NULL DEFAULT '{}',
        bookmarks_json TEXT NOT NULL DEFAULT '[]',
        favorites_json TEXT NOT NULL DEFAULT '[]',
        lector_config_json TEXT NOT NULL DEFAULT '{}',
        last_section_id TEXT NOT NULL DEFAULT '',
        last_day_number INTEGER NOT NULL DEFAULT 1,
        last_date_key TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapRow(row: PreferencesRow) {
  return {
    themeMode: ALLOWED_THEMES.has(row.theme_mode) ? row.theme_mode : 'system',
    language: /^[a-z]{2}$/.test(row.language || '') ? row.language : 'pl',
    fontScale: ALLOWED_FONT_SCALES.has(Number(row.font_scale)) ? Number(row.font_scale) : 100,
    readerFontSize: ALLOWED_READER_SIZES.has(row.reader_font_size) ? row.reader_font_size : 'normal',
    readerFontFamily: ALLOWED_READER_FAMILIES.has(row.reader_font_family) ? row.reader_font_family : 'serif',
    rosaryVariant: ALLOWED_ROSARY_VARIANTS.has(row.rosary_variant) ? row.rosary_variant : 'full_50_rgba',
    flipbookLayout: ALLOWED_FLIPBOOK_LAYOUTS.has(row.flipbook_layout) ? row.flipbook_layout : 'spread',
    flipbookPositions: safeParseJson<Record<string, number>>(row.flipbook_positions_json, {}),
    bookmarks: safeParseJson<number[]>(row.bookmarks_json, []),
    favoriteSections: safeParseJson<string[]>(row.favorites_json, []),
    lectorConfig: safeParseJson<Record<string, unknown>>(row.lector_config_json, {}),
    lastSectionId: row.last_section_id || '',
    lastDayNumber: Number(row.last_day_number) || 1,
    lastDateKey: row.last_date_key || '',
    updatedAt: row.updated_at || '',
  };
}

function sanitizeFlipbookPositions(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, 24);
  for (const [k, v] of entries) {
    if (!/^[a-zA-Z0-9_-]{1,36}$/.test(k)) continue;
    const num = Math.round(Number(v));
    if (Number.isFinite(num) && num >= 1 && num <= 2000) {
      out[k] = num;
    }
  }
  return out;
}

function sanitizeBookmarks(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const set = new Set<number>();
  for (const item of raw.slice(0, 366)) {
    const n = Math.round(Number(item));
    if (Number.isFinite(n) && n >= 1 && n <= 366) {
      set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

function sanitizeFavorites(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const set = new Set<string>();
  for (const item of raw.slice(0, 30)) {
    if (typeof item === 'string' && /^[a-zA-Z0-9_-]{1,40}$/.test(item.trim())) {
      set.add(item.trim());
    }
  }
  return Array.from(set);
}

function sanitizeLectorConfig(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const src = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  if (typeof src.lang === 'string' && /^[a-z]{2}$/.test(src.lang)) out.lang = src.lang;
  if (src.gender === 'male' || src.gender === 'female') out.gender = src.gender;
  if (typeof src.onlineVoiceId === 'string' && /^[a-zA-Z0-9_-]{2,40}$/.test(src.onlineVoiceId)) {
    out.onlineVoiceId = src.onlineVoiceId;
  }
  const rate = Number(src.rate);
  if (Number.isFinite(rate) && rate >= 0.5 && rate <= 2.0) out.rate = Math.round(rate * 100) / 100;
  const pitch = Number(src.pitch);
  if (Number.isFinite(pitch) && pitch >= 0.5 && pitch <= 1.5) out.pitch = Math.round(pitch * 100) / 100;
  const volume = Number(src.volume);
  if (Number.isFinite(volume) && volume >= 0 && volume <= 1) out.volume = Math.round(volume * 100) / 100;
  return out;
}

// GET /api/user-preferences
export const onRequestGet = async ({ request, env }: PagesContext): Promise<Response> => {
  if (!env.DB) {
    return jsonResponse({ error: 'Baza danych Cloudflare D1 nie jest skonfigurowana.' }, 503);
  }

  try {
    const profileId = await resolveSessionProfileId(request, env);
    if (!profileId) {
      return jsonResponse({ ok: true, authenticated: false, profileId: null, preferences: null });
    }

    await ensurePreferencesTable(env.DB);
    const row = await env.DB
      .prepare(`SELECT * FROM user_preferences WHERE profile_id = ?`)
      .bind(profileId)
      .first<PreferencesRow>();

    return jsonResponse({
      ok: true,
      authenticated: true,
      profileId,
      preferences: row ? mapRow(row) : null,
    });
  } catch (err) {
    console.error('GET /api/user-preferences error:', err);
    return jsonResponse({ error: 'Błąd odczytu preferencji z bazy D1.' }, 500);
  }
};

// POST /api/user-preferences — save | export_gdpr
export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  if (!env.DB) {
    return jsonResponse({ error: 'Baza danych Cloudflare D1 nie jest skonfigurowana.' }, 503);
  }

  try {
    const profileId = await resolveSessionProfileId(request, env);
    if (!profileId) {
      return jsonResponse(
        {
          ok: false,
          authenticated: false,
          requireAuth: true,
          error: 'Zaloguj się lub utwórz anonimowy profil, aby zapisać preferencje w D1.',
        },
        401
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action.trim() : 'save';

    await ensurePreferencesTable(env.DB);

    if (action === 'export_gdpr') {
      const [prefRow, progRes, itemsRes] = await Promise.all([
        env.DB
          .prepare(`SELECT * FROM user_preferences WHERE profile_id = ?`)
          .bind(profileId)
          .first<PreferencesRow>(),
        env.DB
          .prepare(
            `SELECT section_id, item_key, label, is_completed, updated_at
             FROM section_progress
             WHERE sync_code = ?
             ORDER BY section_id ASC, updated_at DESC`
          )
          .bind(profileId)
          .all<Record<string, unknown>>(),
        env.DB
          .prepare(
            `SELECT id, section_id, date_key, title, content, is_completed, sort_order, created_at, updated_at
             FROM section_items
             WHERE sync_code = ?
             ORDER BY section_id ASC, updated_at DESC`
          )
          .bind(profileId)
          .all<Record<string, unknown>>(),
      ]);

      return jsonResponse({
        ok: true,
        exportedAt: new Date().toISOString(),
        gdprNotice:
          'Eksport zgodny z art. 15 i 20 RODO (Privacy by Design / Zero-PII). Profil nie zawiera żadnych danych osobowych (e-maila, imienia, nazwiska, telefonu ani IP).',
        profileId,
        preferences: prefRow ? mapRow(prefRow) : null,
        progress: progRes.results || [],
        items: itemsRes.results || [],
      });
    }

    if (action === 'save') {
      await env.DB
        .prepare(
          `INSERT INTO section_profiles (sync_code, updated_at)
           VALUES (?, datetime('now'))
           ON CONFLICT(sync_code) DO NOTHING`
        )
        .bind(profileId)
        .run();

      const existing = await env.DB
        .prepare(`SELECT * FROM user_preferences WHERE profile_id = ?`)
        .bind(profileId)
        .first<PreferencesRow>();

      const patch = (body.preferences && typeof body.preferences === 'object'
        ? body.preferences
        : body) as Record<string, unknown>;

      const cur = existing
        ? mapRow(existing)
        : {
            themeMode: 'system',
            language: 'pl',
            fontScale: 100,
            readerFontSize: 'normal',
            readerFontFamily: 'serif',
            rosaryVariant: 'full_50_rgba',
            flipbookLayout: 'spread',
            flipbookPositions: {} as Record<string, number>,
            bookmarks: [] as number[],
            favoriteSections: [] as string[],
            lectorConfig: {} as Record<string, unknown>,
            lastSectionId: '',
            lastDayNumber: 1,
            lastDateKey: '',
          };

      const nextTheme =
        typeof patch.themeMode === 'string' && ALLOWED_THEMES.has(patch.themeMode)
          ? patch.themeMode
          : cur.themeMode;
      const nextLang =
        typeof patch.language === 'string' && /^[a-z]{2}$/.test(patch.language)
          ? patch.language
          : cur.language;
      const nextFontScale =
        ALLOWED_FONT_SCALES.has(Number(patch.fontScale))
          ? Number(patch.fontScale)
          : cur.fontScale;
      const nextReaderSize =
        typeof patch.readerFontSize === 'string' && ALLOWED_READER_SIZES.has(patch.readerFontSize)
          ? patch.readerFontSize
          : cur.readerFontSize;
      const nextReaderFamily =
        typeof patch.readerFontFamily === 'string' && ALLOWED_READER_FAMILIES.has(patch.readerFontFamily)
          ? patch.readerFontFamily
          : cur.readerFontFamily;
      const nextRosaryVariant =
        typeof patch.rosaryVariant === 'string' && ALLOWED_ROSARY_VARIANTS.has(patch.rosaryVariant)
          ? patch.rosaryVariant
          : cur.rosaryVariant;
      const nextFlipbookLayout =
        typeof patch.flipbookLayout === 'string' && ALLOWED_FLIPBOOK_LAYOUTS.has(patch.flipbookLayout)
          ? patch.flipbookLayout
          : cur.flipbookLayout;

      const nextFlipbookPositions =
        patch.flipbookPositions !== undefined
          ? { ...cur.flipbookPositions, ...sanitizeFlipbookPositions(patch.flipbookPositions) }
          : cur.flipbookPositions;

      const nextBookmarks =
        patch.bookmarks !== undefined ? sanitizeBookmarks(patch.bookmarks) : cur.bookmarks;

      const nextFavorites =
        patch.favoriteSections !== undefined
          ? sanitizeFavorites(patch.favoriteSections)
          : cur.favoriteSections;

      const nextLectorConfig =
        patch.lectorConfig !== undefined
          ? { ...cur.lectorConfig, ...sanitizeLectorConfig(patch.lectorConfig) }
          : cur.lectorConfig;

      const nextLastSectionId =
        typeof patch.lastSectionId === 'string' && /^[a-zA-Z0-9_-]{0,40}$/.test(patch.lastSectionId.trim())
          ? patch.lastSectionId.trim()
          : cur.lastSectionId;

      const rawDay = Number(patch.lastDayNumber);
      const nextLastDayNumber =
        patch.lastDayNumber !== undefined && Number.isFinite(rawDay) && rawDay >= 1 && rawDay <= 366
          ? Math.round(rawDay)
          : cur.lastDayNumber;

      const nextLastDateKey =
        typeof patch.lastDateKey === 'string' && /^[a-zA-Z0-9-]{0,20}$/.test(patch.lastDateKey.trim())
          ? patch.lastDateKey.trim()
          : cur.lastDateKey;

      await env.DB
        .prepare(
          `INSERT INTO user_preferences (
             profile_id, theme_mode, language, font_scale, reader_font_size, reader_font_family,
             rosary_variant, flipbook_layout, flipbook_positions_json, bookmarks_json,
             favorites_json, lector_config_json, last_section_id, last_day_number, last_date_key, updated_at
           )
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
           ON CONFLICT(profile_id) DO UPDATE SET
             theme_mode = excluded.theme_mode,
             language = excluded.language,
             font_scale = excluded.font_scale,
             reader_font_size = excluded.reader_font_size,
             reader_font_family = excluded.reader_font_family,
             rosary_variant = excluded.rosary_variant,
             flipbook_layout = excluded.flipbook_layout,
             flipbook_positions_json = excluded.flipbook_positions_json,
             bookmarks_json = excluded.bookmarks_json,
             favorites_json = excluded.favorites_json,
             lector_config_json = excluded.lector_config_json,
             last_section_id = excluded.last_section_id,
             last_day_number = excluded.last_day_number,
             last_date_key = excluded.last_date_key,
             updated_at = datetime('now')`
        )
        .bind(
          profileId,
          nextTheme,
          nextLang,
          nextFontScale,
          nextReaderSize,
          nextReaderFamily,
          nextRosaryVariant,
          nextFlipbookLayout,
          JSON.stringify(nextFlipbookPositions),
          JSON.stringify(nextBookmarks),
          JSON.stringify(nextFavorites),
          JSON.stringify(nextLectorConfig),
          nextLastSectionId,
          nextLastDayNumber,
          nextLastDateKey
        )
        .run();

      const saved = await env.DB
        .prepare(`SELECT * FROM user_preferences WHERE profile_id = ?`)
        .bind(profileId)
        .first<PreferencesRow>();

      return jsonResponse({
        ok: true,
        profileId,
        preferences: saved ? mapRow(saved) : null,
      });
    }

    return jsonResponse({ error: 'Nieznana akcja API user-preferences.' }, 400);
  } catch (err) {
    console.error('POST /api/user-preferences error:', err);
    return jsonResponse({ error: 'Błąd zapisu preferencji do bazy D1.' }, 500);
  }
};
