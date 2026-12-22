// SAYT MA'LUMOTLARI: matn, ish yoki aloqani o'zgartirish uchun faqat shu faylni tahrirlang.

// Aloqa. Bo'sh qolgani saytda ko'rinmaydi.
const ALOQA = {
  telegram: 'UtaganovAsliddinUktamovch', // @ belgisiz
  telefon: '+998 90 245 21 03',
  instagram: '', // shaxsiy sahifangiz, @ belgisiz
  email: '',
};

// Nimalar qilasiz. ish: bosilganda shu ishga olib boradi (pastdagi ro'yxatdagi lavha nomi).
const XIZMATLAR = [
  { nom: 'Montaj', ish: 'bitiruv' },
  { nom: 'Grafika', ish: 'yer' },
  { nom: 'Motion grafika', ish: 'motion' },
  { nom: 'Rang', ish: 'auditoriya' },
  { nom: 'Ovoz', ish: 'maqsad' },
  { nom: 'AI video', ish: 'ai' },
];

// Ishlar, saytdagi tartibda.
// lavha: lavhalar papkasidagi nom: maqsad.mp4 (tasmadagi ovozsiz klip, 16:9) va maqsad.jpg (birinchi rasm).
// qismlar: "Videoni ko'rish" bosilganda ochiladi. Ikki xil:
//   { nom, yt: 'YouTube kodi', bosh: 206 } (bosh: nechanchi soniyadan boshlansin, shart emas)
//   { nom, fayl: 'lavhalar/toliq dagi nom', ig: 'reels kodi', tik: true } (tik: vertikal video)
const ISHLAR = [
  { lavha: 'maqsad', nom: 'Oliy maqsad', tur: 'Reklama seriyasi',
    izoh: 'Universitet uchun uchta reklama. Instagram’da birgalikda 7 milliondan ortiq ko‘rilgan.',
    qismlar: [
      { nom: '1-rolik', fayl: 'maqsad-1', ig: 'DMKh9csIni4' },
      { nom: '2-rolik', fayl: 'maqsad-2', ig: 'DL9vJIECnjL' },
      { nom: '3-rolik', fayl: 'maqsad-3', ig: 'DMAWJ44i_UK' },
    ] },
  { lavha: 'fin', nom: '5 million fin, 40 million o‘zbek', tur: 'Motion grafika',
    izoh: 'Ikki davlat boyligini solishtirgan dars: globus, xarita va hisoblagichlar.',
    qismlar: [{ nom: 'To‘liq dars', yt: '3_7kKqo6yKk' }] },
  { lavha: 'auditoriya', nom: 'Auditoriya', tur: 'Rang va montaj',
    izoh: 'Talabalar hayoti haqida to‘rt qismli mini-serial, sovuq ko‘k-yashil rangda.',
    qismlar: [
      { nom: '1-qism', fayl: 'auditoriya-1', ig: 'DVBoAGDCPyu', tik: true },
      { nom: '2-qism', fayl: 'auditoriya-2', ig: 'DVGn38UiP_R', tik: true },
      { nom: '3-qism', fayl: 'auditoriya-3', ig: 'DVLzP5CCM32', tik: true },
      { nom: '4-qism', fayl: 'auditoriya-4', ig: 'DVQ8MDiiOma', tik: true },
    ] },
  { lavha: 'ai', nom: 'Suratga olib bo‘lmaydigan sahnalar', tur: 'AI video',
    izoh: 'Amir Temur qo‘shini, eski avtozavod, inqiroz kechasi: dars va podkastlar uchun.',
    qismlar: [
      { nom: 'Temuriylar', fayl: 'temuriylar', ig: 'Dd39gsFozo-', tik: true },
      { nom: 'GM omborxonalari', yt: 'yTB1SZSeZTA', bosh: 206 },
      { nom: 'Davlat qarzi', yt: 'pgoeP6hkHdY', bosh: 464 },
    ] },
  { lavha: 'motion', nom: 'Jonlangan grafika', tur: 'Motion reels',
    izoh: 'Taqvim, tungi kampus va talabalar klublari haqida chizilgan reelslar.',
    qismlar: [
      { nom: 'Qishki ta’til', fayl: 'qishki-tatil', ig: 'DhC3qDCvMON', tik: true },
      { nom: 'Almashinuv', fayl: 'almashinuv', ig: 'DeLugoVoMZG', tik: true },
      { nom: 'Nextgen', fayl: 'nextgen', ig: 'DeeBNCIoTDZ', tik: true },
      { nom: 'Unify', fayl: 'unify', ig: 'DeeCuv-IW7C', tik: true },
    ] },
  { lavha: 'bitiruv', nom: 'Bitiruvchi-2026', tur: 'Tadbir filmi',
    izoh: 'Bitiruv marosimi: quyuq rang, tez montaj.',
    qismlar: [{ nom: 'To‘liq film', yt: 'yNnExOu59SE' }] },
  { lavha: 'yer', nom: 'Aholi ko‘paysa, Yer yetarmikan?', tur: 'Motion grafika',
    izoh: 'Aylanayotgan globusda Yer aholisi 1 milliarddan 8 milliardga yetadi.',
    qismlar: [{ nom: 'To‘liq dars', yt: '5RtDtanHD4s' }] },
  { lavha: 'oila', nom: 'Dasturxon atrofidagi suhbat', tur: 'Qisqa reklamalar',
    izoh: 'Oila, ota va o‘g‘il, o‘qituvchi: to‘rtta kichik hikoya. Matn gap bilan birga yuradi.',
    qismlar: [
      { nom: 'Magistratura', fayl: 'magistratura', ig: 'DcdvNmLIC3e', tik: true },
      { nom: 'Ota va o‘g‘il', fayl: 'ota-ogil', ig: 'DcjEFUOI5B2', tik: true },
      { nom: 'Huquqshunos', fayl: 'huquqshunos', ig: 'DcoT-PkI-XA', tik: true },
      { nom: 'O‘qituvchi', fayl: 'oqituvchi', ig: 'DcZdnK2o5o9', tik: true },
    ] },
  { lavha: 'orient', nom: 'Orientation Week', tur: 'Tadbir va rang',
    izoh: 'Birinchi kurslar uchun “Kalmar o‘yini”: qizil va yashil to‘qnashuvi.',
    qismlar: [{ nom: 'To‘liq film', yt: 'K4ZD0u_o5EY', bosh: 320 }] },
  { lavha: 'intervyu', nom: '2 marta Amerikaga o‘qishga bordim', tur: 'Intervyu',
    izoh: 'Ikki Amerika universitetida o‘qigan talabaning hikoyasi, 17 daqiqa.',
    qismlar: [{ nom: 'To‘liq intervyu', yt: 'EJ12OymJit8' }] },
];
