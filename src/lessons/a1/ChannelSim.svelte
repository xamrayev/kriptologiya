<script>
  import { xorHex, xorFromHex, hmacHex } from '../../lib/classic.js';
  let msg = $state("Hisobga 100000 so'm o'tkaz");
  let mode = $state('plain'); // plain | enc | encmac
  let eve = $state('listen'); // none | listen | tamper
  const KEY = 'umumiy-kalit';
  let phase = $state(0); // 0 tayyor, 1 yo'lda, 2 yetib keldi
  let wire = $state('');
  let eveSees = $state('');
  let bobGets = $state('');
  let verdict = $state('');
  let verdictOk = $state(true);

  async function send() {
    phase = 1;
    verdict = '';
    let payload = mode === 'plain' ? msg : xorHex(msg, KEY);
    let tag = mode === 'encmac' ? (await hmacHex(KEY, payload)).slice(0, 16) : '';
    wire = payload + (tag ? ' | MAC:' + tag : '');
    eveSees = eve === 'none' ? '' : wire;
    await new Promise((r) => setTimeout(r, 900));
    if (eve === 'tamper') {
      if (mode === 'plain') payload = payload.replace(/\d+/, '900000');
      else payload = payload.slice(0, 2) + (payload[2] === 'f' ? '0' : 'f') + payload.slice(3); // bitta belgini buzadi
    }
    await new Promise((r) => setTimeout(r, 700));
    phase = 2;
    if (mode === 'encmac') {
      const t2 = (await hmacHex(KEY, payload)).slice(0, 16);
      if (t2 !== tag) {
        bobGets = '— rad etildi —';
        verdict = "MAC mos kelmadi: Bobur o'zgartirishni aniqladi va xabarni qabul qilmadi.";
        verdictOk = true;
        return;
      }
    }
    bobGets = mode === 'plain' ? payload : xorFromHex(payload, KEY);
    if (eve === 'tamper') {
      verdict = mode === 'plain' ? "Eva summani o'zgartirdi — Bobur buni sezmadi!" : "Eva shifrmatnni buzdi — Bobur buzilgan matnni oldi, lekin buni bilmaydi! Faqat shifrlash yaxlitlikni kafolatlamaydi.";
      verdictOk = false;
    } else if (eve === 'listen') {
      verdict = mode === 'plain' ? "Eva xabarni to'liq o'qidi — maxfiylik yo'q." : "Eva faqat ma'nosiz baytlarni ko'rdi — maxfiylik saqlandi.";
      verdictOk = mode !== 'plain';
    } else {
      verdict = 'Xabar yetib keldi.';
      verdictOk = true;
    }
  }
</script>

<div class="card">
  <div class="ctl">
    <label>Xabar: <input type="text" bind:value={msg} /></label>
    <div class="row">
      <b class="small">Himoya:</b>
      <button class="small" class:primary={mode === 'plain'} onclick={() => (mode = 'plain')}>Himoyasiz</button>
      <button class="small" class:primary={mode === 'enc'} onclick={() => (mode = 'enc')}>Shifrlash</button>
      <button class="small" class:primary={mode === 'encmac'} onclick={() => (mode = 'encmac')}>Shifrlash + MAC</button>
    </div>
    <div class="row">
      <b class="small">Eva (hujumchi):</b>
      <button class="small" class:primary={eve === 'none'} onclick={() => (eve = 'none')}>Yo'q</button>
      <button class="small" class:primary={eve === 'listen'} onclick={() => (eve = 'listen')}>👂 Tinglaydi</button>
      <button class="small" class:primary={eve === 'tamper'} onclick={() => (eve = 'tamper')}>✂️ O'zgartiradi</button>
      <button class="primary" onclick={send} disabled={phase === 1}>📨 Yuborish</button>
    </div>
  </div>

  <svg viewBox="0 0 600 170" class="sim" role="img" aria-label="Aloqa kanali simulyatsiyasi">
    <line x1="80" y1="60" x2="520" y2="60" stroke="var(--border)" stroke-width="4" stroke-dasharray="8 6" />
    <g><circle cx="50" cy="60" r="32" fill="var(--surface-2)" stroke="var(--plain)" stroke-width="2" /><text x="50" y="66" text-anchor="middle" font-size="24">👩</text><text x="50" y="112" text-anchor="middle" font-size="13" fill="var(--text)">Alisa</text></g>
    <g><circle cx="550" cy="60" r="32" fill="var(--surface-2)" stroke="var(--ok)" stroke-width="2" /><text x="550" y="66" text-anchor="middle" font-size="24">👨</text><text x="550" y="112" text-anchor="middle" font-size="13" fill="var(--text)">Bobur</text></g>
    {#if eve !== 'none'}
      <g><circle cx="300" cy="135" r="24" fill="var(--bad-bg)" stroke="var(--bad)" stroke-width="2" /><text x="300" y="142" text-anchor="middle" font-size="20">🕵️</text><text x="345" y="140" font-size="13" fill="var(--bad)">Eva</text>
        <line x1="300" y1="111" x2="300" y2="64" stroke="var(--bad)" stroke-dasharray="3 3" /></g>
    {/if}
    {#if phase === 1}
      <g class="pkt"><rect x="-26" y="44" width="52" height="32" rx="6" fill={mode === 'plain' ? 'var(--plain)' : 'var(--cipher)'} /><text x="0" y="66" text-anchor="middle" font-size="18">{mode === 'plain' ? '✉️' : mode === 'enc' ? '🔒' : '🔏'}</text></g>
    {/if}
  </svg>

  <div class="grid3">
    <div><div class="lab">Kanalda (Eva ko'radi)</div><div class="box mono" class:red={eve !== 'none'}>{eveSees || (eve === 'none' ? '—' : '')}</div></div>
    <div><div class="lab">Bobur oldi</div><div class="box mono">{phase === 2 ? bobGets : ''}</div></div>
  </div>
  {#if verdict}<div class="verdict" class:bad={!verdictOk}>{verdictOk ? '✅' : '⚠️'} {verdict}</div>{/if}
  <p class="small muted">Shifrlash — o'quv maqsadidagi XOR, MAC — haqiqiy HMAC-SHA256 (brauzerning Web Crypto API si).</p>
</div>

<style>
  .ctl { display: grid; gap: 0.5rem; }
  .ctl label { display: flex; gap: 0.4rem; align-items: center; }
  .ctl input { flex: 1; }
  .small { font-size: 0.85rem; }
  .sim { width: 100%; max-width: 680px; display: block; margin: 0.6rem auto; }
  .pkt { animation: fly 1.6s linear forwards; }
  @keyframes fly { from { transform: translateX(90px); } to { transform: translateX(510px); } }
  .grid3 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
  .lab { font-size: 0.78rem; color: var(--muted); text-transform: uppercase; }
  .box { min-height: 2.4em; padding: 0.4rem 0.6rem; background: var(--surface-2); border-radius: 6px; word-break: break-all; font-size: 0.85rem; }
  .box.red { border: 1px dashed var(--bad); }
  .verdict { margin-top: 0.6rem; padding: 0.5rem 0.8rem; border-radius: 8px; background: var(--ok-bg); color: var(--ok); font-weight: 600; }
  .verdict.bad { background: var(--bad-bg); color: var(--bad); }
  @media (max-width: 600px) { .grid3 { grid-template-columns: 1fr; } }
</style>
