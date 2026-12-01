<script>
  let { items } = $props();
  function go(e, id) {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
</script>

<nav class="toc" aria-label="Mundarija">
  {#each items as [id, label], i}<a href="#{id}" onclick={(e) => go(e, id)}>{i + 1}. {label}</a>{/each}
</nav>

<style>
  .toc { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.6rem 0 1rem; }
  a { font-size: 0.86rem; text-decoration: none; padding: 0.15rem 0.6rem; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); color: var(--text); }
  a:hover { border-color: var(--primary); color: var(--primary); }
</style>
