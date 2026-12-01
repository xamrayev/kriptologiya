<script>
  import { gcd } from '../../lib/classic.js';
  let n = $state(26);
  let N = $derived(Math.max(2, Math.min(40, Math.floor(+n) || 2)));
  let a = $state(23);
  let b = $state(5);
  let op = $state('+');
  let res = $derived(op === '+' ? (((a + b) % N) + N) % N : op === '−' ? (((a - b) % N) + N) % N : (((a * b) % N) + N) % N);
  const P = (i, N, r = 120) => { const t = (i / N) * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(t), 150 + r * Math.sin(t)]; };
  let invs = $derived(Array.from({ length: N - 1 }, (_, i) => i + 1).map((x) => ({ x, inv: gcd(x, N) === 1 ? [...Array(N).keys()].find((y) => (x * y) % N === 1) : null })));
  let path = $derived.by(() => {
    if (op === '×') return '';
    const steps = Math.min(Math.abs(b), N);
    const dir = op === '+' ? 1 : -1;
    const start = ((a % N) + N) % N;
    let d = '';
    for (let s = 0; s <= steps; s++) { const [x, y] = P(start + dir * s, N, 100); d += (s ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    return d;
  });
</script>

<div class="card mc">
  <svg viewBox="0 0 300 300" class="clock" role="img" aria-label="Modulli arifmetika soati">
    <circle cx="150" cy="150" r="135" fill="var(--surface-2)" stroke="var(--border)" />
    {#each Array(N) as _, i}
      {@const [x, y] = P(i, N)}
      <circle cx={x} cy={y} r={N > 30 ? 6 : 10} fill={i === res ? 'var(--ok)' : i === (((a % N) + N) % N) ? 'var(--plain)' : 'var(--surface)'} stroke="var(--border)" />
      <text {x} {y} text-anchor="middle" dominant-baseline="central" font-size={N > 30 ? 6 : 9} fill={i === res || i === (((a % N) + N) % N) ? '#fff' : 'var(--text)'}>{i}</text>
    {/each}
    {#if path}<path d={path} fill="none" stroke="var(--key)" stroke-width="3" stroke-linecap="round" opacity=".8" />{/if}
    <text x="150" y="145" text-anchor="middle" font-size="16" fill="var(--muted)">mod {N}</text>
    <text x="150" y="172" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ok)">{res}</text>
  </svg>
  <div class="ctl">
    <label>Modul N: <input type="number" min="2" max="40" bind:value={n} /></label>
    <div class="row">
      <input type="number" bind:value={a} aria-label="a" />
      <select bind:value={op} aria-label="amal"><option>+</option><option>−</option><option>×</option></select>
      <input type="number" bind:value={b} aria-label="b" />
      <span class="mono">≡ <b class="okc">{res}</b> (mod {N})</span>
    </div>
    <p class="small muted">Ko'k — boshlang'ich son, sariq yo'l — siljish, yashil — natija. Sezar shifri aynan shunday «soat» bo'ylab yuradi.</p>
    <details>
      <summary>mod {N} bo'yicha teskari elementlar jadvali</summary>
      <div class="inv mono">
        {#each invs as v}<span class:none={v.inv == null} title={v.inv == null ? `ekub(${v.x}, ${N}) ≠ 1` : `${v.x}·${v.inv} ≡ 1`}>{v.x}⁻¹={v.inv ?? '—'}</span>{/each}
      </div>
      <p class="small muted">«—» — teskarisi yo'q (ekub ≠ 1). Affin shifrda faqat teskarisi bor <i>a</i> lar ishlatiladi: mod 26 da ular {invs.filter((v) => v.inv != null).length} ta.</p>
    </details>
  </div>
</div>

<style>
  .mc { display: grid; grid-template-columns: minmax(220px, 300px) 1fr; gap: 1rem; align-items: center; }
  .clock { width: 100%; max-width: 300px; }
  .ctl { display: grid; gap: 0.6rem; }
  input[type='number'] { width: 5em; }
  .okc { color: var(--ok); font-size: 1.2rem; }
  .small { font-size: 0.85rem; }
  .inv { display: flex; flex-wrap: wrap; gap: 0.3rem; font-size: 0.78rem; margin-top: 0.4rem; }
  .inv span { background: var(--ok-bg); padding: 0 0.35rem; border-radius: 4px; }
  .inv span.none { background: var(--bad-bg); color: var(--bad); }
  @media (max-width: 700px) { .mc { grid-template-columns: 1fr; justify-items: center; } }
</style>
