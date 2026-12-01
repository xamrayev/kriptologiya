<script>
  import { missions, normLetters } from './missions.js';
  import { TOOLS, toPython } from './tools.js';
  import Parchment from './Parchment.svelte';
  import Analysis from './Analysis.svelte';
  import SubstitutionEditor from './SubstitutionEditor.svelte';
  import CodeRunner from '../components/CodeRunner.svelte';
  import { drafts, progress, teacher, markSolved } from '../lib/store.js';

  let cur = $state(missions[0]);
  let steps = $state([]);
  let hintN = $state(0);
  let showPy = $state(false);
  let justSolved = $state(false);
  let uid = 1;

  function load(m) {
    cur = m;
    hintN = 0;
    showPy = false;
    justSolved = false;
    const saved = $drafts[`lab:${m.id}`];
    steps = saved ? saved.map((s) => ({ ...s, uid: uid++ })) : [];
  }
  load(missions[0]);

  $effect(() => {
    const snap = steps.map(({ tool, params, open }) => ({ tool, params, open }));
    const id = cur.id;
    const t = setTimeout(() => drafts.update((d) => ({ ...d, [`lab:${id}`]: snap })), 300);
    return () => clearTimeout(t);
  });

  // har bir bosqichga kiruvchi matn
  let inputs = $derived.by(() => {
    const r = [];
    let t = cur.cipher;
    for (const s of steps) {
      r.push(t);
      const tool = TOOLS[s.tool];
      if (tool.kind === 'transform') {
        try { t = tool.apply(t, s.params); } catch (_) {}
      }
    }
    r.push(t);
    return r;
  });
  let result = $derived(inputs[inputs.length - 1]);
  let solved = $derived(normLetters(result).replace(/X{1,3}$/, '') === normLetters(cur.plain));
  let everSolved = $derived($progress[cur.id]?.ok);

  $effect(() => {
    if (solved && !$progress[cur.id]?.ok) {
      markSolved(cur.id, JSON.stringify(steps.map(({ tool, params }) => ({ tool, params }))));
      justSolved = true;
    }
  });

  function add(tool, params, at = steps.length) {
    const s = { uid: uid++, tool, params: structuredClone(params ?? TOOLS[tool].defaults), open: true };
    steps = [...steps.slice(0, at), s, ...steps.slice(at)];
  }
  function remove(i) { steps = steps.filter((_, j) => j !== i); }
  function move(i, d) {
    const j = i + d;
    if (j < 0 || j >= steps.length) return;
    const a = [...steps];
    [a[i], a[j]] = [a[j], a[i]];
    steps = a;
  }
  function action(i, a) {
    if (a.type === 'caesar') add('caesar', { k: a.k }, i + 1);
    else if (a.type === 'columns') {
      const j = steps.findIndex((s, n) => n > i && s.tool === 'columns');
      if (j >= 0) steps[j].params.L = a.L; else add('columns', { L: a.L }, i + 1);
    } else if (a.type === 'vigenere') {
      const j = steps.findIndex((s, n) => n > i && s.tool === 'vigenere');
      if (j >= 0) steps[j].params.key = a.key; else add('vigenere', { key: a.key }, i + 1);
    }
  }
  function loadSolution() {
    steps = cur.solution.map((s) => ({ uid: uid++, tool: s.tool, params: structuredClone(s.params), open: true }));
  }
  function clearAll() { if (!steps.length || confirm('Zanjir tozalansinmi?')) steps = []; }

  const transforms = Object.entries(TOOLS).filter(([, t]) => t.kind === 'transform');
  const analyses = Object.entries(TOOLS).filter(([, t]) => t.kind === 'analysis');
  const LEVEL = ['', 'oson', 'oson', "o'rta", 'murakkab', 'ekspert'];
  let pyCode = $derived(showPy ? toPython(cur.cipher, steps) : '');
  let solvedCount = $derived(missions.filter((m) => $progress[m.id]?.ok).length);
</script>

<div class="kicker">Vizual laboratoriya · {solvedCount}/{missions.length} xat o'qildi</div>
<h1>Deshifrlash ustaxonasi</h1>
<p class="lead">Siz — arxiv kriptoanalitigisiz. Qadimiy yozuvlar va tarixiy shifrlangan xatlarni <b>asboblar zanjiri</b> bilan o'qing: har bir asbob oldingisining natijasini oladi. Lupalar matnni o'zgartirmaydi — faqat ko'rsatadi.</p>

