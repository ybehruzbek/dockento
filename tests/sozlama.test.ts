import assert from 'node:assert/strict'
import { test } from 'node:test'
import { farqSoni, shaharQidir, zonaFarqi, zonaYaroqli } from '../shaharlar.js'
import { CHEGARA, KATTA_SOAT, soatTozala, TARIF, toliq, umumiyQiymat } from '../sozlama.js'
import { tezlikMatni } from '../tezlik.js'
import { zaxiraOqi } from '../zaxira.js'
import { haftaRaqami, oyKunlari } from '../vidjetlar/kalendar.js'
import { muqovaTusi } from '../vidjetlar/musiqa.js'
import { VARIANTLAR } from '../vidjetlar/variantlar.js'
import { bolakOqi, bolaklar, koordinata, lotinNomi, nuqtaOqi, tekis } from '../vidjetlar/xarita-manba.js'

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

test('katta soat: standarti hozirgi ko‘rinish, begona qiymat tushib qoladi, zaxiradan qaytadi', () => {
  const s = toliq(KATTA_SOAT, {}, UMUMIY) as Record<string, unknown>
  assert.deepEqual(TARIF[KATTA_SOAT].map((x) => s[x.kalit]), ['klassik', 'orta', 'oddiy', 'hamma', 'kichik', 'tepada', 'orta'])
  assert.equal((toliq(KATTA_SOAT, { soniya: 'yoq', rangJoyi: 'soniya' }, UMUMIY) as Record<string, unknown>).rangJoyi, 'daqiqa', 'yo‘q soniya bo‘yalmaydi')
  assert.deepEqual(soatTozala({ uslub: 'kontur', olcham: 'toString', rang: 5, joy: '__proto__', boshqa: 'x' }), { uslub: 'kontur' })
  for (const x of [null, 5, 'a', []]) assert.deepEqual(soatTozala(x), {})
  const z = (soat: string) => zaxiraOqi(JSON.stringify({ 'yv-guruhlar': '[{"id":"g","nom":"G","saytlar":[{"id":"1","nom":"a","url":"https://a.uz/"}]}]', 'yv-soat': soat }), {})?.yozuvlar['yv-soat']
  assert.equal(z('{"rang":"kok","joy":"x"}'), '{"rang":"kok"}')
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

test('chegara: asli eski ko‘rinish, yaroqsizi asliga tushadi, zaxiraga faqat tanish qiymat o‘tadi', () => {
  const ol = (s: object) => { const x = toliq('kalendar', s, UMUMIY) as Record<string, unknown>; return CHEGARA.map((c) => x[c.kalit]) }
  assert.deepEqual(ol({}), ['qalin', 'yumaloq', 'nozik'])
  assert.deepEqual(ol({ qobiq: 'yoq', burchak: 'constructor', hoshiya: 7 }), ['yoq', 'yumaloq', 'nozik'])
  const z = zaxiraOqi(JSON.stringify({ 'yv-guruhlar': '[]', 'yv-dock-qobiq': 'yoq', 'yv-dock-burchak': 'x', 'yv-belgi': 'lift', 'yv-fon-loyqa': 'kuchli', 'yv-fon-parda': '9', 'yv-fon': 'r-begona', 'yv-fonlar': '[]' }), {})!
  assert.deepEqual(z.yozuvlar, { 'yv-guruhlar': '[]', 'yv-belgi': 'lift', 'yv-fon-loyqa': 'kuchli', 'yv-dock-qobiq': 'yoq' })
})

test('variantlar: har biri haqiqiy sozlama, takror emas', () => {
  for (const [tur, royxat] of Object.entries(VARIANTLAR)) {
    assert.ok(royxat.length >= 4, tur)
    for (const [olcham, nom, s] of royxat as [string, string, Record<string, unknown>][]) {
      assert.ok(['kichik', 'orta', 'katta'].includes(olcham) && nom, tur)
      const x = toliq(tur, s, UMUMIY) as Record<string, unknown>
      for (const [k, q] of Object.entries(s)) assert.equal(x[k], q, `${tur}: ${k}`)
    }
    assert.equal(new Set(royxat.map(([o, , s]) => o + JSON.stringify(s))).size, royxat.length, tur)
  }
})

test('xarita: koordinata va bo‘laklar', () => {
  assert.deepEqual(tekis({ lat: 0, lon: 0 }, 0), [256, 256])
  const b = bolaklar({ lat: 41.2995, lon: 69.2401 }, 10, [340, 340], [196, 134])
  assert.ok(b.some((x) => x.x === 708 && x.chap <= 196 && x.chap + 512 >= 196 && x.tepa <= 134 && x.tepa + 512 >= 134))
  // Sana chizig‘ida bo‘lak raqami aylanib o‘tadi, manfiy bo‘lmaydi.
  assert.ok(bolaklar({ lat: 0, lon: -179.99 }, 8, [340, 340], [170, 170]).every((x) => x.x >= 0 && x.x < 256))
  assert.equal(koordinata({ lat: -33.8688, lon: 151.2093 }), '33.87° S, 151.21° E')
  assert.equal(lotinNomi({ name: '\u0422\u043e\u0448', 'name:latin': 'Toshkent' }, 'uz'), 'Toshkent')
  assert.equal(lotinNomi({ name: '\u0422\u043e\u0448' }, 'uz'), null)
  assert.deepEqual([lotinNomi({ 'name:uz': "Kattaqo\u0027rg\u02bbon" }, 'uz'), lotinNomi({ name: "O\u0027Fallon" }, 'en')], ['Kattaqo‘rg‘on', "O\u0027Fallon"])
})

test('xarita: koordinata va xarita havolalari o‘qiladi, shahar nomi nuqta emas', () => {
  const n = (m: string) => { const x = nuqtaOqi(m); return x && [x.lat, x.lon] }
  assert.deepEqual(['39.654, 66.96', ' -33.8 151 ', 'https://www.google.com/maps/@39.6,66.9,12z', 'https://www.google.com/maps/place/X/@39.1,66.1,17z/data=!3d39.6547!4d66.9758', 'https://maps.google.com/?q=39.65%2C66.97', 'https://www.openstreetmap.org/#map=12/39.65/66.97'].map(n), [[39.654, 66.96], [-33.8, 151], [39.6, 66.9], [39.6547, 66.9758], [39.65, 66.97], [39.65, 66.97]])
  assert.deepEqual(['Samarqand', '91, 10', '10, 181', '39.65', '', 'https://maps.app.goo.gl/abc'].map(n), [null, null, null, null, null, null])
})

test('xarita: vektor bo‘lak o‘qiladi, keraksiz qatlam tashlanadi', () => {
  const qism = (m: number, b: number[]) => [m * 8 + 2, b.length, ...b], matn = (s: string) => [...Buffer.from(s)]
  // moveTo(100,100) lineTo(+50,0) lineTo(0,+50) closePath
  const f = [...qism(2, [0, 0]), 3 * 8, 3, ...qism(4, [9, 200, 1, 200, 1, 18, 100, 0, 0, 100, 15])]
  const qatlam = (nom: string) => qism(3, [...qism(1, matn(nom)), ...qism(2, f), ...qism(3, matn('class')), ...qism(4, qism(1, matn('wood'))), 5 * 8, 200, 1])
  const r = bolakOqi(new Uint8Array([...qatlam('landcover'), ...qatlam('poi')]), new Set(['landcover']))
  assert.deepEqual(Object.keys(r), ['landcover'])
  const [x] = r.landcover, [halqa] = x.shakl()
  assert.deepEqual([x.tur, x.x, [...halqa], halqa.yopiq], [3, { class: 'wood' }, [[0.5, 0.5], [0.75, 0.5], [0.75, 0.75]], true])
})
