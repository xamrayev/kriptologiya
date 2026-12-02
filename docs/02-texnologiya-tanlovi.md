# 2. Texnologiya tanlovi

## 2.1. 3D yoki 2D: brauzerda qaysi biri tez ishlaydi?

> **Yakuniy qaror (2026-12-01): faqat 2D (SVG + oddiy JavaScript).** 3D maketi ko'rib chiqilgach
> ortiqcha deb topildi. Three.js ishlatilmaydi; quyidagi taqqoslash qaror asosi sifatida saqlanadi.
> Maket: [design/talaba-oynasi.html](../design/talaba-oynasi.html).

### Umumiy xulosa
Sof tezlik bo'yicha **2D (Canvas2D / SVG) har doim yengilroq**: kutubxona hajmi kichik,
GPU talab qilmaydi, matn va raqamlar aniq chiqadi. Lekin bizning laboratoriyadagi sahna
**kichik** (bir vaqtning o'zida 10–30 ta obyekt, 1–2 ta yorug'lik manbai). Bunday sahnada
Three.js kuchsiz integratsiyalangan GPU da ham 60 FPS beradi. Asosiy farq — **yuklanish hajmi**
va **harakatsiz holatdagi GPU sarfi**, ikkalasi ham to'g'ri sozlash bilan hal qilinadi.

### Taqqoslash jadvali

Hajmlar taxminiy (minifikatsiya + gzip), aniq qiymat 0-bosqichdagi benchmarkda o'lchanadi.

