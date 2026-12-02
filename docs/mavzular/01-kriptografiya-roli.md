# 1-amaliy mashg'ulot. Kriptografiyaning roli, qo'llanish sohalari

**Hajm:** 2 soat · **Topshiriqlar:** 10 · **Jami ball:** 100

**O'quv natijalari.** Talaba: kodlash va shifrlashni farqlaydi; vaziyatda qaysi xavfsizlik
xizmati (maxfiylik, yaxlitlik, autentifikatsiya, rad etib bo'lmaslik) kerakligini aniqlaydi;
ochiq kanalda nimalar ko'rinishini amalda ko'radi; parollar va sertifikatlarni tahlil qiladi;
real tizimda kriptografik zaifliklarni topadi.

**Laboratoriya asboblari:** `codec` (matn ↔ bayt ↔ hex ↔ Base64), `xor-bench` (baytlar ustida
XOR), `sniffer` (kanal tinglovchisi: paketlar ro'yxati va xom baytlar), `cert-viewer`
(sertifikat maydonlari), `entropy-calc` (kalkulyator + darajalar), `db-dump` (jadval ko'rinishida
bazadan nusxa), `hash-tool` (MD5/SHA-256/HMAC, 5-mavzudagi bilan umumiy).

---

### T1-01. Kodlash shifrlash emas · 10 ball
**Maqsad:** Hex va Base64 kalitsiz ochiladigan **kodlash** ekanini amalda ko'rish.
**Variant (P):** 3 ta qator: (a) o'zbekcha ism-familiya (UTF-8, `o'`, `sh` bilan),
(b) Base64 dagi "yashirin" parol, (c) hex dagi HTTP sarlavha `Authorization: Basic …`.
1. (a) qatorni UTF-8 baytlarga aylantiring: nechta bayt? Nima uchun harflar sonidan farq qiladi?
2. (a) ning hex va Base64 ko'rinishini yozing.
3. (b) ni Base64 dan dekodlang.
4. (c) dan login va parolni chiqaring (Base64 ichida `login:parol`).
**Topshiriladi:** baytlar soni, hex, Base64, dekodlangan parol, login va parol.
**✓** Barcha qiymatlar aniq mos kelishi kerak.

### T1-02. Xavfsizlik xizmatini aniqlash · 10 ball
**Maqsad:** Real vaziyatlarda kerakli kriptografik xizmatni va mexanizmni tanlash.
**Variant (P):** 8 ta vaziyat 30 talik bankdan tanlanadi (masalan: "bank SMS kodi",
"diplom PDF ga ERI", "Wi-Fi paroli", "dasturni yangilash fayli", "elektron saylov byulleteni",
"Telegram maxfiy chati", "to'lov terminali cheki", "parollar bazasi").
1. Har vaziyat uchun buzilishi mumkin bo'lgan xizmat(lar)ni belgilang: M / Ya / A / R.
2. Mos mexanizmni tanlang: shifrlash, xesh, MAC, raqamli imzo, sertifikat, kalit kelishish.
3. Bitta vaziyat uchun hujum ssenariysini 2–3 gapda yozing (xulosa).
**Topshiriladi:** 8 × (xizmatlar + mexanizm) jadvali, 1 ta xulosa.
**✓** Jadval: har katak uchun ball (to'liq moslik ≥ 7/8 talab qilinadi). Xulosa o'qituvchiga.

### T1-03. XOR va bir martalik bloknot · 10 ball
**Maqsad:** Eng sodda mukammal shifrni qo'lda bajarish.
**Variant (P):** 6–8 harfli xabar, shu uzunlikdagi tasodifiy kalit (hex).
1. Xabarni ASCII baytlarga aylantiring.
2. `C = P ⊕ K` ni bayt-bayt hisoblang (ikkilik ko'rinishda kamida 2 baytni qo'lda).
3. `C ⊕ K` dan P qaytishini tekshiring.
4. Boshqa "soxta" kalit K' ni toping: `C ⊕ K'` = ixtiyoriy siz tanlagan bir xil uzunlikdagi so'z.
   Nima uchun bu bloknotning mukammalligini ko'rsatadi?
**Topshiriladi:** C (hex), K' (hex), xulosa.
**✓** C to'g'ri; `C ⊕ K'` haqiqatan talaba yozgan so'zni beradi.

### T1-04. Ochiq kanalni tinglash: HTTP va HTTPS · 10 ball
**Maqsad:** Shifrlanmagan va shifrlangan trafikda tinglovchi nimani ko'rishini aniqlash.
**Variant (P):** `sniffer` da 2 ta yozib olingan sessiya: HTTP orqali login (forma POST) va
HTTPS (TLS 1.3) orqali shu sayt.
1. HTTP sessiyasidan login, parol va sessiya cookie sini toping.
2. HTTPS sessiyasidan nimalar baribir ko'rinadi: server IP, port, SNI dagi domen, paketlar soni
   va hajmi, vaqt.
3. Ko'rinmaydigan narsalarni belgilang: URL yo'li, cookie, parol, sahifa matni.
4. Savol: tinglovchi HTTPS dan qaysi sahifa ochilganini **hajm bo'yicha** taxmin qila oladimi?
**Topshiriladi:** login, parol, cookie; HTTPS uchun "ko'rinadi / ko'rinmaydi" ro'yxati; javob.
**✓** Qiymatlar va ro'yxat to'g'ri.

### T1-05. Parol kuchi va buzish vaqti · 10 ball
**Maqsad:** Parol entropiyasini hisoblash va hujum tezligiga qarab xavfni baholash.
**Variant (P):** 5 ta parol (`aziz1999`, 4 raqamli PIN, 12 belgili tasodifiy, 4 so'zli
parol-ibora, …), hujum tezliklari: onlayn 10/s, oflayn MD5 10¹⁰/s, oflayn bcrypt 10⁴/s.
1. Har parol uchun alifbo kuchi N va uzunlik L ni aniqlang, `H = L·log₂N` bit.
2. Lug'atdagi so'zdan iborat parol uchun entropiyani so'zlar soni bo'yicha hisoblang
   (lug'at hajmi berilgan).
3. Har tezlikda o'rtacha buzish vaqti: `2^(H−1) / tezlik`.
4. Parollarni eng kuchsizdan eng kuchliga tartiblang.
**Topshiriladi:** H (±0,5 bit), 3 ta vaqt (kattalik tartibi), tartib.
**✓** H va vaqtning tartibi (10 ning darajasi) to'g'ri.

### T1-06. Parollarni saqlash auditi · 10 ball
**Maqsad:** Turli saqlash usullarining oqibatini bazadan nusxa (dump) misolida ko'rish.
**Variant (P):** 4 ta saytning `users` jadvali (har birida 10 ta foydalanuvchi): (A) ochiq matn,
(B) MD5 tuzsiz, (C) SHA-256 + tuz, (D) bcrypt. 1000 so'zli lug'at.
1. Har bazada bir xil parolli foydalanuvchilarni toping (qaysi bazada ko'rinadi?).
2. B bazadagi xeshlarni lug'at bilan oching (`hash-tool` da lug'atni xeshlab solishtirish).
3. C bazada bitta foydalanuvchi uchun shu ishni bajaring: nechta xesh hisoblash kerak bo'ldi?
4. Bazalarni xavfsizlik bo'yicha tartiblang va har biri uchun bitta tavsiya yozing.
**Topshiriladi:** takrorlanuvchi parollar ro'yxati, B dan ochilgan parollar, C uchun hisoblashlar
soni, tartib.
**✓** Ochilgan parollar va tartib to'g'ri.

### T1-07. Ikki marta ishlatilgan bloknot · 10 ball
**Maqsad:** Kalitni qayta ishlatish mukammal shifrni ham buzishini ko'rsatish.
**Variant (P):** bir xil kalit bilan shifrlangan 2 ta shifrmatn (hex), birinchi xabar
standart sarlavha bilan boshlanadi (`HISOBOT: `), ikkinchi xabar noma'lum.
1. `C₁ ⊕ C₂ = P₁ ⊕ P₂` ekanini tushuntiring va hisoblang.
2. Ma'lum bo'lak (`HISOBOT: `) ni joylab P₂ ning boshini oching.
3. "Sudrab yurish" (crib dragging): P₂ dagi ma'noli so'zlarni taxmin qilib P₁ ni davom ettiring.
4. Ikkala xabarni to'liq tiklang.
**Topshiriladi:** P₁ va P₂.
**✓** Ikkala matn to'liq mos.

### T1-08. Yaxlitlik: nazorat yig'indisi va HMAC · 10 ball
**Maqsad:** Oddiy nazorat yig'indisi hujumchidan himoya qilmasligini, MAC esa qilishini ko'rish.
**Variant (P):** to'lov buyrug'i `KIMGA=…;SUMMA=…;` va uning CRC-32 si; maxfiy kalit K bilan
HMAC-SHA256.
1. Buyruqni tekshiring: CRC-32 mosmi?
2. Hujumchi sifatida summani o'zgartiring va yangi CRC-32 ni hisoblang: qabul qiluvchi buni
   sezadimi?
3. Endi buyruq HMAC bilan himoyalangan. Summani o'zgartiring: kalitsiz to'g'ri HMAC yasab
   bo'ladimi?
4. Kalit bilan haqiqiy buyruqning HMAC ini hisoblang va tekshiring.
**Topshiriladi:** soxta buyruq + uning CRC-32 si, haqiqiy HMAC (hex), xulosa.
**✓** CRC-32 va HMAC qiymatlari to'g'ri.

### T1-09. TLS sertifikatini o'qish · 10 ball
**Maqsad:** Brauzer "qulf" belgisi ortida nima turganini aniqlash.
**Variant (P):** 4 ta sertifikat (PEM): bittasi to'g'ri, bittasining muddati o'tgan, bittasi
boshqa domen uchun, bittasini noma'lum (o'zi imzolagan) CA bergan. Tekshirish sanasi va
ochilayotgan domen berilgan.
1. `cert-viewer` da har birining Subject, SAN, Issuer, amal qilish muddati, ochiq kalit algoritmi
   va uzunligini yozing.
2. Har sertifikat uchun brauzer nima deyishini aniqlang: ishonchli / muddati o'tgan / domen mos
   emas / noma'lum CA.
3. Savol: sertifikat trafikni shifrlaydimi yoki boshqa vazifani bajaradimi?
**Topshiriladi:** 4 × maydonlar jadvali, 4 ta verdikt, javob.
**✓** Maydonlar va verdiktlar to'g'ri.

### T1-10. Tizim auditi: KriptoLab · 10 ball
**Maqsad:** Real tizimda (shu laboratoriyaning o'zida) kriptografik qarorlarni baholash.
**Variant (P):** KriptoLab arxitekturasining soddalashtirilgan tavsifi: PIN ochiq saqlanadi,
o'qituvchi paroli Argon2id, sessiya cookie si, HTTP/HTTPS rejimlari, offline navbat.
Har talabaga 3 ta "kiritilgan" xato bilan turlicha variant (masalan, cookie `HttpOnly` siz,
sessiya ID si ketma-ket raqam, javoblar klientda ochiq saqlangan).
1. Har komponent uchun qaysi xizmat ta'minlanayotganini va qaysi buzilganini aniqlang.
2. Variantdagi 3 ta zaiflikni toping (ro'yxatdan tanlash + izoh).
3. Har zaiflik uchun aniq kriptografik tuzatish taklif qiling (mexanizm + qisqa asos).
4. PIN ni ochiq saqlash qarorini muhokama qiling: qanday xavf qabul qilingan va u qanday
   kamaytirilgan?
**Topshiriladi:** 3 ta zaiflik, 3 ta tuzatish, xulosa.
**✓** Zaifliklar avtomatik tekshiriladi; tuzatishlar va xulosa o'qituvchiga (2 ball).
