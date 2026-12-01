<script>
  import { teacher } from '../lib/store.js';
  // kind: info | warn | teacher | key
  let { kind = 'info', title = '', children } = $props();
  const ICON = { info: 'ℹ️', warn: '⚠️', teacher: '🎓', key: '🔑', task: '📝' };
</script>

{#if kind !== 'teacher' || $teacher}
  <aside class="note {kind}">
    {#if title}<div class="t">{ICON[kind] || ''} {title}</div>{/if}
    <div>{@render children()}</div>
  </aside>
{/if}

<style>
  .note { border-radius: 8px; padding: 0.7rem 1rem; margin: 1rem 0; border-left: 4px solid var(--primary); background: var(--surface-2); }
  .note :global(p:last-child) { margin-bottom: 0; }
  .t { font-weight: 700; margin-bottom: 0.2rem; }
  .warn { border-color: var(--accent); }
  .key { border-color: var(--ok); background: var(--ok-bg); }
  .teacher { border-color: var(--teacher); background: var(--teacher-bg); }
</style>
