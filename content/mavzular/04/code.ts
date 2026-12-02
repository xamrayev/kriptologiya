// T4-04 va T4-09 kod topshiriqlari: shablonlar va Web Worker ichidagi testlar.
import { MODP14_P } from "@/lib/crypto/dh";

export const DH_TEMPLATE = `// T4-04. Diffie-Hellman (BigInt). ** operatoridan foydalanmang.

function modPow(base, exp, mod) {
  // tez darajaga ko'tarish: kvadrat va ko'paytirish
  // mod === 1n bo'lsa 0n qaytaring
  
}

function dhPublic(p, g, secret) {
  // A = g^secret mod p
  
}

function dhShared(p, other, secret) {
  // K = other^secret mod p
  
}

function randomSecret(p) {
  // crypto.getRandomValues bilan [2, p - 2] oraliqdagi tasodifiy BigInt
  
}
`;

export const RSA_TEMPLATE = `// T4-09. RSA (BigInt). modPow(base, exp, mod) tayyor holda berilgan.

function egcd(a, b) {
  // [g, x, y] qaytaring: a*x + b*y = g = EKUB(a, b)
  
}

function modInv(e, phi) {
  // e^(-1) mod phi; teskarisi bo'lmasa null
  
}

function isProbablePrime(n, k = 20) {
  // Miller-Rabin
  
}

function generateKeys(bits) {
  // n taxminan bits bitli; p, q — bits/2 bitli tasodifiy tub sonlar; e = 65537n
  // { publicKey: { e, n }, privateKey: { d, n } } qaytaring
  
}

function encrypt(m, pub) {
  
}

function decrypt(c, priv) {
  
}

function encryptText(str, pub) {
  // UTF-8 baytlar → k baytli bloklar (256^k < n) → har blok shifrlanadi; BigInt massiv qaytaring
  
}

function decryptText(blocks, priv) {
  // teskari yo'l: bloklar → baytlar → satr (TextDecoder)
  
}
`;

/** Worker ichida ishlaydigan umumiy qism: talaba kodini chaqiradi, testlarni bajaradi. */
const HARNESS = `
function refModPow(b, e, m) { if (m === 1n) return 0n; var r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function randBig(bits) { var bytes = new Uint8Array(Math.ceil(bits / 8)); crypto.getRandomValues(bytes); var x = 0n; for (var i = 0; i < bytes.length; i++) x = (x << 8n) | BigInt(bytes[i]); return x & ((1n << BigInt(bits)) - 1n); }
function eq(a, b, msg) { if (a !== b) throw new Error(msg + ": kutilgan " + String(b) + ", olingan " + String(a)); }
function ok(c, msg) { if (!c) throw new Error(msg); }
function bitLen(x) { return x.toString(2).length; }
onmessage = async function (e) {
  var src = e.data.src, extra = e.data.extra || {};
  var api;
  try {
    api = new Function("modPow", src + "\\n;return {" + e.data.exports.join(",") + "};")(refModPow);
  } catch (err) {
    postMessage({ type: "done", data: { results: [{ name: "Kod kompilyatsiyasi", ok: false, msg: String(err && err.message || err) }], output: null } });
    return;
  }
  var results = [];
  for (var i = 0; i < TESTS.length; i++) {
    var t = TESTS[i], t0 = performance.now();
    try {
      await t.fn(api, extra, src);
      results.push({ name: t.name, ok: true, ms: performance.now() - t0 });
    } catch (err) {
      results.push({ name: t.name, ok: false, msg: String(err && err.message || err), ms: performance.now() - t0 });
    }
    postMessage({ type: "progress", data: results.slice() });
  }
  var output = null;
  if (results.every(function (r) { return r.ok; }) && typeof AFTER === "function") {
    try { output = await AFTER(api, extra); } catch (err) { output = "Xato: " + (err && err.message || err); }
  }
  postMessage({ type: "done", data: { results: results, output: output } });
};
`;

const P2048 = `0x${MODP14_P.toString(16)}n`;

