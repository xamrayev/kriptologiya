<script>
  import { quizAnswers, teacher } from '../lib/store.js';
  /** items: [{ q, options: [], a: index, why }] */
  let { id, items } = $props();
  let ans = $derived($quizAnswers[id] || {});
  // Variantlarni har bir savol uchun barqaror (seed) tartibda aralashtiramiz — to'g'ri javob doim birinchi bo'lmasin
  function order(n, seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const rnd = () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const orders = items.map((it, i) => order(it.options.length, id + ':' + i + ':' + it.q));
  function pick(i, j) {
    if (ans[i] != null) return;
    quizAnswers.update((q) => ({ ...q, [id]: { ...(q[id] || {}), [i]: j } }));
  }
  function reset() { quizAnswers.update((q) => ({ ...q, [id]: {} })); }
  let score = $derived(items.reduce((s, it, i) => s + (ans[i] === it.a ? 1 : 0), 0));
  let done = $derived(Object.keys(ans).length);
</script>

<div class="quiz">
  {#each items as it, i}
    <div class="q card">
      <div class="qt"><b>{i + 1}.</b> {@html it.q}</div>
      <div class="opts">
        {#each orders[i] as j}
          {@const o = it.options[j]}
          <button
            class:right={ans[i] != null && j === it.a}
            class:wrong={ans[i] === j && j !== it.a}
            class:hintA={$teacher && ans[i] == null && j === it.a}
            onclick={() => pick(i, j)}
            disabled={ans[i] != null && ans[i] !== j && j !== it.a}>{@html o}</button>
        {/each}
      </div>
      {#if ans[i] != null && it.why}<div class="why">{ans[i] === it.a ? "✓ To'g'ri." : '✗ Noto\'g\'ri.'} {@html it.why}</div>{/if}
    </div>
  {/each}
  <div class="row">
    <b>Natija: {score} / {items.length}</b>
    <span class="muted">({done} ta savolga javob berildi)</span>
    <button class="small" onclick={reset}>Qaytadan</button>
  </div>
</div>

<style>
  .q { padding: 0.8rem 1rem; }
  .opts { display: grid; gap: 0.4rem; margin-top: 0.5rem; }
  .opts button { text-align: left; }
  .opts button:disabled { opacity: 0.5; }
  .right { background: var(--ok-bg) !important; border-color: var(--ok) !important; opacity: 1 !important; }
  .wrong { background: var(--bad-bg) !important; border-color: var(--bad) !important; opacity: 1 !important; }
  .hintA { border-style: dashed; border-color: var(--teacher); }
  .why { margin-top: 0.5rem; font-size: 0.92rem; color: var(--muted); }
</style>
