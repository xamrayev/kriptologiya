import { modPow } from "./modmath";
import { Rng } from "./rng";

/** Kichik sonlar uchun aniq tublik testi (sinov bo'lish). */
export function isPrimeSmall(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

export function primesInRange(lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let i = Math.max(2, lo); i <= hi; i++) if (isPrimeSmall(i)) out.push(i);
  return out;
}

/** Ferma testi asosida 2: 2^(n−1) mod n */
export const fermat2 = (n: bigint): bigint => modPow(2n, n - 1n, n);

export interface MrRound {
  base: bigint;
  chain: bigint[]; // a^d, a^(2d), …, a^(2^(s−1)·d)
  passed: boolean;
}

export interface MrTrace {
  n: bigint;
  s: number;
  d: bigint;
  rounds: MrRound[];
  probablyPrime: boolean;
}

/** Miller-Rabin izi bilan (laboratoriya asbobi uchun). */
export function millerRabinTrace(n: bigint, bases: bigint[]): MrTrace {
  let d = n - 1n;
  let s = 0;
  while (d % 2n === 0n) {
    d /= 2n;
    s++;
  }
  const rounds: MrRound[] = [];
  let probablyPrime = true;
  for (const a0 of bases) {
    const a = a0 % n;
    if (a < 2n) continue;
    const chain: bigint[] = [];
    let x = modPow(a, d, n);
    chain.push(x);
    let passed = x === 1n || x === n - 1n;
    for (let i = 1; i < s && !passed; i++) {
      x = (x * x) % n;
      chain.push(x);
      if (x === n - 1n) passed = true;
    }
    rounds.push({ base: a, chain, passed });
    if (!passed) {
      probablyPrime = false;
      break;
    }
  }
  return { n, s, d, rounds, probablyPrime };
}

const SMALL_PRIMES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

/** Miller-Rabin (3.3·10²⁴ gacha deterministik, undan kattasi uchun ehtimoliy). */
export function isProbablePrime(n: bigint, rng?: Rng, rounds = 20): boolean {
  if (n < 2n) return false;
  for (const p of SMALL_PRIMES) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let s = 0;
  while (d % 2n === 0n) {
    d /= 2n;
    s++;
  }
  const bases = [...SMALL_PRIMES];
  if (n.toString(2).length > 80) {
    const r = rng ?? new Rng(n.toString());
    for (let i = 0; i < rounds; i++) bases.push(r.bigRange(2n, n - 2n));
  }
  outer: for (const a of bases) {
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let i = 1; i < s; i++) {
      x = (x * x) % n;
      if (x === n - 1n) continue outer;
    }
    return false;
  }
  return true;
}

/** Aniq `bits` bitli tasodifiy tub son (seed asosida). */
export function randomPrime(rng: Rng, bits: number): bigint {
  for (;;) {
    const c = rng.bigBits(bits) | 1n;
    if (isProbablePrime(c, rng)) return c;
  }
}

/** p−1 ning tub ko'paytuvchilari (kichik p). */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  let x = n;
  for (let f = 2; f * f <= x; f++) {
    if (x % f === 0) {
      out.push(f);
      while (x % f === 0) x /= f;
    }
  }
  if (x > 1) out.push(x);
  return out;
}

/** g primitiv ildizmi (p tub, kichik). */
export function isPrimitiveRoot(g: number, p: number): boolean {
  if (g % p === 0) return false;
  return primeFactors(p - 1).every((q) => modPow(BigInt(g), BigInt((p - 1) / q), BigInt(p)) !== 1n);
}

export function randomPrimitiveRoot(rng: Rng, p: number): number {
  for (;;) {
    const g = rng.int(2, p - 2);
    if (isPrimitiveRoot(g, p)) return g;
  }
}

/** Ferma (asos 2) psevdotub murakkab sonlar oraliqda. */
export function fermatPseudoprimes(lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let n = lo | 1; n <= hi; n += 2) {
    if (!isPrimeSmall(n) && fermat2(BigInt(n)) === 1n) out.push(n);
  }
  return out;
}
