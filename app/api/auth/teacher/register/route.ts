import { hash } from "@node-rs/argon2";
import { z } from "zod";
import { err, ok, parseBody } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { get, run } from "@/lib/db/adapter";

const Body = z.object({
  fullName: z.string().trim().min(3, "F.I.Sh. kamida 3 belgi").max(100),
  login: z.string().trim().toLowerCase().regex(/^[a-z0-9_.-]{3,32}$/, "Login: 3–32 ta lotin harfi, raqam, _ . -"),
  password: z.string().min(8, "Parol kamida 8 belgi").max(200),
});

export async function POST(req: Request) {
  const b = await parseBody(req, Body);
  if (b instanceof Response) return b;
  if (await get("SELECT id FROM teachers WHERE login = ?", b.login)) return err(409, "Bu login band.");
  const passwordHash = await hash(b.password); // Argon2id (standart)
  const r = await run("INSERT INTO teachers (full_name, login, password_hash) VALUES (?, ?, ?)", b.fullName, b.login, passwordHash);
  await createSession("teacher", Number(r.lastInsertRowid));
  return ok({ ok: true });
}
