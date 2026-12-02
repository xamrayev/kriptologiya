// KriptoChat serveri: kutubxonasiz Node.js. Ishga tushirish: node server.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { METHODS, checkKey, encrypt, normalize, publicPart, shownKey } from "./public/ciphers.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, "public");
const DATA = process.env.DATA_FILE ?? path.join(ROOT, "data.json");
const PORT = Number(process.env.PORT ?? 3000);

/* ------------------------------ ma'lumotlar ------------------------------ */
// users: { nick: { token, score, solved, lastSeen } }, messages: [...]
let db = { users: {}, messages: [], nextId: 1 };
try {
  db = JSON.parse(fs.readFileSync(DATA, "utf8"));
} catch {}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFile(DATA + ".tmp", JSON.stringify(db), (err) => {
      if (!err) fs.rename(DATA + ".tmp", DATA, () => {});
    });
  }, 300);
}

const ONLINE_MS = 15_000;
const userByToken = (t) => Object.entries(db.users).find(([, u]) => u.token === t)?.[0] ?? null;

/** Xabarni ko'ruvchiga moslab tayyorlash: ochiq matn va yashirin kalit begonaga berilmaydi. */
function view(m, me) {
  const mine = m.from === me;
  const base = {
    id: m.id, from: m.from, to: m.to, method: m.method, cipher: m.cipher, keyShown: m.keyShown,
    created: m.created, solved: m.solved, attempts: m.attempts, points: m.points,
  };
  if (mine) return { ...base, plain: m.plain, key: m.key };
  return {
    ...base,
    plain: m.solved ? m.plain : null,
    key: m.keyShown ? shownKey(m.method, m.key) : publicPart(m.method, m.key),
  };
}

function state(me) {
  const now = Date.now();
  const users = Object.entries(db.users)
    .map(([nick, u]) => ({ nick, score: u.score, solved: u.solved, online: now - u.lastSeen < ONLINE_MS }))
    .sort((a, b) => b.score - a.score || a.nick.localeCompare(b.nick));
  const messages = db.messages.filter((m) => m.from === me || m.to === me).map((m) => view(m, me));
  return { me, users, messages };
}

/* ------------------------------ marshrutlar ------------------------------ */
const NICK_RE = /^[\p{L}\p{N}_.\- ]{2,20}$/u;

const routes = {
  "POST /api/join"(body) {
    const nick = String(body.nick ?? "").trim().replace(/\s+/g, " ");
    if (!NICK_RE.test(nick)) return [400, { error: "Nik 2–20 belgi: harf, raqam, _ . -" }];
    const u = db.users[nick];
    if (u && u.token !== body.token) return [409, { error: "Bu nik band. Boshqa nik tanlang." }];
    if (!u) db.users[nick] = { token: crypto.randomBytes(16).toString("hex"), score: 0, solved: 0, lastSeen: Date.now() };
    save();
    return [200, { nick, token: db.users[nick].token }];
  },

  "GET /api/state"(_b, me) {
    return [200, state(me)];
  },

  "POST /api/send"(body, me) {
    const { to, method, key, keyShown } = body;
    const text = String(body.text ?? "").trim();
    if (!db.users[to]) return [400, { error: "Qabul qiluvchi topilmadi." }];
    if (to === me) return [400, { error: "O'zingizga yubora olmaysiz." }];
    if (!METHODS[method]) return [400, { error: "Noma'lum usul." }];
    if (!text || text.length > 300) return [400, { error: "Xabar 1–300 belgi bo'lsin." }];
    if (!/[A-Za-z]/.test(text)) return [400, { error: "Xabarda kamida bitta lotin harfi bo'lsin." }];
    const err = checkKey(method, key ?? {});
    if (err) return [400, { error: err }];
    const m = {
      id: db.nextId++, from: me, to, method, key, keyShown: !!keyShown, plain: text,
      cipher: encrypt(method, text, key), created: Date.now(), solved: false, attempts: 0, points: 0,
    };
    db.messages.push(m);
    save();
    return [200, { ok: true, id: m.id }];
  },

  "POST /api/solve"(body, me) {
    const m = db.messages.find((x) => x.id === Number(body.id));
    if (!m || m.to !== me) return [404, { error: "Xabar topilmadi." }];
    if (m.solved) return [200, { ok: true, already: true, points: m.points }];
    const ok = normalize(body.answer ?? "") === normalize(m.plain) && normalize(m.plain) !== "";
    if (!ok) {
      m.attempts++;
      save();
      return [200, { ok: false, attempts: m.attempts }];
    }
    const [shown, hidden] = METHODS[m.method].points;
    const pts = Math.max(1, (m.keyShown ? shown : hidden) - m.attempts);
    m.solved = true;
    m.points = pts;
    m.solvedAt = Date.now();
    db.users[me].score += pts;
    db.users[me].solved += 1;
    save();
    return [200, { ok: true, points: pts }];
  },
};

/* -------------------------------- server -------------------------------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml" };

function send(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(obj));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) {
    const handler = routes[`${req.method} ${url.pathname}`];
    if (!handler) return send(res, 404, { error: "Topilmadi" });
    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 20_000) req.destroy();
    });
    req.on("end", () => {
      let body = {};
      try {
        body = raw ? JSON.parse(raw) : {};
      } catch {
        return send(res, 400, { error: "JSON xato" });
      }
      let me = null;
      if (url.pathname !== "/api/join") {
        me = userByToken(req.headers["x-token"]);
        if (!me) return send(res, 401, { error: "Qaytadan kiring." });
        db.users[me].lastSeen = Date.now();
      }
      try {
        const [code, data] = handler(body, me);
        send(res, code, data);
      } catch (e) {
        console.error(e);
        send(res, 500, { error: "Server xatosi" });
      }
    });
    return;
  }
  // statik fayllar
  let rel;
  try {
    rel = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  } catch {
    return send(res, 400, { error: "Xato manzil" });
  }
  const file = path.join(PUBLIC, path.normalize(rel));
  if (!file.startsWith(PUBLIC + path.sep)) return send(res, 403, { error: "Taqiqlangan" });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: "Topilmadi" });
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`KriptoChat ishga tushdi:`);
  console.log(`  bu kompyuterda:  http://localhost:${PORT}`);
  for (const i of Object.values(os.networkInterfaces()).flat())
    if (i && i.family === "IPv4" && !i.internal) console.log(`  sinf tarmog'ida: http://${i.address}:${PORT}`);
});
