// Deshifrlash ustaxonasi asboblari.
// kind: 'transform' — matnni o'zgartiradi (zanjirda keyingi bosqichga uzatadi)
//       'analysis'  — «lupa»: matnni o'zgartirmaydi, faqat tahlil ko'rsatadi
import { ABC, mod, caesar, vigenere } from '../lib/classic.js';

export function atbash(s) {
  return [...s].map((c) => {
    const x = c.charCodeAt(0);
    if (x >= 65 && x <= 90) return String.fromCharCode(155 - x);
    if (x >= 97 && x <= 122) return String.fromCharCode(219 - x);
    return c;
  }).join('');
}

/** Skitala (ustunli o'rin almashtirish) deshifri: matn n ustunli jadvalga ustun-ustun yozilgan deb o'qiladi */
export function scytaleDecrypt(s, n) {
  const t = [...s];
  const L = t.length;
  n = Math.max(1, Math.min(n, L || 1));
  const rows = Math.ceil(L / n);
  const full = L % n === 0 ? n : L % n; // to'liq balandlikdagi ustunlar soni
  const cols = [];
  let p = 0;
  for (let c = 0; c < n; c++) {
    const h = c < full ? rows : rows - 1;
    cols.push(t.slice(p, p + h));
    p += h;
  }
  let out = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) if (cols[c][r] != null) out += cols[c][r];
  return out;
}
export function scytaleEncrypt(s, n) {
  const t = [...s];
  let out = '';
  for (let c = 0; c < n; c++) for (let r = c; r < t.length; r += n) out += t[r];
  return out;
}

export function substitute(s, map) {
  return [...s].map((c) => {
    const u = c.toUpperCase();
    if (u < 'A' || u > 'Z' || u.length !== 1) return c;
    const m = map[u];
    return m ? m : '·';
  }).join('');
}

export const TOOLS = {
  reverse: {
    name: "Ko'zgu (teskari o'qish)", icon: '🪞', kind: 'transform',
    info: "Matnni o'ngdan chapga o'qiydi. Leonardo da Vinchi kundaliklarini shunday — ko'zgu yozuvida yozgan.",
    defaults: {}, apply: (s) => [...s].reverse().join(''),
    py: () => 'matn = matn[::-1]'
  },
  strip: {
    name: 'Tozalash (faqat harflar)', icon: '🧹', kind: 'transform',
    info: "Bo'sh joy, raqam va belgilarni olib tashlab, harflarni katta qiladi. 5 harfli guruhlarga bo'lingan shifrmatnlar uchun.",
    defaults: {}, apply: (s) => s.toUpperCase().replace(/[^A-Z]/g, ''),
    py: () => "matn = ''.join(c for c in matn.upper() if 'A' <= c <= 'Z')"
  },
  caesar: {
    name: "Sezar g'ildiragi", icon: '🎡', kind: 'transform',
    info: 'Har bir harfni alifbo bo\'yicha k ta orqaga suradi (deshifrlash).',
    defaults: { k: 0 }, apply: (s, p) => caesar(s, -p.k),
    py: (p) => `matn = sezar(matn, -${p.k})`
  },
  atbash: {
    name: 'Atbash oynasi', icon: '🔁', kind: 'transform',
    info: "Alifboni teskari aylantiradi: A↔Z, B↔Y, … Qadimiy ibroniy matnlarida uchraydi (Yeremiyo kitobi).",
    defaults: {}, apply: (s) => atbash(s),
    py: () => 'matn = atbash(matn)'
  },
  scytale: {
    name: 'Skitala tayoqchasi', icon: '🪵', kind: 'transform',
    info: "Spartaliklar lentani tayoqqa o'rab yozgan. Tayoq «yo'g'onligi» n — har aylanadagi harflar soni. To'g'ri n da matn o'qiladi.",
    defaults: { n: 2 }, apply: (s, p) => scytaleDecrypt(s, p.n),
    py: (p) => `matn = skitala_deshifr(matn, ${p.n})`
  },
  substitution: {
    name: 'Almashtirish jadvali', icon: '🔤', kind: 'transform',
    info: "Har bir shifr harfi uchun mos ochiq harfni o'zingiz yozasiz. Chastota tahlili va so'z shakllari yordam beradi. Aniqlanmagan harflar «·» bo'lib ko'rinadi.",
    defaults: { map: {} }, apply: (s, p) => substitute(s, p.map),
    py: (p) => `jadval = ${JSON.stringify(Object.fromEntries(Object.entries(p.map).filter(([, v]) => v)))}\nmatn = ''.join(jadval.get(c.upper(), '·') if c.upper() in ALIFBO else c for c in matn)`
  },
  vigenere: {
    name: 'Vigenere diski', icon: '🗝️', kind: 'transform',
    info: "Kalit so'z harflari bo'yicha har bir harfni turli miqdorga orqaga suradi.",
    defaults: { key: '' }, apply: (s, p) => (p.key ? vigenere(s, p.key, -1) : s),
    py: (p) => `matn = vigenere(matn, ${JSON.stringify(p.key.toUpperCase())}, -1)`
  },
  freq: { name: 'Chastota lupasi', icon: '🔍', kind: 'analysis', info: "Harflar chastotasini til me'yori bilan solishtiradi.", defaults: { ref: 'en' } },
  brute: { name: "Barcha siljishlar", icon: '🧮', kind: 'analysis', info: "Sezar shifrining 26 ta variantini birdaniga ko'rsatadi.", defaults: {} },
  ioc: { name: 'Moslik indeksi', icon: '📊', kind: 'analysis', info: 'Vigenere kalit uzunligini aniqlash uchun (Friedman testi).', defaults: {} },
  kasiski: { name: 'Kasiski testi', icon: '📏', kind: 'analysis', info: "Takrorlanuvchi harf birikmalari orasidagi masofalar — kalit uzunligining karralilari.", defaults: {} },
  columns: { name: 'Ustunlar tahlili', icon: '🧩', kind: 'analysis', info: "Kalit uzunligi L bo'yicha har bir ustun uchun eng ehtimolli kalit harfini taklif qiladi.", defaults: { L: 3 } }
};

