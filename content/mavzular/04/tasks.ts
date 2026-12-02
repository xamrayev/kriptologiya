// 4-mavzu: Diffie-Hellman va RSA — 10 ta amaliy topshiriq (docs/mavzular/04-diffie-hellman-rsa.md).
import { MODP14_G, MODP14_P, dhPublic, dhShared } from "@/lib/crypto/dh";
import { blockSize, bytesToBig, toBlocks, utf8 } from "@/lib/crypto/encode";
import { modPow, order, powTrace } from "@/lib/crypto/modmath";
import {
  fermatPseudoprimes,
  isPrimeSmall,
  isPrimitiveRoot,
  primeFactors,
  primesInRange,
  randomPrimitiveRoot,
} from "@/lib/crypto/primes";
import { keyFromPrimes, randomKey, rsaEncrypt } from "@/lib/crypto/rsa";
import type { Rng } from "@/lib/crypto/rng";
import { Checker, parseBig } from "@/lib/tasks/check";
import type { TaskDef, Work } from "@/lib/tasks/types";

const S = (x: bigint | number) => x.toString();
const B = (s: string) => BigInt(s);

/** Bir xil harf siljishi (faqat A–Z), raqam va bo'sh joy o'zgarmaydi. */
export function caesar(text: string, k: number): string {
  return text.replace(/[A-Z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + ((k % 26) + 26)) % 26) + 65));
}

const tableOk = (w: Work, key: string) => (w[key] as { ok?: boolean } | undefined)?.ok === true;
const codeOk = (w: Work) => {
  const c = w.code as { passed?: number; total?: number } | undefined;
  return !!c && !!c.total && c.passed === c.total;
};
const timesOk = (w: Work, bits: number[]) => {
  const t = (w.times ?? {}) as Record<string, number>;
  return bits.every((b) => typeof t[b] === "number");
};

/* ------------------------------------------------------------------ T4-01 */
interface P1 { p: string; g: string; k: string }
const t401: TaskDef<P1> = {
  id: "t4-01",
  n: 1,
  title: "Tez darajaga ko'tarish",
  goal: "gᵏ mod p ni kvadrat va ko'paytirish usulida, qo'lda hisoblash.",
  maxScore: 10,
  devices: ["power-table", "calc"],
  steps: [
    { text: "k ni ikkilik ko'rinishda yozing (javob maydoniga ham)." },
    { text: "Tez daraja jadvalida chapdan o'ngga yuring: registr = 1; har bitda r = r² mod p, bit 1 bo'lsa r = r·g mod p. Har qatorni o'zingiz to'ldiring.", device: "power-table" },
    { text: "Natijani va amallar sonini (kvadratlar + ko'paytirishlar) yozing; oddiy usuldagi k − 1 ko'paytirish bilan solishtiring." },
    { text: "2048 bitli daraja uchun tez usulda taxminan nechta amal bo'lishini baholang." },
  ],
  hint: "Bitlar soni L bo'lsa, L ta kvadrat va (birlar soni) ta ko'paytirish bajariladi. 2048 bitli tasodifiy darajada birlar taxminan yarmi.",
  params(r) {
    const p = r.pick(primesInRange(101, 997));
    return { p: S(p), g: S(r.int(2, p - 1)), k: S(r.int(40, 250)) };
  },
  chips: (p) => [
    { label: "p", value: p.p },
    { label: "g", value: p.g },
    { label: "k", value: p.k },
  ],
  fields: () => [
    { key: "bin", label: "k ikkilikda", kind: "text", placeholder: "101101…" },
    { key: "result", label: "gᵏ mod p", kind: "text" },
    { key: "ops", label: "amallar soni", kind: "text" },
    { key: "ops2048", label: "2048 bit uchun ≈ amallar", kind: "text" },
  ],
  check(a, p, w) {
    const c = new Checker(a);
    const t = powTrace(B(p.g), B(p.k), B(p.p));
    c.text("bin", B(p.k).toString(2), (s) => s.replace(/\s/g, "").replace(/^0+/, ""));
    c.big("result", t.result);
    c.big("ops", BigInt(t.ops));
    c.range("ops2048", 2048, 4096);
    c.require(tableOk(w, "power"), "Tez daraja jadvalidagi barcha qatorlarni to'g'ri to'ldiring.");
    return c.result();
  },
  golden(p) {
    const t = powTrace(B(p.g), B(p.k), B(p.p));
    return {
      answers: { bin: B(p.k).toString(2), result: S(t.result), ops: S(t.ops), ops2048: "3072" },
      work: { power: { ok: true } },
    };
  },
};

