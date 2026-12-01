<script>
  import { onMount } from 'svelte';
  import { py, ensureReady, checkCache, installPackage, clearPythonCache, DOWNLOAD_MB, PYODIDE_VERSION } from '../lib/python.js';
  let pkg = $state('');
  let log = $state([]);
  let busy = $state(false);
  let online = $state(navigator.onLine);
  let conn = $state('');

  onMount(() => {
    checkCache();
    const c = navigator.connection;
    const upd = () => {
      online = navigator.onLine;
      if (c) conn = c.saveData ? 'trafik tejash yoqilgan' : c.effectiveType ? `tarmoq: ${c.effectiveType}` : '';
    };
    upd();
    addEventListener('online', upd);
    addEventListener('offline', upd);
    c?.addEventListener?.('change', upd);
    return () => { removeEventListener('online', upd); removeEventListener('offline', upd); };
  });

  async function install(name = pkg) {
    name = name.trim();
    if (!name || busy) return;
    busy = true;
    log = [`⏳ ${name} o'rnatilmoqda…`];
    const r = await installPackage(name, (k, t) => (log = [...log, t])).catch((e) => ({ ok: false, error: e.message }));
    let err = String(r.error || '');
    if (/pure Python 3 wheel/.test(err)) err = `«${name}» paketining brauzerda ishlaydigan (sof Python yoki Pyodide uchun yig'ilgan) versiyasi topilmadi. Boshqa paketni tanlang.`;
    else if (/No matching distribution|Can't find a/.test(err)) err = `«${name}» nomli paket PyPI'da topilmadi.`;
    else if (/fetch|NetworkError|Failed to/.test(err)) err = "Internet aloqasi yo'q yoki uzildi — keyinroq urinib ko'ring.";
    else err = err.split('\n').filter(Boolean).slice(-1)[0] || err;
    log = [...log, r.ok ? `✓ ${name} o'rnatildi. Endi kodda: import ...` : `✗ ${err}`];
    busy = false;
  }
  const est = (mbps) => Math.max(1, Math.round((DOWNLOAD_MB * 8) / mbps));
</script>

<div class="pp">
  <div class="row">
    <span class="dot {$py.status}"></span>
    <b>Python (WebAssembly)</b>
    <span class="muted small">
      {#if $py.status === 'ready'}tayyor · Python {$py.version}
      {:else if $py.status === 'downloading'}yuklanmoqda {Math.round($py.progress * 100)}% ({$py.loadedMB} MB)
      {:else if $py.status === 'starting'}ishga tushmoqda…
      {:else if $py.status === 'error'}xato
      {:else if $py.cached}keshda bor — internetsiz ishlaydi
      {:else}hali yuklanmagan{/if}
    </span>
  </div>
  {#if $py.status === 'downloading'}
    <div class="bar"><div style="width:{$py.progress * 100}%"></div></div>
  {/if}
  {#if $py.message && $py.status !== 'ready'}<p class="small muted">{$py.message}</p>{/if}

  {#if $py.status !== 'ready' && $py.status !== 'downloading' && $py.status !== 'starting'}
    {#if !$py.cached}
      <p class="small">
        Kodni brauzerda bajarish uchun Python muhiti <b>bir marta</b> yuklab olinadi (~{DOWNLOAD_MB} MB, Pyodide {PYODIDE_VERSION}) va keshda saqlanadi.
        Taxminiy vaqt: 1 Mbit/s — ~{est(1)} s, 4 Mbit/s — ~{est(4)} s. Uzilsa, qayta davom ettiradi.
      </p>
    {/if}
    <button class="primary small" onclick={() => ensureReady().catch(() => {})} disabled={!online && !$py.cached}>
      {$py.cached ? '▶ Python ni ishga tushirish' : '⬇ Python muhitini yuklab olish'}
    </button>
  {/if}
  {#if !online}<p class="small warn">Internet yo'q. {$py.cached ? 'Keshdagi Python bilan ishlash mumkin.' : 'Python hali keshda emas.'}</p>{/if}
  {#if conn}<p class="small muted">{conn}</p>{/if}
  {#if $py.source}<p class="small muted">Manba: {$py.source}</p>{/if}

  <details>
    <summary>📦 Kutubxona o'rnatish (micropip)</summary>
    <p class="small muted">
      Standart kutubxona (<code>hashlib</code>, <code>hmac</code>, <code>secrets</code>, <code>base64</code>, <code>string</code>, <code>collections</code>…) allaqachon bor.
      Qo'shimcha paketlar bir marta yuklanib, keshda saqlanadi.
    </p>
    <div class="row">
      <input type="text" bind:value={pkg} placeholder="masalan: cryptography" onkeydown={(e) => e.key === 'Enter' && install()} disabled={busy} />
      <button class="small" onclick={() => install()} disabled={busy || !pkg.trim()}>O'rnatish</button>
    </div>
    <div class="row sugg">
      {#each ['cryptography', 'pycryptodome', 'rsa', 'sympy'] as s}<button class="small" onclick={() => install(s)} disabled={busy}>{s}</button>{/each}
    </div>
    {#if $py.packages.length}<p class="small">O'rnatilgan: {$py.packages.join(', ')}</p>{/if}
    {#if log.length}<pre class="log">{log.join('\n')}</pre>{/if}
    <button class="small ghost" onclick={() => confirm("Keshdagi Python fayllari o'chirilsinmi? Keyin qayta yuklash kerak bo'ladi.") && clearPythonCache()}>🗑 Python keshini tozalash</button>
  </details>
</div>

<style>
  .pp { font-size: 0.95rem; }
  .small { font-size: 0.84rem; }
  .warn { color: var(--accent); }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--muted); }
  .dot.ready { background: var(--ok); }
  .dot.downloading, .dot.starting { background: var(--accent); animation: pulse 1s infinite; }
  .dot.error { background: var(--bad); }
  @keyframes pulse { 50% { opacity: 0.3; } }
  .bar { height: 8px; background: var(--surface-2); border-radius: 4px; overflow: hidden; margin: 0.4rem 0; }
  .bar div { height: 100%; background: var(--primary); transition: width 0.2s; }
  details { margin-top: 0.6rem; }
  summary { cursor: pointer; font-weight: 600; }
  input { flex: 1; min-width: 0; }
  .sugg { margin-top: 0.4rem; }
  .log { font-family: var(--mono); font-size: 0.78rem; background: var(--surface-2); padding: 0.5rem; border-radius: 6px; max-height: 10em; overflow: auto; white-space: pre-wrap; }
  .ghost { background: transparent; margin-top: 0.4rem; }
</style>
