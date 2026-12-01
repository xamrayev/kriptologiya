// 1-amaliy mashg'ulot: Kriptografiyaning roli, qo'llanish sohalari
const py = String.raw;

export const example = py`# NAMUNAVIY ISH: kriptografiya kundalik hayotda — standart kutubxona bilan
import hashlib, base64, secrets, hmac

# 1) Fayl yaxlitligini tekshirish (dastur yuklab olinganda sayt SHA-256 nazorat yig'indisini e'lon qiladi)
fayl = "Kriptografiya amaliy mashg'uloti uchun dastur v1.0".encode("utf-8")
elon_qilingan = hashlib.sha256(fayl).hexdigest()
print("E'lon qilingan SHA-256:", elon_qilingan)

yuklangan = fayl                                   # foydalanuvchi yuklagan nusxa
print("Yaxlitmi?            :", hashlib.sha256(yuklangan).hexdigest() == elon_qilingan)

buzilgan = fayl.replace(b"v1.0", b"v1.1")          # hujumchi bitta belgini o'zgartirdi
print("Buzilgan nusxa xeshi :", hashlib.sha256(buzilgan).hexdigest())
print("Yaxlitmi?            :", hashlib.sha256(buzilgan).hexdigest() == elon_qilingan)

# 2) Kodlash ≠ shifrlash: Base64 kalitsiz ochiladi!
b64 = base64.b64encode("Parol: 12345".encode()).decode()
print("\nBase64:", b64, "->", base64.b64decode(b64).decode())

# 3) Kriptografik tasodifiy sonlar: sessiya tokeni, bir martalik kod
print("\nSessiya tokeni :", secrets.token_hex(16))
print("SMS-kod        :", f"{secrets.randbelow(10**6):06d}")

# 4) Xabar autentifikatsiyasi (HMAC): kalitni bilgan tomongina to'g'ri teg yarata oladi
kalit = b"bank-va-mijoz-umumiy-kaliti"
xabar = b"Hisobdan 100 000 so'm o'tkazilsin"
teg = hmac.new(kalit, xabar, hashlib.sha256).hexdigest()
print("\nHMAC teg:", teg)
`;

