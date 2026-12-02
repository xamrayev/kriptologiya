"use client";
import { useState } from "react";
import { powTrace } from "@/lib/crypto/modmath";
import type { DeviceProps } from "../LabPanel";
import { log, toBig, useWork } from "./common";

interface PowerWork {
  g: string;
  k: string;
  p: string;
  cells: Record<string, string>; // "i:s" va "i:m"
  ok?: boolean;
}

/**
 * Tez daraja jadvali. Asbob javobni o'zi chiqarmaydi: talaba har qatorni to'ldiradi,
 * asbob faqat to'g'ri/xato deb belgilaydi.
 */
export function PowerTable({ task, params }: DeviceProps) {
  const fixed = task.id === "t4-01";
  const init: PowerWork = fixed ? { g: params.g, k: params.k, p: params.p, cells: {} } : { g: "", k: "", p: task.id === "t4-03" || task.id === "t4-06" ? params.p : "", cells: {} };
  const [w, setW] = useWork<PowerWork>(task.id, "power", init);
  const [checked, setChecked] = useState(false);

  const g = toBig(w.g);
  const k = toBig(w.k);
  const p = toBig(w.p);
  const valid = g !== null && k !== null && p !== null && p > 1n && k > 0n && k < 1n << 4096n;
  const trace = valid ? powTrace(g!, k!, p!) : null;

  const cell = (key: string) => w.cells[key] ?? "";
  const setCell = (key: string, v: string) => {
    setChecked(false);
    setW({ ...w, cells: { ...w.cells, [key]: v }, ok: false });
  };
  const state = (key: string, expected: bigint) => {
    if (!checked || cell(key) === "") return "";
    return toBig(cell(key)) === expected ? "good" : "bad";
  };

  const allOk =
    !!trace &&
    trace.rows.every((r, i) => toBig(cell(`${i}:s`)) === r.square && (r.mul === null || toBig(cell(`${i}:m`)) === r.mul));

  const doCheck = () => {
    setChecked(true);
    if (!trace) return;
    const firstBad = trace.rows.findIndex(
      (r, i) => toBig(cell(`${i}:s`)) !== r.square || (r.mul !== null && toBig(cell(`${i}:m`)) !== r.mul),
    );
    setW({ ...w, ok: allOk });
    if (allOk) log(`Tez daraja: ${w.g}^${w.k} mod ${w.p} — barcha ${trace.rows.length} qator to'g'ri`, "s");
    else log(`Tez daraja: ${firstBad + 1}-qatorda xato yoki bo'sh katak`, "w");
  };

  return (
    <div className="tool-wrap">
      <div className="card">
        <h4>⚙ Tez daraja jadvali · gᵏ mod p</h4>
        <p className="note">
          Registr = 1. k ning har biti uchun (chapdan o'ngga): avval <b>kvadrat</b> r = r² mod p, bit 1 bo'lsa <b>ko'paytir</b> r = r·g mod p.
          Kataklarni o'zingiz hisoblab to'ldiring, so'ng "Jadvalni tekshirish" ni bosing.
        </p>
        <div className="row">
          {(["g", "k", "p"] as const).map((key) => (
            <div className="field" key={key}>
              <label>{key}</label>
              <input
                className="inp"
                value={w[key]}
                disabled={fixed}
                onChange={(e) => setW({ ...w, [key]: e.target.value, cells: {}, ok: false })}
                placeholder={key === "k" ? "daraja" : ""}
              />
            </div>
          ))}
        </div>
        {fixed && <p className="dim" style={{ fontSize: 12 }}>Qiymatlar sizning variantingizdan olingan.</p>}
      </div>

      {trace && (
        <div className="card">
          <p className="note mono">
            k = {w.k} = {k!.toString(2)}₂ · bitlar: {trace.rows.length} · birlar: {trace.rows.filter((r) => r.bit).length}
          </p>
          <table className="grid">
            <thead>
              <tr>
                <th>#</th>
                <th>bit</th>
                <th>r² mod p</th>
                <th>× g mod p</th>
              </tr>
            </thead>
            <tbody>
              {trace.rows.map((r, i) => (
                <tr key={i}>
                  <td className="mono">{i + 1}</td>
                  <td className="mono" style={{ color: r.bit ? "var(--warn)" : "var(--dim)" }}>{r.bit}</td>
                  <td>
                    <input className={"inp " + state(`${i}:s`, r.square)} value={cell(`${i}:s`)} onChange={(e) => setCell(`${i}:s`, e.target.value)} />
                  </td>
                  <td>
                    {r.mul !== null ? (
                      <input className={"inp " + state(`${i}:m`, r.mul)} value={cell(`${i}:m`)} onChange={(e) => setCell(`${i}:m`, e.target.value)} />
                    ) : (
                      <span className="dim">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="actions">
            <button className="btn primary" onClick={doCheck}>Jadvalni tekshirish</button>
            {w.ok && <span className="pill ok" style={{ alignSelf: "center" }}>✔ Jadval to'g'ri · natija: {S(trace.result)}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

const S = (x: bigint) => x.toString();