export const DH_TESTS = `
var P = ${P2048};
var TESTS = [
  { name: "modPow(5n, 13n, 23n) = 21n", fn: function (a) { eq(a.modPow(5n, 13n, 23n), 21n, "modPow"); } },
  { name: "daraja 0: modPow(7n, 0n, 13n) = 1n", fn: function (a) { eq(a.modPow(7n, 0n, 13n), 1n, "exp = 0"); } },
  { name: "modul 1: modPow(7n, 5n, 1n) = 0n", fn: function (a) { eq(a.modPow(7n, 5n, 1n), 0n, "mod = 1"); } },
  { name: "darslik misoli: A = 8, K = 2", fn: function (a) { eq(a.dhPublic(23n, 5n, 6n), 8n, "dhPublic"); eq(a.dhShared(23n, 19n, 6n), 2n, "dhShared"); eq(a.dhShared(23n, 8n, 15n), 2n, "dhShared (Bob)"); } },
  { name: "2048 bitli p: modPow natijasi to'g'ri", fn: function (a) { for (var i = 0; i < 3; i++) { var x = randBig(2040), g = randBig(2000) + 2n; eq(a.modPow(g, x, P), refModPow(g, x, P), "2048 bit"); } } },
  { name: "randomSecret(p): BigInt, [2, p−2] oraliqda, takrorlanmaydi", fn: function (a) { var seen = new Set(); for (var i = 0; i < 40; i++) { var s = a.randomSecret(P); ok(typeof s === "bigint", "BigInt qaytarilishi kerak"); ok(s >= 2n && s <= P - 2n, "oraliqdan tashqarida: " + s); seen.add(s); } ok(seen.size > 35, "qiymatlar tasodifiy emas"); var s2 = a.randomSecret(23n); ok(s2 >= 2n && s2 <= 21n, "kichik p da oraliqdan tashqarida"); } },
  { name: "** operatori ishlatilmagan", fn: function (a, x, src) { var clean = src.replace(/\\/\\*[\\s\\S]*?\\*\\//g, "").replace(/\\/\\/.*$/gm, ""); ok(clean.indexOf("**") < 0, "** topildi — tez darajani o'zingiz yozing"); } },
  { name: "2048 bitli to'liq almashinuv ≤ 3 s", fn: function (a) { var t0 = performance.now(); var x = a.randomSecret(P), y = a.randomSecret(P); var A = a.dhPublic(P, 2n, x), B = a.dhPublic(P, 2n, y); eq(a.dhShared(P, B, x), a.dhShared(P, A, y), "kalitlar teng emas"); ok(performance.now() - t0 < 3000, "juda sekin"); } },
];
var AFTER = function (a, x) {
  var A = a.dhPublic(P, 2n, BigInt(x.a)), B = a.dhPublic(P, 2n, BigInt(x.b));
  var Ka = a.dhShared(P, B, BigInt(x.a)), Kb = a.dhShared(P, A, BigInt(x.b));
  return "Sizning a, b bilan RFC 3526 guruhida:\\nA = " + A.toString(16).slice(0, 24) + "…\\nB = " + B.toString(16).slice(0, 24) + "…\\nAlisa K = " + Ka.toString(16).slice(0, 32) + "…\\nBob   K = " + Kb.toString(16).slice(0, 32) + "…\\n" + (Ka === Kb ? "✔ Kalitlar teng." : "✗ Kalitlar teng emas!");
};
`;

