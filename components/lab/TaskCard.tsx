"use client";
import { useState } from "react";
import type { FieldDef, TaskDef } from "@/lib/tasks/types";
import { asArray } from "@/lib/tasks/check";
import { calcScore, EMPTY_TASK, useLab } from "@/lib/store/lab";
import { enqueue } from "@/lib/store/sync";

const DEVICE_NAMES: Record<string, string> = {
  "power-table": "Tez daraja jadvali",
  "mod-ring": "Modul doirasi",
  "dh-scene": "Alisa · kanal · Bob",
  "dlog-scanner": "Diskret logarifm skaneri",
  "prime-test": "Tublik testi",
  "euclid-table": "Evklid jadvali",
  encoder: "Matn → bloklar",
  calc: "Kalkulyator",
  factorizer: "Faktorizator",
  "code-console": "Kod konsoli",
};
export const deviceName = (d: string) => DEVICE_NAMES[d] ?? d;

export function TaskCard({ task, params, topic, preview }: { task: TaskDef; params: unknown; topic: number; preview: boolean }) {
  const st = useLab((s) => s.tasks[task.id]) ?? EMPTY_TASK;
  const isOpen = useLab((s) => s.openTask === task.id);
  const device = useLab((s) => s.device);
  const { open, patch, setAnswer, setDevice, addLog } = useLab.getState();
  const [curStep, setCurStep] = useState<number | null>(null);

  const toggle = () => {
    if (isOpen) return open(null);
    open(task.id);
    setDevice(task.devices[0]);
  };

  const check = () => {
    const r = task.check(st.answers, params, st.work);
    const attempts = st.attempts + 1;
    if (r.ok) {
      const score = calcScore(task.maxScore, st.attempts, st.hint);
      patch(task.id, { attempts, done: true, score, bad: [], feedback: { kind: "ok", text: `✔ To'g'ri! ${score} ball.` } });
      addLog(`T4-${String(task.n).padStart(2, "0")} ✔ yechildi: ${score} ball`, "s");
    } else {
      patch(task.id, { attempts, bad: r.bad, feedback: { kind: "err", text: "✗ " + r.message } });
      addLog(`T4-${String(task.n).padStart(2, "0")} ✗ ${attempts}-urinish`, "e");
    }
    if (!preview) {
      enqueue({
        topic,
        taskId: task.id,
        status: r.ok ? "done" : "started",
        score: r.ok ? calcScore(task.maxScore, st.attempts, st.hint) : 0,
        attempts,
        answer: st.answers,
        params,
      });
    }
  };

  const hint = () => {
    if (!st.hint && !st.done && !confirm("Maslahatdan foydalansangiz ball 20% ga kamayadi. Davom etasizmi?")) return;
    patch(task.id, { hint: true, feedback: { kind: "hint", text: "💡 " + task.hint } });
  };

  const fields = task.fields(params);
  const chips = task.chips(params);

  return (
    <div className={"task" + (isOpen ? " open active" : "") + (st.done ? " done" : "")}>
      <button className="task-head" onClick={toggle} aria-expanded={isOpen}>
        <span className="st">{st.done ? "✓" : task.n}</span>
        <span className="task-title">{task.title}</span>
        <span className="pts">{st.done ? `${st.score}/${task.maxScore}` : `${task.maxScore} ball`}</span>
      </button>
      {isOpen && (
        <div className="task-body">
          <p className="goal">{task.goal}</p>
          <div className="label">Sizning variantingiz</div>
          <div className="params">
            {chips.map((c, i) => (
              <span key={i} className={"chip" + (c.tone && c.tone !== "plain" ? " " + c.tone : "")}>
                {c.label} = {c.value}
              </span>
            ))}
          </div>

          <div className="label">Bajarish ketma-ketligi</div>
          <ol className="steps">
            {task.steps.map((s, i) => (
              <li
                key={i}
                className={curStep === i ? "cur" : ""}
                onClick={() => {
                  setCurStep(i);
                  if (s.device) setDevice(s.device);
                }}
              >
                <span>
                  {s.text}
                  {s.device && (
                    <>
                      <br />
                      <span className="dev">{device === s.device ? "◉ " : "→ "}{deviceName(s.device)}</span>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ol>

          {fields.length > 0 && <div className="label">Javob</div>}
          <div className="answers">
            {fields.map((f) => (
              <Field
                key={f.key}
                f={f}
                value={st.answers[f.key]}
                state={st.bad.includes(f.key) ? "bad" : st.done ? "good" : ""}
                disabled={st.done}
                onChange={(v) => setAnswer(task.id, f.key, v)}
              />
            ))}
          </div>
          <div className="actions">
            <button className="btn primary" onClick={check} disabled={st.done}>
              Tekshirish
            </button>
            <button className="btn ghost" onClick={hint}>
              💡 Maslahat
            </button>
          </div>
          {st.feedback && <div className={"feedback show " + st.feedback.kind}>{st.feedback.text}</div>}
          <p className="attempts">
            {st.done
              ? `✔ Bajarilgan — ${st.score} ball (${st.attempts} urinish${st.hint ? ", maslahat bilan" : ""})`
              : st.attempts
                ? `Urinishlar: ${st.attempts}. Har xato urinish −10% (eng kami 50%).`
                : "Birinchi urinishda to'g'ri javob — to'liq ball."}
          </p>
        </div>
      )}
    </div>
  );
}

function Field({ f, value, state, disabled, onChange }: { f: FieldDef; value: string | string[] | undefined; state: string; disabled: boolean; onChange: (v: string | string[]) => void }) {
  const cls = "field" + (f.wide ? " wide" : "");
  if (f.kind === "select") {
    return (
      <div className={cls}>
        <label>{f.label}</label>
        <select className={state} value={(value as string) ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          <option value="">— tanlang —</option>
          {f.options!.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    );
  }
  if (f.kind === "multi") {
    const sel = asArray(value);
    return (
      <div className={cls}>
        <label>{f.label}</label>
        <div className={"multi " + state}>
          {f.options!.map((o) => (
            <label key={o.value}>
              <input
                type="checkbox"
                disabled={disabled}
                checked={sel.includes(o.value)}
                onChange={(e) => onChange(e.target.checked ? [...sel, o.value] : sel.filter((x) => x !== o.value))}
              />
              {o.label}
            </label>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={cls}>
      <label>{f.label}</label>
      <input
        className={state}
        value={(value as string) ?? ""}
        placeholder={f.placeholder}
        disabled={disabled}
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
