# 7. O'qituvchi monitoringi

O'qituvchi dars davomida **kim, qachon, nima qilganini** real vaqtga yaqin rejimda (5 s kechikish
bilan) ko'radi va keyin har bir talabaning to'liq tarixini ko'rib chiqa oladi.

## 7.1. Nima kuzatiladi (hodisalar)

Klient faqat quyidagi **ma'noli** hodisalarni yozadi (har sichqoncha harakati emas).

| Kod | Qachon | Qo'shimcha ma'lumot (`data`) | O'qituvchiga ko'rinishi |
|-----|--------|-----------------------------|-------------------------|
| `auth.first_login` | Birinchi kirish, PIN o'rnatildi | — | "Akkauntni faollashtirdi" |
| `auth.login` / `auth.logout` | Kirish / chiqish | qurilma turi, ekran o'lchami | "Kirdi (kompyuter)" |
| `topic.open` | Mavzu tabi ochildi | `topic` | "4-mavzuni ochdi" |
| `theory.open` | Nazariya paneli ochildi | o'qish vaqti (s) yopilganda | "Nazariyani o'qidi (3 daq)" |
| `task.open` | Topshiriq ochildi | `taskId` | "T4-05 ni boshladi" |
| `step.done` | Ketma-ketlik qadami bajarildi | `taskId, step` | "T4-05: 3-qadam" |
| `lab.action` | Muhim laboratoriya amali (qadamda `log: true` deb belgilangan) | `device, action` | "MITM rejimini yoqdi" |
| `task.check` | "Tekshirish" bosildi | `ok, attempt, answer` | "T4-05: ✗ 2-urinish (K = 7)" |
| `task.done` | Topshiriq yechildi | `score, duration` | "T4-03 ✔ 10 ball, 4 daq" |
| `hint.use` | Maslahat ochildi | `taskId` | "T4-07 maslahatini ko'rdi" |
| `code.run` | Kod konsolida ishga tushirildi | `passed/total`, xato turi | "T4-06 kodi: 4/6 test" |
| `code.paste` | Konsolga ≥ 200 belgi joylashtirildi | uzunlik | "⚠ T4-09 ga 850 belgi joylashtirdi" |
| `focus.away` | Sahifadan boshqa oynaga ≥ 30 s chiqib ketdi | davomiylik | "Oynadan 2 daq chiqib ketdi" |
| `net.offline` | Internet uzildi / tiklandi | navbatdagi hodisalar soni | "Oflayn edi (1 daq)" |

**Mavjudlik (presence)** alohida hodisa sifatida saqlanmaydi: klient har 15 s da yengil
"heartbeat" yuboradi, server `students` jadvalida `last_seen_at`, `current_topic`, `current_task`,
`current_step`, `focus` ni yangilaydi.

## 7.2. Talaba holatlari

| Holat | Shart | Rang |
|-------|-------|------|
| 🟢 Faol | heartbeat < 30 s va sahifa fokusda | yashil |
| 🟡 Chalg'igan | sahifa fokusda emas yoki 2 daq davomida hech qanday hodisa yo'q | sariq |
| ⚪ Oflayn | heartbeat > 60 s | kulrang |
| ⚫ Kirmagan | akkaunt `new` holatda | qora |

## 7.3. Avtomatik ogohlantirishlar

Ular klientda emas, o'qituvchi brauzerida hodisalar oqimidan hisoblanadi (server faqat
ma'lumot beradi).

| Ogohlantirish | Qoida (sozlanadi) | Ma'nosi |
|---------------|-------------------|---------|
| 🆘 Qiynalmoqda | bitta topshiriqda > 8 daq **yoki** ketma-ket ≥ 3 xato urinish | Yordam kerak |
| ⚡ Juda tez | topshiriq ochilganidan < 20 s da yechildi (T4-04 dan boshlab) | Ko'chirgan bo'lishi mumkin |
| 📋 Joylashtirish | `code.paste` ≥ 200 belgi | Kod tashqaridan olingan |
| 🚪 Chiqib ketdi | `focus.away` ≥ 2 daq | Darsdan chalg'igan |
| 💡 Ko'p maslahat | bitta darsda ≥ 4 maslahat | Mavzuni tushunmagan |
| 📴 Uzilib qoldi | dars vaqtida oflayn > 3 daq | Texnik muammo |

## 7.4. O'qituvchi ekranlari

