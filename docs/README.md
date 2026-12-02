# KriptoLab — "Kriptografiya usullari" fani uchun virtual amaliy laboratoriya

5-semestr, **faqat amaliy mashg'ulotlar** (6 mavzu × 2 soat). Birinchi bosqichda faqat
**4-mavzu** (Diffie-Hellman + RSA) to'liq quriladi; qolgan mavzular shu karkasga qo'shiladi.

## Hujjatlar

| # | Fayl | Mazmuni |
|---|------|---------|
| 1 | [01-talablar.md](01-talablar.md) | Funksional va nofunksional talablar, qarama-qarshi talablar bo'yicha qarorlar |
| 2 | [02-texnologiya-tanlovi.md](02-texnologiya-tanlovi.md) | 2D va 3D taqqoslash, dvijok tanlovi, Rust asosidagi SQLite |
| 3 | [03-arxitektura.md](03-arxitektura.md) | Klient/server chegarasi, API, autentifikatsiya, papkalar tuzilmasi |
| 4 | [04-malumotlar-bazasi.md](04-malumotlar-bazasi.md) | Jadvallar sxemasi (SQL) |
| 5 | [05-interfeys-va-oqimlar.md](05-interfeys-va-oqimlar.md) | Ekran maketi, o'qituvchi va talaba oqimlari |
| 6 | [mavzular/README.md](mavzular/README.md) | Topshiriqlar konsepsiyasi va 6 × 10 ta topshiriq jadvali |
| 7 | [mavzular/04-diffie-hellman-rsa.md](mavzular/04-diffie-hellman-rsa.md) | 4-mavzu: nazariya, 10 ta topshiriq, laboratoriya asboblari |
| 8 | [07-monitoring.md](07-monitoring.md) | O'qituvchi monitoringi: kim nima qildi, jonli doska, ogohlantirishlar |
| 9 | [06-yol-xaritasi.md](06-yol-xaritasi.md) | Bosqichlar va qabul mezonlari |

## Bir qarashda

```
┌──────────────────────────────────────────────────────────────────────┐
│  [1 Roli] [2 Kriptologiya] [3 Sezar/Vigenere] [4 DH+RSA] [5 Xesh] [6 Imzo] │  ← mavzu tablari
├───────────────────────┬──────────────────────────────────────────────┤
│  Topshiriqlar (1–10)  │                                              │
│  ▸ 1. Modul soati  ✔  │        2D kriptografik laboratoriya          │
│  ▾ 2. Tez daraja      │        (SVG: terminallar, kanal,             │
│     1) ...            │         qulf-kalit, Eva antennasi ...)       │
│     2) ...            │                                              │
│     [Tekshirish]      │                                              │
│  ▸ 3. ...             │                                              │
└───────────────────────┴──────────────────────────────────────────────┘
```

- **Hamma hisoblash brauzerda**: kriptografiya, tekshirish, vizualizatsiya.
- **Next.js server faqat ma'lumotlar bazasi bilan ishlaydi** (yozish va zarur o'qishlar).
- **Ma'lumotlar bazasi**: Rust'da yozilgan SQLite (Turso Database), bitta fayl.
- **Rollar**: admin (o'qituvchi) va guruh (talabalar). Talaba PIN kodlari o'qituvchiga ochiq ko'rinadi (talab bo'yicha).
- **Monitoring**: o'qituvchi har bir talaba qaysi topshiriq va qadamda ekanini, urinishlarini va ogohlantirishlarni jonli ko'radi.
