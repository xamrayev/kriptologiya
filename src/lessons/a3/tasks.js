// 3-amaliy mashg'ulot: Sezar va Vigenere shifrlari — topshiriqlar
import { vigenere } from '../../lib/classic.js';
const py = String.raw;

export const ENG_PY = py`# Ingliz tilidagi harflar chastotasi (%)
ENG = {
    'A': 8.17, 'B': 1.49, 'C': 2.78, 'D': 4.25, 'E': 12.70, 'F': 2.23, 'G': 2.02,
    'H': 6.09, 'I': 6.97, 'J': 0.15, 'K': 0.77, 'L': 4.03, 'M': 2.41, 'N': 6.75,
    'O': 7.51, 'P': 1.93, 'Q': 0.10, 'R': 5.99, 'S': 6.33, 'T': 9.06, 'U': 2.76,
    'V': 0.98, 'W': 2.36, 'X': 0.15, 'Y': 1.97, 'Z': 0.07,
}`;

// Uzun inglizcha matn (Vigenere kriptoanalizi uchun yetarli statistika beradi)
export const LONG_TEXT =
  'Cryptography is the practice and study of techniques for secure communication in the presence of adversaries. ' +
  'More generally, cryptography is about constructing and analyzing protocols that prevent third parties or the public from reading private messages. ' +
  'Modern cryptography exists at the intersection of mathematics, computer science, information security, electrical engineering and physics. ' +
  'Core concepts related to information security, including data confidentiality, data integrity, authentication and non repudiation, are also central to cryptography. ' +
  'Practical applications of cryptography include electronic commerce, payment cards, digital currencies, computer passwords and military communications. ' +
  'Before the modern age cryptography was effectively synonymous with encryption, converting readable information into unintelligible text, which can only be read by reversing the process.';

export const SECRET = vigenere(LONG_TEXT, 'MAXFIY');

export const example = py`# NAMUNAVIY ISH: Sezar shifri — standart kutubxona yordamida
import string

ALIFBO = string.ascii_uppercase          # 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

def jadval(k):
    """k ga siljitilgan almashtirish jadvalini yaratadi (katta va kichik harflar uchun)."""
    k %= 26
    katta = ALIFBO[k:] + ALIFBO[:k]       # siljitilgan alifbo
    kichik = katta.lower()
    return str.maketrans(ALIFBO + ALIFBO.lower(), katta + kichik)

def sezar(matn, k):
    return matn.translate(jadval(k))

# 1-qadam: almashtirish jadvalini ko'rib chiqamiz
k = 3
print("Ochiq alifbo :", ALIFBO)
print("Shifr alifbo :", ALIFBO[k:] + ALIFBO[:k])

# 2-qadam: shifrlash  C = (P + k) mod 26
ochiq = "Toshkent - Veni, vidi, vici!"
shifr = sezar(ochiq, k)
print("\nOchiq matn :", ochiq)
print("Shifrmatn  :", shifr)

# 3-qadam: deshifrlash  P = (C - k) mod 26
print("Deshifr    :", sezar(shifr, -k))

# 4-qadam: bitta harfni qo'lda hisoblash
P = 'T'
x = ord(P) - ord('A')
y = (x + k) % 26
print(f"\n{P} -> indeks {x} -> ({x} + {k}) mod 26 = {y} -> {chr(y + ord('A'))}")

# 5-qadam: to'liq tanlash (brute force) — kalitlar fazosi atigi 26 ta!
print("\nKalitni bilmasdan barcha variantlar:")
for kk in range(26):
    print(f"k={kk:2}: {sezar(shifr, -kk)}")
`;

