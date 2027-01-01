// The website itself is served from public/. Only /api/* reaches this code.
//   PUT /api/games/:id   store one match (sending it again replaces it; no turns deletes it)
//   GET /api/status      how many matches and darts are stored
//   GET /api/colors      saved Horse Race coat & jockey colors per player
//   PUT /api/colors      save Horse Race coat & jockey colors for players
// Every call needs the family passcode, kept in the Worker secret DARTS_PASSCODE.

const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const COLOR_HEX = /^#[0-9a-fA-F]{6}$/;

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    if (!env.DB || !env.DARTS_PASSCODE) return json({ error: 'The database is not set up yet' }, 503);
    if (!(await allowed(request, env))) return json({ error: 'Wrong passcode' }, 401);
    try {
      if (pathname === '/api/status' && request.method === 'GET') {
        return json(await env.DB.prepare('SELECT COUNT(*) AS games, COALESCE(SUM(darts), 0) AS darts FROM games').first());
      }
      if (pathname === '/api/games' && request.method === 'GET') return await getGames(env.DB);
      if (pathname === '/api/colors' && request.method === 'GET') return await getColors(env.DB);
      if (pathname === '/api/colors' && request.method === 'PUT') return await putColors(request, env.DB);
      const id = pathname.match(/^\/api\/games\/([\w.:-]{10,60})$/)?.[1];
      if (id && request.method === 'PUT') return await putGame(id, request, env.DB);
      return json({ error: 'Not found' }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: 'Something went wrong' }, 500);
    }
  }
};

