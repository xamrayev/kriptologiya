import { missions, normLetters } from '../src/lab/missions.js';
import { TOOLS } from '../src/lab/tools.js';
import { ioc, chi2, caesar, lettersOnly, ABC } from '../src/lib/classic.js';
let bad = 0;
for (const m of missions) {
  let t = m.cipher;
  for (const s of m.solution) t = TOOLS[s.tool].apply(t, s.params);
  const ok = normLetters(t).startsWith(normLetters(m.plain)) && normLetters(t).replace(/X+$/, '') === normLetters(m.plain);
  if (!ok) bad++;
  console.log(m.id, ok ? 'OK' : 'MUAMMO', m.cipher.slice(0, 60));
}
for (const id of ['lab-m6', 'lab-m7']) {
  const m = missions.find((x) => x.id === id);
  let h = lettersOnly(id === 'lab-m7' ? [...m.cipher].reverse().join('') : m.cipher);
  const ics = []; for (let L = 1; L <= 12; L++) { let s = 0; for (let j = 0; j < L; j++) s += ioc([...h].filter((_, n) => n % L === j).join('')); ics.push(+(s / L).toFixed(3)); }
  const L = ics.findIndex((v) => v > 0.06) + 1;
  let key = ''; for (let j = 0; j < L; j++) { const col = [...h].filter((_, n) => n % L === j).join(''); let b = 0, bx = 1e9; for (let s = 0; s < 26; s++) { const x = chi2(caesar(col, -s)); if (x < bx) { bx = x; b = s; } } key += ABC[b]; }
  console.log(id, 'IC:', ics.join(' '), 'L=', L, 'kalit=', key, 'harflar=', h.length);
}
process.exit(bad);
