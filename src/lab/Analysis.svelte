<script>
  import { ABC, ENG, freq, ioc, chi2, caesar, lettersOnly, gcd } from '../lib/classic.js';
  import { UZ_SAMPLE } from './missions.js';

  /** tool: freq|brute|ioc|kasiski|columns; text — shu bosqichga kelgan matn */
  let { tool, text, params = $bindable({}), onaction } = $props();

  const UZ = freq(UZ_SAMPLE).f;
  let f = $derived(tool === 'freq' ? freq(text) : null);
  let ref = $derived(params.ref === 'uz' ? UZ : ENG);
  let rankText = $derived(f ? [...ABC].filter((c) => f.f[c] > 0).sort((a, b) => f.f[b] - f.f[a]).join(' ') : '');
  let rankRef = $derived([...ABC].sort((a, b) => ref[b] - ref[a]).join(' '));
  let maxF = $derived(f ? Math.max(...ABC.split('').map((c) => Math.max(f.f[c], ref[c])), 1) : 1);
  let ic1 = $derived(tool === 'freq' ? ioc(text) : 0);

  let brute = $derived(tool === 'brute' ? Array.from({ length: 26 }, (_, k) => ({ k, t: caesar(text.slice(0, 70), -k), x: chi2(caesar(text, -k)) })) : []);
  let bestK = $derived(brute.length ? brute.reduce((a, b) => (b.x < a.x ? b : a)).k : -1);

  const cols = (h, L, j) => { let s = ''; for (let n = j; n < h.length; n += L) s += h[n]; return s; };
  let ics = $derived.by(() => {
    if (tool !== 'ioc') return [];
    const h = lettersOnly(text);
    return Array.from({ length: 12 }, (_, i) => { const L = i + 1; let s = 0; for (let j = 0; j < L; j++) s += ioc(cols(h, L, j)); return { L, v: s / L }; });
  });

  let kas = $derived.by(() => {
    if (tool !== 'kasiski') return null;
    const h = lettersOnly(text);
    const pos = {};
    for (let i = 0; i + 3 <= h.length; i++) (pos[h.slice(i, i + 3)] ||= []).push(i);
    const reps = Object.entries(pos).filter(([, p]) => p.length > 1).map(([g, p]) => ({ g, p, d: p.slice(1).map((x, i) => x - p[i]) })).sort((a, b) => b.p.length - a.p.length).slice(0, 10);
    const fac = Array(13).fill(0);
    for (const r of reps) for (const d of r.d) for (let k = 2; k <= 12; k++) if (d % k === 0) fac[k]++;
    const all = reps.flatMap((r) => r.d);
    return { reps, fac, g: all.length ? all.reduce(gcd) : 0 };
  });
  let maxFac = $derived(kas ? Math.max(1, ...kas.fac) : 1);

  let colsA = $derived.by(() => {
    if (tool !== 'columns') return [];
    const h = lettersOnly(text);
    const L = Math.max(1, params.L || 1);
    return Array.from({ length: L }, (_, j) => {
      const c = cols(h, L, j);
      const sc = Array.from({ length: 26 }, (_, s) => ({ s, x: chi2(caesar(c, -s)) })).sort((a, b) => a.x - b.x);
      return { j, n: c.length, top: sc.slice(0, 3) };
    });
  });
  let suggested = $derived(colsA.map((c) => ABC[c.top[0].s]).join(''));
</script>

