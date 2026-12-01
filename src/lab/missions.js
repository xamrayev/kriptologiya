// «Deshifrlash ustaxonasi» topshiriqlari: qadimiy va tarixiy uslubdagi shifrlangan xatlar.
// Shifrmatnlar ochiq matndan shu yerda hosil qilinadi — shuning uchun doim to'g'ri.
import { caesar, vigenere } from '../lib/classic.js';
import { atbash, scytaleEncrypt } from './tools.js';

const letters = (s) => s.toUpperCase().replace(/[^A-Z]/g, '');
const groups5 = (s) => letters(s).match(/.{1,5}/g).join(' ');
const rev = (s) => [...s].reverse().join('');
function subEncrypt(s, key) {
  return [...s.toUpperCase()].map((c) => (c >= 'A' && c <= 'Z' ? key[c.charCodeAt(0) - 65] : c)).join('');
}

export const UZ_SAMPLE =
  "O'zbekiston markaziy Osiyoda joylashgan qadimiy madaniyat o'lkasi. Samarqand, Buxoro va Xiva shaharlari Buyuk ipak yo'lida savdo va ilm markazi bo'lgan. " +
  "Bu yerda yashagan olimlar matematika, astronomiya va tibbiyot sohalarida katta kashfiyotlar qilganlar. Al-Xorazmiy algebra faniga asos solgan, uning nomidan algoritm so'zi kelib chiqqan. " +
  "Mirzo Ulug'bek rasadxonasida yulduzlar jadvali tuzilgan. Bugungi kunda yoshlar zamonaviy texnologiyalar va axborot xavfsizligini o'rganmoqdalar.";

const P1 = "Legion tong otganda shimoliy darvozadan hujum qiladi. Qal'a himoyachilarini ogohlantirmang. Gaul qabilalari ittifoqchimiz emas.";
const P2 = "Haqiqat qum ostida yashiringan. Uni faqat sabr bilan qidirgan topadi. Bu o'ramni begona ko'zlardan saqla.";
const P3 = "Fors qoshini dengiz boyidan keladi kemalarni tayyorlang va dovonni uch yuz jangchi bilan yoping";
const P4 = "Uchish mashinasining qanotlari qush qanotiga o'xshash bo'lishi kerak. Odam o'z kuchi bilan havoga ko'tarila olmaydi, unga shamol yordam beradi.";
const P5 =
  'The treasure lies buried beneath the old oak tree on the northern hill. Walk fifty paces east from the stone well, then thirty paces south toward the river. ' +
  'Dig at the place where the shadow of the tallest branch falls at noon. Tell no one of this letter, for there are those who would kill to possess the gold that is hidden there.';
const P6 =
  'General, the enemy has moved three regiments to the eastern bank of the river during the night. Our scouts report that their supply wagons are stuck in the mud near the old mill and cannot move before the rain stops. ' +
  'If we attack at first light we can cut the road between their camp and the bridge. I request two companies of cavalry and as many cannons as can be spared. ' +
  'Burn this message after reading it, because the enemy has spies in every village along the valley and our previous letters were intercepted. Send your answer with the same rider before tomorrow evening.';
const P7 =
  'In the city of Samarkand the astronomer prince built a great observatory with a giant marble sextant cut deep into the hill. His scholars measured the length of the year with an error of less than one minute ' +
  'and recorded the positions of more than a thousand stars. Their catalogue was copied by hand and carried to distant libraries, where it remained the most accurate star table for nearly two centuries. ' +
  'Keep this knowledge safe and pass it to those who love the sky.';

const SUB_KEY = 'QWERTYUIOPASDFGHJKLZXCVBNM';
const P3L = letters(P3);
const P3pad = P3L + 'X'.repeat((4 - (P3L.length % 4)) % 4);

