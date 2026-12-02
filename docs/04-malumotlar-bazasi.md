# 4. Ma'lumotlar bazasi

Dvijok: **Turso Database** (Rust'dagi SQLite), fayl: `data/kriptolab.db`.
Sxema standart SQL da yozilgan (PostgreSQL ga ko'chirish mumkin: `INTEGER PRIMARY KEY` →
`BIGSERIAL`, `TEXT` vaqt → `TIMESTAMPTZ`).

## 4.1. ER diagramma

```
teachers 1 ──── * rooms 1 ──── * students 1 ──── * progress
    │                              │
    └──────── * sessions * ────────┘        login_attempts (mustaqil)
```

## 4.2. Sxema (`lib/db/schema.sql`)

```sql
CREATE TABLE teachers (
  id            INTEGER PRIMARY KEY,
  full_name     TEXT NOT NULL,
  login         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,                 -- Argon2id
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE rooms (
  id            INTEGER PRIMARY KEY,
  teacher_id    INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,                 -- masalan "KI-22-01"
  student_count INTEGER NOT NULL CHECK (student_count BETWEEN 1 AND 60),
  open_topics   TEXT NOT NULL DEFAULT '[4]',   -- JSON: ochiq mavzular
  is_open       INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE students (
  id               INTEGER PRIMARY KEY,
  room_id          INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  number           INTEGER NOT NULL,           -- 1..N, ekranda "Talaba 07"
  display_name     TEXT,                       -- birinchi kirishda kiritiladi
  initial_password TEXT,                       -- status='new' bo'lganda, keyin NULL
  pin              TEXT,                       -- OCHIQ MATN (talab bo'yicha)
  status           TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','active')),
  activated_at     TEXT,
  last_seen_at     TEXT,
  current_topic    INTEGER,                    -- heartbeat orqali yangilanadi
  current_task     TEXT,
  current_step     INTEGER,
  focus            INTEGER NOT NULL DEFAULT 1, -- 1 = sahifa fokusda
  UNIQUE (room_id, number)
);

CREATE TABLE sessions (
  token_hash  TEXT PRIMARY KEY,                -- SHA-256(token)
  role        TEXT NOT NULL CHECK (role IN ('teacher','student')),
  teacher_id  INTEGER REFERENCES teachers(id) ON DELETE CASCADE,
  student_id  INTEGER REFERENCES students(id) ON DELETE CASCADE,
  expires_at  TEXT NOT NULL
);

CREATE TABLE progress (
  student_id  INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  topic       INTEGER NOT NULL,                -- 1..6
  task_id     TEXT NOT NULL,                   -- "t4-05"
  status      TEXT NOT NULL CHECK (status IN ('started','done')),
  score       INTEGER NOT NULL DEFAULT 0,
  attempts    INTEGER NOT NULL DEFAULT 0,
  answer      TEXT,                            -- JSON, oxirgi yuborilgan javob
  params      TEXT,                            -- JSON, talabaga xos parametrlar
  updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (student_id, task_id)
);

CREATE TABLE login_attempts (
  key        TEXT PRIMARY KEY,                 -- "student:42" yoki "ip:1.2.3.4"
  fails      INTEGER NOT NULL DEFAULT 0,
  blocked_until TEXT
);

CREATE TABLE events (                         -- monitoring (07-monitoring.md)
  id          INTEGER PRIMARY KEY,             -- o'qituvchi "since" kursori
  room_id     INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  student_id  INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  seq         INTEGER NOT NULL,                -- klient tartib raqami (dublikatlarga qarshi)
  type        TEXT NOT NULL,                   -- 'task.check', 'focus.away', ...
  topic       INTEGER,
  task_id     TEXT,
  data        TEXT,                            -- JSON
  client_ts   TEXT NOT NULL,                   -- talaba qurilmasidagi vaqt
  server_ts   TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (student_id, seq)
);

CREATE TABLE messages (                       -- o'qituvchi → talaba (ixtiyoriy)
  id          INTEGER PRIMARY KEY,
  room_id     INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  student_id  INTEGER REFERENCES students(id) ON DELETE CASCADE,  -- NULL = butun guruh
  text        TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  read_at     TEXT
);

CREATE INDEX idx_events_room ON events(room_id, id);
CREATE INDEX idx_events_student ON events(student_id, id);
CREATE INDEX idx_students_room ON students(room_id);
CREATE INDEX idx_progress_topic ON progress(student_id, topic);
```

## 4.3. Asosiy yozuv amallari

| Amal | SQL (soddalashtirilgan) |
|------|------|
| Room yaratish | Tranzaksiya: `INSERT rooms` → N marta `INSERT students(number, initial_password)` |
| Birinchi kirish | `UPDATE students SET pin=?, display_name=?, initial_password=NULL, status='active', activated_at=now WHERE id=? AND status='new' AND initial_password=?` (1 qator o'zgarmasa → xato) |
| PIN tiklash | `UPDATE students SET pin=NULL, initial_password=?, status='new' ...` + shu talaba sessiyalarini o'chirish |
| Natija yozish | `INSERT ... ON CONFLICT(student_id, task_id) DO UPDATE SET status=..., score=max(score, excluded.score), attempts=..., answer=..., updated_at=now` |

| Hodisalar paketi | Tranzaksiya: `INSERT OR IGNORE INTO events (...)` × k (takror `seq` o'tkazib yuboriladi) |
| Heartbeat | `UPDATE students SET last_seen_at=now, current_topic=?, current_task=?, current_step=?, focus=? WHERE id=?` |
| Monitoring so'rovi | `SELECT ... FROM events WHERE room_id=? AND id>? ORDER BY id LIMIT 500` + `SELECT` holat ustunlari `FROM students WHERE room_id=?` |

Ball hech qachon kamaymaydi (`max`), `done` holati `started` ga qaytmaydi.
