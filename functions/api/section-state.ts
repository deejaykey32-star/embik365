// Cloudflare Pages Function: /api/section-state
// Trwały zapis postępu, zaznaczeń i edytowalnych elementów wszystkich sekcji portalu w bazie D1 (widoki_na_raj)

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
}

type PagesContext = {
  request: Request;
  env: Env;
};

interface ProgressRow {
  item_key: string;
  label: string;
  is_completed: number;
  updated_at: string;
}

interface ItemRow {
  id: string;
  section_id: string;
  date_key: string;
  title: string;
  content: string;
  is_completed: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface SummaryCountRow {
  section_id: string;
  cnt: number;
}

const DEFAULT_SYNC_CODE = 'WNR365-MAIN';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...CORS_HEADERS,
    },
  });
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function normalizeSyncCode(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_SYNC_CODE;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (cleaned.length < 4 || cleaned.length > 64) return DEFAULT_SYNC_CODE;
  return cleaned;
}

function normalizeSectionId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(cleaned)) return null;
  return cleaned;
}

function normalizeItemKey(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9:_./-]{1,96}$/.test(cleaned)) return null;
  return cleaned;
}

function normalizeDateKey(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9-]{0,20}$/.test(cleaned)) return '';
  return cleaned;
}

function mapItem(row: ItemRow) {
  return {
    id: row.id,
    sectionId: row.section_id,
    dateKey: row.date_key || '',
    title: row.title,
    content: row.content || '',
    isCompleted: Boolean(row.is_completed),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function ensureProfile(db: D1Database, syncCode: string) {
  await db
    .prepare(
      `INSERT INTO section_profiles (sync_code, updated_at)
       VALUES (?, datetime('now'))
       ON CONFLICT(sync_code) DO NOTHING`
    )
    .bind(syncCode)
    .run();
}

async function fetchSummary(db: D1Database, syncCode: string) {
  const [progRes, itemsRes] = await Promise.all([
    db
      .prepare(
        `SELECT section_id, COUNT(*) AS cnt
         FROM section_progress
         WHERE sync_code = ? AND is_completed = 1
         GROUP BY section_id`
      )
      .bind(syncCode)
      .all<SummaryCountRow>(),
    db
      .prepare(
        `SELECT section_id, COUNT(*) AS cnt
         FROM section_items
         WHERE sync_code = ?
         GROUP BY section_id`
      )
      .bind(syncCode)
      .all<SummaryCountRow>(),
  ]);

  const summary: Record<string, { completedCount: number; itemsCount: number }> = {};
  for (const row of progRes.results || []) {
    if (!summary[row.section_id]) {
      summary[row.section_id] = { completedCount: 0, itemsCount: 0 };
    }
    summary[row.section_id].completedCount = Number(row.cnt) || 0;
  }
  for (const row of itemsRes.results || []) {
    if (!summary[row.section_id]) {
      summary[row.section_id] = { completedCount: 0, itemsCount: 0 };
    }
    summary[row.section_id].itemsCount = Number(row.cnt) || 0;
  }
  return summary;
}

export const onRequestOptions = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: CORS_HEADERS });

// GET /api/section-state?code=WNR365-MAIN&section=wnr365
export const onRequestGet = async ({ request, env }: PagesContext): Promise<Response> => {
  if (!env.DB) {
    return jsonResponse({ error: 'Baza danych Cloudflare D1 (DB) nie jest skonfigurowana.' }, 503);
  }

  try {
    const url = new URL(request.url);
    const syncCode = normalizeSyncCode(url.searchParams.get('code'));
    const sectionId = normalizeSectionId(url.searchParams.get('section'));

    await ensureProfile(env.DB, syncCode);

    const progress: Record<string, { isCompleted: boolean; label: string; updatedAt: string }> = {};
    let items: ReturnType<typeof mapItem>[] = [];

    if (sectionId) {
      const [progRes, itemsRes] = await Promise.all([
        env.DB
          .prepare(
            `SELECT item_key, label, is_completed, updated_at
             FROM section_progress
             WHERE sync_code = ? AND section_id = ?
             ORDER BY updated_at DESC`
          )
          .bind(syncCode, sectionId)
          .all<ProgressRow>(),
        env.DB
          .prepare(
            `SELECT id, section_id, date_key, title, content, is_completed, sort_order, created_at, updated_at
             FROM section_items
             WHERE sync_code = ? AND section_id = ?
             ORDER BY sort_order ASC, updated_at DESC`
          )
          .bind(syncCode, sectionId)
          .all<ItemRow>(),
      ]);

      for (const row of progRes.results || []) {
        progress[row.item_key] = {
          isCompleted: Boolean(row.is_completed),
          label: row.label || '',
          updatedAt: row.updated_at,
        };
      }
      items = (itemsRes.results || []).map(mapItem);
    }

    const summary = await fetchSummary(env.DB, syncCode);

    return jsonResponse({
      ok: true,
      syncCode,
      sectionId,
      progress,
      items,
      summary,
    });
  } catch (err) {
    console.error('GET /api/section-state error:', err);
    return jsonResponse({ error: 'Błąd odczytu stanu sekcji z bazy D1.' }, 500);
  }
};