/* ------------------------------------------------------------------ T4-02 */
interface P2 { p: number; gs: number[] }
const t402: TaskDef<P2> = {
  id: "t4-02",
  n: 2,
  title: "Primitiv ildiz va element tartibi",
  goal: "DH uchun g ni to'g'ri tanlash va noto'g'ri g ning oqibatini ko'rish.",
  maxScore: 10,
  devices: ["mod-ring", "calc"],
  steps: [
    { text: "p − 1 ni tub ko'paytuvchilarga ajrating." },
    { text: "Har g uchun tartibni toping: gᵈ ≡ 1 (mod p) bo'ladigan eng kichik d. Modul doirasida natijani ko'z bilan tasdiqlang.", device: "mod-ring" },
    { text: "Primitivlik testi: p − 1 ning har bir tub bo'luvchisi q uchun g^((p−1)/q) mod p ≠ 1. Primitiv ildizlarni belgilang." },
    { text: "Savol: g = p − 1 tanlansa, umumiy kalit K nechta turli qiymat qabul qila oladi?" },
  ],
  hint: "Element tartibi doim p − 1 ning bo'luvchisi. Faqat shu bo'luvchilarni tekshirish kifoya: masalan, p = 23 da 2, 11, 22.",
  params(r) {
    const p = r.pick(primesInRange(23, 61));
    for (;;) {
      const set = new Set<number>();
      while (set.size < 3) set.add(r.int(2, p - 2));
      const three = [...set];
      const prim = three.filter((g) => isPrimitiveRoot(g, p)).length;
      if (prim >= 1 && prim <= 2) return { p, gs: r.shuffle([...three, p - 1]) };
    }
  },
  chips: (p) => [{ label: "p", value: S(p.p) }, ...p.gs.map((g, i) => ({ label: `g${i + 1}`, value: S(g) }))],
  fields: (p) => [
    { key: "factors", label: "p − 1 ning tub ko'paytuvchilari", kind: "text", placeholder: "2, 11", wide: true },
    ...p.gs.map((g, i) => ({ key: `ord${i}`, label: `ord(${g})`, kind: "text" as const })),
    { key: "prim", label: "Primitiv ildizlar", kind: "multi", options: p.gs.map((g) => ({ value: S(g), label: S(g) })), wide: true },
    { key: "kcount", label: "g = p − 1 da K qiymatlari soni", kind: "text" },
  ],
  check(a, p) {
    const c = new Checker(a);
    c.list("factors", primeFactors(p.p - 1).map(BigInt), false);
    p.gs.forEach((g, i) => c.big(`ord${i}`, BigInt(order(BigInt(g), BigInt(p.p)))));
    c.multi("prim", p.gs.filter((g) => isPrimitiveRoot(g, p.p)).map(S));
    c.big("kcount", 2n);
    return c.result();
  },
  golden(p) {
    const answers: Record<string, string | string[]> = {
      factors: primeFactors(p.p - 1).join(", "),
      prim: p.gs.filter((g) => isPrimitiveRoot(g, p.p)).map(S),
      kcount: "2",
    };
    p.gs.forEach((g, i) => (answers[`ord${i}`] = S(order(BigInt(g), BigInt(p.p)))));
    return { answers, work: {} };
  },
};

/* ------------------------------------------------------------------ T4-03 */
interface P3 { p: string; g: string; a: string; b: string }
const dhParams = (r: Rng, lo: number, hi: number) => {
  const p = r.pick(primesInRange(lo, hi));
  const g = randomPrimitiveRoot(r, p);
  const a = r.int(2, p - 2);
  let b = r.int(2, p - 2);
  while (b === a) b = r.int(2, p - 2);
  return { p: S(p), g: S(g), a: S(a), b: S(b) };
};
const EVA_OPTIONS = ["p", "g", "A", "B", "a", "b", "K"].map((x) => ({ value: x, label: x }));

