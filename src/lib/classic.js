// Vizualizatsiyalar uchun klassik shifrlarning JS realizatsiyasi (Python topshiriqlaridan mustaqil)
export const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const mod = (a, n) => ((a % n) + n) % n;

// Ingliz tilidagi harflar chastotasi (%), keng tarqalgan jadval
export const ENG = {
  A: 8.17, B: 1.49, C: 2.78, D: 4.25, E: 12.7, F: 2.23, G: 2.02, H: 6.09, I: 6.97, J: 0.15, K: 0.77, L: 4.03, M: 2.41,
  N: 6.75, O: 7.51, P: 1.93, Q: 0.1, R: 5.99, S: 6.33, T: 9.06, U: 2.76, V: 0.98, W: 2.36, X: 0.15, Y: 1.97, Z: 0.07
};

export function shiftChar(ch, k) {
  const c = ch.charCodeAt(0);
  if (c >= 65 && c <= 90) return String.fromCharCode(65 + mod(c - 65 + k, 26));
  if (c >= 97 && c <= 122) return String.fromCharCode(97 + mod(c - 97 + k, 26));
  return ch;
}
export const caesar = (s, k) => [...s].map((ch) => shiftChar(ch, k)).join('');

export function vigenere(s, key, dir = 1) {
  const K = key.toUpperCase().replace(/[^A-Z]/g, '');
  if (!K) return s;
  let j = 0;
  return [...s]
    .map((ch) => {
      if (!/[A-Za-z]/.test(ch)) return ch;
      const k = K.charCodeAt(j++ % K.length) - 65;
      return shiftChar(ch, dir * k);
    })
    .join('');
}

export const lettersOnly = (s) => s.toUpperCase().replace(/[^A-Z]/g, '');

export function freq(s) {
  const t = lettersOnly(s);
  const f = Object.fromEntries([...ABC].map((c) => [c, 0]));
  for (const c of t) f[c]++;
  const n = t.length || 1;
  for (const c of ABC) f[c] = (f[c] / n) * 100;
  return { f, n: t.length };
}

export function chi2(s) {
  const t = lettersOnly(s);
  const n = t.length;
  if (!n) return Infinity;
  const cnt = Object.fromEntries([...ABC].map((c) => [c, 0]));
  for (const c of t) cnt[c]++;
  let x = 0;
  for (const c of ABC) {
    const e = (ENG[c] / 100) * n;
    x += (cnt[c] - e) ** 2 / e;
  }
  return x;
}

export function ioc(s) {
  const t = lettersOnly(s);
  const n = t.length;
  if (n < 2) return 0;
  const cnt = {};
  for (const c of t) cnt[c] = (cnt[c] || 0) + 1;
  let x = 0;
  for (const c in cnt) x += cnt[c] * (cnt[c] - 1);
  return x / (n * (n - 1));
}

export function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}

export function hex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256hex(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return hex(new Uint8Array(d));
}

export async function hmacHex(keyText, text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(keyText), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
  return hex(new Uint8Array(sig));
}

/** O'quv maqsadidagi XOR "shifr" (vizual namoyish uchun) */
export function xorHex(text, keyText) {
  const t = new TextEncoder().encode(text);
  const k = new TextEncoder().encode(keyText || 'k');
  return hex(t.map((b, i) => b ^ k[i % k.length]));
}
export function xorFromHex(h, keyText) {
  const bytes = new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
  const k = new TextEncoder().encode(keyText || 'k');
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes.map((b, i) => b ^ k[i % k.length]));
}
