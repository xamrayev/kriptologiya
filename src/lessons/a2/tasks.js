// 2-amaliy mashg'ulot: Kriptologiya asoslari — topshiriqlar
const py = String.raw;

export const example = py`# NAMUNAVIY ISH: kriptologiyaning matematik «g'ishtlari»
import string, math

ALIFBO = string.ascii_uppercase
n = len(ALIFBO)                          # 26

# 1) Harf <-> son: kriptografiyada matn — sonlar ketma-ketligi
matn = "KRIPTO"
sonlar = [ALIFBO.index(h) for h in matn]
print("Harflar:", list(matn))
print("Sonlar :", sonlar)

# 2) Modulli arifmetika: «soat» kabi aylanish
print("\n25 + 3 mod 26 =", (25 + 3) % n, "->", ALIFBO[(25 + 3) % n])
print(" 2 - 5 mod 26 =", (2 - 5) % n, "->", ALIFBO[(2 - 5) % n])

# 3) Atbash: x -> (25 - x). O'z-o'ziga teskari shifr!
def atbash(m):
    return "".join(ALIFBO[25 - ALIFBO.index(c)] if c in ALIFBO else c for c in m.upper())

s = atbash("Kriptologiya asoslari")
print("\nAtbash      :", s)
print("Yana Atbash :", atbash(s))

# 4) Teskari element mod 26 (affin shifr uchun kerak): a * a^-1 ≡ 1 (mod 26)
print("\nmod 26 bo'yicha teskarisi bor sonlar:")
for a in range(1, 26):
    if math.gcd(a, 26) == 1:
        print(f"  {a:2} * {pow(a, -1, 26):2} = {a * pow(a, -1, 26):3} ≡ 1")

# 5) Kalitlar fazosi va to'liq tanlash vaqti (sekundiga 10^9 kalit)
for nom, K in [("Sezar", 26), ("Affin", 12 * 26), ("Oddiy almashtirish", math.factorial(26)), ("AES-128", 2**128)]:
    yil = K / 1e9 / 3600 / 24 / 365
    print(f"{nom:20} {K:.3e} kalit  ~ {yil:.2e} yil")
`;