const t403: TaskDef<P3> = {
  id: "t4-03",
  n: 3,
  title: "Diffie-Hellman qo'lda",
  goal: "Protokolni Alisa va Bob uchun to'liq bajarish.",
  maxScore: 10,
  devices: ["dh-scene", "power-table", "calc"],
  steps: [
    { text: "Alisa uchun A = gᵃ mod p, Bob uchun B = gᵇ mod p ni tez daraja jadvalida hisoblang.", device: "power-table" },
    { text: "A va B ni javob maydoniga yozing va sahnada \"Yuborish\" ni bosing: paketlar kanal orqali o'tadi, Eva ularni ko'radi.", device: "dh-scene" },
    { text: "K = Bᵃ mod p va K = Aᵇ mod p ni hisoblang: ikkalasi teng bo'lishi kerak.", device: "power-table" },
    { text: "Eva nimalarni biladi? Ro'yxatdan belgilang." },
  ],
  hint: "Misol: p = 23, g = 5, a = 6, b = 15 → A = 8, B = 19, K = 2. Eva faqat kanaldan o'tgan narsani ko'radi.",
  params: (r) => dhParams(r, 101, 997),
  chips: (p) => [
    { label: "p", value: p.p },
    { label: "g", value: p.g },
    { label: "a", value: p.a, tone: "alice" },
    { label: "b", value: p.b, tone: "bob" },
  ],
  fields: () => [
    { key: "A", label: "A = gᵃ mod p", kind: "text" },
    { key: "B", label: "B = gᵇ mod p", kind: "text" },
    { key: "K", label: "K", kind: "text" },
    { key: "eva", label: "Eva biladi", kind: "multi", options: EVA_OPTIONS, wide: true },
  ],
  check(a, p) {
    const c = new Checker(a);
    const [P, G, x, y] = [B(p.p), B(p.g), B(p.a), B(p.b)];
    c.big("A", modPow(G, x, P));
    c.big("B", modPow(G, y, P));
    c.big("K", modPow(G, x * y, P));
    c.multi("eva", ["p", "g", "A", "B"]);
    return c.result();
  },
  golden(p) {
    const [P, G, x, y] = [B(p.p), B(p.g), B(p.a), B(p.b)];
    return {
      answers: { A: S(modPow(G, x, P)), B: S(modPow(G, y, P)), K: S(modPow(G, x * y, P)), eva: ["p", "g", "A", "B"] },
      work: {},
    };
  },
};

/* ------------------------------------------------------------------ T4-04 */
interface P4 { a: string; b: string }
export const dhKeyPrefix = (p: P4) =>
  dhShared(MODP14_P, dhPublic(MODP14_P, MODP14_G, B(p.b)), B(p.a)).toString(16).slice(0, 16);

const t404: TaskDef<P4> = {
  id: "t4-04",
  n: 4,
  title: "Diffie-Hellman dasturda (JavaScript, BigInt)",
  goal: "modPow va DH funksiyalarini real o'lchamdagi (2048 bit) sonlar uchun yozish.",
  maxScore: 10,
  devices: ["code-console"],
  steps: [
    { text: "modPow(base, exp, mod) — tez darajaga ko'tarish, BigInt, ** operatorisiz.", device: "code-console" },
    { text: "dhPublic(p, g, secret) va dhShared(p, other, secret) funksiyalarini yozing.", device: "code-console" },
    { text: "randomSecret(p) — crypto.getRandomValues bilan [2, p−2] oraliqda.", device: "code-console" },
    { text: "\"Ishga tushirish\": testlar o'tgach kodingiz RFC 3526 (2048 bit) guruhida sizning a, b bilan protokolni bajaradi. Kalitning birinchi 16 hex belgisini yozing.", device: "code-console" },
  ],
  hint: "while (exp > 0n) { if (exp & 1n) r = r * b % mod; b = b * b % mod; exp >>= 1n; }. mod = 1n bo'lsa natija 0n.",
  params: (r) => ({ a: S(r.bigBits(256)), b: S(r.bigBits(256)) }),
  chips: (p) => [
    { label: "guruh", value: "RFC 3526 #14, g = 2" },
    { label: "a", value: p.a.slice(0, 12) + "…", tone: "alice" },
    { label: "b", value: p.b.slice(0, 12) + "…", tone: "bob" },
  ],
  fields: () => [{ key: "prefix", label: "K ning birinchi 16 hex belgisi", kind: "text", wide: true }],
  check(a, p, w) {
    const c = new Checker(a);
    c.text("prefix", dhKeyPrefix(p), (s) => s.trim().toLowerCase().replace(/^0x/, ""));
    c.require(codeOk(w), "Kod konsolidagi barcha testlar o'tishi kerak.");
    return c.result();
  },
  golden: (p) => ({ answers: { prefix: dhKeyPrefix(p) }, work: { code: { passed: 8, total: 8 } } }),
};

