"use client";
import { useEffect, useRef, useState } from "react";
import { mitmValues } from "@/content/mavzular/04/tasks";
import { modPow } from "@/lib/crypto/modmath";
import { EMPTY_TASK, useLab } from "@/lib/store/lab";
import type { DeviceProps } from "../LabPanel";
import { log } from "./common";

interface Pkt {
  id: number;
  from: [number, number];
  to: [number, number];
  label: string;
  color: string;
}

const ALICE: [number, number] = [350, 230];
const BOB: [number, number] = [650, 230];
const EVE: [number, number] = [500, 230];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Packet({ p }: { p: Pkt }) {
  const [at, setAt] = useState(p.from);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAt(p.to)));
    return () => cancelAnimationFrame(id);
  }, [p.to]);
  return (
    <g style={{ transform: `translate(${at[0]}px, ${at[1]}px)`, transition: "transform .9s ease-in-out" }}>
      <rect x={-62} y={-16} width={124} height={32} rx={16} fill="var(--panel2)" stroke={p.color} strokeWidth="2" />
      <text textAnchor="middle" y={5} fontSize="13" fill={p.color} className="m">
        {p.label.length > 16 ? p.label.slice(0, 15) + "…" : p.label}
      </text>
    </g>
  );
}

function Terminal({ x, title, color, lines, lamp }: { x: number; title: string; color: string; lines: [string, string, boolean?][]; lamp?: "ok" | "bad" | null }) {
  return (
    <g transform={`translate(${x},120)`}>
      <rect width="220" height="230" rx="14" fill="var(--panel)" stroke={color} strokeOpacity=".7" strokeWidth="2" />
      <text x="16" y="30" fontSize="16" fontWeight="700" fill={color}>{title}</text>
      {lamp && <circle cx="196" cy="25" r="8" fill={lamp === "ok" ? "var(--bob)" : "var(--eve)"} className="lamp on" />}
      {lines.map(([k, v, secret], i) => (
        <g key={i} transform={`translate(16,${58 + i * 30})`}>
          <text fontSize="13" fill="var(--muted)">{k}</text>
          <text x="188" textAnchor="end" fontSize="14" fill={secret ? color : "var(--text)"} className="m">
            {secret ? "🔒 " : ""}
            {v.length > 14 ? v.slice(0, 13) + "…" : v}
          </text>
        </g>
      ))}
    </g>
  );
}

