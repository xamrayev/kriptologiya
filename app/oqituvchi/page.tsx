import Link from "next/link";
import { TopBar } from "@/components/layout/TopBar";
import { getSession } from "@/lib/auth/session";
import { all } from "@/lib/db/adapter";
import { TeacherAuth } from "./TeacherAuth";
import { NewRoom } from "./NewRoom";

export const dynamic = "force-dynamic";

export default async function TeacherPage() {
  const s = await getSession();
  if (s?.role !== "teacher") {
    return (
      <div className="page">
        <TopBar />
        <main className="wrap">
          <h1>O'qituvchi</h1>
          <TeacherAuth />
        </main>
      </div>
    );
  }
  const rooms = await all<{ id: number; name: string; student_count: number; is_open: number; active: number; done: number }>(
    `SELECT r.id, r.name, r.student_count, r.is_open,
            (SELECT count(*) FROM students s WHERE s.room_id = r.id AND s.status = 'active') AS active,
            (SELECT count(*) FROM progress p JOIN students s ON s.id = p.student_id WHERE s.room_id = r.id AND p.status = 'done') AS done
     FROM rooms r WHERE r.teacher_id = ? ORDER BY r.created_at DESC`,
    s.teacherId,
  );
  return (
    <div className="page">
      <TopBar who={s.fullName} right={<Link className="btn" href="/lab/4">👁 4-mavzuni ko'rish</Link>} />
      <main className="wrap">
        <h1>O'qituvchi paneli</h1>
        <div className="two">
          <div>
            <h2>Guruhlarim</h2>
            {rooms.length === 0 && <p className="muted">Hali guruh yo'q.</p>}
            <div className="cards">
              {rooms.map((r) => (
                <Link key={r.id} href={`/oqituvchi/${r.id}`} className="gcard">
                  <b>{r.name}</b> {!r.is_open && <span className="pill bad">yopiq</span>}
                  <small>
                    Faol: {r.active} / {r.student_count} · yechilgan topshiriqlar: {r.done}
                  </small>
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2>Yangi guruh (room)</h2>
            <NewRoom />
          </div>
        </div>
      </main>
    </div>
  );
}
