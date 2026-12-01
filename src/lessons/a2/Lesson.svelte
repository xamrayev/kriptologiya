<script>
  import LessonPlan from '../../components/LessonPlan.svelte';
  import Note from '../../components/Note.svelte';
  import CodeRunner from '../../components/CodeRunner.svelte';
  import Task from '../../components/Task.svelte';
  import Quiz from '../../components/Quiz.svelte';
  import Toc from '../../components/Toc.svelte';
  import CryptoScheme from '../../components/CryptoScheme.svelte';
  import CipherTree from './CipherTree.svelte';
  import ModClock from './ModClock.svelte';
  import ScytaleViz from './ScytaleViz.svelte';
  import FreqChart from './FreqChart.svelte';
  import KeySpace from './KeySpace.svelte';
  import { tasks, quiz, example } from './tasks.js';

  const stages = [
    { name: 'Tashkiliy qism', min: 5, teacher: "Davomat, mavzu va maqsad. Oldingi mashg'ulotdan 2 savol: «Kodlash va shifrlash farqi?», «HMAC nima beradi?»", student: 'Javob beradi, ilovani ochadi.' },
    { name: 'Asosiy tushunchalar', min: 12, teacher: "Shifrlash sxemasi bo'yicha terminlar: ochiq matn, shifrmatn, kalit, E, D, kriptoanalitik. Kerkgoffs prinsipi.", student: "Terminlar lug'atini daftarga yozadi, sxemada kalitni o'zgartirib ko'radi." },
    { name: 'Shifrlar tasnifi', min: 8, teacher: 'Daraxt bo\'ylab yurish: klassik → zamonaviy, simmetrik → asimmetrik.', student: "Har bir guruhga o'zi bilgan misol keltiradi." },
    { name: 'Matematik asos: modulli arifmetika', min: 10, teacher: "«Soat» vizualida 23 + 5 mod 26, 3 − 7 mod 26. Teskari element tushunchasi.", student: 'Doskada/daftarda 3 ta misol hisoblaydi va vizualda tekshiradi.' },
    { name: "O'rin almashtirish va kriptoanaliz", min: 10, teacher: "Skitala vizuali; chastota tahlili; kalit fazosi kalkulyatori. Juftlikda skitala xabari almashish.", student: 'Juftlikda xabar yuboradi va ochadi.' },
    { name: 'Namunaviy ish + mustaqil topshiriqlar', min: 30, teacher: 'Namunaviy kodni birga, so\'ng 1–5 topshiriqlar. 3-topshiriqdan keyin ustaxonadagi «Spartalik chopar lentasi»ni tavsiya qilish.', student: 'Topshiriqlarni bajaradi va tekshiradi.' },
    { name: 'Yakun', min: 5, teacher: 'Nazorat testi, hisobot.', student: 'Testni yechadi, hisobotni topshiradi.' }
  ];
  const toc = [['tushunchalar', 'Asosiy tushunchalar'], ['tasnif', 'Shifrlar tasnifi'], ['modul', 'Modulli arifmetika'], ['orin', "O'rin almashtirish"], ['chastota', 'Chastotaviy tahlil'], ['kalit', 'Kalitlar fazosi'], ['hujum', 'Hujum turlari'], ['namuna', 'Namunaviy ish'], ['topshiriqlar', 'Topshiriqlar'], ['test', 'Nazorat savollari']];
  const attacks = [
    { i: '📄', n: 'Faqat shifrmatn', en: 'ciphertext-only', d: "Hujumchida faqat ushlangan shifrmatn bor. Eng og'ir holat — lekin klassik shifrlar uchun chastota tahlili yetarli.", ex: 'Ushlangan harbiy radioxabar' },
    { i: '🧾', n: "Ma'lum ochiq matn", en: 'known-plaintext', d: "Bir nechta (ochiq matn, shifrmatn) juftligi ma'lum. Masalan, xat «Hurmatli…» bilan boshlanishi.", ex: "«Enigma»ga qarshi «cribs» — ob-havo hisobotlari" },
    { i: '✏️', n: 'Tanlangan ochiq matn', en: 'chosen-plaintext', d: 'Hujumchi o\'zi tanlagan matnni shifrlata oladi.', ex: "Ochiq kalitli tizimlarda har kim shifrlay oladi" },
    { i: '🔓', n: 'Tanlangan shifrmatn', en: 'chosen-ciphertext', d: "Hujumchi tanlagan shifrmatnlarni deshifrlatib natijani ko'radi.", ex: 'Padding oracle hujumlari' }
  ];
