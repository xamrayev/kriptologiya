import { ok, sameOrigin, err } from "@/lib/api";
import { destroySession } from "@/lib/auth/session";

export async function POST() {
  if (!(await sameOrigin())) return err(403, "So'rov manbasi noto'g'ri.");
  await destroySession();
  return ok({ ok: true });
}
