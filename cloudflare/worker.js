// Runs only for addresses that have no file in docs/. The same jobs vercel.json does, plus the visit counter.
import COUNTER from './counter.txt';

const SITE = 'https://subxcubing.com';
const AUTH = 'https://sub-x-feb6b.firebaseapp.com';
const SAFE = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Strict-Transport-Security': 'max-age=63072000'
};
const answer = (body, status, headers) => new Response(body, { status, headers: { ...SAFE, ...headers } });

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), p = u.pathname;

    // Google sign-in: Firebase's helper pages, passed on from Firebase
    if (p.startsWith('/__/auth/')) return signIn(req, u);

    if (p === '/_vercel/insights/view' && req.method === 'POST') return countVisit(req, env, ctx, u);
    if (req.method !== 'GET' && req.method !== 'HEAD') return answer('Method not allowed', 405, { Allow: 'GET, HEAD' });

    // the counter's script keeps Vercel's address, so the same page works on both hosts while the domain moves
    if (p === '/_vercel/insights/script.js') return answer(COUNTER, 200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=600' });

    const share = p.match(/^\/s\/([A-Za-z0-9]{7})\/?$/);
    if (share) return answer(null, 307, { Location: '/#s=' + share[1] });

    // which country's prices to show: the page reads cc from the address it ends up on
    if (p === '/geo') {
      const cc = req.cf && req.cf.country;
      return answer(null, 307, { Location: '/geo.json' + (/^[A-Z]{2}$/.test(cc || '') ? '?cc=' + cc : ''), 'Cache-Control': 'no-store' });
    }
    return answer('The page could not be found\n', 404, { 'Content-Type': 'text/plain; charset=utf-8' });
  }
};

async function signIn(req, u) {
  const headers = new Headers(req.headers);
  for (const h of ['host', 'cookie', 'cf-connecting-ip', 'x-real-ip', 'x-forwarded-for']) headers.delete(h);
  const res = await fetch(AUTH + u.pathname + u.search, { method: req.method, headers, body: req.body, redirect: 'manual' });
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(SAFE)) out.headers.set(k, v);
  return out;
}

/* The visit counter. It keeps, per day (UTC): a code for the visitor, the group or Pro step the page sent, the country,
   the website they came from, browser, system and kind of device, and how many times. The code is a hash of the day's
   random salt with the IP address and browser; the salt is deleted once the day is over, so nobody can be recognised
   from one day to the next or worked out later. The IP address itself is never saved. */
const PAGES = /^\/(?:(?:web|app)\/(?:no-earlier-solves|1-day|2-6-days|7-or-more-days|back-after-a-break)|pro\/(?:web|app)\/[a-z0-9-]{1,40})$/;
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, s TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS visits (day TEXT NOT NULL, who TEXT NOT NULL, page TEXT NOT NULL, country TEXT, came TEXT, browser TEXT, os TEXT, device TEXT, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, who, page)) WITHOUT ROWID'
];
let ready = null, salt = { day: '', s: '' };   // kept while this copy of the Worker lives, to save database reads

async function countVisit(req, env, ctx, u) {
  const from = req.headers.get('Origin');
  if (from !== SITE && from !== u.origin) return answer(null, 403);
  if (Number(req.headers.get('Content-Length')) > 2000) return answer(null, 413);
  let b; try { b = JSON.parse((await req.text()).slice(0, 2000)); } catch (e) { return answer(null, 400); }
  // Vercel's own script stays in browsers for up to 31 days after the move (30 Dec 2026), so people who came before still
  // send its format: o is the page's whole address and r where they came from. Only the path and the site's name are kept.
  if (b && b.page === undefined && typeof b.o === 'string') {
    const url = x => { try { return new URL(x); } catch (e) { return null; } }, at = url(b.o), r = url(b.r);
    b = { page: at && at.host === new URL(from).host ? at.pathname : '', came: r ? r.hostname : '' };
  }
  if (!b || typeof b.page !== 'string' || !(b.page === '/' || PAGES.test(b.page))) return answer(null, 400);
  const ua = req.headers.get('User-Agent') || '';
  if (!/bot|crawl|spider|headless|lighthouse/i.test(ua)) ctx.waitUntil(save(req, env, b, ua).catch(e => console.error('visit not counted:', e.message)));
  return answer(null, 204);
}

async function save(req, env, b, ua) {
  const day = new Date().toISOString().slice(0, 10), db = env.VISITS;
  if (!ready) ready = db.batch(SCHEMA.map(q => db.prepare(q))).catch(e => { ready = null; throw e; });
  await ready;
  if (salt.day !== day) {
    const r = await db.batch([
      db.prepare('INSERT OR IGNORE INTO salt (day, s) VALUES (?, ?)').bind(day, crypto.randomUUID() + crypto.randomUUID()),
      db.prepare('DELETE FROM salt WHERE day < ?').bind(day),
      db.prepare('SELECT s FROM salt WHERE day = ?').bind(day)
    ]);
    salt = { day, s: r[2].results[0].s };
  }
  const bytes = new TextEncoder().encode([salt.s, req.headers.get('CF-Connecting-IP') || '', ua].join('|'));
  const who = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
  const came = typeof b.came === 'string' && /^[a-z0-9.-]{1,100}$/i.test(b.came) ? b.came.toLowerCase() : null;
  await db.prepare('INSERT INTO visits (day, who, page, country, came, browser, os, device) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET n = n + 1')
    .bind(day, who, b.page, (req.cf && req.cf.country) || null, came, ...kind(ua)).run();
}

function kind(ua) {
  const pick = list => (list.find(([re]) => re.test(ua)) || [0, 'Other'])[1];
  return [
    pick([[/SubX(GitHub)?\//, 'Sub-X app'], [/Instagram/, 'Instagram'], [/TikTok|musical_ly|Bytedance/i, 'TikTok'], [/Edg/, 'Edge'], [/OPR\//, 'Opera'], [/SamsungBrowser/, 'Samsung'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']]),
    pick([[/Android/, 'Android'], [/iPhone|iPad|iPod/, 'iOS'], [/Windows/, 'Windows'], [/CrOS/, 'ChromeOS'], [/Mac OS X/, 'Mac'], [/Linux/, 'Linux']]),
    /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /Mobi|iPhone/.test(ua) ? 'mobile' : 'desktop'
  ];
}
