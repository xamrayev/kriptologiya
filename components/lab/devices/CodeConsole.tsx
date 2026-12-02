"use client";
import { useRef, useState } from "react";
import { DH_EXPORTS, DH_TEMPLATE, DH_TESTS, RSA_EXPORTS, RSA_TEMPLATE, RSA_TESTS, workerSource } from "@/content/mavzular/04/code";
import { runWorker } from "@/lib/workers";
import type { DeviceProps } from "../LabPanel";
import { log, useWork } from "./common";

interface Res {
  name: string;
  ok: boolean;
  msg?: string;
  ms?: number;
}

export function CodeConsole({ task, params }: DeviceProps) {
  const isDh = task.id === "t4-04";
  const [src, setSrc] = useWork<string>(task.id, "src", isDh ? DH_TEMPLATE : RSA_TEMPLATE);
  const [, setCode] = useWork<{ passed: number; total: number }>(task.id, "code", { passed: 0, total: 0 });
  const [results, setResults] = useState<Res[]>([]);
  const [output, setOutput] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const job = useRef<{ cancel(): void } | null>(null);
  const total = isDh ? 8 : 10;

  const run = async () => {
    setBusy(true);
    setResults([]);
    setOutput(null);
    const j = runWorker<{ results: Res[]; output: string | null }>(
      workerSource(isDh ? DH_TESTS : RSA_TESTS),
      { src, exports: isDh ? DH_EXPORTS : RSA_EXPORTS, extra: isDh ? { a: params.a, b: params.b } : {} },
      isDh ? 15_000 : 30_000,
      (d) => setResults(d as Res[]),
    );
    job.current = j;
    try {
      const r = await j.promise;
      setResults(r.results);
      setOutput(r.output);
      const passed = r.results.filter((x) => x.ok).length;
      setCode({ passed, total: r.results.length });
      log(`Kod: ${passed}/${r.results.length} test o'tdi`, passed === r.results.length ? "s" : "w");
    } catch (e) {
      setCode({ passed: 0, total });
      setResults((rs) => [...rs, { name: "Bajarish", ok: false, msg: (e as Error).message + " (cheksiz sikl bo'lishi mumkin)" }]);
      log(`Kod: ${(e as Error).message}`, "e");
    }
    job.current = null;
    setBusy(false);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const t = e.currentTarget;
      const { selectionStart: s, selectionEnd: en } = t;
      const v = src.slice(0, s) + "  " + src.slice(en);
      setSrc(v);
      requestAnimationFrame(() => (t.selectionStart = t.selectionEnd = s + 2));
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (!busy) run();
    }
  };

  const passed = results.filter((r) => r.ok).length;
  return (
    <div className="tool-wrap" style={{ maxWidth: 1000 }}>
      <div className="card">
        <h4>
          ⌨ Kod konsoli · JavaScript <span className="pill">{isDh ? "T4-04" : "T4-09"}</span>
        </h4>
        <p className="note">Kod brauzerdagi alohida oqimda (Web Worker) testlar bilan bajariladi. Ctrl+Enter — ishga tushirish.</p>
        <textarea className="code-editor" value={src} onChange={(e) => setSrc(e.target.value)} onKeyDown={onKey} spellCheck={false} />
        <div className="actions">
          <button className="btn primary" onClick={run} disabled={busy}>{busy ? "⏳ Bajarilmoqda…" : "▶ Ishga tushirish"}</button>
          {busy && <button className="btn" onClick={() => job.current?.cancel()}>■ To'xtatish</button>}
          <button className="btn ghost" onClick={() => confirm("Shablonni qayta tiklaysizmi? Kodingiz o'chadi.") && setSrc(isDh ? DH_TEMPLATE : RSA_TEMPLATE)}>⟲ Shablon</button>
        </div>
      </div>
      {results.length > 0 && (
        <div className="card">
          <h4>
            Testlar: {passed}/{total} {passed === total && <span className="pill ok">✔ hammasi o'tdi</span>}
          </h4>
          <table className="grid">
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td style={{ width: 28 }}>{r.ok ? <span className="ok-txt">✔</span> : <span className="bad-txt">✗</span>}</td>
                  <td>
                    {r.name}
                    {r.msg && <div className="bad-txt mono" style={{ fontSize: 12 }}>{r.msg}</div>}
                  </td>
                  <td className="mono dim" style={{ width: 80 }}>{r.ms !== undefined ? `${r.ms.toFixed(0)} ms` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {output && <div className="out" style={{ marginTop: 10 }}>{output}</div>}
        </div>
      )}
    </div>
  );
}