export function DhScene({ task, params }: DeviceProps) {
  const answers = useLab((s) => (s.tasks[task.id] ?? EMPTY_TASK).answers);
  const [pkts, setPkts] = useState<Pkt[]>([]);
  const [busy, setBusy] = useState(false);
  const [mitm, setMitm] = useState(task.id === "t4-06");
  const [eveSaw, setEveSaw] = useState<string[]>([]);
  const nid = useRef(0);
  const alive = useRef(true);
  useEffect(() => () => void (alive.current = false), []);

  const P = BigInt(params.p), G = BigInt(params.g);
  const realA = modPow(G, BigInt(params.a), P).toString();
  const realB = modPow(G, BigInt(params.b), P).toString();
  const mv = task.id === "t4-06" ? mitmValues(params) : null;

  const send = async (from: [number, number], to: [number, number], label: string, color: string) => {
    const pk = { id: ++nid.current, from, to, label, color };
    setPkts((x) => [...x.slice(-5), pk]);
    await sleep(1000);
  };
  const saw = (s: string) => setEveSaw((x) => [...x.slice(-6), s]);

  const play = async () => {
    if (busy) return;
    setBusy(true);
    setPkts([]);
    setEveSaw([`p = ${params.p}`, `g = ${params.g}`]);
    try {
      if (task.id === "t4-03") {
        const A = String(answers.A ?? "").trim() || "?";
        const B = String(answers.B ?? "").trim() || "?";
        log(`Alisa → Bob: A = ${A}`, "a");
        await send(ALICE, BOB, `A = ${A}`, "var(--alice)");
        saw(`A = ${A}`);
        log(`Eva ushladi: A = ${A}`, "e");
        log(`Bob → Alisa: B = ${B}`, "b");
        await send(BOB, ALICE, `B = ${B}`, "var(--bob)");
        saw(`B = ${B}`);
        log(`Eva ushladi: B = ${B}`, "e");
      } else if (task.id === "t4-05") {
        log(`Kanal: p = ${params.p}, g = ${params.g}`, "s");
        await send(ALICE, BOB, `A = ${realA}`, "var(--alice)");
        saw(`A = ${realA}`);
        log(`Eva ushladi: A = ${realA}`, "e");
        await send(BOB, ALICE, `B = ${realB}`, "var(--bob)");
        saw(`B = ${realB}`);
        log(`Eva ushladi: B = ${realB}`, "e");
      } else if (mv) {
        if (!mitm) {
          log("MITM o'chiq: Eva faqat tinglaydi. Topshiriq uchun MITM ni yoqing.", "w");
          await send(ALICE, BOB, `A = ${mv.A}`, "var(--alice)");
          await send(BOB, ALICE, `B = ${mv.B}`, "var(--bob)");
        } else {
          log(`Alisa → (Eva) : A = ${mv.A}`, "a");
          await send(ALICE, EVE, `A = ${mv.A}`, "var(--alice)");
          saw(`A = ${mv.A}`);
          log(`Eva → Bob: E₂ = ${mv.E2} (A o'rniga)`, "e");
          await send(EVE, BOB, `E₂ = ${mv.E2}`, "var(--eve)");
          log(`Bob → (Eva) : B = ${mv.B}`, "b");
          await send(BOB, EVE, `B = ${mv.B}`, "var(--bob)");
          saw(`B = ${mv.B}`);
          log(`Eva → Alisa: E₁ = ${mv.E1} (B o'rniga)`, "e");
          await send(EVE, ALICE, `E₁ = ${mv.E1}`, "var(--eve)");
          log(`Alisa → (Eva): shifrmatn "${mv.cipherFromAlice}"`, "a");
          await send(ALICE, EVE, mv.cipherFromAlice, "var(--alice)");
          saw(`C = ${mv.cipherFromAlice}`);
          log("Eva xabarni ushladi. Uni o'qing, BOB → EVA almashtiring va \"Bobga yuborish\" ni bosing.", "w");
        }
      }
    } finally {
      if (alive.current) setBusy(false);
    }
  };

  const forward = async () => {
    const f = String(answers.forged ?? "").trim();
    if (!f) return log("Avval javob maydoniga \"Bobga ketgan shifrmatn\"ni yozing.", "w");
    setBusy(true);
    log(`Eva → Bob: "${f}"`, "e");
    await send(EVE, BOB, f, "var(--eve)");
    log("Bob xabarni o'z kaliti bilan ochdi va hech narsani sezmadi.", "b");
    if (alive.current) setBusy(false);
  };

  const kA = String(answers.K ?? "").trim();
  const isMitm = task.id === "t4-06" && mitm;
  const aliceLines: [string, string, boolean?][] =
    task.id === "t4-06" && mv
      ? [["p, g", `${params.p}, ${params.g}`], ["a", params.a, true], ["A", String(mv.A)], ["oldi (B?)", isMitm ? String(mv.E1) : String(mv.B)], ["K_AE", String(answers.kae ?? "?")]]
      : [["p", params.p], ["g", params.g], ["a", task.id === "t4-05" ? "?" : params.a, true], ["A", task.id === "t4-03" ? String(answers.A ?? "?") : realA], ["K", task.id === "t4-03" ? kA || "?" : "?"]];
  const bobLines: [string, string, boolean?][] =
    task.id === "t4-06" && mv
      ? [["p, g", `${params.p}, ${params.g}`], ["b", params.b, true], ["B", String(mv.B)], ["oldi (A?)", isMitm ? String(mv.E2) : String(mv.A)], ["K_EB", String(answers.keb ?? "?")]]
      : [["p", params.p], ["g", params.g], ["b", task.id === "t4-05" ? "?" : params.b, true], ["B", task.id === "t4-03" ? String(answers.B ?? "?") : realB], ["K", task.id === "t4-03" ? kA || "?" : "?"]];

  return (
    <>
      <svg viewBox="0 0 1000 600" style={{ width: "100%", height: "100%" }} role="img" aria-label="Alisa, kanal va Bob">
        <Terminal x={60} title="Alisa" color="var(--alice)" lines={aliceLines} />
        <Terminal x={720} title="Bob" color="var(--bob)" lines={bobLines} />
        {/* kanal */}
        {isMitm ? (
          <>
            <line x1={280} y1={230} x2={430} y2={230} stroke="var(--line)" strokeWidth="10" strokeLinecap="round" />
            <line x1={570} y1={230} x2={720} y2={230} stroke="var(--line)" strokeWidth="10" strokeLinecap="round" />
            <g transform="translate(430,180)">
              <rect width="140" height="100" rx="12" fill="#ff5d6c14" stroke="var(--eve)" strokeWidth="2" />
              <text x="70" y="30" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--eve)">Eva (MITM)</text>
              <text x="70" y="52" textAnchor="middle" fontSize="12" fill="var(--muted)">e₁ = {params.e1}</text>
              <text x="70" y="70" textAnchor="middle" fontSize="12" fill="var(--muted)">e₂ = {params.e2}</text>
            </g>
          </>
        ) : (
          <>
            <line x1={280} y1={230} x2={720} y2={230} stroke="var(--line)" strokeWidth="10" strokeLinecap="round" />
            <line x1={280} y1={230} x2={720} y2={230} stroke="var(--accent)" strokeOpacity=".35" strokeWidth="2" className="flow" />
            <text x={500} y={205} textAnchor="middle" fontSize="12" fill="var(--dim)">ochiq kanal</text>
          </>
        )}
        {/* Eva tinglovchisi */}
        <g transform="translate(380,390)" className={busy ? "listening" : ""}>
          <line x1="120" y1="-150" x2="120" y2="0" stroke="var(--eve)" strokeOpacity=".4" strokeDasharray="4 6" />
          <circle className="wave" cx="120" cy="0" r="24" fill="none" stroke="var(--eve)" />
          <circle className="wave" cx="120" cy="0" r="40" fill="none" stroke="var(--eve)" />
          <circle className="wave" cx="120" cy="0" r="56" fill="none" stroke="var(--eve)" />
          <rect x="0" y="10" width="240" height="160" rx="12" fill="var(--panel)" stroke="var(--eve)" strokeOpacity=".6" />
          <text x="14" y="34" fontSize="14" fontWeight="700" fill="var(--eve)">📡 Eva ko'rgan narsalar</text>
          {eveSaw.length === 0 && <text x="14" y="62" fontSize="12" fill="var(--dim)">hali hech narsa</text>}
          {eveSaw.map((s, i) => (
            <text key={i} x="14" y={60 + i * 17} fontSize="12" fill="var(--text)" className="m">
              {s.length > 32 ? s.slice(0, 31) + "…" : s}
            </text>
          ))}
        </g>
        {pkts.map((p) => (
          <Packet key={p.id} p={p} />
        ))}
      </svg>
      <div className="step-banner" style={{ top: "auto", bottom: 12, display: "flex", gap: 8, whiteSpace: "normal" }}>
        {task.id === "t4-06" && (
          <button className="btn" onClick={() => { setMitm(!mitm); setPkts([]); log(mitm ? "MITM o'chirildi" : "MITM yoqildi: kabel kesildi, o'rtaga Eva qo'yildi", "e"); }} disabled={busy}>
            {mitm ? "🔌 MITM ni o'chirish" : "✂ MITM ni yoqish"}
          </button>
        )}
        <button className="btn primary" onClick={play} disabled={busy}>
          {busy ? "⏳ Bajarilmoqda…" : task.id === "t4-03" ? "▶ Yuborish (A va B)" : task.id === "t4-05" ? "▶ Tinglash" : "▶ Protokolni o'ynash"}
        </button>
        {task.id === "t4-06" && mitm && (
          <button className="btn" onClick={forward} disabled={busy}>Bobga yuborish</button>
        )}
      </div>
    </>
  );
}