### a) Jonli doska (`/oqituvchi/[roomId]/monitoring`)
```
┌─ KI-22-01 · 4-mavzu · 🟢 18  🟡 4  ⚪ 2  ⚫ 1 ──────────── Filtr: [Hammasi ▾] [🆘 faqat] ─┐
│ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐            │
│ │🟢 01 Aliyev S. │ │🟡 02 Karimova D│ │🟢 03 Toshev B. │ │⚪ 04 Nazarov O.│  ...       │
│ │ T4-07 · 3-qadam│ │ T4-05 · 5-qadam│ │ T4-09 · 2-qadam│ │ T4-03          │            │
│ │ ████████░░ 42  │ │ ████░░░░░░ 20  │ │ ███████████ 61 │ │ ██░░░░░░░░ 10  │            │
│ │                │ │ 🆘 3 xato T4-05│ │ ⚡ T4-08 18 s  │ │ 📴 4 daq       │            │
│ └────────────────┘ └────────────────┘ └────────────────┘ └────────────────┘            │
├─ Jonli lenta ──────────────────────────────────────────────────────────────────────────┤
│ 10:42:15  03 Toshev B.   T4-08 ✔ 10 ball (18 s)                              ⚡         │
│ 10:42:09  02 Karimova D. T4-05 ✗ 3-urinish (K = 7)                           🆘         │
│ 10:41:58  01 Aliyev S.   MITM rejimini yoqdi                                            │
└────────────────────────────────────────────────────────────────────────────────────────┘
```
- Kartochka bosilsa → talaba tarixi (b).
- Lenta filtrlari: talaba, topshiriq, hodisa turi, faqat ogohlantirishlar.

### b) Talaba tarixi (`/oqituvchi/[roomId]/talaba/[studentId]`)
- Vaqt chizig'i: kirishdan chiqishgacha barcha hodisalar, topshiriqlar bo'yicha rangli bloklar
  (qancha vaqt qaysi topshiriqda o'tdi).
- Har topshiriq: urinishlar ro'yxati va yuborilgan javoblar, talabaga berilgan parametrlar
  (`params`), maslahatlar, kod natijalari.
- PIN, holat, oxirgi faollik; "PIN ni tiklash" tugmasi.

### c) Topshiriq issiqlik xaritasi
Qator = talaba, ustun = T4-01 … T4-10. Katak rangi: ✔ yechildi / jarayonda / ko'p xato /
boshlanmagan; ichida o'tgan vaqt. Pastda har ustun uchun: yechganlar soni, o'rtacha vaqt,
o'rtacha urinish — **qaysi topshiriq guruh uchun qiyin** ekanini ko'rsatadi.

### d) Eksport
CSV: (1) yakuniy ballar, (2) to'liq hodisalar jurnali (talaba, vaqt, kod, ma'lumot).

## 7.5. O'qituvchidan talabaga (ixtiyoriy, 4-bosqich)
- Bitta talabaga yoki butun guruhga qisqa xabar ("T4-05 da g primitiv ildiz bo'lishi kerak").
- Xabar talabaning navbatdagi heartbeat javobida keladi (alohida kanal kerak emas) va ekranning
  yuqorisida chiqadi; o'qilgani o'qituvchiga belgilanadi.

## 7.6. Texnik ishlash

**Talaba tomoni (yengil):**
- Hodisalar xotiradagi navbatga yig'iladi va har **10 s** da yoki 20 ta bo'lganda bitta so'rov
  bilan yuboriladi (`POST /api/events`, bitta so'rov ≈ 1–3 KB).
- Sahifa yopilayotganda qoldiq `navigator.sendBeacon` bilan yuboriladi.
- Internet yo'q bo'lsa navbat `localStorage` da saqlanadi; har hodisada `clientTs` va `seq`
  bor, shuning uchun vaqt tartibi to'g'ri tiklanadi va dublikatlar o'chiriladi.
- Heartbeat: har 15 s, `{topic, taskId, step, focus}`; javobda o'qituvchi xabarlari.

**Server tomoni (faqat yozish/o'qish):**
- `POST /api/events` — paketni bitta tranzaksiyada `events` ga yozadi; `(student_id, seq)`
  takrorlansa o'tkazib yuboradi.
- `GET /api/rooms/:id/monitor?since=<eventId>` — oxirgi so'rovdan keyingi yangi hodisalar +
  barcha talabalarning holati. O'qituvchi sahifasi buni har **5 s** da chaqiradi
  (WebSocket/SSE shart emas, SQLite bitta jarayonda yaxshi ishlaydi).
- Hech qanday tahlil serverda yo'q — ogohlantirishlar va statistikani o'qituvchi brauzeri hisoblaydi.

**Hajm:** 25 talaba × ~300 hodisa/dars × 6 dars ≈ 45 000 qator — SQLite uchun juda kichik.
Hodisalar semestr oxirigacha saqlanadi; o'qituvchi room ni o'chirsa birga o'chadi.

## 7.7. Shaffoflik
Birinchi kirishda talabaga ko'rsatiladi: "Darsdagi harakatlaringiz (topshiriqlar, urinishlar,
oynadan chiqish, kod joylashtirish) o'qituvchiga ko'rinadi." Shaxsiy ma'lumot (klaviatura
bosishlari, ekran tasviri, kamera) **yig'ilmaydi**.