/* ------------------------------------------------------------------ T4-05 */
export const DLOG_BITS = [16, 20, 24, 28];
const t405: TaskDef<P3> = {
  id: "t4-05",
  n: 5,
  title: "Eva tinglaydi: diskret logarifm",
  goal: "Kichik p da DH buzilishini va p kattalashganda imkonsizligini o'lchash.",
  maxScore: 10,
  devices: ["dh-scene", "dlog-scanner", "calc"],
  steps: [
    { text: "Tinglovchi jurnalidan ushlangan p, g, A, B ni oling.", device: "dh-scene" },
    { text: "gˣ mod p = A bo'lguncha x ni tanlab a ni toping (skaner yoki o'z hisobingiz).", device: "dlog-scanner" },
    { text: "K = Bᵃ mod p ni hisoblang." },
    { text: "Skanerni 16, 20, 24, 28 bitli p uchun ishga tushiring, vaqtlar jadvalga yoziladi.", device: "dlog-scanner" },
    { text: "p ning har 1 bit o'sishi vaqtni necha marta oshiradi? 2048 bitli p uchun to'liq tanlash vaqtini yillarda baholang (10 ning darajasi)." },
  ],
  hint: "Koeffitsient = (t₂₈ / t₂₀)^(1/8). 2048 bit uchun: t₂₈ · c^(2048−28) soniya; yilda ≈ 3,16·10⁷ s. log₁₀ ni hisoblang.",
  params(r) {
    const d = dhParams(r, 1009, 9973);
    return d;
  },
  chips: (p) => {
    const [P, G] = [B(p.p), B(p.g)];
    return [
      { label: "p", value: p.p },
      { label: "g", value: p.g },
      { label: "A", value: S(modPow(G, B(p.a), P)), tone: "eve" },
      { label: "B", value: S(modPow(G, B(p.b), P)), tone: "eve" },
    ];
  },
  fields: () => [
    { key: "a", label: "a (Alisa siri)", kind: "text" },
    { key: "K", label: "K", kind: "text" },
    { key: "coef", label: "1 bitga koeffitsient", kind: "text", placeholder: "≈ 2" },
    { key: "exp", label: "2048 bit: 10 ning darajasi (yil)", kind: "text" },
  ],
  check(a, p, w) {
    const c = new Checker(a);
    const [P, G] = [B(p.p), B(p.g)];
    const A = modPow(G, B(p.a), P);
    const x = parseBig(a.a);
    if (x === null || x < 1n || modPow(G, x, P) !== A) c.fail("a");
    c.big("K", modPow(G, B(p.a) * B(p.b), P));
    c.range("coef", 1.6, 2.5);
    c.range("exp", 450, 700);
    c.require(timesOk(w, DLOG_BITS), "Skanerda 16, 20, 24, 28 bit uchun vaqtlarni o'lchang.");
    return c.result();
  },
  golden(p) {
    const [P, G] = [B(p.p), B(p.g)];
    return {
      answers: { a: p.a, K: S(modPow(G, B(p.a) * B(p.b), P)), coef: "2", exp: "600" },
      work: { times: { 16: 1, 20: 10, 24: 160, 28: 2500 } },
    };
  },
};

