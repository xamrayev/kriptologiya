# KriptoChat

Talabalar uchun shifrlangan xabarlar messenjeri ("Kriptografiya usullari" fani).

```bash
node server.mjs          # Node.js 20+ kerak, boshqa hech narsa o'rnatilmaydi
```

Server ekranga ikki manzil chiqaradi: `http://localhost:3000` (shu kompyuter) va
`http://<IP>:3000` (sinfdagi boshqa kompyuterlar). Port: `PORT=8080 node server.mjs`.

- **Kirish:** faqat nik. Nik shu brauzerga bog'lanadi, boshqa odam uni ololmaydi.
- **Yuborish:** talabani tanlang → usul → kalit (🎲 tasodifiy) → "kalitni ko'rsatish" (oson, kam ball) yoki yashirin (buzish kerak, ko'p ball).
- **Yechish:** kelgan xabarda "🧩 Yechish" → tayyor qadamlar tugmalari yoki qiymatlarni qo'lda o'zgartirish → "Javobni yuborish". Har xato urinish −1 ball (eng kami 1).

| Usul | Mavzu | Ball (kalit ko'rsatilgan / yashirin) |
|---|---|---|
| Sezar | 3 | 1 / 3 |
| Affin | 2 | 2 / 4 |
| Skitala | 2 | 2 / 4 |
| Vigenere | 3 | 2 / 6 |
| XOR | 1 | 2 / 5 |
| RSA | 4 | 3 / 6 |

Ma'lumotlar `data.json` faylida. Hammasini tozalash: serverni to'xtatib, `data.json` ni o'chiring.

Fayllar: `server.mjs` (server), `public/index.html` (sahifa), `public/ciphers.js` (shifrlar —
brauzer ham, server ham ishlatadi).
