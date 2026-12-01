<script>
  import { ABC, freq } from '../lib/classic.js';
  let { text, map = $bindable({}), lang = 'en' } = $props();
  let f = $derived(freq(text).f);
  let present = $derived([...ABC].filter((c) => f[c] > 0));
  let used = $derived.by(() => {
    const u = {};
    for (const [k, v] of Object.entries(map)) if (v) (u[v] ||= []).push(k);
    return u;
  });
  const ORDER = { en: 'ETAOINSHRDLCUMWFGYPBVKJXQZ', uz: 'AIONLRESTKMUDYBQHGXVZPFJCW' };
  function guess() {
    const sorted = [...present].sort((a, b) => f[b] - f[a]);
    const m = {};
    sorted.forEach((c, i) => (m[c] = ORDER[lang][i] || ''));
    map = m;
  }
  function set(c, v) {
    v = (v || '').toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
    map = { ...map, [c]: v };
  }
</script>

<div class="row">
  <button class="small" onclick={guess}>📈 Chastota bo'yicha taxmin</button>
  <button class="small" onclick={() => (map = {})}>Tozalash</button>
  <span class="small muted">Yuqorida — shifr harfi va uning chastotasi, pastda — siz taxmin qilgan ochiq harf.</span>
</div>
<div class="sgrid">
  {#each [...present].sort((a, b) => f[b] - f[a]) as c}
    <label class="cell" class:conf={map[c] && used[map[c]]?.length > 1} class:set={!!map[c]}>
      <span class="ch cipher mono">{c}</span>
      <small>{f[c].toFixed(1)}%</small>
      <input type="text" value={map[c] || ''} oninput={(e) => set(c, e.target.value)} maxlength="2" aria-label="{c} harfi o'rniga" />
    </label>
  {/each}
</div>
{#if Object.values(used).some((x) => x.length > 1)}<p class="small warn">⚠ Qizil kataklar: bitta ochiq harf bir nechta shifr harfiga berilgan.</p>{/if}

<style>
  .small { font-size: 0.84rem; }
  .warn { color: var(--bad); }
  .sgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(3.2rem, 1fr)); gap: 0.3rem; margin: 0.5rem 0; }
  .cell { display: grid; justify-items: center; border: 1px solid var(--border); border-radius: 6px; padding: 0.2rem; background: var(--surface); }
  .cell.set { border-color: var(--plain); }
  .cell.conf { border-color: var(--bad); background: var(--bad-bg); }
  .ch { font-weight: 800; }
  small { font-size: 0.68rem; color: var(--muted); }
  input { width: 2.2rem; text-align: center; padding: 0.1rem; font-family: var(--mono); font-weight: 700; color: var(--plain); text-transform: uppercase; }
</style>
