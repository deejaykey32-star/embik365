CREATE TABLE IF NOT EXISTS section_profiles (
  sync_code TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS section_progress (
  sync_code TEXT NOT NULL,
  section_id TEXT NOT NULL,
  item_key TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  is_completed INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (sync_code, section_id, item_key),
  FOREIGN KEY (sync_code) REFERENCES section_profiles(sync_code) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_section_progress_lookup
  ON section_progress(sync_code, section_id);

CREATE TABLE IF NOT EXISTS section_items (
  id TEXT PRIMARY KEY,
  sync_code TEXT NOT NULL,
  section_id TEXT NOT NULL,
  date_key TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  is_completed INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (sync_code) REFERENCES section_profiles(sync_code) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_section_items_lookup
  ON section_items(sync_code, section_id);
