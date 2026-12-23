CREATE TABLE IF NOT EXISTS profiles (
  owner_id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  age INTEGER,
  has_avatar INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
