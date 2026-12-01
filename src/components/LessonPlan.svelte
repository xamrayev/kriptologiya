<script>
  import { teacher } from '../lib/store.js';
  import { onDestroy } from 'svelte';
  /** stages: [{ name, min, teacher, student }] */
  let { stages, goal = '', outcomes = [], tools = '' } = $props();
  let active = $state(-1);
  let left = $state(0);
  let timer;
  const total = $derived(stages.reduce((s, x) => s + x.min, 0));

  function start(i) {
    clearInterval(timer);
    active = i;
    left = stages[i].min * 60;
    timer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(timer);
        left = 0;
        try { navigator.vibrate?.(200); } catch (_) {}
      }
    }, 1000);
  }
  function stopT() { clearInterval(timer); active = -1; }
  onDestroy(() => clearInterval(timer));
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
</script>

<div class="card plan">
  <div class="row head">
    <b>📋 Mashg'ulot rejasi</b>
    <span class="tag">Jami: {total} daqiqa (2 akademik soat)</span>
    {#if $teacher && active >= 0}
      <span class="timer" class:late={left === 0}>⏱ {stages[active].name}: {fmt(left)}</span>
      <button class="small" onclick={stopT}>■</button>
    {/if}
  </div>
  {#if goal}<p><b>Maqsad:</b> {@html goal}</p>{/if}
  {#if outcomes.length}
    <p style="margin-bottom:0.2em"><b>Kutilayotgan natijalar</b> — mashg'ulot oxirida talaba:</p>
    <ul>{#each outcomes as o}<li>{@html o}</li>{/each}</ul>
  {/if}
  {#if tools}<p><b>Jihozlar:</b> {@html tools}</p>{/if}
  <div class="table-wrap">
    <table>
      <thead><tr><th>#</th><th>Bosqich</th><th>Vaqt</th><th>O'qituvchi faoliyati</th><th>Talaba faoliyati</th>{#if $teacher}<th></th>{/if}</tr></thead>
      <tbody>
        {#each stages as s, i}
          <tr class:on={active === i}>
            <td>{i + 1}</td><td><b>{s.name}</b></td><td>{s.min} daq</td><td>{@html s.teacher}</td><td>{@html s.student}</td>
            {#if $teacher}<td><button class="small" onclick={() => start(i)} title="Taymerni boshlash">▶</button></td>{/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

<style>
  .head { justify-content: space-between; }
  .timer { font-family: var(--mono); font-weight: 700; color: var(--teacher); }
  .timer.late { color: var(--bad); }
  tr.on td { background: var(--teacher-bg); }
  td { font-size: 0.92rem; }
</style>
