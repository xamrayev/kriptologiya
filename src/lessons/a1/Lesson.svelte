<script>
  import LessonPlan from '../../components/LessonPlan.svelte';
  import Note from '../../components/Note.svelte';
  import CodeRunner from '../../components/CodeRunner.svelte';
  import Task from '../../components/Task.svelte';
  import Quiz from '../../components/Quiz.svelte';
  import Toc from '../../components/Toc.svelte';
  import CryptoScheme from '../../components/CryptoScheme.svelte';
  import Services from './Services.svelte';
  import ChannelSim from './ChannelSim.svelte';
  import Areas from './Areas.svelte';
  import { tasks, quiz, example } from './tasks.js';

  const stages = [
    { name: 'Tashkiliy qism', min: 5, teacher: "Davomat. Mavzu, maqsad. Ilovani ochish va Python muhitini yuklashni boshlash (fonda yuklanadi).", student: 'Ilovani ochadi, «Python muhitini yuklab olish» tugmasini bosadi.' },
    { name: 'Motivatsiya: «Bugun necha marta kriptografiya ishlatdingiz?»', min: 10, teacher: "Talabalar bilan birga ro'yxat tuzish: telefon qulfi, Telegram, Click/Payme, Wi-Fi, ERI… «Qo'llanish sohalari» kartalarini ko'rsatish.", student: "Misollar keltiradi, kartalarni ochib, mexanizmlar bilan tanishadi." },
    { name: 'Xavfsizlik xizmatlari', min: 12, teacher: "CIA uchligi + autentifikatsiya va rad etib bo'lmaslik. Har bir xizmatga tahdid va mexanizmni moslashtirish.", student: "Jadvalni daftarga to'ldiradi: xizmat → tahdid → mexanizm." },
    { name: 'Rolli o\'yin: Alisa, Bobur, Eva', min: 10, teacher: "3 talabani chaqirib rollarni taqsimlash; simulyatorda 6 ta holatni ko'rsatish (himoyasiz/shifr/shifr+MAC × tinglash/o'zgartirish).", student: "Har holatda natijani bashorat qiladi, so'ng tekshiradi." },
    { name: 'Namunaviy ish', min: 10, teacher: "Namunaviy kodni bosqichma-bosqich ishga tushirish: hashlib, base64, secrets, hmac.", student: 'Kodni ishga tushiradi va o\'zgartiradi.' },
    { name: 'Mustaqil topshiriqlar', min: 28, teacher: "1–3 majburiy, 4–5 qo'shimcha ball uchun. Aylanib yurib yordam berish.", student: 'Topshiriqlarni bajaradi va avtomatik tekshiradi.' },
    { name: 'Yakun', min: 5, teacher: 'Nazorat testi, hisobot fayllarini yig\'ish.', student: 'Testni yechadi, hisobotni topshiradi.' }
  ];
  const toc = [['roli', 'Kriptografiya roli'], ['xizmatlar', 'Xavfsizlik xizmatlari'], ['sxema', 'Ishlash sxemasi'], ['simulyator', 'Alisa–Bobur–Eva'], ['sohalar', "Qo'llanish sohalari"], ['namuna', 'Namunaviy ish'], ['topshiriqlar', 'Topshiriqlar'], ['test', 'Nazorat savollari']];
</script>

<div class="kicker">1-amaliy mashg'ulot · 2 soat</div>
<h1>Kriptografiyaning roli va qo'llanish sohalari</h1>
<p class="lead">Kriptografiya — bu faqat «shifrlash» emas. Bugun u bank to'lovlari, messenjerlar, davlat xizmatlari va internetning asosiy himoya qatlami. Ushbu mashg'ulotda kriptografiya <b>qanday xizmatlarni</b> taqdim etishini ko'ramiz va ularni Python standart kutubxonasi bilan amalda sinaymiz.</p>

<LessonPlan
  {stages}
  goal="Axborot xavfsizligini ta'minlashda kriptografiyaning rolini, asosiy xavfsizlik xizmatlarini va ularning kundalik hayotdagi qo'llanilishini o'rganish; Python standart kutubxonasi (hashlib, hmac, secrets, base64) bilan amaliy ko'nikma hosil qilish."
  outcomes={["kodlash, xeshlash va shifrlash farqini tushuntiradi;", "maxfiylik, yaxlitlik, autentifikatsiya, rad etib bo'lmaslik xizmatlariga mos mexanizmni tanlaydi;", "SHA-256 bilan yaxlitlikni, HMAC bilan autentifikatsiyani dasturda tekshiradi;", "parollarni tuzli xesh bilan xavfsiz saqlaydi."]}
  tools="kompyuter (brauzer), proyektor, ushbu virtual laboratoriya."
/>
<Toc items={toc} />

