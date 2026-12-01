// Cloudflare Pages Function: /api/comments
// Publiczne komentarze, notatki i lekki feed aktywności bez logowania (D1 + RODO/GDPiR Privacy by Design)

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
  SESSION_SALT?: string;
  TURNSTILE_SECRET_KEY?: string;
  ADMIN_MODERATION_TOKEN?: string;
}

type PagesContext = {
  request: Request;
  env: Env;
};

type PagesHandler = (context: PagesContext) => Promise<Response> | Response;

interface PostRow {
  id: string;
  page_slug: string;
  entry_type: 'comment' | 'note' | 'activity';
  nickname: string;
  content: string;
  session_hash: string;
  status: 'published' | 'reported' | 'hidden';
  report_count: number;
  created_at: string;
  updated_at: string | null;
}

const ALLOWED_ENTRY_TYPES = new Set(['comment', 'note', 'activity']);
const ALLOWED_REACTIONS = new Set(['amen', 'pray', 'heart', 'light']);

// Krótkotrwały, bezstanowy rate-limiter w pamięci izolatu Edge (ZERO zapisu IP w bazie D1)
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function cleanupExpiredBuckets(now: number) {
  if (rateLimitBuckets.size < 250) return;
  for (const [k, v] of rateLimitBuckets.entries()) {
    if (v.resetAt <= now) rateLimitBuckets.delete(k);
  }
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function checkEdgeRateLimit(
  request: Request,
  env: Env,
  bucketPrefix: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const now = Date.now();
  cleanupExpiredBuckets(now);

  // Jednokierunkowy hash z tajną solą — surowy adres IP nigdy nie jest zapisywany ani logowany
  const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown-edge';
  const salt = env.SESSION_SALT || 'wnr365-ephemeral-edge-salt';
  const key = `${bucketPrefix}:${await sha256Hex(`${salt}:rl:${clientIp}`)}`;

  const existing = rateLimitBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function jsonResponse(payload: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(extraHeaders || {}),
    },
  });
}

function sanitizePlainText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    // Usuwa znaki sterujące (z wyjątkiem \n i \t)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    // Usuwa potencjalne znaczniki HTML/script (ochrona przed XSS po stronie API)
    .replace(/<[^>]*>/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function sanitizeNickname(raw: unknown): string {
  const cleaned = sanitizePlainText(raw).replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Gość';
  return cleaned.slice(0, 40);
}

function normalizePageSlug(raw: unknown): string {
  if (typeof raw !== 'string') return 'info365';
  const slug = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9/_-]/g, '')
    .replace(/\/{2,}/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .slice(0, 120);
  return slug || 'info365';
}

async function hashSessionToken(rawToken: unknown, env: Env): Promise<string | null> {
  if (typeof rawToken !== 'string') return null;
  const trimmed = rawToken.trim();
  if (trimmed.length < 16 || trimmed.length > 128) return null;
  const salt = env.SESSION_SALT || 'wnr365-default-session-salt-v1';
  return sha256Hex(`${salt}:session:${trimmed}`);
}

function isAdminAuthorized(request: Request, env: Env): boolean {
  const expected = (env.ADMIN_MODERATION_TOKEN || '').trim();
  if (!expected) return false;
  const provided = (request.headers.get('X-Admin-Token') || '').trim();
  return provided.length > 0 && provided === expected;
}

async function verifyTurnstileIfConfigured(
  token: unknown,
  request: Request,
  env: Env
): Promise<{ ok: boolean; error?: string }> {
  const secret = (env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secret) {
    // Turnstile jest opcjonalne — działa po ustawieniu sekretu TURNSTILE_SECRET_KEY
    return { ok: true };
  }
  if (typeof token !== 'string' || !token.trim()) {
    return { ok: false, error: 'Wymagana jest weryfikacja antyspamowa Cloudflare Turnstile.' };
  }
  try {
    const formData = new FormData();
    formData.append('secret', secret);
    formData.append('response', token.trim());
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) formData.append('remoteip', ip);

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });
    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: 'Weryfikacja Cloudflare Turnstile nie powiodła się. Spróbuj ponownie.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Błąd połączenia z usługą weryfikacji Turnstile.' };
  }
}

function ensureDb(env: Env): Response | null {
  if (!env.DB) {
    return jsonResponse(
      {
        error: 'Baza danych Cloudflare D1 (binding "DB") nie została jeszcze podpięta w projekcie Pages.',
        needsD1Setup: true,
      },
      503
    );
  }
  return null;
}