export const RSA_TESTS = `
function roundKey(a, bits) { var k = a.generateKeys(bits); ok(k && k.publicKey && k.privateKey, "{publicKey, privateKey} qaytarilishi kerak"); return k; }
var KEY = null;
var TESTS = [
  { name: "egcd(240n, 46n)", fn: function (a) { var r = a.egcd(240n, 46n); eq(r[0], 2n, "EKUB"); eq(240n * r[1] + 46n * r[2], 2n, "Bezu tengligi"); } },
  { name: "modInv(17n, 3120n) = 2753n; modInv(6n, 9n) = null", fn: function (a) { eq(a.modInv(17n, 3120n), 2753n, "modInv"); eq(a.modInv(6n, 9n), null, "teskari yo'q"); eq(a.modInv(3n, 7n), 5n, "modInv(3,7)"); } },
  { name: "Tub sonlar: 2, 3, 97, 7919, 2^61−1, 2^127−1", fn: function (a) { [2n, 3n, 97n, 7919n, (1n << 61n) - 1n, (1n << 127n) - 1n].forEach(function (p) { ok(a.isProbablePrime(p) === true, p + " tub, lekin false"); }); } },
  { name: "Murakkab va Karmayklar: 1, 4, 561, 1105, 1729, 2047, 3215031751", fn: function (a) { [1n, 4n, 561n, 1105n, 1729n, 2047n, 3215031751n, ((1n << 61n) - 1n) * 3n].forEach(function (n) { ok(a.isProbablePrime(n) === false, n + " murakkab, lekin true"); }); } },
  { name: "generateKeys(512): n ≈ 512 bit, e = 65537", fn: function (a) { KEY = roundKey(a, 512); var n = KEY.publicKey.n; ok(bitLen(n) >= 508 && bitLen(n) <= 512, "n uzunligi " + bitLen(n) + " bit"); eq(KEY.publicKey.e, 65537n, "e"); eq(KEY.privateKey.n, n, "privateKey.n"); } },
  { name: "encrypt / decrypt: 20 ta tasodifiy son", fn: function (a) { ok(KEY, "kalit yo'q"); for (var i = 0; i < 20; i++) { var m = randBig(500) + 2n; var c = a.encrypt(m, KEY.publicKey); eq(c, refModPow(m, 65537n, KEY.publicKey.n), "encrypt"); eq(a.decrypt(c, KEY.privateKey), m, "decrypt"); } } },
  { name: "encryptText / decryptText: \\"Salom, dunyo!\\"", fn: function (a) { ok(KEY, "kalit yo'q"); var b = a.encryptText("Salom, dunyo!", KEY.publicKey); ok(Array.isArray(b) && b.length > 0, "massiv qaytarilishi kerak"); b.forEach(function (x) { ok(typeof x === "bigint" && x < KEY.publicKey.n, "blok n dan kichik BigInt bo'lishi kerak"); }); eq(a.decryptText(b, KEY.privateKey), "Salom, dunyo!", "matn"); } },
  { name: "O'zbekcha va uzun matn (bir necha blok)", fn: function (a) { ok(KEY, "kalit yo'q"); var s = "O'zbekiston — g'alaba! Ўзбекистон. ".repeat(6); var b = a.encryptText(s, KEY.publicKey); ok(b.length > 1, "bir necha blok bo'lishi kerak"); eq(a.decryptText(b, KEY.privateKey), s, "matn"); } },
  { name: "Kichik kalit (64 bit) bilan ham ishlaydi", fn: function (a) { var k = roundKey(a, 64); var s = "Kripto"; eq(a.decryptText(a.encryptText(s, k.publicKey), k.privateKey), s, "64 bitli kalit"); } },
  { name: "generateKeys(1024) ≤ 5 s, har safar boshqa kalit", fn: function (a) { var t0 = performance.now(); var k1 = roundKey(a, 1024); ok(performance.now() - t0 < 5000, "juda sekin: " + Math.round(performance.now() - t0) + " ms"); var k2 = roundKey(a, 256), k3 = roundKey(a, 256); ok(k2.publicKey.n !== k3.publicKey.n, "kalitlar bir xil — tasodif yo'q"); ok(bitLen(k1.publicKey.n) >= 1020, "n uzunligi"); } },
];
`;

export const DH_EXPORTS = ["modPow", "dhPublic", "dhShared", "randomSecret"];
export const RSA_EXPORTS = ["egcd", "modInv", "isProbablePrime", "generateKeys", "encrypt", "decrypt", "encryptText", "decryptText"];

export const workerSource = (tests: string) => tests + HARNESS;
