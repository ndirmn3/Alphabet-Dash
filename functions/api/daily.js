import { validateDaily, dailyDay } from '../../lib/validate.mjs';

const json = (data, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': cache } });

const best = (db, day) => db.prepare('SELECT wpm FROM daily_best WHERE day = ?1').bind(day).first();

export async function onRequestGet({ request, env }) {
  const n = Number(new URL(request.url).searchParams.get('n'));
  if (!Number.isInteger(n) || n < 1) return json({ error: 'bad day' }, 400);
  return json((await best(env.DB, n)) || { wpm: null }, 200, 'public, max-age=15');
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'forbidden' }, 403);
  const text = await request.text();
  if (text.length > 500) return json({ error: 'too large' }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad json' }, 400); }
  const now = Date.now(), run = validateDaily(body, now);
  if (!run) return json({ error: 'invalid run' }, 422);
  const res = await env.DB.prepare(
    `INSERT INTO daily_best (day, wpm, created_at) VALUES (?1, ?2, ?3)
     ON CONFLICT(day) DO UPDATE SET wpm = excluded.wpm, created_at = excluded.created_at
     WHERE excluded.wpm > daily_best.wpm`
  ).bind(run.day, run.wpm, Math.floor(now / 1000)).run();
  // a day ends when the next begins; keep it 5 more days, then drop it
  await env.DB.prepare('DELETE FROM daily_best WHERE day < ?1').bind(dailyDay(now) - 5).run();
  const row = await best(env.DB, run.day);
  return json({ updated: res.meta.changes > 0, wpm: row ? row.wpm : run.wpm });
}
