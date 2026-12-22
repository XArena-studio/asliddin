// SAYT MA'LUMOTLARI: matn, ish yoki aloqani o'zgartirish uchun faqat shu faylni tahrirlang.
// Matnlar uch tilda, tartibi doim shunday: [o'zbekcha, ruscha, inglizcha].
// Hamma tilda bir xil bo'lsa, qavssiz yozsa ham bo'ladi: 'Nextgen'.

// Aloqa. Bo'sh qolgani saytda ko'rinmaydi.
const ALOQA = {
  telegram: 'UtaganovAsliddinUktamovch', // @ belgisiz
  telefon: '+998 90 245 21 03',
  instagram: '', // shaxsiy sahifangiz, @ belgisiz
  email: '',
};

// Sahifadagi umumiy matnlar.
const MATN = {
  sarlavha: ['Asliddin, video montajor', 'Asliddin, видеомонтажёр', 'Asliddin, video editor'],
  tavsif: [
    'Asliddin, video montajor: montaj, motion grafika, rang, ovoz va AI video. Tanlangan ishlar va aloqa.',
    'Asliddin, видеомонтажёр: монтаж, моушн-графика, цвет, звук и AI-видео. Избранные работы и контакты.',
    'Asliddin, video editor: editing, motion graphics, color, sound and AI video. Selected work and contact.'],

  bosh: ['Bosh', 'Старт', 'Start'],
  haqimda: ['Men haqimda', 'Обо мне', 'About'],
  ishlar: ['Ishlar', 'Работы', 'Work'],
  aloqa: ['Aloqa', 'Контакты', 'Contact'],
  aloqaTasma: ['Aloqa', 'Связь', 'Talk'], // pastdagi tasmada joy kam

  kirish: [
    'Video montajor. Reklama, dars, tadbir va reelslarga montaj, grafika, rang va AI sahnalar qilaman.',
    'Видеомонтажёр. Делаю монтаж, графику, цвет и сцены с AI для рекламы, уроков, мероприятий и рилсов.',
    'Video editor. I do editing, graphics, color and AI scenes for ads, lessons, events and reels.'],
  ishlarniKor: ['Ishlarni ko‘rish', 'Смотреть работы', 'See the work'],
  men: [
    'Tasmadagi har bir kadr o‘zim ishlagan videolardan. Boshidan oxirigacha bitta qo‘ldan:',
    'Каждый кадр на этой плёнке из моих видео. От начала до конца всё в одних руках:',
    'Every frame on this film comes from videos I worked on. One pair of hands, start to finish:'],
  chaqiriq: ['Videongiz bormi? Yozing.', 'Есть видео? Пишите.', 'Got footage? Let’s talk.'],
  iqtisodiyot: ['Iqtisodiyot fakulteti', 'Факультет экономики', 'Faculty of Economics'],
  nordik: ['Nordik Universiteti', 'Университет Nordik', 'Nordic University'],

  videoniKor: ['Videoni ko‘rish', 'Смотреть видео', 'Watch the video'],
  videolarniKor: ['{n} ta videoni ko‘rish', 'Смотреть {n} видео', 'Watch {n} videos'],
  oldingi: ['Oldingi', 'Назад', 'Previous'],
  keyingi: ['Keyingi', 'Дальше', 'Next'],
  yopish: ['Yopish', 'Закрыть', 'Close'],

  // ekranda ko'rinmaydi, ko'zi ojizlar uchun o'qib beriladi
  menyu: ['Asosiy', 'Главное меню', 'Main'],
  til: ['Til', 'Язык', 'Language'],
  yuklanmoqda: ['Yuklanmoqda', 'Загрузка', 'Loading'],
  tasma: ['Sayt tasmasi', 'Лента сайта', 'Site timeline'],
  kor: ['{nom}: ko‘rish', '{nom}: смотреть', '{nom}: watch'],
};

// Nimalar qilasiz. ish: bosilganda shu ishga olib boradi (pastdagi ro'yxatdagi lavha nomi).
const XIZMATLAR = [
  { nom: ['Montaj', 'Монтаж', 'Editing'], ish: 'bitiruv' },
  { nom: ['Grafika', 'Графика', 'Graphics'], ish: 'yer' },
  { nom: ['Motion grafika', 'Моушн-графика', 'Motion graphics'], ish: 'motion' },
  { nom: ['Rang', 'Цвет', 'Color'], ish: 'auditoriya' },
  { nom: ['Ovoz', 'Звук', 'Sound'], ish: 'maqsad' },
  { nom: ['AI video', 'AI-видео', 'AI video'], ish: 'ai' },
];

