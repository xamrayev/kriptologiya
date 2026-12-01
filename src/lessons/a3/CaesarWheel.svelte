<script>
  import { ABC, mod, caesar } from '../../lib/classic.js';
  let k = $state(3);
  let text = $state('Veni, vidi, vici');
  let step = $state(0);
  const R1 = 140, R2 = 104;
  const pos = (i, r) => {
    const a = (i / 26) * 2 * Math.PI - Math.PI / 2;
    return [160 + r * Math.cos(a), 160 + r * Math.sin(a)];
  };
  let letters = $derived([...text].map((c, i) => ({ c, i })).filter((x) => /[A-Za-z]/.test(x.c)));
  let cur = $derived(letters[Math.min(step, letters.length - 1)]);
  let curIdx = $derived(cur ? cur.c.toUpperCase().charCodeAt(0) - 65 : -1);
  let out = $derived(caesar(text, k));
</script>

<div class="card wrap">
  <svg viewBox="0 0 320 320" class="wheel" role="img" aria-label="Sezar g'ildiragi">
    <circle cx="160" cy="160" r="156" fill="var(--surface-2)" stroke="var(--border)" />
    <circle cx="160" cy="160" r="122" fill="var(--surface)" stroke="var(--border)" />
    <circle cx="160" cy="160" r="86" fill="var(--surface-2)" stroke="var(--border)" />
    {#each ABC as ch, i}
      {@const [x, y] = pos(i, R1)}
      <text {x} {y} text-anchor="middle" dominant-baseline="central" font-size="15" font-weight={i === curIdx ? 800 : 500} fill={i === curIdx ? 'var(--plain)' : 'var(--text)'}>{ch}</text>
    {/each}
    <!-- ichki halqa: shifr alifbosi (k ga burilgan) -->
    <g style="transform: rotate({(-k * 360) / 26}deg); transform-origin: 160px 160px; transition: transform .35s">
      {#each ABC as ch, i}
        {@const [x, y] = pos(i, R2)}
        <text {x} {y} text-anchor="middle" dominant-baseline="central" font-size="14"
          transform="rotate({(k * 360) / 26} {x} {y})"
          font-weight={mod(i - k, 26) === curIdx ? 800 : 400}
          fill={mod(i - k, 26) === curIdx ? 'var(--cipher)' : 'var(--muted)'}>{ch}</text>
      {/each}
    </g>
    {#if curIdx >= 0}
      {@const [x1, y1] = pos(curIdx, 154)}
      {@const [x2, y2] = pos(curIdx, 90)}
      <line {x1} {y1} {x2} {y2} stroke="var(--key)" stroke-width="3" opacity=".6" />
    {/if}
    <text x="160" y="150" text-anchor="middle" font-size="13" fill="var(--muted)">kalit</text>
    <text x="160" y="176" text-anchor="middle" font-size="30" font-weight="800" fill="var(--key)">k = {k}</text>
  </svg>

  <div class="ctl">
    <label>Kalit (siljish): <b class="key">{k}</b>
      <input type="range" min="0" max="25" bind:value={k} oninput={() => (step = 0)} />
    </label>
    <label>Ochiq matn: <input type="text" bind:value={text} oninput={() => (step = 0)} /></label>
    <div class="mono big"><span class="plain">{text}</span><br /><span class="cipher">{out}</span></div>
    {#if cur}
      <div class="calc">
        <div class="row">
          <button class="small" onclick={() => (step = Math.max(0, step - 1))} disabled={step === 0}>◀</button>
          <span>{step + 1}-harf / {letters.length}</span>
          <button class="small" onclick={() => (step = Math.min(letters.length - 1, step + 1))} disabled={step >= letters.length - 1}>▶</button>
        </div>
        <p class="mono">
          <span class="plain">{cur.c}</span> → indeks <b>{curIdx}</b> → ({curIdx} + <span class="key">{k}</span>) mod 26 = <b>{mod(curIdx + k, 26)}</b> → <span class="cipher">{out[cur.i]}</span>
        </p>
      </div>
    {/if}
    <p class="muted small">Tashqi halqa — ochiq alifbo, ichki halqa — shifr alifbosi. Slayderni suring: ichki halqa <i>k</i> ta pozitsiyaga buriladi.</p>
  </div>
</div>

<style>
  .wrap { display: grid; grid-template-columns: minmax(220px, 320px) 1fr; gap: 1.2rem; align-items: center; }
  .wheel { width: 100%; max-width: 320px; }
  .ctl { display: grid; gap: 0.7rem; }
  .ctl label { display: grid; gap: 0.2rem; }
  input[type='range'] { width: 100%; }
  .big { font-size: 1.1rem; background: var(--surface-2); padding: 0.6rem; border-radius: 8px; word-break: break-all; }
  .calc { background: var(--surface-2); padding: 0.5rem 0.8rem; border-radius: 8px; }
  .calc p { margin: 0.3rem 0 0; }
  .small { font-size: 0.85rem; }
  @media (max-width: 700px) { .wrap { grid-template-columns: 1fr; justify-items: center; } .ctl { width: 100%; } }
</style>
