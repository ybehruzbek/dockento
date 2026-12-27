import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atomOqi, hammaXatlar, hisoblarTozala, sarlavhaSoni, xatVaqti, yangiSoni } from '../vidjetlar/pochta-manba.js'
import { miniMoslash } from '../joylash.js'
import { aslSozlama } from '../sozlama.js'
import { zaxiraOqi } from '../zaxira.js'

const xat = (mavzu: string, kim: string, vaqt: string, url = 'https://mail.google.com/mail?account_id=a@b.uz&amp;message_id=1&amp;view=conv') =>
  `<entry><title>${mavzu}</title><summary>x</summary><link rel="alternate" href="${url}" type="text/html"/><modified>${vaqt}</modified><issued>${vaqt}</issued><id>tag:1</id><author><name>${kim}</name><email>k@x.uz</email></author></entry>`
const feed = (ichi = '', soni = 0) => `<?xml version="1.0" encoding="UTF-8"?><feed version="0.3" xmlns="http://purl.org/atom/ns#"><title>Gmail - Inbox for Ali@Kompaniya.uz</title><tagline>x</tagline><fullcount>${soni}</fullcount><link rel="alternate" href="https://mail.google.com/mail" type="text/html"/><modified>2026-12-27T10:00:00Z</modified>${ichi}</feed>`

test('gmail: manzil, soni va xatlar o‘qiladi, belgilar yechiladi', () => {
  assert.deepEqual(atomOqi(feed()), { manzil: 'ali@kompaniya.uz', soni: 0, xatlar: [] })
  const r = atomOqi(feed(xat('A &amp;lt;b&gt; &#39;x&#x2019;', 'Vali', '2026-12-27T10:00:00Z') + xat('', '', '2026-12-26T10:00:00Z'), 25))!
  assert.equal(r.soni, 25)
  assert.deepEqual(r.xatlar[0], { kimdan: 'Vali', mavzu: 'A &lt;b> \'x’', vaqt: Date.UTC(2026, 11, 27, 10), url: 'https://mail.google.com/mail?account_id=a@b.uz&message_id=1&view=conv' })
  assert.deepEqual([r.xatlar[1].kimdan, r.xatlar[1].mavzu], ['k@x.uz', ''])
  for (const x of ['', '<html><title>Sign in</title></html>', '<feed><title>a@b.uz</title></feed>']) assert.equal(atomOqi(x), null)
  assert.deepEqual(atomOqi(feed(xat('a', 'b', '', 'javascript:alert(1)') + xat('a', 'b', '', 'https://yomon.uz/'), 2))!.xatlar, [], 'begona havola tushib qoladi')
})

test('pochta: varaq nomidagi son', () => {
  for (const [nom, son] of [['(3) Roundcube Webmail :: Kiruvchi', 3], ['Inbox (12) - ali@x.uz', 12], ['[7] Mail', 7], ['5 · Kiruvchi', 5], ['(99+) Mail', 99], ['Kiruvchi', null], ['Mail 2026', null], ['2026-yil hisoboti', null], ['', null], [undefined, null]] as const) assert.equal(sarlavhaSoni(nom), son, String(nom))
})

test('pochta: ro‘yxat tozalanadi, zaxiradan qaytadi, xatlar kirmaydi', () => {
  const g = { id: 'g', nom: 'Gmail', url: 'https://mail.google.com/mail/u/1/', gmail: 'a@b.uz' }, s = { id: 's', nom: 'Ish', url: 'https://mail.x.uz/' }
  assert.deepEqual(hisoblarTozala([g, { ...s, boshqa: 1 }, s, { id: 'y', nom: 'Y', url: 'javascript:alert(1)' }, null, { id: 5 }]), [g, s])
  for (const x of [null, {}, 'a']) assert.deepEqual(hisoblarTozala(x), [])
  const z = zaxiraOqi(JSON.stringify({ 'yv-guruhlar': '[]', 'yv-pochta': JSON.stringify([s]), 'yv-pochta-kesh': '{}' }), {})!.yozuvlar
  assert.deepEqual([JSON.parse(z['yv-pochta']), 'yv-pochta-kesh' in z], [[s], false])
})

