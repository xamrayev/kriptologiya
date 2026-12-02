"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { TOPIC4_TASKS } from "@/content/mavzular/04/tasks";
import { Theory4 } from "@/content/mavzular/04/Theory";
import { initials } from "@/components/layout/initials";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { taskParams } from "@/lib/tasks/seed";
import { emptyTask, loadLocal, useLab, type TaskState } from "@/lib/store/lab";
import { flush, onQueue } from "@/lib/store/sync";
import { TaskCard } from "./TaskCard";
import { LabPanel } from "./LabPanel";

const TOPICS = [
  { n: 1, t: "Kriptografiya roli" },
  { n: 2, t: "Kriptologiya asoslari" },
  { n: 3, t: "Sezar va Vigenere" },
  { n: 4, t: "Diffie-Hellman va RSA" },
  { n: 5, t: "SHA-256 va MD5" },
  { n: 6, t: "Raqamli imzo" },
];

export interface LabUser {
  key: string;
  label: string;
  name: string;
  preview: boolean;
}

export function LabApp({ topic, user }: { topic: number; user: LabUser }) {
  const tasks = TOPIC4_TASKS;
  const params = useMemo(() => Object.fromEntries(tasks.map((t) => [t.id, taskParams(t, user.key)])), [tasks, user.key]);
  const state = useLab((s) => s.tasks);
  const panelTask = useLab((s) => s.panelTask);
  const [ready, setReady] = useState(false);
  const [theory, setTheory] = useState(false);
  const [pending, setPending] = useState(0);
  const [online, setOnline] = useState(true);

  // Holatni tiklash: localStorage + serverdagi natijalar
  useEffect(() => {
    const key = `kl:${user.key}:${topic}`;
    const local = loadLocal(key);
    const init = async () => {
      const merged: Record<string, TaskState> = { ...local };
      if (!user.preview) {
        try {
          const rows: { taskId: string; status: string; score: number; attempts: number; answer: string | null }[] = await fetch(
            `/api/progress?topic=${topic}`,
          ).then((r) => (r.ok ? r.json() : []));
          for (const r of rows) {
            const cur = merged[r.taskId] ?? emptyTask();
            let answers = cur.answers;
            if (!Object.keys(answers).length && r.answer) {
              try {
                answers = JSON.parse(r.answer);
              } catch {}
            }
            merged[r.taskId] = {
              ...cur,
              answers,
              attempts: Math.max(cur.attempts, r.attempts),
              done: cur.done || r.status === "done",
              score: Math.max(cur.score, r.score),
            };
          }
        } catch {
          /* oflayn: mahalliy holat bilan ishlaymiz */
        }
      }
      const first = tasks.find((t) => !merged[t.id]?.done)?.id ?? tasks[0].id;
      useLab.getState().init(key, merged, first);
      useLab.getState().setDevice(tasks.find((t) => t.id === first)!.devices[0]);
      useLab.getState().addLog("Laboratoriya tayyor. Topshiriqni tanlang.", "s");
      setReady(true);
      void flush();
    };
    void init();
  }, [topic, user.key, user.preview, tasks]);

  useEffect(() => onQueue(setPending), []);
  useEffect(() => {
    const up = () => setOnline(navigator.onLine);
    up();
    window.addEventListener("online", up);
    window.addEventListener("offline", up);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", up);
    };
  }, []);

  const doneCount = tasks.filter((t) => state[t.id]?.done).length;
  const score = tasks.reduce((s, t) => s + (state[t.id]?.done ? state[t.id].score : 0), 0);
  const current = tasks.find((t) => t.id === panelTask) ?? tasks[0];

  return (
    <div className="app">
      <header className="top">
        <Link href="/" className="logo" style={{ color: "inherit", textDecoration: "none" }}>
          <i>🔐</i>
          <span>KriptoLab</span>
        </Link>
        <nav className="tabs">
          {TOPICS.map((t) =>
            t.n === topic ? (
              <span key={t.n} className="tab active">
                <b>{t.n}</b>
                {t.t}
              </span>
            ) : (
              <button key={t.n} className="tab" disabled>
                <b>{t.n}</b>
                {t.t} <small>tez orada</small>
              </button>
            ),
          )}
        </nav>
        <div className="user">
          <div className={"sync" + (!online || pending ? " off" : "")}>
            {user.preview ? "Ko'rish rejimi" : !online ? `Oflayn · navbatda ${pending}` : pending ? `Yuborilmoqda (${pending})` : "Saqlangan"}
          </div>
          <div className="avatar">
            <span>{initials(user.name)}</span>
            <em>{user.label}</em>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main>
        <aside className="left">
          <div className="aside-top">
            <button className="theory-btn" onClick={() => setTheory(true)}>
              📖{" "}
              <div>
                Nazariya: Diffie-Hellman va RSA<em>5–7 daqiqa o'qish</em>
              </div>
            </button>
            <div className="progress-row">
              <span>
                Bajarildi: <strong>{doneCount}</strong> / {tasks.length}
              </span>
              <span>
                Ball: <strong>{score}</strong> / {tasks.reduce((s, t) => s + t.maxScore, 0)}
              </span>
            </div>
            <div className="bar">
              <i style={{ width: `${(doneCount / tasks.length) * 100}%` }} />
            </div>
            {user.preview && <div className="msg warn">O'qituvchi ko'rish rejimi: natijalar bazaga yozilmaydi.</div>}
          </div>
          <div className="tasks">
            {ready && tasks.map((t) => <TaskCard key={t.id} task={t} params={params[t.id]} topic={topic} preview={user.preview} />)}
          </div>
        </aside>
        {ready ? <LabPanel task={current} params={params[current.id]} /> : <section className="lab" />}
      </main>

      <div className={"scrim" + (theory ? " show" : "")} onClick={() => setTheory(false)} />
      <aside className={"drawer" + (theory ? " show" : "")} aria-label="Nazariya" aria-hidden={!theory}>
        <div className="drawer-head">
          <strong>📖 Nazariya · 4-mavzu</strong>
          <button className="btn ghost" onClick={() => setTheory(false)}>✕ Yopish</button>
        </div>
        <div className="content">
          <Theory4 />
        </div>
      </aside>
    </div>
  );
}
