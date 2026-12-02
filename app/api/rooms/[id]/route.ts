import { z } from "zod";
import { err, ok, parseBody, requireTeacher } from "@/lib/api";
import { run } from "@/lib/db/adapter";
import { ownsRoom, roomPublic } from "@/lib/db/queries";

type Ctx = { params: Promise<{ id: string }> };

/** Guruh akkauntlari: dastlabki parol faqat status = 'new' bo'lsa ko'rinadi. */
export async function GET(_req: Request, { params }: Ctx) {
  const r = await roomPublic(Number((await params).id));
  return r ? ok(r) : err(404, "Guruh topilmadi.");
}

const Patch = z.object({
  isOpen: z.boolean().optional(),
  openTopics: z.array(z.number().int().min(1).max(6)).optional(),
});

export async function PATCH(req: Request, { params }: Ctx) {
  const t = await requireTeacher();
  if (t instanceof Response) return t;
  const id = Number((await params).id);
  if (!(await ownsRoom(t.teacherId, id))) return err(404, "Guruh topilmadi.");
  const b = await parseBody(req, Patch);
  if (b instanceof Response) return b;
  if (b.isOpen !== undefined) await run("UPDATE rooms SET is_open = ? WHERE id = ?", b.isOpen ? 1 : 0, id);
  if (b.openTopics) await run("UPDATE rooms SET open_topics = ? WHERE id = ?", JSON.stringify(b.openTopics), id);
  return ok({ ok: true });
}