export const tasks = [
  {
    id: 'a2-t1', n: 1, level: 1, points: 2,
    title: "Alifbo va sonlar: harflarni raqamlashtirish",
    desc: `<p>Klassik shifrlar matnni sonlarga aylantirib ishlaydi: <code>A=0, B=1, …, Z=25</code>. Yozing:</p>
<ul>
<li><code>harf_raqam(h)</code> — harf (katta yoki kichik) indeksini qaytaradi;</li>
<li><code>raqam_harf(n)</code> — istalgan butun sonni <code>mod 26</code> bo'yicha katta harfga aylantiradi (<code>27 → 'B'</code>, <code>-1 → 'Z'</code>);</li>
<li><code>matn_raqamlar(matn)</code> — matndagi faqat lotin harflarining indekslari ro'yxati.</li>
</ul>`,
    starter: py`def harf_raqam(h):
    pass


def raqam_harf(n):
    pass


def matn_raqamlar(matn):
    pass


print(harf_raqam("K"), raqam_harf(27), raqam_harf(-1))
print(matn_raqamlar("Salom, dunyo!"))
`,
    tests: py`check('harf_raqam("A") == 0 va harf_raqam("Z") == 25', lambda: harf_raqam("A") == 0 and harf_raqam("Z") == 25)
check('harf_raqam("k") == 10 (kichik harf)', lambda: harf_raqam("k") == 10)
check('raqam_harf(0) == "A"', lambda: raqam_harf(0) == "A")
check('raqam_harf(27) == "B"', lambda: raqam_harf(27) == "B")
check('raqam_harf(-1) == "Z"', lambda: raqam_harf(-1) == "Z")
check('matn_raqamlar("Salom") == [18, 0, 11, 14, 12]', lambda: matn_raqamlar("Salom") == [18, 0, 11, 14, 12])
check("matn_raqamlar(\"O'z 2026!\") == [14, 25]", lambda: matn_raqamlar("O'z 2026!") == [14, 25])
`,
    hints: ["<code>ord(h.upper()) - ord('A')</code>.", "<code>chr(n % 26 + ord('A'))</code>.", "<code>[harf_raqam(c) for c in matn if c.isascii() and c.isalpha()]</code>."],
    solution: py`def harf_raqam(h):
    return ord(h.upper()) - ord('A')


def raqam_harf(n):
    return chr(n % 26 + ord('A'))


def matn_raqamlar(matn):
    return [harf_raqam(c) for c in matn if c.isascii() and c.isalpha()]`,
    teacherNote: "Savol: ASCII va Unicode farqi nima? <code>ord('A') = 65</code>, <code>ord('ʻ') = 699</code>. O'zbek lotin alifbosidagi tutuq belgisi uchun to'g'ri belgi — U+02BB (ʻ), lekin klaviaturada ko'pincha apostrof (') ishlatiladi."
  },
  {
    id: 'a2-t2', n: 2, level: 2, points: 3,
    title: 'Evklid algoritmi va modul bo\'yicha teskari element',
    desc: `<p>Kriptografiyaning asosiy algoritmlaridan biri (RSA, affin shifr, Diffie-Hellman). <code>math.gcd</code> va <code>pow(a, -1, m)</code> dan foydalanmasdan yozing:</p>
<ul>
<li><code>ekub(a, b)</code> — Evklid algoritmi: <code>ekub(a, b) = ekub(b, a mod b)</code>, <code>ekub(a, 0) = a</code>;</li>
<li><code>kengaytirilgan_ekub(a, b)</code> — <code>(g, x, y)</code>, bunda <code>a·x + b·y = g</code>;</li>
<li><code>teskari(a, m)</code> — <code>a·a⁻¹ ≡ 1 (mod m)</code> bo'lgan <code>0..m−1</code> oralig'idagi son, mavjud bo'lmasa <code>None</code>.</li>
</ul>`,
    starter: py`def ekub(a, b):
    # TODO: b nolga teng bo'lmaguncha (a, b) -> (b, a % b)
    return None


def kengaytirilgan_ekub(a, b):
    if b == 0:
        return a, 1, 0
    # TODO: rekursiya: g, x1, y1 = kengaytirilgan_ekub(b, a % b)
    pass


def teskari(a, m):
    pass


print(ekub(252, 105))
print(kengaytirilgan_ekub(240, 46))
print(teskari(7, 26), teskari(2, 26))
`,
    tests: py`import math
check('ekub(252, 105) == 21', lambda: ekub(252, 105) == 21)
check('ekub math.gcd bilan mos (1..60)', lambda: all(ekub(a, b) == math.gcd(a, b) for a in range(1, 61) for b in range(1, 61)))
check('kengaytirilgan_ekub(240, 46): 240x + 46y == 2', lambda: (lambda g, x, y: g == 2 and 240 * x + 46 * y == 2)(*kengaytirilgan_ekub(240, 46)))
check('a·x + b·y == g barcha juftliklar uchun', lambda: all((lambda g, x, y: a * x + b * y == g == math.gcd(a, b))(*kengaytirilgan_ekub(a, b)) for a in range(1, 40) for b in range(1, 40)))
check('teskari(7, 26) == 15', lambda: teskari(7, 26) == 15)
check('teskari(2, 26) is None', lambda: teskari(2, 26) is None)
check('pow(a, -1, m) bilan mos', lambda: all(teskari(a, m) == (pow(a, -1, m) if math.gcd(a, m) == 1 else None) for m in (26, 97, 100) for a in range(1, m)))
`,
    hints: ['Sikl ichida: <code>a, b = b, a % b</code>.', "Rekursiya: <code>g, x1, y1 = kengaytirilgan_ekub(b, a % b)</code>, so'ng <code>return g, y1, x1 - (a // b) * y1</code>.", "<code>g, x, _ = kengaytirilgan_ekub(a, m)</code>; <code>g != 1</code> bo'lsa <code>None</code>, aks holda <code>x % m</code>."],
    solution: py`def ekub(a, b):
    while b:
        a, b = b, a % b
    return a


def kengaytirilgan_ekub(a, b):
    if b == 0:
        return a, 1, 0
    g, x1, y1 = kengaytirilgan_ekub(b, a % b)
    return g, y1, x1 - (a // b) * y1


def teskari(a, m):
    g, x, _ = kengaytirilgan_ekub(a % m, m)
    return x % m if g == 1 else None`,
    teacherNote: "Doskada <code>ekub(240, 46)</code> ni jadval ko'rinishida birga hisoblang (q, r, x, y ustunlari). Bu algoritm 4-amaliyda RSA yopiq kalitini hisoblashda qayta kerak bo'ladi — talabalarga eslatib qo'ying."
  },
  {
    id: 'a2-t3', n: 3, level: 3, points: 4,
    title: "O'rin almashtirish shifri: Skitala",
    desc: `<p>O'rin almashtirish shifrlarida harflar o'zgarmaydi — faqat <b>o'rni</b> almashadi. Skitala: matn <code>n</code> ta ustunli jadvalga qatorma-qator yoziladi va ustunma-ustun o'qiladi.</p>
<ul>
<li><code>skitala_shifrla(matn, n)</code> — oxirgi qator to'lmasa <code>'X'</code> bilan to'ldiriladi;</li>
<li><code>skitala_deshifrla(shifr, n)</code> — asl matnni tiklaydi va oxiridagi to'ldiruvchi <code>'X'</code> larni olib tashlaydi.</li>
</ul>
<pre class="mono">HELLOWORLD, n=3:   H E L
                   L O W      ustunlar: HLOD + EORX + LWLX
                   O R L      →  "HLODEORXLWLX"
                   D X X</pre>`,
    starter: py`def skitala_shifrla(matn, n):
    if len(matn) % n:
        matn += "X" * (n - len(matn) % n)
    # TODO: har bir ustun c uchun matn[c::n]
    pass


def skitala_deshifrla(shifr, n):
    qatorlar = len(shifr) // n
    # TODO
    pass


s = skitala_shifrla("HELLOWORLD", 3)
print(s)
print(skitala_deshifrla(s, 3))
`,
    tests: py`check('skitala_shifrla("HELLOWORLD", 3) == "HLODEORXLWLX"', lambda: skitala_shifrla("HELLOWORLD", 3) == "HLODEORXLWLX")
check('skitala_shifrla("ABCDEF", 2) == "ACEBDF"', lambda: skitala_shifrla("ABCDEF", 2) == "ACEBDF")
check('skitala_deshifrla("HLODEORXLWLX", 3) == "HELLOWORLD"', lambda: skitala_deshifrla("HLODEORXLWLX", 3) == "HELLOWORLD")
check('uzunlik n ga karrali bo\'lsa to\'ldirilmaydi', lambda: len(skitala_shifrla("ABCDEFGH", 4)) == 8)
check('harflar to\'plami o\'zgarmaydi (faqat o\'rin)', lambda: sorted(skitala_shifrla("SPARTANLAR", 5)) == sorted("SPARTANLAR"))
check('deshifr(shifr(m, n), n) == m  (n = 2..7)', lambda: all(skitala_deshifrla(skitala_shifrla("FORSQOSHINIKELMOQDA", n), n) == "FORSQOSHINIKELMOQDA" for n in range(2, 8)))
`,
    hints: ['Shifrlash: <code>"".join(matn[c::n] for c in range(n))</code>.', "Deshifrlashda shifrmatn <code>n</code> ta ustunga bo'linadi, har biri <code>qatorlar</code> uzunlikda: <code>ustunlar = [shifr[i*qatorlar:(i+1)*qatorlar] for i in range(n)]</code>.", "So'ng qatorma-qator o'qing va <code>.rstrip('X')</code>."],
    solution: py`def skitala_shifrla(matn, n):
    if len(matn) % n:
        matn += "X" * (n - len(matn) % n)
    return "".join(matn[c::n] for c in range(n))


def skitala_deshifrla(shifr, n):
    q = len(shifr) // n
    ustunlar = [shifr[i * q:(i + 1) * q] for i in range(n)]
    return "".join(ustunlar[c][r] for r in range(q) for c in range(n)).rstrip("X")`,
    teacherNote: "Juftlikdagi mashq: talabalar bir-biriga n ni aytmasdan skitala xabari yuboradi, qabul qiluvchi n = 2..8 ni sinab ochadi. Xulosa: o'rin almashtirishda harflar chastotasi <b>o'zgarmaydi</b> — chastota lupasi buni darhol ko'rsatadi."
  },
  {
    id: 'a2-t4', n: 4, level: 4, points: 5,
    title: 'Kriptoanaliz quroli: chastotaviy tahlil',
    desc: `<p>IX asrda arab olimi al-Kindiy har bir tilda harflar notekis uchrashini va bu shifrlarni ochishga yordam berishini ko'rsatgan. Yozing:</p>
<ul>
<li><code>chastota(matn)</code> — 26 ta katta harfning barchasi kalit bo'lgan lug'at: qiymat — shu harfning matndagi harflarga nisbatan foizi (0..100). Faqat lotin harflari hisoblanadi, registr ahamiyatsiz;</li>
<li><code>eng_kop(matn, n=3)</code> — eng ko'p uchragan <code>n</code> ta harf ro'yxati (kamayish tartibida; teng bo'lsa — alifbo tartibida);</li>
<li><code>gistogramma(matn)</code> — <code>A ████ 8.2%</code> ko'rinishida chop etadi (tekshirilmaydi, o'zingiz uchun).</li>
</ul>`,
    starter: py`from collections import Counter
import string


def chastota(matn):
    harflar = [c for c in matn.upper() if c in string.ascii_uppercase]
    # TODO
    pass


def eng_kop(matn, n=3):
    pass


def gistogramma(matn):
    f = chastota(matn) or {}
    for h in string.ascii_uppercase:
        p = f.get(h, 0)
        print(f"{h} {'█' * round(p)} {p:.1f}%")


matn = ("O'zbekiston markaziy Osiyoda joylashgan qadimiy madaniyat o'lkasi. "
        "Samarqand, Buxoro va Xiva shaharlari Buyuk ipak yo'lida savdo va ilm markazi bo'lgan.")
gistogramma(matn)
print("Eng ko'p:", eng_kop(matn, 5))
`,
    tests: py`check("chastota('AAB')['A'] ≈ 66.67", lambda: abs(chastota("AAB")["A"] - 200/3) < 0.01)
check('26 ta kalit', lambda: len(chastota("salom")) == 26 and "Z" in chastota("salom"))
check('foizlar yig\'indisi 100', lambda: abs(sum(chastota("Hello, World! 123").values()) - 100) < 1e-6)
check('registr ahamiyatsiz', lambda: chastota("aAbB") == chastota("AABB"))
check('eng_kop("hello world", 2) == ["L", "O"]', lambda: eng_kop("hello world", 2) == ["L", "O"])
check('teng holat alifbo bo\'yicha: eng_kop("ba", 2) == ["A", "B"]', lambda: eng_kop("ba", 2) == ["A", "B"])
check('eng_kop standart n = 3', lambda: len(eng_kop("abcdef")) == 3)
`,
    hints: ["<code>c = Counter(harflar)</code>; <code>{h: c[h] / len(harflar) * 100 for h in string.ascii_uppercase}</code> (bo'sh matn uchun nolga bo'lishdan saqlaning).", "Saralash kaliti: <code>sorted(f, key=lambda h: (-f[h], h))</code>."],
    solution: py`from collections import Counter
import string


def chastota(matn):
    harflar = [c for c in matn.upper() if c in string.ascii_uppercase]
    c = Counter(harflar)
    N = len(harflar) or 1
    return {h: c[h] / N * 100 for h in string.ascii_uppercase}


def eng_kop(matn, n=3):
    f = chastota(matn)
    return sorted(f, key=lambda h: (-f[h], h))[:n]


def gistogramma(matn):
    f = chastota(matn)
    for h in string.ascii_uppercase:
        print(f"{h} {'█' * round(f[h])} {f[h]:.1f}%")`,
    teacherNote: "Tahlil: o'zbek tilida eng ko'p uchraydigan harflar odatda A, I, O, N, L, R; ingliz tilida — E, T, A, O. Talabalardan o'z ismi-familiyasi va biror gazeta maqolasining chastotasini solishtirishni so'rang — qisqa matnda statistika ishonchsiz."
  },
  {
    id: 'a2-t5', n: 5, level: 5, points: 6, rows: 16,
    title: "Affin shifr va ma'lum ochiq matn hujumi",
    desc: `<p>Affin shifr: <code>E(x) = (a·x + b) mod 26</code>, <code>D(y) = a⁻¹·(y − b) mod 26</code>. Kalit — juftlik <code>(a, b)</code>, bunda <code>ekub(a, 26) = 1</code> bo'lishi shart. Yozing:</p>
<ul>
<li><code>affin_shifrla(matn, a, b)</code> va <code>affin_deshifrla(matn, a, b)</code> — registr saqlanadi, harf bo'lmaganlar o'zgarmaydi; <code>a</code> yaroqsiz bo'lsa <code>ValueError</code>;</li>
<li><code>kalitlar_soni()</code> — barcha yaroqli <code>(a, b)</code> juftliklari soni;</li>
<li><code>affin_buzish(shifrmatn, ochiq_bosh)</code> — <b>ma'lum ochiq matn hujumi</b>: xat qanday so'z bilan boshlanishi ma'lum (masalan, «CRYPTO»). Barcha kalitlarni sinab, deshifri shu so'z bilan boshlanadigan <code>(a, b)</code> ni qaytaring (topilmasa <code>None</code>).</li>
</ul>
<p>Klassik misol: <code>affin_shifrla("AFFINE CIPHER", 5, 8)</code> → <code>"IHHWVC SWFRCP"</code></p>`,
    starter: py`import math


def affin_shifrla(matn, a, b):
    if math.gcd(a, 26) != 1:
        raise ValueError("a va 26 o'zaro tub bo'lishi kerak")
    # TODO
    pass


def affin_deshifrla(matn, a, b):
    # TODO: a_teskari = pow(a, -1, 26)
    pass


def kalitlar_soni():
    pass


def affin_buzish(shifrmatn, ochiq_bosh):
    pass


s = affin_shifrla("Cryptography is fun", 7, 3)
print(s)
print(affin_buzish(s, "CRYPTO"))
`,
    tests: py`check('affin_shifrla("AFFINE CIPHER", 5, 8) == "IHHWVC SWFRCP"', lambda: affin_shifrla("AFFINE CIPHER", 5, 8) == "IHHWVC SWFRCP")
check('affin_deshifrla("IHHWVC SWFRCP", 5, 8) == "AFFINE CIPHER"', lambda: affin_deshifrla("IHHWVC SWFRCP", 5, 8) == "AFFINE CIPHER")
check('registr va belgilar saqlanadi', lambda: affin_deshifrla(affin_shifrla("Salom, Dunyo! 2026", 11, 7), 11, 7) == "Salom, Dunyo! 2026")
def _bad():
    try:
        affin_shifrla("abc", 13, 1)
    except ValueError:
        return True
    return False
check('a = 13 → ValueError', _bad)
check('kalitlar_soni() == 312', lambda: kalitlar_soni() == 312)
check('affin_buzish(..., "CRYPTO") == (7, 3)', lambda: affin_buzish(affin_shifrla("Cryptography is fun", 7, 3), "CRYPTO") == (7, 3))
check('affin_buzish: boshqa kalit (19, 24)', lambda: affin_buzish(affin_shifrla("SECRET MEETING AT NOON", 19, 24), "SECRET") == (19, 24))
check('mos kelmasa None', lambda: affin_buzish("QQQQQQ", "CRYPTO") is None)
`,
    hints: ["Shifrlash: <code>chr((a * (ord(c) - asos) + b) % 26 + asos)</code>, <code>asos = 65 yoki 97</code>.", 'Deshifrlash: <code>ai = pow(a, -1, 26)</code>, <code>(ai * (y - b)) % 26</code>.', "Buzish: <code>for a in range(1, 26): if math.gcd(a, 26) == 1: for b in range(26): ...</code>; solishtirishda <code>.upper().startswith(ochiq_bosh.upper())</code>."],
    solution: py`import math


def _aff(matn, f):
    r = ""
    for c in matn:
        if c.isascii() and c.isalpha():
            asos = 65 if c.isupper() else 97
            r += chr(f(ord(c) - asos) % 26 + asos)
        else:
            r += c
    return r


def affin_shifrla(matn, a, b):
    if math.gcd(a, 26) != 1:
        raise ValueError("a va 26 o'zaro tub bo'lishi kerak")
    return _aff(matn, lambda x: a * x + b)


def affin_deshifrla(matn, a, b):
    if math.gcd(a, 26) != 1:
        raise ValueError("a va 26 o'zaro tub bo'lishi kerak")
    ai = pow(a, -1, 26)
    return _aff(matn, lambda y: ai * (y - b))


def kalitlar_soni():
    return sum(1 for a in range(26) if math.gcd(a, 26) == 1) * 26


def affin_buzish(shifrmatn, ochiq_bosh):
    for a in range(1, 26):
        if math.gcd(a, 26) != 1:
            continue
        for b in range(26):
            if affin_deshifrla(shifrmatn, a, b).upper().startswith(ochiq_bosh.upper()):
                return a, b
    return None`,
    teacherNote: "Muhokama: kalit fazosi atigi 312 ta — to'liq tanlash bir lahzada. Hatto 2 ta ma'lum harf ham chiziqli tenglamalar sistemasini yechib (a, b) ni beradi. Bu — «ma'lum ochiq matn hujumi»ning klassik namunasi (Ikkinchi jahon urushida «Enigma»ga qarshi «cribs» shunday ishlatilgan)."
  }
];

