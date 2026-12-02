import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { all, get, run } from "@/lib/db/adapter";

const COOKIE = "kl_session";
const TEACHER_TTL_H = 24 * 7;
const STUDENT_TTL_H = 12;

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
const isoIn = (hours: number) => new Date(Date.now() + hours * 3600_000).toISOString();

export interface TeacherSession {
  role: "teacher";
  teacherId: number;
  fullName: string;
}
export interface StudentSession {
  role: "student";
  studentId: number;
  roomId: number;
  number: number;
  displayName: string;
  roomName: string;
  openTopics: number[];
}
export type Session = TeacherSession | StudentSession;

export async function createSession(role: "teacher" | "student", id: number) {
  const token = crypto.randomBytes(32).toString("base64url");
  const ttl = role === "teacher" ? TEACHER_TTL_H : STUDENT_TTL_H;
  await run(
    "INSERT INTO sessions (token_hash, role, teacher_id, student_id, expires_at) VALUES (?, ?, ?, ?, ?)",
    sha256(token),
    role,
    role === "teacher" ? id : null,
    role === "student" ? id : null,
    isoIn(ttl),
  );
  const jar = await cookies();
  const h = await headers();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: h.get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: ttl * 3600,
  });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const s = await get<{ role: string; teacher_id: number | null; student_id: number | null; expires_at: string }>(
    "SELECT role, teacher_id, student_id, expires_at FROM sessions WHERE token_hash = ?",
    sha256(token),
  );
  if (!s || s.expires_at < new Date().toISOString()) return null;
  if (s.role === "teacher" && s.teacher_id) {
    const t = await get<{ full_name: string }>("SELECT full_name FROM teachers WHERE id = ?", s.teacher_id);
    return t ? { role: "teacher", teacherId: s.teacher_id, fullName: t.full_name } : null;
  }
  if (s.role === "student" && s.student_id) {
    const st = await get<{ id: number; room_id: number; number: number; display_name: string; name: string; open_topics: string; status: string }>(
      `SELECT s.id, s.room_id, s.number, s.display_name, s.status, r.name, r.open_topics
       FROM students s JOIN rooms r ON r.id = s.room_id WHERE s.id = ?`,
      s.student_id,
    );
    if (!st || st.status !== "active") return null;
    return {
      role: "student",
      studentId: st.id,
      roomId: st.room_id,
      number: st.number,
      displayName: st.display_name,
      roomName: st.name,
      openTopics: safeJson<number[]>(st.open_topics, [4]),
    };
  }
  return null;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", sha256(token));
  jar.delete(COOKIE);
}

export async function deleteStudentSessions(studentId: number) {
  await run("DELETE FROM sessions WHERE student_id = ?", studentId);
}

/* ---------------- urinishlarni cheklash: 5 xato → 60 s blok ----------------
 * Akkaunt kaliti uchun 5 ta xato. Sinfda hamma bitta IP (NAT) dan chiqishi mumkin,
 * shuning uchun IP kaliti uchun chegara ancha yuqori. */
const maxFails = (key: string) => (key.startsWith("ip:") ? 50 : 5);
const BLOCK_S = 60;

export async function blockedFor(keys: string[]): Promise<number> {
  const now = Date.now();
  let left = 0;
  for (const row of await all<{ blocked_until: string | null }>(
    `SELECT blocked_until FROM login_attempts WHERE key IN (${keys.map(() => "?").join(",")})`,
    ...keys,
  )) {
    if (row.blocked_until) left = Math.max(left, Math.ceil((Date.parse(row.blocked_until) - now) / 1000));
  }
  return Math.max(0, left);
}

export async function registerFail(keys: string[]) {
  for (const key of keys) {
    const r = await get<{ fails: number }>("SELECT fails FROM login_attempts WHERE key = ?", key);
    const fails = (r?.fails ?? 0) + 1;
    const blocked = fails >= maxFails(key) ? new Date(Date.now() + BLOCK_S * 1000).toISOString() : null;
    await run(
      `INSERT INTO login_attempts (key, fails, blocked_until) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET fails = excluded.fails, blocked_until = excluded.blocked_until`,
      key,
      fails >= maxFails(key) ? 0 : fails,
      blocked,
    );
  }
}

export async function clearFails(keys: string[]) {
  for (const key of keys) await run("DELETE FROM login_attempts WHERE key = ?", key);
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}

export function safeJson<T>(s: string | null | undefined, fallback: T): T {
  try {
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
}
