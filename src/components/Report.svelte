<script>
  import { onMount } from 'svelte';
  import { lessons } from '../lessons/index.js';
  import { progress, student, teacher, quizAnswers } from '../lib/store.js';

  let data = $state([]); // [{ n, title, tasks }]
  let imported = $state([]);

  onMount(async () => {
    const ready = lessons.filter((l) => l.ready);
    data = await Promise.all(ready.map(async (l) => ({ n: l.n, title: l.title, tasks: (await l.tasks()).tasks, quiz: (await l.tasks()).quiz })));
  });

  function quizScore(n, quiz) {
    const a = $quizAnswers[`a${n}`] || {};
    return quiz ? quiz.reduce((s, q, i) => s + (a[i] === q.a ? 1 : 0), 0) : 0;
  }
  let rows = $derived(
    data.map((l) => {
      const got = l.tasks.filter((t) => $progress[t.id]?.ok);
      return { ...l, got, pts: got.reduce((s, t) => s + t.points, 0), max: l.tasks.reduce((s, t) => s + t.points, 0), qs: quizScore(l.n, l.quiz), qmax: l.quiz?.length || 0 };
    })
  );
  let total = $derived(rows.reduce((s, r) => s + r.pts, 0));
  let totalMax = $derived(rows.reduce((s, r) => s + r.max, 0));

  function payload() {
    return {
      app: 'kriptolab',
      v: 1,
      student: $student,
      date: new Date().toISOString(),
      lab: Object.keys($progress).filter((k) => k.startsWith('lab-m')),
      lessons: rows.map((r) => ({
        n: r.n,
        points: r.pts,
        max: r.max,
        quiz: `${r.qs}/${r.qmax}`,
        solved: r.got.map((t) => ({ id: t.id, title: t.title, at: new Date($progress[t.id].at).toISOString(), code: $progress[t.id].code }))
      }))
    };
  }
  function save(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const fname = () => ($student.name || 'talaba').replace(/\s+/g, '_') + '_kriptolab';
  function exportJSON() {
    if (!$student.name.trim()) return alert('Avval F.I.Sh. ni kiriting.');
    save(fname() + '.json', JSON.stringify(payload(), null, 1), 'application/json');
  }
  function exportTXT() {
    const p = payload();
    let t = `KRIPTOGRAFIYA USULLARI — AMALIY MASHG'ULOTLAR HISOBOTI\nTalaba: ${p.student.name}\nGuruh: ${p.student.group}\nSana: ${new Date().toLocaleString()}\n\n`;
    for (const l of p.lessons) {
      t += `=== ${l.n}-amaliy: ${l.points}/${l.max} ball, test: ${l.quiz} ===\n`;
      for (const s of l.solved) t += `\n--- ${s.title} (${s.at}) ---\n${s.code}\n`;
      t += '\n';
    }
    save(fname() + '.txt', t, 'text/plain;charset=utf-8');
  }
  async function importFiles(e) {
    const files = [...e.target.files];
    const list = [];
    for (const f of files) {
      try {
        const j = JSON.parse(await f.text());
        if (j.app === 'kriptolab') list.push(j);
      } catch (_) {}
    }
    imported = [...imported, ...list];
    e.target.value = '';
  }
  function resetAll() {
    if (confirm("Barcha natijalar va qoralamalar shu qurilmadan o'chirilsinmi?")) {
      progress.set({});
      quizAnswers.set({});
      localStorage.removeItem('kl.drafts');
      location.reload();
    }
  }
</script>

<h1>Natijalar hisoboti</h1>
<p class="muted">Natijalar faqat shu brauzerda saqlanadi (server yo'q). Mashg'ulot oxirida faylni yuklab, o'qituvchiga topshiring (Telegram, e-mail, fleshka).</p>

<div class="card">
  <div class="row">
    <label>F.I.Sh.: <input type="text" bind:value={$student.name} placeholder="Familiya Ism" /></label>
    <label>Guruh: <input type="text" bind:value={$student.group} placeholder="masalan, 710-23" /></label>
  </div>
</div>

<div class="table-wrap">
  <table>
    <thead><tr><th>Mashg'ulot</th><th>Bajarilgan topshiriqlar</th><th>Ball</th><th>Test</th></tr></thead>
    <tbody>
      {#each rows as r}
        <tr>
          <td><a href="#/amaliy/{r.n}">{r.n}-amaliy</a></td>
          <td>{#each r.tasks as t}<span class="pill" class:ok={$progress[t.id]?.ok} title={t.title}>{t.n}</span>{/each}</td>
          <td><b>{r.pts}</b> / {r.max}</td>
          <td>{r.qs} / {r.qmax}</td>
        </tr>
      {/each}
      <tr><td colspan="2"><b>Jami</b></td><td><b>{total}</b> / {totalMax}</td><td></td></tr>
    </tbody>
  </table>
</div>

<p>🗝️ Deshifrlash ustaxonasi: <b>{Object.keys($progress).filter((k) => k.startsWith('lab-m')).length} / 7</b> xat o'qilgan.</p>

<div class="row" style="margin-top:1rem">
  <button class="primary" onclick={exportJSON}>⬇ Hisobot (JSON — o'qituvchi uchun)</button>
  <button onclick={exportTXT}>⬇ Hisobot (matn + kodlar)</button>
  <button onclick={() => print()}>🖨 Chop etish</button>
  <button class="ghost" onclick={resetAll}>Natijalarni tozalash</button>
</div>

{#if $teacher}
  <h2>🎓 Guruh jurnali (o'qituvchi)</h2>
  <p>Talabalardan olingan JSON fayllarni tanlang — natijalar jadvalga yig'iladi (hammasi brauzerda, hech qayerga yuborilmaydi).</p>
  <input type="file" accept=".json,application/json" multiple onchange={importFiles} />
  {#if imported.length}
    <div class="table-wrap" style="margin-top:0.8rem">
      <table>
        <thead><tr><th>Talaba</th><th>Guruh</th>{#each rows as r}<th>{r.n}-amaliy</th>{/each}<th>Ustaxona</th><th>Jami</th></tr></thead>
        <tbody>
          {#each imported as s}
            <tr>
              <td>{s.student?.name}</td><td>{s.student?.group}</td>
              {#each rows as r}{@const l = s.lessons.find((x) => x.n === r.n)}<td>{l ? `${l.points}/${l.max} · test ${l.quiz}` : '—'}</td>{/each}
              <td>{s.lab?.length ?? 0}/7</td>
              <td><b>{s.lessons.reduce((a, l) => a + l.points, 0)}</b></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <button class="small" onclick={() => (imported = [])}>Tozalash</button>
  {/if}
{/if}

<style>
  label { display: flex; gap: 0.4rem; align-items: center; }
  .pill { display: inline-grid; place-items: center; width: 1.6rem; height: 1.6rem; margin-right: 0.25rem; border-radius: 50%; border: 1px solid var(--border); font-size: 0.8rem; }
  .pill.ok { background: var(--ok); color: #fff; border-color: var(--ok); }
  .ghost { background: transparent; }
</style>
