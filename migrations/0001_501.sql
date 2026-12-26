-- 501 results. Every table is plain facts; stats are worked out from them with queries or views.

CREATE TABLE players (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE
);

-- One row per match. ended_at and winner_id stay empty for a match that was left unfinished.
CREATE TABLE games (
  id          TEXT PRIMARY KEY,            -- made on the iPad, so sending a match twice never doubles it
  type        TEXT NOT NULL,               -- '501'
  started_at  TEXT NOT NULL,               -- UTC, ISO 8601
  ended_at    TEXT,
  winner_id   INTEGER REFERENCES players(id),
  darts       INTEGER NOT NULL,            -- darts thrown by everyone in the match
  app_version TEXT,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX games_started ON games(started_at);

-- One row per player in each match
CREATE TABLE game_players (
  game_id   TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  seat      INTEGER NOT NULL,              -- 0 threw first
  player_id INTEGER NOT NULL REFERENCES players(id),
  darts     INTEGER NOT NULL,              -- darts this player threw; for the winner, darts to finish
  points    INTEGER NOT NULL,              -- points that counted (busts score nothing)
  left_over INTEGER NOT NULL,              -- 0 for the winner
  won       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (game_id, seat)
) WITHOUT ROWID;
CREATE INDEX game_players_player ON game_players(player_id);

-- One row per dart
CREATE TABLE darts (
  game_id      TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  turn         INTEGER NOT NULL,           -- 0, 1, 2... through the whole match
  dart         INTEGER NOT NULL,           -- 1, 2 or 3
  player_id    INTEGER NOT NULL REFERENCES players(id),
  code         TEXT NOT NULL,              -- 'T20', 'D16', 'S5', 'S25', 'Bull' or 'Miss'
  number       INTEGER NOT NULL,           -- 1 to 20, 25 for either bull, 0 for a miss
  multiplier   INTEGER NOT NULL,           -- 1, 2, 3, or 0 for a miss
  points       INTEGER NOT NULL,           -- what the dart was worth
  score_before INTEGER NOT NULL,           -- what the player had left when throwing it
  bust         INTEGER NOT NULL DEFAULT 0, -- 1 if this dart's turn was a bust, so its points did not count
  checkout     INTEGER NOT NULL DEFAULT 0, -- 1 for the dart that won the match
  thrown_at    TEXT NOT NULL,              -- when the turn was saved
  PRIMARY KEY (game_id, turn, dart)
) WITHOUT ROWID;
CREATE INDEX darts_player ON darts(player_id, code);

-- Handy views for the Cloudflare console
CREATE VIEW matches_501 AS
SELECT g.id, g.started_at, g.ended_at, w.name AS winner, gp.darts AS darts_to_win, g.darts AS total_darts,
       (SELECT group_concat(p.name || ' ' || x.left_over, ', ') FROM game_players x JOIN players p ON p.id = x.player_id WHERE x.game_id = g.id AND x.won = 0) AS others_left
FROM games g JOIN players w ON w.id = g.winner_id JOIN game_players gp ON gp.game_id = g.id AND gp.won = 1
WHERE g.type = '501';

CREATE VIEW player_totals_501 AS
SELECT p.name, COUNT(*) AS finished_matches, SUM(gp.won) AS wins, SUM(gp.darts) AS darts,
       ROUND(3.0 * SUM(gp.points) / SUM(gp.darts), 1) AS three_dart_average,
       MIN(CASE WHEN gp.won THEN gp.darts END) AS best_match_darts
FROM game_players gp JOIN games g ON g.id = gp.game_id JOIN players p ON p.id = gp.player_id
WHERE g.type = '501' AND g.ended_at IS NOT NULL AND gp.darts > 0 GROUP BY p.id;
