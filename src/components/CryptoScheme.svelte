<script>
  // Umumiy shifrlash sxemasi: P → E(k) → C → D(k') → P'
  import { vigenere } from '../lib/classic.js';
  let p = $state('Uchrashuv ertaga soat oltida');
  let k1 = $state('KALIT');
  let k2 = $state('KALIT');
  let c = $derived(vigenere(p, k1));
  let d = $derived(vigenere(c, k2, -1));
  let hover = $state('');
  const G = {
    P: "Ochiq matn (plaintext) — himoyalanishi kerak bo'lgan asl ma'lumot.",
    E: "Shifrlash algoritmi E — ochiq matnni kalit yordamida shifrmatnga aylantiradi. Kerkgoffs: algoritm ochiq bo'lishi mumkin.",
    K: "Kalit — maxfiy parametr. Xavfsizlik faqat unga bog'liq.",
    C: "Shifrmatn (ciphertext) — ochiq kanal orqali uzatiladi, hujumchi uni ko'rishi mumkin.",
    D: "Deshifrlash algoritmi D — shifrmatndan kalit yordamida ochiq matnni tiklaydi.",
    X: "Kriptoanalitik — kalitni bilmasdan shifrmatnni ochishga urinadi (kriptoanaliz)."
  };
</script>

<div class="card">
  <svg viewBox="0 0 700 190" class="sch" role="img" aria-label="Shifrlash sxemasi">
    {#each [['P', 20, 'Ochiq matn', 'var(--plain)'], ['E', 170, 'Shifrlash E', 'var(--primary)'], ['C', 320, 'Shifrmatn', 'var(--cipher)'], ['D', 470, 'Deshifrlash D', 'var(--primary)'], ['P2', 600, 'Ochiq matn', 'var(--plain)']] as [id, x, label, col]}
      <g role="button" tabindex="0" onmouseenter={() => (hover = id === 'P2' ? 'P' : id)} onfocus={() => (hover = id === 'P2' ? 'P' : id)} class="node">
        <rect {x} y="40" width={id === 'P' || id === 'P2' ? 90 : 110} height="50" rx="8" fill="var(--surface-2)" stroke={col} stroke-width={hover === id || (hover === 'P' && id === 'P2') ? 3 : 1.5} />
        <text x={x + (id === 'P' || id === 'P2' ? 45 : 55)} y="70" text-anchor="middle" font-size="13" fill="var(--text)">{label}</text>
      </g>
    {/each}
    {#each [[110, 170], [280, 320], [430, 470], [580, 600]] as [a, b]}
      <line x1={a} y1="65" x2={b - 4} y2="65" stroke="var(--muted)" stroke-width="2" marker-end="url(#ar)" />
    {/each}
    <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--muted)" /></marker></defs>
    <g role="button" tabindex="0" onmouseenter={() => (hover = 'K')} onfocus={() => (hover = 'K')} class="node">
      <text x="225" y="22" text-anchor="middle" font-size="18">🔑</text><line x1="225" y1="28" x2="225" y2="40" stroke="var(--key)" stroke-width="2" />
      <text x="525" y="22" text-anchor="middle" font-size="18">🔑</text><line x1="525" y1="28" x2="525" y2="40" stroke="var(--key)" stroke-width="2" />
    </g>
    <g role="button" tabindex="0" onmouseenter={() => (hover = 'X')} onfocus={() => (hover = 'X')} class="node">
      <line x1="375" y1="90" x2="375" y2="135" stroke="var(--bad)" stroke-dasharray="4 3" />
      <text x="375" y="160" text-anchor="middle" font-size="20">🕵️</text>
      <text x="375" y="182" text-anchor="middle" font-size="12" fill="var(--bad)">kriptoanalitik</text>
    </g>
  </svg>
  <p class="gl">{hover ? G[hover] : "Sxema qismlari ustiga sichqonchani olib boring (yoki Tab bilan tanlang)."}</p>
  <div class="io">
    <label>Ochiq matn P: <input type="text" bind:value={p} /></label>
    <label>Shifrlash kaliti k: <input type="text" bind:value={k1} class="mono" /></label>
    <div class="mono out"><span class="muted">C =</span> <span class="cipher">{c}</span></div>
    <label>Deshifrlash kaliti k': <input type="text" bind:value={k2} class="mono" /></label>
    <div class="mono out"><span class="muted">P' =</span> <span class={d === p ? 'plain' : 'bad'}>{d}</span> {d === p ? '✓' : "✗ kalit noto'g'ri"}</div>
  </div>
  <p class="small muted">Misolda Vigenere shifri ishlatilgan. k' ni o'zgartirib ko'ring: kalitsiz shifrmatn ma'nosiz.</p>
</div>

<style>
  .sch { width: 100%; max-width: 760px; display: block; margin: 0 auto; }
  .node { cursor: help; outline: none; }
  .gl { min-height: 3em; background: var(--surface-2); padding: 0.5rem 0.8rem; border-radius: 6px; }
  .io { display: grid; gap: 0.4rem; }
  .io label { display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; }
  .io input { flex: 1; min-width: 10rem; }
  .out { background: var(--surface-2); padding: 0.3rem 0.6rem; border-radius: 6px; word-break: break-all; }
  .bad { color: var(--bad); }
  .small { font-size: 0.85rem; }
</style>
