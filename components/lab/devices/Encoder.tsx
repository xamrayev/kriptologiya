"use client";
import { useState } from "react";
import { toBlocks, utf8 } from "@/lib/crypto/encode";
import type { DeviceProps } from "../LabPanel";
import { toBig } from "./common";

export function Encoder({ params }: DeviceProps) {
  const [text, setText] = useState<string>(params.word ?? "");
  const [n, setN] = useState("");
  const [k, setK] = useState("");
  const bytes = utf8(text);
  const N = toBig(n);
  const kk = Number(k);
  const blocks = kk >= 1 && kk <= 64 ? toBlocks(bytes, kk) : [];

  return (
    <div className="tool-wrap">
      <div className="card">
        <h4>🧵 Matn → baytlar → bloklar</h4>
        <div className="row">
          <div className="field">
            <label>Matn</label>
            <input className="inp" value={text} onChange={(e) => setText(e.target.value)} />
          </div>
        </div>
        <table className="grid" style={{ marginTop: 10 }}>
          <thead>
            <tr><th>belgi</th>{bytes.map((_, i) => <th key={i}>{i}</th>)}</tr>
          </thead>
          <tbody>
            <tr><td>bayt (10)</td>{bytes.map((b, i) => <td key={i} className="mono">{b}</td>)}</tr>
            <tr><td>bayt (16)</td>{bytes.map((b, i) => <td key={i} className="mono">{b.toString(16).padStart(2, "0")}</td>)}</tr>
          </tbody>
        </table>
        <p className="dim" style={{ fontSize: 12 }}>
          {[...text].length} ta belgi → {bytes.length} ta bayt (UTF-8 da o'zbekcha ʻ va kirill harflari 2–3 bayt oladi).
        </p>
      </div>
      <div className="card">
        <h4>Bloklarga yig'ish</h4>
        <p className="note">Blok qiymati m = b₀·256ᵏ⁻¹ + b₁·256ᵏ⁻² + … ; oxirgi blok qisqaroq bo'lishi mumkin. Shart: m &lt; n.</p>
        <div className="row">
          <div className="field">
            <label>n (tekshirish uchun)</label>
            <input className="inp" value={n} onChange={(e) => setN(e.target.value)} />
          </div>
          <div className="field">
            <label>blok uzunligi k (bayt)</label>
            <input className="inp" value={k} onChange={(e) => setK(e.target.value)} />
          </div>
        </div>
        {N !== null && kk >= 1 && (
          <p style={{ fontSize: 13 }} className={256n ** BigInt(kk) <= N ? "ok-txt" : "bad-txt"}>
            256^{kk} {256n ** BigInt(kk) <= N ? "≤" : ">"} n — {256n ** BigInt(kk) <= N ? "har qanday k baytli blok n dan kichik" : "ba'zi bloklar n dan katta bo'lishi mumkin"}
          </p>
        )}
        {blocks.length > 0 && (
          <table className="grid">
            <thead><tr><th>#</th><th>baytlar</th><th>m</th>{N !== null && <th>m &lt; n?</th>}</tr></thead>
            <tbody>
              {blocks.map((m, i) => (
                <tr key={i}>
                  <td className="mono">{i + 1}</td>
                  <td className="mono">{bytes.slice(i * kk, i * kk + kk).join(" ")}</td>
                  <td className="mono">{m.toString()}</td>
                  {N !== null && <td>{m < N ? <span className="pill ok">ha</span> : <span className="pill bad">yo'q!</span>}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
