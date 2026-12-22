// Smoke test: opens Sub-X in Chromium, visits every Learn page and trainer, does a few timed solves,
// opens the race screen, and fails on any page error. Also checks the phone layout has no sideways scroll.
//   node tools/smoke.js http://localhost:5178/
//   node tools/smoke.js http://localhost:5179/sub-x-cube-timer.html   (the claude.ai copy)
// Needs Playwright: set PLAYWRIGHT_PATH to its folder if `require('playwright')` can't find it.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const url = process.argv[2] || 'http://localhost:5178/';
const bare = /sub-x-cube-timer\.html/.test(url);   // the claude.ai copy has no <html> skeleton or [hidden] rule

(async () => {
  const browser = await chromium.launch(), errors = [];
  async function open(opts) {
    const p = await browser.newPage(opts);
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    if (bare) await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style'); s.textContent = '[hidden]{display:none !important}'; document.head.appendChild(s);
    }));
    return p;
  }
  // first-visit cards that cover the page: the Terms / Privacy agree card, What's new and Cubey's hello
  async function pastCards(pg) {
    if (await pg.isVisible('#agree')) { await pg.check('#agBox'); await pg.click('#agGo'); await pg.waitForTimeout(200); }
    if (await pg.isVisible('#news')) { await pg.click('#nwX'); await pg.waitForTimeout(200); }
    if (await pg.isVisible('#pathSheet')) {   // someone new: Cubey's hello, out through "Time me", then back to the page asked for
      const at = await pg.evaluate(() => location.hash);
      await pg.check('#ptAgree'); await pg.click('[data-pt=time]'); await pg.click('[data-pt=leave]'); await pg.evaluate(h => { location.hash = h; }, at); await pg.waitForTimeout(300);
    }
  }
  const p = await open({ viewport: { width: 1280, height: 900 } });
  await p.goto(url + '#learn'); await p.waitForTimeout(600); await pastCards(p);
  await p.click('[data-method="beginner"]'); await p.waitForTimeout(200);
  if (await p.locator('.bgn-case svg').count() !== 20) errors.push('beginner: expected 20 case pictures');
  await p.click('[data-bgn="example"]'); await p.waitForTimeout(300);
  if (await p.locator('.bgn-ex li').count() !== 7) errors.push('beginner: the example solve has no seven steps');
  await p.click('[data-bgn="watch:1:0"]'); await p.waitForTimeout(200); await p.keyboard.press('Escape');
  await p.click('.plan-win [data-lset="pll2"]'); await p.waitForTimeout(200);
  if (await p.locator('.case').count() !== 6) errors.push('2-look PLL: expected 6 cases');
  for (const method of ['cfop', 'roux']) {
    await p.click(`[data-method="${method}"]`); await p.waitForTimeout(200);
    for (const mode of method === 'roux' ? ['teach', 'train'] : [null]) {
      if (mode) { await p.click(`[data-lmode="${mode}"]`); await p.waitForTimeout(200); }
      // every section, then every page in it (Learn shows a section's pages once the section is open)
      for (let i = 0; i < await p.locator('#learnChips [data-lset]').count(); i++) {
        await p.locator('#learnChips [data-lset]').nth(i).click(); await p.waitForTimeout(150);
        for (const k of await p.$$eval('#learnSub:not([hidden]) [data-lset]', b => b.map(x => x.dataset.lset))) {
          await p.click(`#learnSub [data-lset="${k}"]`); await p.waitForTimeout(150);
          if (await p.$('[data-llt="reveal"]')) await p.click('[data-llt="reveal"]');
        }
        if (await p.$('[data-llt="reveal"]')) await p.click('[data-llt="reveal"]');
      }
    }
  }
  const set = (sel, v) => p.evaluate(([sel, v]) => { const el = document.querySelector(sel); if (el.type === 'checkbox') el.checked = v; else el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
  // Learn follows the timer's event: every page of every event, and one case of each in the 3D player
  for (const ev of await p.$$eval('#event option', o => o.map(x => x.value))) {
    await p.goto(url + '#timer'); await p.waitForTimeout(150); await set('#event', ev); await p.waitForTimeout(150);
    await p.goto(url + '#learn'); await p.waitForTimeout(200);
    if (await p.inputValue('#learnEvent') !== ev) errors.push(`Learn did not follow the event ${ev}`);
    if (ev === '333') continue;
    for (const k of await p.$$eval('#learnChips [data-lset]', b => b.map(x => x.dataset.lset))) {
      await p.click(`#learnChips [data-lset="${k}"]`); await p.waitForTimeout(120);
      if (!await p.locator('.ev-page > *').count()) errors.push(`${ev} ${k}: empty page`);
      if (await p.locator('[data-evnew]').count()) await p.click('[data-evnew]');
      if (await p.locator('.ev-page .case [data-ev3d]').count()) { await p.locator('.ev-page .case [data-ev3d]').first().click(); await p.waitForTimeout(400); await p.keyboard.press('Escape'); }
    }
  }
  await p.selectOption('#learnEvent', '333'); await p.waitForTimeout(200);
  await p.click('[data-method="cfop"]');
  await p.goto(url + '#timer'); await p.waitForTimeout(400); await pastCards(p);
  await set('#insp', false);   // in the Settings sheet
  for (let i = 0; i < 6; i++) { await p.keyboard.down('Space'); await p.waitForTimeout(350); await p.keyboard.up('Space'); await p.waitForTimeout(120); await p.keyboard.press('Space'); await p.waitForTimeout(500); }   // 500: a press within 400 ms of stopping is ignored
  const solves = await p.$$eval('#solves .solve-row', r => r.length);
  if (solves !== 6) errors.push(`expected 6 solves, got ${solves}`);
  await set('#scrMode', 'daily'); await p.waitForTimeout(200);   // in the Modes menu
  await p.evaluate(() => document.querySelector('#raceBtn').click()); await p.waitForTimeout(200); await p.keyboard.press('Escape');
  const m = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.goto(url + '#timer'); await m.waitForTimeout(400); await pastCards(m);
  const sw = await m.evaluate(() => document.documentElement.scrollWidth);
  if (!bare && sw > 390) errors.push(`phone layout scrolls sideways (${sw}px wide)`);
  await browser.close();
  if (errors.length) { console.log('FAILED\n' + errors.join('\n')); process.exit(1); }
  console.log(`OK: ${url}`);
})();
