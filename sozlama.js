// Vidjet sozlamalari ro‘yxati (DOM’siz, testli). Oynacha shu ro‘yxatdan chiziladi: yangi sozlama uchun oynacha kodi o‘zgarmaydi.
// tur: tanlov (bir qatorli tugmalar), ochirgich, shahar. shart: shu sozlama hozir ma’noga ega bo‘lgandagina ko‘rinadi.
import { zonaYaroqli } from './shaharlar.js'
import { t } from './til.js'
import { standartBirlik } from './vidjetlar/ob-havo-manba.js'

/** [to‘q fonda, och fonda, “rangli” materialning yuqorisi, pasti] */
export const RANGLAR = {
  sariq: { nom: t('To‘q sariq'), r: ['#FF8A1E', '#E86A00', '#E07416', '#A84108'] },
  qizil: { nom: t('Qizil'), r: ['#FF5D55', '#D9322B', '#DB4239', '#93191F'] },
  pushti: { nom: t('Pushti'), r: ['#FF6FA8', '#D42E74', '#D9437F', '#8E1B58'] },
  binafsha: { nom: t('Binafsha'), r: ['#A98BFF', '#6F47E0', '#7E57E8', '#4524A3'] },
  kok: { nom: t('Ko‘k'), r: ['#5B9BFF', '#1F62DE', '#3574E8', '#163C9E'] },
  moviy: { nom: t('Moviy'), r: ['#3CCBE0', '#087F96', '#1590A6', '#0A4B66'] },
  yashil: { nom: t('Yashil'), r: ['#43D65C', '#1E8E3E', '#25934A', '#0D5432'] },
  kumush: { nom: t('Kumush'), r: ['#D0D3DA', '#5A5F6B', '#7B818E', '#3E434F'] },
}
export const MATERIALLAR = { avto: t('Avto'), qora: t('Qora'), oq: t('Oq'), shisha: t('Shisha'), rangli: t('Rangli') }

