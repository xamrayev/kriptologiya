# 6-amaliy mashg'ulot. Raqamli imzo va OpenSSL

**Hajm:** 2 soat · **Topshiriqlar:** 10 · **Jami ball:** 100

**O'quv natijalari.** Talaba: RSA imzosini qo'lda yaratadi va tekshiradi; nima uchun xabar emas,
uning xeshi imzolanishini hujum orqali ko'rsatadi; OpenSSL bilan kalit juftligi yaratadi, faylni
imzolaydi va imzoni tekshiradi; sertifikatni o'qiydi, yaratadi va zanjirini tekshiradi;
RSA, ECDSA va Ed25519 ni o'lcham va tezlik bo'yicha taqqoslaydi.

**Laboratoriya asboblari:** `power-table` va `euclid-table` (4-mavzudan), `hash-tool`
(5-mavzudan), `openssl-term` (brauzer ichidagi OpenSSL terminal simulyatori: WebCrypto va
JS kutubxona asosida; `genpkey`, `pkey`, `rsa`, `dgst`, `pkeyutl`, `req`, `x509`, `verify`,
`base64`, `ls`, `cat`, `xxd` buyruqlari; virtual fayl tizimi), `cert-viewer`, `chain-view`
(CA → oraliq → foydalanuvchi zanjiri), `doc-desk` (hujjatlar stoli: fayl + imzo + sertifikat).

Simulyatorning cheklovi: buyruqlar va natija formati haqiqiy OpenSSL 3.x ga mos, lekin faqat
darsda kerakli kalitlar (opsiyalar) qo'llab-quvvatlanadi; noma'lum kalitda yordam matni chiqadi.

---

### T6-01. RSA imzo qo'lda · 10 ball
**Maqsad:** `s = hᵈ mod n` va `sᵉ mod n = h` ni bajarish.
**Variant (P):** kichik RSA kalit (4-mavzudagidek, n ∈ [3000, 60000]); qisqa xabar;
`h = SHA-256(xabar) mod n` (xesh laboratoriyada beriladi).
1. h ni yopiq kalit bilan imzolang: `s = hᵈ mod n` (`power-table`).
2. Ochiq kalit bilan tekshiring: `sᵉ mod n` h ga tengmi?
3. Xabarda bitta harfni o'zgartiring, yangi h' ni oling: eski s bilan tekshiruv nima beradi?
4. Shifrlash va imzolashda qaysi kalit qayerda ishlatilishini jadvalga yozing.
**Topshiriladi:** s, tekshiruv natijasi, h', jadval.
**✓** Barchasi to'g'ri (misol: n = 3233, d = 2753, h = 123 → s = 2746, `2746¹⁷ mod 3233 = 123`).

### T6-02. Imzolarni tekshirish · 10 ball
**Maqsad:** Ochiq kalit bilan haqiqiy va soxta hujjatlarni ajratish.
**Variant (P):** "Dekanat" ning ochiq kaliti; 6 ta (xabar, imzo) juftligi: 2 tasi haqiqiy, qolganlarida
xabar o'zgartirilgan, imzo o'zgartirilgan, boshqa kalit bilan imzolangan, imzo boshqa xabardan
ko'chirilgan.
1. Har juftlik uchun h ni hisoblang va `sᵉ mod n` bilan solishtiring.
2. Haqiqiylarni belgilang; soxtalarining har biri uchun sababni tanlang.
3. Savol: imzo maxfiylikni ta'minlaydimi? Qaysi xizmatlarni ta'minlaydi?
**Topshiriladi:** 6 ta verdikt va sabab, javob.
**✓** Verdiktlar va sabablar to'g'ri.

### T6-03. Xeshsiz imzoni soxtalashtirish · 10 ball
**Maqsad:** "Darslik RSA" imzosining multiplikativ zaifligini ko'rsatish va xesh nima uchun
kerakligini tushunish.
**Variant (P):** ochiq kalit (e, n); xeshsiz (to'g'ridan-to'g'ri `s = mᵈ mod n`) imzolangan ikki son
m₁, m₂ va ularning imzolari s₁, s₂; hujumchi imzolatmoqchi bo'lgan m₃ = m₁·m₂ mod n.
1. Yopiq kalitsiz m₃ uchun imzo yasang: `s₃ = s₁·s₂ mod n`. Tekshiring: `s₃ᵉ mod n = m₃`.
2. Mavjudlik soxtaligi: ixtiyoriy s ni tanlang, `m = sᵉ mod n` ni hisoblang. (m, s) haqiqiy
   imzolangan juftmi?
