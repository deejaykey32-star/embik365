// Cloudflare Pages Function: /api/auth
// Anonimowa rejestracja i logowanie bez danych osobowych (Zero-PII / Privacy by Design)
// Brak e-maila, imienia, nazwiska, telefonu i IP w bazie D1.
// Pseudonim przechowywany wyłącznie jako jednokierunkowy hash SHA-256, hasło i klucz odzyskiwania jako PBKDF2-HMAC-SHA256 (100 000 iteracji).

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

interface AccountRow {
  profile_id: string;
  login_lookup_hash: string;
  password_salt: string;
  password_hash: string;
  recovery_salt: string;
  recovery_hash: string;
}

interface SessionRow {
  profile_id: string;
}

const SESSION_COOKIE_NAME = 'wnr_session';
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 dni
const PBKDF2_ITERATIONS = 100_000;

// Krótkotrwały, bezstanowy rate-limiter w pamięci izolatu Edge (ZERO zapisu IP w bazie D1)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function cleanupRateBuckets(now: number) {
  if (rateBuckets.size < 250) return;
  for (const [k, v] of rateBuckets.entries()) {
    if (v.resetAt <= now) rateBuckets.delete(k);
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function randomHex(byteCount: number): string {
  const arr = new Uint8Array(byteCount);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

function generateRecoveryKey(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const group = (len: number) => {
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => alphabet[b % alphabet.length]).join('');
  };
  return `REC-${group(4)}-${group(4)}-${group(4)}`;
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return bytesToHex(new Uint8Array(buf));
}

async function pbkdf2Hash(secret: string, saltHex: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const saltBytes = hexToBytes(saltHex);
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derived));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getSalt(env: Env): string {
  return (env.SESSION_SALT || '').trim() || 'wnr365-zero-pii-salt-v1';
}

async function computeLoginLookupHash(login: string, env: Env): Promise<string> {
  return sha256Hex(`${getSalt(env)}:login:${login.trim().toLowerCase()}`);
}

async function computeSessionTokenHash(token: string, env: Env): Promise<string> {
  return sha256Hex(`${getSalt(env)}:session:${token}`);
}

async function checkEdgeRateLimit(request: Request, env: Env, bucket: string, maxReq = 20, windowMs = 600_000): Promise<boolean> {
  const now = Date.now();
  cleanupRateBuckets(now);
  const ip = request.headers.get('CF-Connecting-IP') || 'edge-local';
  const key = `${bucket}:${await sha256Hex(`${getSalt(env)}:rl:${ip}`)}`;
  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxReq) {
    return false;
  }
  existing.count += 1;
  return true;
}

function parseCookieValue(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie') || '';
  const parts = header.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      const v = part.slice(idx + 1).trim();
      return v || null;
    }
  }
  return null;
}

function buildSessionCookie(token: string, maxAge = SESSION_MAX_AGE_SEC): string {
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function jsonResponse(payload: unknown, status = 200, setCookie?: string): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  if (setCookie) {
    headers['Set-Cookie'] = setCookie;
  }
  return new Response(JSON.stringify(payload), { status, headers });
}

function validateLogin(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Podaj pseudonim logowania (3–32 znaki).' };
  }
  const value = raw.trim();
  if (value.includes('@')) {
    return {
      ok: false,
      error: 'Ze względów RODO nie używaj adresu e-mail jako loginu. Wybierz anonimowy pseudonim (bez znaku @).',
    };
  }
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(value)) {
    return {
      ok: false,
      error: 'Pseudonim musi mieć 3–32 znaki (litery bez polskich znaków, cyfry, kropka, myślnik lub podkreślenie).',
    };
  }
  return { ok: true, value };
}

function validatePassword(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string' || raw.length < 8 || raw.length > 128) {
    return { ok: false, error: 'Hasło musi mieć od 8 do 128 znaków.' };
  }
  return { ok: true, value: raw };
}