</script>

<div class="kicker">2-amaliy mashg'ulot · 2 soat</div>
<h1>Kriptologiya asoslari</h1>
<p class="lead">Kriptologiya — ikki tomonli fan: <b>kriptografiya</b> himoya yaratadi, <b>kriptoanaliz</b> uni buzishga urinadi. Bu mashg'ulotda asosiy terminlar, shifrlar tasnifi, ularning matematik asosi (modulli arifmetika) va kriptoanalizning birinchi qurollari bilan tanishamiz.</p>

<LessonPlan
  {stages}
  goal="Kriptologiyaning asosiy tushunchalari, shifrlar tasnifi va matematik asoslarini o'rganish; modulli arifmetika, o'rin almashtirish va chastotaviy tahlilni Python'da realizatsiya qilish."
  outcomes={["ochiq matn, shifrmatn, kalit, kriptotizim, kriptoanaliz tushunchalarini izohlaydi;", "shifrlarni turlarga ajratadi va misollar keltiradi;", "modul bo'yicha hisoblaydi, Evklid algoritmi bilan teskari elementni topadi;", "o'rin almashtirish shifrini va chastotaviy tahlilni dasturlaydi;", "kalitlar fazosi va hujum turlarini baholaydi."]}
  tools="kompyuter (brauzer), proyektor, ushbu virtual laboratoriya, qog'oz lenta va qalam (skitala mashqi uchun)."
/>
<Toc items={toc} />

<h2 id="tushunchalar">1. Asosiy tushunchalar</h2>
<div class="table-wrap">
  <table>
    <tbody>
      <tr><th>Kriptologiya</th><td>Kriptografiya va kriptoanalizni birlashtiruvchi fan.</td></tr>
      <tr><th>Ochiq matn (P)</th><td>Himoyalanadigan asl ma'lumot.</td></tr>
      <tr><th>Shifrmatn (C)</th><td>Shifrlash natijasi; ochiq kanal orqali uzatiladi.</td></tr>
      <tr><th>Kalit (K)</th><td>Algoritmning maxfiy parametri. <b>Kalitlar fazosi</b> — barcha mumkin bo'lgan kalitlar to'plami.</td></tr>
      <tr><th>Kriptotizim</th><td>(P, C, K, E, D) beshligi: <code>D<sub>K</sub>(E<sub>K</sub>(P)) = P</code>.</td></tr>
      <tr><th>Kriptobardoshlilik</th><td>Shifrning kriptoanalizga qarshi tura olish qobiliyati.</td></tr>
      <tr><th>Steganografiya</th><td>Xabarning <i>mavjudligini</i> yashirish (masalan, rasm ichida) — kriptografiyadan farqli.</td></tr>
    </tbody>
  </table>
</div>
<CryptoScheme />
<Note kind="key" title="Kerkgoffs prinsipi (1883)">
  <p>«Shifrlash tizimi dushman qo'liga tushsa ham xavfsiz qolishi kerak». Ya'ni algoritm ochiq, sir — <b>faqat kalit</b>. Shennon buni «dushman tizimni biladi» deb ifodalagan. Shuning uchun AES, RSA algoritmlari hammaga ochiq.</p>
</Note>
<Note kind="info" title="Shennonning ikki tamoyili (1949)">
  <p><b>Konfuziya</b> (chalkashtirish) — kalit va shifrmatn orasidagi bog'liqlikni murakkablashtirish (o'rniga qo'yish). <b>Diffuziya</b> (tarqatish) — ochiq matnning bitta belgisi shifrmatnning ko'p qismiga ta'sir qilishi (o'rin almashtirish). Zamonaviy shifrlar ikkalasini ko'p raundda birlashtiradi.</p>
