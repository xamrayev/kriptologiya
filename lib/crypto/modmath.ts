// Modul arifmetikasi (BigInt). Barcha hisoblash brauzerda bajariladi.

export const mod = (a: bigint, n: bigint): bigint => ((a % n) + n) % n;

/** Tez darajaga ko'tarish (kvadrat va ko'paytirish). */
export function modPow(base: bigint, exp: bigint, m: bigint): bigint {
  if (m === 1n) return 0n;
  let r = 1n;
  let b = mod(base, m);
  let e = exp;
  while (e > 0n) {
    if (e & 1n) r = (r * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return r;
}

export interface PowRow {
  bit: 0 | 1;
  square: bigint; // r² mod p
  mul: bigint | null; // bit = 1 bo'lsa r·g mod p
}

/**
 * Chapdan o'ngga tez daraja izi: registr = 1, har bitda kvadrat, bit 1 bo'lsa ko'paytirish.
 * Amallar soni = bitlar soni + birlar soni.
 */
export function powTrace(g: bigint, k: bigint, p: bigint): { rows: PowRow[]; result: bigint; ops: number } {
  const bits = k.toString(2).split("").map((c) => (c === "1" ? 1 : 0)) as (0 | 1)[];
  let r = 1n;
  const rows: PowRow[] = [];
  let ops = 0;
  for (const bit of bits) {
    r = (r * r) % p;
    ops++;
    const square = r;
    let mul: bigint | null = null;
    if (bit) {
      r = (r * g) % p;
      ops++;
      mul = r;
    }
    rows.push({ bit, square, mul });
  }
  return { rows, result: r, ops };
}

export function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Kengaytirilgan Evklid: [g, x, y], a·x + b·y = g. */
export function egcd(a: bigint, b: bigint): [bigint, bigint, bigint] {
  let [r0, r1] = [a, b];
  let [s0, s1] = [1n, 0n];
  let [t0, t1] = [0n, 1n];
  while (r1 !== 0n) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  return [r0, s0, t0];
}

export function modInv(a: bigint, m: bigint): bigint | null {
  const [g, x] = egcd(mod(a, m), m);
  if (g !== 1n) return null;
  return mod(x, m);
}

export interface EuclidRow {
  q: bigint | null; // 0- va 1-qatorlarda bo'linma yo'q
  r: bigint;
  s: bigint;
  t: bigint;
}

/**
 * Evklid jadvali (KriptoLab kelishuvi): r = s·e + t·φ.
 * 0-qator: r = φ, s = 0, t = 1; 1-qator: r = e, s = 1, t = 0;
 * keyingi qatorlar: q = ⌊r₍ᵢ₋₂₎ / r₍ᵢ₋₁₎⌋, r, s, t = oldingi − q·joriy. r = 0 bo'lganda to'xtaydi.
 * r = 1 bo'lgan qatordagi s dan d = s mod φ.
 */
export function euclidTable(e: bigint, phi: bigint): EuclidRow[] {
  const rows: EuclidRow[] = [
    { q: null, r: phi, s: 0n, t: 1n },
    { q: null, r: e, s: 1n, t: 0n },
  ];
  while (rows[rows.length - 1].r !== 0n) {
    const a = rows[rows.length - 2];
    const b = rows[rows.length - 1];
    const q = a.r / b.r;
    rows.push({ q, r: a.r - q * b.r, s: a.s - q * b.s, t: a.t - q * b.t });
  }
  return rows;
}

/** Element tartibi: gᵈ ≡ 1 (mod p) bo'ladigan eng kichik d ≥ 1 (p tub, kichik). */
export function order(g: bigint, p: bigint): number {
  let x = mod(g, p);
  if (x === 0n) return 0;
  let d = 1;
  while (x !== 1n) {
    x = (x * g) % p;
    d++;
    if (d > Number(p)) return 0;
  }
  return d;
}

export const bitLength = (n: bigint): number => (n === 0n ? 0 : n.toString(2).length);