export const quiz = [
  { q: 'Kriptologiya qaysi ikki yo\'nalishdan iborat?', options: ['Kriptografiya va kriptoanaliz', 'Kodlash va dekodlash', 'Steganografiya va xeshlash', 'Simmetrik va asimmetrik'], a: 0 },
  { q: 'Kerkgoffs prinsipi:', options: ["Dushman algoritmni biladi deb hisoblash kerak; sir faqat kalitda", "Algoritm sir saqlanishi kerak", "Kalit qisqa bo'lishi kerak", "Har bir xabar uchun yangi algoritm"], a: 0 },
  { q: "Skitala qaysi turdagi shifr?", options: ["O'rin almashtirish", "O'rniga qo'yish (monoalfabetik)", 'Polialfabetik', 'Ochiq kalitli'], a: 0, why: "Harflar o'zgarmaydi, faqat tartibi." },
  { q: '<code>(3 − 7) mod 26</code> = ?', options: ['22', '−4', '4', '0'], a: 0 },
  { q: 'Affin shifrda <code>a = 13</code> nega yaroqsiz?', options: ['ekub(13, 26) ≠ 1 — teskari element yo\'q, deshifrlab bo\'lmaydi', '13 omadsiz son', '13 tub son', 'Juda katta'], a: 0 },
  { q: "Faqat shifrmatn ma'lum bo'lgan hujum turi:", options: ['Ciphertext-only (faqat shifrmatn)', "Ma'lum ochiq matn", 'Tanlangan ochiq matn', 'Tanlangan shifrmatn'], a: 0 },
  { q: "Oddiy almashtirish shifri kalitlar fazosi 26! ≈ 4·10²⁶. Nega u baribir zaif?", options: ['Chastotaviy tahlil kalitni to\'liq tanlashsiz ochadi', 'Kompyuter 26! ni bir soniyada sanaydi', 'Kalit doim ma\'lum', 'U zaif emas'], a: 0, why: 'Kalit fazosi katta bo\'lishi zarur, lekin yetarli shart emas.' }
];