| Mezon | Canvas2D / SVG (kutubxonasiz) | PixiJS (2D WebGL) | Phaser (2D o'yin dvijogi) | **Three.js (3D)** | Babylon.js (3D) |
|-------|------|------|------|------|------|
| Kutubxona hajmi (gzip) | 0 KB | ~100 KB | ~300 KB | **~160 KB** (tree-shaking bilan kamroq) | ~1 MB+ |
| Kuchsiz GPU da kichik sahna | 60 FPS | 60 FPS | 60 FPS | 60 FPS (DPR ≤ 1.5 bilan) | 60 FPS |
| Harakatsiz holatda sarf | 0 | rAF sikl (o'chirish mumkin) | doimiy o'yin sikli | **0** (talab bo'yicha render) | doimiy sikl (o'chirish mumkin) |
| WebGL bo'lmasa | ishlaydi | Canvas fallback | Canvas fallback | ishlamaydi → 2D fallback kerak | ishlamaydi |
| Matn / raqamlar | juda aniq | yaxshi | yaxshi | HTML overlay orqali aniq | GUI moduli kerak |
| "Asbob-uskuna" his-tuyg'usi | past | o'rta | o'rta | **yuqori** (qulf, kalit, kanal, antenna 3D da) | yuqori |
| React / Next.js bilan integratsiya | oson | o'rta | qiyin (o'z sikli) | **juda oson** (React Three Fiber) | o'rta |
| Fizika / o'yin mexanikasi | qo'lda | qo'lda | tayyor | kerak emas | tayyor (ortiqcha) |

### Dastlabki taklif (bekor qilingan): gibrid yondashuv

1. **Asosiy rejim — Three.js (React Three Fiber orqali)**, chunki talab bo'yicha qurilma va
   asboblar 3D da yasaladi va sahna kichik.
2. **Tezlik qoidalari** (N-03, N-04 ni ta'minlaydi):
   - `frameloop="demand"` — kadr faqat holat o'zgarganda yoki animatsiya vaqtida chiziladi.
   - Barcha modellar **kodda protsedura bilan** (Box, Cylinder, Torus, Extrude, Lathe) — glTF/tekstura yuklanmaydi, tarmoq sarfi 0.
   - Materiallar: `MeshStandardMaterial` / `MeshToonMaterial` rang bilan, teksturasiz; soya faqat bitta "bake" qilingan kontakt-soya.
   - `dpr={[1, 1.5]}`, antialias faqat DPR = 1 da; bir xil obyektlar uchun `InstancedMesh`.
   - Raqam va formulalar 3D matn emas, **HTML overlay** (`@react-three/drei` → `<Html>`), shuning uchun aniq va arzon.
   - Laboratoriya sahnasi `next/dynamic` bilan **kechiktirib** yuklanadi — nazariya va topshiriqlar darhol ochiladi.
3. **2D fallback (SVG)** — WebGL yo'q bo'lsa yoki dastlabki 3 soniyada o'rtacha FPS < 25 bo'lsa
   avtomatik yoqiladi; foydalanuvchi qo'lda ham almashtira oladi. Har bir asbobning
   `view3d` va `view2d` komponentlari **bitta holat (store)** dan o'qiydi.

### 0-bosqich benchmarki (amalga oshirishdan oldin)
Bitta sahna ("Alisa — kanal — Bob" + 3 ta paket animatsiyasi) ikki xil yasaladi: R3F va SVG.
Maktab/universitet kompyuterida o'lchanadi:

| O'lchov | Maqsad |
|---------|--------|
| Birinchi yuklanish (gzip, KB) | 3D ≤ 600 KB umumiy sahifa |
| Interaktivlikkacha vaqt (Slow 3G profili) | ≤ 6 s |
| O'rtacha / minimal FPS animatsiya vaqtida | ≥ 30 / ≥ 20 |
| Harakatsiz holatda CPU/GPU | ~0 % |
| Xotira (JS heap) | ≤ 150 MB |

Agar 3D maqsadlarga yetmasa — 2D asosiy, 3D ixtiyoriy rejim bo'ladi.

## 2.2. Frontend

| Komponent | Tanlov | Sabab |
|-----------|--------|-------|
| Framework | **Next.js (App Router)** | Talab. Sahifalar `'use client'`, server faqat `app/api/*` |
| Laboratoriya | **SVG** (React komponentlar sifatida), kutubxonasiz | 0 KB qo'shimcha hajm, aniq matn, WebGL shart emas |
| Animatsiya | CSS animatsiyalar + `requestAnimationFrame` asosidagi kichik tween | Yengil |
| Holat | **Zustand** | Topshiriq qadami ↔ laboratoriya asbobi bog'lanishi |
| Katta sonlar | Brauzerning **BigInt** | RSA/DH uchun tashqi kutubxona kerak emas |
| Kod muharriri | **CodeMirror 6** (JS rejimi), Web Worker ichida bajarish | Monaco'dan ancha yengil |
| Stil | Tailwind CSS | Tez, kichik CSS |
| Formulalar | KaTeX (faqat nazariya panelida, kechiktirib) | MathJax'dan yengil |

Dasturlash topshiriqlari **JavaScript** da (qo'shimcha yuklab olish yo'q). Python (Pyodide,
~10 MB) keyingi bosqichda ixtiyoriy, kechiktirib yuklanadigan rejim sifatida qo'shilishi mumkin.

## 2.3. Ma'lumotlar bazasi: "Rust SQLite"

| Variant | Til | Izoh |
|---------|-----|------|
| **Turso Database** (`@tursodatabase/database`) | **Rust** (SQLite ning Rust'da qayta yozilgani) | SQLite fayl formati bilan mos, Node.js uchun native bog'lanish (napi-rs). **Tanlov.** |
| libSQL (`@libsql/client`) | C (SQLite fork) + Rust server | Barqaror, zaxira variant |
| better-sqlite3 | C | Eng barqaror, zaxira variant |
| PostgreSQL | C | Alohida server kerak — talab o'zgarganda |

Baza bilan ishlash `lib/db/adapter.ts` ichidagi kichik interfeys orqali
(`run`, `get`, `all`, `transaction`). Agar Turso drayveri biror SQL imkoniyatini qo'llamasa,
faqat shu fayl better-sqlite3 / libSQL ga almashtiriladi; SQLite fayl formati bir xil.

Parol xeshlash ham Rust'da: **`@node-rs/argon2`** (Argon2id) — faqat o'qituvchi paroli uchun.
