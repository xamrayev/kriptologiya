<script>
  const C = [
    { n: 'Sezar', k: 26 }, { n: 'Affin', k: 312 }, { n: 'Vigenere (kalit 5 harf)', k: 26 ** 5 },
    { n: 'Oddiy almashtirish', k: 4.03e26 }, { n: 'DES (56 bit)', k: 2 ** 56 }, { n: 'AES-128', k: 2 ** 128 }, { n: 'AES-256', k: 2 ** 256 }
  ];
  let speedExp = $state(9);
  const AGE = 1.38e10; // olam yoshi, yil
  function fmt(sec) {
    if (sec < 1e-3) return '< 1 ms';
    if (sec < 60) return sec.toFixed(sec < 10 ? 3 : 0) + ' s';
    if (sec < 3600) return (sec / 60).toFixed(1) + ' daqiqa';
    if (sec < 86400) return (sec / 3600).toFixed(1) + ' soat';
    const y = sec / 31557600;
    if (y < 1) return (sec / 86400).toFixed(1) + ' kun';
    if (y < 1e6) return y.toFixed(0) + ' yil';
    return y.toExponential(1) + ' yil' + (y > AGE ? ` (olam yoshidan ${(y / AGE).toExponential(0)} marta ko'p)` : '');
  }
  const log = (x) => Math.log10(x);
</script>

<div class="card">
  <label class="row">Hujumchi tezligi: <b>10<sup>{speedExp}</sup></b> kalit/soniya
    <input type="range" min="3" max="18" bind:value={speedExp} />
    <span class="muted small">{speedExp <= 6 ? 'oddiy kompyuter' : speedExp <= 10 ? 'GPU' : speedExp <= 14 ? 'superkompyuter' : 'butun dunyo hisoblash quvvati'}</span>
  </label>
  <div class="ks">
    {#each C as c}
      {@const sec = c.k / 2 / 10 ** speedExp}
      <div class="r">
        <span class="nm">{c.n}</span>
        <span class="bar"><span style="width:{Math.min(100, (log(c.k) / 78) * 100)}%" class:safe={sec > 31557600 * 1e6}></span></span>
        <span class="mono small">≈10<sup>{log(c.k).toFixed(0)}</sup></span>
        <span class="small t" class:safe={sec > 31557600 * 1e6}>{fmt(sec)}</span>
      </div>
    {/each}
  </div>
  <p class="small muted">O'rtacha vaqt = kalitlar soni / 2 / tezlik. Uzunlik shkalasi logarifmik.</p>
</div>

<style>
  .small { font-size: 0.84rem; }
  input[type='range'] { flex: 1; min-width: 140px; }
  .ks { display: grid; gap: 0.35rem; margin-top: 0.6rem; }
  .r { display: grid; grid-template-columns: 11rem 1fr 4rem minmax(7rem, 14rem); gap: 0.6rem; align-items: center; }
  .bar { height: 10px; background: var(--surface-2); border-radius: 5px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--bad); }
  .bar span.safe { background: var(--ok); }
  .t { color: var(--bad); }
  .t.safe { color: var(--ok); font-weight: 600; }
  @media (max-width: 640px) { .r { grid-template-columns: 1fr 4rem; } .bar { grid-column: 1 / -1; } }
</style>
