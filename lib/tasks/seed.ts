import { Rng } from "@/lib/crypto/rng";
import type { TaskDef } from "./types";

/** Talabaga xos seed: talaba ID + topshiriq ID. */
export const taskSeed = (studentKey: string, taskId: string) => `${studentKey}:${taskId}`;

export function taskParams<P>(task: TaskDef<P>, studentKey: string): P {
  return task.params(new Rng(taskSeed(studentKey, task.id)));
}
