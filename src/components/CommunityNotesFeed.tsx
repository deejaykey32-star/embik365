import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MessageSquare,
  StickyNote,
  Activity,
  Send,
  Flag,
  Pencil,
  Trash2,
  Check,
  X,
  ShieldAlert,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export interface CommunityPost {
  id: string;
  page_slug: string;
  entry_type: 'comment' | 'note' | 'activity';
  nickname: string;
  content: string;
  status: 'published' | 'reported' | 'hidden';
  report_count: number;
  created_at: string;
  updated_at: string | null;
  isOwner: boolean;
}

interface Props {
  pageSlug: string;
  pageLabel?: string;
}

const ANON_SESSION_STORAGE_KEY = 'wnr365_anon_session_v1';
const ANON_NICK_STORAGE_KEY = 'wnr365_anon_nick_v1';

const REACTIONS: Array<{ id: 'amen' | 'pray' | 'heart' | 'light'; emoji: string; label: string }> = [
  { id: 'amen', emoji: '🙏', label: 'Amen' },
  { id: 'pray', emoji: '🕯️', label: 'Modlę się' },
  { id: 'heart', emoji: '💛', label: 'Wdzięczność' },
  { id: 'light', emoji: '✨', label: 'Światło' },
];

function getOrCreateBrowserSessionToken(): string {
  try {
    const existing = localStorage.getItem(ANON_SESSION_STORAGE_KEY);
    if (existing && existing.length >= 24) return existing;
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    const token = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    localStorage.setItem(ANON_SESSION_STORAGE_KEY, token);
    return token;
  } catch {
    return 'fallback-ephemeral-session-token-00000000';
  }
}

