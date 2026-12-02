"use client";

/** Vaqtlar grafigi (log masshtab). */
export function TimeBars({ bits, times }: { bits: number[]; times: Record<string, number> }) {
  const vals = bits.map((b) => times[b]).filter((x): x is number => typeof x === "number");
  if (!vals.length) return <p className="dim" style={{ fontSize: 12 }}>Hali o'lchov yo'q.</p>;
  const max = Math.log10(Math.max(...vals) * 10 + 1);
  return (
    <div className="bars" style={{ marginTop: 10 }}>
      {bits.map((b) => {
        const t = times[b];
        return (
          <div className="b" key={b}>
            <span>{b} bit</span>
            <span>{typeof t === "number" && <i style={{ width: `${Math.max(2, (Math.log10(t * 10 + 1) / max) * 100)}%` }} />}</span>
            <span>{typeof t === "number" ? `${t} ms` : "—"}</span>
          </div>
        );
      })}
      <p className="dim" style={{ fontSize: 11, margin: "4px 0 0" }}>Grafik logarifmik masshtabda.</p>
    </div>
  );
}
