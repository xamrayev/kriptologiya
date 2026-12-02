import { err, ok, requireTeacher } from "@/lib/api";
import { ownsRoom, roomReport } from "@/lib/db/queries";

/** O'qituvchi hisoboti: PIN lar OCHIQ (talab bo'yicha) + progress. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const t = await requireTeacher();
  if (t instanceof Response) return t;
  const id = Number((await params).id);
  if (!(await ownsRoom(t.teacherId, id))) return err(404, "Guruh topilmadi.");
  return ok(await roomReport(id));
}