<h2 id="roli">1. Kriptografiya nima va nega kerak?</h2>
<p><b>Kriptografiya</b> (yunoncha <i>kryptós</i> — yashirin, <i>gráphō</i> — yozaman) — axborotni ruxsatsiz o'qish, o'zgartirish va soxtalashtirishdan matematik usullar bilan himoya qilish fani. Uning vazifasi ochiq (ishonchsiz) kanal — internet, radio, pochta — orqali <b>xavfsiz</b> aloqani ta'minlash.</p>
<div class="grid">
  <div class="card"><b>📜 Qadimda</b><p class="small">Sezar shifri, Sparta skitalasi — faqat harbiy va diplomatik sirlar uchun.</p></div>
  <div class="card"><b>⚙️ XX asr</b><p class="small">«Enigma» mashinasi, Shennon nazariyasi (1949) — kriptografiya fanga aylandi.</p></div>
  <div class="card"><b>🌐 Bugun</b><p class="small">Ochiq kalitli kriptografiya (1976), AES (2001) — har bir smartfonda kuniga minglab kriptografik amallar.</p></div>
</div>
<Note kind="key" title="Uch tushunchani farqlang">
  <p><b>Kodlash</b> (Base64, UTF-8) — ko'rinishni o'zgartirish, kalit yo'q, xavfsizlik yo'q. <b>Xeshlash</b> (SHA-256) — bir tomonlama «barmoq izi», qaytarib bo'lmaydi. <b>Shifrlash</b> (AES) — kalit bilan qaytariladigan o'zgartirish, maxfiylik beradi.</p>
</Note>

<h2 id="xizmatlar">2. Vizual: xavfsizlik xizmatlari</h2>
<p>Xizmatni tanlang — unga qanday tahdid qarshi turishi va qaysi kriptografik mexanizm uni ta'minlashini ko'ring.</p>
<Services />

<h2 id="sxema">3. Ishlash uslubi: umumiy shifrlash sxemasi</h2>
<CryptoScheme />

<h2 id="simulyator">4. Simulyator: Alisa, Bobur va Eva</h2>
<p>Alisa Boburga xabar yuboradi, Eva esa kanalni nazorat qiladi. Himoya turi va Eva harakatini tanlab, natijani <b>avval bashorat qiling</b>, keyin «Yuborish» ni bosing.</p>
<ChannelSim />
<Note kind="teacher" title="Rolli o'yin bo'yicha savollar">
  <p>1) «Shifrlash» + «O'zgartiradi»: nega Bobur buzilganini sezmadi? → shifrlash yaxlitlikni bermaydi. 2) Nega MAC uchun Bobur ham kalitni bilishi kerak? 3) Agar Eva eski to'g'ri paketni qayta yuborsa-chi? (takroriy hujum — yechim: vaqt belgisi/nonce; bu 6-ma'ruzadagi protokollar mavzusi).</p>
</Note>

<h2 id="sohalar">5. Qo'llanish sohalari</h2>
<p>Kartani bosing — tafsilotlar ochiladi.</p>
<Areas />

<h2 id="namuna">6. Namunaviy amaliy ish</h2>
<p>O'qituvchi bilan birga bajariladi. Kod faqat Python <b>standart kutubxonasini</b> ishlatadi — hech narsa o'rnatish shart emas.</p>
<CodeRunner id="a1-example" code={example} rows={22} />

<Note kind="info" title="Qo'shimcha (ixtiyoriy): professional kutubxona">
  <p>Haqiqiy loyihalarda <code>cryptography</code> kutubxonasi ishlatiladi. U brauzerda ham ishlaydi: kodda <code>import</code> qilinganda avtomatik yuklanadi (~2 MB, bir marta, keyin keshdan). Sekin internetda bu qismni o'tkazib yuborish mumkin.</p>
</Note>
<CodeRunner id="a1-extra" rows={9} code={`from cryptography.fernet import Fernet   # birinchi ishga tushirishda yuklanadi

kalit = Fernet.generate_key()            # AES-128-CBC + HMAC-SHA256
f = Fernet(kalit)
token = f.encrypt("Maxfiy hujjat №17".encode())
print("Kalit :", kalit.decode())
print("Token :", token.decode()[:60], "...")
print("Ochiq :", f.decrypt(token).decode())
`} />

<h2 id="topshiriqlar">7. Amaliy topshiriqlar</h2>
<p>Topshiriqlar qiyinlashib boradi: kodlash → yaxlitlik → maxfiylik → autentifikatsiya → to'liq tizim.</p>
{#each tasks as t (t.id)}<Task task={t} />{/each}

<h2 id="test">8. Nazorat savollari</h2>
<Quiz id="a1" items={quiz} />

<h2>Uyga vazifa</h2>
<ol>
  <li>O'z telefoningizda kriptografiya ishlatiladigan 10 ta holatni yozing va har biri uchun xavfsizlik xizmatini ko'rsating.</li>
  <li><code>hashlib</code> bilan papkadagi barcha fayllarning SHA-256 ro'yxatini tuzadigan va keyinchalik o'zgargan fayllarni aniqlaydigan dastur yozing.</li>
  <li>O'zbekistonda elektron raqamli imzo (ERI) qanday olinadi va qayerlarda ishlatiladi — qisqa referat (1 bet).</li>
</ol>

<style>
  .kicker { color: var(--primary); font-weight: 700; text-transform: uppercase; font-size: 0.82rem; letter-spacing: 0.05em; }
  .lead { font-size: 1.06rem; max-width: 70ch; }
  .small { font-size: 0.88rem; }
</style>
