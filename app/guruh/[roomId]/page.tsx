import { notFound } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { roomPublic } from "@/lib/db/queries";
import { AccountList } from "./AccountList";

export const dynamic = "force-dynamic";

export default async function RoomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const data = await roomPublic(Number((await params).roomId));
  if (!data || !data.room.isOpen) notFound();
  return (
    <div className="page">
      <TopBar />
      <main className="wrap">
        <h1>{data.room.name}</h1>
        <p className="muted">O'qituvchi: {data.room.teacherName}. Akkauntingizni tanlang.</p>
        <AccountList accounts={data.accounts} />
      </main>
    </div>
  );
}
