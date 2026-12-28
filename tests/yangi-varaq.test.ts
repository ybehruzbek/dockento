import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { egri, qadam } from '../harakat.js'
import { bogla, hajm, joylashtir, joyTarqat, joyTengla, qadamla, yaroqliVidjetlar } from '../joylash.js'
import { boshlangich, tayyorGuruhlar, yangilari, guruhSur, saytManzili, saytNomi, saytOchir, saytQoy, saytSur, saytTop, yaroqli } from '../saytlar.js'
import { silliqYol, tezlikMatni } from '../tezlik.js'
import { EN, t as tarjima } from '../til.js'
import { zaxiraOqi, zaxiraYasa } from '../zaxira.js'

const ILDIZ = new URL('../', import.meta.url)
type Guruh = { nom: string; saytlar: { nom: string; url: string }[] }

test('yangi varaq: sayt manzili to‘liqlanadi, xavfli va noto‘g‘risi rad etiladi', () => {
  assert.equal(saytManzili(' github.com '), 'https://github.com/')
  assert.equal(saytManzili('http://a.uz/b?c=1'), 'http://a.uz/b?c=1')
  assert.equal(saytManzili('localhost:3210'), 'http://localhost:3210/')
  assert.equal(saytManzili('192.168.1.1'), 'http://192.168.1.1/')
  for (const m of ['', 'salom', 'a b.uz', 'javascript:alert(1)', 'data:text/html,x', 'file:///c:/x', 'ftp://a.uz', 'https://u:p@a.uz', '.uz', '..', 'a..uz']) assert.equal(saytManzili(m), null, m)
})

test('yangi varaq: nom manzildan olinadi', () => {
  assert.deepEqual(['https://dash.cloudflare.com/', 'https://www.upwork.com/', 'https://portal.edu.uz/', 'http://192.168.1.1/', 'http://localhost:3000/'].map(saytNomi), ['Cloudflare', 'Upwork', 'Portal', '192.168.1.1', 'localhost'])
})

test('yangi varaq: birinchi ochilishda guruhlar xatcho‘p va ko‘p kiriladiganlardan, takrorsiz', () => {
  const g: Guruh[] = boshlangich(
    [{ title: 'Dokploy', url: 'https://dokploy.com/' }, { title: 'Ish', children: [{ title: '', url: 'https://www.upwork.com/' }, { title: 'Ichki', children: [{ title: 'Eskiz', url: 'https://eskiz.uz/' }] }] }, { title: 'Skript', url: 'javascript:1' }, { title: 'Bo‘sh', children: [] }],
    [{ title: 'Upwork', url: 'https://upwork.com/' }, { title: 'GitHub', url: 'https://github.com/' }, { title: 'x', url: 'chrome://history' }],
  )
  assert.deepEqual(g.map((x) => [x.nom, x.saytlar.map((s) => s.nom)]), [['Xatcho‘plar', ['Dokploy']], ['Ish', ['Upwork', 'Eskiz']], ['Ko‘p kiriladigan', ['GitHub']]])
  assert.deepEqual(boshlangich([], []).map((x: Guruh) => x.saytlar.length), [0])
})

test('yangi varaq: sayt va guruh ko‘chirilganda hech narsa yo‘qolmaydi va ikkilanmaydi', () => {
  const s = (id: string) => ({ id, nom: id, url: `https://${id}.uz/` })
  const g = [{ id: 'A', nom: 'A', saytlar: ['a1', 'a2', 'a3'].map(s) }, { id: 'B', nom: 'B', saytlar: ['b1'].map(s) }, { id: 'C', nom: 'C', saytlar: [] }]
  const k = (x: typeof g) => x.map((y) => `${y.id}:${y.saytlar.map((z) => z.id).join('')}`).join(' ')
  const asl = k(g)

  assert.equal(k(saytQoy(g, s('a1'), 'B', 0)), 'A:a2a3 B:a1b1 C:')
  assert.equal(k(saytQoy(g, s('a1'), 'yo‘q')), 'A:a2a3 B:b1 C:a1', 'guruh o‘chib ketgan bo‘lsa oxirgisiga')
  assert.equal(saytQoy([], s('x'), 'A')[0].saytlar.length, 1)
  assert.equal(k(saytSur(g, 'a2', -1)), 'A:a2a1a3 B:b1 C:')
  assert.equal(k(saytSur(g, 'a3', 1)), 'A:a1a2 B:a3b1 C:')
  assert.equal(k(saytSur(g, 'b1', -1)), 'A:a1a2a3b1 B: C:')
  for (const x of [saytSur(g, 'a1', -1), saytSur(g, 'yo‘q', 1), guruhSur(g, 'A', -1), guruhSur(g, 'C', 1), guruhSur(g, 'yo‘q', 1)]) assert.equal(x, g)
  assert.equal(k(guruhSur(g, 'A', 1)), 'B:b1 A:a1a2a3 C:')

  // O‘chirib, orada boshqa ish qilib, keyin qaytarish: oradagi ish saqlanadi.
  const t = saytTop(g, 'a2')!
  const orada = saytQoy(saytOchir(g, 'a2'), s('yangi'), 'B')
  assert.equal(k(saytQoy(orada, t.sayt, t.guruhId, t.joy)), 'A:a1a2a3 B:b1yangi C:')
  assert.equal(k(g), asl, 'asl ro‘yxat o‘zgarmaydi')
})

