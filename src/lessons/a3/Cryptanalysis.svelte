<script>
  import { caesar, chi2, vigenere, ioc, lettersOnly, ABC } from '../../lib/classic.js';
  import { LONG_TEXT } from './tasks.js';

  let mode = $state('caesar');
  let cText = $state(caesar('Meet me near the old clock tower at seven in the evening', 11));
  let rows = $derived(Array.from({ length: 26 }, (_, k) => ({ k, t: caesar(cText, -k), x: chi2(caesar(cText, -k)) })));
  let best = $derived(rows.reduce((a, b) => (b.x < a.x ? b : a), rows[0]));
  let maxX = $derived(Math.max(...rows.map((r) => (isFinite(r.x) ? r.x : 0)), 1));

  let vKey = $state('KRIPTO');
  let vText = $derived(vigenere(LONG_TEXT, vKey));
  let ics = $derived.by(() => {
    const h = lettersOnly(vText);
    return Array.from({ length: 12 }, (_, i) => {
      const L = i + 1;
      let s = 0;
      for (let j = 0; j < L; j++) s += ioc([...h].filter((_, n) => n % L === j).join(''));
      return { L, v: s / L };
    });
  });
  let guessL = $derived((ics.find((x) => x.v > 0.06) || ics.reduce((a, b) => (b.v > a.v ? b : a))).L);
  let found = $derived.by(() => {
    const h = lettersOnly(vText);
    let key = '';
    for (let j = 0; j < guessL; j++) {
      const col = [...h].filter((_, n) => n % guessL === j).join('');
      let bs = 0, bx = Infinity;
      for (let s = 0; s < 26; s++) { const x = chi2(caesar(col, -s)); if (x < bx) { bx = x; bs = s; } }
      key += ABC[bs];
    }
    return key;
  });
</script>

<div class="card">
  <div class="row tabs">
    <button class:primary={mode === 'caesar'} onclick={() => (mode = 'caesar')}>Sezar: brute force + χ²</button>
    <button class:primary={mode === 'vig'} onclick={() => (mode = 'vig')}>Vigenere: moslik indeksi</button>
  </div>

  {#if mode === 'caesar'}
    <label class="full">Shifrmatn: <input type="text" bind:value={cText} /></label>
    <p class="small muted">Har bir kalit uchun deshifrlangan matn va uning χ² qiymati (qisqa ustun — ingliz tiliga yaqinroq).</p>
    <div class="bars">
      {#each rows as r}
        <div class="br" class:best={r.k === best.k}>
          <span class="mono kk">k={r.k}</span>
          <span class="bar"><span style="width:{Math.min(100, (isFinite(r.x) ? r.x : maxX) / maxX * 100)}%"></span></span>
          <span class="mono tx">{r.t}</span>
        </div>
      {/each}
    </div>
    <p><b>Eng ehtimolli kalit: <span class="key">k = {best.k}</span></b> → <span class="mono plain">{best.t}</span></p>
  {:else}
    <label>Maxfiy kalit (talaba bilmaydi deb faraz qilamiz): <input type="text" bind:value={vKey} size="12" /></label>
    <p class="small mono cipher clip">{vText.slice(0, 220)}…</p>
    <p class="small muted">Shifrmatn L ta ustunga ajratiladi; har bir L uchun ustunlarning o'rtacha moslik indeksi. Chiziq — inglizcha matn darajasi (0.066), nuqtali chiziq — tasodifiy (0.038).</p>
    <svg viewBox="0 0 480 200" class="ic" role="img" aria-label="Moslik indeksi grafigi">
      {#each ics as x, i}
        {@const h = (x.v / 0.08) * 160}
        <rect x={20 + i * 38} y={180 - h} width="28" height={h} rx="3" fill={x.L === guessL ? 'var(--ok)' : 'var(--primary)'} opacity={x.L === guessL ? 1 : 0.55} />
        <text x={34 + i * 38} y="195" text-anchor="middle" font-size="11" fill="var(--muted)">{x.L}</text>
        <text x={34 + i * 38} y={174 - h} text-anchor="middle" font-size="9" fill="var(--text)">{x.v.toFixed(3)}</text>
      {/each}
      <line x1="15" x2="475" y1={180 - (0.066 / 0.08) * 160} y2={180 - (0.066 / 0.08) * 160} stroke="var(--ok)" />
      <line x1="15" x2="475" y1={180 - (0.038 / 0.08) * 160} y2={180 - (0.038 / 0.08) * 160} stroke="var(--muted)" stroke-dasharray="4 4" />
    </svg>
    <p>Taxminiy kalit uzunligi: <b class="key">L = {guessL}</b>. Har bir ustunni χ² bilan buzganda: <b class="mono key">{found}</b>
      {#if found === vKey.toUpperCase().replace(/[^A-Z]/g, '')}<span class="okc"> ✓ to'g'ri topildi</span>{/if}</p>
  {/if}
</div>

<style>
  .tabs { margin-bottom: 0.6rem; }
  .full { display: grid; gap: 0.2rem; }
  .bars { display: grid; gap: 2px; font-size: 0.8rem; max-height: 22em; overflow-y: auto; }
  .br { display: grid; grid-template-columns: 3.2rem 100px 1fr; gap: 0.5rem; align-items: center; padding: 1px 4px; border-radius: 4px; }
  .br.best { background: var(--ok-bg); font-weight: 700; }
  .bar { height: 8px; background: var(--surface-2); border-radius: 4px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--cipher); opacity: 0.7; }
  .best .bar span { background: var(--ok); }
  .tx { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ic { width: 100%; max-width: 560px; }
  .clip { word-break: break-all; }
  .small { font-size: 0.86rem; }
  .okc { color: var(--ok); font-weight: 700; }
</style>
