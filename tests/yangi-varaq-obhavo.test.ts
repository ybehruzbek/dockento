import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  STANDART_SHAHAR, ajrat, bugungi, daraja, eskirgan, haftaKuni, holat, joySoati, keshKaliti, keshOqi, keyingiKunlar,
  keyingiSoatlar, prognozURL, qanchaOldin, qidiruvURL, shaharYaroqli, shaharlar,
  mahalliyShahar, standartBirlik, zonadagiShahar, zonaShahri,
} from '../vidjetlar/ob-havo-manba.js'

// 2026-12-27 haqiqiy javobidan qisqartirilgan (Toshkent, UTC+5); soatlar yarim tun atrofida olingan.
const JAVOB = {
  latitude: 41.300526, longitude: 69.21091, utc_offset_seconds: 18000, timezone: 'Asia/Tashkent',
  current: { time: '2026-12-27T16:00', interval: 900, temperature_2m: -1.2, apparent_temperature: -5.3, weather_code: 3, is_day: 1 },
  hourly: {
    time: ['2026-12-27T22:00', '2026-12-27T23:00', '2026-12-28T00:00', '2026-12-28T01:00', '2026-12-28T02:00'],
    temperature_2m: [-4.9, -5.2, -5.6, null, -6.1],
    weather_code: [2, 0, 3, 3, 71],
    is_day: [0, 0, 0, 0, 0],
  },
  daily: {
    time: ['2026-12-27', '2026-12-28', '2026-12-29'],
    weather_code: [73, 3, 0],
    temperature_2m_max: [0.2, 1.4, 6.8],
    temperature_2m_min: [-6.9, -6.2, -5.1],
  },
}
const utc = (s: string) => Date.parse(`${s}Z`)

test('ob-havo: Open-Meteo ishlatadigan hamma WMO kodi holatga tushadi', () => {
  const kutilgan: Record<string, number[]> = {
    'Ochiq': [0, 1], 'Biroz bulutli': [2], 'Bulutli': [3], 'Tuman': [45, 48], 'Yomg‘ir': [51, 53, 55, 56, 57, 61, 63, 66],
    'Jala': [65, 67, 80, 81, 82], 'Qor': [71, 73, 75, 77, 85, 86], 'Momaqaldiroq': [95, 96, 99],
  }
  for (const [nom, kodlar] of Object.entries(kutilgan)) for (const k of kodlar) assert.equal(holat(k).nom, nom, String(k))
  assert.deepEqual([0, 2, 3, 45, 61, 80, 71, 95].map((k) => holat(k).belgi), ['quyosh', 'bulutli', 'bulut', 'tuman', 'yomgir', 'jala', 'qor', 'momaqaldiroq'])
  assert.equal(holat(0, false).belgi, 'oy')
  assert.equal(holat(1234).nom, 'Bulutli')
})

test('ob-havo: harorat yaxlitlanadi, “-0” chiqmaydi', () => {
  assert.deepEqual([26.4, 26.5, -0.4, -0, -0.5, -0.6, -12.3, null, NaN].map((n) => daraja(n)), ['26°', '27°', '0°', '0°', '0°', '−1°', '−12°', '–', '–'])
})

test('ob-havo: URL’da faqat koordinata yoki nom ketadi', () => {
  const p = new URL(prognozURL({ nom: 'Uy', lat: 41.2995, lon: 69.2401 } as { lat: number; lon: number }))
  assert.equal(p.origin + p.pathname, 'https://api.open-meteo.com/v1/forecast')
  assert.deepEqual(Object.fromEntries(p.searchParams), {
    latitude: '41.2995', longitude: '69.2401', current: 'temperature_2m,apparent_temperature,weather_code,is_day',
    hourly: 'temperature_2m,weather_code,is_day', daily: 'weather_code,temperature_2m_max,temperature_2m_min', timezone: 'auto', forecast_days: '6',
  })
  const q = new URL(qidiruvURL('  Qo‘qon & co '))
  assert.equal(q.origin + q.pathname, 'https://geocoding-api.open-meteo.com/v1/search')
  assert.deepEqual(Object.fromEntries(q.searchParams), { name: 'Qo‘qon & co', count: '6', language: 'uz' })
})

test('ob-havo: javob ajratiladi, bo‘sh qiymatli soat tashlanadi', () => {
  const m = ajrat(JAVOB)!
  assert.deepEqual(m.hozir, { harorat: -1.2, his: -5.3, kod: 3, kun: true })
  assert.deepEqual(m.soatlar.map((s: { vaqt: string }) => s.vaqt.slice(11)), ['22:00', '23:00', '00:00', '02:00'])
  assert.deepEqual(m.kunlar[0], { sana: '2026-12-27', kod: 73, maks: 0.2, min: -6.9 })
})

