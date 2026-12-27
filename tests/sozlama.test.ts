import assert from 'node:assert/strict'
import { test } from 'node:test'
import { farqSoni, shaharQidir, zonaFarqi, zonaYaroqli } from '../shaharlar.js'
import { TARIF, toliq, umumiyQiymat } from '../sozlama.js'
import { tezlikMatni } from '../tezlik.js'
import { haftaRaqami, oyKunlari } from '../vidjetlar/kalendar.js'
import { muqovaTusi } from '../vidjetlar/musiqa.js'

const UMUMIY = (k: string) => (({ format: 'h12', boshi: 'ya', birlik: 'f' }) as Record<string, string>)[k]

test('sozlama: yetishmagani asliga, yaroqsizi tushib qoladi, umumiysi hisobga olinadi', () => {
  const s = toliq('soat', {}, UMUMIY) as Record<string, unknown>
  assert.deepEqual([s.material, s.rang, s.turi, s.format, s.soniyali, s.shahar], ['avto', 'sariq', 'mil', 'h12', true, null])
  assert.equal((toliq('tezlik', {}, UMUMIY) as Record<string, unknown>).rang, 'yashil')
  assert.equal((toliq('tezlik', {}, UMUMIY) as Record<string, unknown>).birlik, 'bayt', 'harorat birligi tezlikka aralashmaydi')
  assert.equal((toliq('kalendar', { boshi: 'du' }, UMUMIY) as Record<string, unknown>).boshi, 'du', 'alohida tanlangani ustun')
  const y = toliq('soat', { material: 'toString', rang: 5, turi: '__proto__', soniyali: 'ha', shahar: { nom: 'X', zona: 'Yolg‘on/Joy' }, boshqa: 1 }, UMUMIY) as Record<string, unknown>
  assert.deepEqual([y.material, y.rang, y.turi, y.soniyali, y.shahar, 'boshqa' in y], ['avto', 'sariq', 'mil', true, null, false])
  assert.deepEqual((toliq('soat', { shahar: { nom: 'Tokio', zona: 'Asia/Tokyo' } }, UMUMIY) as Record<string, unknown>).shahar, { nom: 'Tokio', zona: 'Asia/Tokyo' })
  // Har ta’rifning sharti hamma o‘lchamda yiqilmasdan hisoblanadi.
  for (const [tur, t] of Object.entries(TARIF)) for (const x of t as { shart?: (s: unknown, o: string) => boolean }[]) for (const o of ['kichik', 'orta', 'katta']) x.shart?.(toliq(tur, {}, UMUMIY), o)
})

test('sozlama: AQShda 12 soat, yakshanba va Farengeyt, boshqa joyda yo‘q; tanlov ustun', () => {
  const bosh = () => null
  assert.deepEqual(['format', 'boshi', 'birlik'].map((k) => umumiyQiymat(k, bosh, 'America/Chicago')), ['h12', 'ya', 'f'])
  assert.deepEqual(['format', 'boshi', 'birlik'].map((k) => umumiyQiymat(k, bosh, 'Asia/Tashkent')), ['h24', 'du', 'c'])
  assert.equal(umumiyQiymat('format', () => 'h12', 'Asia/Tashkent'), 'h12')
  assert.equal(umumiyQiymat('format', () => 'buzuq', 'Asia/Tashkent'), 'h24')
})

test('shaharlar: ikki tilda topiladi, yozgi vaqt hisobda', () => {
  assert.equal(shaharQidir('nyu')[0].zona, 'America/New_York')
  assert.equal(shaharQidir('new york')[0].zona, 'America/New_York')
  assert.equal(shaharQidir('San Fr')[0].zona, 'America/Los_Angeles')
  assert.ok(shaharQidir('').length > 10)
  assert.deepEqual(shaharQidir('zzzz'), [])
  assert.ok(shaharQidir('a', 500).every((x: { zona: string }) => zonaYaroqli(x.zona)))
  const farq = (a: string, b: string, d: Date) => zonaFarqi(a, d) - zonaFarqi(b, d)
  assert.equal(farq('Asia/Tashkent', 'Europe/London', new Date('2026-12-27T10:00Z')), 300)
  assert.equal(farq('Asia/Tashkent', 'Europe/London', new Date('2026-07-01T10:00Z')), 240)
  assert.deepEqual([0, 240, -570].map(farqSoni), ['', '+4', '−9:30'])
})

test('kalendar: hafta boshi va ISO hafta raqami', () => {
  assert.equal(oyKunlari(2026, 11)[0].getDay(), 1)
  assert.equal(oyKunlari(2026, 11, 0)[0].getDay(), 0)
  for (const b of [0, 1]) assert.ok(oyKunlari(2026, 10, b).slice(0, 7).some((k: Date) => k.getDate() === 1 && k.getMonth() === 10))
  assert.deepEqual([[2026, 0, 1], [2026, 11, 27], [2026, 11, 28], [2027, 0, 1], [2021, 0, 3]].map(([y, o, k]) => haftaRaqami(new Date(y, o, k))), [1, 52, 53, 53, 53])
})

test('tezlik: Mbit o‘nlik, MB ikkilik', () => {
  assert.deepEqual([12_500_000, 50_000, 0].map((b) => tezlikMatni(b, true).join(' ')), ['100 Mbit/s', '400 Kbit/s', '0 Kbit/s'])
})

test('musiqa: muqova tusi doira bo‘ylab o‘rtalanadi, kulrang muqova rangsiz qoladi', () => {
  const tus = (r: number[][]) => Number(muqovaTusi(r)[0].match(/hsl\((\d+)/)![1])
  assert.ok([0, 1, 359, 360].includes(tus([[255, 0, 8], [255, 8, 0]])), 'qizil qizil qoladi')
  assert.ok(Math.abs(tus([[0, 0, 255]]) - 240) < 2)
  assert.match(muqovaTusi([[90, 90, 90]])[0], /^hsl\(\d+ 12% 42%\)$/)
})
