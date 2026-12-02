# 1. Talablar

## 1.1. Maqsad

"Kriptografiya usullari" fanining 6 ta amaliy mashg'uloti uchun brauzerda ishlaydigan virtual
laboratoriya. Talaba har bir mavzu bo'yicha qisqa nazariyani o'qiydi, 10 ta amaliy topshiriqni
ketma-ket qadamlar bo'yicha bajaradi va natijani o'ng tomondagi vizual laboratoriyada ko'radi.
O'qituvchi guruh (room) ochadi va talabalar natijalarini kuzatadi.

## 1.2. Funksional talablar

### Mashg'ulot sahifasi
| ID | Talab |
|----|-------|
| F-01 | Ekran yuqorisida 6 ta mavzu tabi. Hozircha faqat 4-tab faol, qolganlari "tez orada" holatida. |
| F-02 | Har bir mavzuda qisqa nazariy ma'lumot (5–10 daqiqada o'qiladigan hajm), alohida ochiladigan panelda. |
| F-03 | Chap panelda mavzu bo'yicha **10 ta amaliy topshiriq**, oddiydan murakkabga (asos → qo'llash → kriptoanaliz → dastur/loyiha), har biri 10 ball. Konsepsiya: [mavzular/README.md](mavzular/README.md). |
| F-04 | Har bir topshiriq: maqsad, **bajarish ketma-ketligi** (raqamlangan qadamlar), javob maydoni, "Tekshirish" tugmasi, maslahat. |
| F-05 | Qadamlar laboratoriya bilan bog'langan: qadam faollashganda kerakli asbob o'ng tomonda yoritiladi. |
| F-06 | O'ng panelda kriptografik vizual laboratoriya (**2D, SVG**): qurilmalar, asboblar, aloqa kanali, animatsiyalar. |
| F-07 | Har bir talabaga topshiriq parametrlari (p, g, a, b, p, q, e ...) **shaxsan** generatsiya qilinadi (talaba ID asosida seed), javoblarni ko'chirib bo'lmaydi. |
| F-08 | Topshiriq natijasi (holat, ball, urinishlar soni, yuborilgan javob) bazaga yoziladi. |

### Foydalanuvchilar va guruhlar
| ID | Talab |
|----|-------|
| F-10 | O'qituvchi (admin) ro'yxatdan o'tadi: F.I.Sh., login, parol. |
| F-11 | O'qituvchi **room** yaratadi: guruh nomi + talabalar soni (N). Tizim N ta akkaunt yaratadi, har biriga dastlabki parol beriladi. |
| F-12 | Bosh sahifada mavjud guruhlar ro'yxati ko'rinadi. |
| F-13 | Talaba guruhni tanlaganda shu guruhning akkauntlari **dastlabki paroli bilan** ko'rinadi (faollashtirilmaganlari). |
| F-14 | Talaba akkauntni tanlab dastlabki parol bilan birinchi marta kirganda o'zining **PIN kodini** (4–6 raqam) va ismini kiritadi. Shundan keyin dastlabki parol bekor bo'ladi va akkaunt "band" deb ko'rsatiladi. |
| F-15 | Keyingi kirishlarda talaba: guruh → akkaunt → PIN. |
| F-16 | O'qituvchi panelida barcha PIN kodlar **shifrlanmagan holda** ko'rinadi; o'qituvchi PIN ni tiklashi (akkauntni dastlabki holatga qaytarishi) mumkin. |
| F-17 | O'qituvchi panelida progress jadvali: talaba × topshiriq, ball, oxirgi faollik. CSV ga eksport. |
| F-18 | O'qituvchi room ni yopishi (arxivlash) va mavzularni ochib/yopib qo'yishi mumkin. |