/* ------------------------------------------------------------------ T4-06 */
interface P6 { p: string; g: string; a: string; b: string; e1: string; e2: string; amount: number }
export const mitmValues = (p: P6) => {
  const [P, G] = [B(p.p), B(p.g)];
  const E1 = modPow(G, B(p.e1), P);
  const E2 = modPow(G, B(p.e2), P);
  const A = modPow(G, B(p.a), P);
  const Bv = modPow(G, B(p.b), P);
  const kae = modPow(E1, B(p.a), P);
  const keb = modPow(E2, B(p.b), P);
  const plain = `BOB HISOBIGA ${p.amount} SOM`;
  const forgedPlain = `EVA HISOBIGA ${p.amount} SOM`;
  return {
    A, B: Bv, E1, E2, kae, keb, plain, forgedPlain,
    cipherFromAlice: caesar(plain, Number(kae % 26n)),
    forged: caesar(forgedPlain, Number(keb % 26n)),
  };
};
const MITM_Q = [
  { value: "same", label: "Barmoq izlari bir xil chiqadi — hujum yo'q" },
  { value: "diff", label: "Barmoq izlari har xil — kanalda o'rtadagi odam bor" },
  { value: "none", label: "Barmoq izi hech narsani ko'rsatmaydi" },
];
const t406: TaskDef<P6> = {
  id: "t4-06",
  n: 6,
  title: "O'rtadagi odam (MITM) hujumi",
  goal: "Autentifikatsiyasiz DH ning zaifligini amalda ko'rsatish.",
  maxScore: 10,
  devices: ["dh-scene", "power-table", "calc"],
  steps: [
    { text: "MITM rejimini yoqing. Eva Bobga E₂ = g^e₂, Alisaga E₁ = g^e₁ yuboradi.", device: "dh-scene" },
    { text: "Hisoblang: K_AE = E₁ᵃ = A^e₁ (Alisa–Eva) va K_EB = E₂ᵇ = B^e₂ (Eva–Bob).", device: "power-table" },
    { text: "Alisa xabarni K_AE mod 26 siljishli Sezar bilan yubordi (jurnalda). Eva sifatida uni o'qing.", device: "dh-scene" },
    { text: "Xabardagi BOB ni EVA ga almashtiring va K_EB mod 26 bilan qayta shifrlab Bobga yuboring.", device: "dh-scene" },
    { text: "Alisa va Bob telefonda kalit \"barmoq izi\"ni (K mod 100) solishtirishadi. Nima bo'ladi?" },
  ],
  hint: "Alisa Evaning E₁ qiymatini Bobniki deb o'ylaydi: uning kaliti E₁ᵃ mod p. Sezar: harf kodi (0–25) ga siljishni qo'shib mod 26; deshifrlashda ayiring.",
  params(r) {
    for (;;) {
      const d = dhParams(r, 211, 997);
      const P = Number(d.p);
      const e1 = r.int(2, P - 2);
      const e2 = r.int(2, P - 2);
      const p6: P6 = { ...d, e1: S(e1), e2: S(e2), amount: r.int(1, 99) * 1000 + r.int(1, 9) * 100 };
      const v = mitmValues(p6);
      if (e1 !== e2 && v.kae % 26n !== 0n && v.keb % 26n !== 0n && v.kae !== v.keb) return p6;
    }
  },
  chips: (p) => [
    { label: "p", value: p.p },
    { label: "g", value: p.g },
    { label: "a", value: p.a, tone: "alice" },
    { label: "b", value: p.b, tone: "bob" },
    { label: "e₁", value: p.e1, tone: "eve" },
    { label: "e₂", value: p.e2, tone: "eve" },
  ],
  fields: () => [
    { key: "kae", label: "K_AE", kind: "text" },
    { key: "keb", label: "K_EB", kind: "text" },
    { key: "plain", label: "Alisaning ochiq xabari", kind: "text", wide: true },
    { key: "forged", label: "Bobga ketgan shifrmatn", kind: "text", wide: true },
    { key: "fp", label: "Barmoq izi", kind: "select", options: MITM_Q, wide: true },
  ],
  check(a, p) {
    const v = mitmValues(p);
    const c = new Checker(a);
    c.big("kae", v.kae);
    c.big("keb", v.keb);
    c.text("plain", v.plain);
    c.text("forged", v.forged);
    c.choice("fp", "diff");
    return c.result();
  },
  golden(p) {
    const v = mitmValues(p);
    return { answers: { kae: S(v.kae), keb: S(v.keb), plain: v.plain, forged: v.forged, fp: "diff" }, work: {} };
  },
};