test('yangi varaq: xotiradagi buzuq ro‘yxat sahifani yiqitmaydi', () => {
  assert.equal(yaroqli('salom'), null)
  assert.equal(yaroqli(null), null)
  const s = { id: '1', nom: 'a', url: 'https://a.uz/' }
  assert.deepEqual(yaroqli([null, { id: 'g', nom: 'G', saytlar: [s, s, { id: '2', nom: 'x', url: 'javascript:1' }, 5] }, { id: 'g', nom: 'takror', saytlar: [] }, { id: 'h' }]), [{ id: 'g', nom: 'G', saytlar: [s] }])
})

test('yangi varaq: prujina maqsadga yetadi, sonish 1 da oshib ketmaydi', () => {
  let x = 0, v = 0, eng = 0
  for (let i = 0; i < 90; i++) { [x, v] = qadam(x, v, 1, 1 / 60, { sonish: 1, javob: 0.35 }); eng = Math.max(eng, x) }
  assert.ok(Math.abs(x - 1) < 0.001 && eng <= 1.0005, `${x} ${eng}`)
  const [uzoq] = qadam(0, 0, 1, 5, { sonish: 0.8, javob: 0.2 })
  assert.ok(Math.abs(uzoq - 1) < 0.01, 'uzoq kadr portlamaydi')
  const e = egri({ sonish: 0.78, javob: 0.4 })
  assert.match(e.easing, /^linear\(0,.*,1\)$/)
  assert.ok(e.duration > 200 && e.duration < 1000, String(e.duration))
})

test('yangi varaq: tezlik matni va chizmasi', () => {
  assert.deepEqual([0, 1536, 1_100_000, 6_100_000, 250_000_000].map((b) => tezlikMatni(b).join(' ')), ['0 KB/s', '2 KB/s', '1,0 MB/s', '5,8 MB/s', '238 MB/s'])
  assert.match(silliqYol([0, 5, 10], 100, 40, 10), /^M0\.0 38\.0C/)
})

test('yangi varaq: vidjetlar ustma-ust tushmaydi, sig‘magani yashirinadi, joyi saqlanadi', () => {
  const v = (id: string, olcham: string, chet: string, u: number, q: number) => ({ id, olcham, chet, u, q })
  const ekran = { eni: 1536, boyi: 680, tosiq: [{ x: 508, y: 160, w: 520, h: 190 }, { x: 540, y: 500, w: 456, h: 180 }] }
  const royxat = [v('a', 'orta', 'chap', 0, 0), v('b', 'orta', 'chap', 0, 0), v('c', 'katta', 'ong', 0, 0), v('d', 'kichik', 'ong', 1, 1), v('e', 'orta', 'chap', 4, 2)]
  const j = joylashtir(royxat, ekran)
  assert.deepEqual(j.get('a'), [20, 20])
  const qutilar = royxat.map((x) => { const [w, h] = hajm(x.olcham), [X, Y] = j.get(x.id)!; return { x: X, y: Y, w, h } }).concat(ekran.tosiq)
  qutilar.forEach((a, i) => qutilar.slice(i + 1).forEach((b) => assert.ok(a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h, JSON.stringify([a, b]))))

  assert.equal(joylashtir([v('a', 'katta', 'chap', 0, 0)], { eni: 300, boyi: 300 }).get('a'), null)
  // O‘ng chetdagi vidjet oyna toraysa ham o‘ng chetda qoladi.
  assert.deepEqual([1536, 1200].map((eni) => joylashtir([v('a', 'kichik', 'ong', 1, 0)], { eni, boyi: 600 }).get('a')![0]), [1264, 928])
  for (const [x, eni] of [[20, 1536], [284, 1536], [1264, 1536], [1352, 1536]]) {
    const b = bogla(x + 9, 111, 164, eni)
    assert.deepEqual(joylashtir([{ id: 'a', olcham: 'kichik', ...b }], { eni, boyi: 600 }).get('a'), [x, 108], String(x))
  }
})

