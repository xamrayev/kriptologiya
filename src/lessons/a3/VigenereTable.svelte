<script>
  import { ABC, vigenere } from '../../lib/classic.js';
  let text = $state('ATTACK AT DAWN');
  let key = $state('LEMON');
  let step = $state(0);
  let playing = $state(false);
  let timer;

  let K = $derived(key.toUpperCase().replace(/[^A-Z]/g, '') || 'A');
  let pairs = $derived.by(() => {
    const r = [];
    let j = 0;
    for (const ch of text.toUpperCase()) {
      if (/[A-Z]/.test(ch)) { r.push({ p: ch, k: K[j % K.length], c: ABC[(ch.charCodeAt(0) - 65 + K.charCodeAt(j % K.length) - 65) % 26] }); j++; }
      else r.push({ p: ch, k: '', c: ch });
    }
    return r;
  });
  let letterPairs = $derived(pairs.filter((x) => x.k));
  let cur = $derived(letterPairs[Math.min(step, letterPairs.length - 1)]);
  let row = $derived(cur ? cur.k.charCodeAt(0) - 65 : -1);
  let col = $derived(cur ? cur.p.charCodeAt(0) - 65 : -1);

  function play() {
    if (playing) { clearInterval(timer); playing = false; return; }
    playing = true;
    if (step >= letterPairs.length - 1) step = 0;
    timer = setInterval(() => {
      if (step >= letterPairs.length - 1) { clearInterval(timer); playing = false; return; }
      step++;
    }, 900);
  }
  $effect(() => () => clearInterval(timer));
  let curPos = $derived(cur ? pairs.indexOf(cur) : -1);
</script>

<div class="card">
  <div class="row">
    <label>Ochiq matn: <input type="text" bind:value={text} oninput={() => (step = 0)} /></label>
    <label>Kalit: <input type="text" bind:value={key} oninput={() => (step = 0)} size="10" /></label>
    <button class="small" onclick={() => (step = Math.max(0, step - 1))}>◀</button>
    <button class="small primary" onclick={play}>{playing ? '❚❚ Pauza' : '▶ Animatsiya'}</button>
    <button class="small" onclick={() => (step = Math.min(letterPairs.length - 1, step + 1))}>▶</button>
  </div>

  <div class="strip mono" style="grid-template-columns: 1.4rem repeat({pairs.length}, 1.6rem)">
    <div class="lab">P</div>{#each pairs as x, i}<div class="c plain" class:on={i === curPos}>{x.p === ' ' ? '·' : x.p}</div>{/each}
    <div class="lab">K</div>{#each pairs as x, i}<div class="c key" class:on={i === curPos}>{x.k || ' '}</div>{/each}
    <div class="lab">C</div>{#each pairs as x, i}<div class="c cipher" class:on={i === curPos} class:dim={pairs.indexOf(letterPairs[step]) < i && x.k}>{x.c === ' ' ? '·' : x.c}</div>{/each}
  </div>
  {#if cur}
    <p class="mono formula">
      C = (<span class="plain">{cur.p}</span>={col} + <span class="key">{cur.k}</span>={row}) mod 26 = {(col + row) % 26} = <span class="cipher"><b>{cur.c}</b></span>
    </p>
  {/if}

  <div class="table-wrap">
    <table class="tr mono" aria-label="Vigenere jadvali">
      <thead>
        <tr><th></th>{#each ABC as c, j}<th class:hc={j === col}>{c}</th>{/each}</tr>
      </thead>
      <tbody>
        {#each ABC as r, i}
          <tr>
            <th class:hr={i === row}>{r}</th>
            {#each ABC as _, j}
              <td class:hr={i === row && j <= col} class:hc={j === col && i <= row} class:hit={i === row && j === col}>{ABC[(i + j) % 26]}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="muted small">Qator — kalit harfi, ustun — ochiq matn harfi, kesishmasi — shifr harfi. Natija: <span class="mono cipher">{vigenere(text, key)}</span></p>
</div>

<style>
  label { display: flex; gap: 0.3rem; align-items: center; flex-wrap: wrap; }
  .strip { display: grid; justify-content: start; gap: 2px; margin: 0.8rem 0; overflow-x: auto; padding-bottom: 4px; }
  .lab { font-weight: 700; color: var(--muted); padding-right: 0.4rem; }
  .c { width: 1.6rem; text-align: center; border-radius: 4px; background: var(--surface-2); font-weight: 600; }
  .c.on { outline: 2px solid var(--key); background: var(--surface); }
  .c.dim { opacity: 0.25; }
  .formula { font-size: 1.05rem; }
  .tr { font-size: 0.72rem; width: auto; }
  .tr th, .tr td { padding: 1px 3px; text-align: center; border-color: var(--surface-2); }
  .tr .hr { background: color-mix(in srgb, var(--key) 22%, transparent); }
  .tr .hc { background: color-mix(in srgb, var(--plain) 22%, transparent); }
  .tr .hit { background: var(--cipher); color: #fff; font-weight: 800; }
  .small { font-size: 0.85rem; }
</style>
