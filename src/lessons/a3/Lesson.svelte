<script>
  import LessonPlan from '../../components/LessonPlan.svelte';
  import Note from '../../components/Note.svelte';
  import CodeRunner from '../../components/CodeRunner.svelte';
  import Task from '../../components/Task.svelte';
  import Quiz from '../../components/Quiz.svelte';
  import Toc from '../../components/Toc.svelte';
  import CaesarWheel from './CaesarWheel.svelte';
  import VigenereTable from './VigenereTable.svelte';
  import Cryptanalysis from './Cryptanalysis.svelte';
  import ClassContest from './ClassContest.svelte';
  import { tasks, quiz, example } from './tasks.js';

  const stages = [
    { name: 'Tashkiliy qism', min: 5, teacher: "Davomat, mavzu va maqsadni e'lon qilish. Python muhiti yuklanganini tekshirish.", student: "Ilovani ochadi, Python muhitini ishga tushiradi." },
    { name: 'Takrorlash va motivatsiya', min: 10, teacher: "Savol: «Yuliy Sezar xabarlarini qanday himoya qilgan?» Sezar g'ildiragi vizualini proyektorda ko'rsatish.", student: "Savollarga javob beradi, g'ildirakda 2–3 harfni qo'lda shifrlaydi." },
    { name: 'Nazariya va vizual tahlil', min: 15, teacher: "Formulalar C=(P+k) mod 26, Vigenere jadvali; bosqichma-bosqich animatsiya. Monoalfabetik va polialfabetik farqi.", student: "Daftarga formulalarni yozadi, jadval bo'yicha «ATTACK»ni qo'lda shifrlaydi." },
    { name: 'Namunaviy ish', min: 10, teacher: "Namunaviy Python kodini birga satrma-satr ishga tushirish, <code>str.maketrans</code> tushuntirish.", student: "Kodni ishga tushiradi, kalit va matnni o'zgartirib natijani kuzatadi." },
    { name: 'Mustaqil topshiriqlar', min: 30, teacher: "1–3 topshiriq hammaga majburiy, 4–5 — kuchli talabalarga. Xatolarni individual tahlil qilish.", student: "Topshiriqlarni bajaradi va ✔ Tekshirish bilan tekshiradi." },
    { name: 'Kriptoanaliz va musobaqa', min: 6, teacher: "χ² va moslik indeksi vizuali. «Kim tezroq buzadi» sinf musobaqasini o'tkazish.", student: "Shifrmatnni kalitsiz ochadi." },
    { name: 'Yakun va baholash', min: 4, teacher: "Nazorat testi, hisobot faylini yig'ish, uyga vazifa.", student: "Testni yechadi, hisobotni yuklab topshiradi." }
  ];
  const toc = [
    ['nazariya', 'Nazariy qism'], ['sezar-vizual', 'Sezar g\'ildiragi'], ['vigenere-vizual', 'Vigenere jadvali'],
    ['uslub', 'Ishlash uslubi'], ['namuna', 'Namunaviy amaliy ish'], ['topshiriqlar', 'Topshiriqlar'],
    ['kriptoanaliz', 'Kriptoanaliz'], ['musobaqa', 'Sinf musobaqasi'], ['test', 'Nazorat savollari']
  ];
</script>

<div class="kicker">3-amaliy mashg'ulot · 2 soat</div>
<h1>Klassik shifrlash algoritmlari: Sezar va Vigenere</h1>
<p class="lead">Klassik shifrlarni qo'lda va Python dasturida realizatsiya qilamiz, so'ngra ularni kalitsiz <b>buzish</b>ni o'rganamiz — nega ular bugun ishlatilmasligini tushunish uchun.</p>

<LessonPlan
  {stages}
  goal="Sezar va Vigenere shifrlarining matematik asosini o'rganish, ularni Python dasturlash tilida realizatsiya qilish va chastotaviy kriptoanaliz yordamida zaifliklarini amalda ko'rsatish."
  outcomes={[
    "Sezar va Vigenere formulalarini yozadi va qo'lda qo'llaydi;",
    "har ikkala shifrni Python'da (shifrlash/deshifrlash) realizatsiya qiladi;",
    "to'liq tanlash (brute force) va χ² statistikasi bilan Sezar shifrini buzadi;",
    "moslik indeksi yordamida Vigenere kalit uzunligini topadi."
  ]}
  tools="kompyuter (brauzer), proyektor, ushbu virtual laboratoriya, daftar."
