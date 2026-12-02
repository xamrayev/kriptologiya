# 2-amaliy mashg'ulot. Kriptologiya asoslari

**Hajm:** 2 soat · **Topshiriqlar:** 10 · **Jami ball:** 100

**O'quv natijalari.** Talaba: modul arifmetikasida hisoblaydi va teskari elementni topadi;
kalitlar fazosini baholaydi; o'rin almashtirish va o'rniga qo'yish shifrlarini qo'llaydi va
buzadi; chastota tahlilini bajaradi; to'rt hujum modelini (faqat shifrmatn, ma'lum ochiq matn,
tanlangan ochiq matn) amalda farqlaydi; Kerkgoffs prinsipini tushuntiradi.

**Laboratoriya asboblari:** `mod-calc` (modul kalkulyatori, ko'paytirish jadvali mod n),
`scytale` (skitala: diametr = qatorlar soni), `grid` (ustunli o'rin almashtirish jadvali),
`freq-chart` (chastota diagrammasi + o'zbek tili etaloni), `subst-editor` (o'rniga qo'yish
muharriri: harfni bosib almashtirish), `oracle` (tanlangan ochiq matn orakuli: kiritilganni
noma'lum kalit bilan shifrlaydi, so'rovlar sanaladi), `code-console`.

Alifbo: A–Z, n = 26 ([kelishuv](README.md#alifbo-kelishuvi-2--va-3-mavzular)).

---

### T2-01. Modul arifmetikasi va teskari elementlar · 10 ball
**Maqsad:** Klassik shifrlarning matematik asosini qo'lda bajarish.
**Variant (P):** 4 ta ifoda (`a mod n`, manfiy son bilan `(−a) mod n`, `(x·y) mod n`,
`(x+y) mod 26`), 3 ta son a ∈ [3, 25].
1. To'rt ifodani hisoblang (manfiy son qoldig'i musbat bo'lishi kerak).
2. 26 bo'yicha teskarisi bor sonlarni sanang: ular qaysilar va nechta (φ(26))?
3. Har a uchun `a⁻¹ mod 26` ni toping yoki "mavjud emas" deb belgilang (sabab: EKUB).
**Topshiriladi:** 4 ta qoldiq, φ(26), teskari elementlar.
**✓** Barcha qiymatlar to'g'ri.

### T2-02. Kalitlar fazosi va to'liq tanlash vaqti · 10 ball
**Maqsad:** Shifr bardoshliligini kalitlar soni bo'yicha baholash.
**Variant (P):** hujum tezligi (10⁶ … 10¹² kalit/s), 6 ta shifr: Sezar, affin, monoalfavit
o'rniga qo'yish, uzunligi L bo'lgan Vigenere, k ustunli o'rin almashtirish, 128 bitli AES.
1. Har shifr uchun kalitlar sonini formula bilan yozing va hisoblang
   (masalan affin: `12 · 26 = 312`, o'rniga qo'yish: `26!`).
2. Bit ko'rinishiga o'tkazing: `log₂(kalitlar soni)`.
3. Berilgan tezlikda to'liq tanlash vaqtini hisoblang (soniya → yil).
4. Savol: o'rniga qo'yish shifrining kalitlari AES dan ko'p ekan (≈ 88 bit), nima uchun u
   baribir bir daqiqada buziladi? (T2-06 ga ishora)
**Topshiriladi:** kalitlar soni, bit, vaqt (kattalik tartibi), javob.
**✓** Qiymatlar ±1 bit, vaqt tartibi to'g'ri.

### T2-03. Skitala va ustunli o'rin almashtirish · 10 ball
**Maqsad:** Harflar o'zgarmay, faqat o'rni almashadigan shifrlarni bajarish va buzish.
**Variant (P):** skitala uchun xabar va diametr d ∈ [3, 7]; ustunli shifr uchun kalit so'z
(5–7 harf) va xabar; diametri noma'lum skitala shifrmatni.
1. Skitalada shifrlang (yozish qator bo'yicha, o'qish ustun bo'yicha).
2. Ustunli shifr: kalit so'z harflarini alifbo tartibida raqamlang, jadvalni to'ldiring, ustunlarni
   raqam tartibida o'qing.
3. Diametri noma'lum shifrmatnni d = 2…10 ni sinab oching.
4. Savol: chastota diagrammasi o'rin almashtirish shifrini qanday "fosh qiladi"?
**Topshiriladi:** 2 ta shifrmatn, topilgan d va ochiq matn, javob.
**✓** Shifrmatnlar, d va ochiq matn to'g'ri.

### T2-04. Affin shifr · 10 ball
**Maqsad:** `C = (a·P + b) mod 26` ni qo'llash va teskari funksiyani qurish.
**Variant (P):** kalit (a, b), 3 ta nomzod a (biri yaroqsiz), 10–15 harfli xabar, boshqa kalit
bilan shifrlangan 10–15 harfli shifrmatn.
1. Nomzodlardan qaysi a yaroqsiz va nima uchun (EKUB(a, 26) ≠ 1)? Yaroqsiz a bilan ikki xil harf
   bir xil shifrlanishini misolda ko'rsating.
2. Xabarni (a, b) bilan shifrlang.
3. Deshifrlash formulasi: `P = a⁻¹·(C − b) mod 26`. a⁻¹ ni toping.
4. Shifrmatnni deshifrlang.
**Topshiriladi:** yaroqsiz a + ikki harf misoli, shifrmatn, a⁻¹, ochiq matn.
**✓** Barchasi to'g'ri (misol: a = 5, b = 8, `AFFINE` → `IHHWVC`).

### T2-05. Chastota tahlili · 10 ball
**Maqsad:** Tilning statistik "barmoq izi" ni o'lchash.
**Variant (P):** 400–600 harfli o'zbekcha matn (talabaga alohida bo'lak), shu matnning
noma'lum Sezar kaliti bilan shifrlangan va o'rin almashtirish bilan shifrlangan versiyalari.
1. Ochiq matnda eng ko'p uchraydigan 5 ta harf va ularning foizini hisoblang.
2. Etalon jadval bilan solishtiring: qaysi harflar mos, qaysilari farq qiladi?
3. Ikki shifrmatnning diagrammasini chizing: qaysi biri o'rniga qo'yish, qaysi biri o'rin
   almashtirish ekanini aniqlang va asoslang.
4. Ko'p uchraydigan bigrammalar (`LA`, `AR`, …) dan 3 tasini toping.
**Topshiriladi:** 5 ta harf + foiz (±0,5%), shifr turlari, 3 ta bigramma.
**✓** Qiymatlar va tasnif to'g'ri.

### T2-06. Monoalfavit o'rniga qo'yishni buzish · 10 ball
**Maqsad:** 26! kalitli shifrni chastota va til bilimi bilan buzish.
**Variant (P):** 300–400 harfli o'zbekcha matn, tasodifiy o'rniga qo'yish kaliti bilan
shifrlangan (so'z oralig'i saqlangan).
1. `freq-chart` da shifrmatn va etalon chastotalarini yonma-yon qo'ying.
2. `subst-editor` da eng ko'p uchraydigan harflarni almashtiring (A, I, O, …).
3. Qisqa so'zlar va qo'shimchalar (`VA`, `BU`, `-LAR`, `-NING`, `-DA`) bo'yicha davom eting.
4. Matnni to'liq tiklang va kalitni (26 harf) yozing.
**Topshiriladi:** ochiq matnning birinchi jumlasi va kalit.
**✓** Matnda ≥ 95% harf to'g'ri, kalitning matnda uchragan harflari to'g'ri.

### T2-07. Ma'lum ochiq matn hujumi · 10 ball
**Maqsad:** Bir nechta (ochiq matn, shifrmatn) juftligidan kalitni chiqarish.
**Variant (P):** affin shifrlangan uzun xabar; xabar boshi ma'lum (masalan, `HURMATLI`).
1. Ikki harf juftligidan tenglamalar tizimini tuzing:
   `C₁ = a·P₁ + b`, `C₂ = a·P₂ + b (mod 26)`.
2. Ayirib `a` ni toping (`(P₁ − P₂)` ning teskarisi kerak; teskari bo'lmasa boshqa juft tanlang).
3. b ni toping, butun xabarni deshifrlang.
4. Savol: faqat shifrmatn bo'lganda shu kalitni topish uchun nechta urinish kerak edi?
**Topshiriladi:** tenglamalar, a, b, ochiq matn, urinishlar soni.
**✓** a, b, ochiq matn to'g'ri; javob = 312.

### T2-08. Tanlangan ochiq matn hujumi: Hill shifri · 10 ball
**Maqsad:** Orakul yordamida noma'lum kalitni minimal so'rov bilan topish.
**Variant (P):** `oracle` noma'lum 2×2 Hill matritsasi K bilan shifrlaydi
(`C = K·P mod 26`, juft harflar). Talabaga K bilan shifrlangan xabar beriladi.
1. Qo'lda 2×2 matritsani vektorga ko'paytirib bitta juftni shifrlab ko'ring (K misoli berilgan).
2. Orakulga shunday ochiq matn yuboringki, javobdan K ning ustunlari to'g'ridan-to'g'ri
   chiqsin (`BA` → 1-ustun, `AB` → 2-ustun). So'rovlar soni hisoblanadi.
3. `det K` va `K⁻¹ mod 26` ni toping.
4. Xabarni deshifrlang.
**Topshiriladi:** K, K⁻¹, ochiq matn, so'rovlar soni.
**✓** K, K⁻¹, matn to'g'ri; ≤ 2 so'rov = to'liq ball, 3–5 so'rov = 80%.

### T2-09. Affin va ustunli shifr dasturda (JavaScript) · 10 ball
**Maqsad:** Klassik algoritmlarni dasturda to'g'ri yozish.
**Asbob:** `code-console` (testlar Web Worker da).
1. `modInverse(a, n)` — kengaytirilgan Evklid bilan; teskarisi yo'q bo'lsa `null`.
2. `affineEncrypt(text, a, b)`, `affineDecrypt(text, a, b)` — faqat A–Z harflar o'zgaradi,
   qolgan belgilar o'z joyida qoladi, yaroqsiz a da xato (`throw`).
3. `columnarEncrypt(text, key)`, `columnarDecrypt(text, key)` — oxirgi qator to'liq bo'lmasa ham
   to'g'ri ishlasin.
**Topshiriladi:** kod.
**✓** 10 ta test: ma'lum vektorlar, kichik harflar, bo'sh joylar, yaroqsiz a, takrorlanuvchi
harfli kalit so'z (`SALOM` + `SOAT`), `decrypt(encrypt(x)) = x` (100 ta tasodifiy matn).

### T2-10. Murakkab shifrni uch hujum modelida buzish · 10 ball
**Maqsad:** Kerkgoffs prinsipi va hujum modellarining kuchini bir masalada solishtirish.
**Variant (P):** algoritm ochiq: avval affin shifr, keyin ustunli o'rin almashtirish (kalit
uzunligi 4–6). Kalitlar noma'lum. Talabaga uch rejim navbat bilan ochiladi:
(a) faqat uzun shifrmatn, (b) shu kalitlar bilan shifrlangan boshqa qisqa xabar (30–40 harf)
va uning ochiq matni, (c) orakul (tanlangan ochiq matn).
1. (a) Chastota diagrammasidan qaysi qatlam "ko'rinib turibdi" (o'rin almashtirish chastotani
   o'zgartiradimi?) va affin kalitning taxminiy qiymatini toping.
2. (b) Affin har harfni boshqa bitta harfga o'tkazadi, demak harflar soni saqlanadi: ochiq matn
   va shifrmatnda soni yagona bo'lgan 2 ta harfni moslab a, b ni toping. Keyin affinni yechib,
   harflar o'rnini solishtirib ustunlar tartibini tiklang.
3. (c) Orakulga o'zingiz tanlagan matn (`AAAA…`, `ABCD…`) yuborib ikkala kalitni toping;
   so'rovlar sonini yozing.
4. Jadval: har rejimda sarflangan vaqt/urinish; xulosa: Kerkgoffs bo'yicha bu shifr qaysi
   modelda bardoshli emas?
**Topshiriladi:** affin kalit (a, b), ustun tartibi, ochiq matn, (c) dagi so'rovlar soni, xulosa.
**✓** Kalitlar va matn to'g'ri; xulosa o'qituvchiga (2 ball).
