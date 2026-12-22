// Real screens of the live site, as the Play app shows it, with example times filled in.
//   node capture.js [url] [names]   -> shots/*.png (1080x1920 and taller)
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '../../../marketing/video/studio/node_modules/playwright-core'));
const url = process.argv[2] || 'https://subxcubing.com/', only = process.argv[3];
const out = path.join(__dirname, 'shots'); fs.mkdirSync(out, { recursive: true });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, g = () => (rnd() + rnd() + rnd() + rnd() - 2) / 1.2;
const scr = () => { let l = '', o = []; while (o.length < 20) { const f = 'UDLRFB'[rnd() * 6 | 0]; if (f === l) continue; l = f; o.push(f + ['', "'", '2'][rnd() * 3 | 0]); } return o.join(' '); };
const solves = [], now = Date.now(), N = 420, DAYS = 46;
for (let i = 0; i < N; i++) {
  const k = i / N, day = Math.floor(k * DAYS), t = now - (DAYS - 1 - day) * 864e5 - 36e5 * 2 + (i % Math.ceil(N / DAYS)) * 6e4 * 4;
  const ms = Math.round(18900 - 5600 * Math.pow(k, .75) + g() * 1900), c = ms * (.12 + rnd() * .03), pr = [0, 1, 2, 3].map(() => ms * (.115 + rnd() * .03)), oll = ms * (.13 + rnd() * .04);
  let a = c; const s = { t: Math.round(Math.min(t, now - (N - i) * 45e3)), ms, scr: scr(), pen: i % 97 === 50 ? '+2' : null };
  let q = c; s.splits = { cross: Math.round(c), pairs: pr.map(v => Math.round(q += v)), oll: Math.round(q += oll), total: ms };   // running totals
  solves.push(s);
}
const db = { event: '333', goal: 12, inspection: true, voice: true, solves: { '333': solves }, welcomed: now - 50 * 864e5, learned: {}, seenNews: 1e9 };
const setups = { ...require('./screens.js') };
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const todo = Object.entries(setups).filter(([n]) => !only || only.split(',').includes(n));
  const work = async () => { for (let job; (job = todo.shift());) await shot(...job); };
  async function shot(name, f) {
    const c = await b.newContext({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: 'dark', timezoneId: 'America/New_York', locale: 'en-US',
      userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 SubX/1.10' });
    await c.route(/_vercel|insights|vitals|firestore|identitytoolkit/, r => r.abort());   // don't count these visits
    await c.addInitScript(d => { if (!localStorage.getItem('subx-cube-timer-v1')) { localStorage.setItem('subx-cube-timer-v1', d); localStorage.setItem('subx-moved-in', '1'); } }, JSON.stringify(db));
    const p = await c.newPage(); p.on('pageerror', e => console.log(name, 'ERR', e.message));
    try {
      await p.goto(url + '#timer'); await p.waitForTimeout(1500);
      for (const [d, a] of [['#agree', async () => { await p.check('#agBox'); await p.click('#agGo'); }], ['#news', () => p.click('#nwX')], ['#welcome', () => p.click('#wGo')]]) if (await p.isVisible(d)) { await a(); await p.waitForTimeout(400); }
      await p.waitForTimeout(1500);
      await p.addStyleTag({ content: '#toast,.toast,#dsDot{display:none !important}' });
      await f(p); await p.waitForTimeout(700); await p.screenshot({ path: path.join(out, name + '.png') }); console.log('ok', name);
    } catch (e) { console.log(name, 'FAIL', e.message.slice(0, 300)); await p.screenshot({ path: path.join(out, name + '-fail.png') }); }
    await c.close();
  }
  await Promise.all([1, 2, 3, 4, 5, 6].map(work));   // six screens at a time
  await b.close();
})();