/>
<Toc items={toc} />

<h2 id="nazariya">1. Nazariy qism</h2>
<h3>Sezar shifri</h3>
<p>Miloddan avvalgi I asrda Yuliy Sezar harbiy xabarlarni har bir harfni alifbo bo'yicha <b>3 ta</b> keyingisiga almashtirib yozgan. Umumiy holda siljish <i>k</i> — kalit:</p>
<div class="formula card">
  <div><span class="plain">P</span> — ochiq matn harfi indeksi (A=0 … Z=25), <span class="key">k</span> — kalit</div>
  <div class="big mono">C = (<span class="plain">P</span> + <span class="key">k</span>) mod 26 &nbsp;&nbsp;&nbsp; P = (<span class="cipher">C</span> − <span class="key">k</span>) mod 26</div>
</div>
<p>Sezar — <b>monoalfabetik o'rniga qo'yish</b> shifri: har bir ochiq harf doim bitta va o'sha shifr harfiga aylanadi. Kalitlar fazosi atigi 26 ta.</p>

<h3>Vigenere shifri</h3>
<p>XVI asrda Blez de Vigenere nomi bilan mashhur bo'lgan (aslida Bellazo, 1553) shifrda kalit — <b>so'z</b>. Kalitning har bir harfi o'z Sezar siljishini belgilaydi; kalit matn uzunligicha takrorlanadi:</p>
<div class="formula card">
  <div class="big mono">C<sub>i</sub> = (<span class="plain">P<sub>i</sub></span> + <span class="key">K<sub>i mod m</sub></span>) mod 26</div>
  <div class="muted">m — kalit uzunligi. Bir xil ochiq harf turli joyda turli shifr harfiga aylanadi → <b>polialfabetik</b> shifr.</div>
</div>
<p>Vigenere uch asr davomida «le chiffre indéchiffrable» (buzib bo'lmas shifr) deb atalgan, 1863-yilda F. Kasiski uni buzish usulini e'lon qilgan.</p>
<Note kind="info" title="O'zbek lotin alifbosi haqida">
  <p>O'zbek lotin alifbosidagi <code>o'</code>, <code>g'</code>, <code>sh</code>, <code>ch</code> — 26 ta asosiy lotin harfi va tutuq belgisi (<code>'</code>) birikmasidir. Mashg'ulotda 26 harfli alifbo ishlatiladi, tutuq belgisi o'zgarmay qoladi: <code>O'zbekiston → P'acfljtupo</code> (k=1).</p>
</Note>
<Note kind="teacher" title="Sinfga savollar">
  <p>1) Sezarda k = 26 bo'lsa nima bo'ladi? 2) Vigenere'da kalit «A» bo'lsa? 3) Kalit matn uzunligicha tasodifiy bo'lsa nima hosil bo'ladi? (javob: bir martalik bloknot — Vernam shifri, mutlaq bardoshli).</p>
</Note>

<h2 id="sezar-vizual">2. Vizual: Sezar g'ildiragi</h2>
<CaesarWheel />

<h2 id="vigenere-vizual">3. Vizual: Vigenere jadvali (tabula recta)</h2>
<VigenereTable />

