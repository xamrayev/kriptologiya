<script>
  import CodeRunner from './CodeRunner.svelte';
  import { teacher, progress } from '../lib/store.js';

  /** task: { id, n, title, level(1-5), points, desc(html), starter, tests, hints[], solution, teacherNote } */
  let { task } = $props();
  let shownHints = $state(0);
  let showSol = $state(false);
  let solved = $derived($progress[task.id]?.ok);
  const LEVELS = ['', "Boshlang'ich", 'Oson', "O'rta", 'Murakkab', 'Ijodiy / yuqori'];
</script>

<section class="task card" id={task.id} class:solved>
  <header>
    <span class="num">{task.n}</span>
    <div class="hd">
      <h3>{task.title}</h3>
      <div class="meta">
        <span class="stars" title="Qiyinlik: {task.level}/5">{'★'.repeat(task.level)}{'☆'.repeat(5 - task.level)}</span>
        <span class="tag">{LEVELS[task.level]}</span>
        <span class="tag">{task.points} ball</span>
        {#if solved}<span class="tag ok">✓ bajarildi</span>{/if}
      </div>
    </div>
  </header>
  <div class="desc">{@html task.desc}</div>

  <CodeRunner id={task.id} code={task.starter} tests={task.tests} rows={task.rows || 12} />

  <div class="row">
    {#if task.hints?.length}
      <button class="small" onclick={() => (shownHints = Math.min(task.hints.length, shownHints + 1))} disabled={shownHints >= task.hints.length}>
        💡 Yordam ({shownHints}/{task.hints.length})
      </button>
    {/if}
    {#if $teacher && task.solution}
      <button class="small teach" onclick={() => (showSol = !showSol)}>{showSol ? 'Yechimni yashirish' : "Namunaviy yechim (o'qituvchi)"}</button>
    {/if}
  </div>
  {#if shownHints}
    <ol class="hints">
      {#each task.hints.slice(0, shownHints) as h}<li>{@html h}</li>{/each}
    </ol>
  {/if}
  {#if $teacher && task.teacherNote}
    <div class="tnote"><b>O'qituvchi uchun:</b> {@html task.teacherNote}</div>
  {/if}
  {#if $teacher && showSol}
    <pre class="sol"><code>{task.solution}</code></pre>
  {/if}
</section>

<style>
  .task { border-left: 4px solid var(--border); }
  .task.solved { border-left-color: var(--ok); }
  header { display: flex; gap: 0.8rem; align-items: flex-start; }
  .num { flex: none; width: 2.2rem; height: 2.2rem; border-radius: 50%; display: grid; place-items: center; background: var(--primary); color: var(--primary-ink); font-weight: 700; }
  .solved .num { background: var(--ok); }
  h3 { margin: 0.1rem 0 0.2rem; }
  .meta { display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center; }
  .stars { color: var(--accent); letter-spacing: 1px; }
  .tag.ok { color: var(--ok); border-color: var(--ok); }
  .desc { margin-top: 0.6rem; }
  .desc :global(ul) { margin: 0.3em 0; }
  .hints { background: var(--surface-2); border-radius: 8px; padding: 0.6rem 0.6rem 0.6rem 2rem; margin: 0.6rem 0; }
  .teach { color: var(--teacher); border-color: var(--teacher); }
  .tnote { background: var(--teacher-bg); border-left: 3px solid var(--teacher); padding: 0.5rem 0.8rem; border-radius: 6px; margin: 0.6rem 0; }
  .sol { background: var(--code-bg); color: var(--code-text); padding: 0.8rem; border-radius: 8px; overflow: auto; font-size: 0.86rem; }
</style>
