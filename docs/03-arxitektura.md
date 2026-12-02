# 3. Arxitektura

## 3.1. Klient / server chegarasi

```
 BRAUZER (hamma hisoblash)                                  NEXT.JS SERVER (faqat baza)
┌───────────────────────────────────────────────┐        ┌──────────────────────────────┐
│ UI (React)  ─ Tablar, nazariya, topshiriqlar   │        │ app/api/*  (Route Handlers)  │
│ Lab (SVG)   ─ 2D qurilmalar va animatsiyalar    │  JSON  │  ├ validatsiya (zod)          │
│ crypto/*    ─ BigInt: modpow, egcd, RSA, DH    │ ─────▶ │  ├ sessiya tekshiruvi         │
│ tasks/*     ─ parametr generatori + check()    │ ◀───── │  └ SQL (adapter)              │
│ Worker      ─ talaba kodini bajarish           │        │           │                  │
│ Zustand     ─ holat, offline navbat            │        │     data/kriptolab.db        │
└───────────────────────────────────────────────┘        │  (Turso Database, Rust)       │
                                                         └──────────────────────────────┘
```

**Qoida:** server hech qachon kriptografik hisob qilmaydi, javobni tekshirmaydi, ball
hisoblamaydi. U faqat: (1) foydalanuvchi va guruhlarni saqlaydi, (2) sessiyani tekshiradi,
(3) klient yuborgan natijani yozadi, (4) o'qituvchiga hisobot uchun o'qiydi.

## 3.2. Papkalar tuzilmasi

```
app/
  page.tsx                      # Bosh sahifa: guruhlar ro'yxati, "O'qituvchi" tugmasi
  guruh/[roomId]/page.tsx       # Guruh akkauntlari (dastlabki parol bilan)
  kirish/page.tsx               # Birinchi kirish (PIN o'rnatish) va PIN bilan kirish
  oqituvchi/
    royxat/page.tsx             # O'qituvchi ro'yxatdan o'tishi
    page.tsx                    # Room'lar, yangi room yaratish
    [roomId]/page.tsx           # Akkauntlar + PIN lar + progress jadvali
    [roomId]/monitoring/page.tsx        # Jonli doska + hodisalar lentasi + issiqlik xaritasi
    [roomId]/talaba/[studentId]/page.tsx # Talaba tarixi (vaqt chizig'i)
  lab/[mavzu]/page.tsx          # Mashg'ulot: tablar + topshiriqlar + laboratoriya
  api/
    auth/teacher/register/route.ts
    auth/teacher/login/route.ts
    auth/student/first-login/route.ts
    auth/student/login/route.ts
    auth/logout/route.ts
    rooms/route.ts              # GET ro'yxat, POST yaratish
    rooms/[id]/route.ts         # GET akkauntlar (ommaviy ko'rinish), PATCH yopish
    rooms/[id]/report/route.ts  # GET o'qituvchi hisoboti (PIN lar bilan)
    students/[id]/reset/route.ts
    progress/route.ts           # POST natija, GET o'z natijalari
components/
  layout/TopicTabs.tsx  TaskPanel.tsx  TaskCard.tsx  TheoryDrawer.tsx
  lab/LabStage.tsx  DeviceFrame.tsx
lab/devices/                    # Har bir asbob: Device.tsx (SVG) + meta.ts
lib/
  crypto/   modmath.ts  primes.ts  dh.ts  rsa.ts  encode.ts  rng.ts
  tasks/    types.ts  seed.ts  runner.worker.ts
  db/       adapter.ts  schema.sql  migrate.ts  queries.ts
  auth/     session.ts  argon.ts
  store/    lab.ts  progress.ts
  telemetry/ queue.ts  heartbeat.ts  alerts.ts   # hodisalar navbati; ogohlantirish qoidalari (o'qituvchi brauzerida)
content/
  mavzular/04/  nazariya.mdx  tasks.ts
data/kriptolab.db                # .gitignore da
```

## 3.3. API (barcha so'rov/javoblar JSON)

