"use client";
import { useState } from "react";
import { FACTOR_BITS, t410Values } from "@/content/mavzular/04/tasks";
import { runWorker } from "@/lib/workers";
import type { DeviceProps } from "../LabPanel";
import { log, useWork } from "./common";
import { TimeBars } from "./TimeBars";
import { FACTOR_WORKER } from "./workerSources";

export function Factorizer({ task, params }: DeviceProps) {
  const n0 = task.id === "t4-10" ? t410Values(params).k.n.toString() : "";
  const [n, setN] = useState(n0);
  const [res, setRes] = useState<{ p: string; q: string; ms: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [prog, setProg] = useState(0);
  const [times, setTimes] = useWork<Record<string, number>>(task.id, "times", {});

  const run = async () => {
    const v = Number(n.replace(/\s/g, ""));
    if (!Number.isSafeInteger(v) || v < 4) return log("n: 4 dan 2⁵³ gacha butun son kiriting.", "w");
    setBusy("n");
    setProg(0);
    try {
      const r = await runWorker<{ p: string; q: string; ms: number }>(FACTOR_WORKER, { mode: "n", n: v }, 60_000, (d) => setProg(d as number)).promise;
      setRes(r);
      log(r.q === "1" ? `${n} — tub son` : `Faktorizatsiya: ${n} = ${r.p} × ${r.q} (${r.ms.toFixed(1)} ms)`, "e");
    } catch (e) {
      log((e as Error).message, "w");
    }
    setBusy(null);
  };

  const bench = async (bits: number) => {
    setBusy(String(bits));
    setProg(0);
    try {
      const r = await runWorker<{ n: string; p: string; q: string; ms: number }>(FACTOR_WORKER, { mode: "bench", bits }, 120_000, (d) => setProg(d as number)).promise;
      const ms = Math.max(0.01, Math.round(r.ms * 100) / 100);
      setTimes({ ...times, [bits]: ms });
      log(`${bits} bitli n = ${r.n} = ${r.p} × ${r.q}: ${ms} ms`, "s");
    } catch (e) {
      log((e as Error).message, "w");
    }
    setBusy(null);
  };

  return (
    <div className="tool-wrap">
      <div className="card">
        <h4>🔨 Faktorizator (sinov bo'lish)</h4>
        <p className="note">n ni 3, 5, 7, … ga ketma-ket bo'lib, √n gacha ko'paytuvchi qidiradi.</p>
        <div className="row">
          <div className="field">
            <label>n</label>
            <input className="inp" value={n} onChange={(e) => setN(e.target.value)} />
          </div>
          <button className="btn primary" onClick={run} disabled={!!busy}>{busy === "n" ? `⏳ ${Math.round(prog * 100)}%` : "Ajratish"}</button>
        </div>
        {res && (
          <p className="mono" style={{ fontSize: 16 }}>
            {res.q === "1" ? `${n} tub` : `${n} = ${res.p} × ${res.q}`} <span className="dim">({res.ms.toFixed(1)} ms)</span>
          </p>
        )}
      </div>
      <div className="card">
        <h4>⏱ Kalit uzunligi va buzish vaqti</h4>
        <p className="note">Har tugma ikki teng uzunlikdagi tub sondan n yasaydi va uni ajratish vaqtini o'lchaydi.</p>
        <div className="row">
          {FACTOR_BITS.map((b) => (
            <button key={b} className="btn" onClick={() => bench(b)} disabled={!!busy}>
              {busy === String(b) ? `⏳ ${Math.round(prog * 100)}%` : `${b} bit`}
            </button>
          ))}
        </div>
        <TimeBars bits={FACTOR_BITS} times={times} />
      </div>
    </div>
  );
}