export const missions = [
  {
    id: 'lab-m1', n: 1, icon: '🏛️', level: 1, era: 'Mil. av. 58-yil', place: 'Galliya, Rim legioni lageri',
    title: 'Sezarning buyrug\'i',
    story: "Arxeologlar Rim legioni lageri qoldiqlaridan sopol parchasiga yozilgan xabar topdi. Tarixchilarning aytishicha, Yuliy Sezar o'z sarkardalariga xabarlarni harflarni bir xil miqdorga surib yozgan.",
    lang: 'uz', plain: P1, cipher: caesar(P1, 3).toUpperCase(), material: 'ostracon',
    hints: ["Sezar g'ildiragi asbobini qo'shing va siljishni o'zgartirib ko'ring.", "«Barcha siljishlar» lupasi 26 ta variantni birdaniga ko'rsatadi.", 'Sezar o\'zi eng ko\'p 3 ta siljishni ishlatgan.'],
    solution: [{ tool: 'caesar', params: { k: 3 } }]
  },
  {
    id: 'lab-m2', n: 2, icon: '📜', level: 1, era: 'Mil. av. I asr', place: "O'lik dengiz bo'yidagi g'or",
    title: "Qumdagi o'ram",
    story: "Cho'pon g'ordan sopol ko'zada saqlangan pergament o'ramini topdi. Matn so'zlarga bo'lingan, ammo o'qib bo'lmaydi. Qadimiy kotiblar alifboni «ko'zgudek» aylantirish usulini bilishgan.",
    lang: 'uz', plain: P2, cipher: atbash(P2).toUpperCase(), material: 'scroll',
    hints: ['Sezar siljishlarining birortasi ham ma\'no bermaydi — demak bu siljish emas.', "Alifboning birinchi harfi oxirgisiga almashgan bo'lishi mumkin: A↔Z.", "Atbash oynasi asbobini qo'shing."],
    solution: [{ tool: 'atbash', params: {} }]
  },
  {
    id: 'lab-m3', n: 3, icon: '🛡️', level: 2, era: 'Mil. av. 480-yil', place: 'Sparta',
    title: 'Spartalik chopar lentasi',
    story: "Chopar kamariga o'ralgan charm lentada harflar tartibsiz yozilgan. Harflarning o'zi to'g'ri — faqat o'rni almashgan. Spartaliklar lentani ma'lum yo'g'onlikdagi tayoqqa — skitalaga o'rab yozishgan.",
    lang: 'uz', plain: P3, cipher: groups5(scytaleEncrypt(P3pad, 4)), material: 'leather',
    hints: ["Chastota lupasini qo'shing: harflar chastotasi oddiy o'zbekcha matnga o'xshaydimi? Demak bu o'rin almashtirish.", "Avval 🧹 Tozalash bilan guruhlash bo'shliqlarini olib tashlang.", "Skitala tayoqchasi asbobida n = 2, 3, 4, … ni sinab ko'ring."],
    solution: [{ tool: 'strip', params: {} }, { tool: 'scytale', params: { n: 4 } }]
  },
  {
    id: 'lab-m4', n: 4, icon: '🪶', level: 3, era: '1490-yillar', place: 'Milan, ustaxona',
    title: 'Ixtirochining kundaligi',
    story: "Qadimiy kundalikdan bir sahifa. Muallif o'z yozuvlarini ko'zguda o'qiladigan qilib yozgan, ammo bu sahifani yanada himoyalash uchun harflarni ham surgan. Ikki asbobni ketma-ket qo'llash kerak bo'ladi.",
    lang: 'uz', plain: P4, cipher: rev(caesar(P4, 7)).toUpperCase(), material: 'paper',
    hints: ["Matn oxiridagi nuqta boshida turibdi — bu nimani anglatadi?", "Avval 🪞 Ko'zgu, keyin 🎡 Sezar g'ildiragi.", 'Siljish haftadagi kunlar soniga teng.'],
    solution: [{ tool: 'reverse', params: {} }, { tool: 'caesar', params: { k: 7 } }]
  },
  {
    id: 'lab-m5', n: 5, icon: '🐞', level: 4, era: '1843-yil', place: 'Sallivan oroli',
    title: "Oltin qo'ng'iz xaritasi",
    story: "Eski pergamentda xazina haqida inglizcha xat. Har bir harf boshqa harfga almashtirilgan, lekin so'zlar orasidagi bo'shliqlar saqlangan. Siljish ham, Atbash ham yordam bermaydi — 26! ≈ 4·10²⁶ ta kalit! Kriptoanalitik qurollari: chastota va so'z shakllari.",
    lang: 'en', plain: P5, cipher: subEncrypt(P5, SUB_KEY), material: 'parchment',
    hints: [
      "Chastota lupasi: eng ko'p uchragan harf, ehtimol, E; keyin T, A, O.",
      "Tez-tez uchraydigan 3 harfli so'z — THE. Uni toping va T, H, E ni joylashtiring.",
      "Bir harfli so'zlar — A yoki I. Oxiridagi «·» lar qolgan harflarni ko'rsatadi.",
      "Almashtirish jadvalida «Chastota bo'yicha taxmin» tugmasi qo'pol boshlang'ich jadval beradi — so'ng qo'lda tuzating."
    ],
    solution: [{ tool: 'substitution', params: { map: Object.fromEntries([...SUB_KEY].map((c, i) => [c, String.fromCharCode(65 + i)])) } }]
  },
  {
    id: 'lab-m6', n: 6, icon: '✉️', level: 4, era: '1863-yil', place: "Fuqarolar urushi, shtab chodiri",
    title: 'Ushlangan harbiy maktub',
    story: "Chopardan ushlab olingan maktub 5 harfli guruhlar bilan yozilgan. Razvedka bilishicha, dushman «buzib bo'lmas» Vigenere diskidan foydalanadi. Kalit noma'lum — uni statistikadan tiklang.",
    lang: 'en', plain: P6, cipher: groups5(vigenere(P6, 'FREEDOM')), material: 'paper',
    hints: [
      "📊 Moslik indeksi: qaysi L da qiymat 0.066 ga sakraydi? Yoki 📏 Kasiski testi masofalarining umumiy bo'luvchisi.",
      "🧩 Ustunlar tahlilida L ni o'rnating — har ustun uchun eng ehtimolli kalit harfi chiqadi.",
      "Taklif qilingan kalitni «Vigenere diskiga yuborish» tugmasi bilan zanjirga qo'shing.",
      "Kalit — ozodlikni anglatuvchi inglizcha so'z."
    ],
    solution: [{ tool: 'vigenere', params: { key: 'FREEDOM' } }]
  },
  {
    id: 'lab-m7', n: 7, icon: '🔭', level: 5, era: '1440-yillar', place: 'Samarqand, rasadxona',
    title: "Rasadxonaning yashirin sahifasi",
    story: "Rasadxona kutubxonasidan qolgan deb taxmin qilingan inglizcha tarjima-qo'lyozma. Sahifa ikki marta himoyalangan: kotib avval Vigenere bilan shifrlagan, so'ng butun matnni ko'zgu yozuvida ko'chirgan. Kalit — rasadxona asoschisining ismi.",
    lang: 'en', plain: P7, cipher: rev(vigenere(P7, 'ULUGBEK')).toUpperCase(), material: 'parchment',
    hints: [
      "Shifrlash tartibi: Vigenere → ko'zgu. Deshifrlash teskari tartibda bo'ladi!",
      "Avval 🪞 Ko'zgu, keyin uning natijasiga 📊 Moslik indeksi va 🧩 Ustunlar tahlili.",
      "Kalit 7 harfli (ingliz yozuvida: U-L-U-G-B-E-K)."
    ],
    solution: [{ tool: 'reverse', params: {} }, { tool: 'vigenere', params: { key: 'ULUGBEK' } }]
  }
];

export const normLetters = letters;
