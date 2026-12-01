// Amaliy mashg'ulotlar ro'yxati. Har bir dars alohida yuklanadi (lazy) — trafik tejaladi.
export const lessons = [
  { n: 1, title: "Kriptografiyaning roli, qo'llanish sohalari", short: 'Roli va qo\'llanishi', load: () => import('./a1/Lesson.svelte'), tasks: () => import('./a1/tasks.js'), ready: true },
  { n: 2, title: 'Kriptologiya asoslari', short: 'Kriptologiya asoslari', load: () => import('./a2/Lesson.svelte'), tasks: () => import('./a2/tasks.js'), ready: true },
  { n: 3, title: "Klassik shifrlash algoritmlarini (Sezar, Vigenere) dasturiy ta'minotda realizatsiya qilish", short: 'Sezar va Vigenere', load: () => import('./a3/Lesson.svelte'), tasks: () => import('./a3/tasks.js'), ready: true },
  { n: 4, title: "Diffie-Hellman kalit almashinuv protokoli. RSA algoritmi asosida shifrlash va deshifrlash", short: 'Diffie-Hellman va RSA', ready: false },
  { n: 5, title: "SHA-256 va MD5 xesh funksiyalarining amaliy qo'llanilishi va kolliziyalar tahlili", short: 'SHA-256 va MD5', ready: false },
  { n: 6, title: 'Raqamli imzo yaratish va tekshirish (OpenSSL)', short: 'Raqamli imzo', ready: false }
];

export const lectures = [
  "Kirish. Kriptografiyaning asosiy tushunchalari, tarixi va ahamiyati",
  'Simmetrik shifrlash algoritmlariga kirish',
  'Ochiq kalitli kriptografiyaga kirish',
  'Xesh funksiyalari',
  'Raqamli imzolar',
  'Kriptografik protokollar'
];
