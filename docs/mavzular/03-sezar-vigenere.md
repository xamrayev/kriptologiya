# 3-amaliy mashg'ulot. Klassik shifrlar (Sezar, Vigenere) va dasturiy realizatsiya

**Hajm:** 2 soat · **Topshiriqlar:** 10 · **Jami ball:** 100

**O'quv natijalari.** Talaba: Sezar va Vigenere shifrlarini qo'lda va dasturda bajaradi;
Sezarni to'liq tanlash va χ² mezoni bilan buzadi; Vigenere kalit uzunligini Kasiski usuli va
moslik indeksi bilan topadi; Vigenereni to'liq buzadi; kalit uzunligi bilan bardoshlilik
bog'liqligini tajribada o'lchaydi.

**Laboratoriya asboblari:** `caesar-disk` (aylanadigan ikki halqali disk), `vigenere-table`
(26×26 jadval, qator/ustun yoritiladi), `freq-chart` (chastota + etalon + χ² ko'rsatkichi),
`kasiski` (takrorlanuvchi n-grammalarni qidirish, masofalar jadvali), `ic-meter` (moslik indeksi
grafigi), `column-splitter` (matnni L ta ustunga bo'luvchi), `code-console`.

Alifbo: A–Z, n = 26 ([kelishuv](README.md#alifbo-kelishuvi-2--va-3-mavzular)).
Formulalar: Sezar `C = (P + k) mod 26`; Vigenere `Cᵢ = (Pᵢ + K_(i mod L)) mod 26`.

---

### T3-01. Sezar: shifrlash va deshifrlash · 10 ball
**Maqsad:** Siljish shifrini qo'lda bajarish.
**Variant (P):** kalit k ∈ [3, 23], 12–20 harfli xabar, boshqa kalit bilan shifrlangan
12–20 harfli shifrmatn (kalit berilgan).
1. Diskda k ni o'rnating va xabarni shifrlang.
2. Shifrmatnni deshifrlang (`P = (C − k) mod 26`).
3. Savol: k bilan shifrlangan matnni qaysi kalit bilan "shifrlab" deshifrlash mumkin?
**Topshiriladi:** shifrmatn, ochiq matn, javob (`26 − k`).
**✓** Barchasi to'g'ri.

### T3-02. Sezarni to'liq tanlash bilan buzish · 10 ball
**Maqsad:** Kalitlar fazosi kichik bo'lsa shifr qanday buzilishini ko'rish.
**Variant (P):** kaliti noma'lum 3 ta qisqa shifrmatn (20–30 harf).
1. Har shifrmatn uchun 25 ta variantni chiqaring (diskda yoki jadvalda).
2. Ma'noli matnni toping, kalitni yozing.
3. Savol: shifrmatn juda qisqa bo'lsa (masalan, 3 harf) nima muammo chiqadi?
   Misol: bitta shifrmatndan ikki xil ma'noli so'z chiqadigan kalitlarni toping (variantda shunday
   juftlik bor).
**Topshiriladi:** 3 ta kalit va ochiq matn, ikki ma'noli misol.
**✓** Kalitlar va matnlar to'g'ri.

### T3-03. Sezarni chastota va χ² bilan buzish · 10 ball
**Maqsad:** Kalitni avtomatik tanlash mezonini qo'lda hisoblash.
**Variant (P):** 200–300 harfli shifrmatn.
1. Shifrmatn chastotalarini hisoblang, eng ko'p uchragan harfni A ga (o'zbek tilida eng ko'p)
   mos qo'yib taxminiy k ni toping.
2. Har k = 0…25 uchun `χ²(k) = Σ (Oᵢ − Eᵢ)² / Eᵢ` ni `freq-chart` da hisoblang
   (O — siljitilgan kuzatilgan son, E — etalon bo'yicha kutilgan).
3. Eng kichik χ² qaysi k da? 1-qadamdagi taxmin bilan mosmi?
4. 3 ta eng yaxshi k uchun χ² qiymatlarini yozing.
**Topshiriladi:** k, 3 ta χ² (±1%), ochiq matnning birinchi jumlasi.
**✓** k va χ² qiymatlari to'g'ri.

### T3-04. Vigenere: shifrlash va deshifrlash · 10 ball
**Maqsad:** Ko'p alfavitli shifrni jadval bilan bajarish.
**Variant (P):** kalit so'z (4–7 harf), 20–30 harfli xabar, shu kalit bilan shifrlangan boshqa
shifrmatn.
1. Xabar ostiga kalitni takrorlab yozing (bo'sh joylarda kalit siljimaydi).
2. Jadvalda har harfni shifrlang.
3. Shifrmatnni deshifrlang.
4. Savol: xabardagi bir xil harflar (masalan, ikkita `A`) shifrmatnda nega har xil? Qaysi holda
   bir xil chiqadi?
**Topshiriladi:** shifrmatn, ochiq matn, javob.
**✓** Barchasi to'g'ri.

### T3-05. Kasiski testi · 10 ball
**Maqsad:** Takrorlanishlardan kalit uzunligini topish.
**Variant (P):** 400–600 harfli Vigenere shifrmatni, kalit uzunligi L ∈ [4, 9].
1. `kasiski` da uzunligi ≥ 3 bo'lgan takrorlanuvchi bo'laklarni toping (kamida 4 ta).
2. Har juftlik orasidagi masofani yozing.
3. Masofalarni bo'luvchilarga ajrating; eng ko'p umumiy bo'luvchilarni sanang.
4. Kalit uzunligi L ni aniqlang (tasodifiy takrorlanishlarni chetlab o'ting).
**Topshiriladi:** masofalar jadvali, L.
**✓** Masofalar to'g'ri, L to'g'ri.

### T3-06. Moslik indeksi · 10 ball
**Maqsad:** Kalit uzunligini statistik usulda topish va Kasiski natijasini tasdiqlash.
**Variant (P):** T3-05 dagi shifrmatn va bitta ochiq matn bo'lagi.
1. Ochiq matn uchun `IC = Σ nᵢ(nᵢ − 1) / (N(N − 1))` ni hisoblang (o'zbek tili ≈ 0,06).
2. Tasodifiy matn uchun IC nimaga teng (`1/26 ≈ 0,038`)?
3. Shifrmatnni L = 1…12 ustunga bo'lib, har L uchun ustunlarning o'rtacha IC sini hisoblang
   (`ic-meter` grafigi).
4. Grafikdagi "cho'qqi" L ni va uning karralilarini ko'rsating.
**Topshiriladi:** ochiq matn IC si (±0,002), 12 ta o'rtacha IC, L.
**✓** Qiymatlar va L to'g'ri.

### T3-07. Vigenereni to'liq buzish · 10 ball
**Maqsad:** Faqat shifrmatn bilan kalit va xabarni tiklash.
**Variant (P):** T3-05 dagi shifrmatn (L allaqachon topilgan).
1. `column-splitter` da shifrmatnni L ta ustunga bo'ling.
2. Har ustun bitta Sezar: T3-03 dagi χ² usuli bilan uning siljishini toping.
3. Siljishlardan kalit so'zni yig'ing.
4. Butun matnni deshifrlang.
**Topshiriladi:** kalit so'z, ochiq matnning birinchi jumlasi.
**✓** Kalit va matn to'g'ri.

### T3-08. Kalit uzunligi va bardoshlilik · 10 ball
**Maqsad:** Shifrmatn uzunligi va kalit uzunligi nisbati buzishga qanday ta'sir qilishini o'lchash.
**Variant (P):** bitta ochiq matn (600 harf) va 4 ta kalit: L = 3, 8, 20 va matn uzunligidagi
tasodifiy kalit.
1. Har kalit bilan shifrlang (laboratoriya avtomatik shifrlaydi).
2. Har shifrmatn uchun T3-06 usulida L ni topishga urinib ko'ring; IC grafigini saqlang.
3. Qaysi holatda usul ishlamay qoldi va nima uchun (har ustunda nechta harf qoldi)?
4. Matn uzunligidagi tasodifiy kalit qaysi shifrga aylanadi (1-mavzu, T1-03)?
**Topshiriladi:** 4 ta holat uchun topilgan L yoki "topilmadi", har ustundagi harflar soni, javob.
**✓** Jadval va javob to'g'ri.

### T3-09. Sezar va Vigenere kutubxonasi (JavaScript) · 10 ball
**Maqsad:** Shifrlarni dasturda to'g'ri yozish.
**Asbob:** `code-console` (testlar Web Worker da).
1. `caesar(text, k)` — k manfiy yoki > 26 bo'lsa ham ishlasin; kichik harflar kichik qolsin;
   harf bo'lmagan belgilar o'zgarmasin.
2. `vigenereEncrypt(text, key)`, `vigenereDecrypt(text, key)` — kalit faqat harflarda siljiydi.
3. `chiSquared(text)` va `indexOfCoincidence(text)` — etalon jadval argument sifatida beriladi.
**Topshiriladi:** kod.
**✓** 10 ta test: ma'lum vektorlar (`HELLO` + k = 3 → `KHOOR`), k = −1 va k = 53, aralash registr,
tinish belgilari, `decrypt(encrypt(x)) = x` (100 ta tasodifiy matn), χ² va IC namunaviy qiymatlari
(±10⁻⁶).

### T3-10. Avtomatik kriptoanalizator (JavaScript) · 10 ball
**Maqsad:** T3-05 … T3-07 dagi qo'lda bajarilgan ishni avtomatlashtirish.
**Asbob:** `code-console`; T3-09 funksiyalari tayyor holda ulanadi.
1. `guessKeyLength(cipher, maxL)` — o'rtacha IC bo'yicha eng yaxshi L.
2. `breakCaesar(text)` — χ² bo'yicha eng yaxshi k.
3. `breakVigenere(cipher)` — `{ key, plaintext }` qaytaradi.
4. Kodingizni yangi, siz ko'rmagan 5 ta shifrmatnda ishga tushiring.
**Topshiriladi:** kod.
**✓** Yashirin 5 ta shifrmatndan ≥ 4 tasining kaliti to'g'ri topiladi (L ∈ [3, 12],
uzunlik ≥ 300 harf); vaqt ≤ 3 s. 5/5 — 10 ball, 4/5 — 8 ball.