/** Chegara: hamma vidjetda bir xil uchta sozlama, birinchi qiymati — asl ko‘rinishi. Dock ham shulardan foydalanadi. */
export const CHEGARA = [
  { kalit: 'qobiq', nom: t('Qobiq'), tur: 'tanlov', v: { qalin: t('Qalin'), ingichka: t('Ingichka'), yoq: t('Yo‘q') } },
  { kalit: 'burchak', nom: t('Burchaklar'), tur: 'tanlov', v: { yumaloq: t('Yumaloq'), orta: t('O‘rta'), otkir: t('O‘tkir') } },
  { kalit: 'hoshiya', nom: t('Chet chizig‘i'), tur: 'tanlov', v: { nozik: t('Nozik'), aniq: t('Aniq'), rangli: t('Rangli'), yoq: t('Yo‘q') } },
]
const katta = (s, o) => o === 'katta'
/** Katta soat ham shu ta’rif va oynacha bilan sozlanadi, lekin vidjet emas: ro‘yxatda turmaydi, `yv-soat` da saqlanadi. */
export const KATTA_SOAT = 'katta-soat'
export const TARIF = {
  // bolim — oynachaning qaysi bo‘limida; faqat — shu variant hozir ma’noga egami.
  [KATTA_SOAT]: [
    { kalit: 'uslub', bolim: 'korinish', nom: t('Uslubi'), tur: 'tanlov', v: { klassik: t('Klassik'), ingichka: t('Ingichka'), qalin: t('Qalin'), kontur: t('Kontur'), ustma: t('Ustma-ust') } },
    { kalit: 'olcham', bolim: 'korinish', nom: t('O‘lchami'), tur: 'tanlov', v: { orta: t('O‘rta'), kichik: t('Kichik'), katta: t('Katta') }, tartib: ['kichik', 'orta', 'katta'] },
    { kalit: 'rang', bolim: 'korinish', nom: t('Rangi'), tur: 'tanlov', v: { oddiy: t('Oddiy'), shisha: t('Shisha'), ...Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.nom])) } },
    { kalit: 'rangJoyi', bolim: 'korinish', nom: t('Rang qayerda'), tur: 'tanlov', v: { hamma: t('Hammasi'), daqiqa: t('Daqiqa'), soniya: t('Soniya') }, faqat: (k, s) => k !== 'soniya' || s.soniya !== 'yoq', shart: (s) => s.rang !== 'oddiy' },
    { kalit: 'soniya', bolim: 'mazmun', nom: t('Soniya'), tur: 'tanlov', v: { kichik: t('Kichik'), teng: t('Teng'), yoq: t('Yo‘q') } },
    { kalit: 'sana', bolim: 'mazmun', nom: t('Sana'), tur: 'tanlov', v: { tepada: t('Tepada'), pastda: t('Pastda'), yoq: t('Yo‘q') } },
    { kalit: 'joy', bolim: 'mazmun', nom: t('Joyi'), tur: 'tanlov', v: { orta: t('O‘rtada'), tepa: t('Tepada'), chap: t('Chapda'), ong: t('O‘ngda') } },
  ],
  soat: [
    { kalit: 'turi', nom: t('Turi'), tur: 'tanlov', v: { mil: t('Milli'), raqam: t('Raqamli') } },
    { kalit: 'shahar', nom: t('Shahar vaqti'), tur: 'shahar', asl: null },
    { kalit: 'format', nom: t('Vaqt'), tur: 'tanlov', v: { h24: t('24 soat'), h12: t('12 soat') }, shart: (s, o) => s.turi === 'raqam' || o === 'kichik' },
    { kalit: 'sonlar', nom: t('Raqamlar'), tur: 'tanlov', v: { hamma: '1–12', tort: '3 6 9', rim: t('Rim'), yoq: t('Yo‘q') }, shart: (s) => s.turi === 'mil' },
    { kalit: 'soniya', nom: t('Soniya'), tur: 'tanlov', v: { silliq: t('Silliq'), tiq: t('Tiq-tiq'), yoq: t('Yo‘q') }, shart: (s, o) => s.turi === 'mil' && o === 'katta' },
    { kalit: 'soniyali', nom: t('Soniyani ko‘rsatish'), tur: 'ochirgich', asl: true, shart: (s, o) => s.turi === 'raqam' || o === 'kichik' },
    { kalit: 'shula', nom: t('Belgilar rangi'), tur: 'tanlov', v: { yashil: t('Yashil'), aksent: t('Aksent'), oq: t('Oddiy') }, shart: (s) => s.turi === 'mil' },
  ],
  kalendar: [
    { kalit: 'tarkib', nom: t('Ko‘rinishi'), tur: 'tanlov', v: { sana: t('Sana'), hafta: t('Hafta bilan') }, shart: (s, o) => o === 'kichik' },
    { kalit: 'boshi', nom: t('Hafta boshi'), tur: 'tanlov', v: { du: t('Dushanba'), ya: t('Yakshanba') }, shart: (s, o) => o === 'katta' || s.tarkib === 'hafta' },
    { kalit: 'shakl', nom: t('Bugungi kun'), tur: 'tanlov', v: { doira: t('Doira'), kvadrat: t('Kvadrat'), halqa: t('Halqa') }, shart: (s, o) => o === 'katta' || s.tarkib === 'hafta' },
    { kalit: 'raqam', nom: t('Hafta raqami'), tur: 'ochirgich', asl: false, shart: katta },
    { kalit: 'dam', nom: t('Dam olish kunlari ajralsin'), tur: 'ochirgich', asl: true, shart: katta },
  ],
  'ob-havo': [
    { kalit: 'shahar', nom: t('Shahar'), tur: 'shahar', asl: null },
    { kalit: 'birlik', nom: t('Harorat'), tur: 'tanlov', v: { c: '°C', f: '°F' } },
    { kalit: 'fon', nom: t('Foni'), tur: 'tanlov', v: { oddiy: t('Oddiy'), osmon: t('Osmon') } },
    { kalit: 'belgi', nom: t('Belgilar'), tur: 'tanlov', v: { rangli: t('Rangli'), oddiy: t('Bir rangli') } },
    { kalit: 'prognoz', nom: t('Prognoz'), tur: 'tanlov', v: { ikkala: t('Ikkalasi'), soatlik: t('Soatlik'), kunlik: t('Kunlik') }, shart: katta },
  ],
  musiqa: [
    { kalit: 'muqova', nom: t('Rangi muqovadan'), tur: 'ochirgich', asl: false },
    { kalit: 'chiziq', nom: t('Vaqt chizig‘i'), tur: 'tanlov', v: { tolqin: t('To‘lqin'), oddiy: t('Oddiy') }, shart: (s, o) => o !== 'kichik' },
    { kalit: 'albom', nom: t('Albom nomi'), tur: 'ochirgich', asl: true, shart: (s, o) => o !== 'kichik' },
  ],
  xarita: [
    { kalit: 'shahar', nom: t('Joy'), tur: 'shahar', asl: null },
    { kalit: 'uslub', nom: t('Xarita rangi'), tur: 'tanlov', v: { avto: t('Avto'), yalpiz: t('Yalpiz'), tun: t('Tun'), kulrang: t('Kulrang'), qumrang: t('Qumrang') } },
    { kalit: 'yaqinlik', nom: t('Yaqinligi'), tur: 'tanlov', v: { orta: t('Shahar'), uzoq: t('Viloyat'), yaqin: t('Ko‘chalar') } },
    { kalit: 'nomlar', nom: t('Joy nomlari'), tur: 'ochirgich', asl: true },
    { kalit: 'koordinata', nom: t('Koordinatasi'), tur: 'ochirgich', asl: true, shart: (s, o) => o !== 'kichik' },
  ],
  tezlik: [
    { kalit: 'birlik', nom: t('O‘lchov'), tur: 'tanlov', v: { bayt: 'MB/s', bit: 'Mbit/s' } },
    { kalit: 'yuborish', nom: t('Yuborish tezligi'), tur: 'ochirgich', asl: true },
    { kalit: 'choqqi', nom: t('Eng yuqori tezlik'), tur: 'ochirgich', asl: true, shart: (s, o) => o === 'orta' },
  ],
}
// Umumiy sozlamasi bor kalitlar: vidjetda alohida tanlanmagan bo‘lsa shundan olinadi.
const UMUMIY = { format: ['yv-format', ['h24', 'h12']], boshi: ['yv-hafta', ['du', 'ya']], birlik: ['yv-birlik', ['c', 'f']] }
/** AQSh mintaqasida 12 soatlik vaqt, yakshanbadan boshlanadigan hafta va Farengeyt odatiy. */
export function umumiyQiymat(kalit, ol = (k) => globalThis.localStorage?.getItem(k), zona = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const [k, mumkin] = UMUMIY[kalit], x = ol(k)
  return mumkin.includes(x) ? x : mumkin[standartBirlik(zona) === 'f' ? 1 : 0]
}
export const umumiyKalit = (kalit) => UMUMIY[kalit][0]

