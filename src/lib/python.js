import { writable, get } from 'svelte/store';

export const PYODIDE_VERSION = '0.29.3';
const CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const LOCAL = new URL('./pyodide/', document.baseURI).href; // `npm run fetch-pyodide` bilan lokal nusxa
export const PY_CACHE = 'kriptolab-python-v1';

// Asosiy fayllar va ularning taxminiy (ochilgan) hajmi — progress uchun
const CORE = [
  ['pyodide.js', 18597],
  ['pyodide.asm.js', 1074322],
  ['pyodide.asm.wasm', 8647684],
  ['python_stdlib.zip', 2423989],
  ['pyodide-lock.json', 120010]
];
const TOTAL = CORE.reduce((s, [, n]) => s + n, 0);
export const DOWNLOAD_MB = 5.3; // siqilgan holda tarmoq orqali taxminan

export const py = writable({
  status: 'idle', // idle | checking | downloading | starting | ready | error
  cached: false,
  progress: 0,
  loadedMB: 0,
  source: '',
  version: '',
  message: '',
  packages: []
});

let indexURL = null;
let worker = null;
let readyPromise = null;
let seq = 0;
const pending = new Map();

function set(p) {
  py.update((s) => ({ ...s, ...p }));
}

async function resolveSource() {
  if (indexURL) return indexURL;
  try {
    const r = await fetch(LOCAL + 'pyodide-lock.json', { method: 'HEAD', cache: 'no-store' });
    // SPA serverlar mavjud bo'lmagan yo'l uchun index.html qaytarishi mumkin — content-type ni tekshiramiz
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) {
      indexURL = LOCAL;
      set({ source: 'lokal server' });
      return indexURL;
    }
  } catch (_) {}
  indexURL = CDN;
  set({ source: 'CDN (jsdelivr)' });
  return indexURL;
}

export async function checkCache() {
  set({ status: get(py).status === 'idle' ? 'checking' : get(py).status });
  const base = await resolveSource();
  let cached = false;
  try {
    if ('caches' in self) {
      const c = await caches.open(PY_CACHE);
      const hits = await Promise.all(CORE.map(([f]) => c.match(base + f)));
      const bad = hits.some((h) => h && (h.headers.get('content-type') || '').includes('text/html'));
      if (bad) await Promise.all(CORE.map(([f]) => c.delete(base + f)));
      cached = !bad && hits.every(Boolean);
    }
  } catch (_) {}
  py.update((s) => ({ ...s, cached, status: s.status === 'checking' ? 'idle' : s.status }));
  return cached;
}

/** Asosiy fayllarni progress bilan yuklab, keshga joylaydi. */
async function download() {
  const base = await resolveSource();
  if (!('caches' in self)) return; // kesh API yo'q — worker o'zi yuklaydi
  const cache = await caches.open(PY_CACHE);
  let done = 0;
  set({ status: 'downloading', progress: 0, loadedMB: 0, message: 'Python muhiti yuklanmoqda…' });
  for (const [file, approx] of CORE) {
    const url = base + file;
    if (await cache.match(url)) {
      done += approx;
      set({ progress: done / TOTAL });
      continue;
    }
    let attempt = 0;
    while (true) {
      try {
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
        if ((res.headers.get('content-type') || '').includes('text/html')) throw new Error(`${file}: noto'g'ri javob (HTML)`);
        const reader = res.body.getReader();
        const chunks = [];
        let got = 0;
        for (;;) {
          const { done: d, value } = await reader.read();
          if (d) break;
          chunks.push(value);
          got += value.length;
          set({ progress: Math.min(0.99, (done + Math.min(got, approx)) / TOTAL), loadedMB: +((done + got) / 1048576).toFixed(1) });
        }
        const blob = new Blob(chunks, { type: res.headers.get('content-type') || 'application/octet-stream' });
        await cache.put(url, new Response(blob, { headers: { 'content-type': blob.type } }));
        done += approx;
        break;
      } catch (err) {
        // sekin/uziluvchan internet: 3 marta qayta urinamiz
        if (++attempt >= 3) throw err;
        set({ message: `Aloqa uzildi, qayta urinish (${attempt}/3)…` });
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
  }
  set({ progress: 1, cached: true });
}

function spawn() {
  worker = new Worker(new URL('./pyworker.js', import.meta.url));
  worker.onmessage = (e) => {
    const m = e.data;
    const p = pending.get(m.id);
    if (m.type === 'stdout' || m.type === 'stderr' || m.type === 'info') {
      p?.onOutput?.(m.type, m.text);
    } else if (m.type === 'done') {
      pending.delete(m.id);
      p?.resolve(m.result || { ok: false, error: m.error });
    }
  };
}

export function ensureReady() {
  if (readyPromise) return readyPromise;
  readyPromise = (async () => {
    try {
      const base = await resolveSource();
      const cached = await checkCache();
      if (!cached) await download();
      set({ status: 'starting', message: 'Python ishga tushirilmoqda…' });
      spawn();
      const version = await new Promise((resolve, reject) => {
        const h = (e) => {
          if (e.data.type === 'ready') {
            worker.removeEventListener('message', h);
            resolve(e.data.version);
          } else if (e.data.type === 'fatal') {
            worker.removeEventListener('message', h);
            reject(new Error(e.data.error));
          }
        };
        worker.addEventListener('message', h);
        worker.postMessage({ type: 'init', indexURL: base });
      });
      set({ status: 'ready', version, message: '', cached: true });
    } catch (err) {
      readyPromise = null;
      worker?.terminate();
      worker = null;
      set({ status: 'error', message: 'Yuklab bo\'lmadi: ' + (err.message || err) + '. Internetni tekshirib, qayta urinib ko\'ring.' });
      throw err;
    }
  })();
  return readyPromise;
}

function call(payload, onOutput, timeoutMs) {
  const id = ++seq;
  return new Promise((resolve) => {
    let timer = null;
    pending.set(id, {
      onOutput,
      resolve: (r) => {
        clearTimeout(timer);
        resolve(r);
      }
    });
    if (timeoutMs) {
      timer = setTimeout(() => {
        stop();
        resolve({ ok: false, error: `Vaqt tugadi (${timeoutMs / 1000} s). Cheksiz sikl bo'lishi mumkin.`, results: [] });
      }, timeoutMs);
    }
    worker.postMessage({ ...payload, id });
  });
}

/** Python kodini ishga tushiradi. tests — `check(...)` chaqiruvlaridan iborat Python kod. */
export async function runPython(code, tests, onOutput, timeoutMs = 20000) {
  await ensureReady();
  return call({ type: 'run', code, tests }, onOutput, timeoutMs);
}

/** micropip orqali kutubxona o'rnatish (Pyodide paketlari yoki PyPI dagi sof-Python paketlar). */
export async function installPackage(name, onOutput) {
  await ensureReady();
  const r = await call({ type: 'install', name }, onOutput, 180000);
  if (r.ok) py.update((s) => ({ ...s, packages: [...new Set([...s.packages, name])] }));
  return r;
}

/** Ishlayotgan kodni majburan to'xtatish (worker qayta yaratiladi, fayllar keshdan olinadi). */
export function stop() {
  if (worker) worker.terminate();
  worker = null;
  readyPromise = null;
  for (const [, p] of pending) p.resolve({ ok: false, error: "To'xtatildi", results: [] });
  pending.clear();
  set({ status: 'idle', packages: [] });
}

export async function clearPythonCache() {
  stop();
  try {
    await caches.delete(PY_CACHE);
    await caches.delete('kriptolab-pypi-v1');
  } catch (_) {}
  set({ cached: false, progress: 0 });
}
