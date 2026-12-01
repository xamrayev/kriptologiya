<script>
  import { onMount } from 'svelte';
  import { lessons, lectures } from './lessons/index.js';
  import PythonPanel from './components/PythonPanel.svelte';
  import Report from './components/Report.svelte';
  import { teacher, fontScale, progress } from './lib/store.js';

  let route = $state(location.hash || '#/');
  let Comp = $state(null);
  let loading = $state(false);
  let loadError = $state(false);
  let menuOpen = $state(false);
  let theme = $state(localStorage.getItem('kl.theme') || 'auto');

  onMount(() => {
    const h = () => (route = location.hash || '#/');
    addEventListener('hashchange', h);
    return () => removeEventListener('hashchange', h);
  });

  let lessonN = $derived(+(route.match(/^#\/amaliy\/(\d+)/)?.[1] || 0));
  let lesson = $derived(lessons.find((l) => l.n === lessonN));
  let isLab = $derived(route.startsWith('#/ustaxona'));
  let Lab = $state(null);
  $effect(() => {
    if (isLab && !Lab) import('./lab/Workbench.svelte').then((m) => (Lab = m.default));
    if (isLab) menuOpen = false;
  });
  let labDone = $derived(Object.keys($progress).filter((k) => k.startsWith('lab-m')).length);

  $effect(() => {
    const l = lesson;
    Comp = null;
    loadError = false;
    menuOpen = false;
    if (l?.ready) {
      loading = true;
      l.load().catch(() => {
        loading = false;
        loadError = true;
        return null;
      }).then((m) => {
        if (!m) return;
        if (lesson === l) Comp = m.default;
        loading = false;
        const anchor = route.split('#')[2];
        if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
        else scrollTo(0, 0);
      });
    }
  });
  $effect(() => {
    document.documentElement.style.setProperty('--scale', String($fontScale));
  });
  $effect(() => {
    if (theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('kl.theme', theme); } catch (_) {}
  });
  function solvedIn(n) {
    return Object.keys($progress).filter((k) => k.startsWith(`a${n}-`) && $progress[k].ok).length;
  }
  const cycleTheme = () => (theme = theme === 'auto' ? 'dark' : theme === 'dark' ? 'light' : 'auto');
</script>

<header class="top no-print">
  <button class="menu" onclick={() => (menuOpen = !menuOpen)} aria-label="Menyu">☰</button>
  <a href="#/" class="brand">🔐 <span>Kriptografiya usullari</span> <small>virtual laboratoriya</small></a>
  <span class="sp"></span>
  <div class="tools">
    <button class="small" onclick={() => ($fontScale = Math.max(0.85, +($fontScale - 0.1).toFixed(2)))} title="Shriftni kichraytirish">A−</button>
    <button class="small" onclick={() => ($fontScale = Math.min(1.6, +($fontScale + 0.1).toFixed(2)))} title="Shriftni kattalashtirish (proyektor)">A+</button>
    <button class="small" onclick={cycleTheme} title="Mavzu: {theme}">{theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '🌓'}</button>
    <label class="tswitch" title="O'qituvchi rejimi: dars rejasi taymeri, izohlar va namunaviy yechimlar">
      <input type="checkbox" bind:checked={$teacher} /> 🎓 <span>O'qituvchi</span>
    </label>
  </div>
</header>

<div class="layout">
  <nav class:open={menuOpen} class="no-print">
    <div class="navsec">Amaliy mashg'ulotlar</div>
    {#each lessons as l}
      {#if l.ready}
        <a href="#/amaliy/{l.n}" class:active={lessonN === l.n}>
          <span class="n">{l.n}</span><span class="tt">{l.short}</span>
          {#if solvedIn(l.n)}<span class="cnt">{solvedIn(l.n)}/5</span>{/if}
        </a>
      {:else}
        <span class="dis"><span class="n">{l.n}</span><span class="tt">{l.short}</span><small>tez orada</small></span>
      {/if}
    {/each}
    <div class="navsec" style="margin-top:0.8rem">Vizual laboratoriya</div>
    <a href="#/ustaxona" class:active={isLab}><span class="n">🗝️</span><span class="tt">Deshifrlash ustaxonasi</span>{#if labDone}<span class="cnt">{labDone}/7</span>{/if}</a>
    <div class="navsec" style="margin-top:0.8rem">Natijalar</div>
    <a href="#/hisobot" class:active={route === '#/hisobot'}><span class="n">📄</span><span class="tt">Natijalar hisoboti</span></a>
    <div class="card py"><PythonPanel /></div>
  </nav>

  <main>
    {#if route === '#/hisobot'}
      <Report />
    {:else if isLab}
      {#if Lab}<Lab />{:else}<p class="muted">Ustaxona yuklanmoqda…</p>{/if}
    {:else if lesson}
      {#if !lesson.ready}
        <h1>{lesson.n}-amaliy mashg'ulot</h1>
        <p>{lesson.title}</p>
        <p class="muted">Bu mashg'ulot tayyorlanmoqda.</p>
      {:else if Comp}
        <Comp />
      {:else if loading}
        <p class="muted">Dars yuklanmoqda…</p>
      {:else if loadError}
        <p>Darsni yuklab bo'lmadi (internet uzilgan yoki ilova yangilangan). <button onclick={() => location.reload()}>Qayta yuklash</button></p>
      {/if}
    {:else}
      <h1>Kriptografiya usullari — virtual laboratoriya</h1>
      <p class="lead">
        5-semestr amaliy mashg'ulotlari: vizual tushuntirishlar, interaktiv namoyishlar va to'g'ridan-to'g'ri brauzerda bajariladigan
        <b>Python</b> topshiriqlari. Server talab qilinmaydi — hamma narsa sizning brauzeringizda ishlaydi.
      </p>
      <div class="grid">
        {#each lessons as l}
          <a class="lcard card" class:off={!l.ready} href={l.ready ? `#/amaliy/${l.n}` : undefined}>
            <div class="ln">{l.n}-amaliy</div>
            <div class="lt">{l.title}</div>
            <div class="muted small">{l.ready ? `5 ta topshiriq · ${solvedIn(l.n)} bajarilgan` : 'tez orada'}</div>
          </a>
        {/each}
      </div>
      <a class="labbanner card" href="#/ustaxona">
        <span class="lbi">📜🔍🗝️</span>
        <span><b>Deshifrlash ustaxonasi</b> — qadimiy yozuvlar va tarixiy shifrlangan xatlarni asboblar zanjiri (Sezar g'ildiragi, skitala, Atbash oynasi, almashtirish jadvali, Vigenere diski, chastota lupasi…) bilan bosqichma-bosqich o'qing. 7 ta xat · {labDone} o'qilgan</span>
      </a>

      <h2>Qanday ishlaydi?</h2>
      <div class="grid">
        <div class="card"><b>1. Dars o'qituvchi bilan</b><p class="small">O'qituvchi yuqoridagi 🎓 tugma bilan <i>o'qituvchi rejimini</i> yoqadi: dars rejasi taymeri, sinfga savollar, namunaviy yechimlar ko'rinadi. Proyektor uchun <b>A+</b> bilan shriftni kattalashtiring.</p></div>
        <div class="card"><b>2. Python brauzerda</b><p class="small">Kod Pyodide (CPython → WebAssembly) orqali bajariladi. Muhit bir marta (~5 MB) yuklanib, keshda saqlanadi; keyingi safar internetsiz ham ishlaydi.</p></div>
        <div class="card"><b>3. Avtomatik tekshiruv</b><p class="small">Har bir topshiriqda <b>✔ Tekshirish</b> tugmasi bor. Natijalar shu qurilmada saqlanadi va <a href="#/hisobot">hisobot</a> sifatida o'qituvchiga topshiriladi.</p></div>
        <div class="card"><b>4. Sekin internetga moslashgan</b><p class="small">Tashqi shrift va rasm yo'q, darslar alohida yuklanadi, Python faqat kerak bo'lganda yuklanadi, uzilsa qayta urinadi.</p></div>
      </div>

      <h2>Ma'ruza mavzulari</h2>
      <ol class="lect">{#each lectures as l}<li>{l}</li>{/each}</ol>
    {/if}
  </main>
</div>

<style>
  .top { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 1rem; background: var(--surface); border-bottom: 1px solid var(--border); }
  .brand { text-decoration: none; color: var(--text); font-weight: 700; white-space: nowrap; }
  .brand small { font-weight: 400; color: var(--muted); }
  .sp { flex: 1; }
  .tools { display: flex; gap: 0.4rem; align-items: center; }
  .tswitch { display: flex; gap: 0.3rem; align-items: center; padding: 0.2rem 0.6rem; border: 1px solid var(--teacher); color: var(--teacher); border-radius: 8px; cursor: pointer; font-size: 0.9rem; }
  .menu { display: none; }
  .layout { display: grid; grid-template-columns: 290px minmax(0, 1fr); max-width: 1400px; margin: 0 auto; }
  nav { position: sticky; top: 52px; height: calc(100vh - 52px); overflow-y: auto; padding: 1rem 0.8rem; border-right: 1px solid var(--border); }
  .navsec { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); margin: 0 0 0.4rem 0.4rem; }
  nav a, nav .dis { display: flex; gap: 0.5rem; align-items: center; padding: 0.45rem 0.5rem; border-radius: 8px; text-decoration: none; color: var(--text); font-size: 0.93rem; }
  nav a:hover { background: var(--surface-2); }
  nav a.active { background: var(--primary); color: var(--primary-ink); }
  nav .dis { color: var(--muted); }
  nav .dis small { margin-left: auto; font-size: 0.72rem; }
  .n { flex: none; width: 1.6rem; height: 1.6rem; display: grid; place-items: center; border-radius: 50%; background: var(--surface-2); font-size: 0.8rem; font-weight: 700; color: var(--text); }
  .tt { flex: 1; }
  .cnt { font-size: 0.75rem; font-weight: 600; }
  .py { margin-top: 1rem; padding: 0.8rem; }
  main { padding: 1rem 2rem 4rem; min-width: 0; }
  .lead { font-size: 1.08rem; max-width: 62ch; }
  .lcard { text-decoration: none; color: var(--text); display: block; transition: border-color 0.15s; }
  .lcard:hover { border-color: var(--primary); }
  .lcard.off { opacity: 0.55; }
  .labbanner { display: flex; gap: 1rem; align-items: center; text-decoration: none; color: var(--text); background: linear-gradient(120deg, #f1dfb6, #e5c98f); color: #3b2a17; border-color: #c9a96b; }
  .labbanner:hover { border-color: #7a5a2e; }
  .lbi { font-size: 1.8rem; white-space: nowrap; }
  .ln { font-size: 0.8rem; color: var(--primary); font-weight: 700; text-transform: uppercase; }
  .lt { font-weight: 600; margin: 0.3rem 0; }
  .small { font-size: 0.88rem; }
  @media (max-width: 900px) {
    .menu { display: inline-block; }
    .layout { grid-template-columns: 1fr; }
    nav { display: none; position: fixed; top: 52px; left: 0; right: 0; bottom: 0; z-index: 15; background: var(--bg); height: auto; }
    nav.open { display: block; }
    main { padding: 1rem 16px 3rem; }
    .brand small, .tswitch span { display: none; }
  }
  @media (max-width: 480px) { .brand span { display: none; } }
</style>