/** Vidjetning asl rangi: tezlik avvaldan yashil, xaritadagi joy belgisi ko‘k. */
const ASL_RANG = { tezlik: 'yashil', xarita: 'kok' }
/** Saqlangan sozlama va yetishmaganlariga asl qiymat; yaroqsiz qiymat ham asliga tushadi (zaxira fayli begona bo‘lishi mumkin). */
export function toliq(tur, s = {}, umumiy = umumiyQiymat) {
  const r = { material: Object.hasOwn(MATERIALLAR, s.material) ? s.material : 'avto', rang: Object.hasOwn(RANGLAR, s.rang) ? s.rang : (ASL_RANG[tur] ?? 'sariq') }
  for (const x of [...CHEGARA, ...(TARIF[tur] ?? [])]) {
    const q = s[x.kalit]
    if (x.tur === 'tanlov') r[x.kalit] = typeof q === 'string' && Object.hasOwn(x.v, q) ? q : tur !== 'tezlik' && x.kalit in UMUMIY ? umumiy(x.kalit) : Object.keys(x.v)[0]
    else if (x.tur === 'ochirgich') r[x.kalit] = typeof q === 'boolean' ? q : x.asl
    else r[x.kalit] = q && typeof q.nom === 'string' && (tur !== 'soat' || zonaYaroqli(q.zona)) ? q : null
  }
  // Soniya yashirilgan bo‘lsa “faqat soniya” hech narsani bo‘yamay qolardi.
  if (tur === KATTA_SOAT && r.soniya === 'yoq' && r.rangJoyi === 'soniya') r.rangJoyi = 'daqiqa'
  return r
}

/** Katta soat uchun faqat tanish kalit va yaroqli qiymatlar qoladi: zaxira fayli begona bo‘lishi mumkin. */
export const soatTozala = (s) => Object.fromEntries(TARIF[KATTA_SOAT].filter((x) => s && typeof s === 'object' && Object.hasOwn(s, x.kalit) && typeof s[x.kalit] === 'string' && Object.hasOwn(x.v, s[x.kalit])).map((x) => [x.kalit, s[x.kalit]]))