/* ------------------------------------------------------------------ T4-07 */
interface P7 { cands: number[]; primes: number[]; psp: number[] }
const t407: TaskDef<P7> = {
  id: "t4-07",
  n: 7,
  title: "RSA kalit juftligini yasash",
  goal: "p, q dan yopiq kalit d gacha butun zanjirni bajarish.",
  maxScore: 10,
  devices: ["prime-test", "euclid-table", "calc"],
  steps: [
    { text: "Miller-Rabin bilan nomzodlarni tekshiring. Ferma testi (2ⁿ⁻¹ mod n = 1) ni ham ishlating: qaysi murakkab sonlar Fermani \"aldaydi\"?", device: "prime-test" },
    { text: "Tub sonlardan p ≠ q tanlang; n = p·q, φ(n) = (p−1)(q−1)." },
    { text: "{3, 5, 17, 257, 65537} dan EKUB(e, φ) = 1 bo'lgan eng kichik e ni tanlang." },
    { text: "Evklid jadvalini qatorma-qator to'ldirib d = e⁻¹ mod φ(n) ni toping; e·d mod φ = 1 ni tekshiring.", device: "euclid-table" },
  ],
  hint: "Jadvalda r = s·e + t·φ. r = 1 bo'lgan qatordagi s ni φ bo'yicha musbat qoldiqqa keltiring — bu d.",
  params(r) {
    const primes = r.shuffle(primesInRange(1000, 9999)).slice(0, 3);
    const psp = r.shuffle(fermatPseudoprimes(1000, 9999)).slice(0, 2);
    const comps = new Set<number>();
    while (comps.size < 3) {
      const x = r.int(500, 4999) * 2 + 1;
      if (!isPrimeSmall(x) && !psp.includes(x) && modPow(2n, BigInt(x - 1), BigInt(x)) !== 1n) comps.add(x);
    }
    return { cands: r.shuffle([...primes, ...psp, ...comps]), primes, psp };
  },
  chips: (p) => p.cands.map((x, i) => ({ label: `n${i + 1}`, value: S(x) })),
  fields: (p) => [
    { key: "primes", label: "Tub sonlar", kind: "multi", options: p.cands.map((x) => ({ value: S(x), label: S(x) })), wide: true },
    { key: "fooled", label: "Fermani aldagan murakkab sonlar", kind: "multi", options: p.cands.map((x) => ({ value: S(x), label: S(x) })), wide: true },
    { key: "p", label: "p", kind: "text" },
    { key: "q", label: "q", kind: "text" },
    { key: "n", label: "n", kind: "text" },
    { key: "phi", label: "φ(n)", kind: "text" },
    { key: "e", label: "e", kind: "text" },
    { key: "d", label: "d", kind: "text" },
  ],
  check(a, p, w) {
    const c = new Checker(a);
    c.multi("primes", p.primes.map(S));
    c.multi("fooled", p.psp.map(S));
    const P = parseBig(a.p);
    const Q = parseBig(a.q);
    const isOk = (x: bigint | null) => x !== null && p.primes.map(BigInt).includes(x);
    if (!isOk(P)) c.fail("p");
    if (!isOk(Q) || Q === P) c.fail("q");
    if (isOk(P) && isOk(Q) && P !== Q) {
      const k = keyFromPrimes(P!, Q!)!;
      c.big("n", k.n);
      c.big("phi", k.phi);
      c.big("e", k.e);
      c.big("d", k.d);
      const eu = w.euclid as { ok?: boolean; e?: string; phi?: string } | undefined;
      c.require(!!eu?.ok && eu.e === S(k.e) && eu.phi === S(k.phi), "Evklid jadvalini shu e va φ(n) uchun oxirigacha to'ldiring.");
    } else {
      ["n", "phi", "e", "d"].forEach((k) => c.fail(k));
    }
    return c.result();
  },
  golden(p) {
    const k = keyFromPrimes(BigInt(p.primes[0]), BigInt(p.primes[1]))!;
    return {
      answers: { primes: p.primes.map(S), fooled: p.psp.map(S), p: S(k.p), q: S(k.q), n: S(k.n), phi: S(k.phi), e: S(k.e), d: S(k.d) },
      work: { euclid: { ok: true, e: S(k.e), phi: S(k.phi) } },
    };
  },
};