export const tasks = [
  {
    id: 'a1-t1', n: 1, level: 1, points: 2,
    title: 'Kodlash va shifrlash farqi: Base64',
    desc: `<p>Ko'p dasturchilar Base64 ni «shifrlash» deb adashadi. Ikki funksiya yozing:</p>
<ul>
<li><code>kodla(matn)</code> — matnni UTF-8 baytlarga, so'ng Base64 satrga aylantiradi;</li>
<li><code>dekodla(s)</code> — teskari amal: Base64 satrdan asl matnni qaytaradi.</li>
</ul>
<p>Misol: <code>kodla("Salom")</code> → <code>"U2Fsb20="</code>. So'ng o'ylab ko'ring: nega Base64 xavfsizlik bermaydi?</p>`,
    starter: py`import base64


def kodla(matn):
    # TODO: matn.encode("utf-8") → base64.b64encode(...) → .decode("ascii")
    pass


def dekodla(s):
    # TODO
    pass


print(kodla("Salom"))
print(dekodla("S3JpcHRvZ3JhZml5YQ=="))
`,
    tests: py`check('kodla("Salom") == "U2Fsb20="', lambda: kodla("Salom") == "U2Fsb20=")
check('dekodla("U2Fsb20=") == "Salom"', lambda: dekodla("U2Fsb20=") == "Salom")
check('natija str turida', lambda: isinstance(kodla("a"), str))
check("o'zbekcha va emoji: dekodla(kodla(m)) == m", lambda: dekodla(kodla("O'zbekiston 2026 — g'alaba 🔐")) == "O'zbekiston 2026 — g'alaba 🔐")
check('dekodla("S3JpcHRvZ3JhZml5YQ==") == "Kriptografiya"', lambda: dekodla("S3JpcHRvZ3JhZml5YQ==") == "Kriptografiya")
`,
    hints: ['<code>base64.b64encode(b"...")</code> baytlar qaytaradi, satr olish uchun <code>.decode()</code> qiling.', '<code>base64.b64decode(s).decode("utf-8")</code>.'],
    solution: py`import base64


def kodla(matn):
    return base64.b64encode(matn.encode("utf-8")).decode("ascii")


def dekodla(s):
    return base64.b64decode(s).decode("utf-8")`,
    teacherNote: "Asosiy xulosa: kodlashda <b>kalit yo'q</b> — algoritmni bilgan har kim ochadi. Shifrlashda xavfsizlik faqat kalitga bog'liq (Kerkgoffs prinsipi). Misol: brauzerdagi HTTP Basic Auth parolni faqat Base64 qiladi — shuning uchun HTTPS shart."
  },
  {
    id: 'a1-t2', n: 2, level: 2, points: 3,
    title: 'Yaxlitlik: SHA-256 va «ko\'chki effekti»',
    desc: `<p>Xesh-funksiya istalgan uzunlikdagi ma'lumotdan qat'iy uzunlikdagi «barmoq izi»ni hosil qiladi. Yozing:</p>
<ul>
<li><code>sha256_hex(matn)</code> — matnning SHA-256 xeshi (64 ta 16-lik belgi);</li>
<li><code>yaxlitmi(matn, kutilgan)</code> — xesh kutilgani bilan mos kelsa <code>True</code>;</li>
<li><code>farqli_bitlar(x1, x2)</code> — ikki 16-lik xeshning nechta <b>biti</b> farq qilishini qaytaradi.</li>
</ul>
<p>So'ng <code>"abc"</code> va <code>"abd"</code> xeshlarini solishtiring: bitta harf o'zgarganda bitlarning qariyb yarmi (≈128) o'zgaradi — bu <i>ko'chki effekti</i>.</p>`,
    starter: py`import hashlib


def sha256_hex(matn):
    pass


def yaxlitmi(matn, kutilgan):
    pass


def farqli_bitlar(x1, x2):
    # Maslahat: int(x, 16) — 16-lik satrni songa aylantiradi; ^ — XOR
    pass


a = sha256_hex("abc")
b = sha256_hex("abd")
print(a)
print(b)
print("Farqli bitlar:", farqli_bitlar(a, b), "/ 256")
`,
    tests: py`check('sha256_hex("abc") — ma\'lum test vektori', lambda: sha256_hex("abc") == "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")
check('uzunlik doim 64', lambda: len(sha256_hex("")) == 64 and len(sha256_hex("x" * 10000)) == 64)
check("o'zbekcha matn (UTF-8)", lambda: sha256_hex("O'zbekiston") == __import__("hashlib").sha256("O'zbekiston".encode()).hexdigest())
check('yaxlitmi — to\'g\'ri xesh', lambda: yaxlitmi("abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad") is True)
check('yaxlitmi — o\'zgargan matn', lambda: yaxlitmi("abd", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad") is False)
check('farqli_bitlar(x, x) == 0', lambda: farqli_bitlar(sha256_hex("a"), sha256_hex("a")) == 0)
check('farqli_bitlar("0f", "f0") == 8', lambda: farqli_bitlar("0f", "f0") == 8)
check('"abc" va "abd": 90..166 bit farq', lambda: 90 <= farqli_bitlar(sha256_hex("abc"), sha256_hex("abd")) <= 166)
`,
    hints: ['<code>hashlib.sha256(matn.encode()).hexdigest()</code>.', "Farqli bitlar: <code>bin(int(x1, 16) ^ int(x2, 16)).count('1')</code>."],
    solution: py`import hashlib


def sha256_hex(matn):
    return hashlib.sha256(matn.encode("utf-8")).hexdigest()


def yaxlitmi(matn, kutilgan):
    return sha256_hex(matn) == kutilgan.lower()


def farqli_bitlar(x1, x2):
    return bin(int(x1, 16) ^ int(x2, 16)).count("1")`,
    teacherNote: "Amaliy bog'lash: Linux distributivlari, Python paketlari (pip «hash-checking mode»), Git kommitlari SHA xeshlardan foydalanadi. Savol: xesh <b>maxfiylik</b> beradimi? (Yo'q — faqat yaxlitlik.)"
  },
  {
    id: 'a1-t3', n: 3, level: 3, points: 4,
    title: 'Maxfiylik: XOR shifri',
    desc: `<p>XOR (⊕) amali zamonaviy oqimli shifrlarning asosi: <code>C = P ⊕ K</code>, <code>P = C ⊕ K</code> (chunki <code>K ⊕ K = 0</code>). Yozing:</p>
<ul>
<li><code>xor_bayt(data, kalit)</code> — <code>bytes</code> ning har bir baytini kalitning mos (takrorlanuvchi) bayti bilan XOR qiladi; kalit bo'sh bo'lsa <code>ValueError</code>;</li>
<li><code>shifrla(matn, kalit)</code> — matn va kalitni UTF-8 ga o'tkazib XOR qiladi va natijani 16-lik satr (<code>hex</code>) qaytaradi;</li>
<li><code>deshifrla(hex_satr, kalit)</code> — asl matnni qaytaradi.</li>
</ul>
<p>Misol: <code>shifrla("AB", "k")</code> → <code>"2a29"</code> (0x41⊕0x6B = 0x2A).</p>`,
    starter: py`def xor_bayt(data, kalit):
    # TODO: bytes(d ^ kalit[i % len(kalit)] for i, d in enumerate(data))
    pass


def shifrla(matn, kalit):
    pass


def deshifrla(hex_satr, kalit):
    pass


s = shifrla("Uchrashuv soat 18:00 da", "maxfiy")
print("Shifrmatn:", s)
print("Ochiq    :", deshifrla(s, "maxfiy"))
`,
    tests: py`check('xor_bayt(b"\\x00\\xff", b"\\x0f") == b"\\x0f\\xf0"', lambda: xor_bayt(b"\x00\xff", b"\x0f") == b"\x0f\xf0")
check('xor_bayt bytes qaytaradi', lambda: isinstance(xor_bayt(b"ab", b"k"), bytes))
check('shifrla("AB", "k") == "2a29"', lambda: shifrla("AB", "k") == "2a29")
check('ikki marta XOR — asl holat', lambda: xor_bayt(xor_bayt(b"salom dunyo", b"key"), b"key") == b"salom dunyo")
check("deshifrla(shifrla(m, k), k) == m (o'zbekcha)", lambda: deshifrla(shifrla("Qo'ng'iroq — 18:00", "kalit"), "kalit") == "Qo'ng'iroq — 18:00")
check('noto\'g\'ri kalit boshqa natija beradi', lambda: shifrla("salom", "a") != shifrla("salom", "b"))
def _e():
    try:
        xor_bayt(b"abc", b"")
    except ValueError:
        return True
    return False
check('bo\'sh kalit → ValueError', _e)
`,
    hints: ['<code>bytes.hex()</code> va <code>bytes.fromhex(s)</code> 16-lik satr bilan ishlash uchun.', '<code>if not kalit: raise ValueError("kalit bo\'sh")</code>.'],
    solution: py`def xor_bayt(data, kalit):
    if not kalit:
        raise ValueError("kalit bo'sh bo'lmasligi kerak")
    return bytes(d ^ kalit[i % len(kalit)] for i, d in enumerate(data))


def shifrla(matn, kalit):
    return xor_bayt(matn.encode("utf-8"), kalit.encode("utf-8")).hex()


def deshifrla(hex_satr, kalit):
    return xor_bayt(bytes.fromhex(hex_satr), kalit.encode("utf-8")).decode("utf-8")`,
    teacherNote: "Muhim ogohlantirish: takrorlanuvchi qisqa kalitli XOR — <b>zaif</b> (Vigenere kabi buziladi). Kalit matn uzunligida, tasodifiy va bir marta ishlatilsa — bir martalik bloknot (Vernam, Shennon isbotlagan mutlaq bardoshlilik)."
  },
  {
    id: 'a1-t4', n: 4, level: 4, points: 5,
    title: 'Autentifikatsiya: HMAC bilan himoyalangan xabar',
    desc: `<p>Bank serveri mijozdan buyruq oladi. Hujumchi yo'lda summani o'zgartirsa, server buni sezishi kerak. Yozing:</p>
<ul>
<li><code>teg_yarat(xabar, kalit)</code> — HMAC-SHA256 tegi (hex);</li>
<li><code>paket_yarat(xabar, kalit)</code> — <code>"xabar|teg"</code> ko'rinishidagi satr;</li>
<li><code>paket_qabul(paket, kalit)</code> — tegni tekshiradi: to'g'ri bo'lsa xabarni qaytaradi, aks holda <code>ValueError("Xabar o'zgartirilgan!")</code>. Teglarni <code>hmac.compare_digest</code> bilan solishtiring. Xabar ichida ham <code>|</code> bo'lishi mumkin!</li>
</ul>`,
    starter: py`import hmac, hashlib


def teg_yarat(xabar, kalit):
    pass


def paket_yarat(xabar, kalit):
    pass


def paket_qabul(paket, kalit):
    pass


K = "bank-maxfiy-kalit"
p = paket_yarat("100000 so'm -> 8600****1234", K)
print("Yuborildi:", p)
print("Qabul    :", paket_qabul(p, K))

buzilgan = p.replace("100000", "900000")
try:
    paket_qabul(buzilgan, K)
except ValueError as e:
    print("Server:", e)
`,
    tests: py`check('RFC test vektori: teg_yarat("The quick brown fox jumps over the lazy dog", "key")', lambda: teg_yarat("The quick brown fox jumps over the lazy dog", "key") == "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8")
check('paket = xabar + "|" + teg', lambda: paket_yarat("salom", "k") == "salom|" + teg_yarat("salom", "k"))
check('to\'g\'ri paket qabul qilinadi', lambda: paket_qabul(paket_yarat("100 so'm", "k"), "k") == "100 so'm")
check('xabarda "|" bo\'lsa ham ishlaydi', lambda: paket_qabul(paket_yarat("a|b|c", "k"), "k") == "a|b|c")
def _raises(p, k):
    try:
        paket_qabul(p, k)
    except ValueError:
        return True
    return False
check('o\'zgartirilgan xabar → ValueError', lambda: _raises(paket_yarat("100", "k").replace("100", "900"), "k"))
check('noto\'g\'ri kalit → ValueError', lambda: _raises(paket_yarat("100", "k"), "boshqa"))
check('soxta teg → ValueError', lambda: _raises("100|" + "0" * 64, "k"))
`,
    hints: ['<code>hmac.new(kalit.encode(), xabar.encode(), hashlib.sha256).hexdigest()</code>.', "Ajratish: <code>xabar, teg = paket.rsplit('|', 1)</code> — oxirgi «|» bo'yicha.", "Nega <code>==</code> emas? <code>compare_digest</code> vaqt bo'yicha hujumlardan (timing attack) himoya qiladi."],
    solution: py`import hmac, hashlib


def teg_yarat(xabar, kalit):
    return hmac.new(kalit.encode(), xabar.encode(), hashlib.sha256).hexdigest()


def paket_yarat(xabar, kalit):
    return f"{xabar}|{teg_yarat(xabar, kalit)}"


def paket_qabul(paket, kalit):
    xabar, teg = paket.rsplit("|", 1)
    if not hmac.compare_digest(teg, teg_yarat(xabar, kalit)):
        raise ValueError("Xabar o'zgartirilgan!")
    return xabar`,
    teacherNote: "Muhokama: oddiy SHA-256(xabar) nega yetarli emas? (Hujumchi xabarni o'zgartirib, yangi xeshni o'zi hisoblaydi — kalit kerak emas.) HMAC — kalitli xesh. Bu JWT tokenlari, API imzolari (AWS, Telegram Bot WebApp) asosida."
  },
  {
    id: 'a1-t5', n: 5, level: 5, points: 6, rows: 16,
    title: 'Mini-loyiha: parollarni xavfsiz saqlash tizimi',
    desc: `<p>Ma'lumotlar bazasi o'g'irlansa ham parollar oshkor bo'lmasligi kerak. Yozing:</p>
<ul>
<li><code>parol_xeshla(parol, iteratsiya=100_000)</code> — 16 baytlik tasodifiy <b>tuz</b> (<code>secrets.token_bytes</code>) va <code>hashlib.pbkdf2_hmac('sha256', …)</code> bilan quyidagi formatdagi satr qaytaradi:<br><code>pbkdf2_sha256$&lt;iteratsiya&gt;$&lt;tuz_hex&gt;$&lt;xesh_hex&gt;</code></li>
<li><code>parol_tekshir(parol, saqlangan)</code> — satrdan iteratsiya va tuzni o'qib, xeshni qayta hisoblaydi va <code>hmac.compare_digest</code> bilan solishtiradi;</li>
<li><code>entropiya(parol)</code> — parol kuchi (bit): <code>len(parol) · log2(N)</code>, bunda N — ishlatilgan belgilar guruhlari hajmi yig'indisi: kichik harflar 26, katta harflar 26, raqamlar 10, belgilar <code>string.punctuation</code> (32).</li>
</ul>
<p class="muted">Nega tuz kerak? Bir xil parolli ikki foydalanuvchining xeshi har xil bo'ladi va «kamalak jadvallari» ishlamaydi.</p>`,
    starter: py`import hashlib, hmac, secrets, string, math


def parol_xeshla(parol, iteratsiya=100_000):
    tuz = secrets.token_bytes(16)
    # TODO
    pass


def parol_tekshir(parol, saqlangan):
    # TODO: saqlangan.split("$") → algoritm, iteratsiya, tuz_hex, xesh_hex
    pass


def entropiya(parol):
    N = 0
    # TODO
    return 0.0


for p in ["12345", "salom", "Salom2026", "T0shk3nt!Kr1pt0#"]:
    print(f"{p:18} {entropiya(p):6.1f} bit")

h = parol_xeshla("Salom2026", 1000)
print(h)
print(parol_tekshir("Salom2026", h), parol_tekshir("salom2026", h))
`,
    tests: py`h1 = parol_xeshla("Parol#1", 1000)
h2 = parol_xeshla("Parol#1", 1000)
check('format: pbkdf2_sha256$1000$<32 hex>$<64 hex>', lambda: (lambda p: len(p) == 4 and p[0] == "pbkdf2_sha256" and p[1] == "1000" and len(bytes.fromhex(p[2])) == 16 and len(bytes.fromhex(p[3])) == 32)(h1.split("$")))
check('bir xil parol — har xil xesh (tuz tufayli)', lambda: h1 != h2)
check('to\'g\'ri parol → True', lambda: parol_tekshir("Parol#1", h1) is True)
check('noto\'g\'ri parol → False', lambda: parol_tekshir("parol#1", h1) is False)
check('standart iteratsiya 100000', lambda: parol_xeshla("x").split("$")[1] == "100000")
check('xesh pbkdf2_hmac bilan mos', lambda: (lambda p: __import__("hashlib").pbkdf2_hmac("sha256", b"Parol#1", bytes.fromhex(p[2]), 1000).hex() == p[3])(h1.split("$")))
check('entropiya("abc") ≈ 14.10', lambda: abs(entropiya("abc") - 3 * __import__("math").log2(26)) < 0.01)
check('entropiya("Ab1!") ≈ 26.22 (N = 94)', lambda: abs(entropiya("Ab1!") - 4 * __import__("math").log2(94)) < 0.01)
check('entropiya("2026") ≈ 13.29', lambda: abs(entropiya("2026") - 4 * __import__("math").log2(10)) < 0.01)
`,
    hints: [
      '<code>hashlib.pbkdf2_hmac("sha256", parol.encode(), tuz, iteratsiya).hex()</code>.',
      'Tekshirishda: <code>_, it, tuz_hex, x = saqlangan.split("$")</code>, <code>bytes.fromhex(tuz_hex)</code>, <code>int(it)</code>.',
      "Entropiya: <code>any(c in string.ascii_lowercase for c in parol)</code> bo'lsa N += 26 va hokazo; <code>math.log2(N)</code>."
    ],
    solution: py`import hashlib, hmac, secrets, string, math


def parol_xeshla(parol, iteratsiya=100_000):
    tuz = secrets.token_bytes(16)
    x = hashlib.pbkdf2_hmac("sha256", parol.encode(), tuz, iteratsiya)
    return "$".join(["pbkdf2_sha256", str(iteratsiya), tuz.hex(), x.hex()])


def parol_tekshir(parol, saqlangan):
    alg, it, tuz_hex, x_hex = saqlangan.split("$")
    x = hashlib.pbkdf2_hmac("sha256", parol.encode(), bytes.fromhex(tuz_hex), int(it))
    return hmac.compare_digest(x.hex(), x_hex)


def entropiya(parol):
    N = 0
    if any(c in string.ascii_lowercase for c in parol): N += 26
    if any(c in string.ascii_uppercase for c in parol): N += 26
    if any(c in string.digits for c in parol): N += 10
    if any(c in string.punctuation for c in parol): N += len(string.punctuation)
    return len(parol) * math.log2(N) if N else 0.0`,
    teacherNote: "Haqiqiy tizimlar (Django) aynan shu formatni ishlatadi: <code>pbkdf2_sha256$870000$…</code>. Zamonaviyroq: bcrypt, scrypt, Argon2. Muhokama: nega iteratsiya ko'p bo'lishi kerak? (Brute force sekinlashadi.) Kuchli talabalarga: <code>micropip</code> orqali boshqa paket o'rnatib, solishtirish."
  }
];

