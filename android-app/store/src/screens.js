const go = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(900); };
const learn = async (p, m, s) => { await go(p, 'learn'); await p.evaluate(m => document.querySelector(`[data-method="${m}"]`).click(), m); await p.waitForTimeout(400); if (s) { await p.evaluate(s => { const b = document.createElement('button'); b.dataset.lset = s; (document.querySelector('#learnChips') || document.body).append(b); b.click(); b.remove(); }, s); await p.waitForTimeout(900); } };
// a real timed solve, by touch
const solve = async (p, ms) => { await p.evaluate(() => { const i = document.querySelector('#insp'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.keyboard.down('Space'); await p.waitForTimeout(600); await p.keyboard.up('Space'); await p.waitForTimeout(ms); };
const statTo = async (p, text) => { await p.click('[data-tabx="stats"]'); await p.waitForTimeout(900); await p.evaluate(t => { const h = [...document.querySelectorAll('#statSheet *')].find(e => e.children.length < 3 && e.textContent.trim().toLowerCase() === t); const sc = (() => { let e = h; while (e && !(e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e; })(); sc.scrollTop += h.getBoundingClientRect().top - sc.getBoundingClientRect().top - 24; }, text); };
const pageTo = async (p, sel, off) => { await p.evaluate(([s, o]) => scrollBy(0, document.querySelector(s).getBoundingClientRect().top - o), [sel, off]); await p.waitForTimeout(400); };
module.exports = {
  timer: async p => {},
  running: async p => { await solve(p, 7400); },
  done: async p => { await solve(p, 11380); await p.keyboard.press('Space'); await p.waitForTimeout(900); },
  stats: async p => { await p.click('[data-tabx="stats"]'); await p.waitForTimeout(900); },
  stats2: async p => { await p.click('[data-tabx="stats"]'); await p.waitForTimeout(900); await p.evaluate(() => { const e = [...document.querySelectorAll('#statSheet *')].filter(x => x.scrollHeight > x.clientHeight + 200 && getComputedStyle(x).overflowY !== 'visible')[0] || document.querySelector('#statSheet'); e.scrollTop = 830; }); },
  begin: async p => { await learn(p, 'beginner'); },
  f2l: async p => { await learn(p, 'cfop', 'f2l'); },
  pll: async p => { await learn(p, 'cfop', 'pll'); },
  oll: async p => { await learn(p, 'cfop', 'ollf'); },
  roux: async p => { await learn(p, 'roux', 'cmll'); },
  pyra: async p => { await p.evaluate(() => { const e = document.querySelector('#event'); e.value = 'pyram'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await go(p, 'learn'); },
  gap: async p => { await statTo(p, 'goal splits'); },
  cases: async p => { await learn(p, 'cfop', 'pll'); await pageTo(p, '.case', 150); },
  ollc: async p => { await learn(p, 'cfop', 'ollf'); await pageTo(p, '.case', 150); },
  f2lc: async p => { await learn(p, 'cfop', 'f2l'); await pageTo(p, '.case', 66); },
  play: async p => { await learn(p, 'cfop', 'pll'); await p.evaluate(() => { const c = [...document.querySelectorAll('.case')].find(x => /^\s*T\b/.test(x.innerText)) || document.querySelector('.case'); [...c.querySelectorAll('button')].find(b => /3D/i.test(b.textContent + b.getAttribute('aria-label'))).click(); }); await p.waitForTimeout(1000); for (let i = 0; i < 4; i++) { await p.evaluate(() => { const v = [...document.querySelectorAll('.p3d-overlay:not([hidden]) button')], k = v.findIndex(b => /^play$/i.test(b.textContent.trim())); v[k + 1].click(); }); await p.waitForTimeout(500); } },
  events: async p => { await p.evaluate(() => { const e = document.querySelector('#event'); (e.nextElementSibling || e).click(); }); await p.waitForTimeout(500); },
  split: async p => { await pageTo(p, '#lastSplitPanel', 330); },
};
