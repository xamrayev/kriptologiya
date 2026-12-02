import "server-only";
import crypto from "node:crypto";
import { all, get } from "./adapter";

export const newInitialPassword = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");

export interface PublicAccount {
  id: number;
  number: number;
  status: "new" | "active";
  initialPassword: string | null;
  displayName: string | null;
}

export async function roomPublic(roomId: number) {
  const room = await get<{ id: number; name: string; teacherName: string; is_open: number }>(
    "SELECT r.id, r.name, r.is_open, t.full_name AS teacherName FROM rooms r JOIN teachers t ON t.id = r.teacher_id WHERE r.id = ?",
    roomId,
  );
  if (!room) return null;
  const accounts = await all<PublicAccount>(
    `SELECT id, number, status, display_name AS displayName,
            CASE WHEN status = 'new' THEN initial_password ELSE NULL END AS initialPassword
     FROM students WHERE room_id = ? ORDER BY number`,
    roomId,
  );
  return { room: { id: room.id, name: room.name, teacherName: room.teacherName, isOpen: !!room.is_open }, accounts };
}

export async function ownsRoom(teacherId: number, roomId: number) {
  return !!(await get("SELECT id FROM rooms WHERE id = ? AND teacher_id = ?", roomId, teacherId));
}

export async function roomReport(roomId: number) {
  const room = await get<{ id: number; name: string; student_count: number; open_topics: string; is_open: number; created_at: string }>(
    "SELECT id, name, student_count, open_topics, is_open, created_at FROM rooms WHERE id = ?",
    roomId,
  );
  const students = await all<{
    id: number; number: number; display_name: string | null; status: string; initial_password: string | null;
    pin: string | null; activated_at: string | null; last_seen_at: string | null;
  }>(
    `SELECT id, number, display_name, status, initial_password, pin, activated_at, last_seen_at
     FROM students WHERE room_id = ? ORDER BY number`,
    roomId,
  );
  const progress = await all<{ student_id: number; task_id: string; status: string; score: number; attempts: number; updated_at: string }>(
    `SELECT p.student_id, p.task_id, p.status, p.score, p.attempts, p.updated_at
     FROM progress p JOIN students s ON s.id = p.student_id WHERE s.room_id = ?`,
    roomId,
  );
  return { room, students, progress };
}