// Ishlar, saytdagi tartibda.
// lavha: lavhalar papkasidagi nom: maqsad.mp4 (tasmadagi ovozsiz klip, 16:9) va maqsad.jpg (birinchi rasm).
// qismlar: "Videoni ko'rish" bosilganda ochiladi. Ikki xil:
//   { nom, yt: 'YouTube kodi', bosh: 206 } (bosh: nechanchi soniyadan boshlansin, shart emas)
//   { nom, fayl: 'lavhalar/toliq dagi nom', ig: 'reels kodi', tik: true } (tik: vertikal video)
const ISHLAR = [
  { lavha: 'maqsad',
    nom: ['Oliy maqsad', 'Высшая цель', 'A Higher Goal'],
    tur: ['Reklama seriyasi', 'Рекламная серия', 'Ad series'],
    izoh: [
      'Universitet uchun uchta reklama. Instagram’da birgalikda 7 milliondan ortiq ko‘rilgan.',
      'Три ролика для университета. В Instagram вместе набрали больше 7 миллионов просмотров.',
      'Three ads for a university, with more than 7 million combined views on Instagram.'],
    qismlar: [
      { nom: ['1-rolik', 'Ролик 1', 'Ad 1'], fayl: 'maqsad-1', ig: 'DMKh9csIni4' },
      { nom: ['2-rolik', 'Ролик 2', 'Ad 2'], fayl: 'maqsad-2', ig: 'DL9vJIECnjL' },
      { nom: ['3-rolik', 'Ролик 3', 'Ad 3'], fayl: 'maqsad-3', ig: 'DMAWJ44i_UK' },
    ] },
  { lavha: 'fin',
    nom: ['5 million fin, 40 million o‘zbek', '5 млн финнов, 40 млн узбеков', '5 million Finns, 40 million Uzbeks'],
    tur: ['Motion grafika', 'Моушн-графика', 'Motion graphics'],
    izoh: [
      'Ikki davlat boyligini solishtirgan dars: globus, xarita va hisoblagichlar.',
      'Урок, где сравнивают богатство двух стран: глобус, карта и счётчики.',
      'A lesson comparing the wealth of two countries, with a globe, maps and counters.'],
    qismlar: [{ nom: ['To‘liq dars', 'Полный урок', 'Full lesson'], yt: '3_7kKqo6yKk' }] },
  { lavha: 'auditoriya',
    nom: ['Auditoriya', 'Аудитория', 'The Lecture Hall'],
    tur: ['Rang va montaj', 'Цвет и монтаж', 'Color and edit'],
    izoh: [
      'Talabalar hayoti haqida to‘rt qismli mini-serial, sovuq ko‘k-yashil rangda.',
      'Мини-сериал о студенческой жизни в четырёх частях, в холодных сине-зелёных тонах.',
      'A four-part mini-series about student life, graded in a cold blue-green.'],
    qismlar: [
      { nom: ['1-qism', 'Часть 1', 'Part 1'], fayl: 'auditoriya-1', ig: 'DVBoAGDCPyu', tik: true },
      { nom: ['2-qism', 'Часть 2', 'Part 2'], fayl: 'auditoriya-2', ig: 'DVGn38UiP_R', tik: true },
      { nom: ['3-qism', 'Часть 3', 'Part 3'], fayl: 'auditoriya-3', ig: 'DVLzP5CCM32', tik: true },
      { nom: ['4-qism', 'Часть 4', 'Part 4'], fayl: 'auditoriya-4', ig: 'DVQ8MDiiOma', tik: true },
    ] },
  { lavha: 'ai',
    nom: ['Suratga olib bo‘lmaydigan sahnalar', 'Сцены, которые нельзя снять', 'Scenes no camera can shoot'],
    tur: ['AI video', 'AI-видео', 'AI video'],
    izoh: [
      'Amir Temur qo‘shini, eski avtozavod, inqiroz kechasi: dars va podkastlar uchun.',
      'Войско Амира Темура, старый автозавод, ночь кризиса: для уроков и подкастов.',
      'Amir Temur’s army, an old car factory, a night of crisis: made for lessons and podcasts.'],
    qismlar: [
      { nom: ['Temuriylar', 'Темуриды', 'The Timurids'], fayl: 'temuriylar', ig: 'Dd39gsFozo-', tik: true },
      { nom: ['GM omborxonalari', 'Склады GM', 'GM warehouses'], yt: 'yTB1SZSeZTA', bosh: 206 },
      { nom: ['Davlat qarzi', 'Госдолг', 'National debt'], yt: 'pgoeP6hkHdY', bosh: 464 },
    ] },
  { lavha: 'motion',
    nom: ['Jonlangan grafika', 'Ожившая графика', 'Graphics come alive'],
    tur: ['Motion reels', 'Моушн-рилсы', 'Motion reels'],
    izoh: [
      'Taqvim, tungi kampus va talabalar klublari haqida chizilgan reelslar.',
      'Рисованные рилсы про календарь, ночной кампус и студенческие клубы.',
      'Illustrated reels about the calendar, the campus at night and student clubs.'],
    qismlar: [
      { nom: ['Qishki ta’til', 'Зимние каникулы', 'Winter break'], fayl: 'qishki-tatil', ig: 'DhC3qDCvMON', tik: true },
      { nom: ['Almashinuv', 'Обмен', 'Exchange'], fayl: 'almashinuv', ig: 'DeLugoVoMZG', tik: true },
      { nom: 'Nextgen', fayl: 'nextgen', ig: 'DeeBNCIoTDZ', tik: true },
      { nom: 'Unify', fayl: 'unify', ig: 'DeeCuv-IW7C', tik: true },
    ] },
  { lavha: 'bitiruv',
    nom: ['Bitiruvchi-2026', 'Выпускник-2026', 'Class of 2026'],
    tur: ['Tadbir filmi', 'Фильм о событии', 'Event film'],
    izoh: [
      'Bitiruv marosimi: quyuq rang, tez montaj.',
      'Выпускная церемония: насыщенный цвет, быстрый монтаж.',
      'A graduation ceremony in deep color, cut fast.'],
    qismlar: [{ nom: ['To‘liq film', 'Полный фильм', 'Full film'], yt: 'yNnExOu59SE' }] },
  { lavha: 'yer',
    nom: ['Aholi ko‘paysa, Yer yetarmikan?', 'Хватит ли Земли на всех?', 'Is there enough Earth for everyone?'],
    tur: ['Motion grafika', 'Моушн-графика', 'Motion graphics'],
    izoh: [
      'Aylanayotgan globusda Yer aholisi 1 milliarddan 8 milliardga yetadi.',
      'На вращающемся глобусе население Земли растёт с 1 до 8 миллиардов.',
      'On a spinning globe, the population grows from 1 billion to 8 billion.'],
    qismlar: [{ nom: ['To‘liq dars', 'Полный урок', 'Full lesson'], yt: '5RtDtanHD4s' }] },
  { lavha: 'oila',
    nom: ['Dasturxon atrofidagi suhbat', 'Разговор за дастарханом', 'Talk around the table'],
    tur: ['Qisqa reklamalar', 'Короткая реклама', 'Short ads'],
    izoh: [
      'Oila, ota va o‘g‘il, o‘qituvchi: to‘rtta kichik hikoya. Matn gap bilan birga yuradi.',
      'Семья, отец и сын, учитель: четыре маленькие истории. Текст идёт вместе с речью.',
      'A family, a father and son, a teacher: four small stories. The text moves with the speech.'],
    qismlar: [
      { nom: ['Magistratura', 'Магистратура', 'Master’s degree'], fayl: 'magistratura', ig: 'DcdvNmLIC3e', tik: true },
      { nom: ['Ota va o‘g‘il', 'Отец и сын', 'Father and son'], fayl: 'ota-ogil', ig: 'DcjEFUOI5B2', tik: true },
      { nom: ['Huquqshunos', 'Юрист', 'Lawyer'], fayl: 'huquqshunos', ig: 'DcoT-PkI-XA', tik: true },
      { nom: ['O‘qituvchi', 'Учитель', 'Teacher'], fayl: 'oqituvchi', ig: 'DcZdnK2o5o9', tik: true },
    ] },
  { lavha: 'orient',
    nom: 'Orientation Week',
    tur: ['Tadbir va rang', 'Событие и цвет', 'Event and color'],
    izoh: [
      'Birinchi kurslar uchun “Kalmar o‘yini”: qizil va yashil to‘qnashuvi.',
      '«Игра в кальмара» для первокурсников: столкновение красного и зелёного.',
      'A “Squid Game” for first-year students: red against green.'],
    qismlar: [{ nom: ['To‘liq film', 'Полный фильм', 'Full film'], yt: 'K4ZD0u_o5EY', bosh: 320 }] },
  { lavha: 'intervyu',
    nom: ['2 marta Amerikaga o‘qishga bordim', 'Дважды на учёбу в Америку', 'I went to study in America twice'],
    tur: ['Intervyu', 'Интервью', 'Interview'],
    izoh: [
      'Ikki Amerika universitetida o‘qigan talabaning hikoyasi, 17 daqiqa.',
      'История учёбы в двух американских университетах, 17 минут.',
      'A student’s story of two American universities, 17 minutes.'],
    qismlar: [{ nom: ['To‘liq intervyu', 'Полное интервью', 'Full interview'], yt: 'EJ12OymJit8' }] },
];