test('yangi varaq: klaviatura bilan vidjet soat va Dock ustidan narigi tomonga o‘tadi', () => {
  for (const [eni, boyi] of [[1536, 680], [1366, 624], [1920, 940]]) {
    const tosiq = [{ x: eni / 2 - 260, y: 150, w: 520, h: 200 }, { x: eni / 2 - 350, y: boyi - 172, w: 700, h: 172 }], ekran = { eni, boyi, tosiq }
    let v = { id: 'a', olcham: 'kichik', chet: 'chap', u: 0, q: 1 }, n = 0
    for (let j; (j = qadamla('a', [1, 0], [v], ekran)) && n < 30; n++) v = { ...v, ...j }
    assert.equal(joylashtir([v], ekran).get('a')![0], eni - 20 - 164, `${eni}`)
    assert.ok(n < 25, 'cheksiz aylanmaydi')
  }
  assert.equal(qadamla('a', [-1, 0], [{ id: 'a', olcham: 'kichik', chet: 'chap', u: 0, q: 0 }], { eni: 1536, boyi: 680 }), null)
})

test('yangi varaq: buzuq vidjet ro‘yxati tozalanadi', () => {
  const T = { soat: ['kichik', 'katta'] }
  assert.equal(yaroqliVidjetlar({}, T), null)
  assert.deepEqual(yaroqliVidjetlar([{ id: '1', tur: 'soat', olcham: 'kichik', chet: 'x', u: -3, q: 1.5, sozlama: 'y' }, { id: '1', tur: 'soat', olcham: 'katta' }, { id: '2', tur: 'yo‘q', olcham: 'katta' }, { id: '3', tur: 'soat', olcham: 'orta' }, null], T), [{ id: '1', tur: 'soat', olcham: 'kichik', chet: 'chap', u: 0, q: 0, sozlama: {} }])
})

test('yangi varaq: Chrome mavzusida yozuvlar o‘qiladi', () => {
  const { colors } = JSON.parse(readFileSync(new URL('mavzu/manifest.json', ILDIZ), 'utf8')).theme
  const yorqinlik = (c: number[]) => c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  for (const [matn, fon] of [['tab_text', 'toolbar'], ['bookmark_text', 'toolbar'], ['toolbar_button_icon', 'toolbar'], ['omnibox_text', 'omnibox_background'], ['tab_background_text', 'background_tab'], ['tab_background_text_inactive', 'background_tab_inactive']]) {
    const [past, baland] = [yorqinlik(colors[matn]), yorqinlik(colors[fon])].sort((a, b) => a - b)
    const nisbat = (baland + 0.05) / (past + 0.05)
    assert.ok(nisbat >= 4.5, `${matn}/${fon}: ${nisbat.toFixed(1)}`)
  }
})