<div class="missions">
  {#each missions as m}
    <button class="mcard" class:active={cur.id === m.id} class:done={$progress[m.id]?.ok} onclick={() => load(m)}>
      <span class="mi">{m.icon}</span>
      <span class="mt"><b>{m.n}. {m.title}</b><small>{m.era} · {'★'.repeat(m.level)}</small></span>
      {#if $progress[m.id]?.ok}<span class="ck">✓</span>{/if}
    </button>
  {/each}
</div>

<div class="bench">
  <aside class="toolbox card">
    <div class="tbh">🧰 Asboblar qutisi</div>
    <div class="grp">O'zgartiruvchi asboblar</div>
    {#each transforms as [id, t]}
      <button class="tool" onclick={() => add(id)} title={t.info}><span>{t.icon}</span>{t.name}</button>
    {/each}
    <div class="grp">Lupalar (tahlil)</div>
    {#each analyses as [id, t]}
      <button class="tool lupa" onclick={() => add(id)} title={t.info}><span>{t.icon}</span>{t.name}</button>
    {/each}
    <p class="small muted">Asbobni bosing — u zanjir oxiriga qo'shiladi. ↑↓ bilan tartibni o'zgartiring.</p>
  </aside>

  <section class="work">
    <div class="story card">
      <div class="small muted">{cur.icon} {cur.place} · {cur.era} · daraja: {LEVEL[cur.level]} · til: {cur.lang === 'uz' ? "o'zbekcha" : 'inglizcha'}</div>
      <p>{cur.story}</p>
      <div class="row">
        <button class="small" onclick={() => (hintN = Math.min(cur.hints.length, hintN + 1))} disabled={hintN >= cur.hints.length}>💡 Maslahat ({hintN}/{cur.hints.length})</button>
        {#if $teacher}
          <button class="small teach" onclick={loadSolution}>🎓 Yechim zanjirini yuklash</button>
        {/if}
      </div>
      {#if hintN}<ol class="hints">{#each cur.hints.slice(0, hintN) as h}<li>{h}</li>{/each}</ol>{/if}
      {#if $teacher}<p class="small teachtxt">🎓 Ochiq matn: {cur.plain}</p>{/if}
    </div>

    <Parchment text={cur.cipher} material={cur.material} title="Topilgan yozuv (asl nusxa)" />

    {#each steps as s, i (s.uid)}
      {@const t = TOOLS[s.tool]}
      <div class="arrow" aria-hidden="true">▼</div>
      <div class="step card" class:lupa={t.kind === 'analysis'}>
        <div class="sh">
          <span class="si">{t.icon}</span>
          <b>{i + 1}. {t.name}</b>
          {#if t.kind === 'analysis'}<span class="tag">lupa</span>{/if}
          <span class="sp"></span>
          <button class="small" onclick={() => (s.open = !s.open)} title="Yig'ish/yoyish">{s.open ? '▾' : '▸'}</button>
          <button class="small" onclick={() => move(i, -1)} disabled={i === 0} title="Yuqoriga">↑</button>
          <button class="small" onclick={() => move(i, 1)} disabled={i === steps.length - 1} title="Pastga">↓</button>
          <button class="small" onclick={() => remove(i)} title="Olib tashlash">✕</button>
        </div>
        {#if s.open}
          <p class="small muted info">{t.info}</p>
          {#if s.tool === 'caesar'}
            <div class="row">
              <span class="small">Siljish k = <b class="key">{s.params.k}</b></span>
              <input type="range" min="0" max="25" bind:value={s.params.k} class="grow" aria-label="Siljish" />
              <button class="small" onclick={() => (s.params.k = (s.params.k + 25) % 26)}>−</button>
              <button class="small" onclick={() => (s.params.k = (s.params.k + 1) % 26)}>+</button>
            </div>
          {:else if s.tool === 'scytale'}
            <div class="row">
              <span class="small">Tayoq: n = <b class="key">{s.params.n}</b> harf/aylana</span>
              <input type="range" min="2" max="12" bind:value={s.params.n} class="grow" aria-label="Tayoq yogonligi" />
            </div>
            <div class="rod mono" style="--n:{s.params.n}">
              {#each [...inputs[i].slice(0, s.params.n * 8)] as ch}<span>{ch}</span>{/each}
            </div>
            <p class="small muted">Lenta tayoqqa o'ralganda ustunlarda turgan harflar (birinchi 8 qator).</p>
          {:else if s.tool === 'vigenere'}
            <label class="small row">Kalit so'z: <input type="text" bind:value={s.params.key} placeholder="masalan, LEMON" class="mono" /></label>
          {:else if s.tool === 'substitution'}
            <SubstitutionEditor text={inputs[i]} bind:map={s.params.map} lang={cur.lang} />
          {:else if t.kind === 'analysis'}
            <Analysis tool={s.tool} text={inputs[i]} bind:params={s.params} onaction={(a) => action(i, a)} />
          {/if}
          {#if t.kind === 'transform'}
            <div class="preview mono">{inputs[i + 1].slice(0, 400)}{inputs[i + 1].length > 400 ? '…' : ''}</div>
          {/if}
        {/if}
      </div>
    {/each}

    {#if !steps.length}
      <div class="arrow">▼</div>
      <div class="empty card">Chapdagi asboblar qutisidan birinchi asbobni tanlang. Masalan, avval 🔍 Chastota lupasi bilan yozuvni tekshirib ko'ring.</div>
    {/if}

    <div class="arrow">▼</div>
    <Parchment text={solved ? cur.plain : result} material={solved ? 'parchment' : cur.material} title={solved ? "O'qilgan xat (so'zlar orasidagi bo'shliqlar tiklangan)" : 'Joriy natija'} {solved} />
    {#if solved}
      <div class="win" class:pop={justSolved}>🎉 Xat o'qildi! {cur.n < missions.length ? 'Keyingi yozuvga o\'ting.' : 'Siz barcha yozuvlarni o\'qidingiz — haqiqiy kriptoanalitik!'}
        {#if cur.n < missions.length}<button class="small primary" onclick={() => load(missions[cur.n])}>Keyingi xat →</button>{/if}
      </div>
    {:else if everSolved}
      <p class="small muted">Bu xat avval o'qilgan.</p>
    {/if}

    <div class="row actions">
      <button class="small" onclick={() => (showPy = !showPy)}>🐍 {showPy ? 'Python kodini yashirish' : 'Zanjirni Python kodiga aylantirish'}</button>
      <button class="small" onclick={clearAll}>Zanjirni tozalash</button>
    </div>
    {#if showPy}
      <p class="small muted">Siz yig'gan zanjir — bu algoritm. Uni Python dasturida ishga tushiring (o'zgartirib ham ko'rishingiz mumkin):</p>
      {#key pyCode}<CodeRunner code={pyCode} rows={14} />{/key}
    {/if}
  </section>
</div>

<style>
  .kicker { color: var(--primary); font-weight: 700; text-transform: uppercase; font-size: 0.82rem; letter-spacing: 0.05em; }
  .lead { max-width: 75ch; }
  .small { font-size: 0.85rem; }
  .missions { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 0.5rem; margin: 1rem 0; }
  .mcard { display: flex; gap: 0.5rem; align-items: center; text-align: left; padding: 0.5rem 0.6rem; position: relative; }
  .mcard.active { border-color: var(--primary); box-shadow: 0 0 0 2px var(--primary) inset; }
  .mcard.done { background: var(--ok-bg); }
  .mi { font-size: 1.5rem; }
  .mt { display: grid; line-height: 1.25; }
  .mt small { color: var(--muted); font-size: 0.74rem; }
  .ck { position: absolute; top: 4px; right: 8px; color: var(--ok); font-weight: 800; }
  .bench { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 1rem; align-items: start; }
  .toolbox { position: sticky; top: 64px; padding: 0.7rem; display: grid; gap: 0.3rem; }
  .tbh { font-weight: 700; }
  .grp { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); margin-top: 0.5rem; }
  .tool { text-align: left; display: flex; gap: 0.4rem; align-items: center; font-size: 0.88rem; padding: 0.35rem 0.5rem; }
  .tool span { width: 1.4em; text-align: center; }
  .tool.lupa { border-style: dashed; }
  .work { min-width: 0; }
  .story p { margin: 0.4rem 0; }
  .hints { background: var(--surface-2); border-radius: 8px; padding: 0.5rem 0.5rem 0.5rem 1.8rem; font-size: 0.9rem; }
  .teach { color: var(--teacher); border-color: var(--teacher); }
  .teachtxt { color: var(--teacher); }
  .arrow { text-align: center; color: var(--muted); line-height: 1; margin: 0.1rem 0; }
  .step { margin: 0.2rem 0; padding: 0.6rem 0.8rem; border-left: 4px solid var(--primary); }
  .step.lupa { border-left-color: var(--accent); border-left-style: dashed; }
  .sh { display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap; }
  .si { font-size: 1.2rem; }
  .sp { flex: 1; }
  .info { margin: 0.3rem 0; }
  .grow { flex: 1; min-width: 120px; }
  .preview { margin-top: 0.5rem; padding: 0.4rem 0.6rem; background: var(--surface-2); border-radius: 6px; font-size: 0.85rem; word-break: break-all; white-space: pre-wrap; }
  .rod { display: grid; grid-template-columns: repeat(var(--n), 1.5rem); gap: 2px; margin: 0.4rem 0; background: linear-gradient(90deg, #7c4f2b, #a87545, #7c4f2b); padding: 4px; border-radius: 10px; width: max-content; max-width: 100%; overflow-x: auto; }
  .rod span { text-align: center; color: #fbe9cf; font-weight: 700; font-size: 0.85rem; }
  .empty { color: var(--muted); }
  .win { background: var(--ok-bg); color: var(--ok); font-weight: 700; padding: 0.6rem 0.9rem; border-radius: 8px; display: flex; gap: 0.8rem; align-items: center; flex-wrap: wrap; }
  .pop { animation: pop 0.5s ease-out; }
  @keyframes pop { 0% { transform: scale(0.9); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
  .actions { margin-top: 1rem; }
  @media (max-width: 860px) {
    .bench { grid-template-columns: 1fr; }
    .toolbox { position: static; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
    .toolbox .tbh, .toolbox .grp, .toolbox p { grid-column: 1 / -1; }
  }
</style>