async function ensureColorsTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS player_colors (
    name TEXT PRIMARY KEY COLLATE NOCASE,
    horse_color TEXT NOT NULL,
    jockey_color TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  )`).run();
}

async function getColors(db) {
  await ensureColorsTable(db);
  const { results } = await db.prepare('SELECT name, horse_color, jockey_color FROM player_colors').all();
  const colors = {};
  for (const r of results || []) colors[r.name] = { h: r.horse_color, j: r.jockey_color };
  return json({ colors });
}

async function putColors(request, db) {
  const text = await request.text();
  if (text.length > 10_000) return json({ error: 'Too big' }, 413);
  let body;
  try { body = JSON.parse(text); } catch { return json({ error: 'Not JSON' }, 400); }
  const entries = Object.entries(body?.colors || {});
  if (!entries.length || entries.length > 20) return json({ error: 'Bad colors' }, 400);
  await ensureColorsTable(db);
  const stmts = [];
  for (const [rawName, pair] of entries) {
    const name = String(rawName || '').trim();
    if (!name || name.length > 20 || !COLOR_HEX.test(pair?.h || '') || !COLOR_HEX.test(pair?.j || '')) {
      return json({ error: 'Bad color entry' }, 400);
    }
    stmts.push(
      db.prepare(`INSERT INTO player_colors (name, horse_color, jockey_color, updated_at)
        VALUES (?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        ON CONFLICT(name) DO UPDATE SET horse_color = excluded.horse_color, jockey_color = excluded.jockey_color, updated_at = excluded.updated_at`)
        .bind(name, pair.h.toUpperCase(), pair.j.toUpperCase())
    );
  }
  await db.batch(stmts);
  return json({ ok: true, count: stmts.length });
}

async function allowed(request, env) {
  const given = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  const hash = async (t) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const [a, b] = await Promise.all([hash(decodeURIComponentSafe(given)), hash(env.DARTS_PASSCODE.trim())]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function decodeURIComponentSafe(t) { try { return decodeURIComponent(t); } catch { return ''; } }

async function getGames(db) {
  const [gRes, gpRes, dRes] = await db.batch([
    db.prepare(`SELECT g.id, g.started_at, g.ended_at, g.app_version, w.name AS winner
      FROM games g LEFT JOIN players w ON w.id = g.winner_id
      WHERE g.type = '501' ORDER BY g.started_at DESC LIMIT 1000`),
    db.prepare(`SELECT gp.game_id, gp.seat, p.name
      FROM game_players gp JOIN players p ON p.id = gp.player_id
      JOIN games g ON g.id = gp.game_id WHERE g.type = '501'
      ORDER BY gp.game_id, gp.seat`),
    db.prepare(`SELECT d.game_id, d.turn, d.dart, p.name, d.code, d.bust, d.thrown_at
      FROM darts d JOIN players p ON p.id = d.player_id
      JOIN games g ON g.id = d.game_id WHERE g.type = '501'
      ORDER BY d.game_id, d.turn, d.dart`)
  ]);
  const byId = new Map();
  for (const r of gRes.results || []) {
    byId.set(r.id, {
      v: 1, id: r.id, game: '501', app: r.app_version || '',
      started: r.started_at, ended: r.ended_at || null,
      players: [], winner: r.winner || null, turns: []
    });
  }
  for (const r of gpRes.results || []) {
    const g = byId.get(r.game_id);
    if (g) g.players[r.seat] = r.name;
  }
  const turnMap = new Map();
  for (const d of dRes.results || []) {
    const g = byId.get(d.game_id);
    if (!g) continue;
    const key = d.game_id + '#' + d.turn;
    let tn = turnMap.get(key);
    if (!tn) {
      const pIdx = g.players.indexOf(d.name);
      tn = { p: pIdx >= 0 ? pIdx : (d.turn % 2), at: d.thrown_at, darts: [] };
      if (d.bust) tn.bust = true;
      turnMap.set(key, tn);
      g.turns.push(tn);
    }
    tn.darts.push(d.code);
    if (d.bust) tn.bust = true;
  }
  return json({ games: [...byId.values()].filter((g) => g.players.length === 2 && g.turns.length > 0) });
}

async function putGame(id, request, db) {
  const text = await request.text();
  if (text.length > 100_000) return json({ error: 'Too big' }, 413);
  let rec, game;
  try { rec = JSON.parse(text); } catch { return json({ error: 'Not JSON' }, 400); }
  if (rec?.id !== id) return json({ error: 'Wrong id' }, 400);
  if (Array.isArray(rec.turns) && rec.turns.length === 0) {
    await db.prepare('DELETE FROM games WHERE id = ?').bind(id).run();
    return json({ ok: true, deleted: true });
  }
  try { game = replay501(rec); } catch (e) { return json({ error: e.message }, 400); }

  const player = '(SELECT id FROM players WHERE name = ?)';
  await db.batch([
    db.prepare('INSERT OR IGNORE INTO players (name) SELECT value FROM json_each(?)').bind(JSON.stringify(rec.players)),
    db.prepare('DELETE FROM darts WHERE game_id = ?').bind(id),
    db.prepare('DELETE FROM game_players WHERE game_id = ?').bind(id),
    db.prepare('DELETE FROM games WHERE id = ?').bind(id),
    db.prepare(`INSERT INTO games (id, type, started_at, ended_at, winner_id, darts, app_version) VALUES (?, '501', ?, ?, ${player}, ?, ?)`)
      .bind(id, rec.started, rec.ended, game.winner, game.darts.length, String(rec.app ?? '').slice(0, 20)),
    db.prepare(`INSERT INTO game_players (game_id, seat, player_id, darts, points, left_over, won)
      SELECT ?, j.key, p.id, j.value->>'darts', j.value->>'points', j.value->>'left', j.value->>'won' FROM json_each(?) j JOIN players p ON p.name = j.value->>'name'`)
      .bind(id, JSON.stringify(game.players)),
    db.prepare(`INSERT INTO darts (game_id, turn, dart, player_id, code, number, multiplier, points, score_before, bust, checkout, thrown_at)
      SELECT ?, j.value->>0, j.value->>1, p.id, j.value->>3, j.value->>4, j.value->>5, j.value->>6, j.value->>7, j.value->>8, j.value->>9, j.value->>10 FROM json_each(?) j JOIN players p ON p.name = j.value->>2`)
      .bind(id, JSON.stringify(game.darts))
  ]);
  return json({ ok: true, darts: game.darts.length });
}

// Plays the match again from its darts, so nothing impossible is ever stored.
export function replay501(rec) {
  const need = (ok, why) => { if (!ok) throw new Error(why); };
  const time = (t) => typeof t === 'string' && t.length <= 30 && !Number.isNaN(Date.parse(t));
  need(rec.v === 1 && rec.game === '501', 'Only 501 is stored for now');
  need(Array.isArray(rec.players) && rec.players.length === 2 && rec.players.every((n) => typeof n === 'string' && n.trim() === n && n.length >= 1 && n.length <= 20), 'Bad players');
  need(rec.players[0].toLowerCase() !== rec.players[1].toLowerCase(), 'Same player twice');
  need(time(rec.started) && (rec.ended === null || time(rec.ended)), 'Bad times');
  need(Array.isArray(rec.turns) && rec.turns.length <= 1000, 'Bad turns');
  const players = rec.players.map((name) => ({ name, darts: 0, points: 0, left: 501, won: 0 })), darts = [];
  let winner = null;
  rec.turns.forEach((t, turn) => {
    need(!winner && t.p === turn % 2 && time(t.at) && Array.isArray(t.darts) && t.darts.length >= 1 && t.darts.length <= 3, `Bad turn ${turn + 1}`);
    const me = players[t.p], rows = [];
    let left = me.left, bust = false, won = false;
    t.darts.forEach((code, i) => {
      need(!bust && !won, `Extra dart in turn ${turn + 1}`);
      const d = readDart(code), before = left;
      left -= d.points;
      won = left === 0 && d.multiplier === 2;
      bust = !won && left < 2;
      rows.push([turn, i + 1, me.name, code, d.number, d.multiplier, d.points, before, 0, won ? 1 : 0, t.at]);
    });
    need(bust || won || t.darts.length === 3, `Missing darts in turn ${turn + 1}`);
    need(!!t.bust === bust, `Bust does not match in turn ${turn + 1}`);
    if (bust) rows.forEach((row) => { row[8] = 1; }); else { me.points += me.left - left; me.left = left; }
    me.darts += rows.length;
    if (won) { me.won = 1; winner = me.name; }
    darts.push(...rows);
  });
  if (!winner && rec.ended !== null && typeof rec.winner === 'string' && rec.players.includes(rec.winner)) {
    winner = rec.winner;
    const wp = players.find((p) => p.name === winner);
    if (wp) wp.won = 1;
  }
  need((rec.ended !== null) === (winner !== null) && (rec.winner ?? null) === winner, 'Winner does not match the darts');
  return { players, darts, winner };
}
function readDart(code) {
  if (code === 'Miss') return { number: 0, multiplier: 0, points: 0 };
  if (code === 'S25') return { number: 25, multiplier: 1, points: 25 };
  if (code === 'Bull') return { number: 25, multiplier: 2, points: 50 };
  const m = /^([SDT])([1-9]|1\d|20)$/.exec(code);
  if (!m) throw new Error('Unknown dart');
  const number = Number(m[2]), multiplier = { S: 1, D: 2, T: 3 }[m[1]];
  return { number, multiplier, points: number * multiplier };
}
