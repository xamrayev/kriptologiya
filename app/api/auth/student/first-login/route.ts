import { z } from "zod";
import { err, ok, parseBody } from "@/lib/api";
import { blockedFor, clearFails, clientIp, createSession, registerFail } from "@/lib/auth/session";
import { get, run } from "@/lib/db/adapter";

const Body = z.object({
  studentId: z.number().int().positive(),
  initialPassword: z.string().trim().regex(/^\d{6}$/, "Dastlabki parol 6 ta raqam"),
  pin: z.string().regex(/^\d{4,6}$/, "PIN 4–6 ta raqam"),
  displayName: z.string().trim().min(3, "Ism-familiya kamida 3 belgi").max(80),
});

export async function POST(req: Request) {
  const b = await parseBody(req, Body);
  if (b instanceof Response) return b;
  const keys = [`student:${b.studentId}`, `ip:${await clientIp()}`];
  const left = await blockedFor(keys);
  if (left > 0) return err(429, `Juda ko'p urinish. ${left} soniyadan so'ng qayta urinib ko'ring.`);
  const st = await get<{ status: string; is_open: number }>(
    "SELECT s.status, r.is_open FROM students s JOIN rooms r ON r.id = s.room_id WHERE s.id = ?",
    b.studentId,
  );
  if (!st) return err(404, "Akkaunt topilmadi.");
  if (!st.is_open) return err(403, "Guruh yopilgan.");
  if (st.status !== "new") return err(409, "Bu akkaunt band. PIN bilan kiring.");
  const r = await run(
    `UPDATE students SET pin = ?, display_name = ?, initial_password = NULL, status = 'active', activated_at = datetime('now')
     WHERE id = ? AND status = 'new' AND initial_password = ?`,
    b.pin,
    b.displayName,
    b.studentId,
    b.initialPassword,
  );
  if (r.changes !== 1) {
    await registerFail(keys);
    return err(401, "Dastlabki parol noto'g'ri. O'qituvchingizdan so'rang.");
  }
  await clearFails(keys);
  await createSession("student", b.studentId);
  return ok({ ok: true });
}
