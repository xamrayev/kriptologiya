"use client";
import { useState } from "react";
import { DLOG_BITS } from "@/content/mavzular/04/tasks";
import { modPow } from "@/lib/crypto/modmath";
import { runWorker } from "@/lib/workers";
import type { DeviceProps } from "../LabPanel";
import { log, useWork } from "./common";
import { DLOG_WORKER } from "./workerSources";
import { TimeBars } from "./TimeBars";

export function DlogScanner({ task, params }: DeviceProps) {
  const p = Number(params.p), g = Number(params.g);
  const A = Number(modPow(BigInt(g), BigInt(params.a), BigInt(p)));
  const [found, setFound] = useState<number | null>(null);
  const [prog, setProg] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [times, setTimes] = useWork<Record<string, number>>(task.id, "times", {});

  const scan = async () => {
    setBusy("find");
    setProg(0);
    const t0 = performance.now();
    try {
      const r = await runWorker<{ x: number | null }>(DLOG_WORKER, { mode: "find", p, g, target: A }, 30_000, (d) => setProg(d as number)).promise;
      setFound(r.x);
      log(`Skaner: ${g}^x ≡ ${A} (mod ${p}) — x = ${r.x} (${(performance.now() - t0).toFixed(1)} ms)`, "e");
    } catch (e) {
      log((e as Error).message, "w");
    }
    setBusy(null);
  };

  const bench = async (bits: number) => {
    setBusy(String(bits));
    setProg(0);
    try {
      const r = await runWorker<{ p: number; ms: number }>(DLOG_WORKER, { mode: "bench", bits }, 120_000, (d) => setProg(d as number)).promise;
      const ms = Math.max(0.01, Math.round(r.ms * 100) / 100);
      setTimes({ ...times, [bits]: ms });
      log(`${bits} bitli p = ${r.p}: to'liq tanlash ${ms} ms`, "s");
    } catch (e) {
      log((e as Error).message, "w");
    }
    setBusy(null);
  };

  return (
    <div className="tool-wrap">
      <div className="card">
        <h4>📡 Diskret logarifm skaneri</h4>
        <p className="note">Eva ushlagan qiymatlar bo'yicha gˣ mod p = A bo'lguncha x = 1, 2, 3, … ni tekshiradi.</p>
        <div className="row mono">
          <span className="chip">p = {p}</span>
          <span className="chip">g = {g}</span>
          <span className="chip eve">A = {A}</span>
        </div>
        <div className="actions">
          <button className="btn primary" onClick={scan} disabled={!!busy}>{busy === "find" ? "⏳ Skanerlanmoqda…" : "▶ Skanerlash"}</button>
          {found !== null && <span className="pill ok" style={{ alignSelf: "center" }}>topildi: x = {found}</span>}
        </div>
      </div>
      <div className="card">
        <h4>⏱ Bit uzunligi va vaqt</h4>
        <p className="note">
          Har tugma tasodifiy tub p yaratadi va eng yomon holatda (barcha x bo'yicha) to'liq tanlash vaqtini o'lchaydi. Vaqtlar sizning
          kompyuteringizga bog'liq.
        </p>
        <div className="row">
          {DLOG_BITS.map((b) => (
            <button key={b} className="btn" onClick={() => bench(b)} disabled={!!busy}>
              {busy === String(b) ? `⏳ ${Math.round(prog * 100)}%` : `${b} bit`}
            </button>
          ))}
        </div>
        <TimeBars bits={DLOG_BITS} times={times} />
        {busy && <div className="bar" style={{ marginTop: 10 }}><i style={{ width: `${prog * 100}%` }} /></div>}
      </div>
    </div>
  );
}
