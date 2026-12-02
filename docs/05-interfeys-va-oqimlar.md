# 5. Interfeys va foydalanuvchi oqimlari

## 5.1. Mashg'ulot ekrani (`/lab/4`)

```
┌────────────────────────────────────────────────────────────────────────────────┐
│ KriptoLab   [1 Roli][2 Kriptologiya][3 Klassik][■4 DH + RSA][5 Xesh][6 Imzo]  Talaba 07 ▾ │
├──────────────────────────┬─────────────────────────────────────────────────────┤
│ 📖 Nazariya (ochish)      │  ┌─ Asboblar: [Modul soati][Daraja mashinasi][...]─┐ │
│ Progress ██████░░░░ 6/10  │  │                                                │ │
│                          │  │   Alisa 🖥 ═══════ kanal ═══════ 🖥 Bob          │ │
│ ✔ 1. Modul soati          │  │               📡 Eva                           │ │
│ ✔ 2. Tez daraja           │  │                                                │ │
│ ▾ 3. Primitiv ildiz       │  │   [Html overlay: A = 8, B = 19, K = ?]          │ │
│   Maqsad: ...             │  └────────────────────────────────────────────────┘ │
│   ① Modul soatini oching  │  Jurnal: Alisa → Bob: A = 8                         │
│   ② p = 23 ni o'rnating ◀ │                                                     │
│   ③ ...                   │  [▶ Qadam] [⟲ Qayta] [Tezlik ▾]                     │
│   Javob: [____] [Tekshir] │                                                     │
│   💡 Maslahat             │                                                     │
│ ○ 4. Rang aralashtirish   │                                                     │
│ ...                       │                                                     │
└──────────────────────────┴─────────────────────────────────────────────────────┘
      ~32% kenglik                         ~68% kenglik
```

- **Yuqori tablar**: 6 ta mavzu; yopiq mavzu kulrang, "tez orada" yozuvi bilan.
- **Chap panel**: nazariya tugmasi, progress, 10 ta topshiriq akkordeoni. Joriy qadam
  belgilanadi (◀), qadam bosilganda o'ng tomonda tegishli asbob kamera bilan yaqinlashtiriladi.
- **O'ng panel**: yuqorida asboblar paneli, markazda sahna, pastda jurnal (aloqa kanalidagi
  xabarlar logi) va boshqaruv tugmalari.
- Kichik ekran (< 1024 px): chap panel ustida, laboratoriya pastda; telefonda 2D rejim.

## 5.2. O'qituvchi oqimi

```
Bosh sahifa → "O'qituvchi" → Ro'yxatdan o'tish (F.I.Sh., login, parol)
  → O'qituvchi paneli → "Yangi room": nomi = "KI-22-01", talabalar soni = 25
  → Tizim 25 ta akkaunt yaratadi:  Talaba 01 … Talaba 25, har biriga 6 xonali dastlabki parol
  → Room sahifasi:
      ┌────┬──────────────┬──────────┬───────────────┬──────┬──────────┐
      │ №  │ Ism          │ Holat    │ Dastlabki par.│ PIN  │ Progress │
      ├────┼──────────────┼──────────┼───────────────┼──────┼──────────┤
      │ 01 │ Aliyev Sardor│ faol     │ —             │ 4821 │ 6/10     │
      │ 02 │ —            │ yangi    │ 530 917       │ —    │ 0/10     │
      └────┴──────────────┴──────────┴───────────────┴──────┴──────────┘
      [PIN ni tiklash] [Mavzularni ochish/yopish] [CSV] [Room ni yopish]
  → Progress matritsasi: qator = talaba, ustun = topshiriq 1..10, katakda ball (rangli).
  → "Monitoring" tugmasi: jonli doska (har talaba qaysi topshiriq/qadamda, holati,
     ogohlantirishlar), hodisalar lentasi, talaba tarixi — batafsil: 07-monitoring.md
```

## 5.3. Talaba oqimi

```
Bosh sahifa: mavjud guruhlar kartochkalari (nomi, o'qituvchi, bo'sh joylar)
  → Guruhni tanlash → akkauntlar ro'yxati:
       Talaba 01  ● band (Aliyev S.)            [PIN bilan kirish]
       Talaba 02  ○ yangi  dastlabki parol: 530917   [Birinchi kirish]
  → Birinchi kirish: dastlabki parol → ism-familiya → yangi PIN (4–6 raqam) ×2
       ⚠ "PIN kodingiz o'qituvchiga ko'rinadi. Boshqa joyda ishlatmang."
       ℹ "Darsdagi harakatlaringiz (topshiriqlar, urinishlar, oynadan chiqish) o'qituvchiga ko'rinadi."
  → /lab/4 ga o'tadi
Keyingi safar: guruh → o'z akkaunti → PIN → /lab/4 (progress bazadan tiklanadi)
```

## 5.4. Holatlar va xabarlar (o'zbekcha)

| Holat | Xabar |
|-------|-------|
| Noto'g'ri dastlabki parol | "Dastlabki parol noto'g'ri. O'qituvchingizdan so'rang." |
| Akkaunt allaqachon band | "Bu akkaunt band. PIN bilan kiring." |
| 5 ta xato urinish | "Juda ko'p urinish. 1 daqiqadan so'ng qayta urinib ko'ring." |
| Internet yo'q | "Natija saqlandi va internet tiklanganda yuboriladi." |
| Animatsiya davom etmoqda | "⏳ Bajarilmoqda…" (keyingi qadam tugmasi vaqtincha o'chadi) |