<h2 id="uslub">4. Ishlash uslubi (algoritm)</h2>
<div class="grid">
  <div class="card step"><b>Sezar — shifrlash</b>
    <ol>
      <li>Kalit <i>k</i> ni tanlash (1…25).</li>
      <li>Har bir belgi uchun: harf bo'lmasa — o'zgarishsiz.</li>
      <li>Harf indeksi <code>x = ord(h) − ord('A')</code>.</li>
      <li><code>y = (x + k) mod 26</code>.</li>
      <li>Yangi harf <code>chr(y + ord('A'))</code>, registrni saqlash.</li>
    </ol>
  </div>
  <div class="card step"><b>Vigenere — shifrlash</b>
    <ol>
      <li>Kalit so'zni siljishlar ro'yxatiga aylantirish: <code>LEMON → [11, 4, 12, 14, 13]</code>.</li>
      <li>Kalit hisoblagichi <code>j = 0</code>.</li>
      <li>Har bir harf uchun siljish <code>K[j mod m]</code>, keyin <code>j += 1</code>.</li>
      <li>Harf bo'lmagan belgilar o'tkazib yuboriladi (j o'zgarmaydi).</li>
      <li>Deshifrlash — xuddi shunday, lekin siljish ayiriladi.</li>
    </ol>
  </div>
  <div class="card step"><b>Kriptoanaliz</b>
    <ol>
      <li><b>Sezar:</b> 26 kalitni sinash, χ² eng kichik variantni tanlash.</li>
      <li><b>Vigenere:</b> kalit uzunligi L ni moslik indeksi yoki Kasiski testi bilan topish.</li>
      <li>Shifrmatnni L ta ustunga bo'lish — har biri oddiy Sezar.</li>
      <li>Har bir ustunni χ² bilan buzish → kalit harflari.</li>
    </ol>
  </div>
</div>

<h2 id="namuna">5. Namunaviy amaliy ish</h2>
<p>O'qituvchi bilan birga bajariladi. Kod Python'ning standart <code>string</code> moduli va <code>str.maketrans</code>/<code>str.translate</code> usullaridan foydalanadi. <b>▶ Ishga tushirish</b> tugmasini bosing, so'ng kalit va matnni o'zgartirib ko'ring.</p>
<CodeRunner id="a3-example" code={example} rows={20} />
<Note kind="teacher" title="Izoh">
  <p><code>str.maketrans</code> bir martalik jadval tuzadi va <code>translate</code> butun matnni C tezligida almashtiradi — sikldan ancha tez. Talabalardan 5-qadam natijasida qaysi qator «ma'noli» ekanini topishni so'rang: aynan shu fikr 4-topshiriqda avtomatlashtiriladi.</p>
</Note>

<h2 id="topshiriqlar">6. Amaliy topshiriqlar</h2>
<p>Topshiriqlar qiyinlashib boradi. Kod yozing, <b>▶ Ishga tushirish</b> bilan sinang, so'ng <b>✔ Tekshirish</b> bilan avtomatik testlardan o'tkazing. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> — tekshirish. Kodingiz avtomatik saqlanadi.</p>
{#each tasks as t (t.id)}<Task task={t} />{/each}

<h2 id="kriptoanaliz">7. Vizual: kriptoanaliz</h2>
<p>4- va 5-topshiriqlarda yozgan algoritmlaringiz aynan shunday ishlaydi. Shifrmatn yoki kalitni o'zgartirib, natijani kuzating.</p>
<Cryptanalysis />

<h2 id="musobaqa">8. Sinf musobaqasi: «Kim birinchi buzadi?»</h2>
<p>O'qituvchi tasodifiy shifrmatn yaratadi (proyektorda). Talabalar o'zlari yozgan dastur yoki qo'lda ochishadi.</p>
<ClassContest />

<h2 id="test">9. Nazorat savollari</h2>
<Quiz id="a3" items={quiz} />

<h2>Uyga vazifa</h2>
<ol>
  <li>Vigenere shifrini o'zbek lotin alifbosi uchun moslashtiring: <code>o'</code>, <code>g'</code>, <code>sh</code>, <code>ch</code>, <code>ng</code> ni alohida harf deb hisoblang (alifbo 29 harf + tutuq belgisi).</li>
  <li>Kasiski testini realizatsiya qiling: shifrmatndagi takrorlanuvchi 3-harfli birikmalar orasidagi masofalarni toping va ularning EKUBini hisoblang.</li>
  <li>Esse (1 bet): «Nega Vigenere shifri bugun xavfsiz emas va zamonaviy shifrlar (AES) undan nimasi bilan farq qiladi?»</li>
</ol>

<style>
  .kicker { color: var(--primary); font-weight: 700; text-transform: uppercase; font-size: 0.82rem; letter-spacing: 0.05em; }
  .lead { font-size: 1.06rem; max-width: 70ch; }
  .formula { text-align: center; }
  .big { font-size: 1.25rem; margin: 0.3rem 0; }
  .step ol { padding-left: 1.2rem; margin: 0.4rem 0 0; }
  kbd { font-family: var(--mono); font-size: 0.85em; border: 1px solid var(--border); border-bottom-width: 2px; border-radius: 4px; padding: 0 0.3em; }
</style>