// ============================================================================
// GET /api/comments?page_slug=...&scope=page|feed&type=all|comment|note|activity&limit=50
// ============================================================================
export const onRequestGet: PagesHandler = async ({ request, env }) => {
  const dbErr = ensureDb(env);
  if (dbErr) return dbErr;

  const url = new URL(request.url);
  const scope = url.searchParams.get('scope') === 'feed' ? 'feed' : 'page';
  const pageSlug = normalizePageSlug(url.searchParams.get('page_slug') || 'info365');
  const entryType = url.searchParams.get('type') || 'all';
  const limitRaw = parseInt(url.searchParams.get('limit') || '50', 10);
  const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(100, limitRaw)) : 50;

  const sessionHash = await hashSessionToken(request.headers.get('X-Session-Token'), env);
  const adminMode = isAdminAuthorized(request, env) && url.searchParams.get('moderation') === '1';

  try {
    let postsQuery: D1PreparedStatement;
    const allowedStatuses = adminMode ? "('published', 'reported', 'hidden')" : "('published', 'reported')";

    if (scope === 'feed') {
      if (entryType !== 'all' && ALLOWED_ENTRY_TYPES.has(entryType)) {
        postsQuery = env.DB!.prepare(
          `SELECT id, page_slug, entry_type, nickname, content, session_hash, status, report_count, created_at, updated_at
           FROM community_posts
           WHERE status IN ${allowedStatuses} AND entry_type = ?
           ORDER BY created_at DESC
           LIMIT ?`
        ).bind(entryType, limit);
      } else {
        postsQuery = env.DB!.prepare(
          `SELECT id, page_slug, entry_type, nickname, content, session_hash, status, report_count, created_at, updated_at
           FROM community_posts
           WHERE status IN ${allowedStatuses}
           ORDER BY created_at DESC
           LIMIT ?`
        ).bind(limit);
      }
    } else if (entryType !== 'all' && ALLOWED_ENTRY_TYPES.has(entryType)) {
      postsQuery = env.DB!.prepare(
        `SELECT id, page_slug, entry_type, nickname, content, session_hash, status, report_count, created_at, updated_at
         FROM community_posts
         WHERE page_slug = ? AND status IN ${allowedStatuses} AND entry_type = ?
         ORDER BY created_at DESC
         LIMIT ?`
      ).bind(pageSlug, entryType, limit);
    } else {
      postsQuery = env.DB!.prepare(
        `SELECT id, page_slug, entry_type, nickname, content, session_hash, status, report_count, created_at, updated_at
         FROM community_posts
         WHERE page_slug = ? AND status IN ${allowedStatuses}
         ORDER BY created_at DESC
         LIMIT ?`
      ).bind(pageSlug, limit);
    }

    const { results: rawPosts } = await postsQuery.all<PostRow>();

    // Nigdy nie zwracamy session_hash do klienta — tylko bezpieczną flagę isOwner
    const posts = (rawPosts || []).map((row) => ({
      id: row.id,
      page_slug: row.page_slug,
      entry_type: row.entry_type,
      nickname: row.nickname,
      content: row.content,
      status: row.status,
      report_count: row.report_count,
      created_at: row.created_at,
      updated_at: row.updated_at,
      isOwner: Boolean(sessionHash && row.session_hash === sessionHash),
    }));

    // Zliczenie lekkich reakcji dla bieżącej podstrony
    const { results: reactionRows } = await env.DB!.prepare(
      `SELECT reaction, COUNT(*) as count
       FROM community_reactions
       WHERE page_slug = ?
       GROUP BY reaction`
    )
      .bind(pageSlug)
      .all<{ reaction: string; count: number }>();

    const reactions: Record<string, number> = { amen: 0, pray: 0, heart: 0, light: 0 };
    for (const r of reactionRows || []) {
      if (r.reaction in reactions) {
        reactions[r.reaction] = Number(r.count) || 0;
      }
    }

    let myReactions: string[] = [];
    if (sessionHash) {
      const { results: mine } = await env.DB!.prepare(
        `SELECT reaction FROM community_reactions WHERE page_slug = ? AND session_hash = ?`
      )
        .bind(pageSlug, sessionHash)
        .all<{ reaction: string }>();
      myReactions = (mine || []).map((r) => r.reaction);
    }

    return jsonResponse({
      posts,
      reactions,
      myReactions,
      page_slug: pageSlug,
      turnstileEnabled: Boolean((env.TURNSTILE_SECRET_KEY || '').trim()),
    });
  } catch (err) {
    console.error('GET /api/comments error:', err);
    return jsonResponse({ error: 'Nie udało się pobrać wpisów społeczności.' }, 500);
  }
};