async function resolveSession(request: Request, env: Env): Promise<{ profileId: string; tokenHash: string } | null> {
  if (!env.DB) return null;
  const rawToken = parseCookieValue(request, SESSION_COOKIE_NAME);
  if (!rawToken || rawToken.length < 24 || rawToken.length > 160) return null;
  const tokenHash = await computeSessionTokenHash(rawToken, env);
  const row = await env.DB
    .prepare(
      `SELECT profile_id FROM user_sessions WHERE token_hash = ? AND expires_at > datetime('now')`
    )
    .bind(tokenHash)
    .first<SessionRow>();
  if (!row?.profile_id) return null;
  return { profileId: row.profile_id, tokenHash };
}

async function createSession(db: D1Database, profileId: string, env: Env): Promise<string> {
  const token = randomHex(32);
  const tokenHash = await computeSessionTokenHash(token, env);
  await db
    .prepare(
      `INSERT INTO user_sessions (token_hash, profile_id, expires_at)
       VALUES (?, ?, datetime('now', '+30 days'))`
    )
    .bind(tokenHash, profileId)
    .run();
  // Okresowe czyszczenie wygasłych sesji
  await db
    .prepare(`DELETE FROM user_sessions WHERE expires_at <= datetime('now')`)
    .run();
  return token;
}

// GET /api/auth — sprawdzenie bieżącej sesji
export const onRequestGet = async ({ request, env }: PagesContext): Promise<Response> => {
  if (!env.DB) {
    return jsonResponse({ error: 'Baza danych Cloudflare D1 nie jest skonfigurowana.' }, 503);
  }
  try {
    const session = await resolveSession(request, env);
    if (!session) {
      return jsonResponse({ ok: true, authenticated: false, profileId: null });
    }
    return jsonResponse({ ok: true, authenticated: true, profileId: session.profileId });
  } catch (err) {
    console.error('GET /api/auth error:', err);
    return jsonResponse({ error: 'Błąd weryfikacji sesji.' }, 500);
  }
};

