import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  KeyRound,
  LogIn,
  LogOut,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  PortalAuthState,
  changePortalPassword,
  deletePortalAccount,
  loginPortalProfile,
  logoutPortalProfile,
  recoverPortalProfile,
  registerPortalProfile,
} from '../utils/portalAuthService';
import { fetchSectionD1State } from '../utils/sectionD1Service';
import { exportUserGdprData } from '../utils/userPreferencesService';

interface Props {
  isOpen: boolean;
  initialTab?: 'login' | 'register' | 'recover';
  auth: PortalAuthState;
  onClose: () => void;
}

export const UserProfileModal: React.FC<Props> = ({
  isOpen,
  initialTab = 'login',
  auth,
  onClose,
}) => {
  const [tab, setTab] = useState<'login' | 'register' | 'recover'>(initialTab);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [recoveryKeyInput, setRecoveryKeyInput] = useState('');

  // Logged-in actions
  const [curPassword, setCurPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [issuedRecoveryKey, setIssuedRecoveryKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [d1Stats, setD1Stats] = useState<{ sections: number; completed: number; items: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setError(null);
      setNotice(null);
      if (auth.authenticated) {
        void fetchSectionD1State()
          .then((res) => {
            if (!res.authenticated) return;
            const entries = Object.values(res.summary || {});
            const completed = entries.reduce((sum, e) => sum + (e.completedCount || 0), 0);
            const items = entries.reduce((sum, e) => sum + (e.itemsCount || 0), 0);
            setD1Stats({ sections: entries.length, completed, items });
          })
          .catch(() => {});
      } else {
        setD1Stats(null);
      }
    }
  }, [isOpen, initialTab, auth.authenticated]);

  if (!isOpen) return null;

  const resetMessages = () => {
    setError(null);
    setNotice(null);
  };

  const handleCopyRecovery = async () => {
    if (!issuedRecoveryKey) return;
    try {
      await navigator.clipboard.writeText(issuedRecoveryKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      const res = await loginPortalProfile(login, password);
      if (!res.ok) {
        setError(res.error || 'Błąd logowania.');
        return;
      }
      setPassword('');
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (password !== password2) {
      setError('Hasła nie są identyczne.');
      return;
    }
    setBusy(true);
    try {
      const res = await registerPortalProfile(login, password);
      if (!res.ok) {
        setError(res.error || 'Błąd rejestracji.');
        return;
      }
      setPassword('');
      setPassword2('');
      if (res.recoveryKey) {
        setIssuedRecoveryKey(res.recoveryKey);
      } else {
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      const res = await recoverPortalProfile(login, recoveryKeyInput, newPassword);
      if (!res.ok) {
        setError(res.error || 'Błąd odzyskiwania dostępu.');
        return;
      }
      setRecoveryKeyInput('');
      setNewPassword('');
      if (res.recoveryKey) {
        setIssuedRecoveryKey(res.recoveryKey);
      } else {
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      const res = await changePortalPassword(curPassword, newPassword);
      if (!res.ok) {
        setError(res.error || 'Nie udało się zmienić hasła.');
        return;
      }
      setCurPassword('');
      setNewPassword('');
      setNotice('Hasło zostało bezpiecznie zaktualizowane.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportGdpr = async () => {
    resetMessages();
    setBusy(true);
    try {
      const res = await exportUserGdprData();
      if (!res.ok) {
        setError(res.error || 'Nie udało się pobrać eksportu RODO.');
      } else {
        setNotice('Pobrano kopię wszystkich danych z bazy D1 (JSON, art. 15 i 20 RODO).');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logoutPortalProfile();
      setIssuedRecoveryKey(null);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      const res = await deletePortalAccount(deletePassword);
      if (!res.ok) {
        setError(res.error || 'Nie udało się usunąć profilu.');
        return;
      }
      setDeletePassword('');
      setShowDeleteConfirm(false);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-text)] p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-300 shrink-0">
              {auth.authenticated ? <UserCheck className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="font-heading-cinzel text-lg font-bold leading-tight">
                {issuedRecoveryKey
                  ? 'Zapisz klucz odzyskiwania'
                  : auth.authenticated
                  ? 'Twój indywidualny profil'
                  : 'Profil użytkownika (Zero-PII)'}
              </h2>
              <p className="text-[11px] ui-muted">
                Cloudflare D1 • bez e-maila i danych osobowych
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--c-accent-soft)] cursor-pointer"
            aria-label="Zamknij"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Recovery key confirmation screen */}
        {issuedRecoveryKey ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed space-y-2">
              <p className="font-semibold text-amber-800 dark:text-amber-200">
                To jedyny sposób na odzyskanie hasła, ponieważ nie zbieramy adresu e-mail ani telefonu!
              </p>
              <p className="text-[var(--c-text-soft)]">
                Zapisz ten klucz w bezpiecznym miejscu (menedżer haseł, notatnik offline). Po zamknięciu
                tego okna nie będzie można go ponownie wyświetlić.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[var(--c-accent)] bg-[var(--c-bg)] px-3 py-2.5">
              <span className="font-mono text-sm sm:text-base font-bold tracking-wider select-all">
                {issuedRecoveryKey}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyRecovery()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--c-surface)] text-xs font-semibold cursor-pointer shrink-0"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey ? 'Skopiowano' : 'Kopiuj'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIssuedRecoveryKey(null);
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              Zapisałem klucz — przejdź do portalu
            </button>
          </div>
        ) : auth.authenticated ? (
          /* Logged-in profile panel */
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-600/10 p-3.5 text-xs space-y-2">
              <div className="font-semibold text-emerald-800 dark:text-emerald-200">
                Zalogowano: {auth.alias || 'Profil indywidualny'}
              </div>
              <div className="font-mono text-[11px] opacity-80">
                ID profilu D1: {auth.profileId}
              </div>
              <p className="text-[11px] text-[var(--c-text-soft)]">
                W bazie Cloudflare D1 zapisujemy wyłącznie Twój postęp we wszystkich 5 kategoriach,
                zakładki, pozycję e-booków, ustawienia czcionki/motywu/lektora oraz Twoje notatki — zero danych osobowych (RODO).
              </p>
              {d1Stats && (
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-lg border border-emerald-500/25 bg-[var(--c-bg)]/80 p-2">
                    <div className="text-sm font-bold text-[var(--c-text)] tabular-nums">{d1Stats.completed}</div>
                    <div className="text-[10px] ui-muted">Ukończone</div>
                  </div>
                  <div className="rounded-lg border border-emerald-500/25 bg-[var(--c-bg)]/80 p-2">
                    <div className="text-sm font-bold text-[var(--c-text)] tabular-nums">{d1Stats.items}</div>
                    <div className="text-[10px] ui-muted">Notatki / cele</div>
                  </div>
                  <div className="rounded-lg border border-emerald-500/25 bg-[var(--c-bg)]/80 p-2">
                    <div className="text-sm font-bold text-[var(--c-text)] tabular-nums">{d1Stats.sections}</div>
                    <div className="text-[10px] ui-muted">Sekcje w D1</div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}
            {notice && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                {notice}
              </div>
            )}

            <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-2.5 border-t border-[var(--c-border)] pt-4">
              <div className="text-xs font-bold uppercase tracking-wider ui-accent flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                Zmień hasło
              </div>
              <input
                type="password"
                required
                value={curPassword}
                onChange={(e) => setCurPassword(e.target.value)}
                placeholder="Obecne hasło"
                className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nowe hasło (min. 8 znaków)"
                className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] hover:border-[var(--c-accent)] text-xs font-semibold cursor-pointer"
              >
                {busy ? 'Zapisywanie…' : 'Zaktualizuj hasło'}
              </button>
            </form>

            <div className="flex flex-col gap-2 border-t border-[var(--c-border)] pt-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleExportGdpr()}
                className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] hover:border-[var(--c-accent)] text-[var(--c-text)] text-xs font-semibold cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5 ui-accent" />
                Pobierz kopię moich danych D1 (RODO JSON)
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleLogout()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--c-accent)] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Wyloguj się
              </button>

              <button
                type="button"
                onClick={() => setShowDeleteConfirm((v) => !v)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Usuń mój profil i wszystkie dane z D1
              </button>

              {showDeleteConfirm && (
                <form onSubmit={(e) => void handleDelete(e)} className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 space-y-2">
                  <p className="text-[11px] text-rose-800 dark:text-rose-200 leading-relaxed">
                    Operacja jest nieodwracalna: natychmiast usuwa konto, sesje, cały postęp i wszystkie
                    zapisane elementy z bazy Cloudflare D1.
                  </p>
                  <input
                    type="password"
                    required
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Potwierdź hasłem"
                    className="w-full rounded-lg border border-rose-500/40 bg-[var(--c-surface)] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Usuń bezpowrotnie
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Unauthenticated login / register / recover tabs */
          <div className="space-y-4">
            {/* Privacy by Design box */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-600/10 p-3 text-[11px] leading-relaxed text-[var(--c-text-soft)]">
              <strong className="text-emerald-800 dark:text-emerald-200 block mb-0.5">
                Privacy by Design — bez danych osobowych (RODO):
              </strong>
              Nie zbieramy e-maila, imienia, nazwiska, telefonu ani adresu IP. Pseudonim i hasło są
              jednostronnie hashowane (SHA-256 + PBKDF2 100 000 iteracji). W polach notatek nie
              wpisuj danych osobowych.
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)] text-xs font-semibold">
              {([
                ['login', 'Logowanie'],
                ['register', 'Rejestracja'],
                ['recover', 'Odzyskaj'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    resetMessages();
                  }}
                  className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                    tab === id
                      ? 'bg-[var(--c-accent)] text-white'
                      : 'text-[var(--c-text-soft)] hover:text-[var(--c-text)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            {tab === 'login' && (
              <form onSubmit={(e) => void handleLogin(e)} className="space-y-3">
                <input
                  type="text"
                  required
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Anonimowy pseudonim (bez @)"
                  autoComplete="username"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Hasło"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--c-accent)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  {busy ? 'Logowanie…' : 'Zaloguj się'}
                </button>
              </form>
            )}

            {tab === 'register' && (
              <form onSubmit={(e) => void handleRegister(e)} className="space-y-3">
                <input
                  type="text"
                  required
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Wybierz anonimowy pseudonim (3–32 znaki, bez @)"
                  autoComplete="username"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Hasło (min. 8 znaków)"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  placeholder="Powtórz hasło"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  {busy ? 'Tworzenie profilu…' : 'Utwórz anonimowy profil'}
                </button>
              </form>
            )}

            {tab === 'recover' && (
              <form onSubmit={(e) => void handleRecover(e)} className="space-y-3">
                <input
                  type="text"
                  required
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Anonimowy pseudonim"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={recoveryKeyInput}
                  onChange={(e) => setRecoveryKeyInput(e.target.value)}
                  placeholder="Klucz odzyskiwania (REC-XXXX-XXXX-XXXX)"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm font-mono uppercase"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nowe hasło (min. 8 znaków)"
                  className="w-full rounded-xl border border-[var(--c-border)] bg-[var(--c-bg)] px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 rounded-xl bg-[var(--c-accent)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {busy ? 'Odzyskiwanie…' : 'Ustaw nowe hasło'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
