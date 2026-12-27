// Soat vidjeti uchun shaharlar: brauzerning o‘z vaqt mintaqalari ro‘yxatidan, internetsiz. DOM’siz.
import { t, til } from './til.js'

// Mintaqa nomida yo‘q yirik shaharlar va o‘zbekcha nomlar: [inglizcha, o‘zbekcha, mintaqa]. Ro‘yxat boshida ham shular turadi.
const MASHHUR = [
  ['Tashkent', 'Toshkent', 'Asia/Tashkent'], ['Samarkand', 'Samarqand', 'Asia/Samarkand'], ['London', 'London', 'Europe/London'], ['Paris', 'Parij', 'Europe/Paris'], ['Berlin', 'Berlin', 'Europe/Berlin'],
  ['Istanbul', 'Istanbul', 'Europe/Istanbul'], ['Moscow', 'Moskva', 'Europe/Moscow'], ['Dubai', 'Dubay', 'Asia/Dubai'], ['Delhi', 'Dehli', 'Asia/Kolkata'], ['Singapore', 'Singapur', 'Asia/Singapore'],
  ['Beijing', 'Pekin', 'Asia/Shanghai'], ['Seoul', 'Seul', 'Asia/Seoul'], ['Tokyo', 'Tokio', 'Asia/Tokyo'], ['Sydney', 'Sidney', 'Australia/Sydney'], ['San Francisco', 'San-Fransisko', 'America/Los_Angeles'],
  ['Los Angeles', 'Los-Anjeles', 'America/Los_Angeles'], ['Chicago', 'Chikago', 'America/Chicago'], ['New York', 'Nyu-York', 'America/New_York'], ['Mumbai', 'Mumbay', 'Asia/Kolkata'], ['Abu Dhabi', 'Abu-Dabi', 'Asia/Dubai'],
  ['Boston', 'Boston', 'America/New_York'], ['Washington', 'Vashington', 'America/New_York'], ['Miami', 'Mayami', 'America/New_York'], ['Seattle', 'Sietl', 'America/Los_Angeles'], ['Barcelona', 'Barselona', 'Europe/Madrid'],
  ['Milan', 'Milan', 'Europe/Rome'], ['Munich', 'Myunxen', 'Europe/Berlin'], ['Frankfurt', 'Frankfurt', 'Europe/Berlin'], ['Geneva', 'Jeneva', 'Europe/Zurich'], ['Saint Petersburg', 'Sankt-Peterburg', 'Europe/Moscow'],
]
const tekis = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f‘’'`]/g, '').replace(/[-_]/g, ' ')

let royxat = null
function hammasi() {
  if (royxat) return royxat
  const bor = new Set(MASHHUR.map(([en]) => tekis(en)))
  const qolgan = Intl.supportedValuesOf('timeZone').filter((z) => /^(Africa|America|Asia|Atlantic|Australia|Europe|Indian|Pacific)\//.test(z))
    .map((zona) => ({ nom: zona.split('/').at(-1).replaceAll('_', ' '), zona })).filter((x) => !bor.has(tekis(x.nom)))
  royxat = [...MASHHUR.map(([en, uz, zona]) => ({ nom: til === 'uz' ? uz : en, zona, kalit: `${tekis(en)}|${tekis(uz)}` })), ...qolgan.map((x) => ({ ...x, kalit: tekis(x.nom) }))]
  return royxat
}
/** Nomi shu harflar bilan boshlangani oldin, ichida bori keyin. Bo‘sh so‘rovda mashhurlari. */
export function shaharQidir(matn, n = 40) {
  const m = tekis(matn.trim())
  if (!m) return hammasi().slice(0, 18).map(({ nom, zona }) => ({ nom, zona }))
  const boshi = (x) => x.kalit.split('|').some((k) => k.startsWith(m))
  const mos = hammasi().filter((x) => x.kalit.includes(m))
  return [...mos.filter(boshi), ...mos.filter((x) => !boshi(x))].slice(0, n).map(({ nom, zona }) => ({ nom, zona }))
}

export function zonaYaroqli(zona) {
  try { return typeof zona === 'string' && Boolean(new Intl.DateTimeFormat('en-US', { timeZone: zona })) } catch { return false }
}

const olchagich = new Map()
/** Shahar vaqti mahalliy vaqtdan necha daqiqa farq qiladi (yozgi vaqt ham hisobda). */
export function zonaFarqi(zona, d) {
  if (!olchagich.has(zona)) olchagich.set(zona, new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }))
  const q = Object.fromEntries(olchagich.get(zona).formatToParts(d).map((p) => [p.type, +p.value]))
  return Math.round((Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes())) / 60000)
}
/** +4, −9:30; farq bo‘lmasa bo‘sh. */
export function farqSoni(daq) {
  if (!daq) return ''
  const a = Math.abs(daq), m = a % 60
  return `${daq > 0 ? '+' : '−'}${Math.floor(a / 60)}${m ? `:${String(m).padStart(2, '0')}` : ''}`
}
export const farqMatni = (daq) => (daq ? t('{0} soat', farqSoni(daq)) : t('shu vaqt'))
