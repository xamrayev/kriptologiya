# Kriptografiya usullari — virtual laboratoriya

5-semestr «Kriptografiya usullari» fanining amaliy mashg'ulotlari uchun brauzerda ishlaydigan, serversiz (statik) o'quv ilovasi.
Svelte 5 + Vite, Python — Pyodide (CPython → WebAssembly).

## Tarkibi

| Bo'lim | Mazmuni |
|---|---|
| 1-amaliy | Kriptografiyaning roli va qo'llanish sohalari: xavfsizlik xizmatlari, shifrlash sxemasi, «Alisa–Bobur–Eva» simulyatori, hashlib/hmac/secrets/base64 |
| 2-amaliy | Kriptologiya asoslari: terminlar, shifrlar tasnifi daraxti, modulli arifmetika «soati», skitala, chastota tahlili, kalitlar fazosi, hujum turlari |
| 3-amaliy | Sezar va Vigenere: Sezar g'ildiragi, Vigenere jadvali animatsiyasi, χ² va moslik indeksi bilan kriptoanaliz, sinf musobaqasi |
| Deshifrlash ustaxonasi | 7 ta tarixiy uslubdagi shifrlangan xat; asboblar zanjiri (ko'zgu, Sezar g'ildiragi, Atbash, skitala, almashtirish jadvali, Vigenere diski) va lupalar (chastota, barcha siljishlar, moslik indeksi, Kasiski, ustunlar tahlili); zanjirni Python kodiga aylantirish |
| Hisobot | Natijalarni JSON/matn ko'rinishida yuklab olish; o'qituvchi rejimida guruh jurnalini yig'ish |

Har bir mashg'ulotda: dars rejasi (o'qituvchi uchun taymer bilan), nazariya, vizualizatsiyalar, ishlash uslubi,
namunaviy amaliy ish, qiyinligi ortib boruvchi **5 ta topshiriq** (avtomatik tekshiruv, yordamlar, namunaviy yechim),
nazorat testi va uyga vazifa. Yuqoridagi 🎓 tugma — o'qituvchi rejimi (yechimlar, izohlar, taymer).

## Ishga tushirish

```bash
npm install
npm run dev        # ishlab chiqish
npm run build      # dist/ — istalgan statik hostingga (GitHub Pages, Netlify, nginx, USB) joylanadi
npm run verify     # barcha topshiriq yechimlari testlardan o'tishini va ustaxona xatlari ochilishini tekshiradi (python3 kerak)
```

## Sekin internet va oflayn ishlash

- Boshlang'ich yuklama ~30 KB (gzip); darslar alohida yuklanadi; tashqi shrift va rasm yo'q.
- Python muhiti (~5.3 MB) faqat birinchi marta kod ishga tushirilganda yuklanadi, progress ko'rsatiladi, uzilsa 3 marta qayta uriniladi
  va Service Worker orqali keshda saqlanadi — keyingi safar internetsiz ishlaydi.
- `micropip` orqali o'rnatilgan paketlar (masalan, `rsa`, `cryptography`) ham keshlanadi.
- **Kompyuter sinfi uchun (internetsiz):** `npm run fetch-pyodide` — Pyodide fayllari `public/pyodide/` ga yuklanadi (~12 MB),
  so'ng `npm run build`. Ilova lokal nusxani avtomatik aniqlaydi va CDN ga murojaat qilmaydi. Qo'shimcha paketlar:
  `npm run fetch-pyodide -- cryptography`.

## Tuzilma

```
src/lib/python.js      Pyodide boshqaruvi (yuklash, kesh, Web Worker, micropip, to'xtatish)
src/lib/pyworker.js    Python bajaruvchi worker + tekshiruv muhiti (check(...))
src/lessons/aN/        N-amaliy: Lesson.svelte, tasks.js (topshiriqlar, testlar, yechimlar), vizual komponentlar
src/lab/               Deshifrlash ustaxonasi: asboblar (tools.js), xatlar (missions.js)
public/sw.js           Service Worker (kesh strategiyalari)
scripts/               verify-tasks.mjs, verify-lab.mjs, fetch-pyodide.mjs
```

Yangi topshiriq qo'shish: `tasks.js` ga obyekt (`starter`, `tests` — `check("tavsif", lambda: ...)` qatorlari, `solution`) qo'shing va `npm run verify` bilan tekshiring.