// ============================================================================
// POST /api/comments — dodanie wpisu, zgłoszenie naruszenia (art. 17 RODO) lub reakcja
// ============================================================================
export const onRequestPost: PagesHandler = async ({ request, env }) => {
  const dbErr = ensureDb(env);
  if (dbErr) return dbErr;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Nieprawidłowy format żądania JSON.' }, 400);
  }

  const action = typeof body.action === 'string' ? body.action : 'create';

  // 1. Zgłoszenie naruszenia (art. 17 RODO / moderacja)
  if (action === 'report') {
    const rl = await checkEdgeRateLimit(request, env, 'report', 12, 60_000);
    if (!rl.allowed) {
      return jsonResponse(
        { error: `Zbyt wiele zgłoszeń. Spróbuj ponownie za ${rl.retryAfterSec} s.` },
        429,
        { 'Retry-After': String(rl.retryAfterSec) }
      );
    }

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    const reason = sanitizePlainText(body.reason).slice(0, 200) || 'Zgłoszenie naruszenia prywatności lub regulaminu';
    if (!id) {
      return jsonResponse({ error: 'Brak identyfikatora wpisu do zgłoszenia.' }, 400);
    }

    try {
      const existing = await env.DB!.prepare(
        `SELECT id, report_count, status FROM community_posts WHERE id = ?`
      )
        .bind(id)
        .first<{ id: string; report_count: number; status: string }>();

      if (!existing) {
        return jsonResponse({ error: 'Nie znaleziono wskazanego wpisu.' }, 404);
      }

      const nextCount = (Number(existing.report_count) || 0) + 1;
      // Automatyczne ukrycie przy >= 3 zgłoszeniach (ochrona prywatności RODO)
      const nextStatus = existing.status === 'hidden' || nextCount >= 3 ? 'hidden' : 'reported';

      await env.DB!.prepare(
        `UPDATE community_posts
         SET report_count = ?, status = ?, report_reason = ?
         WHERE id = ?`
      )
        .bind(nextCount, nextStatus, reason, id)
        .run();

      return jsonResponse({
        ok: true,
        id,
        status: nextStatus,
        message:
          nextStatus === 'hidden'
            ? 'Wpis został automatycznie ukryty do czasu weryfikacji przez administratora.'
            : 'Dziękujemy za zgłoszenie. Wpis został oznaczony do moderacji.',
      });
    } catch (err) {
      console.error('POST /api/comments report error:', err);
      return jsonResponse({ error: 'Nie udało się zapisać zgłoszenia.' }, 500);
    }
  }

  // 2. Lekka reakcja/aktywność na podstronie (Amen / Modlę się / Wdzięczność / Światło)
  if (action === 'react') {
    const rl = await checkEdgeRateLimit(request, env, 'react', 30, 60_000);
    if (!rl.allowed) {
      return jsonResponse(
        { error: `Zbyt wiele reakcji. Spróbuj ponownie za ${rl.retryAfterSec} s.` },
        429,
        { 'Retry-After': String(rl.retryAfterSec) }
      );
    }

    const pageSlug = normalizePageSlug(body.page_slug);
    const reaction = typeof body.reaction === 'string' ? body.reaction.trim() : '';
    const sessionHash = await hashSessionToken(
      request.headers.get('X-Session-Token') || body.sessionToken,
      env
    );

    if (!ALLOWED_REACTIONS.has(reaction)) {
      return jsonResponse({ error: 'Nieprawidłowy typ reakcji.' }, 400);
    }
    if (!sessionHash) {
      return jsonResponse({ error: 'Brak prawidłowego tokenu sesji przeglądarki.' }, 400);
    }

    try {
      const existing = await env.DB!.prepare(
        `SELECT id FROM community_reactions WHERE page_slug = ? AND reaction = ? AND session_hash = ?`
      )
        .bind(pageSlug, reaction, sessionHash)
        .first<{ id: number }>();

      let active = false;
      if (existing) {
        await env.DB!.prepare(`DELETE FROM community_reactions WHERE id = ?`).bind(existing.id).run();
        active = false;
      } else {
        await env.DB!.prepare(
          `INSERT INTO community_reactions (page_slug, reaction, session_hash) VALUES (?, ?, ?)`
        )
          .bind(pageSlug, reaction, sessionHash)
          .run();
        active = true;
      }

      const countRow = await env.DB!.prepare(
        `SELECT COUNT(*) as count FROM community_reactions WHERE page_slug = ? AND reaction = ?`
      )
        .bind(pageSlug, reaction)
        .first<{ count: number }>();

      return jsonResponse({ ok: true, reaction, active, count: Number(countRow?.count) || 0 });
    } catch (err) {
      console.error('POST /api/comments react error:', err);
      return jsonResponse({ error: 'Nie udało się zapisać reakcji.' }, 500);
    }
  }

  // 3. Dodanie nowego komentarza / notatki publicznej / wpisu aktywności
  // Antyspam: ukryte pole pułapka (honeypot)
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot.length > 0) {
    // Ciche odrzucenie bota bez ujawniania mechanizmu
    return jsonResponse({ ok: true, ignored: true }, 202);
  }

  // Rate limit: maks. 5 wpisów na minutę na zanonimizowany hash połączenia
  const rl = await checkEdgeRateLimit(request, env, 'create', 5, 60_000);
  if (!rl.allowed) {
    return jsonResponse(
      { error: `Zbyt wiele wpisów w krótkim czasie. Odczekaj ${rl.retryAfterSec} s.` },
      429,
      { 'Retry-After': String(rl.retryAfterSec) }
    );
  }

  // Opcjonalna weryfikacja Cloudflare Turnstile (aktywna po dodaniu TURNSTILE_SECRET_KEY)
  const turnstileCheck = await verifyTurnstileIfConfigured(body.turnstileToken, request, env);
  if (!turnstileCheck.ok) {
    return jsonResponse({ error: turnstileCheck.error }, 403);
  }

  const pageSlug = normalizePageSlug(body.page_slug);
  const entryType =
    typeof body.entry_type === 'string' && ALLOWED_ENTRY_TYPES.has(body.entry_type)
      ? (body.entry_type as 'comment' | 'note' | 'activity')
      : 'comment';
  const nickname = sanitizeNickname(body.nickname);
  const content = sanitizePlainText(body.content);

  if (content.length < 3) {
    return jsonResponse({ error: 'Treść musi zawierać co najmniej 3 znaki.' }, 400);
  }
  if (content.length > 1000) {
    return jsonResponse({ error: 'Treść może zawierać maksymalnie 1000 znaków.' }, 400);
  }

  const sessionHash = await hashSessionToken(
    request.headers.get('X-Session-Token') || body.sessionToken,
    env
  );
  if (!sessionHash) {
    return jsonResponse({ error: 'Brak prawidłowego identyfikatora sesji przeglądarki.' }, 400);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  try {
    await env.DB!.prepare(
      `INSERT INTO community_posts (id, page_slug, entry_type, nickname, content, session_hash, status, report_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'published', 0, ?)`
    )
      .bind(id, pageSlug, entryType, nickname, content, sessionHash, createdAt)
      .run();

    return jsonResponse(
      {
        ok: true,
        post: {
          id,
          page_slug: pageSlug,
          entry_type: entryType,
          nickname,
          content,
          status: 'published',
          report_count: 0,
          created_at: createdAt,
          updated_at: null,
          isOwner: true,
        },
      },
      201
    );
  } catch (err) {
    console.error('POST /api/comments create error:', err);
    return jsonResponse({ error: 'Nie udało się zapisać wpisu w bazie danych.' }, 500);
  }
};

