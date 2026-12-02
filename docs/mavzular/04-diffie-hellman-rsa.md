# 4-amaliy mashg'ulot. Diffie-Hellman kalit almashinuvi va RSA

**Mavzu:** Diffie-Hellman kalit almashinuv protokolini dasturiy implementatsiya qilish. RSA
algoritmi asosida ma'lumotlarni shifrlash va deshifrlash amaliyotlari.
**Hajm:** 2 soat · **Topshiriqlar:** 10 ta · **Jami ball:** 100

**O'quv natijalari.** Mashg'ulot yakunida talaba:
1. modul bo'yicha darajaga ko'tarishni qo'lda va dasturda bajaradi;
2. DH protokolida umumiy kalitni hisoblaydi va nima uchun Eva uni topa olmasligini tushuntiradi;
3. MITM hujumini va unga qarshi autentifikatsiyani ko'rsatib beradi;
4. RSA kalit juftligini generatsiya qiladi, son va matnni shifrlaydi/deshifrlaydi;
5. RSA xavfsizligi kalit uzunligiga qanday bog'liqligini tajribada ko'radi.

---

## 1. Qisqa nazariya (talabaga "📖 Nazariya" panelida)

### 1.1. Modul arifmetikasi
`a mod n` — a ni n ga bo'lgandagi qoldiq. Soat kabi: 23 soatlik soatda 25 → 2.
Muhim xossa: `(x·y) mod n = ((x mod n)·(y mod n)) mod n` — shuning uchun katta darajalarni
oraliq natijalarni kichraytirib hisoblash mumkin (**tez darajaga ko'tarish**: daraja ikkilik
ko'rinishda yoziladi, har bitda "kvadratga ko'tar", bit 1 bo'lsa "asosga ko'paytir").

**Primitiv ildiz (generator)** `g` — uning darajalari `g¹, g², …, g^(p−1)` mod p barcha
1..p−1 sonlarni hosil qiladi. Masalan p = 23 uchun g = 5 primitiv ildiz.

### 1.2. Diffie-Hellman (1976)
| Qadam | Alisa | Ochiq kanal | Bob |
|-------|-------|-------------|-----|
| 1 | | `p = 23, g = 5` hammaga ma'lum | |
| 2 | maxfiy `a = 6` | | maxfiy `b = 15` |
| 3 | `A = 5⁶ mod 23 = 8` | `A = 8 →` / `← B = 19` | `B = 5¹⁵ mod 23 = 19` |
| 4 | `K = 19⁶ mod 23 = 2` | | `K = 8¹⁵ mod 23 = 2` |

Eva `p, g, A, B` ni ko'radi, lekin `a` yoki `b` ni topish uchun **diskret logarifm** muammosini
yechishi kerak — katta p (2048 bit) da amalda imkonsiz. Ammo Eva kanalga **o'rtaga** kirib
olsa (MITM), Alisa bilan ham, Bob bilan ham alohida kalit kelishadi. Himoya —
ochiq qiymatlarni **imzolash** (autentifikatsiyalangan DH, TLS 1.3 da shunday).

### 1.3. RSA (1977)
1. Ikki katta tub son: `p, q`. 2. `n = p·q`. 3. `φ(n) = (p−1)(q−1)`.
4. `1 < e < φ(n)`, `EKUB(e, φ(n)) = 1` (odatda `e = 65537`).
5. `d = e⁻¹ mod φ(n)` — kengaytirilgan Evklid algoritmi bilan.
6. **Ochiq kalit** `(e, n)` — "ochiq qulf", **yopiq kalit** `(d, n)` — "kalit".
7. Shifrlash `c = mᵉ mod n`, deshifrlash `m = cᵈ mod n` (`m < n`).

Misol: `p = 61, q = 53 → n = 3233, φ = 3120, e = 17, d = 2753`; `m = 65 → c = 2790 → m = 65`.

**Xavfsizlik:** n ni ko'paytuvchilarga ajrata olgan odam d ni topadi. Shuning uchun n ≥ 2048 bit.
"Darslik RSA" (to'ldirishsiz) deterministik: bir xil m → bir xil c; amalda **OAEP** to'ldirish
ishlatiladi. RSA sekin, shuning uchun u odatda faqat simmetrik kalitni uzatish yoki imzo uchun
qo'llanadi (**gibrid sxema**).

---

## 2. Laboratoriya asboblari (2D, SVG)

Asboblar ish stoli vazifasini bajaradi: hisoblashni ko'rsatadi va tekshirishga yordam beradi,
lekin javobni o'zi chiqarib bermaydi (masalan, `power-table` faqat talaba kiritgan qatorni
tekshiradi, keyingisini to'ldirmaydi).

| ID | Asbob | Ko'rinish | Topshiriqlar |
|----|-------|-----------|--------------|
| `mod-ring` | Modul doirasi | p ta belgili doira, gᵏ nuqtalari chiziq bilan tutashadi | 2 |
| `power-table` | Tez daraja jadvali | Daraja bitlari, har qadamda "kvadrat / ko'paytir" qatori | 1, 3, 8 |
| `terminal-alice` / `terminal-bob` | Alisa va Bob terminallari | Ochiq qiymatlar, "seyf"dagi maxfiy son, kalit chirog'i | 3, 6 |
| `channel` + `sniffer` | Aloqa kanali va tinglovchi | Strelkali kanal, paketlar jurnali (Eva ko'rgan hamma narsa) | 3, 5, 6 |
| `mitm-box` | MITM qutisi | Kanal kesilib o'rtaga Eva qo'yiladi; paketlarni almashtirish | 6 |
| `dlog-scanner` | Diskret logarifm skaneri | Hisoblagich, bit uzunligi–vaqt grafigi (log masshtab) | 5 |
| `prime-test` | Miller-Rabin tekshiruvchisi | Har asos uchun `a^d, a^(2d), …` zanjiri, verdikt | 7 |
| `euclid-table` | Kengaytirilgan Evklid jadvali | r, q, s, t ustunlari, qatorma-qator to'ldiriladi | 7, 10 |
| `encoder` | Matn → bloklar | Harf → UTF-8 bayt → bloklar (BigInt) | 8 |
| `factorizer` | Faktorizatsiya | Sinov bo'lish, bit uzunligi–vaqt grafigi (n < 2⁵³) | 10 |
| `calc` | Kalkulyator | BigInt: +, −, ×, ÷, mod, EKUB; `Aᴮ mod N` faqat T4-05, T4-08, T4-10 da | 1–3, 5–8, 10 |
| `code-console` | Kod konsoli | CodeMirror + Web Worker dagi testlar | 4, 9 |

---

## 3. Topshiriqlar

**P** — talabaga xos parametrlar (seed asosida). **✓** — klientdagi tekshirish.

### T4-01. Tez darajaga ko'tarish · 10 ball
**Maqsad:** `gᵏ mod p` ni oz amal bilan, qo'lda hisoblash.
**Variant (P):** p — tub [101, 997], g ∈ [2, p−1], k ∈ [40, 250].
1. k ni ikkilik ko'rinishda yozing.
2. `power-table` da chapdan o'ngga yuring: registr = 1; har bitda `r = r² mod p`, bit 1 bo'lsa
   `r = r·g mod p`. Har qatorni o'zingiz to'ldiring.
3. Natijani va amallar sonini (kvadratlar + ko'paytirishlar) yozing; oddiy usuldagi `k − 1` ko'paytirish
   bilan solishtiring.
4. 2048 bitli daraja uchun tez usulda taxminan nechta amal bo'ladi?
**Topshiriladi:** jadval qatorlari, natija, amallar soni, javob (≈ 3072, oraliq 2048–4096).
**✓** Har qator, natija va son to'g'ri (misol: `5¹³ mod 23 = 21`).

### T4-02. Primitiv ildiz va element tartibi · 10 ball
**Maqsad:** DH uchun g ni to'g'ri tanlash va noto'g'ri g ning oqibatini ko'rish.
**Variant (P):** p — tub [23, 61], 4 ta nomzod g.
1. `p − 1` ni tub ko'paytuvchilarga ajrating.
2. Har g uchun tartibini toping: `gᵈ mod p = 1` bo'ladigan eng kichik d (u `p − 1` ning bo'luvchisi).
   Primitivlik testi: `p − 1` ning har bir tub bo'luvchisi q uchun `g^((p−1)/q) mod p ≠ 1`.
   Natijani `mod-ring` da ko'z bilan tasdiqlang.
3. Primitiv ildizlarni belgilang.
4. Tartibi kichik g (masalan, 2 yoki p−1) tanlansa, DH umumiy kaliti nechta qiymatdan birini
   qabul qiladi? Bu Eva uchun nimani anglatadi?
**Topshiriladi:** `p − 1` ning ko'paytuvchilari, 4 ta tartib, primitiv ildizlar, javob.
**✓** Tartiblar va javob to'g'ri (misol: p = 23 da 5 — tartibi 22, 2 — tartibi 11).

### T4-03. Diffie-Hellman qo'lda · 10 ball
**Maqsad:** Protokolni Alisa va Bob uchun to'liq bajarish.
**Variant (P):** p — tub [101, 997], g — primitiv ildiz, a, b ∈ [2, p−2].
1. Alisa uchun `A = gᵃ mod p`, Bob uchun `B = gᵇ mod p` ni `power-table` da hisoblang.
2. A va B ni kanal orqali yuboring (jurnalga yoziladi, `sniffer` ularni ko'radi).
3. `K = Bᵃ mod p` va `K = Aᵇ mod p` ni hisoblang: ikkalasi teng bo'lishi kerak.
4. Eva ro'yxatini to'ldiring: u nimalarni biladi (p, g, A, B), nimalarni bilmaydi (a, b, K)?
**Topshiriladi:** A, B, K, Eva ro'yxati.
**✓** A, B, K va ro'yxat to'g'ri (misol: 23/5/6/15 → A = 8, B = 19, K = 2).

### T4-04. Diffie-Hellman dasturda (JavaScript, BigInt) · 10 ball
**Maqsad:** `modPow` va DH funksiyalarini real o'lchamdagi sonlar uchun yozish.
**Asbob:** `code-console`.
1. `modPow(base, exp, mod)` — tez darajaga ko'tarish, `BigInt`, `**` operatorisiz.
2. `dhPublic(p, g, secret)` va `dhShared(p, other, secret)`.
3. `randomSecret(p)` — `crypto.getRandomValues` bilan `[2, p−2]` oraliqda.
4. Testlar o'tgach kodingiz terminallarga ulanadi: RFC 3526 dagi 2048 bitli guruh bilan protokol
   bajariladi, umumiy kalitning birinchi 16 hex belgisini yozing.
**Topshiriladi:** kod, kalit boshlanishi.
**✓** 8 ta test: `exp = 0`, `mod = 1`, misol qiymatlari, 2048 bitli p, tasodifiy sir oralig'i,
vaqt ≤ 3 s; kalit boshlanishi kod natijasiga mos.

### T4-05. Eva tinglaydi: diskret logarifm · 10 ball
**Maqsad:** Kichik p da DH buzilishini va p kattalashganda imkonsizligini o'lchash.
**Variant (P):** `sniffer` jurnalida ushlangan p (tub [1009, 9973]), g, A, B.
1. `gˣ mod p = A` bo'lguncha x ni tanlab a ni toping (`dlog-scanner` yoki o'z hisobingiz).
2. `K = Bᵃ mod p` ni hisoblang.
3. Skanerni 16, 20, 24, 28 bitli p uchun ishga tushiring, vaqtlarni jadvalga yozing.
4. Grafik bo'yicha: p ning har 1 bit o'sishi vaqtni necha marta oshiradi? 2048 bitli p uchun
   kattalik tartibini toping (yillarda).
**Topshiriladi:** a, K, 4 ta vaqt, o'sish koeffitsienti (≈ 2), 2048 bit uchun 10 ning darajasi.
**✓** a, K to'g'ri; koeffitsient [1,6; 2,5]; daraja ≥ 10⁵⁰⁰ yil tartibida (tushuntirish bilan).

### T4-06. O'rtadagi odam (MITM) hujumi · 10 ball
**Maqsad:** Autentifikatsiyasiz DH ning zaifligini amalda ko'rsatish.
**Variant (P):** p, g, a, b, Evaning e₁, e₂; Alisaning shifrlangan xabari.
1. `mitm-box` ni yoqing. Eva Bobga `E₂ = g^e₂`, Alisaga `E₁ = g^e₁` yuboradi.
2. Hisoblang: `K_AE` (Alisa–Eva) va `K_EB` (Eva–Bob).
3. Alisa xabarni `K_AE mod 26` siljishli Sezar bilan yubordi. Eva sifatida uni o'qing, matnni
   o'zgartiring (summani) va `K_EB mod 26` bilan qayta shifrlab Bobga yuboring.
4. Himoya: Alisa va Bob kalitlarini telefonda "barmoq izi" (`K mod 100`) orqali solishtirishadi.
   Hujum qanday aniqlanadi? (tanlov savoli)
**Topshiriladi:** K_AE, K_EB, ochilgan xabar (`BOB HISOBIGA … SOM`), Bobga ketgan shifrmatn
(`EVA HISOBIGA … SOM`, K_EB mod 26 siljish), test savoli.
**✓** Barcha qiymatlar to'g'ri.

### T4-07. RSA kalit juftligini yasash · 10 ball
**Maqsad:** p, q dan yopiq kalit d gacha butun zanjirni bajarish.
**Variant (P):** 8 ta nomzod son [1000, 9999] (2–3 tasi Karmaykl yoki psevdotub, 3 tasi tub),
e nomzodlari {3, 5, 17, 257, 65537}.
1. `prime-test` da Miller-Rabin bilan nomzodlarni tekshiring; `2^(n−1) mod n = 1` (Ferma) bo'lsa ham
   murakkab bo'lgan sonni toping.
2. Tub sonlardan p ≠ q tanlang; `n = p·q`, `φ(n) = (p−1)(q−1)`.
3. `EKUB(e, φ) = 1` bo'lgan eng kichik e ni tanlang.
4. `euclid-table` da kengaytirilgan Evklidni qatorma-qator bajarib `d = e⁻¹ mod φ(n)` ni toping;
   `e·d mod φ(n) = 1` ni tekshiring.
**Topshiriladi:** tub sonlar, "Ferma aldagan" son, n, φ(n), e, Evklid jadvali, d.
**✓** Barchasi to'g'ri (misol: 61, 53, e = 17 → n = 3233, φ = 3120, d = 2753).

### T4-08. RSA bilan son va matnni shifrlash · 10 ball
**Maqsad:** `c = mᵉ mod n`, `m = cᵈ mod n` va matnni bloklarga bo'lish.
**Variant (P):** T4-07 kaliti; m ∈ [2, n−1]; 6–10 harfli so'z; kattaroq kalit (n ≈ 2³²).
1. `power-table` da `c = mᵉ mod n` ni, keyin `cᵈ mod n` ni hisoblang: m qaytdimi?
2. So'zni UTF-8 baytlarga aylantiring. n ≈ 2³² uchun blokka nechta bayt sig'adi (`256ᵏ < n`)?
3. Bloklarni `m = b₀·256ᵏ⁻¹ + … + bₖ₋₁` ko'rinishida yig'ing va har birini shifrlang.
4. Blok ≥ n bo'lsa deshifrlashda nima chiqishini sinab ko'ring va tushuntiring.
**Topshiriladi:** c, tiklangan m, blok uzunligi, shifrmatn bloklari, javob.
**✓** Barchasi to'g'ri (misol: n = 3233, e = 17, m = 65 → c = 2790).

### T4-09. RSA dasturda (JavaScript, BigInt) · 10 ball
**Maqsad:** To'liq RSA implementatsiyasi.
**Asbob:** `code-console` (T4-04 dagi `modPow` tayyor holda ulanadi).
1. `egcd(a, b)` va `modInv(e, phi)`.
2. `isProbablePrime(n, k)` — Miller-Rabin.
3. `generateKeys(bits)` — tasodifiy p, q (`crypto.getRandomValues`), e = 65537, d.
4. `encryptText(str, pub)` va `decryptText(blocks, priv)` — T4-08 dagi bloklash bilan.
**Topshiriladi:** kod.
**✓** 10 ta test: modInv, ma'lum tub/murakkab/Karmaykl sonlar, 512 va 1024 bitli kalitlar,
`decrypt(encrypt(m)) = m` (20 ta xabar), o'zbekcha matn (`o'`, `g'`), vaqt ≤ 5 s.

### T4-10. RSA ni buzish · 10 ball
**Maqsad:** RSA xavfsizligi nimaga tayanishini hujumchi rolida ko'rish.
**Variant (P):** (a) ochiq kalit (n — 32–40 bit, e) va ushlangan c; (b) kattaroq kalit (512 bit)
bilan "HA" yoki "YO'Q" javobi shifrlangan c'.
1. (a) `factorizer` bilan n ni p × q ga ajrating; φ(n) va d ni tiklang (`euclid-table`).
2. c ni deshifrlang, ochiq matnni yozing.
3. Faktorizatsiyani 32, 40, 48, 52 bitli n da ishga tushiring; grafikdan 2048 bit uchun xulosa.
4. (b) n ni ajratib bo'lmaydi. Lekin "darslik RSA" deterministik: "HA" va "YO'Q" ni o'zingiz
   ochiq kalit bilan shifrlang va c' bilan solishtiring. Qaysi javob yuborilgan?
5. Savol: OAEP to'ldirish bu hujumni qanday to'xtatadi?
**Topshiriladi:** p, q, d, ochiq matn, 4 ta vaqt, "HA/YO'Q", javob.
**✓** p, q, d, matn, javob to'g'ri; vaqt jadvali to'ldirilgan; test savoli.

---

## 4. Ballar va o'qituvchi uchun izoh

- Har topshiriq 10 ball, jami 100. Birinchi urinishda to'g'ri — to'liq ball; har keyingi xato
  urinish −10% (minimum 50%); maslahat ko'rilsa −20%.
- Vaqt taqsimoti: T4-01 … T4-03 (30 daq), T4-05, T4-06 (25 daq), T4-07, T4-08 (30 daq),
  muhokama (10 daq). T4-04, T4-09 (dastur) va T4-10 darsda boshlanadi, tugallanmasa uyga.
- Barcha misol qiymatlari (23/5/6/15 → K = 2; 61/53/17 → d = 2753, 65 → 2790; 5¹³ mod 23 = 21)
  birlik testlarda tekshiriladi.
