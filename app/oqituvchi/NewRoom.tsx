"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export function NewRoom() {
  const [name, setName] = useState("");
  const [count, setCount] = useState("25");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      method="post"
      className="form card"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          const r = await api<{ id: number }>("/api/rooms", { name, studentCount: Number(count) });
          location.href = `/oqituvchi/${r.id}`;
        } catch (er) {
          setError((er as Error).message);
          setBusy(false);
        }
      }}
    >
      <div className="field">
        <label>Guruh nomi</label>
        <input className="inp" value={name} onChange={(e) => setName(e.target.value)} placeholder="KI-22-01" required />
      </div>
      <div className="field">
        <label>Talabalar soni (1–60)</label>
        <input className="inp" type="number" min={1} max={60} value={count} onChange={(e) => setCount(e.target.value)} required />
      </div>
      {error && <div className="msg err">{error}</div>}
      <button className="btn primary" disabled={busy}>Yaratish</button>
    </form>
  );
}
