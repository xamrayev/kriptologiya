"use client";
// Web Worker ni satr kodidan yaratish (bundler sozlamalarisiz), vaqt chegarasi bilan.

export interface WorkerJob<T> {
  promise: Promise<T>;
  cancel(): void;
}

export function runWorker<T>(source: string, input: unknown, timeoutMs: number, onProgress?: (d: unknown) => void): WorkerJob<T> {
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const w = new Worker(url);
  let timer: ReturnType<typeof setTimeout>;
  let rejectFn: (e: Error) => void = () => {};
  const promise = new Promise<T>((resolve, reject) => {
    rejectFn = reject;
    timer = setTimeout(() => {
      w.terminate();
      reject(new Error(`Vaqt chegarasi (${timeoutMs / 1000} s) oshdi`));
    }, timeoutMs);
    w.onmessage = (e) => {
      if (e.data?.type === "progress") return onProgress?.(e.data.data);
      clearTimeout(timer);
      w.terminate();
      if (e.data?.type === "error") reject(new Error(e.data.message));
      else resolve(e.data?.data as T);
    };
    w.onerror = (e) => {
      clearTimeout(timer);
      w.terminate();
      reject(new Error(e.message || "Worker xatosi"));
    };
    w.postMessage(input);
  }).finally(() => URL.revokeObjectURL(url));
  return {
    promise,
    cancel() {
      clearTimeout(timer);
      w.terminate();
      rejectFn(new Error("To'xtatildi"));
    },
  };
}
