import { describe, expect, it } from "vitest";
import { egcd, euclidTable, modInv, modPow, order, powTrace } from "@/lib/crypto/modmath";
import { fermatPseudoprimes, isPrimeSmall, isPrimitiveRoot, isProbablePrime, millerRabinTrace } from "@/lib/crypto/primes";
import { keyFromPrimes, rsaDecrypt, rsaEncrypt } from "@/lib/crypto/rsa";
import { blockSize, bytesToBig, toBlocks, utf8 } from "@/lib/crypto/encode";
import { MODP14_P } from "@/lib/crypto/dh";

describe("modul arifmetikasi", () => {
  it("nazariyadagi misollar", () => {
    expect(modPow(5n, 6n, 23n)).toBe(8n);
    expect(modPow(5n, 15n, 23n)).toBe(19n);
    expect(modPow(19n, 6n, 23n)).toBe(2n);
    expect(modPow(8n, 15n, 23n)).toBe(2n);
    expect(modPow(5n, 13n, 23n)).toBe(21n);
    expect(modPow(7n, 0n, 1n)).toBe(0n);
  });
  it("tez daraja izi", () => {
    const t = powTrace(5n, 13n, 23n);
    expect(t.result).toBe(21n);
    expect(t.ops).toBe(4 + 3);
  });
  it("Evklid va teskari element", () => {
    expect(modInv(17n, 3120n)).toBe(2753n);
    const [g, x, y] = egcd(240n, 46n);
    expect(g).toBe(2n);
    expect(240n * x + 46n * y).toBe(2n);
    const rows = euclidTable(17n, 3120n);
    const one = rows.find((r) => r.r === 1n)!;
    expect(((one.s % 3120n) + 3120n) % 3120n).toBe(2753n);
    for (const r of rows) expect(r.s * 17n + r.t * 3120n).toBe(r.r);
  });
  it("tartib va primitiv ildiz", () => {
    expect(order(5n, 23n)).toBe(22);
    expect(order(2n, 23n)).toBe(11);
    expect(isPrimitiveRoot(5, 23)).toBe(true);
    expect(isPrimitiveRoot(2, 23)).toBe(false);
  });
});

describe("tub sonlar", () => {
  it("Miller-Rabin Karmayklni aniqlaydi", () => {
    for (const n of [561n, 1105n, 1729n, 2047n]) expect(isProbablePrime(n)).toBe(false);
    expect(millerRabinTrace(561n, [2n]).probablyPrime).toBe(false);
    expect(isProbablePrime(2n ** 127n - 1n)).toBe(true);
    expect(isProbablePrime(MODP14_P)).toBe(true);
  });
  it("psevdotublar", () => {
    const psp = fermatPseudoprimes(1000, 2000);
    expect(psp).toContain(1105);
    expect(psp.every((n) => !isPrimeSmall(n))).toBe(true);
  });
});

describe("RSA", () => {
  it("darslik misoli", () => {
    const k = keyFromPrimes(61n, 53n, 17n)!;
    expect(k.n).toBe(3233n);
    expect(k.d).toBe(2753n);
    expect(rsaEncrypt(65n, k)).toBe(2790n);
    expect(rsaDecrypt(2790n, k)).toBe(65n);
  });
  it("bloklash", () => {
    expect(blockSize(3233n)).toBe(1);
    expect(blockSize(2n ** 32n - 5n)).toBe(3);
    expect(toBlocks(utf8("HA"), 2)).toEqual([18497n]);
    expect(bytesToBig(utf8("HA"))).toBe(18497n);
  });
});