/* ------------------------------------------------------------------ T4-08 */
const WORDS8 = ["maxfiy", "algoritm", "signal", "tarmoq", "himoya", "protokol", "xavfsiz", "sertifikat", "kalitlar", "shifrlash"];
interface P8 { p: string; q: string; e: string; m: string; P2: string; Q2: string; word: string }
export const t408Values = (p: P8) => {
  const k1 = keyFromPrimes(B(p.p), B(p.q), B(p.e))!;
  const k2 = keyFromPrimes(B(p.P2), B(p.Q2), 65537n)!;
  const kb = blockSize(k2.n);
  const blocks = toBlocks(utf8(p.word), kb);
  return { k1, k2, c: rsaEncrypt(B(p.m), k1), kb, blocks, cblocks: blocks.map((m) => rsaEncrypt(m, k2)) };
};
const BLOCK_Q = [
  { value: "mod", label: "Deshifrlashda m emas, m mod n chiqadi — ma'lumot buziladi" },
  { value: "same", label: "Hech narsa bo'lmaydi, m to'g'ri tiklanadi" },
  { value: "error", label: "Shifrlash mumkin emas, kalit buziladi" },
];
const t408: TaskDef<P8> = {
  id: "t4-08",
  n: 8,
  title: "RSA bilan son va matnni shifrlash",
  goal: "c = mᵉ mod n, m = cᵈ mod n va matnni bloklarga bo'lib shifrlash.",
  maxScore: 10,
  devices: ["encoder", "calc", "power-table"],
  steps: [
    { text: "1-kalit bilan c = mᵉ mod n ni, keyin cᵈ mod n ni hisoblang: m qaytdimi?", device: "calc" },
    { text: "So'zni UTF-8 baytlarga aylantiring. 2-kalit (n ≈ 2³²) uchun blokka nechta bayt sig'adi (256ᵏ < n)?", device: "encoder" },
    { text: "Bloklarni m = b₀·256ᵏ⁻¹ + … ko'rinishida yig'ing (oxirgi blok qisqaroq bo'lishi mumkin) va har birini e = 65537 bilan shifrlang.", device: "calc" },
    { text: "Blok ≥ n bo'lsa deshifrlashda nima chiqishini sinab ko'ring." },
  ],
  hint: "Blok uzunligi: 256ᵏ < n bo'lgan eng katta k. Kalkulyatorda \"Aᴮ mod N\" tugmasidan foydalaning.",
  params(r) {
    const pr = primesInRange(61, 251);
    let k1;
    let p = 0, q = 0;
    do {
      p = r.pick(pr);
      q = r.pick(pr);
      k1 = p !== q ? keyFromPrimes(BigInt(p), BigInt(q)) : null;
    } while (!k1);
    const k2 = randomKey(r, 16, 65537n);
    return {
      p: S(p), q: S(q), e: S(k1.e),
      m: S(r.bigRange(2n, k1.n - 1n)),
      P2: S(k2.p), Q2: S(k2.q),
      word: r.pick(WORDS8),
    };
  },
  chips: (p) => {
    const v = t408Values(p);
    return [
      { label: "1-kalit n", value: S(v.k1.n) },
      { label: "e", value: S(v.k1.e) },
      { label: "d", value: S(v.k1.d), tone: "bob" },
      { label: "m", value: p.m },
      { label: "2-kalit n", value: S(v.k2.n) },
      { label: "e", value: "65537" },
      { label: "so'z", value: p.word },
    ];
  },
  fields: () => [
    { key: "c", label: "c = mᵉ mod n", kind: "text" },
    { key: "m2", label: "cᵈ mod n", kind: "text" },
    { key: "k", label: "blok uzunligi (bayt)", kind: "text" },
    { key: "blocks", label: "Shifrmatn bloklari (vergul bilan)", kind: "text", wide: true },
    { key: "q", label: "Blok ≥ n bo'lsa", kind: "select", options: BLOCK_Q, wide: true },
  ],
  check(a, p) {
    const v = t408Values(p);
    const c = new Checker(a);
    c.big("c", v.c);
    c.big("m2", B(p.m));
    c.big("k", BigInt(v.kb));
    c.list("blocks", v.cblocks);
    c.choice("q", "mod");
    return c.result();
  },
  golden(p) {
    const v = t408Values(p);
    return { answers: { c: S(v.c), m2: p.m, k: S(v.kb), blocks: v.cblocks.map(S).join(", "), q: "mod" }, work: {} };
  },
};

/* ------------------------------------------------------------------ T4-09 */
const t409: TaskDef<Record<string, never>> = {
  id: "t4-09",
  n: 9,
  title: "RSA dasturda (JavaScript, BigInt)",
  goal: "Kalit generatsiyasi, shifrlash va deshifrlashni to'liq yozish.",
  maxScore: 10,
  devices: ["code-console"],
  steps: [
    { text: "egcd(a, b) va modInv(e, phi) ni yozing.", device: "code-console" },
    { text: "isProbablePrime(n, k) — Miller-Rabin (tayyor modPow dan foydalaning).", device: "code-console" },
    { text: "generateKeys(bits) — tasodifiy p, q (crypto.getRandomValues), e = 65537, d.", device: "code-console" },
    { text: "encryptText(str, pub) va decryptText(blocks, priv) — T4-08 dagi bloklash bilan (UTF-8).", device: "code-console" },
    { text: "\"Ishga tushirish\" — barcha testlar o'tsa \"Tekshirish\" ni bosing." },
  ],
  hint: "generateKeys(bits): p va q har biri bits/2 bitli bo'lsin; yuqori bitni 1 qiling, toq qiling, isProbablePrime gacha +2. EKUB(e, φ) ≠ 1 bo'lsa qaytadan.",
  params: () => ({}),
  chips: () => [{ label: "testlar", value: "10 ta" }],
  fields: () => [],
  check(a, _p, w) {
    const c = new Checker(a);
    c.require(codeOk(w), "Kod konsolidagi barcha testlar o'tishi kerak.");
    return c.result();
  },
  golden: () => ({ answers: {}, work: { code: { passed: 10, total: 10 } } }),
};

