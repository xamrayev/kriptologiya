<script>
  import { ABC, ENG, freq, ioc } from '../../lib/classic.js';
  import { UZ_SAMPLE } from '../../lab/missions.js';
  let text = $state(UZ_SAMPLE);
  let ref = $state('en');
  let f = $derived(freq(text));
  let R = $derived(ref === 'en' ? ENG : freq(UZ_SAMPLE).f);
  let max = $derived(Math.max(...ABC.split('').map((c) => Math.max(f.f[c], R[c])), 1));
  let sortBy = $state(false);
  let order = $derived(sortBy ? [...ABC].sort((a, b) => f.f[b] - f.f[a]) : [...ABC]);
  const EN_SAMPLE = 'Cryptography is the practice and study of techniques for secure communication in the presence of adversaries. It is about constructing and analyzing protocols that prevent third parties from reading private messages.';
</script>

<div class="card">
  <textarea bind:value={text} rows="4" aria-label="Tahlil uchun matn"></textarea>
  <div class="row">
    <button class="small" onclick={() => (text = UZ_SAMPLE)}>O'zbekcha namuna</button>
    <button class="small" onclick={() => (text = EN_SAMPLE)}>Inglizcha namuna</button>
    <span class="sp"></span>
    <span class="small">Me'yor:</span>
    <select bind:value={ref}><option value="en">ingliz tili</option><option value="uz">o'zbekcha namuna</option></select>
    <label class="small"><input type="checkbox" bind:checked={sortBy} /> chastota bo'yicha saralash</label>
  </div>
  <svg viewBox="0 0 540 170" class="ch" role="img" aria-label="Harflar chastotasi diagrammasi">
    {#each order as c, i}
      {@const x = 10 + i * 20}
      <rect x={x} y={145 - (R[c] / max) * 125} width="8" height={(R[c] / max) * 125} fill="var(--muted)" opacity=".4" />
      <rect x={x + 8} y={145 - (f.f[c] / max) * 125} width="9" height={(f.f[c] / max) * 125} fill="var(--primary)" />
      <text x={x + 8} y="160" text-anchor="middle" font-size="10" fill="var(--text)">{c}</text>
    {/each}
  </svg>
  <p class="small"><span class="sw pr"></span> matn ({f.n} harf) &nbsp; <span class="sw mu"></span> me'yor &nbsp;·&nbsp; Moslik indeksi IC = <b>{ioc(text).toFixed(4)}</b></p>
</div>

<style>
  textarea { width: 100%; font-family: var(--mono); font-size: 0.85rem; }
  .sp { flex: 1; }
  .small { font-size: 0.85rem; }
  .ch { width: 100%; max-width: 620px; display: block; margin-top: 0.5rem; }
  .sw { display: inline-block; width: 10px; height: 10px; border-radius: 2px; }
  .pr { background: var(--primary); }
  .mu { background: var(--muted); opacity: 0.5; }
</style>
