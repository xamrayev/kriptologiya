# KriptoLab

"Kriptografiya usullari" fani uchun virtual amaliy laboratoriya (5-semestr). Spetsifikatsiya:
[docs/README.md](docs/README.md). Hozir **4-mavzu (Diffie-Hellman va RSA)** to'liq ishlaydi: 10 ta
amaliy topshiriq, 10 ta laboratoriya asbobi, o'qituvchi paneli.

## Ishga tushirish

```bash
npm install
npm run dev          # http://localhost:3000
# yoki ishlab chiqarish rejimi
npm run build && npm start
```

Ma'lumotlar bazasi (Turso Database — Rust'dagi SQLite) birinchi so'rovda `data/kriptolab.db`
fayliga avtomatik yaratiladi. Boshqa joy: `KRIPTOLAB_DB=/yo'l/baza.db npm start`.

## Tekshiruvlar

```bash
npm test             # kripto kutubxona + 10 topshiriqning "oltin javob" testlari (25 seed)
npm run typecheck
```

## Foydalanish

1. **O'qituvchi:** `/oqituvchi` → ro'yxatdan o'tish → "Yangi guruh" (nomi, talabalar soni).
   Guruh sahifasida akkauntlar, dastlabki parollar, PIN lar (ochiq), progress matritsasi, CSV,
   PIN ni tiklash. "4-mavzuni ko'rish" — laboratoriyani natija yozmasdan sinab ko'rish.
2. **Talaba:** bosh sahifa → guruh → akkaunt → dastlabki parol + ism + PIN → `/lab/4`.
   Keyingi safar: guruh → akkaunt → PIN.

## Tuzilma

```
app/                      sahifalar va API (server faqat baza bilan ishlaydi)
components/lab/           laboratoriya oynasi, topshiriq kartasi, asboblar (devices/)
content/mavzular/04/      10 ta topshiriq (params/check/golden), kod testlari, nazariya
lib/crypto/               modPow, Evklid, Miller-Rabin, DH (RFC 3526), RSA, kodlash, PRNG
lib/tasks/                topshiriq turlari, tekshiruv yordamchilari, seed
lib/db/, lib/auth/        baza adapteri, sxema, sessiya, urinishlarni cheklash
tests/                    Vitest
```
