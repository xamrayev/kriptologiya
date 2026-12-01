<script>
  const S = [
    { id: 'c', icon: '🙈', name: 'Maxfiylik', en: 'Confidentiality', q: "Xabarni begona o'qiy olmasligi", mech: 'Shifrlash (AES, ChaCha20, RSA)', ex: "Telegram maxfiy chati, Wi-Fi WPA3, HTTPS", attack: 'Tinglash (eavesdropping)' },
    { id: 'i', icon: '🧩', name: 'Yaxlitlik', en: 'Integrity', q: "Xabar yo'lda o'zgarmaganligi", mech: 'Xesh-funksiyalar (SHA-256), MAC', ex: "Fayl nazorat yig'indisi, Git kommitlari", attack: "O'zgartirish (tampering)" },
    { id: 'a', icon: '🪪', name: 'Autentifikatsiya', en: 'Authentication', q: 'Xabar kimdan kelganini tasdiqlash', mech: 'HMAC, raqamli imzo, sertifikatlar', ex: 'Bank kartasi chipi (EMV), bir martalik SMS-kod, TLS sertifikati', attack: "O'zini boshqa deb ko'rsatish (spoofing)" },
    { id: 'n', icon: '✍️', name: 'Rad etib bo\'lmaslik', en: 'Non-repudiation', q: "Yuboruvchi keyin «men yubormaganman» deya olmasligi", mech: 'Raqamli imzo (RSA, ECDSA, GOST/O\'z DSt 1092)', ex: 'Elektron raqamli imzo (ERI) bilan imzolangan hujjat, my.gov.uz', attack: 'Rad etish (repudiation)' },
    { id: 'v', icon: '🟢', name: 'Foydalanuvchanlik', en: 'Availability', q: 'Tizim kerak paytda ishlashi', mech: "Kriptografiya bevosita emas: zaxira, DDoS himoyasi; lekin kalitlarni yo'qotish — ma'lumotni yo'qotish!", ex: 'Bulutli zaxira, klasterlar', attack: 'Xizmatdan voz kechish (DoS)' }
  ];
  let sel = $state(S[0]);
</script>

<div class="card">
  <div class="sv">
    {#each S as s}
      <button class:on={sel.id === s.id} onclick={() => (sel = s)}><span class="i">{s.icon}</span>{s.name}<small>{s.en}</small></button>
    {/each}
  </div>
  <div class="det">
    <h4>{sel.icon} {sel.name} <span class="muted">— {sel.q}</span></h4>
    <div class="dg">
      <div><b>Tahdid:</b> {sel.attack}</div>
      <div><b>Kriptografik mexanizm:</b> {sel.mech}</div>
      <div><b>Hayotda:</b> {sel.ex}</div>
    </div>
  </div>
</div>

<style>
  .sv { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 0.5rem; }
  .sv button { display: grid; justify-items: center; gap: 0.1rem; padding: 0.7rem 0.4rem; font-weight: 600; }
  .sv button small { font-weight: 400; color: var(--muted); font-size: 0.74rem; }
  .sv button.on { border-color: var(--primary); box-shadow: 0 0 0 2px var(--primary) inset; }
  .i { font-size: 1.6rem; }
  .det h4 { margin: 1rem 0 0.4rem; }
  .dg { display: grid; gap: 0.3rem; }
</style>
