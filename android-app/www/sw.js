// Offline support: the page itself is fetched network-first (so updates arrive),
// everything else (icons, fonts, the smart-cube library) is served from cache and refreshed in the background.
// The page warms the cache after it loads (all fonts every look uses, from fonts/, and the smart-cube library), so
// Sub-X works fully offline after one visit. Paths are relative to this file, so it works in a sub-folder.
// The fonts used to come from Google Fonts; they're served from this site now, so the only other host is the
// smart-cube library's CDN. Keep the cache name: renaming it would drop what the page has just warmed.
const CACHE = 'subx-v4';   // v4: v3 could have saved another page (privacy.html) as the app
const BASE = new URL('./', self.location).href;
const SHELL = ['', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'].map(p => BASE + p);
const CACHED_HOSTS = ['cdn.jsdelivr.net'];
const OLD_FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];   // cached before the fonts moved here

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => caches.open(CACHE)).then(c => c.keys().then(reqs => Promise.all(reqs.filter(r => OLD_FONT_HOSTS.includes(new URL(r.url).hostname)).map(r => c.delete(r)))))
    .catch(() => {}).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin && !CACHED_HOSTS.includes(url.hostname)) return;
  if (url.origin === self.location.origin && url.pathname.startsWith('/__/')) return;   // Firebase's sign-in helper (subxcubing.com/__/auth/): never cached or answered with the app
  if (url.origin === self.location.origin && url.pathname.startsWith('/_vercel/')) return;   // Vercel's visit counter: never cached
  if (url.origin === self.location.origin && url.pathname.startsWith('/geo')) return;   // which country's prices to show: never cached

  if (req.mode === 'navigate') {
    // the app is kept as BASE; another page (privacy.html) under its own address, so it never takes the app's place
    const isApp = url.origin === self.location.origin && (url.pathname === new URL(BASE).pathname || url.pathname === new URL(BASE).pathname + 'index.html');
    const key = isApp ? BASE : url.origin + url.pathname;
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(res => {   // ask the site each time: its pages may otherwise be reused for 10 minutes
        if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
        return res;
      }).catch(() => caches.match(key).then(hit => hit || caches.match(BASE)))
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreVary: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
