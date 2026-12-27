// Vidjet sozlamalari ro‘yxati (DOM’siz). Oynacha shu ro‘yxatdan chiziladi: yangi sozlama uchun oynacha kodi o‘zgarmaydi.
// tur: tanlov (bir qatorli tugmalar), ochirgich, shahar. shart: shu sozlama hozir ma’noga ega bo‘lgandagina ko‘rinadi.

/** [to‘q fonda, och fonda, “rangli” materialning yuqorisi, pasti] */
export const RANGLAR = {
  sariq: { nom: 'To‘q sariq', r: ['#FF8A1E', '#E86A00', '#E07416', '#A84108'] },
  qizil: { nom: 'Qizil', r: ['#FF5D55', '#D9322B', '#DB4239', '#93191F'] },
  pushti: { nom: 'Pushti', r: ['#FF6FA8', '#D42E74', '#D9437F', '#8E1B58'] },
  binafsha: { nom: 'Binafsha', r: ['#A98BFF', '#6F47E0', '#7E57E8', '#4524A3'] },
  kok: { nom: 'Ko‘k', r: ['#5B9BFF', '#1F62DE', '#3574E8', '#163C9E'] },
  moviy: { nom: 'Moviy', r: ['#3CCBE0', '#087F96', '#1590A6', '#0A4B66'] },
  yashil: { nom: 'Yashil', r: ['#43D65C', '#1E8E3E', '#25934A', '#0D5432'] },
  kumush: { nom: 'Kumush', r: ['#D0D3DA', '#5A5F6B', '#7B818E', '#3E434F'] },
}
export const MATERIALLAR = { avto: 'Avto', qora: 'Qora', oq: 'Oq', shisha: 'Shisha', rangli: 'Rangli' }

const katta = (s, o) => o === 'katta'
export const TARIF = {
  soat: [
    { kalit: 'turi', nom: 'Turi', tur: 'tanlov', v: { mil: 'Milli', raqam: 'Raqamli' } },
    { kalit: 'shahar', nom: 'Shahar vaqti', tur: 'shahar', asl: null },
    { kalit: 'format', nom: 'Vaqt', tur: 'tanlov', v: { h24: '24 soat', h12: '12 soat' }, shart: (s, o) => s.turi === 'raqam' || o === 'kichik' },
    { kalit: 'sonlar', nom: 'Raqamlar', tur: 'tanlov', v: { hamma: '1–12', tort: '3 6 9', rim: 'Rim', yoq: 'Yo‘q' }, shart: (s) => s.turi === 'mil' },
    { kalit: 'soniya', nom: 'Soniya', tur: 'tanlov', v: { silliq: 'Silliq', tiq: 'Tiq-tiq', yoq: 'Yo‘q' }, shart: (s, o) => s.turi === 'mil' && o === 'katta' },
    { kalit: 'soniyali', nom: 'Soniyani ko‘rsatish', tur: 'ochirgich', asl: true, shart: (s, o) => s.turi === 'raqam' || o === 'kichik' },
    { kalit: 'shula', nom: 'Belgilar rangi', tur: 'tanlov', v: { yashil: 'Yashil', aksent: 'Aksent', oq: 'Oddiy' }, shart: (s) => s.turi === 'mil' },
  ],
  kalendar: [
    { kalit: 'tarkib', nom: 'Ko‘rinishi', tur: 'tanlov', v: { sana: 'Sana', hafta: 'Hafta bilan' }, shart: (s, o) => o === 'kichik' },
    { kalit: 'boshi', nom: 'Hafta boshi', tur: 'tanlov', v: { du: 'Dushanba', ya: 'Yakshanba' }, shart: (s, o) => o === 'katta' || s.tarkib === 'hafta' },
    { kalit: 'shakl', nom: 'Bugungi kun', tur: 'tanlov', v: { doira: 'Doira', kvadrat: 'Kvadrat', halqa: 'Halqa' }, shart: (s, o) => o === 'katta' || s.tarkib === 'hafta' },
    { kalit: 'raqam', nom: 'Hafta raqami', tur: 'ochirgich', asl: false, shart: katta },
    { kalit: 'dam', nom: 'Dam olish kunlari ajralsin', tur: 'ochirgich', asl: true, shart: katta },
  ],
  'ob-havo': [
    { kalit: 'shahar', nom: 'Shahar', tur: 'shahar', asl: null },
    { kalit: 'birlik', nom: 'Harorat', tur: 'tanlov', v: { c: '°C', f: '°F' } },
    { kalit: 'fon', nom: 'Foni', tur: 'tanlov', v: { oddiy: 'Oddiy', osmon: 'Osmon' } },
    { kalit: 'belgi', nom: 'Belgilar', tur: 'tanlov', v: { rangli: 'Rangli', oddiy: 'Bir rangli' } },
    { kalit: 'prognoz', nom: 'Prognoz', tur: 'tanlov', v: { ikkala: 'Ikkalasi', soatlik: 'Soatlik', kunlik: 'Kunlik' }, shart: katta },
  ],
  musiqa: [
    { kalit: 'muqova', nom: 'Rangi muqovadan', tur: 'ochirgich', asl: false },
    { kalit: 'chiziq', nom: 'Vaqt chizig‘i', tur: 'tanlov', v: { tolqin: 'To‘lqin', oddiy: 'Oddiy' }, shart: (s, o) => o !== 'kichik' },
    { kalit: 'albom', nom: 'Albom nomi', tur: 'ochirgich', asl: true, shart: (s, o) => o !== 'kichik' },
  ],
  tezlik: [
    { kalit: 'birlik', nom: 'O‘lchov', tur: 'tanlov', v: { bayt: 'MB/s', bit: 'Mbit/s' } },
    { kalit: 'yuborish', nom: 'Yuborish tezligi', tur: 'ochirgich', asl: true },
    { kalit: 'choqqi', nom: 'Eng yuqori tezlik', tur: 'ochirgich', asl: true, shart: (s, o) => o === 'orta' },
  ],
}
const aslOl = (t) => (t.tur === 'tanlov' ? Object.keys(t.v)[0] : t.asl)
/** Vidjetning asl rangi: tezlik avvaldan yashil. */
const ASL_RANG = { tezlik: 'yashil' }
/** Saqlangan sozlama + yetishmaganlariga asl qiymat; yaroqsiz qiymat ham asliga tushadi. */
export function toliq(tur, s = {}) {
  const r = { material: s.material in MATERIALLAR ? s.material : 'avto', rang: s.rang in RANGLAR ? s.rang : (ASL_RANG[tur] ?? 'sariq') }
  for (const t of TARIF[tur]) r[t.kalit] = t.tur === 'tanlov' ? (s[t.kalit] in t.v ? s[t.kalit] : aslOl(t)) : t.tur === 'ochirgich' ? (typeof s[t.kalit] === 'boolean' ? s[t.kalit] : t.asl) : (s[t.kalit] ?? null)
  return r
}