test('yangi varaq: kerakli fayllar bor, matnda kirill va ASCII apostrof yo‘q', () => {
  const m = JSON.parse(readFileSync(new URL('manifest.json', ILDIZ), 'utf8'))
  const fonlar = ['shafaq', 'okean', 'qum'].flatMap((f) => ['kun', 'tun'].flatMap((v) => [`fon/${f}-${v}.webp`, `fon/${f}-${v}-kichik.webp`]))
  for (const f of [m.chrome_url_overrides.newtab, ...Object.values<string>(m.icons), 'shrift/dm-sans.woff2', ...fonlar]) assert.ok(existsSync(new URL(f, ILDIZ)), f)
  for (const f of readdirSync(ILDIZ, { recursive: true }).map(String).filter((n) => !/^(yordamchi|sinov|tests|dokon|node_modules|\.git|\.claude)\b/.test(n)).filter((n) => /\.(html|js|json|css|md)$/.test(n))) {
    const t = readFileSync(new URL(f, ILDIZ), 'utf8')
    assert.doesNotMatch(t, /[\u0400-\u04FF]/, `${f}: kirill`)
    assert.doesNotMatch(t, /[oOgG]'[a-z]/, `${f}: ASCII apostrof`)
  }
})

test('til: koddagi va sahifadagi har matnning inglizchasi bor', () => {
  const kodlar = [...readdirSync(ILDIZ), ...['vidjetlar', 'chiroqdum', 'belgilar'].flatMap((p) => readdirSync(new URL(`${p}/`, ILDIZ)).map((n) => `${p}/${n}`))].filter((n) => n.endsWith('.js') && n !== 'til.js')
  const matnlar = kodlar.flatMap((f) => [...readFileSync(new URL(f, ILDIZ), 'utf8').matchAll(/\bt\('([^']+)'/g)].map((m) => m[1]))
  const html = readFileSync(new URL('sahifa.html', ILDIZ), 'utf8')
  matnlar.push(...[...html.matchAll(/aria-label="([^"]+)"/g), ...html.matchAll(/>([^<>\n]*[a-z]{2}[^<>\n]*)</g)].map((m) => m[1].trim()))
  assert.ok(matnlar.length > 100, String(matnlar.length))
  assert.deepEqual([...new Set(matnlar)].filter((x) => !(x in EN)), [])
  // Qiymat o‘rinlari ikkala tilda bir xil.
  for (const [uz, en] of Object.entries(EN)) assert.deepEqual(en.match(/\{\d\}/g)?.sort() ?? [], uz.match(/\{\d\}/g)?.sort() ?? [], uz)
  assert.equal(tarjima('“{0}” o‘chirildi', 'A$&'), '“A$&” o‘chirildi')
})

test('zaxira: qaytib o‘qiladi, begona va xavfli yozuvlar tushib qoladi', () => {
  const T = { soat: ['kichik'] }
  const xotira: Record<string, string> = { 'yv-guruhlar': JSON.stringify([{ id: 'g', nom: 'G', saytlar: [{ id: '1', nom: 'a', url: 'https://a.uz/' }, { id: '2', nom: 'x', url: 'javascript:1' }] }]), 'yv-vidjetlar': '[{"id":"1","tur":"soat","olcham":"kichik","chet":"ong","u":1,"q":0,"sozlama":{}}]', 'yv-fon': 'qum', 'yv-ob-havo:1,2': 'kesh' }
  const matn = zaxiraYasa((k) => xotira[k] ?? null, new Date(0))
  assert.doesNotMatch(matn, /kesh/)
  const z = zaxiraOqi(matn, T)!
  assert.deepEqual([z.guruhSoni, z.saytSoni, Object.keys(z.yozuvlar)], [1, 1, ['yv-guruhlar', 'yv-vidjetlar', 'yv-fon']])
  assert.doesNotMatch(z.yozuvlar['yv-guruhlar'], /javascript/)
  assert.equal(zaxiraOqi(JSON.stringify(xotira), T)!.saytSoni, 1, 'eski, o‘ramsiz nusxa ham o‘qiladi')
  assert.equal(zaxiraOqi(JSON.stringify({ ...xotira, 'yv-fon': 'x', 'yv-til': 5, boshqa: '1' }), T)!.yozuvlar['yv-fon'], undefined)
  for (const m of ['', 'salom', 'null', '[]', '{}', '{"yv-guruhlar":"5"}', '{"dastur":"dockento"}']) assert.equal(zaxiraOqi(m, T), null, m)
})

test('xatcho‘plar: Dock’da bori ikkinchi marta qo‘shilmaydi', () => {
  const s = (url: string) => ({ id: url, nom: url, url })
  const bor = [{ id: 'A', nom: 'A', saytlar: [s('https://a.uz/')] }]
  assert.deepEqual(yangilari(bor, [{ id: 'B', nom: 'B', saytlar: [s('https://a.uz/'), s('https://b.uz/')] }, { id: 'C', nom: 'C', saytlar: [s('https://a.uz/')] }]).map((g) => [g.id, g.saytlar.length]), [['B', 1]])
  const tayyor = tayyorGuruhlar()
  assert.deepEqual(yaroqli(tayyor), tayyor)
})

test('do‘kon: o‘rnatishda faqat belgi ruxsati, qolgani so‘raladi', () => {
  const m = JSON.parse(readFileSync(new URL('manifest.json', ILDIZ), 'utf8'))
  assert.deepEqual(m.permissions, ['favicon', 'nativeMessaging'])
  assert.deepEqual(m.optional_permissions, ['bookmarks', 'topSites'])
  assert.equal(m.host_permissions, undefined)
  assert.deepEqual(m.optional_host_permissions, ['https://*/*', 'http://*/*'], 'pochta saytlari: faqat qo‘shilgani so‘raladi')
  for (const til of ['en', 'uz']) assert.ok(JSON.parse(readFileSync(new URL(`_locales/${til}/messages.json`, ILDIZ), 'utf8')).tavsif.message.length <= 132)
})

test('ob-havo va xarita joyi bitta: biri o‘zgarsa jufti ergashadi, ataylab boshqa shahar tanlangani qoladi', () => {
  type J = { nom: string, lat: number, lon: number, aniq?: boolean } | null
  const v = (id: string, tur: string, shahar: J = null) => ({ id, tur, olcham: 'orta', chet: 'chap', u: 0, q: 0, sozlama: { rang: 'kok', shahar } })
  const nomlar = (r: { sozlama: { shahar: J } }[]) => r.map((x) => x.sozlama.shahar?.nom ?? null)
  const T = { nom: 'Toshkent', lat: 41.2995, lon: 69.2401 }, L = { nom: 'London', lat: 51.5, lon: -0.12 }, K = { nom: 'Kattaqo‘rg‘on', lat: 39.8912, lon: 66.2688, aniq: true }
  const r = joyTarqat([v('o', 'ob-havo', T), v('x', 'xarita'), v('s', 'soat')], 'x', K)
  assert.deepEqual(r.map((x: { sozlama: unknown }) => x.sozlama), [{ rang: 'kok', shahar: { nom: K.nom, lat: 39.89, lon: 66.27 } }, { rang: 'kok', shahar: K }, { rang: 'kok', shahar: null }], 'ob-havoga aniq nuqta berilmaydi')
  assert.equal(joyTengla(r), r, 'yaxlitlangani ham shu joy')
  assert.deepEqual(nomlar(joyTarqat(r, 'o', L)), ['London', 'London', null])
  assert.deepEqual(nomlar(joyTarqat([v('s', 'soat', T), v('x', 'xarita', T)], 's', L)), ['London', 'Toshkent'], 'soat shahri alohida')
  // Avval har xil saqlangan yoki yangi qo‘shilgan juft
  assert.deepEqual(nomlar(joyTengla([v('o', 'ob-havo', T), v('x', 'xarita', K)])), [K.nom, K.nom])
  assert.deepEqual(nomlar(joyTengla([v('o', 'ob-havo', L), v('x', 'xarita')])), ['London', 'London'])
  // Ikki ob-havo: faqat xarita bilan bir joyda turgani ergashadi
  const ikki = [v('o', 'ob-havo', T), v('o2', 'ob-havo', L), v('x', 'xarita', T)]
  assert.equal(joyTengla(ikki), ikki)
  assert.deepEqual(nomlar(joyTarqat(ikki, 'x', K)), [K.nom, 'London', K.nom])
  assert.deepEqual(nomlar(joyTarqat(ikki, 'o2', K)), ['Toshkent', K.nom, 'Toshkent'])
})

test('mini vidjetlar zich turadi, katta vidjetga tegmaydi, sudralgan joyida qoladi', () => {
  const v = (id: string, olcham: string, u: number, q = 0) => ({ id, olcham, chet: 'ong', u, q }), ekran = { eni: 1536, boyi: 680 }
  const j = joylashtir([v('a', 'mini', 0), v('b', 'mini', 1), v('c', 'mini', 2)], ekran)
  assert.deepEqual(['a', 'b', 'c'].map((id) => j.get(id)), [[1464, 20], [1400, 20], [1336, 20]])
  const k = joylashtir([v('k', 'kichik', 0), v('a', 'mini', 0)], ekran), [x, y] = k.get('a')!, [kx, ky] = k.get('k')!
  assert.ok(x + 52 + 11 <= kx || y >= ky + 164 + 11, 'kattasi bilan orasi ochiq')
  assert.deepEqual(bogla(1400, 212, 52, 1536), { chet: 'ong', u: 1, q: 3 })
  assert.deepEqual(qadamla('a', [-1, 0], [v('a', 'mini', 0)], ekran), { chet: 'ong', u: 1, q: 0 })
})

test('ochilish: hamma modul oldindan yuklanadi, ortiqchasi yo‘q', () => {
  // Aks holda brauzer importlarni qavatma-qavat topadi va sahifa kechroq chiqadi.
  const bor = new Set<string>()
  const yur = (f: string) => {
    if (bor.has(f)) return
    bor.add(f)
    for (const [, m] of readFileSync(new URL(f, ILDIZ), 'utf8').matchAll(/^import [^'"]*from '([^']+)'/gm)) yur(new URL(m, new URL(f, 'file:///x/')).pathname.replace(/^\/x\//, ''))
  }
  yur('sahifa.js')
  bor.delete('sahifa.js')
  const html = readFileSync(new URL('sahifa.html', ILDIZ), 'utf8')
  assert.deepEqual([...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]).sort(), [...bor].sort())
})