export const quiz = [
  { q: 'Axborot xavfsizligining asosiy uchligi (CIA) — bu:', options: ['Maxfiylik, yaxlitlik, foydalanuvchanlik', 'Shifrlash, xesh, imzo', 'Kalit, algoritm, protokol', 'Parol, token, sertifikat'], a: 0, why: 'Confidentiality, Integrity, Availability.' },
  { q: "Base64 bilan «yashirilgan» parol haqida to'g'ri fikr:", options: ['Kalitsiz istalgan kishi ochadi — bu kodlash, shifrlash emas', 'AES kabi xavfsiz', 'Faqat kvant kompyuter ochadi', 'Bir tomonlama funksiya'], a: 0 },
  { q: "Yuklab olingan fayl o'zgartirilmaganini tekshirish uchun nima ishlatiladi?", options: ['Xesh-funksiya (SHA-256)', 'Base64', 'Sezar shifri', 'Tasodifiy son generatori'], a: 0 },
  { q: '«Rad etib bo\'lmaslik» (non-repudiation) xizmatini qaysi mexanizm beradi?', options: ['Raqamli imzo', 'Simmetrik shifrlash', 'Base64', 'CRC32'], a: 0, why: 'Imzoni faqat yopiq kalit egasi yarata oladi — u keyin rad eta olmaydi. HMAC da kalit ikki tomonda bo\'lgani uchun bu xizmat yo\'q.' },
  { q: 'Parollarni bazada qanday saqlash to\'g\'ri?', options: ['Tuz + sekin xesh (PBKDF2, bcrypt, Argon2)', 'Ochiq holda', 'Base64 da', 'Bitta SHA-256 bilan, tuzsiz'], a: 0 },
  { q: "Kerkgoffs prinsipi bo'yicha tizim xavfsizligi nimaga bog'liq bo'lishi kerak?", options: ['Faqat kalitning maxfiyligiga', "Algoritmning sir saqlanishiga", 'Dasturlash tiliga', "Serverning joylashuviga"], a: 0 },
  { q: "HTTPS ulanishida (TLS) kriptografiya qaysi xizmatlarni beradi?", options: ['Maxfiylik, yaxlitlik va server autentifikatsiyasi', 'Faqat tezlik', 'Faqat siqish', 'Reklamani bloklash'], a: 0 }
];
