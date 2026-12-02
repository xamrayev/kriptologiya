import { z } from "zod";
import { err, ok, parseBody } from "@/lib/api";
import { blockedFor, clearFails, clientIp, createSession, registerFail } from "@/lib/auth/session";
import { get } from "@/lib/db/adapter";

const Body = z.object({ studentId: z.number().int().positive(), pin: z.string().regex(/^\d{4,6}$/, "PIN 4–6 ta raqam") });

export async function POST(req: Request) {
  const b = await parseBody(req, Body);
  if (b instanceof Response) return b;
  const keys = [`student:${b.studentId}`, `ip:${await clientIp()}`];
  const left = await blockedFor(keys);
  if (left > 0) return err(429, `Juda ko'p urinish. ${left} soniyadan so'ng qayta urinib ko'ring.`);
  const st = await get<{ pin: string | null; status: string; is_open: number }>(
    "SELECT s.pin, s.status, r.is_open FROM students s JOIN rooms r ON r.id = s.room_id WHERE s.id = ?",
    b.studentId,
  );
  if (!st) return err(404, "Akkaunt topilmadi.");
  if (!st.is_open) return err(403, "Guruh yopilgan.");
  if (st.status !== "active" || st.pin !== b.pin) {
    await registerFail(keys);
    return err(401, "PIN noto'g'ri.");
  }
  await clearFails(keys);
  await createSession("student", b.studentId);
  return ok({ ok: true });
}
