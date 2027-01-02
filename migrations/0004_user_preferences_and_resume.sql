-- Migracja 0004: Preferencje użytkownika, zakładki, pozycje czytnika, skala czcionki i "Kontynuuj ostatnią lekturę" w Cloudflare D1 (Zero-PII / RODO)

CREATE TABLE IF NOT EXISTS user_preferences (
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
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (profile_id) REFERENCES section_profiles(sync_code) ON DELETE CASCADE
);
