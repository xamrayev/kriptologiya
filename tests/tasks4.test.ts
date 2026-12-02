import { describe, expect, it } from "vitest";
import { TOPIC4_TASKS, caesar } from "@/content/mavzular/04/tasks";
import { taskParams } from "@/lib/tasks/seed";

const SEEDS = Array.from({ length: 25 }, (_, i) => `student-${i + 1}`);

describe("4-mavzu topshiriqlari: oltin javoblar", () => {
  for (const task of TOPIC4_TASKS) {
    it(`${task.id}: oltin javob to'g'ri, bo'sh javob xato`, () => {
      for (const seed of SEEDS) {
        const p = taskParams(task, seed);
        // parametrlar JSON ga mos (bazaga yoziladi)
        expect(() => JSON.stringify(p)).not.toThrow();
        const g = task.golden(p);
        const r = task.check(g.answers, p, g.work);
        expect(r, `${task.id} seed=${seed}: ${r.message} ${r.bad}`).toMatchObject({ ok: true });
        expect(task.check({}, p, {}).ok).toBe(false);
        // ish (work) bo'lmasa ham o'tmasligi kerak, agar asbob talab qilinsa
        if (Object.keys(g.work).length) expect(task.check(g.answers, p, {}).ok).toBe(false);
      }
    });
  }

  it("parametrlar deterministik va talabalar orasida farq qiladi", () => {
    const t = TOPIC4_TASKS[2];
    expect(taskParams(t, "s1")).toEqual(taskParams(t, "s1"));
    const set = new Set(SEEDS.map((s) => JSON.stringify(taskParams(t, s))));
    expect(set.size).toBeGreaterThan(20);
  });

  it("Sezar yordamchisi", () => {
    expect(caesar("BOB 500", 3)).toBe("ERE 500");
    expect(caesar(caesar("SALOM", 7), -7)).toBe("SALOM");
  });
});
