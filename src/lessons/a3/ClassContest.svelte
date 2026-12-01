<script>
  import { caesar, vigenere } from '../../lib/classic.js';
  import { teacher } from '../../lib/store.js';
  const BANK = [
    'Knowledge is power', 'Bilim kuchdir', 'Ilm izlab Samarqandga bordik', 'Sabr tagi sariq oltin',
    'Never trust an unencrypted channel', 'Kalitni hech kimga aytma', 'Toshkent poytaxt shahar', 'Defend the east wall of the castle'
  ];
  let type = $state('caesar');
  let ch = $state(null);
  let guess = $state('');
  let start = $state(0);
  let result = $state('');
  function gen() {
    const p = BANK[Math.floor(Math.random() * BANK.length)];
    const k = 1 + Math.floor(Math.random() * 25);
    const vk = ['KEY', 'SIR', 'ILM', 'BAHOR', 'OLMA'][Math.floor(Math.random() * 5)];
    ch = type === 'caesar' ? { p, k, c: caesar(p, k) } : { p, k: vk, c: vigenere(p, vk) };
    guess = '';
    result = '';
    start = Date.now();
  }
  const norm = (s) => s.toUpperCase().replace(/[^A-Z]/g, '');
  function check() {
    const s = ((Date.now() - start) / 1000).toFixed(0);
    result = norm(guess) === norm(ch.p) ? `✓ To'g'ri! ${s} soniyada.` : '✗ Hali emas, urinib ko\'ring.';
  }
</script>

<div class="card">
  <div class="row">
    <select bind:value={type}><option value="caesar">Sezar (kalit noma'lum)</option><option value="vig">Vigenere (qisqa kalit, maslahat bilan)</option></select>
    <button class="primary" onclick={gen}>🎲 Yangi shifrmatn</button>
  </div>
  {#if ch}
    <p class="big mono cipher">{ch.c}</p>
    {#if type === 'vig'}<p class="muted small">Maslahat: kalit — {ch.k.length} harfli o'zbekcha so'z.</p>{/if}
    <div class="row">
      <input type="text" bind:value={guess} placeholder="Ochiq matnni kiriting" onkeydown={(e) => e.key === 'Enter' && check()} />
      <button onclick={check}>Tekshirish</button>
      <span>{result}</span>
    </div>
    {#if $teacher}<p class="tn">🎓 Javob: <b>{ch.p}</b> · kalit: <b>{ch.k}</b></p>{/if}
  {/if}
</div>

<style>
  .big { font-size: 1.5rem; letter-spacing: 0.05em; word-break: break-word; }
  input { flex: 1; min-width: 12rem; }
  .tn { color: var(--teacher); }
  .small { font-size: 0.86rem; }
</style>
