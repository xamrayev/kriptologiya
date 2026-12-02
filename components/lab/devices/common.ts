"use client";
import { EMPTY_TASK, useLab } from "@/lib/store/lab";

export function useWork<T>(taskId: string, key: string, initial: T): [T, (v: T) => void] {
  const v = useLab((s) => (s.tasks[taskId] ?? EMPTY_TASK).work[key]) as T | undefined;
  const set = (x: T) => useLab.getState().setWork(taskId, key, x);
  return [v ?? initial, set];
}

export const toBig = (s: string): bigint | null => {
  const t = s.replace(/[\s_]/g, "");
  return /^-?\d+$/.test(t) ? BigInt(t) : null;
};

export const log = (text: string, tone?: "a" | "b" | "e" | "s" | "w") => useLab.getState().addLog(text, tone);
