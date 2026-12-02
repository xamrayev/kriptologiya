// KriptoChat shifrlari. Bu fayl ham brauzerda, ham serverda (node) ishlatiladi.
// Alifbo: A–Z (26 harf). Harf bo'lmagan belgilar (bo'sh joy, raqam, ʻ) o'zgarmaydi.

export const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const AFFINE_A = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

/** Usullar: ball — kalit ko'rsatilganda / yashirilganda. */
export const METHODS = {
  caesar: { name: "Sezar", topic: 3, points: [1, 3] },
  affine: { name: "Affin", topic: 2, points: [2, 4] },
  scytale: { name: "Skitala", topic: 2, points: [2, 4] },
  vigenere: { name: "Vigenere", topic: 3, points: [2, 6] },
  xor: { name: "XOR", topic: 1, points: [2, 5] },
  rsa: { name: "RSA", topic: 4, points: [3, 6] },
};

/* ----------------------------- yordamchilar ----------------------------- */
export const mod = (a, n) => ((a % n) + n) % n;
export function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}
export function modInv(a, m) {
  let [r0, r1, s0, s1] = [mod(a, m), m, 1, 0];
  while (r1) {
    const q = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  return r0 === 1 ? mod(s0, m) : null;
}
/** a^e mod n (n < 2^26 bo'lgani uchun Number yetarli emas — BigInt). */
export function modPow(a, e, n) {
  let r = 1n, b = BigInt(a) % BigInt(n), x = BigInt(e);
  const N = BigInt(n);
  while (x > 0n) {
    if (x & 1n) r = (r * b) % N;
    b = (b * b) % N;
    x >>= 1n;
  }
  return Number(r);
}
export function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}
/** Sinov bo'lish: eng kichik ko'paytuvchi. */
export function smallestFactor(n) {
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return i;
  return n;
}
export const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = (a) => a[rand(0, a.length - 1)];

const isLetter = (ch) => ch >= "A" && ch <= "Z";
const shiftLetters = (text, f) =>
  [...text.toUpperCase()].map((ch, i) => (isLetter(ch) ? ALPHA[mod(f(ALPHA.indexOf(ch), i), 26)] : ch)).join("");

/** Taqqoslash uchun: faqat harf va raqamlar, katta harfda. */
export const normalize = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");

/* ---------------------------- shifrlar ---------------------------- */
const caesar = (t, k) => shiftLetters(t, (x) => x + k);

function vigenere(t, word, dir) {
  const ks = [...word.toUpperCase()].filter(isLetter).map((c) => ALPHA.indexOf(c));
  let j = 0;
  return [...t.toUpperCase()]
    .map((ch) => {
      if (!isLetter(ch)) return ch;
      const s = ks[j++ % ks.length];
      return ALPHA[mod(ALPHA.indexOf(ch) + dir * s, 26)];
    })
    .join("");
}

const affineEnc = (t, a, b) => shiftLetters(t, (x) => a * x + b);
function affineDec(t, a, b) {
  const inv = modInv(a, 26);
  return inv === null ? t : shiftLetters(t, (y) => inv * (y - b));
}

// Skitala: matn d ta ustunli jadvalga qatorma-qator yoziladi, ustunma-ustun o'qiladi.
// Bo'sh joylar "_" bilan ko'rsatiladi, oxiri "_" bilan to'ldiriladi.
function scytaleEnc(t, d) {
  const s = t.toUpperCase().replace(/ /g, "_");
  const rows = Math.ceil(s.length / d);
  const padded = s.padEnd(rows * d, "_");
  let out = "";
  for (let c = 0; c < d; c++) for (let r = 0; r < rows; r++) out += padded[r * d + c];
  return out;
}
function scytaleDec(t, d) {
  const s = [...t];
  const rows = Math.ceil(s.length / d);
  if (rows * d !== s.length) return t;
  let out = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < d; c++) out += s[c * rows + r];
  return out.replace(/_+$/, "").replace(/_/g, " ");
}

const enc = new TextEncoder();
const dec = new TextDecoder();
export const hexToBytes = (h) =>
  String(h)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((x) => parseInt(x, 16) & 255);
const bytesToHex = (b) => b.map((x) => x.toString(16).padStart(2, "0").toUpperCase()).join(" ");
function xorBytes(bytes, word) {
  const k = [...enc.encode(word)];
  return k.length ? bytes.map((b, i) => b ^ k[i % k.length]) : bytes;
}

export function rsaKey({ p, q, e }) {
  const n = p * q, phi = (p - 1) * (q - 1);
  return { n, phi, e, d: modInv(e, phi) };
}

/* ------------------------------ API ------------------------------ */
export function encrypt(method, text, key) {
  switch (method) {
    case "caesar": return caesar(text, +key.k);
    case "vigenere": return vigenere(text, key.word, 1);
    case "affine": return affineEnc(text, +key.a, +key.b);
    case "scytale": return scytaleEnc(text, +key.d);
    case "xor": return bytesToHex(xorBytes([...enc.encode(text)], key.word));
    case "rsa": {
      const { n, e } = rsaKey(key);
      return [...enc.encode(text)].map((m) => modPow(m, e, n)).join(" ");
    }
  }
  throw new Error("Noma'lum usul");
}

