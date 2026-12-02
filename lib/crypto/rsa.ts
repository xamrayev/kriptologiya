import { gcd, modInv, modPow } from "./modmath";
import { randomPrime } from "./primes";
import { Rng } from "./rng";

export const E_CANDIDATES = [3n, 5n, 17n, 257n, 65537n] as const;

export interface RsaKey {
  p: bigint;
  q: bigint;
  n: bigint;
  phi: bigint;
  e: bigint;
  d: bigint;
}

export const smallestE = (phi: bigint): bigint | null => E_CANDIDATES.find((e) => gcd(e, phi) === 1n) ?? null;

export function keyFromPrimes(p: bigint, q: bigint, e?: bigint): RsaKey | null {
  const n = p * q;
  const phi = (p - 1n) * (q - 1n);
  const ee = e ?? smallestE(phi);
  if (!ee || gcd(ee, phi) !== 1n) return null;
  const d = modInv(ee, phi);
  if (d === null) return null;
  return { p, q, n, phi, e: ee, d };
}

/** Seed asosida RSA kalit: har bir tub son `bits` bitli, e berilsa shu bilan. */
export function randomKey(rng: Rng, bits: number, e?: bigint): RsaKey {
  for (;;) {
    const p = randomPrime(rng, bits);
    const q = randomPrime(rng, bits);
    if (p === q) continue;
    const k = keyFromPrimes(p, q, e);
    if (k) return k;
  }
}

export const rsaEncrypt = (m: bigint, k: { e: bigint; n: bigint }) => modPow(m, k.e, k.n);
export const rsaDecrypt = (c: bigint, k: { d: bigint; n: bigint }) => modPow(c, k.d, k.n);
