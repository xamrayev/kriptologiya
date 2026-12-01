<script>
  import Editor from './Editor.svelte';
  import { py, runPython, stop, DOWNLOAD_MB } from '../lib/python.js';
  import { drafts, markSolved, progress } from '../lib/store.js';

  let { id = '', code = '', tests = '', rows = 10, onsolved = null } = $props();

  // svelte-ignore state_referenced_locally
  let src = $state(($drafts[id] ?? code));
  let out = $state([]); // {k: 'out'|'err'|'info', t}
  let results = $state(null);
  let running = $state(false);
  let lastOk = $state(null);
  let saveTimer;

  $effect(() => {
    const v = src;
    if (!id) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => drafts.update((d) => ({ ...d, [id]: v })), 400);
  });

  async function exec(withTests) {
    if (running) return;
    running = true;
    out = [];
    results = null;
    lastOk = null;
    const t0 = performance.now();
    const r = await runPython(src, withTests ? tests : '', (k, t) => {
      out = [...out, { k: k === 'stdout' ? 'so' : k === 'stderr' ? 'err' : 'info', t }];
    }).catch((e) => ({ ok: false, error: String(e.message || e), results: [] }));
    running = false;
    const ms = Math.round(performance.now() - t0);
    if (r.error && !out.some((o) => o.k === 'err')) out = [...out, { k: 'err', t: r.error }];
    out = [...out, { k: 'info', t: `— ${ms} ms` }];
    if (withTests) {
      results = r.results || [];
      lastOk = !!r.ok;
      if (r.ok && id) {
        markSolved(id, src);
        onsolved?.();
      }
    }
  }
  function reset() {
    if (confirm("Kodni boshlang'ich holatga qaytarasizmi? Yozganlaringiz o'chadi.")) src = code;
  }
  let solved = $derived(id && $progress[id]?.ok);
  let needsDownload = $derived(!$py.cached && $py.status !== 'ready');
</script>

<div class="runner">
  <Editor bind:value={src} {rows} onrun={() => exec(!!tests)} />
  <div class="bar">
    <button class="primary" onclick={() => exec(false)} disabled={running} title="Ctrl+Enter">
      ▶ Ishga tushirish
    </button>
    {#if tests}
      <button onclick={() => exec(true)} disabled={running}>✔ Tekshirish</button>
    {/if}
    {#if running}
      <button onclick={stop} class="danger">■ To'xtatish</button>
    {/if}
    {#if code}<button class="ghost" onclick={reset} disabled={running}>↺ Asl holat</button>{/if}
    <span class="sp"></span>
    {#if running}
      <span class="muted small">
        {#if $py.status === 'downloading'}Python yuklanmoqda… {Math.round($py.progress * 100)}%
        {:else if $py.status === 'starting'}Python ishga tushmoqda…
        {:else}Bajarilmoqda…{/if}
      </span>
    {:else if needsDownload}
      <span class="muted small">Birinchi ishga tushirishda ~{DOWNLOAD_MB} MB yuklanadi (keyin keshdan)</span>
    {:else if solved}
      <span class="okbadge">✓ Bajarilgan</span>
    {/if}
  </div>
  {#if out.length || results}
    <div class="out" aria-live="polite">
      {#each out as o}<div class={o.k}>{o.t}</div>{/each}
      {#if results}
        <div class="res">
          {#each results as [desc, ok, msg]}
            <div class={ok ? 'pass' : 'fail'}>
              <span>{ok ? '✓' : '✗'}</span>
              <span><code>{desc}</code>{#if msg}<br /><small>{msg}</small>{/if}</span>
            </div>
          {/each}
          {#if lastOk}
            <div class="verdict good">Barcha tekshiruvlardan o'tdi! Topshiriq bajarildi.</div>
          {:else if results.length}
            <div class="verdict bad">
              {results.filter((r) => r[1]).length}/{results.length} tekshiruvdan o'tdi. Xatolarni tuzatib, qayta tekshiring.
            </div>
          {/if}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .runner { margin: 0.8rem 0; border: 1px solid var(--border); border-radius: 9px; overflow: hidden; }
  .bar { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; padding: 0.5rem; background: var(--surface-2); }
  .sp { flex: 1; }
  .small { font-size: 0.85rem; }
  .ghost { background: transparent; }
  .danger { color: var(--bad); border-color: var(--bad); }
  .okbadge { color: var(--ok); font-weight: 600; font-size: 0.9rem; }
  .out { font-family: var(--mono); font-size: 0.86rem; padding: 0.6rem 0.8rem; background: var(--surface); max-height: 26em; overflow: auto; white-space: pre-wrap; word-break: break-word; border-top: 1px solid var(--border); }
  .out .err { color: var(--bad); }
  .out .info { color: var(--muted); font-size: 0.8rem; }
  .res { margin-top: 0.5rem; font-family: system-ui, sans-serif; white-space: normal; }
  .res > div { display: flex; gap: 0.5rem; padding: 0.2rem 0; }
  .pass span:first-child { color: var(--ok); font-weight: 700; }
  .fail span:first-child { color: var(--bad); font-weight: 700; }
  .res code { white-space: pre-wrap; }
  .verdict { margin-top: 0.5rem; padding: 0.5rem 0.7rem; border-radius: 6px; font-weight: 600; }
  .good { background: var(--ok-bg); color: var(--ok); }
  .bad { background: var(--bad-bg); color: var(--bad); }
</style>
