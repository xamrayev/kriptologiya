"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export function TeacherAuth() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [f, setF] = useState({ fullName: "", login: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form
      method="post"
      className="form card"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          if (mode === "login") await api("/api/auth/teacher/login", { login: f.login, password: f.password });
          else await api("/api/auth/teacher/register", f);
          location.reload();
        } catch (er) {
          setError((er as Error).message);
          setBusy(false);
        }
      }}
    >
      <div className="row">
        <button type="button" className={"btn" + (mode === "login" ? " primary" : "")} onClick={() => setMode("login")}>Kirish</button>
        <button type="button" className={"btn" + (mode === "register" ? " primary" : "")} onClick={() => setMode("register")}>Ro'yxatdan o'tish</button>
      </div>
      {mode === "register" && (
        <div className="field">
          <label>F.I.Sh.</label>
          <input className="inp" value={f.fullName} onChange={set("fullName")} required />
        </div>
      )}
      <div className="field">
        <label>Login</label>
        <input className="inp" value={f.login} onChange={set("login")} autoComplete="username" required />
      </div>
      <div className="field">
        <label>Parol {mode === "register" && "(kamida 8 belgi)"}</label>
        <input className="inp" type="password" value={f.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} required />
      </div>
      {error && <div className="msg err">{error}</div>}
      <button className="btn primary" disabled={busy}>{mode === "login" ? "Kirish" : "Ro'yxatdan o'tish"}</button>
    </form>
  );
}
