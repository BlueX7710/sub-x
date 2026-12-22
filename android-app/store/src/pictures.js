// Makes the Play Store pictures from shots/: node pictures.js  -> ../graphics/phone-*.png (1080x1920)
const path = require('path'), { pathToFileURL } = require('url'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '../../../marketing/video/studio/node_modules/playwright-core'));
const font = pathToFileURL(path.join(__dirname, '../../../docs/fonts/nunito-var-latin.woff2')).href;
const INK = '#0D1117';
// [file, screenshot, background, headline, line under it]
const P = [
  ['phone-1-timer', 'done', '#7B93FF', 'The cube timer that coaches you', 'Scrambles, inspection and every average'],
  ['phone-2-coach', 'gap', '#FFC531', 'Find the step that slows you down', 'Your real step times against your goal'],
  ['phone-3-progress', 'stats', '#3FD9BC', 'Watch your times drop', 'Trends, streaks and 52 badges'],
  ['phone-4-3d', 'play', '#FF8AC6', 'See every algorithm in 3D', 'Play it, or go one move at a time'],
  ['phone-5-f2l', 'f2lc', '#FF8A3D', 'All 41 F2L cases, ready to drill', 'Then 2-look OLL and PLL, Roux and more'],
  ['phone-6-beginner', 'begin', '#5FE08E', 'New to cubing? Start here', 'Seven steps to your first solve'],
  ['phone-7-events', 'events', '#F2F4F8', '13 events in one timer', 'From 2×2 to 7×7, Pyraminx, Megaminx and Clock'],
];
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  await Promise.all(P.map(async ([f, s, bg, h, l]) => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }), tmp = path.join(__dirname, `_${f}.html`);
    fs.writeFileSync(tmp, `<!doctype html><meta charset=utf-8><style>@font-face{font-family:N;src:url(${font});font-weight:200 1000}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;background:${bg};color:${INK};font-family:N;text-align:center}
h1{font-size:104px;font-weight:900;line-height:1.02;letter-spacing:-.025em;padding:84px 60px 0;text-wrap:balance}p{font-size:41px;font-weight:700;line-height:1.25;padding:24px 60px 0;text-wrap:balance}
.ph{position:absolute;left:110px;top:460px;width:860px;padding:20px;background:${INK};border-radius:92px;box-shadow:0 36px 70px rgba(13,17,23,.32)}.ph img{display:block;width:820px;border-radius:74px}</style>
<h1>${h}</h1><p>${l}</p><div class=ph><img src="shots/${s}.png"></div>`);
    await p.goto(pathToFileURL(tmp).href); await p.evaluate(() => document.fonts.ready);
    const gap = await p.evaluate(() => document.querySelector('.ph').getBoundingClientRect().top - document.querySelector('p').getBoundingClientRect().bottom);
    if (gap < 30) console.log(f, 'text too close to the phone:', gap);
    await p.screenshot({ path: path.join(__dirname, '../graphics', f + '.png') }); fs.unlinkSync(tmp);
  }));
  await b.close();
})();
