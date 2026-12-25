// Builds the website's search pages (docs/oll-algorithms.html and so on) and docs/sitemap.xml.
// The algorithms and pictures come from docs/index.html itself, so they are the ones checked in the cube model:
// never type an algorithm in here. Run it again after changing F2L, OLL_FULL, OLL or PLL in the page.
//   node tools/seo-pages.js           write the pages
//   node tools/seo-pages.js --check   only say whether they are up to date (exit 1 if not)
// Needs Playwright, like tools/smoke.js: set PLAYWRIGHT_PATH if `require('playwright')` can't find it.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DOCS = path.join(__dirname, '..', 'docs'), SITE = 'https://subxcubing.com/';
const src = fs.readFileSync(path.join(DOCS, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const arr = name => { const a = `\n  const ${name} = [\n`, i = src.indexOf(a); if (i < 0) throw new Error(name + ' not found'); return new Function('return [' + src.slice(i + a.length, src.indexOf('\n  ];', i)) + ']')(); };
const F2L = arr('F2L'), OLL2 = arr('OLL'), OLL = arr('OLL_FULL'), PLL = arr('PLL');

const PLAY = 'https://play.google.com/store/apps/details?id=app.subx.cubetimer';
const PAGES = [
  ['cubing-trainer', 'Cubing trainer'], ['f2l-algorithms', 'F2L algorithms'], ['oll-algorithms', 'OLL algorithms'],
  ['pll-algorithms', 'PLL algorithms'], ['smart-cube-timer', 'Smart cube timer'], ['what-does-sub-x-mean', 'What sub-X means'],
];
const CSS = `:root { --bg: #EDF0F4; --surface: #fff; --ink: #141A24; --muted: #5A6476; --line: #D3D9E2; --accent: #2346D8; --accent-ink: #fff; --plastic: #16181C; --ll-off: #9AA2AF; color-scheme: light; }
@media (prefers-color-scheme: dark) { :root { --bg: #0D1117; --surface: #161C26; --ink: #E6EAF1; --muted: #9AA5B6; --line: #2A3342; --accent: #7B93FF; --accent-ink: #0D1117; --plastic: #050608; --ll-off: #3C4555; color-scheme: dark; } }
@font-face { font-family: Nunito; font-weight: 200 1000; font-display: swap; src: url(fonts/nunito-var-latin.woff2) format('woff2'); }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 17px/1.6 Nunito, system-ui, sans-serif; text-wrap: pretty; }
header, main, footer { max-width: 960px; margin: 0 auto; padding: 0 16px; }
header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; padding-bottom: 16px; }
.brand { display: flex; align-items: center; gap: 10px; font-size: 24px; font-weight: 900; color: var(--ink); text-decoration: none; }
.brand img { border-radius: 9px; } .brand i { font-style: normal; color: var(--accent); }
a { color: var(--accent); }
h1 { font-size: clamp(28px, 6vw, 42px); line-height: 1.15; font-weight: 900; margin: 16px 0 12px; text-wrap: balance; }
h2 { font-size: 24px; line-height: 1.25; font-weight: 900; margin: 36px 0 10px; text-wrap: balance; }
h3 { font-size: 17px; font-weight: 900; margin: 0; }
main > h3 { margin-top: 22px; }
main > h3 + p { margin-top: 2px; }   /* a question stands with its own answer */
.nb, main a:not(.btn) { white-space: nowrap; }
p, main > ul:not(.cases), main > ol { max-width: 68ch; }
main > ul:not(.cases), main > ol { padding-left: 24px; }
.btn { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 20px; border-radius: 999px; background: var(--accent); color: var(--accent-ink); font-weight: 800; text-decoration: none; white-space: nowrap; }
@media (max-width: 350px) { header .btn { padding: 8px 14px; font-size: 15px; } }
.cta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; margin: 18px 0; }
.cases { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 12px; padding: 0; margin: 12px 0; list-style: none; }
.cases li { display: flex; gap: 14px; align-items: center; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 12px; }
.cases svg { flex: none; width: 88px; height: 88px; }
.cases div { min-width: 0; }
.cases code { display: block; font: 700 16px/1.5 ui-monospace, Consolas, monospace; overflow-wrap: break-word; text-wrap: balance; }
.cases small { color: var(--muted); font-size: 14px; }
nav ul { display: flex; flex-wrap: wrap; gap: 4px 18px; padding: 0; margin: 0; list-style: none; }
nav a { display: inline-block; padding: 8px 0; }
footer p a { padding: 8px 0; }
footer { margin-top: 48px; padding-bottom: 40px; color: var(--muted); font-size: 15px; }
footer nav { border-top: 1px solid var(--line); padding-top: 16px; }
footer p { margin: 12px 0 0; }
`;
const cta = (label, set) => `<p class="cta"><a class="btn" href="./#learn${set ? '?set=' + set : ''}">${label}</a><a href="${PLAY}">Get the Android app</a></p>`;
// a word with a hyphen (sub-20, 2-look, step-by-step) never splits over two lines
const nb = h => h.replace(/(<svg[\s\S]*?<\/svg>|<code>[\s\S]*?<\/code>|<[^>]+>)|(\w+(?:-\w+)+)/g, (m, tag, w) => tag || `<span class="nb">${w}</span>`);
function page(slug, title, desc, h1, body, faq) {
  const ld = [{ '@type': 'WebPage', name: title, description: desc, url: SITE + slug, isPartOf: { '@type': 'WebSite', name: 'Sub-X', url: SITE } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Sub-X', item: SITE }, { '@type': 'ListItem', position: 2, name: PAGES.find(p => p[0] === slug)[1], item: SITE + slug }] }];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<!-- Made by tools/seo-pages.js: change that, not this file -->
<script>
  // Sub-X moved to subxcubing.com: the old GitHub Pages address sends browsers on (the Sub-X app, which still loads it, stays)
  if (location.hostname === 'bluex7710.github.io' && !/SubX\\//.test(navigator.userAgent)) location.replace('${SITE}${slug}' + location.hash);
</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${slug}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Sub-X">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${slug}">
<meta property="og:image" content="${SITE}og.png?v=2">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}</script>
<style>
${CSS}</style>
</head>
<body>
<header><a class="brand" href="./"><img src="icon-192.png" width="36" height="36" alt="">Sub-<i style="margin-left:-10px">X</i></a><a class="btn" href="./">Open the timer</a></header>
<main>
<h1>${nb(h1)}</h1>
${nb(body)}
${faq ? '<h2>Common questions</h2>\n' + nb(faq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n')) : ''}
</main>
<footer>
<nav aria-label="Guides"><ul>${PAGES.filter(p => p[0] !== slug).map(([s, n]) => `<li><a href="${s}">${n}</a></li>`).join('')}</ul></nav>
<p><a href="./">Sub-X</a> is a speedcubing timer and trainer for the web and Android. <a href="privacy">Privacy</a> · <a href="terms">Terms</a></p>
</footer>
</body>
</html>
`;
}

async function pictures() {   // each case's picture, as the app draws it in Learn
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
  const srv = http.createServer((q, r) => { const f = path.join(DOCS, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' }), out = {};
    await p.goto(`http://127.0.0.1:${srv.address().port}/#learn`);
    await p.waitForSelector('#learnChips [data-lset="f2l"]', { state: 'attached' });
    for (const [tab, set] of [['f2l', 'f2l'], ['oll', 'oll'], ['oll', 'ollf'], ['pll2', 'pll']]) {
      await p.evaluate(t => document.querySelector(`#learnChips [data-lset="${t}"]`).click(), tab);
      await p.evaluate(s => document.querySelector(`#learnSub [data-lset="${s}"]`).click(), set);
      await p.waitForFunction(s => document.querySelector(`#learnBody article[data-case^="${s}:"] svg`), set);
      Object.assign(out, await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#learnBody article[data-case]')].map(a => [a.dataset.case, a.querySelector('.case-head svg').outerHTML]))));
    }
    return out;
  } finally { await b.close(); srv.close(); }
}

(async () => {
  const pic = await pictures(), count = S => S.reduce((n, g) => n + g.items.length, 0);
  if (count(F2L) !== 41 || count(OLL) !== 57 || count(PLL) !== 21) throw new Error('Expected 41 F2L, 57 OLL and 21 PLL cases');
  const list = (S, name) => S.map(g => `<h2>${esc(g.group)}</h2>\n<ul class="cases">\n${g.items.map(c => {
    if (!pic[c.id]) throw new Error('No picture for ' + c.id);
    const n = name(c);
    return `<li id="${c.id.replace(':', '-')}">${pic[c.id].replace(/aria-label="[^"]*"/, `aria-label="${esc(n)} case"`)}<div><h3>${esc(n)}</h3><code>${esc(c.alg)}</code>${c.tip ? `<small>${esc(c.tip)}</small>` : ''}</div></li>`;
  }).join('\n')}\n</ul>`).join('\n');
  const A = (s, t) => `<a href="${s}">${t}</a>`;
  const out = {
    'cubing-trainer': page('cubing-trainer', 'Cubing Trainer: Practise Cross, F2L, OLL and PLL | Sub-X',
      'A cubing trainer in your browser. Drill the cross, F2L, OLL, PLL and COLL case by case, see which cases are slowest, and learn CFOP or Roux from the start.',
      'Cubing trainer for CFOP and Roux', `<p>Sub-X is a cubing trainer and a timer in one. The timer shows where your 3×3 solves lose time. The trainers let you drill that exact step until it's quick. It runs in your browser, and there's an Android app.</p>
${cta('Start training')}
<h2>What you can train</h2>
<ul>
<li><b>Cross:</b> plan it in inspection, then compare with the shortest solution.</li>
<li><b>X-cross:</b> plan the cross and your first F2L pair together.</li>
<li><b>F2L:</b> all ${A('f2l-algorithms', '41 F2L cases')} in 3D, plus blind F2L for looking ahead.</li>
<li><b>OLL:</b> start with 2-look OLL (10 cases), then move on to ${A('oll-algorithms', 'all 57')}.</li>
<li><b>PLL:</b> 2-look PLL (6 cases), ${A('pll-algorithms', 'all 21')}, and a trainer for recognising a PLL from two sides.</li>
<li><b>COLL and ZBLL:</b> for when full OLL and PLL are already easy.</li>
<li><b>Roux:</b> first block, second block, CMLL and the last six edges.</li>
</ul>
<h2>How to train CFOP</h2>
<ol>
<li><b>Time 20 solves</b> to get an honest average.</li>
<li><b>Find your slowest step.</b> Tap as you finish each step, or let a ${A('smart-cube-timer', 'smart cube')} record them for you.</li>
<li><b>Drill only that step.</b> The trainers keep a time for each case, so you can practise just your slowest ones.</li>
<li><b>Go back to full solves</b> and check that the step got faster.</li>
</ol>
<h2>New to the cube?</h2>
<p>Pick the beginner method. It's seven steps, each with a 3D cube you can play move by move, and it ends with your first timed solve.</p>
${cta('Open the lessons')}`,
      [['Is the trainer free?', 'The timer, the beginner lessons, F2L, 2-look OLL and all 21 PLL cases are free. Full OLL practice and the X-cross, OLL, PLL and COLL trainers are part of Sub-X Pro, which has a free week.'],
        ['Do I need a smart cube?', 'No. Any cube works: you start and stop the trainers yourself. A smart cube does it for you and counts your turns.'],
        ['Which should I learn first, OLL or PLL?', 'Learn 2-look OLL and 2-look PLL first. After that, most people finish full PLL before full OLL, because it has 21 cases instead of 57.']]),
    'f2l-algorithms': page('f2l-algorithms', 'F2L Algorithms: All 41 Cases with 3D Pictures | Sub-X',
      'All 41 F2L cases with a 3D picture and an algorithm for each, grouped by where the corner and edge are. Every one is for the front-right slot.',
      'F2L algorithms: all 41 cases', `<p>F2L (first two layers) is the second step of CFOP. You pair a corner with its edge and insert both together, four times. Every case below solves the front-right slot and leaves the cross and your other pairs alone.</p>
<p>The pictures have yellow on top and green in front. You don't need to memorise all 41: learn the four basic inserts, then try to see how each other case turns into one of them.</p>
${cta('Practise F2L', 'f2l')}
${list(F2L, c => c.name)}`,
      [['How many F2L cases are there?', 'There are 41 for one slot, not counting the pair that is already solved.'],
        ['Should I learn F2L as algorithms?', 'Start with intuitive F2L, so that you understand how a pair forms. Then use this list for the cases that still feel slow.'],
        ['What comes after F2L?', `The last layer: ${A('oll-algorithms', 'OLL')} makes the top one colour, then ${A('pll-algorithms', 'PLL')} puts the pieces in place.`]]),
    'oll-algorithms': page('oll-algorithms', 'OLL Algorithms: All 57 Cases with Pictures | Sub-X',
      'All 57 OLL algorithms with a picture of each case, grouped by shape, plus the 10 cases of 2-look OLL to learn first.',
      'OLL algorithms: all 57 cases', `<p>OLL (orienting the last layer) is the third step of CFOP. One algorithm makes the whole top face yellow. There are 57 cases, grouped here by the shape the yellow stickers make.</p>
<p>In each picture you're looking down at the top, with the front of the cube at the bottom. The bars around the edge show which way the other yellow stickers face.</p>
${cta('Practise OLL', 'oll')}
<h2 id="2-look-oll">Start here: 2-look OLL</h2>
<p>With 2-look OLL you make the yellow cross first, then turn the corners. That's 10 algorithms instead of 57.</p>
${list(OLL2, c => c.name).replace(/<h2>/g, '<h3 style="margin:18px 0 0">').replace(/<\/h2>/g, '</h3>')}
<h2 id="full-oll">Full OLL</h2>
<p>These are the 57 cases, numbered the usual way.</p>
${list(OLL, c => c.name)}`,
      [['How many OLL cases are there?', 'There are 57, not counting the one where the top is already solved.'],
        ['What order should I learn OLL in?', 'Learn 2-look OLL first. Then add the seven cases with the cross already done, and the T, square and P shapes, which are short.'],
        ['Is full OLL worth learning?', `It saves one look and one algorithm on most solves. Learn ${A('pll-algorithms', 'full PLL')} before it.`]]),
    'pll-algorithms': page('pll-algorithms', 'PLL Algorithms: All 21 Cases with Pictures | Sub-X',
      'All 21 PLL algorithms with a picture of each: Ua, Ub, H, Z, T, Y, J, R, F, G, V, N, A and E perms. Learn the 6 cases of 2-look PLL first.',
      'PLL algorithms: all 21 cases', `<p>PLL (permuting the last layer) is the last step of CFOP. The top is already yellow, and one algorithm moves the pieces to where they belong. There are 21 cases, each named after a letter.</p>
<p>In each picture you're looking down at the top, with the front of the cube at the bottom. The colours around the edge are the side stickers you use to recognise the case.</p>
${cta('Practise PLL', 'pll')}
<h2>Start here: 2-look PLL</h2>
<p>Learn six first: ${['t', 'y', 'ua', 'ub', 'h', 'z'].map(x => `<a href="#pll-${x}">${x[0].toUpperCase() + x.slice(1)}</a>`).join(', ')}. T or Y fixes the corners, then one of the other four fixes the edges.</p>
${list(PLL, c => c.name + ' perm')}`,
      [['How many PLL cases are there?', 'There are 21, not counting the solved one. Mirrors and inverses such as Ua and Ub count separately.'],
        ['Which PLL should I learn first?', 'T, Y, Ua, Ub, H and Z. Together they solve every last layer in two looks.'],
        ['How do I get faster at PLL?', 'Work on recognition as well as finger speed. Practise naming the case from only the two sides you can see.']]),
    'smart-cube-timer': page('smart-cube-timer', 'Smart Cube Timer for GAN, MoYu, QiYi and GoCube | Sub-X',
      'A timer for smart cubes. It follows your scramble, starts on your first turn, stops when the cube is solved, and splits each solve into cross, F2L, OLL and PLL.',
      'Smart cube timer with step-by-step splits', `<p>Connect a Bluetooth smart cube to Sub-X and it runs the timer for you. It follows the scramble as you turn, starts on your first move, and stops when the cube is solved.</p>
<p class="cta"><a class="btn" href="./">Open the timer</a><a href="${PLAY}">Get the Android app</a></p>
<h2>What you see after a solve</h2>
<ul>
<li>Your time for the cross, F2L, OLL and PLL</li>
<li>Turns, and turns per second</li>
<li>Which OLL and PLL case you had, and how long you took to recognise it</li>
<li>A 3D replay of the solve</li>
</ul>
<h2>Cubes that work</h2>
<ul>
<li><b>GAN:</b> 356&nbsp;i2, i3, i&nbsp;Carry, Mini&nbsp;ui, 12&nbsp;ui, 14&nbsp;ui, 16&nbsp;ui and Monster&nbsp;Go&nbsp;3Ai</li>
<li><b>MoYu:</b> AI 2023 and WeiLong V10 AI</li>
<li><b>QiYi:</b> smart cubes (QY-SC), and the XMD Tornado V4 AI</li>
<li><b>GiiKER</b> and Mi Smart cubes</li>
<li><b>GoCube</b> and Rubik's Connected</li>
</ul>
<p>Only 3×3 smart cubes are supported. The timer is free with a smart cube. The step and case panels are part of Sub-X Pro, which has a free week.</p>
<h2>How to connect</h2>
<ol>
<li>Open Sub-X in the Android app, or in Chrome or Edge on a computer.</li>
<li>Turn the cube once to wake it up.</li>
<li>Press the Bluetooth button at the top and pick your cube.</li>
</ol>`,
      [['Does it work in Safari or Firefox?', "The timer does, but smart cubes don't: those browsers can't connect to Bluetooth cubes. Use Chrome, Edge or the Android app."],
        ['Can I race a friend?', 'Yes. In a live battle you both get the same scramble and see each other’s cube turn. You each need a connected smart cube.'],
        ['What if I have a normal cube?', `Sub-X works as a normal timer too, and so does the ${A('cubing-trainer', 'cubing trainer')}.`]]),
    'what-does-sub-x-mean': page('what-does-sub-x-mean', 'What Does Sub-X Mean in Cubing? Sub-20, Sub-10 Explained',
      'In speedcubing, sub-X means you average under X seconds. See what sub-20 and sub-10 mean, which average counts, and how to reach your next one.',
      'What does <span class="nb">“sub-X”</span> mean in cubing?', `<p><b>Sub-X means you solve the cube in under X seconds on average.</b> Someone who is sub-20 averages below 20 seconds. The X stands for whatever number you're aiming at.</p>
<h2>Which average counts?</h2>
<p>One lucky solve under 20 seconds doesn't make you sub-20. Cubers usually go by an average:</p>
<ul>
<li><b>ao5:</b> drop the best and worst of 5 solves, then average the other 3. This is what competitions use.</li>
<li><b>ao12:</b> drop the best and worst of 12, then average the other 10.</li>
<li><b>ao100:</b> the fairest test, because luck evens out.</li>
</ul>
<p>If your ao100 is under 20, you can call yourself sub-20.</p>
<h2>How to reach the next one</h2>
<ul>
<li><b>Sub-60:</b> know the beginner method without stopping to think.</li>
<li><b>Sub-30:</b> switch to CFOP, with intuitive F2L and 2-look OLL and PLL.</li>
<li><b>Sub-20:</b> plan the whole cross in inspection, learn ${A('pll-algorithms', 'full PLL')}, and pause less between ${A('f2l-algorithms', 'F2L pairs')}.</li>
<li><b>Sub-15:</b> look ahead during F2L, and learn ${A('oll-algorithms', 'full OLL')}.</li>
<li><b>Sub-10:</b> plan into your first pair, and turn faster with almost no pauses.</li>
</ul>
<p>These are common guides, not rules.</p>
<h2>And Sub-X, the app?</h2>
<p>It's named after that goal. Sub-X is a timer and ${A('cubing-trainer', 'cubing trainer')}: you set the time you want to beat, and it shows roughly how long each step should take.</p>
<p class="cta"><a class="btn" href="./">Find your average</a><a href="${PLAY}">Get the Android app</a></p>`),
  };
  const files = Object.fromEntries(Object.entries(out).map(([k, v]) => [k + '.html', v]));
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...PAGES.map(p => p[0])].map(s => `  <url><loc>${SITE}${s}</loc></url>`).join('\n')}\n</urlset>\n`;
  const stale = [];
  for (const [f, t] of Object.entries(files)) {
    const p = path.join(DOCS, f), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : '';
    if (old === t) continue;
    stale.push(f); if (!process.argv.includes('--check')) fs.writeFileSync(p, t);
  }
  console.log(stale.length ? (process.argv.includes('--check') ? 'OUT OF DATE: ' : 'Wrote ') + stale.join(', ') : 'OK: search pages are up to date');
  if (stale.length && process.argv.includes('--check')) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