export function decrypt(method, cipher, key) {
  try {
    switch (method) {
      case "caesar": return caesar(cipher, -(+key.k || 0));
      case "vigenere": return key.word && /[A-Z]/i.test(key.word) ? vigenere(cipher, key.word, -1) : cipher;
      case "affine": return affineDec(cipher, +key.a, +key.b || 0);
      case "scytale": return +key.d >= 2 ? scytaleDec(cipher, +key.d) : cipher;
      case "xor": return dec.decode(new Uint8Array(xorBytes(hexToBytes(cipher), key.word ?? "")));
      case "rsa": {
        const n = +key.n, d = +key.d;
        if (!(n > 1 && d > 0)) return "";
        const bytes = String(cipher).trim().split(/\s+/).map((c) => modPow(+c, d, n) & 255);
        return dec.decode(new Uint8Array(bytes));
      }
    }
  } catch {
    return "";
  }
  return "";
}

/** Kalit to'g'riligini tekshirish; xato bo'lsa o'zbekcha matn. */
export function checkKey(method, key) {
  switch (method) {
    case "caesar": return Number.isInteger(+key.k) && +key.k >= 1 && +key.k <= 25 ? null : "Siljish 1–25 oralig'ida";
    case "vigenere": return /^[A-Za-z]{2,20}$/.test(key.word ?? "") ? null : "Kalit so'z: 2–20 ta lotin harfi";
    case "affine":
      if (!AFFINE_A.includes(+key.a)) return "a 26 bilan o'zaro tub bo'lishi kerak: " + AFFINE_A.join(", ");
      return Number.isInteger(+key.b) && +key.b >= 0 && +key.b <= 25 ? null : "b 0–25 oralig'ida";
    case "scytale": return Number.isInteger(+key.d) && +key.d >= 2 && +key.d <= 12 ? null : "Ustunlar soni 2–12";
    case "xor": return (key.word ?? "").length >= 1 && (key.word ?? "").length <= 64 ? null : "Kalit: 1–64 belgi";
    case "rsa": {
      const p = +key.p, q = +key.q, e = +key.e;
      if (!isPrime(p) || !isPrime(q)) return "p va q tub son bo'lishi kerak";
      if (p === q) return "p ≠ q bo'lishi kerak";
      if (p * q < 256) return "n = p·q kamida 256 bo'lsin (har bayt n dan kichik bo'lishi uchun)";
      if (p * q > 1_000_000) return "Darsda n ≤ 1 000 000 bo'lsin";
      if (gcd(e, (p - 1) * (q - 1)) !== 1 || e < 3) return "EKUB(e, φ(n)) = 1 bo'lishi kerak";
      return null;
    }
  }
  return "Noma'lum usul";
}

const WORDS = ["KALIT", "SIR", "OLMA", "QALAM", "KITOB", "BAHOR", "TOSHKENT", "DARYO", "YULDUZ", "SAMARQAND", "QUYOSH"];
const PRIMES = [];
for (let i = 17; i < 400; i++) if (isPrime(i)) PRIMES.push(i);

export function randomKey(method) {
  switch (method) {
    case "caesar": return { k: rand(1, 25) };
    case "vigenere": return { word: pick(WORDS) };
    case "affine": return { a: pick(AFFINE_A.slice(1)), b: rand(0, 25) };
    case "scytale": return { d: rand(3, 6) };
    case "xor": return { word: pick(WORDS).toLowerCase() };
    case "rsa": {
      for (;;) {
        const p = pick(PRIMES), q = pick(PRIMES);
        if (p === q) continue;
        const phi = (p - 1) * (q - 1);
        const e = [3, 5, 7, 11, 13, 17, 19, 23].find((x) => gcd(x, phi) === 1);
        if (e) return { p, q, e };
      }
    }
  }
}

/** Kalit yashirilganda ham qabul qiluvchiga ko'rinadigan qism (RSA ochiq kaliti). */
export function publicPart(method, key) {
  if (method === "rsa") {
    const { n, e } = rsaKey(key);
    return { n, e };
  }
  return {};
}

/** Kalit ko'rsatilganda qabul qiluvchiga beriladigan qism. */
export function shownKey(method, key) {
  if (method === "rsa") {
    const { n, e, d } = rsaKey(key);
    return { n, e, d };
  }
  return { ...key };
}

/* --------------------------- tahlil vositalari --------------------------- */
// O'zbek tili (lotin) harf chastotalari — taxminiy, foizda.
export const UZ_FREQ = {
  A: 12.5, B: 2.2, C: 0.9, D: 3.4, E: 3.6, F: 0.4, G: 1.6, H: 3.2, I: 8.9, J: 0.6, K: 3.9, L: 5.4, M: 3.8,
  N: 5.8, O: 6.4, P: 0.6, Q: 2.4, R: 5.9, S: 4.2, T: 4.6, U: 3.9, V: 1.5, W: 0.1, X: 2.0, Y: 3.1, Z: 1.4,
};

export function letterCounts(t) {
  const c = Object.fromEntries([...ALPHA].map((x) => [x, 0]));
  for (const ch of t.toUpperCase()) if (isLetter(ch)) c[ch]++;
  return c;
}

/** χ² — matn o'zbek tiliga qanchalik o'xshash (kichik = o'xshash). */
export function chi2(t) {
  const c = letterCounts(t);
  const total = Object.values(c).reduce((a, b) => a + b, 0) || 1;
  let s = 0;
  for (const x of ALPHA) {
    const exp = (UZ_FREQ[x] / 100) * total;
    s += (c[x] - exp) ** 2 / (exp || 0.01);
  }
  return s;
}

/** Moslik indeksi. */
export function ic(t) {
  const c = Object.values(letterCounts(t));
  const n = c.reduce((a, b) => a + b, 0);
  return n < 2 ? 0 : c.reduce((s, x) => s + x * (x - 1), 0) / (n * (n - 1));
}

export const lettersOnly = (t) => [...t.toUpperCase()].filter(isLetter).join("");