{#if tool === 'freq'}
  <div class="row">
    <span class="small">Me'yor:</span>
    <button class="small" class:primary={params.ref !== 'uz'} onclick={() => (params.ref = 'en')}>ingliz tili</button>
    <button class="small" class:primary={params.ref === 'uz'} onclick={() => (params.ref = 'uz')}>o'zbek tili (namuna)</button>
    <span class="small muted">{f.n} ta harf · IC = {ic1.toFixed(3)} {ic1 > 0.058 ? '(tabiiy tilga o\'xshaydi → monoalfabetik yoki o\'rin almashtirish)' : ic1 > 0 ? '(tekis → polialfabetik bo\'lishi mumkin)' : ''}</span>
  </div>
  <svg viewBox="0 0 520 150" class="chart" role="img" aria-label="Harflar chastotasi">
    {#each ABC as c, i}
      {@const x = 8 + i * 19.6}
      <rect x={x} y={130 - (ref[c] / maxF) * 115} width="8" height={(ref[c] / maxF) * 115} fill="var(--muted)" opacity=".45" />
      <rect x={x + 8} y={130 - (f.f[c] / maxF) * 115} width="8" height={(f.f[c] / maxF) * 115} fill="var(--cipher)" />
      <text x={x + 8} y="144" text-anchor="middle" font-size="10" fill="var(--text)">{c}</text>
    {/each}
  </svg>
  <div class="small mono"><span class="cipher">■ matn:</span> {rankText}</div>
  <div class="small mono"><span class="muted">■ me'yor:</span> {rankRef}</div>
{:else if tool === 'brute'}
  <div class="list mono">
    {#each brute as r}
      <button class="line" class:best={r.k === bestK} onclick={() => onaction?.({ type: 'caesar', k: r.k })} title="Bu siljishni zanjirga qo'llash">
        <b>k={r.k}</b> <span>{r.t}</span>
      </button>
    {/each}
  </div>
  <p class="small muted">Qatorni bosing — Sezar g'ildiragi shu siljish bilan zanjirga qo'shiladi.</p>
{:else if tool === 'ioc'}
  <svg viewBox="0 0 480 170" class="chart" role="img" aria-label="Moslik indeksi">
    {#each ics as x, i}
      {@const h = Math.min(1, x.v / 0.08) * 130}
      <g class="clickable" role="button" tabindex="0" onclick={() => onaction?.({ type: 'columns', L: x.L })} onkeydown={(e) => e.key === 'Enter' && onaction?.({ type: 'columns', L: x.L })}>
        <rect x={20 + i * 38} y={145 - h} width="28" height={h} rx="3" fill={x.v > 0.06 ? 'var(--ok)' : 'var(--primary)'} opacity={x.v > 0.06 ? 1 : 0.5} />
        <text x={34 + i * 38} y="160" text-anchor="middle" font-size="11" fill="var(--text)">L={x.L}</text>
        <text x={34 + i * 38} y={140 - h} text-anchor="middle" font-size="9" fill="var(--text)">{x.v.toFixed(3)}</text>
      </g>
    {/each}
    <line x1="15" x2="475" y1={145 - (0.066 / 0.08) * 130} y2={145 - (0.066 / 0.08) * 130} stroke="var(--ok)" stroke-dasharray="3 3" />
    <line x1="15" x2="475" y1={145 - (0.038 / 0.08) * 130} y2={145 - (0.038 / 0.08) * 130} stroke="var(--muted)" stroke-dasharray="3 3" />
  </svg>
  <p class="small muted">Yashil chiziq — tabiiy til (≈0.066), kulrang — tasodifiy matn (≈0.038). Ustunni bosing — shu L bilan «Ustunlar tahlili» qo'shiladi.</p>
{:else if tool === 'kasiski'}
  {#if kas.reps.length}
    <div class="table-wrap"><table class="small">
      <thead><tr><th>Birikma</th><th>Pozitsiyalar</th><th>Masofalar</th></tr></thead>
      <tbody>{#each kas.reps as r}<tr><td class="mono"><b>{r.g}</b></td><td class="mono">{r.p.join(', ')}</td><td class="mono">{r.d.join(', ')}</td></tr>{/each}</tbody>
    </table></div>
    <p class="small">Masofalarning qaysi bo'luvchisi ko'p uchraydi (2…12):</p>
    <div class="fac">
      {#each kas.fac as v, k}{#if k >= 2}<div class="fc"><div class="fb" style="height:{(v / maxFac) * 60}px"></div><span>{k}</span></div>{/if}{/each}
    </div>
  {:else}<p class="small muted">Takrorlanuvchi 3 harfli birikmalar topilmadi.</p>{/if}
{:else if tool === 'columns'}
  <div class="row">
    <label class="small">Kalit uzunligi L: <input type="number" min="1" max="20" bind:value={params.L} style="width:4.5em" /></label>
    <span class="small">Taklif: <b class="mono key big">{suggested}</b></span>
    <button class="small primary" onclick={() => onaction?.({ type: 'vigenere', key: suggested })}>🗝️ Vigenere diskiga yuborish</button>
  </div>
  <div class="cgrid">
    {#each colsA as c}
      <div class="cc">
        <div class="small muted">{c.j + 1}-ustun ({c.n})</div>
        {#each c.top as t, i}<div class="mono" class:top={i === 0}>{ABC[t.s]} <small>χ²={t.x.toFixed(0)}</small></div>{/each}
      </div>
    {/each}
  </div>
  <p class="small muted">Har ustun — alohida Sezar shifri. χ² eng kichik siljish kalit harfi bo'lishi ehtimoli yuqori.</p>
{/if}

<style>
  .small { font-size: 0.84rem; }
  .big { font-size: 1.05rem; letter-spacing: 0.08em; }
  .chart { width: 100%; max-width: 560px; display: block; margin: 0.4rem 0; }
  .list { display: grid; gap: 1px; max-height: 18em; overflow-y: auto; font-size: 0.8rem; }
  .line { text-align: left; border: 0; border-radius: 4px; padding: 1px 6px; background: transparent; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .line:hover { background: var(--surface-2); }
  .line.best { background: var(--ok-bg); }
  .line b { display: inline-block; width: 3.2em; }
  .clickable { cursor: pointer; }
  .fac { display: flex; gap: 6px; align-items: flex-end; height: 80px; }
  .fc { display: flex; flex-direction: column; align-items: center; font-size: 0.75rem; }
  .fb { width: 18px; background: var(--primary); border-radius: 3px 3px 0 0; }
  .cgrid { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.5rem 0; }
  .cc { border: 1px solid var(--border); border-radius: 6px; padding: 0.3rem 0.5rem; min-width: 5.5em; }
  .cc .top { color: var(--ok); font-weight: 700; }
</style>
