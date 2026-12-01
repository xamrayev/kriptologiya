// Pyodide asosiy fayllarini public/pyodide/ ga yuklab oladi.
// Natijada ilova internetsiz lokal tarmoqda (masalan, kompyuter sinfi serverida) to'liq ishlaydi:
// ilova ./pyodide/ papkasini avtomatik aniqlaydi va CDN o'rniga undan foydalanadi.
// Ishlatish: npm run fetch-pyodide [-- paket1 paket2 ...]   (masalan: -- cryptography rsa)
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const V = '0.29.3';
const BASE = `https://cdn.jsdelivr.net/pyodide/v${V}/full/`;
const OUT = new URL('../public/pyodide/', import.meta.url);
const CORE = ['pyodide.js', 'pyodide.mjs', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];

async function get(name) {
  const dest = new URL(name, OUT);
  if (existsSync(dest)) return console.log('  bor:', name);
  const r = await fetch(BASE + name);
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
  await writeFile(dest, Buffer.from(await r.arrayBuffer()));
  console.log('  yuklandi:', name);
}

await mkdir(OUT, { recursive: true });
console.log(`Pyodide ${V} → public/pyodide/`);
for (const f of CORE) await get(f);

// micropip va qo'shimcha Pyodide paketlari (bog'liqliklari bilan)
const lock = JSON.parse(await readFile(new URL('pyodide-lock.json', OUT), 'utf8'));
const want = new Set(['micropip', ...process.argv.slice(2)]);
const queue = [...want];
while (queue.length) {
  const p = lock.packages[queue.pop()];
  if (!p) continue;
  for (const d of p.depends || []) if (!want.has(d)) { want.add(d); queue.push(d); }
}
for (const name of want) {
  const p = lock.packages[name];
  if (!p) { console.log(`  ! ${name} Pyodide ro'yxatida yo'q (PyPI'dan faqat internet orqali o'rnatiladi)`); continue; }
  await get(p.file_name);
}
console.log('Tayyor. `npm run build` dan so\'ng dist/ papkasini istalgan statik serverga joylang.');