// ============================================================================
// PATCH /api/comments — edycja własnego wpisu (sesja przeglądarki) lub moderacja admina
// ============================================================================
export const onRequestPatch: PagesHandler = async ({ request, env }) => {
  const dbErr = ensureDb(env);
  if (dbErr) return dbErr;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Nieprawidłowy format żądania JSON.' }, 400);
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return jsonResponse({ error: 'Brak identyfikatora wpisu.' }, 400);
  }

  // Moderacja statusu przez administratora (published / hidden / reported)
  if (isAdminAuthorized(request, env) && typeof body.status === 'string') {
    const status = body.status;
    if (!['published', 'reported', 'hidden'].includes(status)) {
      return jsonResponse({ error: 'Nieprawidłowy status moderacji.' }, 400);
    }
    try {
      const res = await env.DB!.prepare(
        `UPDATE community_posts SET status = ?, updated_at = ? WHERE id = ?`
      )
        .bind(status, new Date().toISOString(), id)
        .run();
      if (!res.meta?.changes) {
        return jsonResponse({ error: 'Nie znaleziono wpisu.' }, 404);
      }
      return jsonResponse({ ok: true, id, status });
    } catch (err) {
      console.error('PATCH /api/comments moderation error:', err);
      return jsonResponse({ error: 'Nie udało się zaktualizować statusu.' }, 500);
    }
  }

  // Edycja własnego wpisu bez logowania (weryfikacja przez zahashowaną sesję przeglądarki)
  const sessionHash = await hashSessionToken(
    request.headers.get('X-Session-Token') || body.sessionToken,
    env
  );
  if (!sessionHash) {
    return jsonResponse({ error: 'Brak autoryzacji sesji przeglądarki.' }, 401);
  }

  const content = sanitizePlainText(body.content);
  const nickname = body.nickname !== undefined ? sanitizeNickname(body.nickname) : undefined;
  if (content.length < 3 || content.length > 1000) {
    return jsonResponse({ error: 'Treść musi zawierać od 3 do 1000 znaków.' }, 400);
  }

  try {
    const existing = await env.DB!.prepare(
      `SELECT id, session_hash FROM community_posts WHERE id = ?`
    )
      .bind(id)
      .first<{ id: string; session_hash: string }>();

    if (!existing) {
      return jsonResponse({ error: 'Nie znaleziono wpisu.' }, 404);
    }
    if (existing.session_hash !== sessionHash) {
      return jsonResponse({ error: 'Możesz edytować wyłącznie własne wpisy z tej przeglądarki.' }, 403);
    }

    const updatedAt = new Date().toISOString();
    if (nickname !== undefined) {
      await env.DB!.prepare(
        `UPDATE community_posts SET nickname = ?, content = ?, updated_at = ? WHERE id = ?`
      )
        .bind(nickname, content, updatedAt, id)
        .run();
    } else {
      await env.DB!.prepare(
        `UPDATE community_posts SET content = ?, updated_at = ? WHERE id = ?`
      )
        .bind(content, updatedAt, id)
        .run();
    }

    return jsonResponse({ ok: true, id, nickname, content, updated_at: updatedAt });
  } catch (err) {
    console.error('PATCH /api/comments edit error:', err);
    return jsonResponse({ error: 'Nie udało się zaktualizować wpisu.' }, 500);
  }
};