export const tasks = [
  {
    id: 'a3-t1',
    n: 1,
    level: 1,
    points: 2,
    title: 'Sezar shifri bilan shifrlash',
    desc: `<p><code>sezar_shifrla(matn, k)</code> funksiyasini yozing. Talablar:</p>
<ul>
<li>har bir lotin harfi alifbo bo'yicha <code>k</code> ta o'ngga siljiydi: <code>C = (P + k) mod 26</code>;</li>
<li>katta harf katta, kichik harf kichik bo'lib qoladi;</li>
<li>harf bo'lmagan belgilar (bo'sh joy, raqam, tinish, <code>'</code>) o'zgarmaydi;</li>
<li><code>k</code> istalgan butun son bo'lishi mumkin (manfiy yoki 26 dan katta).</li>
</ul>
<p>Masalan: <code>sezar_shifrla("Salom, Dunyo!", 3)</code> → <code>"Vdorp, Gxqbr!"</code></p>`,
    starter: py`def sezar_shifrla(matn, k):
    natija = ""
    for belgi in matn:
        if 'A' <= belgi <= 'Z':
            # TODO: ord() va chr() yordamida siljiting
            natija += belgi
        elif 'a' <= belgi <= 'z':
            # TODO
            natija += belgi
        else:
            natija += belgi
    return natija


print(sezar_shifrla("Salom, Dunyo!", 3))
`,
    tests: py`check('sezar_shifrla("ABC", 3) == "DEF"', lambda: sezar_shifrla("ABC", 3) == "DEF")
check('sezar_shifrla("xyz", 3) == "abc"  (alifbo aylanadi)', lambda: sezar_shifrla("xyz", 3) == "abc")
check('sezar_shifrla("Salom, Dunyo!", 3) == "Vdorp, Gxqbr!"', lambda: sezar_shifrla("Salom, Dunyo!", 3) == "Vdorp, Gxqbr!")
check("sezar_shifrla(\"O'zbekiston\", 1) == \"P'acfljtupo\"", lambda: sezar_shifrla("O'zbekiston", 1) == "P'acfljtupo")
check('k = 29 natijasi k = 3 bilan bir xil', lambda: sezar_shifrla("Hello", 29) == sezar_shifrla("Hello", 3))
check('manfiy kalit: sezar_shifrla("DEF", -3) == "ABC"', lambda: sezar_shifrla("DEF", -3) == "ABC")
check('raqam va belgilar o\'zgarmaydi', lambda: sezar_shifrla("2026-yil, 1-dars.", 5) == "2026-dnq, 1-ifwx.")
`,
    hints: [
      "Harf indeksini toping: <code>x = ord(belgi) - ord('A')</code>.",
      "Siljitilgan indeks: <code>(x + k) % 26</code>. Python'da <code>%</code> manfiy sonlar uchun ham 0..25 oralig'idagi natija beradi.",
      "Yangi harf: <code>chr((x + k) % 26 + ord('A'))</code>. Kichik harflar uchun <code>ord('a')</code> ishlating."
    ],
    solution: py`def sezar_shifrla(matn, k):
    natija = ""
    for belgi in matn:
        if 'A' <= belgi <= 'Z':
            natija += chr((ord(belgi) - 65 + k) % 26 + 65)
        elif 'a' <= belgi <= 'z':
            natija += chr((ord(belgi) - 97 + k) % 26 + 97)
        else:
            natija += belgi
    return natija`,
    teacherNote: "Talabalardan <code>%</code> amalining manfiy sonlarda qanday ishlashini so'rang (Python'da <code>-1 % 26 == 25</code>, C/Java'da esa −1). Ko'p uchraydigan xato: kichik harflarni <code>ord('A')</code> dan hisoblash."
  },
  {
    id: 'a3-t2',
    n: 2,
    level: 2,
    points: 3,
    title: 'Deshifrlash va to\'liq tanlash hujumi (brute force)',
    desc: `<p>Ikki funksiya yozing:</p>
<ul>
<li><code>sezar_deshifrla(matn, k)</code> — Sezar shifrini ochadi: <code>P = (C − k) mod 26</code>;</li>
<li><code>barcha_variantlar(shifrmatn)</code> — <code>k = 0, 1, …, 25</code> kalitlarning har biri bilan deshifrlangan 26 ta satr ro'yxatini qaytaradi (indeks = kalit).</li>
</ul>
<p>So'ng quyidagi shifrmatnni kalitsiz oching va qaysi kalit ishlatilganini aniqlang:<br>
<code class="cipher">Wkh dwwdfn zloo vwduw dw gdzq</code></p>`,
    starter: py`def sezar_deshifrla(matn, k):
    # Maslahat: deshifrlash — bu teskari yo'nalishdagi siljish
    pass


def barcha_variantlar(shifrmatn):
    # 26 ta satrdan iborat ro'yxat qaytaring
    pass


shifr = "Wkh dwwdfn zloo vwduw dw gdzq"
variantlar = barcha_variantlar(shifr) or []
for k, v in enumerate(variantlar):
    print(f"k={k:2}: {v}")
`,
    tests: py`check('sezar_deshifrla("Vdorp, Gxqbr!", 3) == "Salom, Dunyo!"', lambda: sezar_deshifrla("Vdorp, Gxqbr!", 3) == "Salom, Dunyo!")
check('sezar_deshifrla("abc", 3) == "xyz"', lambda: sezar_deshifrla("abc", 3) == "xyz")
check('barcha_variantlar(...) 26 ta elementli ro\'yxat', lambda: isinstance(barcha_variantlar("Abc"), list) and len(barcha_variantlar("Abc")) == 26)
check('barcha_variantlar(s)[0] == s', lambda: barcha_variantlar("Khoor")[0] == "Khoor")
check('barcha_variantlar("Khoor")[3] == "Hello"', lambda: barcha_variantlar("Khoor")[3] == "Hello")
check('"Wkh dwwdfn..." ichida "The attack will start at dawn" bor', lambda: "The attack will start at dawn" in barcha_variantlar("Wkh dwwdfn zloo vwduw dw gdzq"))
`,
    hints: [
      "Agar 1-topshiriqdagi <code>sezar_shifrla</code> bo'lsa: <code>sezar_deshifrla(m, k) = sezar_shifrla(m, -k)</code>. Uni shu kodga ko'chirib oling.",
      "Ro'yxat generatori: <code>[sezar_deshifrla(shifrmatn, k) for k in range(26)]</code>."
    ],
    solution: py`def sezar_deshifrla(matn, k):
    natija = ""
    for b in matn:
        if b.isupper() and b.isascii():
            natija += chr((ord(b) - 65 - k) % 26 + 65)
        elif b.islower() and b.isascii():
            natija += chr((ord(b) - 97 - k) % 26 + 97)
        else:
            natija += b
    return natija


def barcha_variantlar(shifrmatn):
    return [sezar_deshifrla(shifrmatn, k) for k in range(26)]`,
    teacherNote: "Javob: k = 3. Sinfga savol: «Kalitlar fazosi 26 ta bo'lsa, kompyuter uni qancha vaqtda tanlaydi?» — mikrosoniyalarda. Bu Kerkgoffs prinsipi va kalit uzunligi muhimligiga ko'prik."
  },
  {
    id: 'a3-t3',
    n: 3,
    level: 3,
    points: 4,
    title: 'Vigenere shifri: shifrlash va deshifrlash',
    desc: `<p><code>vigenere_shifrla(matn, kalit)</code> va <code>vigenere_deshifrla(matn, kalit)</code> funksiyalarini yozing.</p>
<ul>
<li><i>i</i>-harf kalitning navbatdagi harfi qiymatiga siljiydi: <code>C<sub>i</sub> = (P<sub>i</sub> + K<sub>j</sub>) mod 26</code>, bunda <code>A=0, B=1, …</code>;</li>
<li>kalit indeksi <code>j</code> <b>faqat harflarda</b> oldinga suriladi (bo'sh joy va belgilar kalitni "sarflamaydi");</li>
<li>harf registri saqlanadi; kalitning registri ahamiyatsiz (<code>"lemon"</code> = <code>"LEMON"</code>);</li>
<li>kalit bo'sh yoki harfsiz bo'lsa — <code>ValueError</code>.</li>
</ul>
<p>Klassik misol: <code>vigenere_shifrla("ATTACKATDAWN", "LEMON")</code> → <code>"LXFOPVEFRNHR"</code></p>`,
    starter: py`def vigenere_shifrla(matn, kalit):
    siljishlar = [ord(h) - ord('A') for h in kalit.upper() if 'A' <= h <= 'Z']
    # TODO: kalit bo'sh bo'lsa ValueError
    natija = []
    j = 0  # kalit indeksi
    for belgi in matn:
        # TODO
        natija.append(belgi)
    return "".join(natija)


def vigenere_deshifrla(matn, kalit):
    # TODO
    pass


s = vigenere_shifrla("Attack at dawn!", "lemon")
print(s)
print(vigenere_deshifrla(s, "lemon"))
`,
    tests: py`check('vigenere_shifrla("ATTACKATDAWN", "LEMON") == "LXFOPVEFRNHR"', lambda: vigenere_shifrla("ATTACKATDAWN", "LEMON") == "LXFOPVEFRNHR")
check('vigenere_shifrla("Attack at dawn!", "lemon") == "Lxfopv ef rnhr!"', lambda: vigenere_shifrla("Attack at dawn!", "lemon") == "Lxfopv ef rnhr!")
check('vigenere_deshifrla("LXFOPVEFRNHR", "LEMON") == "ATTACKATDAWN"', lambda: vigenere_deshifrla("LXFOPVEFRNHR", "LEMON") == "ATTACKATDAWN")
check('kalit "A" — matn o\'zgarmaydi', lambda: vigenere_shifrla("Salom Dunyo", "A") == "Salom Dunyo")
check('kalit "D" — Sezar k=3 bilan bir xil', lambda: vigenere_shifrla("Hello, World", "d") == "Khoor, Zruog")
def _roundtrip():
    m = "Kriptografiya — axborotni himoya qilish fani! 2026"
    return vigenere_deshifrla(vigenere_shifrla(m, "Toshkent"), "Toshkent") == m
check('deshifrla(shifrla(m, k), k) == m', _roundtrip)
def _err():
    try:
        vigenere_shifrla("abc", "")
    except ValueError:
        return True
    return False
check('bo\'sh kalit → ValueError', _err)
`,
    hints: [
      "Harf ekanini tekshirish: <code>belgi.isascii() and belgi.isalpha()</code>.",
      "Joriy siljish: <code>k = siljishlar[j % len(siljishlar)]</code>, harfni qayta ishlagach <code>j += 1</code>.",
      "Deshifrlash uchun umumiy yordamchi funksiya yozing: <code>_vig(matn, kalit, yo'nalish)</code>, bunda yo'nalish +1 yoki −1."
    ],
    solution: py`def _vig(matn, kalit, ishora):
    sh = [ord(h) - 65 for h in kalit.upper() if 'A' <= h <= 'Z']
    if not sh:
        raise ValueError("Kalit kamida bitta lotin harfidan iborat bo'lishi kerak")
    natija, j = [], 0
    for b in matn:
        if b.isascii() and b.isalpha():
            asos = 65 if b.isupper() else 97
            natija.append(chr((ord(b) - asos + ishora * sh[j % len(sh)]) % 26 + asos))
            j += 1
        else:
            natija.append(b)
    return "".join(natija)


def vigenere_shifrla(matn, kalit):
    return _vig(matn, kalit, +1)


def vigenere_deshifrla(matn, kalit):
    return _vig(matn, kalit, -1)`,
    teacherNote: "Vigenere jadvali (yuqoridagi vizual) bilan qo'lda 4–5 harfni birga shifrlang, so'ng kod natijasi bilan solishtiring. Muhokama: nega bir xil ochiq harf turli shifr harflarga aylanadi va bu chastotaviy tahlilni qanday qiyinlashtiradi?"
  },
  {
    id: 'a3-t4',
    n: 4,
    level: 4,
    points: 5,
    title: 'Sezar shifrini avtomatik buzish (χ² — xi-kvadrat)',
    rows: 16,
    desc: `<p>Kompyuter «ma'noli» matnni qanday taniydi? Ochiq matndagi harflar chastotasi tilning standart chastotasiga yaqin bo'ladi.
Yaqinlikni <b>xi-kvadrat</b> statistikasi bilan o'lchaymiz:</p>
<p style="text-align:center"><code>χ² = Σ (O<sub>i</sub> − E<sub>i</sub>)² / E<sub>i</sub></code></p>
<p>bunda <code>O<sub>i</sub></code> — matndagi <i>i</i>-harf soni, <code>E<sub>i</sub> = N · ENG[i] / 100</code> — kutilgan soni, <code>N</code> — matndagi harflar soni. χ² qancha kichik bo'lsa, matn shuncha «inglizchaga o'xshash».</p>
<ul>
<li><code>chi_kvadrat(matn)</code> — matn uchun χ² qiymatini qaytaradi (faqat lotin harflari hisobga olinadi, registr ahamiyatsiz);</li>
<li><code>sezar_buz(shifrmatn)</code> — barcha 26 kalitni sinab, χ² eng kichik bo'lgan <code>(k, ochiq_matn)</code> juftligini qaytaradi.</li>
</ul>`,
    starter: ENG_PY + py`


def chi_kvadrat(matn):
    harflar = [h for h in matn.upper() if 'A' <= h <= 'Z']
    N = len(harflar)
    if N == 0:
        return float('inf')
    # TODO: collections.Counter bilan sanang va χ² ni hisoblang
    return 0.0


def sezar_buz(shifrmatn):
    # TODO: k = 0..25 uchun deshifrlang, χ² eng kichigini tanlang
    return 0, shifrmatn


s = "Bpm ycqks jzwev nwf rcuxa wdmz bpm tihg lwo"
print(sezar_buz(s))
`,
    tests: py`def _sh(m, k):
    return "".join(chr((ord(c) - (65 if c.isupper() else 97) + k) % 26 + (65 if c.isupper() else 97)) if c.isascii() and c.isalpha() else c for c in m)
check('harfsiz matn uchun chi_kvadrat — cheksiz (inf)', lambda: chi_kvadrat("123") == float('inf'))
check('chi_kvadrat("E" * 10) ≈ 68.74', lambda: abs(chi_kvadrat("EEEEEEEEEE") - 68.74) < 0.05, "E harfining kutilgan soni 1.27; boshqa 25 harfning ham hissasi bor")
check('inglizcha matnning χ² si shifrlanganidan kichik', lambda: chi_kvadrat("The quick brown fox jumps over the lazy dog") < chi_kvadrat(_sh("The quick brown fox jumps over the lazy dog", 7)))
_m1 = "Meet me near the old clock tower at seven in the evening"
check('sezar_buz(...) kalit 11 ni topadi', lambda: sezar_buz(_sh(_m1, 11)) == (11, _m1))
_m2 = "Security is a process, not a product"
check('sezar_buz(...) kalit 20 ni topadi', lambda: sezar_buz(_sh(_m2, 20)) == (20, _m2))
check('kalit 0 (shifrlanmagan) holat', lambda: sezar_buz(_m1)[0] == 0)
`,
    hints: [
      "<code>from collections import Counter</code>; <code>c = Counter(harflar)</code>; <code>c['Q']</code> — Q harfi soni (yo'q bo'lsa 0).",
      "χ²: <code>sum((c[h] - N*ENG[h]/100)**2 / (N*ENG[h]/100) for h in ENG)</code>.",
      "<code>min(range(26), key=lambda k: chi_kvadrat(deshifr(shifrmatn, k)))</code> — eng yaxshi kalit."
    ],
    solution: ENG_PY + py`
from collections import Counter


def chi_kvadrat(matn):
    harflar = [h for h in matn.upper() if 'A' <= h <= 'Z']
    N = len(harflar)
    if N == 0:
        return float('inf')
    c = Counter(harflar)
    return sum((c[h] - N * p / 100) ** 2 / (N * p / 100) for h, p in ENG.items())


def _desh(m, k):
    r = ""
    for b in m:
        if b.isascii() and b.isalpha():
            a = 65 if b.isupper() else 97
            r += chr((ord(b) - a - k) % 26 + a)
        else:
            r += b
    return r


def sezar_buz(shifrmatn):
    k = min(range(26), key=lambda k: chi_kvadrat(_desh(shifrmatn, k)))
    return k, _desh(shifrmatn, k)`,
    teacherNote: "Starter dagi shifrmatn: k = 8, «The quick brown fox jumps over the lazy dog». Qisqa matnlarda (10 harfdan kam) χ² adashishi mumkin — buni talabalar o'zlari sinab ko'rsin: «Hi» so'zini shifrlab, buzishga urinib ko'ring."
  },
  {
    id: 'a3-t5',
    n: 5,
    level: 5,
    points: 6,
    title: 'Vigenere shifrini kalitsiz buzish (moslik indeksi + χ²)',
    rows: 18,
    desc: `<p>Vigenere uzoq vaqt «buzib bo'lmas shifr» deb hisoblangan. Uni ikki bosqichda buzamiz:</p>
<ol>
<li><b>Kalit uzunligi</b> <code>L</code> ni topish. <i>Moslik indeksi</i> (Friedman, 1922):
<code>IC = Σ n<sub>i</sub>(n<sub>i</sub>−1) / (N(N−1))</code>. Ingliz matni uchun IC ≈ 0.066, tasodifiy matn uchun ≈ 0.038.
Shifrmatn harflarini <code>L</code> ta ustunga ajratamiz (<code>harflar[i::L]</code>). To'g'ri <code>L</code> da har bir ustun oddiy Sezar shifri bo'ladi va ustunlarning o'rtacha IC si ≈ 0.066 ga yaqinlashadi.</li>
<li>Har bir ustunni alohida <b>Sezar shifri kabi</b> χ² bilan buzamiz — siljishlar kalit harflarini beradi.</li>
</ol>
<p>Yozing:</p>
<ul>
<li><code>ioc(matn)</code> — moslik indeksi (faqat harflar);</li>
<li><code>kalit_uzunligi(shifrmatn, max_l=12)</code> — o'rtacha IC si <b>0.06 dan katta bo'lgan eng kichik</b> <code>L</code> (bunday bo'lmasa — o'rtacha IC maksimal bo'lgan <code>L</code>);</li>
<li><code>vigenere_buz(shifrmatn)</code> — <code>(KALIT, ochiq_matn)</code> qaytaradi (kalit katta harflarda).</li>
</ul>
<p class="muted">Tekshiruvda ~900 harfli inglizcha matn noma'lum kalit bilan shifrlangan.</p>`,
    starter: ENG_PY + py`
from collections import Counter


def chi_kvadrat(matn):            # tayyor (4-topshiriqdan)
    h = [c for c in matn.upper() if 'A' <= c <= 'Z']
    N = len(h)
    if not N:
        return float('inf')
    c = Counter(h)
    return sum((c[x] - N*p/100) ** 2 / (N*p/100) for x, p in ENG.items())


def ioc(matn):
    # TODO
    return 0.0


def kalit_uzunligi(shifrmatn, max_l=12):
    harflar = "".join(c for c in shifrmatn.upper() if 'A' <= c <= 'Z')
    # TODO: L = 1..max_l uchun ustunlar harflar[i::L] ning o'rtacha IC si
    return 1


def vigenere_buz(shifrmatn):
    # TODO: 1) L ni toping  2) har bir ustun uchun eng yaxshi siljish  3) deshifrlang
    return "", shifrmatn


# Noma'lum kalit bilan shifrlangan matn:
s = ${JSON.stringify(SECRET)}
print("IC:", round(ioc(s), 4))
print("Kalit uzunligi:", kalit_uzunligi(s))
print(vigenere_buz(s))
`,
    tests: py`def _vg(m, key):
    sh = [ord(h) - 65 for h in key]
    r, j = "", 0
    for b in m:
        if b.isascii() and b.isalpha():
            a = 65 if b.isupper() else 97
            r += chr((ord(b) - a + sh[j % len(sh)]) % 26 + a); j += 1
        else:
            r += b
    return r
_T = ${JSON.stringify(LONG_TEXT)}
check('ioc("AAAA") == 1.0', lambda: abs(ioc("AAAA") - 1.0) < 1e-9)
check('ioc("ABCD") == 0.0', lambda: ioc("ABCD") == 0)
check('inglizcha matn: 0.06 < ioc < 0.075', lambda: 0.06 < ioc(_T) < 0.075)
check('kalit_uzunligi — kalit "KRIPTO" (6)', lambda: kalit_uzunligi(_vg(_T, "KRIPTO")) == 6)
check('kalit_uzunligi — kalit "SAMARQAND" (9)', lambda: kalit_uzunligi(_vg(_T, "SAMARQAND")) == 9)
check('vigenere_buz → ("KRIPTO", ochiq matn)', lambda: vigenere_buz(_vg(_T, "KRIPTO")) == ("KRIPTO", _T))
check('vigenere_buz → ("ALGORITHM", ochiq matn)', lambda: vigenere_buz(_vg(_T, "ALGORITHM")) == ("ALGORITHM", _T))
`,
    hints: [
      "<code>ioc</code>: <code>c = Counter(harflar)</code>, <code>sum(n*(n-1) for n in c.values()) / (N*(N-1))</code>. N &lt; 2 bo'lsa 0 qaytaring.",
      "O'rtacha IC: <code>sum(ioc(harflar[i::L]) for i in range(L)) / L</code>.",
      "Ustun uchun siljish: <code>min(range(26), key=lambda s: chi_kvadrat(sezar(ustun, -s)))</code>, kalit harfi <code>chr(65 + s)</code>.",
      "Topilgan kalit bilan 3-topshiriqdagi <code>vigenere_deshifrla</code> ni qo'llang (bu yerga ko'chirib oling)."
    ],
    solution: ENG_PY + py`
from collections import Counter


def chi_kvadrat(matn):
    h = [c for c in matn.upper() if 'A' <= c <= 'Z']
    N = len(h)
    if not N:
        return float('inf')
    c = Counter(h)
    return sum((c[x] - N*p/100) ** 2 / (N*p/100) for x, p in ENG.items())


def ioc(matn):
    h = [c for c in matn.upper() if 'A' <= c <= 'Z']
    N = len(h)
    if N < 2:
        return 0.0
    return sum(n * (n - 1) for n in Counter(h).values()) / (N * (N - 1))


def kalit_uzunligi(shifrmatn, max_l=12):
    h = "".join(c for c in shifrmatn.upper() if 'A' <= c <= 'Z')
    orta = {L: sum(ioc(h[i::L]) for i in range(L)) / L for L in range(1, max_l + 1)}
    for L in range(1, max_l + 1):
        if orta[L] > 0.06:
            return L
    return max(orta, key=orta.get)


def _siljit(s, k):
    return "".join(chr((ord(c) - 65 + k) % 26 + 65) for c in s)


def _vig_desh(m, key):
    sh = [ord(x) - 65 for x in key]
    r, j = [], 0
    for b in m:
        if b.isascii() and b.isalpha():
            a = 65 if b.isupper() else 97
            r.append(chr((ord(b) - a - sh[j % len(sh)]) % 26 + a)); j += 1
        else:
            r.append(b)
    return "".join(r)


def vigenere_buz(shifrmatn):
    h = "".join(c for c in shifrmatn.upper() if 'A' <= c <= 'Z')
    L = kalit_uzunligi(shifrmatn)
    kalit = ""
    for i in range(L):
        ustun = h[i::L]
        s = min(range(26), key=lambda s: chi_kvadrat(_siljit(ustun, -s)))
        kalit += chr(65 + s)
    return kalit, _vig_desh(shifrmatn, kalit)`,
    teacherNote: "Bu — ijodiy daraja. Kuchli talabalarga qo'shimcha: Kasiski usuli (takrorlanuvchi 3-gramlar orasidagi masofalar EKUB i) bilan kalit uzunligini toping va IC natijasi bilan solishtiring. Muhokama: nega «eng kichik L» tanlanadi? (L ning karralilari ham yuqori IC beradi.)"
  }
];

