<script>
  let text = $state('FORSQOSHINIDENGIZDANKELADI');
  let n = $state(4);
  let rd = $state(false); // ustunlar bo'yicha o'qish animatsiyasi
  let clean = $derived(text.toUpperCase().replace(/[^A-Z]/g, ''));
  let padded = $derived(clean + 'X'.repeat((n - (clean.length % n)) % n));
  let rows = $derived(padded.match(new RegExp(`.{1,${n}}`, 'g')) || []);
  let cipher = $derived(Array.from({ length: n }, (_, c) => rows.map((r) => r[c]).join('')).join(''));
  let order = $derived(Array.from({ length: n }, (_, c) => c));
</script>

<div class="card">
  <div class="row">
    <label>Matn: <input type="text" bind:value={text} /></label>
    <label>Tayoq (ustunlar) n = <b class="key">{n}</b> <input type="range" min="2" max="8" bind:value={n} /></label>
    <button class="small" onclick={() => (rd = !rd)}>{rd ? 'Qatorlar bo\'yicha' : 'Ustunlar bo\'yicha o\'qish ▶'}</button>
  </div>
  <div class="rodwrap">
    <div class="rod" style="--n:{n}">
      {#each rows as r, i}
        {#each [...r] as ch, c}
          <span class:pad={i * n + c >= clean.length} style={rd ? `animation-delay:${(c * rows.length + i) * 70}ms` : ''} class:lit={rd}>{ch}</span>
        {/each}
      {/each}
    </div>
  </div>
  <p class="mono"><span class="muted">Ochiq :</span> <span class="plain">{clean}</span></p>
  <p class="mono"><span class="muted">Shifr :</span> <span class="cipher">{cipher}</span></p>
  <p class="small muted">Matn tayoqqa o'ralgan lentaga qatorma-qator yoziladi; lenta yechilganda harflar ustunlar bo'yicha ketma-ket keladi. Kalit — tayoq yo'g'onligi (n). Sariq harflar — to'ldiruvchi X.</p>
</div>

<style>
  label { display: flex; gap: 0.3rem; align-items: center; flex-wrap: wrap; }
  .rodwrap { overflow-x: auto; margin: 0.8rem 0; }
  .rod { display: grid; grid-template-columns: repeat(var(--n), 2rem); gap: 3px; padding: 8px 14px; width: max-content; border-radius: 14px; background: linear-gradient(90deg, #6d4524, #b07c4a 50%, #6d4524); }
  .rod span { display: grid; place-items: center; height: 2rem; background: #f1dfb6; color: #3b2a17; font-weight: 800; font-family: var(--mono); border-radius: 3px; }
  .rod span.pad { background: #f2c14e; }
  .rod span.lit { animation: lit 0.5s both; }
  @keyframes lit { 0% { background: #f1dfb6; } 50% { background: var(--cipher); color: #fff; transform: scale(1.15); } 100% { background: #e9cfa0; } }
  .small { font-size: 0.85rem; }
  p { margin: 0.3rem 0; word-break: break-all; }
</style>
