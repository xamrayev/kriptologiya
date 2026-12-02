import { err, ok, requireTeacher, sameOrigin } from "@/lib/api";
import { deleteStudentSessions } from "@/lib/auth/session";
import { get, run } from "@/lib/db/adapter";
import { newInitialPassword } from "@/lib/db/queries";

/** PIN ni tiklash: akkaunt dastlabki holatga qaytadi (progress saqlanadi). */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await sameOrigin())) return err(403, "So'rov manbasi noto'g'ri.");
  const t = await requireTeacher();
  if (t instanceof Response) return t;
  const id = Number((await params).id);
  const own = await get("SELECT s.id FROM students s JOIN rooms r ON r.id = s.room_id WHERE s.id = ? AND r.teacher_id = ?", id, t.teacherId);
  if (!own) return err(404, "Talaba topilmadi.");
  const pw = newInitialPassword();
  await run("UPDATE students SET pin = NULL, initial_password = ?, status = 'new' WHERE id = ?", pw, id);
  await deleteStudentSessions(id);
  return ok({ initialPassword: pw });
}