export const quiz = [
  { q: 'Sezar shifrida kalitlar fazosi nechta (lotin alifbosi, 26 harf)?', options: ['26 (amalda 25 ta foydali)', '26!', '2<sup>26</sup>', 'Cheksiz'], a: 0, why: 'Siljish 0..25 bo\'lishi mumkin; k = 0 matnni o\'zgartirmaydi.' },
  { q: '<code>sezar("HELLO", 3)</code> natijasi?', options: ['KHOOR', 'EBIIL', 'IFMMP', 'KHOOS'], a: 0, why: 'H→K, E→H, L→O, L→O, O→R.' },
  { q: 'Vigenere shifri qaysi turga kiradi?', options: ['Polialfabetik o\'rniga qo\'yish', 'Monoalfabetik o\'rniga qo\'yish', 'O\'rin almashtirish', 'Ochiq kalitli shifr'], a: 0, why: 'Kalitning har bir harfi alohida Sezar alifbosini tanlaydi.' },
  { q: 'Vigenere shifrida kalit <code>"A"</code> bo\'lsa nima bo\'ladi?', options: ['Matn o\'zgarmaydi', 'Sezar k=1 bo\'ladi', 'Matn teskari yoziladi', 'Xato beradi'], a: 0, why: 'A = 0 siljish.' },
  { q: 'Vigenere kalit uzunligini aniqlashning klassik usullari:', options: ['Kasiski testi va moslik indeksi', 'Faqat to\'liq tanlash', 'Xesh-funksiya', 'Diffie-Hellman'], a: 0, why: 'Kasiski (1863) — takrorlanishlar orasidagi masofa; Friedman (1920-yillar) — moslik indeksi.' },
  { q: 'Nega Sezar shifri chastotaviy tahlilga zaif?', options: ['Har bir harf doim bitta harfga almashadi — tilning statistikasi saqlanadi', 'Kalit juda uzun', 'Shifrmatn ochiq matndan uzun', 'U kompyuterda ishlaydi'], a: 0, why: 'Monoalfabetik shifrda chastotalar shunchaki siljiydi.' }
];
