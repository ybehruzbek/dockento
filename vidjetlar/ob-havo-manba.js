// Ob-havo vidjetining DOM’siz qismi: URL yasash, javobni ajratish, WMO kodi → holat. Brauzersiz (Node testida) ham ishlaydi.
// Manba: Open-Meteo (kalitsiz). So‘rovda faqat koordinata yoki qidirilayotgan shahar nomi ketadi.

import { QISQA_KUNLAR, t, til } from '../til.js'

export const STANDART_SHAHAR = { nom: 'Toshkent', lat: 41.2995, lon: 69.2401 }
export const YANGILASH_MS = 20 * 60_000

const sonmi = (x) => typeof x === 'number' && Number.isFinite(x)

/** Saqlangan sozlama buzuq bo‘lsa vidjet yiqilmay, standart shaharni ko‘rsatadi. */
export function shaharYaroqli(x) {
  return x && typeof x.nom === 'string' && x.nom.trim() && sonmi(x.lat) && sonmi(x.lon) && Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180
    ? { nom: x.nom, lat: x.lat, lon: x.lon }
    : STANDART_SHAHAR
}

/* Shahar va birlik tanlanmagan bo‘lsa vaqt mintaqasidan taxmin qilinadi: joylashuv ruxsati so‘ralmaydi. */
const ozbekiston = (zona) => /^Asia\/(Tashkent|Samarkand)$/.test(zona ?? '')

/** America/New_York → New York. Shahar nomi bo‘lmagan mintaqada (UTC, Etc/GMT+5) null. */
export const zonaShahri = (zona) => (/^(Africa|America|Asia|Atlantic|Australia|Europe|Indian|Pacific)\//.test(zona ?? '') ? zona.split('/').at(-1).replaceAll('_', ' ') : null)

/** Farengeyt faqat AQSh mintaqalarida. Brauzer tili bunga yaramaydi: en-US dunyo bo‘yicha standart. */
export const standartBirlik = (zona) => (/^(America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Nome|Menominee|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+|Indianapolis|Louisville)|Pacific\/Honolulu)$/.test(zona ?? '') ? 'f' : 'c')

/** So‘rovsiz ma’lum standart shahar; boshqa mintaqada null, uni qidirish kerak. */
export const mahalliyShahar = (zona) => (ozbekiston(zona) ? STANDART_SHAHAR : null)

/** Qidiruv javobidan shu mintaqadagi shahar (bir xil nomli shaharlar ko‘p), bo‘lmasa birinchisi. */
export function zonadagiShahar(javob, zona) {
  const r = Array.isArray(javob?.results) ? javob.results : []
  const [s] = shaharlar({ results: r.filter((x) => x?.timezone === zona) }).concat(shaharlar(javob))
  return s ? { nom: s.nom, lat: s.lat, lon: s.lon } : null
}

export function prognozURL({ lat, lon }) {
  const u = new URL('https://api.open-meteo.com/v1/forecast')
  u.search = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day',
    hourly: 'temperature_2m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '6',
  }).toString()
  return u.href
}

export function qidiruvURL(nom) {
  const u = new URL('https://geocoding-api.open-meteo.com/v1/search')
  // language: aks holda davlat va viloyat nomlari inglizcha keladi.
  u.search = new URLSearchParams({ name: nom.trim(), count: '6', language: til }).toString()
  return u.href
}

/** Geocoding javobi → ro‘yxat. Topilmasa API `results` maydonini umuman yubormaydi. */
export function shaharlar(javob) {
  if (!Array.isArray(javob?.results)) return []
  return javob.results
    .filter((r) => typeof r?.name === 'string' && sonmi(r.latitude) && sonmi(r.longitude))
    .map((r) => ({
      nom: r.name,
      izoh: [r.admin1, r.country].filter((x) => typeof x === 'string' && x && x !== r.name).join(', '),
      lat: r.latitude,
      lon: r.longitude,
    }))
}

// WMO 4677 kodlarining Open-Meteo ishlatadigan qismi.
const KODLAR = [
  [[0, 1], 'quyosh', t('Ochiq')],
  [[2], 'bulutli', t('Biroz bulutli')],
  [[3], 'bulut', t('Bulutli')],
  [[45, 48], 'tuman', t('Tuman')],
  [[51, 53, 55, 56, 57, 61, 63, 66], 'yomgir', t('Yomg‘ir')],
  [[65, 67, 80, 81, 82], 'jala', t('Jala')],
  [[71, 73, 75, 77, 85, 86], 'qor', t('Qor')],
  [[95, 96, 99], 'momaqaldiroq', t('Momaqaldiroq')],
]

