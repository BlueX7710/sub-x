// Every Sub-X icon from cubey.svg: node icons.js  -> docs/, android-app/www/ and the Android launcher icons and start screens
const fs = require('fs'), path = require('path');
const { chromium } = require(path.join(__dirname, '../../../marketing/video/studio/node_modules/playwright-core'));
const root = path.join(__dirname, '../../..'), res = path.join(root, 'android-app/android/app/src/main/res'), Y = '#FFC91F', DARK = '#0D1117';
const body = fs.readFileSync(path.join(__dirname, 'cubey.svg'), 'utf8').replace(/^<svg[^>]*>/, '').replace('</svg>', '');
// k: Cubey's size; r: corner rounding of the yellow tile (0.5 = circle); no bg = Cubey alone
const icon = (k = 1, { r = 0, bg = Y } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" style="display:block;width:100%;height:100%">${bg ? `<rect width="512" height="512" rx="${512 * r}" fill="${bg}"/>` : ''}<g transform="translate(256 256) scale(${k}) translate(-256 -256)">${body}</g></svg>`;
const J = [];
for (const d of ['docs', 'android-app/www']) for (const [f, s, h] of [['icon-192.png', 192, icon(1, { r: .225 })], ['icon-512.png', 512, icon(1, { r: .225 })], ['icon-maskable-512.png', 512, icon(.86)], ['apple-touch-icon.png', 180, icon()]]) J.push([path.join(root, d, f), s, s, h]);
for (const [d, m] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  J.push([`${res}/mipmap-${d}/ic_launcher.png`, 48 * m, 48 * m, icon(1, { r: .225 })], [`${res}/mipmap-${d}/ic_launcher_round.png`, 48 * m, 48 * m, icon(.86, { r: .5 })]);
  J.push([`${res}/mipmap-${d}/ic_launcher_foreground.png`, 108 * m, 108 * m, icon(.61, { bg: '' })]);   // inside the 66dp every launcher shape keeps
}
const splash = (w, h) => { const s = Math.round(Math.min(w, h) * .3); return `<div style="width:${w}px;height:${h}px;background:${DARK};display:grid;place-items:center"><div style="width:${s}px;height:${s}px">${icon(1, { r: .225 })}</div></div>`; };
for (const d of fs.readdirSync(res)) { const f = `${res}/${d}/splash.png`; if (fs.existsSync(f)) { const b = fs.readFileSync(f), w = b.readUInt32BE(16), h = b.readUInt32BE(20); J.push([f, w, h, splash(w, h)]); } }
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const work = async () => { for (let j; (j = J.shift());) { const [f, w, h, html] = j, p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<!doctype html><style>body{margin:0}</style><div style="width:${w}px;height:${h}px">${html}</div>`); await p.screenshot({ path: f, omitBackground: true }); await p.close(); } };
  await Promise.all([1, 2, 3, 4].map(work)); await b.close();
})();
