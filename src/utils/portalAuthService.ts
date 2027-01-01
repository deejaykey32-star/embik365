// Usługa anonimowej rejestracji i logowania Zero-PII (/api/auth)
// Serwer NIGDY nie przechowuje jawnego pseudonimu, e-maila, imienia ani IP użytkownika.
// Pseudonim wyświetlany przechowywany jest wyłącznie lokalnie w przeglądarce (localStorage).

export const PORTAL_AUTH_EVENT = 'wnr365-auth-changed';
const LOCAL_ALIAS_KEY = 'wnr365_profile_alias_v1';

export interface PortalAuthState {
  authenticated: boolean;
  profileId: string | null;
  alias: string;
  checked: boolean;
}

function getLocalAlias(): string {
  try {
    return (localStorage.getItem(LOCAL_ALIAS_KEY) || '').trim();
  } catch {
    return '';
  }
}

function setLocalAlias(alias: string) {
  try {
    const clean = alias.trim().slice(0, 32);
    if (clean) {
      localStorage.setItem(LOCAL_ALIAS_KEY, clean);
    } else {
      localStorage.removeItem(LOCAL_ALIAS_KEY);
    }
  } catch {
    // ignore
  }
}

function emitAuthChanged(state: PortalAuthState) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PORTAL_AUTH_EVENT, { detail: state }));
  }
}

export async function fetchAuthSession(): Promise<PortalAuthState> {
  try {
    const res = await fetch('/api/auth', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) {
      return { authenticated: false, profileId: null, alias: '', checked: true };
    }
    const data = (await res.json()) as { authenticated?: boolean; profileId?: string | null };
    const authenticated = Boolean(data.authenticated && data.profileId);
    const state: PortalAuthState = {
      authenticated,
      profileId: authenticated ? (data.profileId ?? null) : null,
      alias: authenticated ? getLocalAlias() : '',
      checked: true,
    };
    return state;
  } catch {
    return { authenticated: false, profileId: null, alias: '', checked: true };
  }
}

export async function registerPortalProfile(
  login: string,
  password: string
): Promise<{ ok: boolean; profileId?: string; recoveryKey?: string; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'register', login, password }),
  });
  const data = (await res.json()) as {
    ok?: boolean;
    profileId?: string;
    recoveryKey?: string;
    error?: string;
  };
  if (!res.ok || !data.ok || !data.profileId) {
    return { ok: false, error: data.error || 'Nie udało się utworzyć profilu.' };
  }
  setLocalAlias(login);
  emitAuthChanged({
    authenticated: true,
    profileId: data.profileId,
    alias: login.trim(),
    checked: true,
  });
  return { ok: true, profileId: data.profileId, recoveryKey: data.recoveryKey };
}

export async function loginPortalProfile(
  login: string,
  password: string
): Promise<{ ok: boolean; profileId?: string; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'login', login, password }),
  });
  const data = (await res.json()) as { ok?: boolean; profileId?: string; error?: string };
  if (!res.ok || !data.ok || !data.profileId) {
    return { ok: false, error: data.error || 'Nieprawidłowy pseudonim lub hasło.' };
  }
  setLocalAlias(login);
  emitAuthChanged({
    authenticated: true,
    profileId: data.profileId,
    alias: login.trim(),
    checked: true,
  });
  return { ok: true, profileId: data.profileId };
}

export async function logoutPortalProfile(): Promise<void> {
  try {
    await fetch('/api/auth', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
  } finally {
    setLocalAlias('');
    emitAuthChanged({
      authenticated: false,
      profileId: null,
      alias: '',
      checked: true,
    });
  }
}

export async function recoverPortalProfile(
  login: string,
  recoveryKey: string,
  newPassword: string
): Promise<{ ok: boolean; profileId?: string; recoveryKey?: string; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'recover', login, recoveryKey, newPassword }),
  });
  const data = (await res.json()) as {
    ok?: boolean;
    profileId?: string;
    recoveryKey?: string;
    error?: string;
  };
  if (!res.ok || !data.ok || !data.profileId) {
    return { ok: false, error: data.error || 'Nie udało się odzyskać dostępu.' };
  }
  setLocalAlias(login);
  emitAuthChanged({
    authenticated: true,
    profileId: data.profileId,
    alias: login.trim(),
    checked: true,
  });
  return { ok: true, profileId: data.profileId, recoveryKey: data.recoveryKey };
}

export async function changePortalPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'change_password', currentPassword, newPassword }),
  });
  const data = (await res.json()) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) {
    return { ok: false, error: data.error || 'Nie udało się zmienić hasła.' };
  }
  return { ok: true };
}

export async function deletePortalAccount(
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete_account', password }),
  });
  const data = (await res.json()) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) {
    return { ok: false, error: data.error || 'Nie udało się usunąć profilu.' };
  }
  setLocalAlias('');
  emitAuthChanged({
    authenticated: false,
    profileId: null,
    alias: '',
    checked: true,
  });
  return { ok: true };
}
