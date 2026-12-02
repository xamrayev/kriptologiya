# 5-amaliy mashg'ulot. SHA-256 va MD5 xesh funksiyalari, kolliziyalar tahlili

**Hajm:** 2 soat · **Topshiriqlar:** 10 · **Jami ball:** 100

**O'quv natijalari.** Talaba: MD5 va SHA-256 xeshlarini hisoblaydi va o'lchamlarini farqlaydi;
ko'chki effektini o'lchaydi; fayllar yaxlitligini xesh bilan tekshiradi; tuzsiz parol xeshlarini
ochadi va tuz hamda sekin xeshning ahamiyatini ko'rsatadi; tug'ilgan kun paradoksini hisoblaydi
va qisqartirilgan xeshda kolliziya topadi; MD5 nima uchun xavfsiz emasligini real kolliziya
misolida tekshiradi.

**Laboratoriya asboblari:** `hash-tool` (matn/fayl → MD5, SHA-1, SHA-256, hex/ikkilik; WebCrypto
va MD5 uchun JS), `bit-diff` (ikki xeshning bitlari matritsada, farqlar soni), `file-shelf`
(yuklab olinadigan "fayllar" va ularning e'lon qilingan xeshlari), `dictionary` (lug'at, hujum
hisoblagichi), `birthday-calc` (ehtimollik grafigi), `collision-hunter` (qisqartirilgan xesh
bo'yicha qidiruv, urinishlar hisoblagichi), `hex-viewer`, `code-console`.

Qisqartirilgan xesh: `SHA-256(x)` ning birinchi t biti (`trunc_t`), kolliziyani darsda real
topish uchun.

---

### T5-01. MD5 va SHA-256 ni hisoblash · 10 ball
**Maqsad:** Xesh qiymatlari va ularning o'lchamlari bilan ishlash.
**Variant (P):** ism-familiya va guruh qatori (`ALIYEV SARDOR KI-22-01`), uning kichik harfli
versiyasi va bo'sh qator.
1. Uchala qator uchun MD5 va SHA-256 ni hisoblang.
2. Har xesh necha bit, necha bayt, necha hex belgi?
3. Bo'sh qatorning xeshi ham qat'iy uzunlikdami? Kirish uzunligi 1 GB bo'lsa-chi?
4. Test vektori bilan tekshiring: `SHA-256("abc")` `ba7816bf…` bilan,
   `MD5("abc")` `900150983cd24fb0…` bilan boshlanadi.
**Topshiriladi:** 6 ta xesh (birinchi 16 hex belgi), o'lchamlar, javob.
**✓** Barchasi to'g'ri.

### T5-02. Ko'chki effekti · 10 ball
**Maqsad:** Kirishdagi 1 bit o'zgarishi chiqishning taxminan yarmini o'zgartirishini o'lchash.
**Variant (P):** 8–12 belgili xabar; o'zgartiriladigan belgi pozitsiyasi.
1. Xabar va undagi bitta belgining bitta biti o'zgartirilgan versiyasi uchun SHA-256 ni oling
   (masalan, `A` = 0x41 → `C` = 0x43).
2. `bit-diff` da farq qiluvchi bitlar sonini sanang (Hamming masofasi), foizini toping.
3. Xuddi shuni MD5 uchun bajaring.
4. 5 ta turli o'zgarish uchun o'rtacha foizni hisoblang; kutilgan qiymat bilan solishtiring.
**Topshiriladi:** 2 ta Hamming masofasi, 5 ta tajriba jadvali, o'rtacha foiz.
**✓** Masofalar aniq; o'rtacha foiz [40%, 60%].

### T5-03. Yuklab olingan fayllar yaxlitligi · 10 ball
**Maqsad:** E'lon qilingan xesh bo'yicha o'zgartirilgan faylni aniqlash.
**Variant (P):** `file-shelf` da 6 ta fayl (o'rnatuvchi, PDF, rasm…) va sayt e'lon qilgan
`SHA256SUMS` ro'yxati. 1–2 ta fayl o'zgartirilgan (bitta bayt yoki qo'shimcha kod).
1. Har fayl xeshini hisoblang va ro'yxat bilan solishtiring.
2. O'zgartirilgan fayllarni toping; `hex-viewer` da farq qiluvchi baytning pozitsiyasini toping
   (asl nusxa berilgan).
3. Savol: hujumchi saytni ham buzib `SHA256SUMS` ni almashtirsa, xesh himoya qiladimi?
   Nima kerak bo'ladi? (6-mavzuga ishora: imzo)
**Topshiriladi:** o'zgartirilgan fayllar, bayt pozitsiyasi, javob.
**✓** Fayllar va pozitsiya to'g'ri; test savoli.

### T5-04. Parol xeshlarini lug'at bilan ochish · 10 ball
**Maqsad:** Tuzsiz tez xesh parollar uchun nima uchun yaroqsiz ekanini ko'rsatish.
**Variant (P):** sizib chiqqan bazadan 8 ta MD5 xesh (5 tasi lug'atdagi parol, 1 tasi lug'atdagi
so'z + 2 raqam, 2 tasi tasodifiy), 1000 so'zli lug'at.
1. Lug'atdagi barcha so'zlarni xeshlab solishtiring (`dictionary`), topilganlarni yozing.
2. Qoidali hujum: har so'zga `00…99` qo'shib ko'ring — nechta xesh hisoblandi?
3. Ikkita bir xil xeshni toping: bu nimani anglatadi?
4. Tasodifiy parollarni topish uchun to'liq tanlash vaqtini baholang (T1-05 usuli).
**Topshiriladi:** 6 ta parol, hisoblashlar soni, javob.
**✓** Parollar va son to'g'ri.

### T5-05. Tuz va sekin xesh (PBKDF2) · 10 ball
**Maqsad:** Tuz va iteratsiyalar hujumni qanchalik qimmatlashtirishini o'lchash.
**Variant (P):** T5-04 dagi parollar endi `SHA-256(tuz ‖ parol)` va PBKDF2-SHA256 (iteratsiya
soni berilgan) bilan saqlangan, har foydalanuvchida 16 baytli tasodifiy tuz.
1. Bitta foydalanuvchi uchun `SHA-256(tuz ‖ parol)` ni o'zingiz hisoblang va bazadagi bilan
   solishtiring.
2. T5-04 dagi ikkita bir xil parol endi bazada bir xil ko'rinadimi?
3. 1000 so'zni 1000 foydalanuvchiga qarshi tekshirish uchun nechta xesh kerak: tuzsiz va tuzli?
4. `hash-tool` da PBKDF2 ni 1, 10³, 10⁵ iteratsiya bilan ishga tushiring, vaqtni o'lchang;
   T5-04 dagi hujum necha marta sekinlashadi?
**Topshiriladi:** tuzli xesh (hex), javob, ikki son, vaqt jadvali, sekinlashuv koeffitsienti.
**✓** Xesh va sonlar to'g'ri (10³ va 10⁶); koeffitsient iteratsiyalar soniga proporsional (±30%).

### T5-06. Tug'ilgan kun paradoksi · 10 ball
**Maqsad:** Kolliziya ehtimolini hisoblash va `2^(n/2)` qoidasini chiqarish.
**Variant (P):** guruh hajmi k, kunlar soni N = 365; xesh uzunliklari n = 16, 32, 64, 128, 256.
1. k kishilik guruhda kamida ikki kishining tug'ilgan kuni bir xil bo'lish ehtimolini aniq formula
   bilan hisoblang: `1 − Π(1 − i/N)`, i = 1…k−1.
2. Taqribiy formula `1 − e^(−k²/2N)` bilan solishtiring.
3. 50% ehtimol uchun k ni toping (≈ 23).
4. n bitli xesh uchun 50% kolliziya ehtimoliga kerakli urinishlar sonini har n uchun hisoblang
   (`≈ 1,18 · 2^(n/2)`). MD5 (128) va SHA-256 (256) uchun xulosa yozing.
**Topshiriladi:** ehtimol (±0,01), k, 5 ta urinishlar soni (log₂ ko'rinishida ±0,5).
**✓** Qiymatlar to'g'ri.

### T5-07. Qisqartirilgan xeshda kolliziya · 10 ball
**Maqsad:** Kolliziyani real topish va nazariya bilan solishtirish.
**Variant (P):** xabar shabloni `TALABA-<ID>-<son>`; t = 16, 20, 24, 28.
1. `collision-hunter` da t = 16 uchun ikki xil xabar toping: `trunc₁₆` bir xil bo'lsin.
2. Xabarlarni va ularning xeshini kiriting (laboratoriya qayta tekshiradi).
3. t = 20, 24, 28 uchun qidiruvni takrorlang, urinishlar sonini yozing.
4. Grafik: urinishlar va `2^(t/2)` nazariy egri chizig'i. t har 4 bitga oshganda urinishlar
   necha marta oshdi?
**Topshiriladi:** t = 16 va t = 24 uchun kolliziya juftlari, urinishlar jadvali, koeffitsient (≈ 4).
**✓** Juftlar haqiqatan kolliziya (klientda qayta hisoblanadi); koeffitsient [2, 8].

### T5-08. Ikkinchi proobraz va MD5 ning real kolliziyasi · 10 ball
**Maqsad:** Kolliziya va ikkinchi proobraz qiyinligini farqlash; MD5 amalda buzilganini ko'rish.
**Variant (P):** berilgan xabar M va uning `trunc₁₆`; MD5 kolliziyasiga ega bo'lgan ma'lum ikki
blok (128 bayt, hex; Wang va boshq., 2004 yoki Stevens misoli).
1. `M' ≠ M` toping: `trunc₁₆(M') = trunc₁₆(M)`. Urinishlar sonini T5-07 dagi t = 16 bilan
   solishtiring (`2^t` va `2^(t/2)`).
2. MD5 bloklarini `hex-viewer` ga yuklang: nechta baytda farq qiladi?
3. Ikkala blokning MD5 va SHA-256 ini hisoblang.
4. Savol: MD5 ning bu kolliziyasi sertifikat yoki dastur imzosi uchun nimaga olib keladi
   (2008 soxta CA, Flame zararli dasturi)?
**Topshiriladi:** M', urinishlar soni, farqli baytlar soni, MD5 (bir xil), ikkita SHA-256, javob.
**✓** M' haqiqiy ikkinchi proobraz; xeshlar va baytlar soni to'g'ri; test savoli.

### T5-09. Kolliziya ovchisi (JavaScript) · 10 ball
**Maqsad:** Tug'ilgan kun hujumini dasturda yozish.
**Asbob:** `code-console` (`sha256(bytes)` yordamchi funksiyasi beriladi).
1. `trunc(hashBytes, t)` — xeshning birinchi t biti (BigInt yoki son).
2. `findCollision(t, prefix)` — `Map` bilan, `{ m1, m2, tries }` qaytaradi.
3. `findSecondPreimage(t, target, prefix)`.
4. t = 16…32 uchun o'rtacha `tries` ni o'lchab, chiziqli regressiya bilan `log₂ tries ≈ α·t`
   dagi α ni toping.
**Topshiriladi:** kod, α.
**✓** 8 ta test: t = 8, 16, 24 da topilgan juftlar haqiqiy kolliziya; ikkinchi proobraz to'g'ri;
`m1 ≠ m2`; vaqt t = 32 da ≤ 10 s; α ∈ [0,4; 0,6].

### T5-10. Fayllar uchun yaxlitlik manifesti · 10 ball
**Maqsad:** Xesh va HMAC asosida yaxlit tizim qurish (yakuniy ish).
**Asbob:** `code-console`, `file-shelf`.
1. `buildManifest(files)` — har fayl uchun `{ nomi, hajmi, sha256 }`; manifest JSON.
2. `signManifest(manifest, key)` — manifest matnining HMAC-SHA256 si (WebCrypto).
3. `verify(files, manifest, tag, key)` — o'zgargan, o'chirilgan va yangi qo'shilgan fayllar
   ro'yxatini qaytaradi; HMAC mos kelmasa — "manifest soxta".
4. Laboratoriya "hujumchi" sifatida fayllarni va manifestni turli usulda o'zgartiradi
   (5 ta ssenariy); kodingiz har birini to'g'ri aniqlashi kerak.
5. Savol: HMAC o'rniga oddiy `SHA-256(kalit ‖ manifest)` ishlatilsa qanday hujum mumkin
   (uzunlikni kengaytirish)?
**Topshiriladi:** kod, javob.
**✓** 5 ta ssenariy (har biri 1,6 ball, jami 8 ball) va test savoli (2 ball).
