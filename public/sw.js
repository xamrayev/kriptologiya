/* Kriptografiya virtual laboratoriyasi — Service Worker
 * Maqsad: sekin internetda ham ishlash.
 *  - Python (Pyodide) fayllari va o'rnatilgan kutubxonalar: bir marta yuklanadi, keyin keshdan (cache-first).
 *  - Ilova fayllari: stale-while-revalidate (darhol keshdan, fonda yangilanadi) → oflayn ishlaydi.
 */
const APP_CACHE = 'kriptolab-app-v2';
const PY_CACHE = 'kriptolab-python-v1'; // python.js dagi nom bilan bir xil bo'lishi shart
const PKG_CACHE = 'kriptolab-pypi-v1';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(APP_CACHE).then((c) => c.addAll(['./', './index.html', './icon.svg', './manifest.webmanifest']).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  const keep = [APP_CACHE, PY_CACHE, PKG_CACHE];
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

function isPython(url) {
  return /\/pyodide\/v[\d.]+\/full\//.test(url.href) || url.pathname.includes('/pyodide/');
}
function isPyPIFile(url) {
  return url.hostname === 'files.pythonhosted.org';
}
function isPyPIIndex(url) {
  return url.hostname === 'pypi.org';
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && !(res.headers.get('content-type') || '').includes('text/html')) cache.put(req, res.clone()).catch(() => {});
  return res;
}

async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreVary: true });
    if (hit) return hit;
    throw err;
  }
}

/** Sahifa (HTML): avval tarmoq, 3 s ichida javob bo'lmasa — keshdagi nusxa (sekin internet/oflayn). */
async function pageNetworkFirst(req, event) {
  const cache = await caches.open(APP_CACHE);
  const net = fetch(req).then((res) => {
    if (res.ok) cache.put('./index.html', res.clone()).catch(() => {});
    return res;
  });
  event.waitUntil(net.catch(() => {}));
  const timeout = new Promise((r) => setTimeout(r, 3000, null));
  try {
    const res = await Promise.race([net, timeout]);
    if (res) return res;
  } catch (_) {}
  const hit = await cache.match('./index.html');
  if (hit) return hit;
  return net;
}

async function staleWhileRevalidate(req, cacheName, event) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
  const net = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone()).catch(() => {});
      return res;
    })
    .catch(() => null);
  if (hit) {
    event.waitUntil(net);
    return hit;
  }
  const res = await net;
  if (res) return res;
  if (req.mode === 'navigate') {
    const shell = await cache.match('./index.html');
    if (shell) return shell;
  }
  return new Response('Oflayn: resurs keshda topilmadi', { status: 503 });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (isPython(url) && req.mode !== 'navigate') {
    event.respondWith(cacheFirst(req, PY_CACHE));
  } else if (isPyPIFile(url)) {
    event.respondWith(cacheFirst(req, PKG_CACHE));
  } else if (isPyPIIndex(url)) {
    event.respondWith(networkFirst(req, PKG_CACHE));
  } else if (url.origin === self.location.origin) {
    if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) event.respondWith(pageNetworkFirst(req, event));
    else if (url.pathname.includes('/assets/')) event.respondWith(cacheFirst(req, APP_CACHE)); // xeshlangan fayllar o'zgarmaydi
    else event.respondWith(staleWhileRevalidate(req, APP_CACHE, event));
  }
});

self.addEventListener('message', (e) => {
  if (e.data === 'clear-python') {
    e.waitUntil(Promise.all([caches.delete(PY_CACHE), caches.delete(PKG_CACHE)]));
  }
});
