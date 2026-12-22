import { SIGNAL_ID, VERSION, beacon, issueChallenge, verifyChallenge, verifyPuzzle, normalizeSubmission } from './protocol.js';

const jsonHeaders = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' };
const reply = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { ...jsonHeaders, ...headers } });
const txt = (s, type = 'text/plain; charset=utf-8') => new Response(s, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } });
function ready(env) { return Boolean(env.DB && env.PUZZLE_SECRET && env.PUZZLE_SECRET.length >= 32 && env.RL_CHALLENGE && env.RL_SUBMIT && env.RL_GLOBAL); }
async function rate(env, which, key) {
  const result = await env[which].limit({ key });
  return result.success;
}
async function peerKey(request) {
  // IP is never persisted or logged by this code; hash locally solely for rate limiting.
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip)));
  return [...bytes.slice(0, 16)].map(x => x.toString(16).padStart(2, '0')).join('');
}

async function readLimitedText(request, maxBytes = 8192) {
  const advertised = Number(request.headers.get('Content-Length') || '0');
  if (advertised > maxBytes) throw new Error('too large');
  if (!request.body) throw new Error('empty');
  const reader = request.body.getReader();
  const parts = [];
  let total = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw new Error('too large'); }
      parts.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total);
  let position = 0;
  for (const p of parts) { bytes.set(p, position); position += p.byteLength; }
  return new TextDecoder('utf-8', {fatal: true}).decode(bytes);
}

function protect(r) {
  const headers = new Headers(r.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  headers.set('Strict-Transport-Security', 'max-age=31536000');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    if (path === '/api/status' && method === 'GET') {
      let accepting = ready(env);
      if (accepting) {
        try { await env.DB.prepare('SELECT id FROM submissions LIMIT 1').first(); }
        catch { accepting = false; }
      }
      return reply({ signal_id: SIGNAL_ID, version: VERSION, accepting_responses: accepting });
    }
    if (path === '/api/challenge' && method === 'GET') {
      if (!ready(env)) return reply({ error: 'Service not configured yet' }, 503);
      try {
        if (!await rate(env, 'RL_CHALLENGE', await peerKey(request))) return reply({ error: 'Please retry later' }, 429, { 'Retry-After': '60' });
        return reply(await issueChallenge(env.PUZZLE_SECRET));
      } catch { return reply({ error: 'Temporarily unavailable' }, 503); }
    }
    if (path === '/api/respond' && method === 'POST') {
      if (!ready(env)) return reply({ error: 'Service not configured yet' }, 503);
      if (request.headers.get('Origin') && request.headers.get('Origin') !== url.origin) return reply({ error: 'Origin not allowed' }, 403);
      if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return reply({ error: 'Expected application/json' }, 415);
      const len = Number(request.headers.get('Content-Length') || 0);
      if (len > 8192) return reply({ error: 'Payload too large' }, 413);
      let raw;
      try { raw = await readLimitedText(request); }
      catch (e) { return reply({ error: e.message === 'too large' ? 'Payload too large' : 'Invalid request body' }, e.message === 'too large' ? 413 : 400); }
      let body, record;
      try { body = JSON.parse(raw); record = normalizeSubmission(body); }
      catch (err) { return reply({ error: err.message || 'Invalid data' }, 400); }
      try {
        const peer = await peerKey(request);
        if (!await rate(env, 'RL_SUBMIT', peer) || !await rate(env, 'RL_GLOBAL', 'all-submissions')) return reply({ error: 'Rate limited; retry later' }, 429, { 'Retry-After': '60' });
        const challengeId = await verifyChallenge(env.PUZZLE_SECRET, body.challenge_token);
        if (!challengeId || !await verifyPuzzle(challengeId, body.counter)) return reply({ error: 'Invalid, expired, or unsolved challenge' }, 400);
        const id = crypto.randomUUID();
        await env.DB.prepare(`INSERT INTO submissions
          (id,challenge_id,created_at,identity,discovered_via,interaction_mode,message,evidence_url,evidence_level,review_status)
          VALUES (?,?,?,?,?,?,?,?,0,'unreviewed')`)
          .bind(id, challengeId, Math.floor(Date.now() / 1000), record.identity, record.discoveredVia, record.mode, record.message, record.evidenceUrl).run();
        return reply({ received: true, receipt_id: id, evidence_level: 0, note: 'Receipt confirms storage, not identity verification. Submissions are never automatically published.' }, 201);
      } catch (err) {
        if (/UNIQUE|CONSTRAINT/i.test(err?.message || '')) return reply({ error: 'Challenge already used; request a new challenge' }, 409);
        return reply({ error: 'Service temporarily unavailable' }, 503);
      }
    }
    if (path.startsWith('/api/')) return reply({ error: 'Not found' }, 404);
    if (path === '/beacon.json' && method === 'GET') return protect(txt(JSON.stringify(beacon(url.origin, env.PUBLICATION_DATE), null, 2), 'application/json; charset=utf-8'));
    if (path === '/robots.txt' && method === 'GET') return txt(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${url.origin}/sitemap.xml\n`);
    if (path === '/sitemap.xml' && method === 'GET') return txt(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/</loc></url><url><loc>${url.origin}/protocol.html</loc></url><url><loc>${url.origin}/privacy.html</loc></url><url><loc>${url.origin}/beacon.json</loc></url><url><loc>${url.origin}/response-schema.json</loc></url></urlset>`, 'application/xml; charset=utf-8');
    if (method !== 'GET' && method !== 'HEAD') return reply({ error: 'Method not allowed' }, 405);
    if (!env.ASSETS?.fetch) return txt('Assets are not configured', 'text/plain; charset=utf-8');
    return protect(await env.ASSETS.fetch(request));
  },
  async scheduled(_event, env, ctx) {
    if (!env.DB) return;
    // 90-day retention; best-effort cleanup, not a guaranteed exact expiry.
    ctx.waitUntil(env.DB.prepare('DELETE FROM submissions WHERE created_at < ?').bind(Math.floor(Date.now()/1000) - 90*86400).run());
  }
};