/** Kod → { belgi, nom }. Tunda ochiq osmonda quyosh emas, oy. Notanish kod eng betaraf holatga tushadi. */
export function holat(kod, kun = true) {
  const [, belgi, nom] = KODLAR.find(([k]) => k.includes(kod)) ?? KODLAR[2]
  return { belgi: belgi === 'quyosh' && !kun ? 'oy' : belgi, nom }
}

/** Yaxlitlangan harorat; −0,4 “-0°” bo‘lib chiqmasin. Ma’lumot doim Selsiyda keladi, Farengeyt shu yerda hisoblanadi. */
export function daraja(n, birlik = 'c') {
  if (!sonmi(n)) return '–'
  const y = Math.round(birlik === 'f' ? n * 1.8 + 32 : n)
  return `${y < 0 ? '−' : ''}${Math.abs(y)}°`
}

/** Prognoz javobi → vidjet shakli; kutilgan maydonlar bo‘lmasa null (keshdagi eskisi saqlanib qoladi). */
export function ajrat(javob) {
  const c = javob?.current, h = javob?.hourly, d = javob?.daily
  if (!sonmi(javob?.utc_offset_seconds) || !sonmi(c?.temperature_2m) || !sonmi(c.weather_code) || !Array.isArray(h?.time) || !Array.isArray(d?.time)) return null
  const soatlar = h.time
    .map((vaqt, i) => ({ vaqt, harorat: h.temperature_2m?.[i], kod: h.weather_code?.[i], kun: h.is_day?.[i] !== 0 }))
    .filter((x) => typeof x.vaqt === 'string' && sonmi(x.harorat) && sonmi(x.kod))
  const kunlar = d.time
    .map((sana, i) => ({ sana, kod: d.weather_code?.[i], maks: d.temperature_2m_max?.[i], min: d.temperature_2m_min?.[i] }))
    .filter((x) => typeof x.sana === 'string' && sonmi(x.kod) && sonmi(x.maks) && sonmi(x.min))
  if (!kunlar.length) return null
  return {
    siljish: javob.utc_offset_seconds,
    hozir: { harorat: c.temperature_2m, his: sonmi(c.apparent_temperature) ? c.apparent_temperature : null, kod: c.weather_code, kun: c.is_day !== 0 },
    soatlar,
    kunlar,
  }
}

/** Tanlangan shahardagi joriy soat, “2026-12-27T16”. API vaqtlari shahar vaqtida va offsetsiz, kompyuter vaqtida emas. */
export const joySoati = (hozir, siljish) => new Date(hozir + siljish * 1000).toISOString().slice(0, 13)

/** Joriy soatdan boshlab n ta soat (yarim tundan o‘tib ketaveradi). */
export function keyingiSoatlar(m, hozir, n) {
  const k = joySoati(hozir, m.siljish)
  return m.soatlar.filter((x) => x.vaqt.slice(0, 13) >= k).slice(0, n)
}

/** Bugundan (yoki ertadan) boshlab n kun. Kesh eski bo‘lsa o‘tgan kunlar ko‘rsatilmaydi. */
export function keyingiKunlar(m, hozir, n, bugunham = false) {
  const bugun = joySoati(hozir, m.siljish).slice(0, 10)
  return m.kunlar.filter((x) => (bugunham ? x.sana >= bugun : x.sana > bugun)).slice(0, n)
}

export const bugungi = (m, hozir) => m.kunlar.find((x) => x.sana === joySoati(hozir, m.siljish).slice(0, 10)) ?? null

export const haftaKuni = (sana) => QISQA_KUNLAR[new Date(`${sana}T00:00:00Z`).getUTCDay()]

export function qanchaOldin(ms) {
  const d = Math.floor(ms / 60_000)
  if (d < 1) return t('hozirgina')
  if (d < 60) return t('{0} daqiqa oldin', d)
  if (d < 1440) return t('{0} soat oldin', Math.floor(d / 60))
  return t('{0} kun oldin', Math.floor(d / 1440))
}

export const keshKaliti = ({ lat, lon }) => `yv-ob-havo:${lat},${lon}`

/** localStorage matni → { vaqt, javob, malumot }; buzuq yoki eski shakldagi yozuv yo‘q hisoblanadi. */
export function keshOqi(matn) {
  try {
    const { vaqt, javob } = JSON.parse(matn)
    const malumot = ajrat(javob)
    return sonmi(vaqt) && malumot ? { vaqt, javob, malumot } : null
  } catch {
    return null
  }
}

/** Kompyuter soati orqaga surilgan bo‘lsa ham (vaqt kelajakda) yangilanadi. */
export const eskirgan = (vaqt, hozir) => !(hozir - vaqt >= 0 && hozir - vaqt < YANGILASH_MS)
