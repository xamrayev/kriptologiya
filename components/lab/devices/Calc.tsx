"use client";
import { useState } from "react";
import { gcd, mod, modPow } from "@/lib/crypto/modmath";
import type { DeviceProps } from "../LabPanel";
import { toBig } from "./common";

const POW_TASKS = new Set(["t4-05", "t4-08", "t4-10"]);

/** Butun sonlar kalkulyatori (BigInt). Daraja faqat ba'zi topshiriqlarda ochiq. */
export function Calc({ task }: DeviceProps) {
  const allowPow = POW_TASKS.has(task.id);
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [n, setN] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const A = toBig(a), B = toBig(b), N = toBig(n);

  const ops: { label: string; need: ("a" | "b" | "n")[]; f: () => bigint; show: string }[] = [
    { label: "A + B", need: ["a", "b"], f: () => A! + B!, show: `${a} + ${b}` },
    { label: "A − B", need: ["a", "b"], f: () => A! - B!, show: `${a} − ${b}` },
    { label: "A × B", need: ["a", "b"], f: () => A! * B!, show: `${a} × ${b}` },
    { label: "A ÷ B (butun)", need: ["a", "b"], f: () => A! / B!, show: `⌊${a} / ${b}⌋` },
    { label: "A mod N", need: ["a", "n"], f: () => mod(A!, N!), show: `${a} mod ${n}` },
    { label: "A×B mod N", need: ["a", "b", "n"], f: () => mod(A! * B!, N!), show: `${a} × ${b} mod ${n}` },
    { label: "EKUB(A, B)", need: ["a", "b"], f: () => gcd(A!, B!), show: `EKUB(${a}, ${b})` },
  ];
  if (allowPow) ops.push({ label: "Aᴮ mod N", need: ["a", "b", "n"], f: () => modPow(A!, B!, N!), show: `${a}^${b} mod ${n}` });

  const have = { a: A !== null, b: B !== null, n: N !== null && N! > 0n };
  const run = (o: (typeof ops)[number]) => {
    try {
      if (o.label.startsWith("A ÷") && B === 0n) return;
      if (o.label === "Aᴮ mod N" && B! < 0n) return;
      const r = o.f();
      setHist((h) => [`${o.show} = ${r}`, ...h].slice(0, 12));
    } catch {
      /* noto'g'ri kirish */
    }
  };
  const last = hist[0]?.split(" = ").pop() ?? "";

  return (
    <div className="tool-wrap">
      <div className="card">
        <h4>🧮 Kalkulyator (katta butun sonlar)</h4>
        <p className="note">
          {allowPow ? "Bu topshiriqda Aᴮ mod N ochiq." : "Bu topshiriqda daraja tugmasi yo'q: darajani tez daraja jadvalida o'zingiz hisoblang."}
        </p>
        <div className="row">
          {([["A", a, setA], ["B", b, setB], ["N", n, setN]] as const).map(([l, v, s]) => (
            <div className="field" key={l}>
              <label>{l}</label>
              <input className="inp" value={v} onChange={(e) => s(e.target.value)} />
            </div>
          ))}
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          {ops.map((o) => (
            <button key={o.label} className="btn" disabled={!o.need.every((k) => have[k])} onClick={() => run(o)}>
              {o.label}
            </button>
          ))}
        </div>
        {last && (
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn ghost" onClick={() => setA(last)}>natija → A</button>
            <button className="btn ghost" onClick={() => setB(last)}>natija → B</button>
            <button className="btn ghost" onClick={() => navigator.clipboard?.writeText(last)}>📋 nusxa</button>
          </div>
        )}
      </div>
      {hist.length > 0 && (
        <div className="card">
          <div className="out">{hist.join("\n")}</div>
        </div>
      )}
    </div>
  );
}