// POST /api/section-state — toggle_progress | batch_progress | upsert_item | delete_item
export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  if (!env.DB) {
    return jsonResponse({ error: 'Baza danych Cloudflare D1 (DB) nie jest skonfigurowana.' }, 503);
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action.trim() : '';
    const syncCode = normalizeSyncCode(body.syncCode);

    await ensureProfile(env.DB, syncCode);

    if (action === 'toggle_progress') {
      const sectionId = normalizeSectionId(body.sectionId);
      const itemKey = normalizeItemKey(body.itemKey);
      const label = sanitizeText(body.label, 160);
      const isCompleted = Boolean(body.isCompleted);

      if (!sectionId || !itemKey) {
        return jsonResponse({ error: 'Nieprawidłowy sectionId lub itemKey.' }, 400);
      }

      if (isCompleted) {
        await env.DB
          .prepare(
            `INSERT INTO section_progress (sync_code, section_id, item_key, label, is_completed, updated_at)
             VALUES (?, ?, ?, ?, 1, datetime('now'))
             ON CONFLICT(sync_code, section_id, item_key) DO UPDATE SET
               label = CASE WHEN excluded.label != '' THEN excluded.label ELSE section_progress.label END,
               is_completed = 1,
               updated_at = datetime('now')`
          )
          .bind(syncCode, sectionId, itemKey, label)
          .run();
      } else {
        await env.DB
          .prepare(
            `DELETE FROM section_progress WHERE sync_code = ? AND section_id = ? AND item_key = ?`
          )
          .bind(syncCode, sectionId, itemKey)
          .run();
      }

      return jsonResponse({ ok: true, syncCode, sectionId, itemKey, isCompleted });
    }

    if (action === 'batch_progress') {
      const sectionId = normalizeSectionId(body.sectionId);
      const entries = Array.isArray(body.entries) ? body.entries.slice(0, 500) : null;
      if (!sectionId || !entries) {
        return jsonResponse({ error: 'Nieprawidłowe dane dla batch_progress.' }, 400);
      }

      const stmts: D1PreparedStatement[] = [];
      for (const rawEntry of entries) {
        if (!rawEntry || typeof rawEntry !== 'object') continue;
        const entry = rawEntry as { itemKey?: unknown; label?: unknown; isCompleted?: unknown };
        const itemKey = normalizeItemKey(entry.itemKey);
        if (!itemKey) continue;
        const label = sanitizeText(entry.label, 160);
        if (entry.isCompleted) {
          stmts.push(
            env.DB
              .prepare(
                `INSERT INTO section_progress (sync_code, section_id, item_key, label, is_completed, updated_at)
                 VALUES (?, ?, ?, ?, 1, datetime('now'))
                 ON CONFLICT(sync_code, section_id, item_key) DO UPDATE SET
                   label = CASE WHEN excluded.label != '' THEN excluded.label ELSE section_progress.label END,
                   is_completed = 1,
                   updated_at = datetime('now')`
              )
              .bind(syncCode, sectionId, itemKey, label)
          );
        } else {
          stmts.push(
            env.DB
              .prepare(
                `DELETE FROM section_progress WHERE sync_code = ? AND section_id = ? AND item_key = ?`
              )
              .bind(syncCode, sectionId, itemKey)
          );
        }
      }

      for (let i = 0; i < stmts.length; i += 100) {
        await env.DB.batch(stmts.slice(i, i + 100));
      }

      return jsonResponse({ ok: true, syncCode, sectionId, updatedCount: stmts.length });
    }

    if (action === 'upsert_item') {
      const sectionId = normalizeSectionId(body.sectionId);
      const title = sanitizeText(body.title, 200);
      const content = sanitizeText(body.content, 4000);
      const dateKey = normalizeDateKey(body.dateKey);
      const isCompleted = body.isCompleted ? 1 : 0;
      const sortOrder =
        typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
          ? Math.round(body.sortOrder)
          : 0;

      if (!sectionId || !title) {
        return jsonResponse({ error: 'Wymagany jest sectionId oraz tytuł elementu.' }, 400);
      }

      const rawId = typeof body.id === 'string' ? body.id.trim() : '';
      const id = /^[a-zA-Z0-9_-]{6,80}$/.test(rawId) ? rawId : crypto.randomUUID();

      await env.DB
        .prepare(
          `INSERT INTO section_items (id, sync_code, section_id, date_key, title, content, is_completed, sort_order, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
           ON CONFLICT(id) DO UPDATE SET
             section_id = excluded.section_id,
             date_key = excluded.date_key,
             title = excluded.title,
             content = excluded.content,
             is_completed = excluded.is_completed,
             sort_order = excluded.sort_order,
             updated_at = datetime('now')
           WHERE section_items.sync_code = excluded.sync_code`
        )
        .bind(id, syncCode, sectionId, dateKey, title, content, isCompleted, sortOrder)
        .run();

      const saved = await env.DB
        .prepare(
          `SELECT id, section_id, date_key, title, content, is_completed, sort_order, created_at, updated_at
           FROM section_items
           WHERE id = ? AND sync_code = ?`
        )
        .bind(id, syncCode)
        .first<ItemRow>();

      if (!saved) {
        return jsonResponse({ error: 'Nie znaleziono elementu w tym profilu D1.' }, 404);
      }

      return jsonResponse({ ok: true, item: mapItem(saved) });
    }

    if (action === 'delete_item') {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      if (!/^[a-zA-Z0-9_-]{6,80}$/.test(id)) {
        return jsonResponse({ error: 'Nieprawidłowe ID elementu.' }, 400);
      }

      await env.DB
        .prepare(`DELETE FROM section_items WHERE id = ? AND sync_code = ?`)
        .bind(id, syncCode)
        .run();

      return jsonResponse({ ok: true, id });
    }

    return jsonResponse({ error: 'Nieznana akcja API section-state.' }, 400);
  } catch (err) {
    console.error('POST /api/section-state error:', err);
    return jsonResponse({ error: 'Błąd zapisu danych sekcji do bazy D1.' }, 500);
  }
};