// POST /api/auth — register | login | logout | recover | change_password | delete_account
export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  if (!env.DB) {
    return jsonResponse({ error: 'Baza danych Cloudflare D1 nie jest skonfigurowana.' }, 503);
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action.trim() : '';

    if (action === 'logout') {
      const session = await resolveSession(request, env);
      if (session) {
        await env.DB.prepare(`DELETE FROM user_sessions WHERE token_hash = ?`).bind(session.tokenHash).run();
      }
      return jsonResponse({ ok: true, authenticated: false, profileId: null }, 200, buildSessionCookie('', 0));
    }

    const allowed = await checkEdgeRateLimit(request, env, `auth:${action || 'any'}`);
    if (!allowed) {
      return jsonResponse({ error: 'Zbyt wiele prób. Odczekaj kilka minut i spróbuj ponownie.' }, 429);
    }

    if (action === 'register') {
      const loginCheck = validateLogin(body.login);
      if (!loginCheck.ok) return jsonResponse({ error: loginCheck.error }, 400);
      const pwCheck = validatePassword(body.password);
      if (!pwCheck.ok) return jsonResponse({ error: pwCheck.error }, 400);

      const loginHash = await computeLoginLookupHash(loginCheck.value, env);
      const existing = await env.DB
        .prepare(`SELECT profile_id FROM user_accounts WHERE login_lookup_hash = ?`)
        .bind(loginHash)
        .first<{ profile_id: string }>();
      if (existing) {
        return jsonResponse({ error: 'Ten pseudonim jest już zajęty. Wybierz inny lub zaloguj się.' }, 409);
      }

      const profileId = `USR_${randomHex(10).toUpperCase()}`;
      const passwordSalt = randomHex(16);
      const passwordHash = await pbkdf2Hash(pwCheck.value, passwordSalt);

      const recoveryKey = generateRecoveryKey();
      const recoverySalt = randomHex(16);
      const recoveryHash = await pbkdf2Hash(recoveryKey, recoverySalt);

      await env.DB.batch([
        env.DB
          .prepare(
            `INSERT INTO user_accounts (profile_id, login_lookup_hash, password_salt, password_hash, recovery_salt, recovery_hash)
             VALUES (?, ?, ?, ?, ?, ?)`
          )
          .bind(profileId, loginHash, passwordSalt, passwordHash, recoverySalt, recoveryHash),
        env.DB
          .prepare(
            `INSERT INTO section_profiles (sync_code, updated_at)
             VALUES (?, datetime('now'))
             ON CONFLICT(sync_code) DO NOTHING`
          )
          .bind(profileId),
      ]);

      const token = await createSession(env.DB, profileId, env);
      return jsonResponse(
        { ok: true, authenticated: true, profileId, recoveryKey },
        200,
        buildSessionCookie(token)
      );
    }

    if (action === 'login') {
      const loginCheck = validateLogin(body.login);
      if (!loginCheck.ok) return jsonResponse({ error: loginCheck.error }, 400);
      const pwCheck = validatePassword(body.password);
      if (!pwCheck.ok) return jsonResponse({ error: 'Nieprawidłowy pseudonim lub hasło.' }, 401);

      const loginHash = await computeLoginLookupHash(loginCheck.value, env);
      const account = await env.DB
        .prepare(
          `SELECT profile_id, login_lookup_hash, password_salt, password_hash, recovery_salt, recovery_hash
           FROM user_accounts WHERE login_lookup_hash = ?`
        )
        .bind(loginHash)
        .first<AccountRow>();

      if (!account) {
        return jsonResponse({ error: 'Nieprawidłowy pseudonim lub hasło.' }, 401);
      }

      const candidateHash = await pbkdf2Hash(pwCheck.value, account.password_salt);
      if (!constantTimeEqual(candidateHash, account.password_hash)) {
        return jsonResponse({ error: 'Nieprawidłowy pseudonim lub hasło.' }, 401);
      }

      await env.DB
        .prepare(
          `INSERT INTO section_profiles (sync_code, updated_at) VALUES (?, datetime('now'))
           ON CONFLICT(sync_code) DO NOTHING`
        )
        .bind(account.profile_id)
        .run();

      const token = await createSession(env.DB, account.profile_id, env);
      return jsonResponse(
        { ok: true, authenticated: true, profileId: account.profile_id },
        200,
        buildSessionCookie(token)
      );
    }

    if (action === 'recover') {
      const loginCheck = validateLogin(body.login);
      if (!loginCheck.ok) return jsonResponse({ error: loginCheck.error }, 400);
      const newPwCheck = validatePassword(body.newPassword);
      if (!newPwCheck.ok) return jsonResponse({ error: newPwCheck.error }, 400);
      const rawKey = typeof body.recoveryKey === 'string' ? body.recoveryKey.trim().toUpperCase() : '';
      if (!rawKey || rawKey.length < 10) {
        return jsonResponse({ error: 'Podaj poprawny klucz odzyskiwania (REC-XXXX-XXXX-XXXX).' }, 400);
      }

      const loginHash = await computeLoginLookupHash(loginCheck.value, env);
      const account = await env.DB
        .prepare(
          `SELECT profile_id, login_lookup_hash, password_salt, password_hash, recovery_salt, recovery_hash
           FROM user_accounts WHERE login_lookup_hash = ?`
        )
        .bind(loginHash)
        .first<AccountRow>();

      if (!account) {
        return jsonResponse({ error: 'Nieprawidłowy pseudonim lub klucz odzyskiwania.' }, 401);
      }

      const keyHash = await pbkdf2Hash(rawKey, account.recovery_salt);
      if (!constantTimeEqual(keyHash, account.recovery_hash)) {
        return jsonResponse({ error: 'Nieprawidłowy pseudonim lub klucz odzyskiwania.' }, 401);
      }

      const nextPasswordSalt = randomHex(16);
      const nextPasswordHash = await pbkdf2Hash(newPwCheck.value, nextPasswordSalt);
      const nextRecoveryKey = generateRecoveryKey();
      const nextRecoverySalt = randomHex(16);
      const nextRecoveryHash = await pbkdf2Hash(nextRecoveryKey, nextRecoverySalt);

      await env.DB.batch([
        env.DB
          .prepare(
            `UPDATE user_accounts
             SET password_salt = ?, password_hash = ?, recovery_salt = ?, recovery_hash = ?, updated_at = datetime('now')
             WHERE profile_id = ?`
          )
          .bind(nextPasswordSalt, nextPasswordHash, nextRecoverySalt, nextRecoveryHash, account.profile_id),
        env.DB
          .prepare(`DELETE FROM user_sessions WHERE profile_id = ?`)
          .bind(account.profile_id),
      ]);

      const token = await createSession(env.DB, account.profile_id, env);
      return jsonResponse(
        { ok: true, authenticated: true, profileId: account.profile_id, recoveryKey: nextRecoveryKey },
        200,
        buildSessionCookie(token)
      );
    }

    if (action === 'change_password') {
      const session = await resolveSession(request, env);
      if (!session) return jsonResponse({ error: 'Wymagane zalogowanie.' }, 401);

      const curPw = typeof body.currentPassword === 'string' ? body.currentPassword : '';
      const newPwCheck = validatePassword(body.newPassword);
      if (!newPwCheck.ok) return jsonResponse({ error: newPwCheck.error }, 400);

      const account = await env.DB
        .prepare(
          `SELECT profile_id, password_salt, password_hash FROM user_accounts WHERE profile_id = ?`
        )
        .bind(session.profileId)
        .first<{ profile_id: string; password_salt: string; password_hash: string }>();

      if (!account) return jsonResponse({ error: 'Konto nie istnieje.' }, 404);
      const curHash = await pbkdf2Hash(curPw, account.password_salt);
      if (!constantTimeEqual(curHash, account.password_hash)) {
        return jsonResponse({ error: 'Obecne hasło jest nieprawidłowe.' }, 401);
      }

      const nextSalt = randomHex(16);
      const nextHash = await pbkdf2Hash(newPwCheck.value, nextSalt);
      await env.DB
        .prepare(
          `UPDATE user_accounts SET password_salt = ?, password_hash = ?, updated_at = datetime('now') WHERE profile_id = ?`
        )
        .bind(nextSalt, nextHash, session.profileId)
        .run();

      return jsonResponse({ ok: true });
    }

    if (action === 'delete_account') {
      const session = await resolveSession(request, env);
      if (!session) return jsonResponse({ error: 'Wymagane zalogowanie.' }, 401);

      const pw = typeof body.password === 'string' ? body.password : '';
      const account = await env.DB
        .prepare(
          `SELECT profile_id, password_salt, password_hash FROM user_accounts WHERE profile_id = ?`
        )
        .bind(session.profileId)
        .first<{ profile_id: string; password_salt: string; password_hash: string }>();

      if (!account) return jsonResponse({ error: 'Konto nie istnieje.' }, 404);
      const pwHash = await pbkdf2Hash(pw, account.password_salt);
      if (!constantTimeEqual(pwHash, account.password_hash)) {
        return jsonResponse({ error: 'Nieprawidłowe hasło — konto nie zostało usunięte.' }, 401);
      }

      try {
        await env.DB.prepare(`DELETE FROM user_preferences WHERE profile_id = ?`).bind(session.profileId).run();
      } catch {
        // tabela user_preferences może jeszcze nie istnieć
      }

      await env.DB.batch([
        env.DB.prepare(`DELETE FROM section_progress WHERE sync_code = ?`).bind(session.profileId),
        env.DB.prepare(`DELETE FROM section_items WHERE sync_code = ?`).bind(session.profileId),
        env.DB.prepare(`DELETE FROM section_profiles WHERE sync_code = ?`).bind(session.profileId),
        env.DB.prepare(`DELETE FROM user_sessions WHERE profile_id = ?`).bind(session.profileId),
        env.DB.prepare(`DELETE FROM user_accounts WHERE profile_id = ?`).bind(session.profileId),
      ]);

      return jsonResponse(
        { ok: true, authenticated: false, profileId: null },
        200,
        buildSessionCookie('', 0)
      );
    }

    return jsonResponse({ error: 'Nieznana akcja uwierzytelniania.' }, 400);
  } catch (err) {
    console.error('POST /api/auth error:', err);
    return jsonResponse({ error: 'Błąd operacji na profilu użytkownika.' }, 500);
  }
};
