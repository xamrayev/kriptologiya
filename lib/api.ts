import "server-only";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import type { z } from "zod";
import { getSession, type StudentSession, type TeacherSession } from "@/lib/auth/session";

export const err = (status: number, error: string) => NextResponse.json({ error }, { status });
export const ok = <T>(data: T) => NextResponse.json(data);

/** CSRF: JSON POST so'rovlarida Origin host bilan mos bo'lishi kerak. */
export async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === h.get("host");
  } catch {
    return false;
  }
}

export async function parseBody<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T> | Response> {
  if (!(await sameOrigin())) return err(403, "So'rov manbasi noto'g'ri.");
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return err(400, "So'rov JSON formatida emas.");
  }
  const r = schema.safeParse(body);
  if (!r.success) return err(400, "Ma'lumotlar noto'g'ri: " + r.error.issues.map((i) => i.message).join("; "));
  return r.data;
}

export async function requireTeacher(): Promise<TeacherSession | Response> {
  const s = await getSession();
  return s?.role === "teacher" ? s : err(401, "O'qituvchi sifatida kiring.");
}

export async function requireStudent(): Promise<StudentSession | Response> {
  const s = await getSession();
  return s?.role === "student" ? s : err(401, "Talaba sifatida kiring.");
}