export const PY_HELPERS = String.raw`import string
ALIFBO = string.ascii_uppercase

def sezar(m, k):
    r = ""
    for c in m:
        if c.isascii() and c.isalpha():
            a = 65 if c.isupper() else 97
            r += chr((ord(c) - a + k) % 26 + a)
        else:
            r += c
    return r

def atbash(m):
    return "".join(chr(155 - ord(c)) if 'A' <= c <= 'Z' else chr(219 - ord(c)) if 'a' <= c <= 'z' else c for c in m)

def skitala_deshifr(m, n):
    L = len(m); qator = -(-L // n); tola = n if L % n == 0 else L % n
    ustunlar, p = [], 0
    for c in range(n):
        h = qator if c < tola else qator - 1
        ustunlar.append(m[p:p + h]); p += h
    return "".join(ustunlar[c][r] for r in range(qator) for c in range(n) if r < len(ustunlar[c]))

def vigenere(m, kalit, ishora=1):
    sh = [ord(h) - 65 for h in kalit.upper() if 'A' <= h <= 'Z']
    r, j = "", 0
    for c in m:
        if c.isascii() and c.isalpha():
            a = 65 if c.isupper() else 97
            r += chr((ord(c) - a + ishora * sh[j % len(sh)]) % 26 + a); j += 1
        else:
            r += c
    return r
`;

export function toPython(cipher, steps) {
  let code = `# Deshifrlash zanjiri — ustaxonada yig'ilgan asboblar ketma-ketligi\n${PY_HELPERS}\n`;
  code += `matn = ${JSON.stringify(cipher)}\n`;
  let i = 0;
  for (const s of steps) {
    const t = TOOLS[s.tool];
    if (t.kind !== 'transform') continue;
    i++;
    code += `\n# ${i}-qadam: ${t.name}\n${t.py(s.params)}\nprint("${i}-qadam:", matn[:80])\n`;
  }
  code += `\nprint("\\nNATIJA:\\n" + matn)\n`;
  return code;
}

export { ABC, mod };