3. Endi h = SHA-256(m) imzolanadi deb faraz qiling: 1-qadamdagi hujum nima uchun ishlamaydi?
**Topshiriladi:** s₃, (m, s) juftligi, javob.
**✓** s₃ va (m, s) tekshiruvdan o'tadi; test savoli.

### T6-04. OpenSSL: kalit juftligi · 10 ball
**Maqsad:** Real o'lchamdagi kalitlarni yaratish va tarkibini o'qish.
**Asbob:** `openssl-term`.
1. `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out talaba.key`
2. `openssl pkey -in talaba.key -pubout -out talaba.pub`
3. `openssl pkey -in talaba.key -text -noout` — modulus, publicExponent, prime1, prime2 ni toping.
4. PEM faylning birinchi va oxirgi qatorlari nima? Ochiq kalit faylida qaysi maydonlar yo'q?
5. Savol: `talaba.key` ni kimga berish mumkin, `talaba.pub` ni-chi?
**Topshiriladi:** modulusning birinchi 8 hex belgisi, publicExponent, modulus bit uzunligi, javoblar.
**✓** Qiymatlar talaba yaratgan fayldan klientda qayta o'qiladi va solishtiriladi.

### T6-05. OpenSSL: faylni imzolash · 10 ball
**Maqsad:** Hujjatni SHA-256 + RSA bilan imzolash.
**Variant (P):** virtual fayl tizimida `ariza.txt` (talabaga xos matn).
1. `openssl dgst -sha256 ariza.txt` — xeshni yozing.
2. `openssl dgst -sha256 -sign talaba.key -out ariza.sig ariza.txt`
3. `xxd ariza.sig | head` yoki `ls -l` bilan imzo hajmini aniqlang. Nima uchun aynan shu hajm?
4. `openssl base64 -in ariza.sig` — imzoni matn ko'rinishida yuborish uchun tayyorlang.
**Topshiriladi:** xesh, imzo hajmi (baytda), Base64 imzo.
**✓** Xesh to'g'ri; hajm = 256; imzo T6-04 dagi ochiq kalit bilan tekshiruvdan o'tadi.

### T6-06. OpenSSL: imzoni tekshirish · 10 ball
**Maqsad:** Boshqa tomondan kelgan hujjatlarni tekshirish.
**Variant (P):** `dekan.pub` va 4 ta (fayl, imzo) juftligi: `buyruq1.txt`/`.sig` … `buyruq4.txt`/`.sig`.
Ulardan 1–2 tasi o'zgartirilgan.
1. `openssl dgst -sha256 -verify dekan.pub -signature buyruq1.sig buyruq1.txt` — har biri uchun.
2. `Verified OK` / `Verification failure` natijalarini yozing.
3. Soxta fayldagi o'zgarishni toping (asl nusxa bilan `cat` orqali solishtiring).
4. O'z faylingizni (T6-05) qo'shningizning ochiq kaliti bilan tekshirsangiz nima chiqadi va
   nima uchun?
**Topshiriladi:** 4 ta natija, o'zgarish, javob.
**✓** Natijalar va o'zgarish to'g'ri.

### T6-07. Sertifikatni o'qish va yaratish · 10 ball
**Maqsad:** Sertifikat ochiq kalitni egasiga qanday bog'lashini tushunish.
**Asbob:** `openssl-term`, `cert-viewer`.
1. `openssl req -new -key talaba.key -subj "/CN=<F.I.Sh.>/O=<guruh>" -out talaba.csr` — so'rov
   yarating.
2. `openssl req -in talaba.csr -verify -noout` — so'rov kim tomonidan imzolangan?
3. `openssl x509 -req -in talaba.csr -signkey talaba.key -days 30 -out talaba.crt` — o'zi imzolagan
   sertifikat.
