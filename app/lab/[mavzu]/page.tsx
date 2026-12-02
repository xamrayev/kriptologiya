import Link from "next/link";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { LabApp } from "@/components/lab/LabApp";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function LabPage({ params }: { params: Promise<{ mavzu: string }> }) {
  const s = await getSession();
  if (!s) redirect("/");
  const topic = Number((await params).mavzu);
  if (topic !== 4) {
    return (
      <div className="page">
        <TopBar />
        <main className="wrap">
          <h1>{topic}-mavzu tez orada</h1>
          <p className="muted">Hozircha faqat 4-mavzu (Diffie-Hellman va RSA) laboratoriyasi tayyor.</p>
          <Link className="btn primary" href="/lab/4">4-mavzuga o'tish</Link>
        </main>
      </div>
    );
  }
  const user =
    s.role === "student"
      ? { key: `s${s.studentId}`, label: `Talaba ${String(s.number).padStart(2, "0")} · ${s.displayName}`, name: s.displayName, preview: false }
      : { key: `t${s.teacherId}`, label: `${s.fullName} (ko'rish rejimi)`, name: s.fullName, preview: true };
  return <LabApp topic={4} user={user} />;
}
