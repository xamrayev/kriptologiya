<script>
  import { onMount } from 'svelte';
  import { sha256hex } from '../../lib/classic.js';
  const A = [
    { i: '🌐', t: 'Internet (HTTPS/TLS)', m: 'ECDHE kalit almashinuvi, AES-GCM, sertifikatlar', d: "Brauzer manzil satridagi qulf — server sertifikati tekshirildi va trafik shifrlangan." },
    { i: '💬', t: 'Messenjerlar', m: "Uchdan-uchgacha shifrlash (Signal protokoli, MTProto)", d: 'Xabarni hatto server egasi ham o\'qiy olmaydi (E2EE rejimida).' },
    { i: '💳', t: "Bank kartalari (Uzcard, Humo, Visa)", m: 'EMV chip, 3-D Secure, bir martalik kodlar', d: 'Chip har bir to\'lov uchun kriptogramma yaratadi — magnit tasmadan nusxa ko\'chirish foyda bermaydi.' },
    { i: '✍️', t: 'Elektron raqamli imzo (ERI)', m: "Ochiq kalitli imzo, O'z DSt 1092:2009", d: "Davlat xizmatlari, soliq hisobotlari, elektron shartnomalar — qog'ozsiz, yuridik kuchga ega." },
    { i: '📶', t: 'Wi-Fi va mobil aloqa', m: 'WPA2/WPA3 (AES-CCMP), 4G/5G (SNOW, AES, ZUC)', d: 'Havo orqali uzatiladigan ma\'lumot qo\'shnilar tomonidan o\'qilmasligi uchun.' },
    { i: '🔑', t: 'Parollar va kirish', m: 'Tuzli xesh (bcrypt, Argon2), 2FA (TOTP)', d: 'Sayt parolingizni o\'zi ham bilmaydi — faqat xeshini saqlaydi.' },
    { i: '💽', t: 'Disk va telefon shifrlash', m: 'BitLocker, FileVault, Android/iOS (AES-XTS)', d: "Telefon o'g'irlansa ham, PIN-kodsiz ma'lumotlarni o'qib bo'lmaydi." },
    { i: '⛓️', t: 'Blokcheyn va kriptovalyuta', m: 'SHA-256, ECDSA (secp256k1), Merkle daraxti', d: "Bloklar xesh bilan zanjirlangan: bitta yozuvni o'zgartirish butun zanjirni buzadi." }
  ];
  let open = $state(-1);
  let info = $state(null);
  let demoText = $state('Salom');
  let demoHash = $state('');
  onMount(() => {
    info = {
      secure: window.isSecureContext,
      subtle: !!crypto.subtle,
      rand: [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join(' '),
      proto: location.protocol
    };
  });
  $effect(() => {
    const t = demoText;
    if (crypto.subtle) sha256hex(t).then((h) => (demoHash = h));
  });
</script>

<div class="grid">
  {#each A as a, i}
    <button class="area card" class:on={open === i} onclick={() => (open = open === i ? -1 : i)}>
      <span class="ai">{a.i}</span>
      <b>{a.t}</b>
      <span class="small muted">{a.m}</span>
      {#if open === i}<span class="small d">{a.d}</span>{/if}
    </button>
  {/each}
</div>

{#if info}
  <div class="card live">
    <b>🔬 Hozir sizning brauzeringizda:</b>
    <ul class="small">
      <li>Xavfsiz kontekst (HTTPS yoki localhost): <b>{info.secure ? 'ha' : "yo'q"}</b> · protokol <code>{info.proto}</code></li>
      <li>Web Crypto API (<code>crypto.subtle</code>): <b>{info.subtle ? 'mavjud' : "yo'q"}</b></li>
      <li>Kriptografik tasodifiy baytlar (<code>crypto.getRandomValues</code>): <code>{info.rand}</code></li>
    </ul>
    <label class="row small">SHA-256 jonli: <input type="text" bind:value={demoText} /></label>
    <div class="mono small hash">{demoHash}</div>
  </div>
{/if}

<style>
  .area { display: grid; gap: 0.25rem; text-align: left; margin: 0; cursor: pointer; }
  .area.on { border-color: var(--primary); }
  .ai { font-size: 1.6rem; }
  .small { font-size: 0.85rem; }
  .d { color: var(--text); border-top: 1px solid var(--border); padding-top: 0.3rem; }
  .live ul { margin: 0.4rem 0; }
  .hash { word-break: break-all; color: var(--cipher); margin-top: 0.3rem; }
  .live input { flex: 1; }
</style>
