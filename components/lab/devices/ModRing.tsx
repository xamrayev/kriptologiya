"use client";
import { useEffect, useRef, useState } from "react";
import { log } from "./common";
import type { DeviceProps } from "../LabPanel";

/** Modul doirasi: g¹, g², … mod p nuqtalari ketma-ket tutashtiriladi. */
export function ModRing({ params }: DeviceProps) {
  const p: number = params.p;
  const gs: number[] = params.gs;
  const [g, setG] = useState(gs[0]);
  const [path, setPath] = useState<number[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => stop(), []);
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  const next = (cur: number[]): number[] | null => {
    const last = cur.length ? cur[cur.length - 1] : 1;
    if (cur.length && last === 1) return null;
    return [...cur, (last * g) % p];
  };
  const step = () => {
    const n = next(path);
    if (n) {
      setPath(n);
      log(`${g}^${n.length} mod ${p} = ${n[n.length - 1]}`, n[n.length - 1] === 1 ? "s" : undefined);
    }
  };
  const play = () => {
    stop();
    let cur: number[] = [];
    setPath([]);
    timer.current = setInterval(() => {
      const n = next(cur);
      if (!n) return stop();
      cur = n;
      setPath(n);
    }, 260);
  };

  const R = 230, cx = 500, cy = 300;
  const pos = (v: number) => {
    const a = ((v - 1) / (p - 1)) * Math.PI * 2 - Math.PI / 2;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const visited = new Set(path);
  const done = path.length > 0 && path[path.length - 1] === 1;

  return (
    <>
      <svg viewBox="0 0 1000 600" style={{ width: "100%", height: "100%" }} role="img" aria-label="Modul doirasi">
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--line)" strokeWidth="2" />
        {path.length > 1 &&
          path.slice(1).map((v, i) => {
            const [x1, y1] = pos(path[i]);
            const [x2, y2] = pos(v);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--violet)" strokeOpacity={0.55} strokeWidth="2" />;
          })}
        {Array.from({ length: p - 1 }, (_, i) => i + 1).map((v) => {
          const [x, y] = pos(v);
          const on = visited.has(v);
          const [lx, ly] = [cx + (R + 26) * ((x - cx) / R), cy + (R + 26) * ((y - cy) / R)];
          return (
            <g key={v}>
              <circle cx={x} cy={y} r={on ? 9 : 6} fill={v === 1 && on ? "var(--bob)" : on ? "var(--violet)" : "var(--panel3)"} stroke="var(--line)" />
              <text x={lx} y={ly + 4} textAnchor="middle" fontSize="12" fill={on ? "var(--text)" : "var(--dim)"}>
                {v}
              </text>
            </g>
          );
        })}
        <text x={cx} y={cy - 10} textAnchor="middle" fontSize="22" fill="var(--text)" className="m">
          g = {g}, p = {p}
        </text>
        <text x={cx} y={cy + 22} textAnchor="middle" fontSize="15" fill="var(--muted)">
          {path.length ? `g^${path.length} = ${path[path.length - 1]}` : "▶ ni bosing"}
        </text>
        {done && (
          <text x={cx} y={cy + 48} textAnchor="middle" fontSize="14" fill="var(--bob)">
            1 ga qaytdi — nechta qadam bo'ldi?
          </text>
        )}
      </svg>
      <div className="step-banner" style={{ top: "auto", bottom: 12, display: "flex", gap: 8, alignItems: "center", whiteSpace: "normal" }}>
        <b>g:</b>
        {gs.map((x) => (
          <button key={x} className={"btn" + (x === g ? " primary" : "")} style={{ padding: "3px 10px" }} onClick={() => { stop(); setG(x); setPath([]); }}>
            {x}
          </button>
        ))}
        <button className="btn" onClick={step} disabled={done}>+1 qadam</button>
        <button className="btn" onClick={play}>▶ O'ynatish</button>
        <button className="btn ghost" onClick={() => { stop(); setPath([]); }}>⟲</button>
      </div>
    </>
  );
}