</Note>

<h2 id="tasnif">2. Vizual: shifrlar tasnifi</h2>
<CipherTree />

<h2 id="modul">3. Vizual: modulli arifmetika «soati»</h2>
<p>Alifbo — 26 ta «soat» belgisi: Z dan keyin yana A keladi. <code>a mod n</code> — <i>a</i> ni <i>n</i> ga bo'lgandagi qoldiq (doim 0..n−1).</p>
<ModClock />

<h2 id="orin">4. Vizual: o'rin almashtirish — Skitala</h2>
<ScytaleViz />
<Note kind="teacher" title="Juftlikda mashq (5 daqiqa)">
  <p>Har bir juftlikka qog'oz lenta va qalam. Bir talaba lentani qalamga o'rab xabar yozadi, ikkinchisi «tayoq»siz o'qishga urinadi, so'ng bir xil qalamga o'rab o'qiydi. Keyin ustaxonadagi <a href="#/ustaxona">«Spartalik chopar lentasi»</a> topshirig'ini bajarish.</p>
</Note>

<h2 id="chastota">5. Vizual: chastotaviy tahlil</h2>
<p>Istalgan matnni kiriting. Harflar notekis taqsimlanadi — bu kriptoanalizning asosiy qurolidir. Moslik indeksi (IC) tabiiy matn uchun ≈ 0.06–0.07, tasodifiy matn uchun ≈ 0.038.</p>
<FreqChart />

<h2 id="kalit">6. Vizual: kalitlar fazosi va to'liq tanlash</h2>
<KeySpace />

<h2 id="hujum">7. Kriptoanalitik hujum turlari</h2>
<div class="grid">
  {#each attacks as a}
    <div class="card"><div class="ai">{a.i}</div><b>{a.n}</b> <span class="muted small">({a.en})</span><p class="small">{a.d}</p><p class="small muted">Misol: {a.ex}</p></div>
  {/each}
</div>

<h2 id="namuna">8. Namunaviy amaliy ish</h2>
<p>Kriptologiyaning «g'ishtlari»: harf ↔ son, modul, Atbash, teskari element va kalit fazosi. O'qituvchi bilan birga ishga tushiring.</p>
<CodeRunner id="a2-example" code={example} rows={22} />

<h2 id="topshiriqlar">9. Amaliy topshiriqlar</h2>
{#each tasks as t (t.id)}<Task task={t} />{/each}

<Note kind="info" title="Vizual mashq">
  <p><a href="#/ustaxona">Deshifrlash ustaxonasi</a>da 1–3-xatlarni (Sezar, Atbash, Skitala) asboblar bilan oching — bu mashg'ulot mavzularini mustahkamlaydi.</p>
</Note>

<h2 id="test">10. Nazorat savollari</h2>
<Quiz id="a2" items={quiz} />

<h2>Uyga vazifa</h2>
<ol>
  <li>Ustunli o'rin almashtirish shifrini kalit so'z bilan realizatsiya qiling: ustunlar kalit so'z harflarining alifbo tartibida o'qiladi (masalan, kalit <code>ZEBRA</code>).</li>
  <li>O'zbek tilidagi kamida 5000 harfli matn uchun harflar chastotasi jadvalini tuzing (<code>o'</code>, <code>g'</code>, <code>sh</code>, <code>ch</code> ni alohida hisoblang).</li>
  <li>Affin shifr uchun 2 ta ma'lum harf orqali (a, b) ni tenglamalar sistemasini yechib topadigan funksiya yozing (to'liq tanlashsiz).</li>
</ol>

<style>
  .kicker { color: var(--primary); font-weight: 700; text-transform: uppercase; font-size: 0.82rem; letter-spacing: 0.05em; }
  .lead { font-size: 1.06rem; max-width: 70ch; }
  .small { font-size: 0.88rem; }
  .ai { font-size: 1.5rem; }
  th { width: 12rem; }
</style>
