import { z } from "zod";
import { ok, parseBody, requireTeacher } from "@/lib/api";
import { all, run, transaction } from "@/lib/db/adapter";
import { newInitialPassword } from "@/lib/db/queries";


/** Ochiq guruhlar ro'yxati (bosh sahifa). */
export async function GET() {
  const rows = await all(
    `SELECT r.id, r.name, t.full_name AS teacherName, r.student_count AS studentCount,
            (SELECT count(*) FROM students s WHERE s.room_id = r.id AND s.status = 'new') AS freeCount
     FROM rooms r JOIN teachers t ON t.id = r.teacher_id WHERE r.is_open = 1 ORDER BY r.created_at DESC`,
  );
  return ok(rows);
}

const Body = z.object({
  name: z.string().trim().min(2, "Guruh nomi kamida 2 belgi").max(40),
  studentCount: z.number().int().min(1).max(60),
});

export async function POST(req: Request) {
  const t = await requireTeacher();
  if (t instanceof Response) return t;
  const b = await parseBody(req, Body);
  if (b instanceof Response) return b;
  const id = await transaction(async () => {
    const r = await run("INSERT INTO rooms (teacher_id, name, student_count) VALUES (?, ?, ?)", t.teacherId, b.name, b.studentCount);
    const roomId = Number(r.lastInsertRowid);
    for (let i = 1; i <= b.studentCount; i++) {
      await run("INSERT INTO students (room_id, number, initial_password) VALUES (?, ?, ?)", roomId, i, newInitialPassword());
    }
    return roomId;
  });
  return ok({ id });
}
