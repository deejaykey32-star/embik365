-- ============================================================================
-- Widoki na Raj (widokinaraj.pl) — Publiczne komentarze, notatki i aktywność
-- Baza danych: Cloudflare D1 (SQLite)
-- Zgodność z RODO / GDPiR (Privacy by Design):
--   - brak pól na e-mail, imię i nazwisko, telefon czy inne dane osobowe
--   - brak przechowywania surowych adresów IP
--   - przechowywany jest wyłącznie jednokierunkowy hash losowej sesji przeglądarki
--   - wsparcie dla moderacji i prawa do usunięcia (art. 17 RODO) przez kolumnę status
-- ============================================================================

CREATE TABLE IF NOT EXISTS community_posts (
  id TEXT PRIMARY KEY,
  page_slug TEXT NOT NULL,
  entry_type TEXT NOT NULL DEFAULT 'comment' CHECK (entry_type IN ('comment', 'note', 'activity')),
  nickname TEXT NOT NULL DEFAULT 'Gość',
  content TEXT NOT NULL,
  session_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'reported', 'hidden')),
  report_count INTEGER NOT NULL DEFAULT 0,
  report_reason TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_community_posts_slug_status_created
  ON community_posts (page_slug, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_posts_status_created
  ON community_posts (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_posts_session_hash
  ON community_posts (session_hash);

-- Lekkie reakcje/aktywności przypisane do podstrony (bez logowania, deduplikacja przez hash sesji)
CREATE TABLE IF NOT EXISTS community_reactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  page_slug TEXT NOT NULL,
  reaction TEXT NOT NULL CHECK (reaction IN ('amen', 'pray', 'heart', 'light')),
  session_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (page_slug, reaction, session_hash)
);

CREATE INDEX IF NOT EXISTS idx_community_reactions_slug
  ON community_reactions (page_slug, reaction);
