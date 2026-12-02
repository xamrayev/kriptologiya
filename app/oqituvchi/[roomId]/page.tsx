import { notFound, redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { getSession } from "@/lib/auth/session";
import { ownsRoom } from "@/lib/db/queries";
import { TOPIC4_TASKS } from "@/content/mavzular/04/tasks";
import { RoomAdmin } from "./RoomAdmin";

export const dynamic = "force-dynamic";

export default async function RoomAdminPage({ params }: { params: Promise<{ roomId: string }> }) {
  const s = await getSession();
  if (s?.role !== "teacher") redirect("/oqituvchi");
  const id = Number((await params).roomId);
  if (!(await ownsRoom(s.teacherId, id))) notFound();
  const tasks = TOPIC4_TASKS.map((t) => ({ id: t.id, n: t.n, title: t.title }));
  return (
    <div className="page">
      <TopBar who={s.fullName} />
      <main className="wrap">
        <RoomAdmin roomId={id} tasks={tasks} />
      </main>
    </div>
  );
}
