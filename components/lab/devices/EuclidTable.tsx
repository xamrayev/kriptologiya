"use client";
import { useState } from "react";
import { euclidTable } from "@/lib/crypto/modmath";
import { EMPTY_TASK, useLab } from "@/lib/store/lab";
import type { DeviceProps } from "../LabPanel";
import { log, toBig, useWork } from "./common";

interface EuWork {
  e: string;
  phi: string;
  rows: { q: string; r: string; s: string; t: string }[]; // talaba to'ldirgan qatorlar (2-qatordan)
  ok?: boolean;
}

/**
 * Kengaytirilgan Evklid jadvali (r = s·e + t·φ). Talaba har qatorni o'zi to'ldiradi,
 * asbob faqat tekshiradi. d ni o'zi hisoblamaydi.
 */
export function EuclidTable({ task }: DeviceProps) {
  const answers = useLab((s) => (s.tasks[task.id] ?? EMPTY_TASK).answers);
  const [w, setW] = useWork<EuWork>(task.id, "euclid", { e: "", phi: "", rows: [] });
  const [draft, setDraft] = useState({ q: "", r: "", s: "", t: "" });
  const [err, setErr] = useState("");

  const e = toBig(w.e), phi = toBig(w.phi);
  const valid = e !== null && phi !== null && e > 0n && phi > e;
  const full = valid ? euclidTable(e!, phi!) : [];
  const nextIdx = 2 + w.rows.length;
  const finished = valid && nextIdx >= full.length;

  const start = (ee: string, pp: string) => {
    setW({ e: ee.trim(), phi: pp.trim(), rows: [], ok: false });
    setDraft({ q: "", r: "", s: "", t: "" });
    setErr("");
  };

  const add = () => {
    const exp = full[nextIdx];
    const got = { q: toBig(draft.q), r: toBig(draft.r), s: toBig(draft.s), t: toBig(draft.t) };
    const wrong = (["q", "r", "s", "t"] as const).filter((k) => got[k] !== exp[k]);
    if (wrong.length) {
      setErr(`Qatorda xato: ${wrong.join(", ")}. Eslatma: q = ⌊r₍ᵢ₋₂₎ / r₍ᵢ₋₁₎⌋, qolganlari: oldingi − q · joriy.`);
      log(`Evklid: ${nextIdx}-qatorda xato (${wrong.join(", ")})`, "w");
      return;
    }
    const rows = [...w.rows, { ...draft }];
    const ok = 2 + rows.length >= full.length;
    setW({ ...w, rows, ok });
    setDraft({ q: "", r: "", s: "", t: "" });
    setErr("");
    if (ok) log(`Evklid jadvali tugadi: e = ${w.e}, φ = ${w.phi}`, "s");
  };

  const shown = valid ? [full[0], full[1], ...w.rows.map((r, i) => full[2 + i])] : [];

  return (
    <div className="tool-wrap">
      <div className="card">
        <h4>📐 Kengaytirilgan Evklid jadvali</h4>
        <p className="note">
          Har qatorda <span className="mono">r = s·e + t·φ</span>. 0-qator: r = φ, s = 0, t = 1. 1-qator: r = e, s = 1, t = 0. Keyingi qator:
          q = ⌊r₍ᵢ₋₂₎ / r₍ᵢ₋₁₎⌋, r, s, t = (oldingi) − q·(joriy). r = 0 bo'lganda to'xtang. r = 1 qatoridagi s → d = s mod φ.
        </p>
        <div className="row">
          <div className="field">
            <label>e</label>
            <input className="inp" value={w.e} onChange={(ev) => start(ev.target.value, w.phi)} />
          </div>
          <div className="field">
            <label>φ(n)</label>
            <input className="inp" value={w.phi} onChange={(ev) => start(w.e, ev.target.value)} />
          </div>
          {(answers.e || answers.phi) && (
            <button className="btn" onClick={() => start(String(answers.e ?? ""), String(answers.phi ?? ""))}>Javobdagi e, φ ni olish</button>
          )}
        </div>
        {!valid && (w.e || w.phi) && <p className="bad-txt" style={{ fontSize: 13 }}>0 &lt; e &lt; φ bo'lgan butun sonlarni kiriting.</p>}
      </div>
      {valid && (
        <div className="card">
          <table className="grid">
            <thead>
              <tr><th>#</th><th>q</th><th>r</th><th>s</th><th>t</th></tr>
            </thead>
            <tbody>
              {shown.map((r, i) => (
                <tr key={i} style={r.r === 1n ? { background: "#36d4c314" } : undefined}>
                  <td className="mono">{i}</td>
                  <td className="mono">{r.q === null ? "—" : r.q.toString()}</td>
                  <td className="mono">{r.r.toString()}</td>
                  <td className="mono">{r.s.toString()}</td>
                  <td className="mono">{r.t.toString()}</td>
                </tr>
              ))}
              {!finished && (
                <tr>
                  <td className="mono">{nextIdx}</td>
                  {(["q", "r", "s", "t"] as const).map((k) => (
                    <td key={k}>
                      <input className="inp" value={draft[k]} onChange={(ev) => setDraft({ ...draft, [k]: ev.target.value })} onKeyDown={(ev) => ev.key === "Enter" && add()} />
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
          {!finished ? (
            <div className="actions">
              <button className="btn primary" onClick={add}>Qatorni tekshirish</button>
            </div>
          ) : (
            <p className="ok-txt">✔ Jadval tugadi (r = 0). Endi r = 1 qatoridagi s dan d ni toping.</p>
          )}
          {err && <div className="feedback show err">{err}</div>}
        </div>
      )}
    </div>
  );
}
