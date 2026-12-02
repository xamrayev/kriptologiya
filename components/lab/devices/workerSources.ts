// Web Worker manbalari (satr ko'rinishida — bundler sozlamasi kerak emas).

/** Diskret logarifm: to'liq tanlash va vaqt o'lchovi (p < 2³⁰, Number arifmetikasi). */
export const DLOG_WORKER = `
function mulmod(a, b, m) {
  var bh = Math.floor(b / 32768), bl = b % 32768;
  return ((a * bh % m) * 32768 + a * bl) % m;
}
function isPrime(n) {
  if (n < 2) return false; if (n % 2 === 0) return n === 2;
  for (var i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}
onmessage = function (e) {
  var d = e.data;
  if (d.mode === "find") {
    var x = 1;
    for (var i = 1; i < d.p; i++) {
      x = mulmod(x, d.g, d.p);
      if (x === d.target) { postMessage({ type: "done", data: { x: i } }); return; }
      if ((i & 0xfffff) === 0) postMessage({ type: "progress", data: i / d.p });
    }
    postMessage({ type: "done", data: { x: null } });
    return;
  }
  // bench: tasodifiy 'bits' bitli tub p, to'liq aylanib chiqish (eng yomon holat) vaqti
  var lo = Math.pow(2, d.bits - 1), p;
  do { p = lo + Math.floor(Math.random() * lo) | 1; } while (!isPrime(p));
  var g = 3, y = 1, t0 = performance.now(), step = Math.max(1, Math.floor(p / 50));
  for (var j = 1; j < p; j++) {
    y = mulmod(y, g, p);
    if (y === -1) break;
    if (j % step === 0) postMessage({ type: "progress", data: j / p });
  }
  postMessage({ type: "done", data: { p: p, ms: performance.now() - t0, y: y } });
};
`;

/** Sinov bo'lish usulida faktorizatsiya (n < 2⁵³). */
export const FACTOR_WORKER = `
function isPrime(n) {
  if (n < 2) return false; if (n % 2 === 0) return n === 2;
  for (var i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}
function randPrime(bits) {
  var lo = Math.pow(2, bits - 1), p;
  do { p = lo + Math.floor(Math.random() * lo) | 1; } while (!isPrime(p));
  return p;
}
function factor(n) {
  if (n % 2 === 0) return 2;
  var lim = Math.floor(Math.sqrt(n)), step = Math.max(1, Math.floor(lim / 40)) | 0;
  for (var i = 3; i <= lim; i += 2) {
    if (n % i === 0) return i;
    if (i % step < 2) postMessage({ type: "progress", data: i / lim });
  }
  return n;
}
onmessage = function (e) {
  var d = e.data, n = d.n;
  if (d.mode === "bench") {
    var h = d.bits / 2, p = randPrime(h), q;
    do { q = randPrime(h); } while (q === p);
    n = p * q;
  }
  var t0 = performance.now();
  var f = factor(n);
  postMessage({ type: "done", data: { n: String(n), p: String(f), q: String(n / f), ms: performance.now() - t0 } });
};
`;