### Monitoring (batafsil: [07-monitoring.md](07-monitoring.md))
| ID | Talab |
|----|-------|
| F-20 | Talabaning ma'noli harakatlari hodisa sifatida yoziladi: kirish/chiqish, topshiriq ochish, qadam bajarish, tekshirish (javobi bilan), maslahat, kod ishga tushirish, kod joylashtirish, oynadan chiqish. |
| F-21 | Jonli doska: har talaba holati (faol / chalg'igan / oflayn / kirmagan), joriy topshiriq va qadam, ball; 5 s da yangilanadi. |
| F-22 | Jonli hodisalar lentasi filtrlar bilan (talaba, topshiriq, hodisa turi). |
| F-23 | Avtomatik ogohlantirishlar: qiynalmoqda, juda tez yechdi, kod joylashtirdi, oynadan chiqib ketdi, ko'p maslahat, uzilib qoldi. |
| F-24 | Talaba tarixi: vaqt chizig'i, har topshiriqdagi urinishlar va javoblar. |
| F-25 | Topshiriq × talaba issiqlik xaritasi va har topshiriq bo'yicha guruh statistikasi. |
| F-26 | Hodisalar jurnalini CSV ga eksport. |
| F-27 | (ixtiyoriy) O'qituvchidan talabaga / guruhga qisqa xabar. |

## 1.3. Nofunksional talablar

| ID | Talab |
|----|-------|
| N-01 | **Hamma jarayon klient tomonida**: kriptografik hisoblar, tekshirish, render, kod bajarish. |
| N-02 | Next.js server faqat bazaga yozadi va bazadan zarur ma'lumotni beradi; biznes-mantiq yo'q. |
| N-03 | Sekin internet: birinchi yuklanish (4-mavzu sahifasi, gzip) ≤ **600 KB**, keyingi kirishlar keshdan. Laboratoriya SVG da kod bilan chiziladi, rasm/model fayllari yuklanmaydi. |
| N-04 | Kuchsiz kompyuter (4 GB RAM, WebGL shart emas): animatsiyalar silliq, harakatsiz holatda CPU yuklamasi ~0 (faqat holat o'zgarganda qayta chizish). |
| N-05 | `prefers-reduced-motion` yoqilgan bo'lsa animatsiyalar o'chiriladi; telefon ekraniga moslashadi. |
| N-06 | Butun interfeys o'zbek tilida (lotin). |
| N-07 | Bitta serverda ishga tushadi: `next start` + bitta SQLite fayl. Docker ixtiyoriy. |

## 1.4. Qarama-qarshi talablar bo'yicha qarorlar

| Masala | Topshiriq matnida | Qaror |
|--------|------------------|-------|
| Ma'lumotlar bazasi | Avval "PostgreSQL", keyin "rust sqlite ishlat" | **Rust SQLite (Turso Database)**. SQL sxema portativ yoziladi, kerak bo'lsa PostgreSQL ga ko'chirish bitta adapter faylini almashtirish bilan bo'ladi. |
| "Next.js faqat yozsin" | Guruhlar ro'yxati, login tekshiruvi uchun o'qish ham kerak | Server minimal o'qishlarni ham bajaradi (guruhlar, akkauntlar, login, o'qituvchi hisoboti). Hisoblash yo'q. |
| Javob tekshirish klientda | Javob kaliti brauzerda bo'ladi | Parametrlar har talabaga alohida (F-07); o'qituvchi yuborilgan qiymatlarni ko'radi. O'quv muhiti uchun yetarli. |

## 1.5. PIN kodlar haqida ogohlantirish

PIN kodlarni ochiq saqlash va o'qituvchiga ko'rsatish — **ataylab qabul qilingan talab** (talaba
PIN ni unutsa, o'qituvchi darhol aytib bera oladi). Xavfni kamaytirish uchun:

- O'qituvchi paroli esa **xeshlanadi** (Argon2id).
- PIN faqat o'qituvchining o'z guruhlari uchun ko'rinadi; API boshqa hech kimga qaytarmaydi.
- PIN bilan kirishda urinishlar cheklanadi (5 noto'g'ri urinish → 1 daqiqa blok).
- Talabalarga "bu PIN ni boshqa joyda ishlatmang" degan ogohlantirish ko'rsatiladi.
- Bu holatni 1-mavzu (kriptografiyaning roli) da **ijobiy misol emas** sifatida muhokama qilish mumkin.