4. `openssl x509 -in talaba.crt -text -noout`: Subject, Issuer, Serial, Not Before/After,
   Public Key Algorithm, Signature Algorithm.
5. Savol: nima uchun o'zi imzolagan sertifikatga brauzer ishonmaydi?
**Topshiriladi:** maydonlar jadvali, javob.
**✓** Maydonlar talaba yaratgan sertifikatdan qayta o'qiladi; Subject = Issuer; muddat 30 kun.

### T6-08. Sertifikat zanjirini tekshirish · 10 ball
**Maqsad:** Ishonch zanjiri qanday tekshirilishini amalda ko'rish.
**Variant (P):** `root.crt` (ildiz CA), `inter.crt` (oraliq CA) va 5 ta foydalanuvchi sertifikati:
bittasi to'g'ri; bittasining muddati o'tgan; bittasini boshqa oraliq CA imzolagan; bittasining
imzosi buzilgan; bittasining nomi so'ralgan domenga mos emas.
1. `openssl verify -CAfile root.crt -untrusted inter.crt userN.crt` — har biri uchun.
2. Xato kodlarini yozing va ularni sababga moslang.
3. `chain-view` da to'g'ri sertifikat zanjirini chizing: har bo'g'inda kim kimni imzolagan
   (Issuer → Subject)?
4. Savol: ildiz CA ning yopiq kaliti o'g'irlansa nima bo'ladi?
**Topshiriladi:** 5 ta natija va sabab, zanjir, javob.
**✓** Natijalar, sabablar va zanjir to'g'ri.

### T6-09. RSA, ECDSA va Ed25519 ni taqqoslash · 10 ball
**Maqsad:** Zamonaviy imzo algoritmlarini o'lcham va tezlik bo'yicha solishtirish.
**Asbob:** `openssl-term`.
1. Uchta kalit yarating: RSA-2048, ECDSA (`-algorithm EC -pkeyopt ec_paramgen_curve:P-256`),
   Ed25519.
2. Har biri bilan bir xil faylni imzolang (Ed25519 da `pkeyutl -sign -rawin`) va tekshiring.
3. Jadval: yopiq/ochiq kalit fayli hajmi, imzo hajmi, 100 ta imzolash va 100 ta tekshirish vaqti
   (`speed` buyrug'i yoki laboratoriya taymeri).
4. Bir faylni ECDSA bilan ikki marta imzolang: imzolar bir xilmi? RSA PKCS#1 v1.5 da-chi?
   Nima uchun?
**Topshiriladi:** jadval, javoblar.
**✓** Imzo hajmlari to'g'ri (256 / 70–72 / 64 bayt); ECDSA imzolari har xil, RSA bir xil;
vaqtlar to'ldirilgan.

### T6-10. Yakuniy: imzolangan hujjat aylanishi · 10 ball
**Maqsad:** Kalit, sertifikat, imzo va tekshiruvni bitta real jarayonda birlashtirish.
**Ssenariy:** talaba "Fakultet CA" dan sertifikat oladi, ariza imzolaydi, dekanat tekshiradi.
1. CSR yarating va `doc-desk` orqali "Fakultet CA" ga yuboring (laboratoriya CA vazifasini bajarib,
   `talaba.crt` ni qaytaradi).
2. `openssl verify` bilan sertifikatingizni CA ga nisbatan tekshiring.
3. Variantdagi arizani imzolang va to'plamni yuboring: `ariza.txt`, `ariza.sig`, `talaba.crt`.
4. Dekanat tekshiradi: laboratoriya natijani qaytaradi (yashil yoki qizil, sababi bilan).
5. Hujumchi rolida: arizadagi summani o'zgartiring va qayta yuboring, natijani yozing; keyin
   boshqa talabaning sertifikati bilan yuborib ko'ring.
6. Xulosa: bu jarayonda yaxlitlik, autentifikatsiya va rad etib bo'lmaslikni qaysi qism ta'minladi?
   Maxfiylik ta'minlandimi?
**Topshiriladi:** to'plam (3 fayl), 2 ta hujum natijasi, xulosa.
**✓** To'plam dekanat tekshiruvidan o'tadi (6 ball); hujum natijalari to'g'ri (2 ball);
xulosa o'qituvchiga (2 ball).
