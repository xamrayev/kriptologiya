import { z } from "zod";
import { ok, parseBody, requireStudent } from "@/lib/api";
import { all, run } from "@/lib/db/adapter";

const Body = z.object({
  topic: z.number().int().min(1).max(6),
  taskId: z.string().regex(/^t\d-\d{2}$/),
  status: z.enum(["started", "done"]),
  score: z.number().int().min(0).max(10),
  attempts: z.number().int().min(0).max(1000),
  answer: z.unknown().optional(),
  params: z.unknown().optional(),
});

/** Natija yozish: ball kamaymaydi, 'done' holati 'started' ga qaytmaydi. */
export async function POST(req: Request) {
  const s = await requireStudent();
  if (s instanceof Response) return s;
  const b = await parseBody(req, Body);
  if (b instanceof Response) return b;
  const answer = b.answer === undefined ? null : JSON.stringify(b.answer).slice(0, 20000);
  const params = b.params === undefined ? null : JSON.stringify(b.params).slice(0, 20000);
  await run(
    `INSERT INTO progress (student_id, topic, task_id, status, score, attempts, answer, params, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(student_id, task_id) DO UPDATE SET
       status = CASE WHEN progress.status = 'done' THEN 'done' ELSE excluded.status END,
       score = max(progress.score, excluded.score),
       attempts = max(progress.attempts, excluded.attempts),
       answer = COALESCE(excluded.answer, progress.answer),
       params = COALESCE(excluded.params, progress.params),
       updated_at = datetime('now')`,
    s.studentId, b.topic, b.taskId, b.status, b.score, b.attempts, answer, params,
  );
  await run("UPDATE students SET last_seen_at = datetime('now'), current_topic = ?, current_task = ? WHERE id = ?", b.topic, b.taskId, s.studentId);
  return ok({ ok: true });
}

export async function GET(req: Request) {
  const s = await requireStudent();
  if (s instanceof Response) return s;
  const topic = Number(new URL(req.url).searchParams.get("topic") ?? 4);
  const rows = await all(
    "SELECT task_id AS taskId, status, score, attempts, answer FROM progress WHERE student_id = ? AND topic = ?",
    s.studentId,
    topic,
  );
  return ok(rows);
}
