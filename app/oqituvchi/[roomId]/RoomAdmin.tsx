"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";

interface Report {
  room: { id: number; name: string; student_count: number; open_topics: string; is_open: number };
  students: { id: number; number: number; display_name: string | null; status: string; initial_password: string | null; pin: string | null; last_seen_at: string | null }[];
  progress: { student_id: number; task_id: string; status: string; score: number; attempts: number }[];
}

const num = (n: number) => String(n).padStart(2, "0");

export function RoomAdmin({ roomId, tasks }: { roomId: number; tasks: { id: string; n: number; title: string }[] }) {
  const [r, setR] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [showPins, setShowPins] = useState(true);

  const load = useCallback(async () => {
    try {
      setR(await api<Report>(`/api/rooms/${roomId}/report`));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [roomId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10_000); // progress jadvali har 10 s da yangilanadi
    return () => clearInterval(t);
  }, [load]);

  if (!r) return <p className="muted">{error || "Yuklanmoqda…"}</p>;

  const prog = new Map(r.progress.map((p) => [`${p.student_id}:${p.task_id}`, p]));
  const total = (sid: number) => r.progress.filter((p) => p.student_id === sid).reduce((s, p) => s + p.score, 0);
  const doneN = (sid: number) => r.progress.filter((p) => p.student_id === sid && p.status === "done").length;

  const reset = async (id: number, n: number) => {
    if (!confirm(`Talaba ${num(n)} PIN ini tiklaysizmi? Akkaunt dastlabki holatga qaytadi (natijalar saqlanadi).`)) return;
    await api(`/api/students/${id}/reset`, {});
    load();
  };
  const toggleRoom = async () => {
    await api(`/api/rooms/${roomId}`, { isOpen: !r.room.is_open }, "PATCH");
    load();
  };
  const csv = () => {
    const head = ["No", "Ism", "Holat", "PIN", ...tasks.map((t) => t.id), "Jami"];
    const rows = r.students.map((s) => [
      num(s.number), s.display_name ?? "", s.status, s.pin ?? "",
      ...tasks.map((t) => String(prog.get(`${s.id}:${t.id}`)?.score ?? "")), String(total(s.id)),
    ]);
    const text = [head, ...rows].map((row) => row.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
    a.download = `${r.room.name}-4-mavzu.csv`;
    a.click();
  };

  const active = r.students.filter((s) => s.status === "active").length;
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <Link href="/oqituvchi" className="muted">← Guruhlar</Link>
          <h1>
            {r.room.name} {!r.room.is_open && <span className="pill bad">yopiq</span>}
          </h1>
          <p className="muted">Faol: {active} / {r.room.student_count}. Jadval har 10 soniyada yangilanadi.</p>
        </div>
        <div className="row">
          <button className="btn" onClick={() => setShowPins(!showPins)}>{showPins ? "🙈 PIN larni yashirish" : "👁 PIN larni ko'rsatish"}</button>
          <button className="btn" onClick={csv}>⬇ CSV</button>
          <button className="btn" onClick={toggleRoom}>{r.room.is_open ? "Guruhni yopish" : "Guruhni ochish"}</button>
        </div>
      </div>

      <h2>Akkauntlar</h2>
      <table className="list">
        <thead>
          <tr>
            <th>№</th><th>Ism</th><th>Holat</th><th>Dastlabki parol</th><th>PIN</th><th>Progress</th><th>Ball</th><th />
          </tr>
        </thead>
        <tbody>
          {r.students.map((s) => (
            <tr key={s.id}>
              <td>{num(s.number)}</td>
              <td>{s.display_name ?? "—"}</td>
              <td>{s.status === "active" ? <span className="pill ok">faol</span> : <span className="pill">yangi</span>}</td>
              <td className="mono">{s.initial_password ?? "—"}</td>
              <td className="mono">{s.pin ? (showPins ? s.pin : "••••") : "—"}</td>
              <td>{doneN(s.id)}/{tasks.length}</td>
              <td className="mono">{total(s.id)}</td>
              <td>{s.status === "active" && <button className="linkbtn" onClick={() => reset(s.id, s.number)}>PIN ni tiklash</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>4-mavzu: progress matritsasi</h2>
      <div className="matrix">
        <table className="grid">
          <thead>
            <tr>
              <th>Talaba</th>
              {tasks.map((t) => <th key={t.id} title={t.title} style={{ textAlign: "center" }}>{t.n}</th>)}
              <th>Jami</th>
            </tr>
          </thead>
          <tbody>
            {r.students.map((s) => (
              <tr key={s.id}>
                <td>{num(s.number)} {s.display_name ?? ""}</td>
                {tasks.map((t) => {
                  const p = prog.get(`${s.id}:${t.id}`);
                  const cls = !p ? "" : p.status === "done" ? "done" : p.attempts >= 3 ? "many" : "started";
                  return (
                    <td key={t.id} className={"c " + cls} title={p ? `${p.status === "done" ? "yechildi" : "jarayonda"}, urinishlar: ${p.attempts}` : "boshlanmagan"}>
                      {p ? (p.status === "done" ? p.score : `·${p.attempts}`) : ""}
                    </td>
                  );
                })}
                <td className="mono">{total(s.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="dim" style={{ fontSize: 12 }}>Yashil — yechildi (ball), sariq — jarayonda (·urinishlar soni), qizil — 3 va undan ortiq xato urinish.</p>
    </>
  );
}
