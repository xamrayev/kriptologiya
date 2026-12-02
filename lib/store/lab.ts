"use client";
import { create } from "zustand";
import type { Answers, DeviceId, Work } from "@/lib/tasks/types";

export interface TaskState {
  answers: Answers;
  work: Work;
  attempts: number; // "Tekshirish" bosilgan soni
  hint: boolean;
  done: boolean;
  score: number;
  bad: string[];
  feedback?: { kind: "ok" | "err" | "hint"; text: string };
}

export interface LogEntry {
  t: string;
  text: string;
  tone?: "a" | "b" | "e" | "s" | "w";
}

export const emptyTask = (): TaskState => ({ answers: {}, work: {}, attempts: 0, hint: false, done: false, score: 0, bad: [] });
/** Selektorlar uchun barqaror (o'zgarmas) bo'sh holat — har renderda yangi obyekt qaytmasligi kerak. */
export const EMPTY_TASK: TaskState = Object.freeze(emptyTask()) as TaskState;

interface LabStore {
  key: string; // localStorage kaliti
  tasks: Record<string, TaskState>;
  openTask: string | null;
  panelTask: string | null; // o'ng paneldagi topshiriq (akkordeon yopilsa ham saqlanadi)
  device: DeviceId | null;
  log: LogEntry[];
  init(key: string, tasks: Record<string, TaskState>, openTask: string): void;
  patch(taskId: string, p: Partial<TaskState>): void;
  setAnswer(taskId: string, key: string, v: string | string[]): void;
  setWork(taskId: string, key: string, v: unknown): void;
  open(taskId: string | null): void;
  setDevice(d: DeviceId | null): void;
  addLog(text: string, tone?: LogEntry["tone"]): void;
}

const save = (key: string, tasks: Record<string, TaskState>) => {
  try {
    localStorage.setItem(key, JSON.stringify(tasks));
  } catch {
    /* xotira to'la yoki taqiqlangan — e'tiborsiz */
  }
};

export const useLab = create<LabStore>((set, get) => ({
  key: "",
  tasks: {},
  openTask: null,
  panelTask: null,
  device: null,
  log: [],
  init: (key, tasks, openTask) => set({ key, tasks, openTask, panelTask: openTask }),
  patch(taskId, p) {
    const tasks = { ...get().tasks, [taskId]: { ...(get().tasks[taskId] ?? emptyTask()), ...p } };
    set({ tasks });
    save(get().key, tasks);
  },
  setAnswer(taskId, key, v) {
    const t = get().tasks[taskId] ?? emptyTask();
    get().patch(taskId, { answers: { ...t.answers, [key]: v }, bad: t.bad.filter((b) => b !== key) });
  },
  setWork(taskId, key, v) {
    const t = get().tasks[taskId] ?? emptyTask();
    get().patch(taskId, { work: { ...t.work, [key]: v } });
  },
  open: (taskId) => set(taskId ? { openTask: taskId, panelTask: taskId } : { openTask: null }),
  setDevice: (device) => set({ device }),
  addLog(text, tone) {
    const t = new Date().toTimeString().slice(0, 8);
    set({ log: [...get().log.slice(-150), { t, text, tone }] });
  },
}));

export function loadLocal(key: string): Record<string, TaskState> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}");
  } catch {
    return {};
  }
}

/** Ball: birinchi urinishda to'liq; har xato urinish −10% (min 50%); maslahat −20%. */
export function calcScore(max: number, wrongAttempts: number, hint: boolean) {
  const k = Math.max(0.5, 1 - 0.1 * wrongAttempts) * (hint ? 0.8 : 1);
  return Math.round(max * k);
}
