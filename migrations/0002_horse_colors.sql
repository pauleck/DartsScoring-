-- Saved Horse Race coat and jockey colors per player.

CREATE TABLE IF NOT EXISTS player_colors (
  name         TEXT PRIMARY KEY COLLATE NOCASE,
  horse_color  TEXT NOT NULL,
  jockey_color TEXT NOT NULL,
  updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