test('ob-havo: buzuq javob null, buzuq kesh va sozlama yiqitmaydi', () => {
  const buzuq = [null, undefined, 'salom', {}, { error: true, reason: 'x' }, { ...JAVOB, current: undefined }, { ...JAVOB, hourly: {} },
    { ...JAVOB, daily: { time: [] } }, { ...JAVOB, current: { ...JAVOB.current, temperature_2m: null } }, { ...JAVOB, utc_offset_seconds: undefined }]
  for (const j of buzuq) assert.equal(ajrat(j), null, JSON.stringify(j))
  for (const t of [null, '', '{buzuq', 'null', '5', '{}', JSON.stringify({ vaqt: 'a', javob: JAVOB }), JSON.stringify({ vaqt: 1, javob: {} })]) assert.equal(keshOqi(t), null, String(t))
  assert.equal(keshOqi(JSON.stringify({ vaqt: 5, javob: JAVOB }))!.malumot.hozir.kod, 3)
  for (const s of [undefined, null, {}, { nom: '', lat: 1, lon: 1 }, { nom: 'a', lat: '1', lon: 1 }, { nom: 'a', lat: 91, lon: 0 }]) assert.equal(shaharYaroqli(s), STANDART_SHAHAR)
  assert.deepEqual(shaharYaroqli({ nom: 'Buxoro', lat: 39.77, lon: 64.43, ortiqcha: 1 }), { nom: 'Buxoro', lat: 39.77, lon: 64.43 })
  assert.equal(keshKaliti(STANDART_SHAHAR), 'yv-ob-havo:41.2995,69.2401')
})

test('ob-havo: soatlik qator shahar vaqtidagi joriy soatdan boshlanib, yarim tundan o‘tadi', () => {
  const m = ajrat(JAVOB)!
  // UTC 18:40 = Toshkentda 23:40.
  const hozir = utc('2026-12-27T18:40')
  assert.equal(joySoati(hozir, m.siljish), '2026-12-27T23')
  assert.deepEqual(keyingiSoatlar(m, hozir, 3).map((s: { vaqt: string }) => s.vaqt), ['2026-12-27T23:00', '2026-12-28T00:00', '2026-12-28T02:00'])
  // UTC 19:00 = ertangi kun 00:00: kunlar ham bittaga suriladi.
  const yarim = utc('2026-12-27T19:00')
  assert.equal(keyingiSoatlar(m, yarim, 1)[0].vaqt, '2026-12-28T00:00')
  assert.equal(bugungi(m, yarim)!.sana, '2026-12-28')
  assert.deepEqual(keyingiKunlar(m, yarim, 4).map((k: { sana: string }) => k.sana), ['2026-12-29'])
  assert.deepEqual(keyingiKunlar(m, hozir, 4).map((k: { sana: string }) => k.sana), ['2026-12-28', '2026-12-29'])
  assert.deepEqual(keyingiKunlar(m, hozir, 2, true).map((k: { sana: string }) => k.sana), ['2026-12-27', '2026-12-28'])
  // Juda eski kesh: hammasi o‘tib ketgan.
  assert.deepEqual(keyingiSoatlar(m, utc('2027-01-10T00:00'), 7), [])
  assert.equal(bugungi(m, utc('2027-01-10T00:00')), null)
})

test('ob-havo: shahar qidiruvi javobi, hafta kuni va eskirish', () => {
  assert.deepEqual(shaharlar({ generationtime_ms: 0.03 }), [])
  assert.deepEqual(shaharlar(null), [])
  assert.deepEqual(shaharlar({ results: [
    { name: 'Samarqand', latitude: 39.65, longitude: 66.96, admin1: 'Samarqand viloyati', country: 'O‘zbekiston' },
    { name: 'Singapur', latitude: 1.29, longitude: 103.85, country: 'Singapur' },
    { name: 'koordinatasiz' }, null,
  ] }), [
    { nom: 'Samarqand', izoh: 'Samarqand viloyati, O‘zbekiston', lat: 39.65, lon: 66.96 },
    { nom: 'Singapur', izoh: '', lat: 1.29, lon: 103.85 },
  ])
  assert.deepEqual(['2026-12-27', '2026-12-28', '2027-01-02'].map(haftaKuni), ['Ya', 'Du', 'Sh'])
  assert.deepEqual([0, 5 * 60e3, 2 * 3600e3, 50 * 3600e3].map(qanchaOldin), ['hozirgina', '5 daqiqa oldin', '2 soat oldin', '2 kun oldin'])
  assert.deepEqual([0, 19 * 60e3, 20 * 60e3, -1].map((d) => eskirgan(1000, 1000 + d)), [false, false, true, true])
})

test('ob-havo: shahar va birlik vaqt mintaqasidan', () => {
  assert.deepEqual(['America/New_York', 'Asia/Tashkent', 'America/Argentina/Buenos_Aires', 'UTC', 'Etc/GMT+5', undefined].map(zonaShahri), ['New York', 'Tashkent', 'Buenos Aires', null, null, null])
  assert.deepEqual(['America/New_York', 'America/Indiana/Knox', 'Pacific/Honolulu', 'Europe/London', 'America/Toronto', 'Asia/Tashkent', undefined].map(standartBirlik), ['f', 'f', 'f', 'c', 'c', 'c', 'c'])
  assert.equal(mahalliyShahar('Asia/Samarkand'), STANDART_SHAHAR)
  assert.equal(mahalliyShahar('Europe/Paris'), null)
  const r = (timezone: string, latitude: number) => ({ name: 'Paris', latitude, longitude: 2, timezone })
  assert.equal(zonadagiShahar({ results: [r('America/Chicago', 33), r('Europe/Paris', 48)] }, 'Europe/Paris')!.lat, 48)
  assert.equal(zonadagiShahar({ results: [r('America/Chicago', 33)] }, 'Europe/Paris')!.lat, 33)
  assert.equal(zonadagiShahar({}, 'Europe/Paris'), null)
})

test('ob-havo: Farengeyt', () => {
  assert.deepEqual([0, -40, 43, -18, null].map((n) => daraja(n, 'f')), ['32°', '−40°', '109°', '0°', '–'])
})