| Metod va yo'l | Kim | Kirish | Javob |
|---------------|-----|--------|-------|
| `POST /api/auth/teacher/register` | hamma | `fullName, login, password` | `teacher` + sessiya cookie |
| `POST /api/auth/teacher/login` | hamma | `login, password` | sessiya cookie |
| `GET /api/rooms` | hamma | — | `[{id, name, teacherName, studentCount, freeCount}]` (faqat ochiq room'lar) |
| `POST /api/rooms` | o'qituvchi | `name, studentCount (1–60)` | room + yaratilgan akkauntlar |
| `GET /api/rooms/:id` | hamma | — | `[{id, number, status, initialPassword \| null, displayName}]` — dastlabki parol faqat `status = 'new'` bo'lsa |
| `POST /api/auth/student/first-login` | hamma | `studentId, initialPassword, pin, displayName` | sessiya cookie |
| `POST /api/auth/student/login` | hamma | `studentId, pin` | sessiya cookie |
| `GET /api/rooms/:id/report` | room egasi | — | akkauntlar (**PIN ochiq**) + progress matritsasi |
| `POST /api/students/:id/reset` | room egasi | — | yangi dastlabki parol, PIN o'chiriladi |
| `POST /api/progress` | talaba | `topic, taskId, status, score, attempts, answer, params` | `ok` |
| `GET /api/progress?topic=4` | talaba | — | o'z natijalari (qayta kirganda tiklash) |
| `POST /api/events` | talaba | `[{seq, clientTs, type, topic, taskId, data}]` (paket, ≤ 50 ta) | `ok` |
| `POST /api/heartbeat` | talaba | `topic, taskId, step, focus` | o'qituvchidan kelgan yangi xabarlar |
| `GET /api/rooms/:id/monitor?since=<eventId>` | room egasi | — | yangi hodisalar + barcha talabalar holati |
| `GET /api/rooms/:id/students/:sid/events` | room egasi | — | talabaning to'liq hodisalar tarixi |
| `POST /api/rooms/:id/messages` | room egasi | `studentId \| null, text` | `ok` (ixtiyoriy) |

Validatsiya: `zod`. Xatolar: `{error: "matn o'zbekcha"}` + mos HTTP kod.

## 3.4. Sessiya va himoya

- Sessiya: 32 bayt tasodifiy token, `httpOnly; SameSite=Lax; Secure` cookie, bazada `sessions`
  jadvalida (`token_hash = SHA-256(token)`), muddati: o'qituvchi 7 kun, talaba 12 soat.
- O'qituvchi paroli: Argon2id. Talaba PIN: ochiq matn (talab, [01-talablar.md](01-talablar.md#15-pin-kodlar-haqida-ogohlantirish)).
- Urinish cheklovi: `login_attempts` (akkaunt + IP), 5 xato → 60 s blok.
- Dastlabki parol: 6 xonali, `crypto.randomInt` bilan; birinchi kirishdan keyin `NULL` qilinadi.
- CSRF: faqat JSON `POST`, `SameSite=Lax` + `Origin` sarlavhasini tekshirish.

## 3.5. Topshiriq modeli (klientda)

```ts
interface Task {
  id: string;                    // "t4-05"
  title: string;
  goal: string;
  steps: Step[];                 // bajarish ketma-ketligi
  device: DeviceId[];            // laboratoriyada yoritiladigan asboblar
  params(seed: number): Params;  // talabaga xos parametrlar
  check(answer: Answer, p: Params): { ok: boolean; hint?: string };
  maxScore: number;
}
interface Step { text: string; device?: DeviceId; action?: LabAction }
```

- `seed = hash(studentId + taskId)` → `lib/crypto/rng.ts` (deterministik PRNG). Talaba qayta
  kirsa ham parametrlar o'zgarmaydi; o'qituvchi hisobotda `params` ni ko'radi.
- Natija avval `localStorage` dagi navbatga yoziladi, keyin `POST /api/progress` ga yuboriladi;
  internet uzilsa, ulanganda qayta yuboriladi.
- Kod topshiriqlari: talaba kodi Web Worker da, 3 s vaqt chegarasi bilan; `check()` test
  holatlarini worker ichida chaqiradi.
