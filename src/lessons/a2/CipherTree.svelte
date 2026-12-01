<script>
  const T = {
    name: 'Kriptologiya', d: "Maxfiy aloqa usullarini yaratish va buzish haqidagi fan.", kids: [
      { name: 'Kriptografiya', d: "Himoya usullarini yaratish.", kids: [
        { name: 'Klassik shifrlar', d: "Qo'lda yoki mexanik bajariladigan, harflar ustida ishlovchi shifrlar.", kids: [
          { name: "O'rniga qo'yish", d: "Har bir harf boshqa belgiga almashtiriladi.", kids: [
            { name: 'Monoalfabetik', d: 'Bitta almashtirish jadvali.', ex: 'Sezar, Atbash, affin' },
            { name: 'Polialfabetik', d: 'Bir nechta jadval navbatma-navbat.', ex: 'Vigenere, Enigma' }
          ] },
          { name: "O'rin almashtirish", d: "Harflar o'zgarmaydi, tartibi almashadi.", ex: 'Skitala, ustunli, panjara' }
        ] },
        { name: 'Zamonaviy kriptografiya', d: "Bitlar ustida ishlovchi, matematik asoslangan algoritmlar.", kids: [
          { name: 'Simmetrik', d: 'Bitta umumiy kalit.', kids: [
            { name: 'Blokli', d: "Bloklab (128 bit) shifrlaydi.", ex: "AES, DES, O'z DSt 1105" },
            { name: 'Oqimli', d: 'Bitma-bit (bayt) XOR.', ex: 'ChaCha20, RC4' }
          ] },
          { name: 'Asimmetrik', d: 'Ochiq va yopiq kalit jufti.', ex: 'RSA, ECC, Diffie-Hellman' },
          { name: 'Xesh-funksiyalar', d: 'Kalitsiz, bir tomonlama.', ex: 'SHA-256, SHA-3, MD5 (eskirgan)' }
        ] }
      ] },
      { name: 'Kriptoanaliz', d: "Kalitni bilmasdan himoyani buzish usullari.", kids: [
        { name: 'Statistik', d: "Til xususiyatlaridan foydalanish.", ex: 'Chastota tahlili, moslik indeksi' },
        { name: "To'liq tanlash", d: 'Barcha kalitlarni sinash.', ex: 'Brute force, lug\'at hujumi' },
        { name: 'Matematik', d: 'Algoritm tuzilishidagi zaiflik.', ex: 'Chiziqli, differensial kriptoanaliz' }
      ] }
    ]
  };
  let sel = $state(T);
</script>

{#snippet node(n, depth)}
  <li>
    <button class:on={sel === n} onclick={() => (sel = n)} style="--d:{depth}">{n.name}</button>
    {#if n.kids}<ul>{#each n.kids as k}{@render node(k, depth + 1)}{/each}</ul>{/if}
  </li>
{/snippet}

<div class="card tw">
  <ul class="tree">{@render node(T, 0)}</ul>
  <div class="info">
    <h4>{sel.name}</h4>
    <p>{sel.d}</p>
    {#if sel.ex}<p><b>Misollar:</b> {sel.ex}</p>{/if}
    {#if sel.kids}<p class="muted small">Tarkibi: {sel.kids.map((k) => k.name).join(', ')}</p>{/if}
  </div>
</div>

<style>
  .tw { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 1rem; }
  .tree, .tree ul { list-style: none; padding-left: 1rem; margin: 0; border-left: 1px dashed var(--border); }
  .tree { border: 0; padding: 0; }
  li { margin: 0.2rem 0; }
  li button { font-size: 0.88rem; padding: 0.15rem 0.6rem; }
  li button.on { background: var(--primary); color: var(--primary-ink); border-color: var(--primary); }
  .info { background: var(--surface-2); border-radius: 8px; padding: 0.6rem 1rem; align-self: start; position: sticky; top: 70px; }
  .info h4 { margin: 0.2rem 0; }
  .small { font-size: 0.85rem; }
  @media (max-width: 700px) { .tw { grid-template-columns: 1fr; } .info { position: static; } }
</style>
