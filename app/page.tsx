import Link from "next/link";
import { TopBar } from "@/components/layout/TopBar";
import { getSession } from "@/lib/auth/session";
import { all } from "@/lib/db/adapter";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getSession();
  const rooms = await all<{ id: number; name: string; teacherName: string; studentCount: number; freeCount: number }>(
    `SELECT r.id, r.name, t.full_name AS teacherName, r.student_count AS studentCount,
            (SELECT count(*) FROM students s WHERE s.room_id = r.id AND s.status = 'new') AS freeCount
     FROM rooms r JOIN teachers t ON t.id = r.teacher_id WHERE r.is_open = 1 ORDER BY r.created_at DESC`,
  );
  const who = session?.role === "teacher" ? session.fullName : session?.role === "student" ? `Talaba ${String(session.number).padStart(2, "0")} · ${session.displayName}` : null;
  return (
    <div className="page">
      <TopBar
        who={who}
        right={
          session?.role === "teacher" ? (
            <Link className="btn" href="/oqituvchi">O'qituvchi paneli</Link>
          ) : session?.role === "student" ? (
            <Link className="btn primary" href="/lab/4">▶ Laboratoriyaga davom etish</Link>
          ) : (
            <Link className="btn" href="/oqituvchi">👩‍🏫 O'qituvchi</Link>
          )
        }
      />
      <main className="wrap">
        <h1>Kriptografiya usullari · virtual laboratoriya</h1>
        <p className="muted">Guruhingizni tanlang, akkauntingiz bilan kiring va amaliy topshiriqlarni bajaring.</p>
        <h2>Guruhlar</h2>
        {rooms.length === 0 ? (
          <div className="msg warn">Hozircha ochiq guruh yo'q. O'qituvchi guruh yaratishi kerak.</div>
        ) : (
          <div className="cards">
            {rooms.map((r) => (
              <Link key={r.id} href={`/guruh/${r.id}`} className="gcard">
                <b>{r.name}</b>
                <small>{r.teacherName}</small>
                <small>
                  {r.studentCount} ta akkaunt · bo'sh: {r.freeCount}
                </small>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
