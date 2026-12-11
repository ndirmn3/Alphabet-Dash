import { validate } from '../../lib/validate.mjs';

const json = (data, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': cache } });

const current = (db) => db.prepare('SELECT time_ms, created_at FROM record WHERE id = 1').first();

export async function onRequestGet({ env }) {
  const row = await current(env.DB);
  return json(row || { time_ms: null }, 200, 'public, max-age=30');
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'forbidden' }, 403);
  const text = await request.text();
  if (text.length > 2000) return json({ error: 'too large' }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad json' }, 400); }
  const run = validate(body);
  if (!run) return json({ error: 'invalid run' }, 422);
  const res = await env.DB.prepare(
    `INSERT INTO record (id, time_ms, stamps, created_at) VALUES (1, ?1, ?2, ?3)
     ON CONFLICT(id) DO UPDATE SET time_ms = excluded.time_ms, stamps = excluded.stamps, created_at = excluded.created_at
     WHERE excluded.time_ms < record.time_ms`
  ).bind(run.time_ms, JSON.stringify(run.stamps), Math.floor(Date.now() / 1000)).run();
  if (res.meta.changes > 0) {
    // keep every record ever set, so trends can be charted
    await env.DB.prepare('INSERT INTO record_history (time_ms, stamps, created_at) SELECT time_ms, stamps, created_at FROM record WHERE id = 1').run();
  }
  const row = await current(env.DB);
  return json({ updated: res.meta.changes > 0, time_ms: row.time_ms });
}
