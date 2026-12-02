# 6. Yo'l xaritasi

## 0-bosqich. Benchmark va karkas (1–2 kun)
- Next.js loyihasi, Tailwind, Zustand, papkalar tuzilmasi ([03-arxitektura.md](03-arxitektura.md#32-papkalar-tuzilmasi)).
- 2D (SVG) maket: [design/talaba-oynasi.html](../design/talaba-oynasi.html). Uni React komponentlarga ajratish.
- Turso Database drayverini Next.js server muhitida sinash; muammo bo'lsa zaxira adapter.
- **Qabul:** maketdagi DH sahnasi (T4-03) Next.js ichida bir xil ishlaydi.

## 1-bosqich. Baza, autentifikatsiya, guruhlar (2–3 kun)
- `schema.sql`, migratsiya, adapter, so'rovlar.
- O'qituvchi ro'yxati/kirishi (Argon2id), room yaratish, guruhlar ro'yxati.
- Talaba: guruh → akkaunt (dastlabki parol) → birinchi kirish (ism + PIN) → PIN bilan kirish.
- O'qituvchi room sahifasi: PIN lar ochiq, PIN tiklash, room yopish.
- **Qabul:** 25 kishilik room yaratilib, 3 talaba birinchi marta kiradi, o'qituvchi ularning PIN larini ko'radi, bittasini tiklaydi; urinish cheklovi ishlaydi.

## 2-bosqich. Mashg'ulot sahifasi va kripto kutubxona (2 kun)
- Tablar, nazariya paneli, topshiriqlar akkordeoni, qadam ↔ asbob bog'lanishi.
- `lib/crypto/*` (modPow, egcd, modInv, Miller-Rabin, DH, RSA, kodlash) + birlik testlar (Vitest).
- Seed asosidagi parametr generatori, `progress` yozish va offline navbat.
- **Qabul:** testlar o'tadi; topshiriq holati bazaga yoziladi va qayta kirganda tiklanadi.

## 3-bosqich. 4-mavzu laboratoriyasi va 10 topshiriq (5–7 kun)
- 16 ta asbob (SVG), asbobni yoritish, jurnal.
- T4-01 … T4-10: qadamlar, `params()`, `check()`, maslahatlar.
- Kod konsoli (CodeMirror + Worker) — T4-04, T4-09.
- **Qabul:** har topshiriq "oltin javob" bilan avtomatik test qilinadi (skript barcha 10 ta `check()` ni seed lar bo'yicha tekshiradi); sahifa ≤ 300 KB gzip; kuchsiz kompyuterda animatsiyalar silliq.

## 4-bosqich. O'qituvchi hisoboti va monitoring (3–4 kun)
- Progress matritsasi, CSV eksport, mavzularni ochish/yopish.
- Hodisalar navbati (talaba), `POST /api/events`, heartbeat (2-bosqichdayoq hodisalar yozila boshlaydi).
- Jonli doska, hodisalar lentasi, ogohlantirishlar, talaba tarixi, issiqlik xaritasi ([07-monitoring.md](07-monitoring.md)).
- Ixtiyoriy: o'qituvchidan talabaga xabar.
- **Qabul:** 25 ta simulyatsiya qilingan talaba (skript) bilan doska ≤ 5 s kechikishda yangilanadi; internet uzilib-tiklanganda hodisalar yo'qolmaydi va takrorlanmaydi; har ogohlantirish qoidasi test bilan tekshirilgan.
- Real guruhda pilot dars, kamchiliklar ro'yxati.

## Keyingi bosqichlar
Mavzu 5 (xesh), 6 (imzo/OpenSSL), keyin 1–3 — shu karkasga `content/mavzular/<n>/` va
`lab/devices/` qo'shish orqali.
