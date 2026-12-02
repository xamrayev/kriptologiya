"use client";
import { useState } from "react";
import { fermat2, millerRabinTrace, type MrTrace } from "@/lib/crypto/primes";
import type { DeviceProps } from "../LabPanel";
import { log, toBig } from "./common";

export function PrimeTest({ params }: DeviceProps) {
  const cands: number[] = params.cands ?? [];
  const [n, setN] = useState(cands[0] ? String(cands[0]) : "");
  const [fer, setFer] = useState<string | null>(null);
  const [mr, setMr] = useState<MrTrace | null>(null);
  const N = toBig(n);
  const valid = N !== null && N > 3n && N % 2n === 1n;

  const runFermat = () => {
    if (!valid) return;
    const r = fermat2(N!);
    setFer(`2^(n−1) mod n = ${r} → ${r === 1n ? "Ferma: \"ehtimol tub\"" : "Ferma: murakkab"}`);
    log(`Ferma(2): n = ${N}, 2^(n−1) mod n = ${r}`);
  };
  const runMr = () => {
    if (!valid) return;
    const t = millerRabinTrace(N!, [2n, 3n, 5n, 7n]);
    setMr(t);
    log(`Miller-Rabin: n = ${N} → ${t.probablyPrime ? "ehtimol tub" : "murakkab"}`, t.probablyPrime ? "s" : "e");
  };

  return (
    <div className="tool-wrap">
      <div className="card">
        <h4>🔬 Tublik testi</h4>
        <p className="note">Toq n &gt; 3 kiriting. Ferma testi faqat 2^(n−1) mod n ni ko'rsatadi; Miller-Rabin har asos uchun zanjirni chiqaradi.</p>
        {cands.length > 0 && (
          <div className="row" style={{ marginBottom: 8 }}>
            {cands.map((c) => (
              <button key={c} className={"btn" + (String(c) === n ? " primary" : "")} style={{ padding: "3px 10px" }} onClick={() => { setN(String(c)); setFer(null); setMr(null); }}>
                {c}
              </button>
            ))}
          </div>
        )}
        <div className="row">
          <div className="field">
            <label>n</label>
            <input className="inp" value={n} onChange={(e) => { setN(e.target.value); setFer(null); setMr(null); }} />
          </div>
          <button className="btn" onClick={runFermat} disabled={!valid}>Ferma (asos 2)</button>
          <button className="btn primary" onClick={runMr} disabled={!valid}>Miller-Rabin</button>
        </div>
        {fer && <p className="mono">{fer}</p>}
      </div>
      {mr && (
        <div className="card">
          <p className="mono">n − 1 = 2^{mr.s} · {mr.d.toString()}</p>
          <table className="grid">
            <thead>
              <tr><th>asos a</th><th>a^d, a^(2d), … mod n</th><th>natija</th></tr>
            </thead>
            <tbody>
              {mr.rounds.map((r) => (
                <tr key={r.base.toString()}>
                  <td className="mono">{r.base.toString()}</td>
                  <td className="mono">{r.chain.map(String).join(" → ")}</td>
                  <td>{r.passed ? <span className="pill ok">o'tdi</span> : <span className="pill bad">guvoh: murakkab</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Xulosa: <b className={mr.probablyPrime ? "ok-txt" : "bad-txt"}>{mr.probablyPrime ? "ehtimol tub" : "murakkab"}</b>
            <span className="dim"> · zanjir 1 yoki n − 1 = {(mr.n - 1n).toString()} bilan boshlansa yoki n − 1 ga yetsa, asos "o'tdi".</span>
          </p>
        </div>
      )}
    </div>
  );
}