/* ------------------------------------------------------------------ T4-10 */
export const FACTOR_BITS = [32, 40, 48, 52];
const WORDS10 = ["SIR", "KOD", "NON", "TUN", "GUL", "OLMA", "KUZ", "YOZ", "QOR", "OSH"];
interface P10 { p: string; q: string; word: string; P2: string; Q2: string; yes: boolean }
export const t410Values = (p: P10) => {
  const k = keyFromPrimes(B(p.p), B(p.q), 65537n)!;
  const k2 = keyFromPrimes(B(p.P2), B(p.Q2), 65537n)!;
  const m = bytesToBig(utf8(p.word));
  const answerText = p.yes ? "HA" : "YO'Q";
  return { k, k2, m, c: rsaEncrypt(m, k), c2: rsaEncrypt(bytesToBig(utf8(answerText)), k2), answerText };
};
const OAEP_Q = [
  { value: "random", label: "Har shifrlashga tasodifiy to'ldirish qo'shadi — bir xil xabar har safar boshqacha shifrlanadi" },
  { value: "longer", label: "Kalitni uzunroq qiladi" },
  { value: "hash", label: "Xabarni xeshlab yuboradi, shuning uchun uni deshifrlab bo'lmaydi" },
];
const t410: TaskDef<P10> = {
  id: "t4-10",
  n: 10,
  title: "RSA ni buzish",
  goal: "RSA xavfsizligi nimaga tayanishini hujumchi rolida ko'rish.",
  maxScore: 10,
  devices: ["factorizer", "euclid-table", "calc"],
  steps: [
    { text: "(a) Faktorizatorda n ni p × q ga ajrating.", device: "factorizer" },
    { text: "φ(n) va d ni tiklang (Evklid jadvali), c ni deshifrlang; sonni baytlarga, baytlarni matnga aylantiring.", device: "euclid-table" },
    { text: "Faktorizatorni 32, 40, 48, 52 bitli n larda ishga tushiring — vaqtlar jadvalga yoziladi.", device: "factorizer" },
    { text: "(b) 512 bitli kalit bilan \"HA\" yoki \"YO'Q\" shifrlangan. Ikkala javobni o'zingiz ochiq kalit bilan shifrlang (UTF-8 → son → mᵉ mod n) va c′ bilan solishtiring.", device: "calc" },
    { text: "Savol: OAEP to'ldirish bu hujumni qanday to'xtatadi?" },
  ],
  hint: "\"HA\" → baytlar 72 65 → m = 72·256 + 65 = 18497. \"YO'Q\" → 89 79 39 81. Kalkulyatorda \"Aᴮ mod N\".",
  params(r) {
    const bits = r.int(16, 20);
    let k;
    let word = "";
    do {
      k = randomKey(r, bits, 65537n);
      word = r.pick(WORDS10);
    } while (bytesToBig(utf8(word)) >= k.n);
    const k2 = randomKey(r, 256, 65537n);
    return { p: S(k.p), q: S(k.q), word, P2: S(k2.p), Q2: S(k2.q), yes: r.next() < 0.5 };
  },
  chips: (p) => {
    const v = t410Values(p);
    return [
      { label: "n", value: S(v.k.n) },
      { label: "e", value: "65537" },
      { label: "c", value: S(v.c), tone: "eve" },
      { label: "n′ (512 bit)", value: S(v.k2.n) },
      { label: "c′", value: S(v.c2), tone: "eve" },
    ];
  },
  fields: () => [
    { key: "p", label: "p", kind: "text" },
    { key: "q", label: "q", kind: "text" },
    { key: "d", label: "d", kind: "text" },
    { key: "plain", label: "Ochiq matn (so'z)", kind: "text" },
    {
      key: "ans", label: "c′ ichida", kind: "select", wide: true,
      options: [{ value: "HA", label: "HA" }, { value: "YO'Q", label: "YO'Q" }],
    },
    { key: "oaep", label: "OAEP", kind: "select", options: OAEP_Q, wide: true },
  ],
  check(a, p, w) {
    const v = t410Values(p);
    const c = new Checker(a);
    const P = parseBig(a.p);
    const Q = parseBig(a.q);
    const pair = [v.k.p, v.k.q];
    if (P === null || !pair.includes(P)) c.fail("p");
    if (Q === null || !pair.includes(Q) || Q === P) c.fail("q");
    c.big("d", v.k.d);
    c.text("plain", p.word);
    c.choice("ans", v.answerText);
    c.choice("oaep", "random");
    c.require(timesOk(w, FACTOR_BITS), "Faktorizatorda 32, 40, 48, 52 bit uchun vaqtlarni o'lchang.");
    return c.result();
  },
  golden(p) {
    const v = t410Values(p);
    return {
      answers: { p: S(v.k.p), q: S(v.k.q), d: S(v.k.d), plain: p.word, ans: v.answerText, oaep: "random" },
      work: { times: { 32: 1, 40: 5, 48: 80, 52: 300 } },
    };
  },
};

export const TOPIC4_TASKS: TaskDef[] = [t401, t402, t403, t404, t405, t406, t407, t408, t409, t410];
