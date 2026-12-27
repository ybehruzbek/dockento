// Yozilgan gapdan buyruq topadi: DOM’siz, AI’siz, internetga chiqmaydi. Ikkala til ham doim tushuniladi: odam aralash yozadi.
import { saytManzili, xost } from '../saytlar.js'

/** Apostrof har xil yoziladi yoki tashlab ketiladi (o‘, o', oʻ): hammasi olib tashlanadi. */
export const tekisla = (s) => s.toLowerCase().replace(/[‘’'ʻʼ`´]/g, '').replace(/[^\p{L}\p{N}.]+/gu, ' ').replace(/\.+(?=\s|$)/g, '').trim()

// So‘z boshlari: "uxla", "uxlagin" bitta buyruq. "=" bilan boshlangani faqat aynan o‘zi.
const OCHISH = ['=och', '=ochib', 'ochgin', 'ochchi', 'ochvor', '=kir', '=open', '=launch', '=go']
const HAVO = ['havo', 'harorat', 'sovuq', 'issiq', 'yomgir', '=qor', 'weather', 'temperature', 'forecast', '=rain', '=cold', '=hot', '=snow']
const ERTAGA = ['ertaga', 'ertangi', 'tomorrow']
const QOSHIQ = ['musiqa', 'qoshiq', 'ashula', 'music', '=song', '=songs', '=track']
const MUSIQA = [
  ['keyingi', ['keyingi', 'otkaz', '=next', '=skip']],
  ['oldingi', ['oldingi', 'avvalgi', 'previous', '=back']],
  ['pauza', ['toxta', 'pauza', '=pause', '=stop', 'ochir']],
  ['ijro', ['=qoy', 'qoyib', 'qoygin', 'qoyvor', 'davom', 'ijro', '=play', 'resume']],
]
const KORINISH = [
  ['mavzu', 'dark', ['qorongi', 'tungi', '=dark']],
  ['mavzu', 'light', ['yorug', 'kunduzgi', '=light']],
  ['fon', 'shafaq', ['shafaq', '=dawn']],
  ['fon', 'okean', ['okean', '=ocean']],
  ['fon', 'qum', ['=qum', '=sand']],
]
const OZI = [
  ['uxla', ['uxla', '=sleep', '=nap']],
  ['uygon', ['uygon', '=wake']],
  ['raqs', ['raqs', '=oyna', '=dance']],
  ['yashir', ['yashirin', 'yoqol', '=hide']],
  ['rang', ['=rang', 'rangi', '=color', '=colour']],
  ['rahmat', ['rahmat', 'thank']],
  ['yordam', ['yordam', '=help', 'nimalar']],
  ['salom', ['salom', 'assalom', '=hello', '=hi', '=hey']],
]

/** Dock’dagi sayt: gapda nomi yoki manzilining asosiy qismi bor. Eng uzun mos kelgani olinadi ("Google Drive" va "Google"). */
function saytniTop(gap, saytlar) {
  let eng = null, uzun = 0
  for (const s of saytlar) {
    const q = xost(s.url).split('.')
    for (const nom of [tekisla(s.nom), q.length > 1 ? q.at(-2) : q[0]]) {
      // Qo‘shimcha ("githubni") yopishib yoziladi: so‘z boshi yetarli, o‘rtasi emas.
      if (nom.length >= 2 && nom.length > uzun && ` ${gap}`.includes(` ${nom}`)) { eng = s; uzun = nom.length }
    }
  }
  return eng
}

/**
 * @param {string} matn
 * @param {{ nom: string, url: string }[]} saytlar
 * @returns {{ tur: string, amal?: string, qiymat?: string, url?: string, nom?: string, ertaga?: boolean } | null} bo‘sh gapda null
 */
export function buyruqniTop(matn, saytlar = []) {
  const gap = tekisla(matn)
  if (!gap) return null
  const sozlar = gap.split(' ')
  const bor = (qoliplar) => qoliplar.some((q) => (q[0] === '=' ? sozlar.includes(q.slice(1)) : sozlar.some((s) => s.startsWith(q))))

  if (bor(OCHISH)) {
    const s = saytniTop(gap, saytlar)
    if (s) return { tur: 'ochish', url: s.url, nom: s.nom }
    const manzil = sozlar.filter((x) => x.includes('.')).map(saytManzili).find(Boolean)
    return manzil ? { tur: 'ochish', url: manzil, nom: xost(manzil) } : { tur: 'topilmadi' }
  }
  const aynan = saytlar.find((s) => tekisla(s.nom) === gap)
  if (aynan) return { tur: 'ochish', url: aynan.url, nom: aynan.nom }

  if (bor(HAVO)) return { tur: 'havo', ertaga: bor(ERTAGA) }
  if (bor(['vidjet', 'widget'])) return { tur: 'vidjet' }
  for (const [tur, qiymat, q] of KORINISH) if (bor(q)) return { tur, qiymat }
  const amal = MUSIQA.find(([, q]) => bor(q))?.[0]
  if (amal) return { tur: 'musiqa', amal }
  if (bor(QOSHIQ)) return { tur: 'musiqa', amal: 'nima' }
  const oz = OZI.find(([, q]) => bor(q))?.[0]
  if (oz) return { tur: 'ozi', amal: oz }
  if (bor(['=soat', 'soatni', 'vaqt', '=time', '=clock'])) return { tur: 'vaqt' }
  if (bor(['sana', '=kun', '=kuni', 'bugun', '=date', '=day', '=today'])) return { tur: 'sana' }
  return { tur: 'tushunmadi' }
}
