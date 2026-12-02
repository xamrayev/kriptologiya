// Matn ↔ baytlar ↔ BigInt bloklar (RSA uchun).

export const utf8 = (s: string): number[] => Array.from(new TextEncoder().encode(s));
export const fromUtf8 = (b: number[]): string => new TextDecoder().decode(new Uint8Array(b));

export const bytesToBig = (b: number[]): bigint => b.reduce((acc, x) => (acc << 8n) | BigInt(x), 0n);

export function bigToBytes(x: bigint): number[] {
  const out: number[] = [];
  while (x > 0n) {
    out.unshift(Number(x & 0xffn));
    x >>= 8n;
  }
  return out;
}

/** n ga sig'adigan eng katta blok uzunligi k (256ᵏ ≤ n). */
export function blockSize(n: bigint): number {
  let k = 0;
  while (256n ** BigInt(k + 1) <= n) k++;
  return k;
}

/** Baytlarni k baytli bloklarga bo'lish (oxirgi blok qisqaroq bo'lishi mumkin). */
export function toBlocks(bytes: number[], k: number): bigint[] {
  const out: bigint[] = [];
  for (let i = 0; i < bytes.length; i += k) out.push(bytesToBig(bytes.slice(i, i + k)));
  return out;
}

export const hex = (b: number[]): string => b.map((x) => x.toString(16).padStart(2, "0")).join(" ");