test('pochta: hamma hisobning xatlari vaqt bo‘yicha, vaqti qisqa', () => {
  const x = (mavzu: string, vaqt: number) => ({ mavzu, vaqt, kimdan: '', url: '' }), h = [{ id: 'a', nom: 'A', url: '' }, { id: 'b', nom: 'B', url: '' }]
  assert.deepEqual(hammaXatlar(h, { a: { xatlar: [x('1', 5), x('2', 1)] }, b: { xatlar: [x('3', 3)] } }).map((y: { mavzu: string, hisob: { nom: string } }) => y.mavzu + y.hisob.nom), ['1A', '3B', '2A'])
  const hozir = new Date(2026, 11, 27, 22).getTime(), v = (o: number, k: number, s: number, h12 = false) => xatVaqti(new Date(2026, o, k, s, 5).getTime(), hozir, h12)
  assert.deepEqual([v(11, 27, 9), v(11, 27, 15, true), v(11, 27, 0, true), v(10, 3, 9), xatVaqti(0, hozir, false)], ['09:05', '3:05 PM', '12:05 AM', '03.11', ''])
})

test('pochta mini: har hisob alohida ikonkada, qo‘shilgani va o‘chirilgani ergashadi', () => {
  let n = 0
  const m = (id: string, hisob?: string, olcham = 'mini') => ({ id, tur: 'pochta', olcham, chet: 'ong', u: 0, q: 0, sozlama: hisob ? { fon: false, hisob } : {} })
  const mos = (r: ReturnType<typeof m>[], bor: string[], kerak: string[]) => miniMoslash(r, bor, kerak, () => `y${++n}`)
  const kor = (r: { id: string, u: number, sozlama: { hisob?: string | null } }[]) => r.map((v) => [v.id, v.u, v.sozlama.hisob ?? null])
  const uch = mos([m('a')], ['1', '2', '3'], ['1', '2', '3'])
  assert.deepEqual(kor(uch), [['a', 0, '1'], ['y1', 1, '2'], ['y2', 2, '3']])
  assert.equal(uch[0].sozlama.fon, false, 'mini fonsiz boshlanadi')
  assert.equal(mos(uch, ['1', '2', '3'], []), uch)
  assert.equal(mos([m('a', '1')], ['1', '2'], []).length, 1, 'ataylab olib tashlangan ikonka qaytib chiqmaydi')
  assert.deepEqual(kor(mos(uch, ['1', '3'], [])), [['a', 0, '1'], ['y2', 2, '3']])
  assert.deepEqual(kor(mos(uch, ['1', '2', '3', '4'], ['4'])).at(-1), ['y3', 3, '4'])
  const bosh = mos(uch, [], [])
  assert.deepEqual(kor(bosh), [['a', 0, null]], 'oxirgisi “qo‘shish” bo‘lib qoladi')
  assert.deepEqual(kor(mos(bosh, ['5'], ['5'])), [['a', 0, '5']])
  assert.deepEqual(kor(mos([m('a', '1'), m('b')], ['1'], ['1'])), [['a', 0, '1'], ['b', 0, '1']], 'hammasi ko‘rinib tursa ham qo‘shilgani yo‘qolmaydi')
  const katta = [m('k', undefined, 'katta')]
  assert.equal(mos(katta, ['1'], ['1']), katta)
  assert.deepEqual(aslSozlama({ olcham: 'mini', sozlama: { hisob: '1', rang: 'kok', fon: true } }), { hisob: '1', fon: false })
})

test('pochta: ikonkada faqat oxirgi ochilgandan keyin kelgani sanaladi', () => {
  const k = (vaqtlar: number[], soni: number, holat = 'bor') => ({ holat, soni, xatlar: vaqtlar.map((vaqt) => ({ vaqt })) })
  assert.deepEqual(yangiSoni(k([9, 5, 3], 50), 5), { n: 1, kop: false }, 'eski 49 tasi yangi emas')
  assert.deepEqual(yangiSoni(k([9, 5, 3], 50), 9), { n: 0, kop: false })
  assert.deepEqual(yangiSoni(k([9, 5, 3], 50), 5, true), { n: 50, kop: false })
  assert.deepEqual(yangiSoni(k([9, 8], 50), 1), { n: 2, kop: true }, 'ko‘ringanining hammasi yangi: ko‘proq bo‘lishi mumkin')
  assert.deepEqual(yangiSoni(k([9, 8], 2), 1), { n: 2, kop: false })
  assert.deepEqual(yangiSoni(k([], 4, 'havola'), 9), { n: 4, kop: false }, 'boshqa saytlarda varaq nomidagi son')
  assert.deepEqual(yangiSoni({ holat: 'xato', soni: null, xatlar: [] }, 1), { n: null, kop: false })
})
