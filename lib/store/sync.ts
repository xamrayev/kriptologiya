"use client";
// Natijalarni serverga yuborish: avval localStorage navbatiga, keyin POST. Internet uzilsa qayta yuboriladi.

export interface ProgressMsg {
  topic: number;
  taskId: string;
  status: "started" | "done";
  score: number;
  attempts: number;
  answer?: unknown;
  params?: unknown;
}

const QKEY = "kl:queue";
let flushing = false;
const listeners = new Set<(pending: number) => void>();

const read = (): ProgressMsg[] => {
  try {
    return JSON.parse(localStorage.getItem(QKEY) ?? "[]");
  } catch {
    return [];
  }
};
const write = (q: ProgressMsg[]) => {
  try {
    localStorage.setItem(QKEY, JSON.stringify(q));
  } catch {}
  listeners.forEach((l) => l(q.length));
};

export function onQueue(l: (pending: number) => void) {
  listeners.add(l);
  l(read().length);
  return () => void listeners.delete(l);
}

export function enqueue(m: ProgressMsg) {
  // bitta topshiriq uchun faqat oxirgi holat kerak
  write([...read().filter((x) => x.taskId !== m.taskId), m]);
  void flush();
}

export async function flush() {
  if (flushing) return;
  flushing = true;
  try {
    for (;;) {
      const q = read();
      if (!q.length) break;
      const res = await fetch("/api/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(q[0]) });
      if (res.status >= 500) break; // keyinroq qayta urinamiz
      // 2xx yoki 4xx (masalan, sessiya tugagan) — navbatdan olib tashlaymiz
      write(read().filter((x) => x !== q[0] && JSON.stringify(x) !== JSON.stringify(q[0])));
    }
  } catch {
    /* internet yo'q */
  } finally {
    flushing = false;
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => void flush());
  setInterval(() => void flush(), 20_000);
}
