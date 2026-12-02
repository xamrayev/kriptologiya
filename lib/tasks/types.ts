import type { Rng } from "@/lib/crypto/rng";

export type DeviceId =
  | "power-table"
  | "mod-ring"
  | "dh-scene"
  | "dlog-scanner"
  | "prime-test"
  | "euclid-table"
  | "encoder"
  | "calc"
  | "factorizer"
  | "code-console";

export interface FieldDef {
  key: string;
  label: string;
  kind: "text" | "select" | "multi";
  options?: { value: string; label: string }[];
  placeholder?: string;
  wide?: boolean;
}

export interface Step {
  text: string;
  device?: DeviceId;
}

export interface Chip {
  label: string;
  value: string;
  tone?: "alice" | "bob" | "eve" | "plain";
}

/** Asboblarda bajarilgan ish (jadval to'ldirildi, vaqtlar o'lchandi, testlar o'tdi …). */
export type Work = Record<string, unknown>;
export type Answers = Record<string, string | string[]>;

export interface CheckResult {
  ok: boolean;
  /** Xato maydonlar kalitlari (qizil ramka) */
  bad: string[];
  message: string;
}

export interface TaskDef<P = any> {
  id: string; // "t4-01"
  n: number;
  title: string;
  goal: string;
  maxScore: number;
  devices: DeviceId[];
  steps: Step[];
  hint: string;
  params(rng: Rng): P;
  chips(p: P): Chip[];
  fields(p: P): FieldDef[];
  check(a: Answers, p: P, work: Work): CheckResult;
  /** Testlar uchun "oltin javob" */
  golden(p: P): { answers: Answers; work: Work };
}

export interface Topic {
  id: number;
  title: string;
  short: string;
  tasks: TaskDef[];
}