// ============================================================================
// DELETE /api/comments?id=... — usunięcie własnego wpisu (sesja) lub przez admina (art. 17 RODO)
// ============================================================================
export const onRequestDelete: PagesHandler = async ({ request, env }) => {
  const dbErr = ensureDb(env);
  if (dbErr) return dbErr;

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    return jsonResponse({ error: 'Brak parametru id.' }, 400);
  }

  const adminMode = isAdminAuthorized(request, env);
  const sessionHash = await hashSessionToken(request.headers.get('X-Session-Token'), env);

  if (!adminMode && !sessionHash) {
    return jsonResponse({ error: 'Brak autoryzacji do usunięcia wpisu.' }, 401);
  }

  try {
    const existing = await env.DB!.prepare(
      `SELECT id, session_hash FROM community_posts WHERE id = ?`
    )
      .bind(id)
      .first<{ id: string; session_hash: string }>();

    if (!existing) {
      return jsonResponse({ error: 'Nie znaleziono wpisu.' }, 404);
    }

    if (!adminMode && existing.session_hash !== sessionHash) {
      return jsonResponse({ error: 'Możesz usunąć wyłącznie własny wpis z tej przeglądarki.' }, 403);
    }

    await env.DB!.prepare(`DELETE FROM community_posts WHERE id = ?`).bind(id).run();
    return jsonResponse({ ok: true, id, deleted: true });
  } catch (err) {
    console.error('DELETE /api/comments error:', err);
    return jsonResponse({ error: 'Nie udało się usunąć wpisu.' }, 500);
  }
};
