import { verify } from "@node-rs/argon2";
import { z } from "zod";
import { err, ok, parseBody } from "@/lib/api";
import { blockedFor, clearFails, clientIp, createSession, registerFail } from "@/lib/auth/session";
import { get } from "@/lib/db/adapter";

const Body = z.object({ login: z.string().trim().toLowerCase().min(1), password: z.string().min(1) });

export async function POST(req: Request) {
  const b = await parseBody(req, Body);
  if (b instanceof Response) return b;
  const keys = [`teacher:${b.login}`, `ip:${await clientIp()}`];
  const left = await blockedFor(keys);
  if (left > 0) return err(429, `Juda ko'p urinish. ${left} soniyadan so'ng qayta urinib ko'ring.`);
  const t = await get<{ id: number; password_hash: string }>("SELECT id, password_hash FROM teachers WHERE login = ?", b.login);
  if (!t || !(await verify(t.password_hash, b.password))) {
    await registerFail(keys);
    return err(401, "Login yoki parol noto'g'ri.");
  }
  await clearFails(keys);
  await createSession("teacher", t.id);
  return ok({ ok: true });
}
