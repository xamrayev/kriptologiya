# Amaliy mashg'ulotlar: topshiriqlar konsepsiyasi

6 ta mavzu × **10 ta amaliy topshiriq**. Har bir mavzu 2 soat, har topshiriq **10 ball**, mavzu
bo'yicha jami **100 ball**.

## Konsepsiya: "tugmani bos" emas, "masalani yech"

Avvalgi variantda topshiriqlar laboratoriyadagi animatsiyalarni ketma-ket bosishdan iborat edi:
talaba ko'rsatmani bajarardi, lekin o'zi hech narsa yechmasdi. Yangi konsepsiyada:

1. **Har topshiriq haqiqiy amaliy ish.** Talabaga masala va o'z varianti beriladi; u natijani
   o'zi topadi: hisoblaydi, tahlil qiladi, buzadi yoki dastur yozadi. Laboratoriya **ish stoli**
   bo'lib qoladi (kalkulyator, jadval, kanal tinglovchisi, kod konsoli, terminal): u yordam
   beradi, lekin javobni o'zi chiqarib bermaydi.
2. **Shaxsiy variant.** Barcha sonlar, matnlar, kalitlar va fayllar talaba ID si asosidagi seed
   bilan generatsiya qilinadi. Qo'shni talabaning javobi to'g'ri kelmaydi.
3. **Natija tekshiriladi, yo'l esa ko'rinadi.** Klient javobni (son, matn, jadval, kod testlari)
   tekshiradi. Oraliq qadamlar (masalan, Evklid jadvali qatorlari) ham bazaga yoziladi, shunda
   o'qituvchi talaba qayerda adashganini ko'radi.
4. **Bir xil zinapoya.** Har mavzuda topshiriqlar bir xil tartibda qiyinlashadi:

| Topshiriqlar | Bosqich | Nima qilinadi |
|---|---|---|
| 1–3 | **Asos** | Algoritmni qo'lda, kichik sonlar va qisqa matnlar bilan bajarish |
| 4–6 | **Qo'llash** | Real vaziyatdagi masala: fayl, kanal, parol, sertifikat |
| 7–8 | **Kriptoanaliz** | Hujumchi rolida buzish, zaiflikni topish, uning narxini o'lchash |
| 9–10 | **Dastur / loyiha** | JS kodi (avtomatik testlar bilan) yoki mavzuni yakunlovchi yaxlit ssenariy |

5. **Javob turlari:** `son` · `matn` · `jadval` (oraliq qadamlar) · `tanlov` (bitta yoki bir
   nechta) · `kod` (Web Worker dagi testlar) · `xulosa` (qisqa matn: o'qituvchi ko'radi, ball
   avtomatik emas, 1–2 ball).
6. **Baholash:** birinchi urinishda to'g'ri bo'lsa to'liq ball; har keyingi xato urinish uchun
   −10% (eng kami 50%); maslahat ko'rilsa −20%.
7. **Vaqt:** 1–6 topshiriqlar darsda bajariladi (~60 daq), 7–10 darsda boshlanadi, yakunlanmasa
   o'qituvchi room da muddat belgilaydi (uyga vazifa).

## Alifbo kelishuvi (2- va 3-mavzular)

Klassik shifrlarda **26 harfli lotin alifbosi** A–Z (n = 26) ishlatiladi. O'zbekcha matnlar
tutuq belgisiz, katta harflarda yoziladi: `O'` → `O`, `G'` → `G`, `SH`, `CH` ikki harf bo'lib
qoladi. Bo'sh joy va tinish belgilari shifrlanmaydi. O'zbek tili harf chastotalari jadvali
laboratoriyada tayyor beriladi (korpus asosida).

## Mavzular

| # | Mavzu | Fayl |
|---|-------|------|
| 1 | Kriptografiyaning roli, qo'llanish sohalari | [01-kriptografiya-roli.md](01-kriptografiya-roli.md) |
| 2 | Kriptologiya asoslari | [02-kriptologiya-asoslari.md](02-kriptologiya-asoslari.md) |
| 3 | Klassik shifrlar (Sezar, Vigenere) va dasturiy realizatsiya | [03-sezar-vigenere.md](03-sezar-vigenere.md) |
| 4 | Diffie-Hellman va RSA ★ birinchi bosqich | [04-diffie-hellman-rsa.md](04-diffie-hellman-rsa.md) |
| 5 | SHA-256 va MD5, kolliziyalar tahlili | [05-xesh-funksiyalar.md](05-xesh-funksiyalar.md) |
| 6 | Raqamli imzo va OpenSSL | [06-raqamli-imzo-openssl.md](06-raqamli-imzo-openssl.md) |

## 60 ta topshiriq bir jadvalda

| № | 1. Roli | 2. Kriptologiya | 3. Sezar/Vigenere | 4. DH + RSA | 5. Xesh | 6. Imzo/OpenSSL |
|---|---|---|---|---|---|---|
| 1 | Kodlash shifrlash emas (hex, Base64) | Modul arifmetikasi va teskari elementlar | Sezar: shifrlash/deshifrlash | Tez darajaga ko'tarish | MD5 va SHA-256 ni hisoblash | RSA imzo qo'lda |
| 2 | Xavfsizlik xizmatlarini aniqlash | Kalitlar fazosi va to'liq tanlash vaqti | Sezarni to'liq tanlash bilan buzish | Primitiv ildiz va tartib | Ko'chki effekti | Imzolarni tekshirish |
| 3 | XOR va bir martalik bloknot | Skitala va ustunli o'rin almashtirish | Sezarni chastota (χ²) bilan buzish | Diffie-Hellman qo'lda | Yuklab olingan fayllar yaxlitligi | Xeshsiz imzoni soxtalashtirish |
| 4 | Ochiq kanalni tinglash (HTTP va HTTPS) | Affin shifr | Vigenere: shifrlash/deshifrlash | DH dasturda (BigInt) | Parol xeshlarini lug'at bilan ochish | OpenSSL: kalit juftligi |
| 5 | Parol kuchi va buzish vaqti | Chastota tahlili | Kasiski testi | Eva: diskret logarifm | Tuz va sekin xesh (PBKDF2) | OpenSSL: faylni imzolash |
| 6 | Parollarni saqlash auditi | Monoalfavit o'rniga qo'yishni buzish | Moslik indeksi | MITM hujumi | Tug'ilgan kun paradoksi | OpenSSL: imzoni tekshirish |
| 7 | Ikki marta ishlatilgan bloknot | Ma'lum ochiq matn hujumi | Vigenereni to'liq buzish | RSA kalitini yasash | Qisqartirilgan xeshda kolliziya | Sertifikatni o'qish va yaratish |
| 8 | Yaxlitlik: CRC va HMAC | Tanlangan ochiq matn hujumi (Hill) | Kalit uzunligi va bardoshlilik | RSA: sonni va matnni shifrlash | Ikkinchi proobraz va MD5 kolliziyasi | Sertifikat zanjirini tekshirish |
| 9 | Sertifikatni o'qish (TLS) | Affin va ustunli shifr dasturda (JS) | Sezar + Vigenere kutubxonasi (JS) | RSA dasturda (BigInt) | Kolliziya ovchisi (JS) | RSA va ECDSA/Ed25519 taqqoslash |
| 10 | Tizim auditi: KriptoLab | Murakkab shifrni uch hujum modelida buzish | Avtomatik kriptoanalizator (JS) | RSA ni buzish | Fayllar uchun yaxlitlik manifesti | Yakuniy: imzolangan hujjat aylanishi |
