import type { Answers, CheckResult } from "./types";

const str = (v: string | string[] | undefined): string => (Array.isArray(v) ? v.join(",") : (v ?? "")).trim();

/** "12 345" → 12345n; xato bo'lsa null. */
export function parseBig(v: string | string[] | undefined): bigint | null {
  const s = str(v).replace(/[\s_]/g, "");
  if (!/^-?\d+$/.test(s)) return null;
  return BigInt(s);
}

export function parseNum(v: string | string[] | undefined): number | null {
  const s = str(v).replace(/\s/g, "").replace(",", ".");
  if (s === "" || isNaN(Number(s))) return null;
  return Number(s);
}

/** "3, 7 11" → [3n, 7n, 11n]; xato bo'lsa null. */
export function parseBigList(v: string | string[] | undefined): bigint[] | null {
  const parts = str(v)
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (!parts.length) return null;
  const out: bigint[] = [];
  for (const p of parts) {
    if (!/^-?\d+$/.test(p)) return null;
    out.push(BigInt(p));
  }
  return out;
}

export const asArray = (v: string | string[] | undefined): string[] =>
  Array.isArray(v) ? v : v ? [v] : [];

export const sameSet = <T>(a: T[], b: T[]): boolean => {
  const sa = new Set(a.map(String));
  const sb = new Set(b.map(String));
  return sa.size === sb.size && [...sa].every((x) => sb.has(x));
};

/** Maydonlarni ketma-ket tekshiruvchi yordamchi. */
export class Checker {
  bad: string[] = [];
  notes: string[] = [];
  constructor(private a: Answers) {}

  get(key: string) {
    return this.a[key];
  }

  /** Talaba javobi aniq son bo'lishi kerak. */
  big(key: string, expected: bigint): bigint | null {
    const v = parseBig(this.a[key]);
    if (v === null || v !== expected) this.bad.push(key);
    return v;
  }

  list(key: string, expected: bigint[], ordered = true) {
    const v = parseBigList(this.a[key]);
    const ok = v !== null && (ordered ? v.length === expected.length && v.every((x, i) => x === expected[i]) : sameSet(v, expected));
    if (!ok) this.bad.push(key);
  }

  range(key: string, lo: number, hi: number) {
    const v = parseNum(this.a[key]);
    if (v === null || v < lo || v > hi) this.bad.push(key);
  }

  text(key: string, expected: string, normalize = (s: string) => s.trim().toUpperCase().replace(/\s+/g, " ")) {
    if (normalize(str(this.a[key])) !== normalize(expected)) this.bad.push(key);
  }

  choice(key: string, expected: string) {
    if (str(this.a[key]) !== expected) this.bad.push(key);
  }

  multi(key: string, expected: string[]) {
    if (!sameSet(asArray(this.a[key]), expected)) this.bad.push(key);
  }

  fail(key: string, note?: string) {
    this.bad.push(key);
    if (note) this.notes.push(note);
  }

  require(cond: boolean, note: string) {
    if (!cond) this.notes.push(note);
  }

  result(): CheckResult {
    const ok = this.bad.length === 0 && this.notes.length === 0;
    const parts: string[] = [];
    if (this.bad.length) parts.push(`Xato yoki to'ldirilmagan maydonlar: ${this.bad.length} ta.`);
    parts.push(...this.notes);
    return { ok, bad: this.bad, message: ok ? "To'g'ri!" : parts.join(" ") };
  }
}
