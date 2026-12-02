"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import type { PublicAccount } from "@/lib/db/queries";

const num = (n: number) => String(n).padStart(2, "0");

export function AccountList({ accounts }: { accounts: PublicAccount[] }) {
  const [sel, setSel] = useState<PublicAccount | null>(null);
  return (
    <div className="two">
      <table className="list">
        <thead>
          <tr>
            <th>Akkaunt</th>
            <th>Holat</th>
            <th>Dastlabki parol</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {accounts.map((a) => (
            <tr key={a.id} style={sel?.id === a.id ? { background: "var(--panel2)" } : undefined}>
              <td>Talaba {num(a.number)}</td>
              <td>{a.status === "active" ? <span className="pill ok">● band ({a.displayName})</span> : <span className="pill">○ yangi</span>}</td>
              <td className="mono">{a.initialPassword ?? "—"}</td>
              <td>
                <button className={"btn" + (sel?.id === a.id ? " primary" : "")} onClick={() => setSel(a)}>
                  {a.status === "active" ? "PIN bilan kirish" : "Birinchi kirish"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>{sel && (sel.status === "new" ? <FirstLogin key={sel.id} acc={sel} /> : <PinLogin key={sel.id} acc={sel} />)}</div>
    </div>
  );
}

function FirstLogin({ acc }: { acc: PublicAccount }) {
  const [f, setF] = useState({ initialPassword: "", displayName: "", pin: "", pin2: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form
      method="post"
      className="form card"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        if (f.pin !== f.pin2) return setError("PIN kodlar mos emas.");
        setBusy(true);
        try {
          await api("/api/auth/student/first-login", { studentId: acc.id, initialPassword: f.initialPassword, displayName: f.displayName, pin: f.pin });
          location.href = "/lab/4";
        } catch (er) {
          setError((er as Error).message);
          setBusy(false);
        }
      }}
    >
      <h4>Talaba {num(acc.number)} · birinchi kirish</h4>
      <div className="field">
        <label>Dastlabki parol</label>
        <input className="inp" inputMode="numeric" value={f.initialPassword} onChange={set("initialPassword")} required />
      </div>
      <div className="field">
        <label>Ism-familiya</label>
        <input className="inp" value={f.displayName} onChange={set("displayName")} placeholder="Aliyev Sardor" required />
      </div>
      <div className="row">
        <div className="field">
          <label>Yangi PIN (4–6 raqam)</label>
          <input className="inp" type="password" inputMode="numeric" value={f.pin} onChange={set("pin")} pattern="\d{4,6}" required />
        </div>
        <div className="field">
          <label>PIN ni takrorlang</label>
          <input className="inp" type="password" inputMode="numeric" value={f.pin2} onChange={set("pin2")} pattern="\d{4,6}" required />
        </div>
      </div>
      <div className="msg warn">⚠ PIN kodingiz o'qituvchiga ko'rinadi. Uni boshqa joyda ishlatmang.</div>
      <div className="msg ok">ℹ Darsdagi harakatlaringiz (topshiriqlar, urinishlar) o'qituvchiga ko'rinadi.</div>
      {error && <div className="msg err">{error}</div>}
      <button className="btn primary" disabled={busy}>Kirish</button>
    </form>
  );
}

function PinLogin({ acc }: { acc: PublicAccount }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      method="post"
      className="form card"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
          await api("/api/auth/student/login", { studentId: acc.id, pin });
          location.href = "/lab/4";
        } catch (er) {
          setError((er as Error).message);
          setBusy(false);
        }
      }}
    >
      <h4>
        Talaba {num(acc.number)} · {acc.displayName}
      </h4>
      <div className="field">
        <label>PIN</label>
        <input className="inp" type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus required />
      </div>
      {error && <div className="msg err">{error}</div>}
      <button className="btn primary" disabled={busy}>Kirish</button>
    </form>
  );
}