function formatRelativeDate(iso: string): string {
  try {
    const dt = new Date(iso);
    const diffMs = Date.now() - dt.getTime();
    const mins = Math.floor(diffMs / 60_000);
    if (mins < 1) return 'przed chwilą';
    if (mins < 60) return `${mins} min temu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} godz. temu`;
    return dt.toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const CommunityNotesFeed: React.FC<Props> = ({ pageSlug, pageLabel }) => {
  const sessionToken = useMemo(() => getOrCreateBrowserSessionToken(), []);

  const [scope, setScope] = useState<'page' | 'feed'>('page');
  const [filterType, setFilterType] = useState<'all' | 'comment' | 'note'>('all');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [reactions, setReactions] = useState<Record<string, number>>({ amen: 0, pray: 0, heart: 0, light: 0 });
  const [myReactions, setMyReactions] = useState<string[]>([]);
  const [turnstileEnabled, setTurnstileEnabled] = useState(false);

  const [loading, setLoading] = useState(false);
  const [needsD1Setup, setNeedsD1Setup] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // Formularz dodawania (bez logowania)
  const [entryType, setEntryType] = useState<'comment' | 'note'>('comment');
  const [nickname, setNickname] = useState<string>(() => {
    try {
      return localStorage.getItem(ANON_NICK_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [content, setContent] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edycja własnego wpisu
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Zgłoszone w tej sesji
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({
        page_slug: pageSlug,
        scope,
        type: filterType,
        limit: '50',
      });
      const res = await fetch(`/api/comments?${params.toString()}`, {
        headers: {
          'X-Session-Token': sessionToken,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503 && data?.needsD1Setup) {
        setNeedsD1Setup(true);
        setPosts([]);
        return;
      }
      if (!res.ok) {
        setErrorMsg(data?.error || 'Nie udało się pobrać wpisów.');
        return;
      }
      setNeedsD1Setup(false);
      setPosts(Array.isArray(data.posts) ? data.posts : []);
      if (data.reactions) setReactions(data.reactions);
      if (Array.isArray(data.myReactions)) setMyReactions(data.myReactions);
      setTurnstileEnabled(Boolean(data.turnstileEnabled));
    } catch {
      setErrorMsg('Brak połączenia z API komentarzy.');
    } finally {
      setLoading(false);
    }
  }, [pageSlug, scope, filterType, sessionToken]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleReact = async (reactionId: 'amen' | 'pray' | 'heart' | 'light') => {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Token': sessionToken,
        },
        body: JSON.stringify({
          action: 'react',
          page_slug: pageSlug,
          reaction: reactionId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.needsD1Setup) setNeedsD1Setup(true);
        else setErrorMsg(data?.error || 'Nie udało się zapisać reakcji.');
        return;
      }
      setReactions((prev) => ({ ...prev, [reactionId]: data.count ?? prev[reactionId] }));
      setMyReactions((prev) =>
        data.active ? Array.from(new Set([...prev, reactionId])) : prev.filter((r) => r !== reactionId)
      );
    } catch {
      setErrorMsg('Nie udało się wysłać reakcji.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);

    const trimmed = content.trim();
    if (trimmed.length < 3) {
      setErrorMsg('Wpisz co najmniej 3 znaki.');
      return;
    }
    if (trimmed.length > 1000) {
      setErrorMsg('Treść może mieć maksymalnie 1000 znaków.');
      return;
    }

    setSubmitting(true);
    try {
      try {
        if (nickname.trim()) localStorage.setItem(ANON_NICK_STORAGE_KEY, nickname.trim().slice(0, 40));
      } catch {
        // ignore storage errors
      }

      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Token': sessionToken,
        },
        body: JSON.stringify({
          action: 'create',
          page_slug: pageSlug,
          entry_type: entryType,
          nickname: nickname.trim().slice(0, 40),
          content: trimmed,
          website: honeypot, // pole pułapka (honeypot)
          turnstileToken: turnstileToken || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.needsD1Setup) setNeedsD1Setup(true);
        setErrorMsg(data?.error || 'Nie udało się dodać wpisu.');
        return;
      }

      setContent('');
      setNoticeMsg(entryType === 'note' ? 'Publiczna notatka została dodana.' : 'Komentarz został opublikowany.');
      if (data.post) {
        setPosts((prev) => [data.post as CommunityPost, ...prev]);
      } else {
        fetchPosts();
      }
    } catch {
      setErrorMsg('Błąd sieci podczas wysyłania wpisu.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editingContent.trim();
    if (trimmed.length < 3 || trimmed.length > 1000) {
      setErrorMsg('Edytowana treść musi zawierać od 3 do 1000 znaków.');
      return;
    }
    setSavingEdit(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/comments', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Token': sessionToken,
        },
        body: JSON.stringify({ id, content: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Nie udało się zaktualizować wpisu.');
        return;
      }
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, content: trimmed, updated_at: data.updated_at || new Date().toISOString() } : p))
      );
      setEditingId(null);
      setEditingContent('');
      setNoticeMsg('Wpis został zaktualizowany.');
    } catch {
      setErrorMsg('Błąd sieci podczas zapisywania zmian.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Czy na pewno chcesz usunąć ten wpis?')) return;
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/comments?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          'X-Session-Token': sessionToken,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Nie udało się usunąć wpisu.');
        return;
      }
      setPosts((prev) => prev.filter((p) => p.id !== id));
      setNoticeMsg('Wpis został usunięty.');
    } catch {
      setErrorMsg('Błąd sieci podczas usuwania wpisu.');
    }
  };

  const handleReport = async (id: string) => {
    if (reportedIds[id]) return;
    if (!window.confirm('Zgłosić ten wpis do moderacji (np. naruszenie prywatności / RODO)?')) return;
    setErrorMsg(null);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Token': sessionToken,
        },
        body: JSON.stringify({
          action: 'report',
          id,
          reason: 'Zgłoszenie naruszenia prywatności / art. 17 RODO',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Nie udało się wysłać zgłoszenia.');
        return;
      }
      setReportedIds((prev) => ({ ...prev, [id]: true }));
      if (data.status === 'hidden') {
        setPosts((prev) => prev.filter((p) => p.id !== id));
      }
      setNoticeMsg(data.message || 'Zgłoszenie zostało przyjęte.');
    } catch {
      setErrorMsg('Błąd sieci podczas zgłaszania naruszenia.');
    }
  };

  return (
    <section
      aria-label="Komentarze, notatki publiczne i aktywność społeczności"
      className="max-w-4xl mx-auto px-3 sm:px-6 my-8"
    >
      <div className="rounded-3xl bg-[var(--c-surface)] border border-[var(--c-border)] shadow-sm p-4 sm:p-6 space-y-5 transition-colors">
        {/* Nagłówek + przełącznik Ta strona / Feed aktywności */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--c-border)] pb-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h2 className="font-heading-cinzel font-bold text-base sm:text-lg text-[var(--c-text)]">
                Komentarze, notatki i aktywność
              </h2>
            </div>
            <p className="text-xs ui-muted">
              Publiczna przestrzeń refleksji bez logowania ·{' '}
              <span className="font-medium text-[var(--c-text-soft)]">{pageLabel || pageSlug}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="inline-flex rounded-xl bg-[var(--c-card)] border border-[var(--c-border)] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setScope('page')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                  scope === 'page'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-[var(--c-text-soft)] hover:text-[var(--c-text)]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Ta strona</span>
              </button>
              <button
                type="button"
                onClick={() => setScope('feed')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                  scope === 'feed'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-[var(--c-text-soft)] hover:text-[var(--c-text)]'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Feed aktywności</span>
              </button>
            </div>

            <button
              type="button"
              onClick={fetchPosts}
              disabled={loading}
              className="p-2 rounded-xl bg-[var(--c-card)] border border-[var(--c-border)] text-[var(--c-text-soft)] hover:border-amber-500/50 transition cursor-pointer disabled:opacity-50"
              title="Odśwież wpisy"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Szybkie reakcje / aktywność dla podstrony */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider ui-muted mr-1">
            Reakcja:
          </span>
          {REACTIONS.map((r) => {
            const active = myReactions.includes(r.id);
            const count = reactions[r.id] || 0;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleReact(r.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-amber-600/15 dark:bg-amber-500/20 border-amber-500 text-amber-900 dark:text-amber-200'
                    : 'bg-[var(--c-card)] border-[var(--c-border)] text-[var(--c-text-soft)] hover:border-amber-500/50'
                }`}
              >
                <span>{r.emoji}</span>
                <span>{r.label}</span>
                <span className="font-mono text-[11px] opacity-80">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Formularz dodawania (bez logowania, minimalizacja danych RODO) */}
        <form onSubmit={handleSubmit} className="rounded-2xl bg-[var(--c-card)] border border-[var(--c-border)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-[var(--c-surface)] border border-[var(--c-border)] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setEntryType('comment')}
                className={`px-3 py-1 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                  entryType === 'comment'
                    ? 'bg-amber-600 text-white'
                    : 'text-[var(--c-text-soft)] hover:text-[var(--c-text)]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Komentarz</span>
              </button>
              <button
                type="button"
                onClick={() => setEntryType('note')}
                className={`px-3 py-1 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                  entryType === 'note'
                    ? 'bg-amber-600 text-white'
                    : 'text-[var(--c-text-soft)] hover:text-[var(--c-text)]'
                }`}
              >
                <StickyNote className="w-3.5 h-3.5" />
                <span>Publiczna notatka</span>
              </button>
            </div>

            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={40}
              placeholder="Pseudonim (opcjonalnie, domyślnie „Gość”)"
              aria-label="Opcjonalny pseudonim"
              className="flex-1 min-w-[200px] sm:max-w-xs px-3 py-1.5 rounded-xl text-xs sm:text-sm bg-[var(--c-surface)] border border-[var(--c-border)] text-[var(--c-text)] placeholder:text-[var(--c-text-soft)]/60 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Ukryte pole pułapka (honeypot) przeciwko botom spamującym */}
          <div
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}
          >
            <label htmlFor="community-hp-website">Strona WWW</label>
            <input
              id="community-hp-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              maxLength={1000}
              required
              placeholder={
                entryType === 'note'
                  ? 'Zapisz publiczną notatkę lub myśl do dzisiejszego rozważania (3–1000 znaków)...'
                  : 'Podziel się krótkim komentarzem lub refleksją (3–1000 znaków)...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[var(--c-surface)] border border-[var(--c-border)] text-[var(--c-text)] placeholder:text-[var(--c-text-soft)]/60 focus:outline-none focus:border-amber-500 resize-y"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] ui-muted">
              <span>{content.trim().length} / 1000 znaków</span>

              {/* Miejsce pod opcjonalny widget Cloudflare Turnstile */}
              {turnstileEnabled && (
                <div
                  data-turnstile-slot="true"
                  className="text-[11px] text-amber-700 dark:text-amber-300 font-medium"
                >
                  Weryfikacja antyspamowa Cloudflare Turnstile aktywna
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || content.trim().length < 3}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Wysyłanie...' : entryType === 'note' ? 'Dodaj notatkę' : 'Dodaj komentarz'}</span>
              </button>
            </div>
          </div>

          {/* Wymagany komunikat RODO / GDPiR */}
          <div className="flex items-start gap-2 pt-2 border-t border-[var(--c-border)] text-[11px] leading-relaxed text-[var(--c-text-soft)]">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p>
              Nie zamieszczaj w komentarzach i notatkach danych osobowych (swoich ani innych osób), numerów kontaktowych ani treści poufnych.
            </p>
          </div>
        </form>

        {/* Komunikaty stanu */}
        {needsD1Setup && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              Baza danych Cloudflare D1 nie została jeszcze podpięta w tym środowisku. Utwórz bazę przez{' '}
              <code className="font-mono font-bold">wrangler d1 create</code> i wykonaj migrację{' '}
              <code className="font-mono font-bold">schema.sql</code>.
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 font-medium">
            {errorMsg}
          </div>
        )}

        {noticeMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
            {noticeMsg}
          </div>
        )}

        {/* Filtry typu wpisu */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs">
            {(['all', 'comment', 'note'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 rounded-lg border font-semibold transition cursor-pointer ${
                  filterType === t
                    ? 'bg-amber-600/15 border-amber-500 text-amber-900 dark:text-amber-200'
                    : 'bg-[var(--c-card)] border-[var(--c-border)] text-[var(--c-text-soft)] hover:text-[var(--c-text)]'
                }`}
              >
                {t === 'all' ? 'Wszystkie' : t === 'comment' ? 'Komentarze' : 'Notatki'}
              </button>
            ))}
          </div>
          <span className="text-[11px] ui-muted">
            {posts.length} {posts.length === 1 ? 'wpis' : 'wpisów'}
          </span>
        </div>

        {/* Lista wpisów (renderowanie wyłącznie jako zwykły tekst — 100% ochrona przed XSS) */}
        <div className="space-y-3">
          {!loading && posts.length === 0 && !needsD1Setup && (
            <div className="text-center py-8 px-4 rounded-2xl bg-[var(--c-card)] border border-dashed border-[var(--c-border)] text-xs ui-muted">
              Brak wpisów {scope === 'page' ? 'dla tej strony' : 'w feedzie aktywności'}. Bądź pierwszą osobą, która zostawi refleksję!
            </div>
          )}

          {posts.map((post) => {
            const isEditing = editingId === post.id;
            return (
              <article
                key={post.id}
                className="p-4 rounded-2xl bg-[var(--c-card)] border border-[var(--c-border)] space-y-2 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs sm:text-sm text-[var(--c-text)]">
                      {post.nickname || 'Gość'}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        post.entry_type === 'note'
                          ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30'
                          : 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {post.entry_type === 'note' ? 'Notatka' : 'Komentarz'}
                    </span>
                    {scope === 'feed' && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--c-surface)] border border-[var(--c-border)] ui-muted">
                        /{post.page_slug}
                      </span>
                    )}
                    <span className="text-[11px] ui-muted">
                      {formatRelativeDate(post.created_at)}
                      {post.updated_at ? ' (edytowano)' : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {post.isOwner && !isEditing && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(post.id);
                            setEditingContent(post.content);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-[var(--c-text-soft)] hover:text-amber-600 dark:hover:text-amber-300 hover:bg-amber-500/10 transition cursor-pointer"
                          title="Edytuj swój wpis"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edytuj</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(post.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-[var(--c-text-soft)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                          title="Usuń swój wpis"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Usuń</span>
                        </button>
                      </>
                    )}

                    {!post.isOwner && (
                      <button
                        type="button"
                        onClick={() => handleReport(post.id)}
                        disabled={Boolean(reportedIds[post.id])}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-[var(--c-text-soft)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 transition cursor-pointer"
                        title="Zgłoś naruszenie prywatności lub regulaminu (art. 17 RODO)"
                      >
                        <Flag className="w-3 h-3" />
                        <span>{reportedIds[post.id] ? 'Zgłoszono' : 'Zgłoś naruszenie'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      rows={3}
                      maxLength={1000}
                      className="w-full px-3 py-2 rounded-xl text-sm bg-[var(--c-surface)] border border-amber-500/50 text-[var(--c-text)] focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditingContent('');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--c-surface)] border border-[var(--c-border)] text-[var(--c-text-soft)] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Anuluj</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(post.id)}
                        disabled={savingEdit}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{savingEdit ? 'Zapisywanie...' : 'Zapisz'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--c-text)] leading-relaxed whitespace-pre-wrap break-words">
                    {post.content}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
