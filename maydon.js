import { harakatsiz, JONLI, siljit } from './harakat.js'
import { bogla, hajm, joylashtir, qadamla, yaroqliVidjetlar } from './joylash.js'
import { buyruq, kuzat } from './manba.js'
import { menyuNuqtasi, menyuOch, menyuYop } from './oynalar.js'
import { t } from './til.js'
import { $, chizgi, oqi, saqla, xabarBer, xabarYop, yarat } from './umumiy.js'
import { VIDJETLAR } from './vidjetlar/royxat.js'

const KALIT = 'yv-vidjetlar', NOMI = { kichik: t('Kichik'), orta: t('O‘rta'), katta: t('Katta') }
export const TURLAR = Object.fromEntries(Object.values(VIDJETLAR).map((v) => [v.id, v.olchamlar]))
const maydon = $('#maydon'), soya = yarat('div', { class: 'joy-soyasi', hidden: true })
const ishlayotgan = new Map() // id → { el, toxtat, kalit }
let royxat = []

// Do‘kon versiyasida musiqa va tezlik yo‘q: ob-havo tepaga chiqadi.
const BOSHLANGICH = [
  ['musiqa', 'orta', 'chap', 0, 0], ['ob-havo', 'orta', 'chap', 0, VIDJETLAR.musiqa ? 2 : 0],
  ['kalendar', 'kichik', 'ong', 0, 0], ['soat', 'kichik', 'ong', 2, 0], ['tezlik', 'kichik', 'ong', 0, 2],
]
const yangi = (tur, olcham, chet, u, q) => ({ id: crypto.randomUUID(), tur, olcham, chet, u, q, sozlama: {} })

/* ---------- Vidjetni ishga tushirish ---------- */
function boshla(v, joy, muhit) {
  // Bitta vidjet yiqilsa ish stoli yiqilmasin.
  try { return VIDJETLAR[v.tur].boshla(joy, { olcham: v.olcham, sozlama: v.sozlama, kuzat, buyruq, sozlamaQoy: () => {}, ...muhit }) ?? (() => {}) } catch (e) {
    console.error(v.tur, e)
    joy.replaceChildren(yarat('p', { class: 'vidjet-xato' }, t('Vidjet ochilmadi')))
    return () => {}
  }
}
const kalitOl = (v) => `${v.tur}|${v.olcham}|${JSON.stringify(v.sozlama)}`

function vidjetOl(v) {
  const eski = ishlayotgan.get(v.id)
  if (eski?.kalit === kalitOl(v)) return eski.el
  const el = eski?.el ?? yarat('section', { class: 'vidjet-qobiq', tabindex: '0', 'data-id': v.id })
  eski?.toxtat()
  el.dataset.olcham = v.olcham
  el.setAttribute('aria-label', t('{0} vidjeti', VIDJETLAR[v.tur].nom))
  const ichi = yarat('div', { class: 'vidjet-ichi' })
  el.replaceChildren(ichi)
  const yozuv = { el, toxtat: () => {}, kalit: kalitOl(v) }
  ishlayotgan.set(v.id, yozuv)
  yozuv.toxtat = boshla(v, ichi, {
    buyruq,
    sozlamaQoy(k, q) {
      const h = royxat.find((x) => x.id === v.id)
      if (!h) return
      h.sozlama = { ...h.sozlama, [k]: q }
      yozuv.kalit = kalitOl(h) // o‘zi o‘zgartirgani uchun qayta boshlanmaydi
      saqla(KALIT, royxat)
    },
  })
  return el
}

/* ---------- Joylash ---------- */
function chegara() {
  // Dock, katta soat va sozlama tugmasi — band joylar; Dock’ning ikki yoni esa vidjetga ochiq.
  const tosiq = ['#dock', 'main', '.sozla'].map((s) => $(s)).filter((e) => !e.hidden).map((e) => e.getBoundingClientRect())
  // Chiroqdum Dock ustida yuradi: vidjet uning yo‘lini to‘smasin.
  if ($('#chiroqdum:not([hidden])')) { const d = tosiq[0]; tosiq.push(new DOMRect(d.x, d.y - 100, d.width, 100)) }
  return { eni: innerWidth, boyi: innerHeight - 16, tosiq: tosiq.map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height })) }
}

/** Birinchi bo‘lib `oldin` joylanadi: sudralayotgan vidjet o‘z joyini oladi, qolganlari undan qochadi. */
function qoy(oldin) {
  const tartib = oldin ? [royxat.find((v) => v.id === oldin), ...royxat.filter((v) => v.id !== oldin)] : royxat
  const joylar = joylashtir(tartib, chegara())
  for (const v of royxat) {
    const j = joylar.get(v.id), { el } = ishlayotgan.get(v.id)
    el.hidden = !j
    if (j && sudrash?.id !== v.id) el.style.cssText = `left:${j[0]}px;top:${j[1]}px`
  }
  return joylar
}

const qobiqlar = () => [...maydon.querySelectorAll('.vidjet-qobiq:not([hidden]):not([data-sudralmoqda])')]

function chiz(jonli = true) {
  const ish = () => {
    for (const [id, w] of ishlayotgan) if (!royxat.some((v) => v.id === id)) { w.toxtat(); w.el.remove(); ishlayotgan.delete(id) }
    for (const v of royxat) { const el = vidjetOl(v); if (!el.isConnected) maydon.append(el) }
    qoy()
  }
  if (jonli) siljit(qobiqlar, ish)
  else ish()
}

/** Vidjetni yangilab, joy talashganda ustun bo‘lishi uchun ro‘yxat boshiga o‘tkazadi. */
function oldinga(id, ozgarish) {
  const v = royxat.find((x) => x.id === id)
  return v ? [{ ...v, ...ozgarish }, ...royxat.filter((x) => x !== v)] : royxat
}

function yoz(x) {
  royxat = x
  saqla(KALIT, royxat)
  xabarYop()
  chiz()
}

/* ---------- Sudrash ---------- */
let sudrash = null
const BOSILADIGAN = 'button,a,input,textarea,[role=slider],[role=listbox],[data-sudralmasin]'

maydon.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.vidjet-qobiq')
  if (!el || e.button || sudrash || e.target.closest(BOSILADIGAN)) return
  const r = el.getBoundingClientRect()
  sudrash = { el, id: el.dataset.id, p: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.x, dy: e.clientY - r.y }
})

addEventListener('pointermove', (e) => {
  const s = sudrash
  if (!s || e.pointerId !== s.p) return
  if (!s.oldingi) {
    if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6) return // qo‘l titrashi sudrash emas
    s.oldingi = structuredClone(royxat)
    s.el.dataset.sudralmoqda = ''
    document.body.dataset.sudrash = ''
    for (const a of s.el.getAnimations()) a.cancel()
    s.el.animate([{ scale: 1 }, { scale: 1.035 }], { ...JONLI, fill: 'forwards', id: 'kotar' })
    soya.hidden = false
  }
  const x = e.clientX - s.dx, y = e.clientY - s.dy
  s.el.style.left = `${x}px`
  s.el.style.top = `${y}px`
  const v = royxat.find((q) => q.id === s.id), [w, h] = hajm(v.olcham), joy = bogla(x, y, w, innerWidth)
  if (joy.chet === s.joy?.chet && joy.u === s.joy.u && joy.q === s.joy.q) return
  s.joy = joy
  Object.assign(v, joy)
  siljit(qobiqlar, () => { s.nishon = qoy(s.id).get(s.id) })
  if (s.nishon) soya.style.cssText = `width:${w}px;height:${h}px;transform:translate(${s.nishon[0]}px,${s.nishon[1]}px)`
})

function tugat(bekor) {
  const s = sudrash
  sudrash = null
  if (!s?.oldingi) return
  delete document.body.dataset.sudrash
  soya.hidden = true
  if (bekor) royxat = s.oldingi
  else {
    // Qochgan vidjetlar yangi joyida qoladi: qo‘yib yuborilganda yana sakrab ketmasin.
    const joylar = joylashtir([royxat.find((v) => v.id === s.id), ...royxat.filter((v) => v.id !== s.id)], chegara())
    for (const v of royxat) { const j = joylar.get(v.id); if (j) Object.assign(v, bogla(j[0], j[1], hajm(v.olcham)[0], innerWidth)) }
    saqla(KALIT, royxat)
  }
  const eski = s.el.getBoundingClientRect()
  delete s.el.dataset.sudralmoqda
  siljit(() => qobiqlar().filter((q) => q !== s.el), () => qoy(bekor ? undefined : s.id))
  for (const a of s.el.getAnimations()) a.cancel()
  if (harakatsiz()) return
  const r = s.el.getBoundingClientRect()
  s.el.animate([{ transform: `translate(${eski.x + eski.width / 2 - r.x - r.width / 2}px,${eski.y + eski.height / 2 - r.y - r.height / 2}px) scale(1.035)` }, { transform: 'none' }], { ...JONLI, id: 'siljish' })
}
addEventListener('pointerup', (e) => { if (e.pointerId === sudrash?.p) tugat(false) })
addEventListener('pointercancel', (e) => { if (e.pointerId === sudrash?.p) tugat(true) })
addEventListener('blur', () => { if (sudrash) tugat(true) })
addEventListener('keydown', (e) => { if (e.key === 'Escape' && sudrash?.oldingi) { e.preventDefault(); tugat(true) } })

// Klaviatura: vidjet fokusda bo‘lsa Alt + strelkalar bir katak suradi, Delete o‘chiradi.
maydon.addEventListener('keydown', (e) => {
  const el = e.target
  // Sudrash paytida ro‘yxat o‘zgarsa, qo‘yib yuborish yo‘q vidjetga tegadi.
  if (sudrash || !el.matches?.('.vidjet-qobiq')) return
  const { id } = el.dataset, s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
  if (e.key === 'Delete') { e.preventDefault(); ochir(id) }
  if (!s || !e.altKey) return
  e.preventDefault()
  const joy = qadamla(id, s, royxat, chegara())
  if (joy) yoz(oldinga(id, joy))
})

/* ---------- Menyu ---------- */
function ochir(id) {
  const joy = royxat.findIndex((x) => x.id === id), v = royxat[joy]
  if (!v) return
  const fokusda = ishlayotgan.get(id).el.contains(document.activeElement)
  yoz(royxat.toSpliced(joy, 1))
  xabarBer(t('“{0}” olib tashlandi', VIDJETLAR[v.tur].nom), t('Qaytarish'), () => { yoz(royxat.toSpliced(joy, 0, v)); ishlayotgan.get(id).el.focus({ preventScroll: true }) })
  // Klaviaturada ishlayotgan odam fokusni yo‘qotmasin: qaytarish shu zahoti qo‘l ostida.
  if (fokusda) $('#xabar button').focus()
}

maydon.addEventListener('contextmenu', (e) => {
  e.preventDefault()
  const el = e.target.closest('.vidjet-qobiq')
  if (!el) { menyuOch([{ nom: t('Vidjet qo‘shish'), ish: galereyaOch }, { nom: t('Ko‘rinish'), ish: () => $('#sozlama').showPopover() }], e.clientX, e.clientY); return }
  const v = royxat.find((x) => x.id === el.dataset.id), olchamlar = TURLAR[v.tur]
  menyuOch([
    ...(olchamlar.length > 1 ? Object.keys(NOMI).filter((o) => olchamlar.includes(o)).map((o) => ({ nom: NOMI[o], belgilangan: o === v.olcham, ish: () => yoz(oldinga(v.id, { olcham: o })) })) : []),
    '-',
    { nom: t('Vidjet qo‘shish'), ish: galereyaOch },
    { nom: t('Olib tashlash'), xavfli: true, ish: () => ochir(v.id) },
  ], ...menyuNuqtasi(e, el))
})

/* ---------- Galereya ---------- */
const galereya = $('#galereya')
let korgazma = []
galereya.addEventListener('click', (e) => { if (e.target === galereya) galereya.close() })
galereya.addEventListener('close', () => {
  for (const t of korgazma) t()
  korgazma = []
  // Yopilish animatsiyasi tugaguncha ichi turadi, aks holda oyna birdan yig‘ilib qoladi.
  setTimeout(() => { if (!galereya.open) galereya.replaceChildren() }, 200)
})

export function galereyaOch() {
  const qator = []
  for (const m of Object.values(VIDJETLAR)) for (const olcham of m.olchamlar) {
    const ichi = yarat('div', { class: 'vidjet-ichi' }), qobiq = yarat('div', { class: 'vidjet-qobiq', 'data-olcham': olcham, inert: true }, ichi)
    qator.push([m, olcham, yarat('button', { type: 'button', class: 'namuna', 'data-olcham': olcham, onclick: () => qosh(m.id, olcham) }, qobiq, yarat('span', {}, m.nom, yarat('small', {}, NOMI[olcham]))), ichi])
  }
  galereya.replaceChildren(
    yarat('header', {}, yarat('h2', { id: 'galereya-nomi' }, t('Vidjet qo‘shish')), yarat('button', { type: 'button', 'aria-label': t('Yopish'), onclick: () => galereya.close() }, chizgi('M6 6l12 12M18 6L6 18'))),
    yarat('p', { class: 'galereya-xabar', role: 'status' }), yarat('div', { class: 'namunalar' }, ...qator.map((q) => q[2])))
  galereya.showModal()
  // Namunalar haqiqiy vidjetlar; faqat tomosha uchun, buyruq yubormaydi.
  korgazma = qator.map(([m, olcham, , ichi]) => boshla({ tur: m.id, olcham, sozlama: {} }, ichi, { buyruq: () => {} }))
}

function qosh(tur, olcham) {
  const v = yangi(tur, olcham, 'chap', 0, 0)
  if (!joylashtir([...royxat, v], chegara()).get(v.id)) { $('.galereya-xabar').textContent = t('{0} ({1}) uchun joy qolmagan. Kichikrog‘ini tanlang yoki bitta vidjetni olib tashlang.', VIDJETLAR[tur].nom, NOMI[olcham].toLowerCase()); return }
  galereya.close()
  yoz([...royxat, v])
  ishlayotgan.get(v.id).el.focus({ preventScroll: true })
}

/* ---------- Ishga tushirish ---------- */
export function maydonniBoshla() {
  maydon.append(soya)
  royxat = yaroqliVidjetlar(oqi(KALIT, null), TURLAR) ?? BOSHLANGICH.filter(([t, o]) => TURLAR[t]?.includes(o)).map((x) => yangi(...x))
  chiz(false)
  // Dock balandligi va soat o‘lchami oyna bilan birga o‘zgaradi.
  new ResizeObserver(() => { if (!sudrash) qoy() }).observe($('#dock'))
  addEventListener('resize', () => { if (!sudrash) qoy() })
  addEventListener('storage', (e) => {
    const x = e.key === KALIT && yaroqliVidjetlar(oqi(KALIT, null), TURLAR)
    if (!x) return
    if (sudrash) tugat(true)
    menyuYop()
    royxat = x
    xabarYop()
    chiz()
  })
}
export const qaytaJoyla = () => siljit(qobiqlar, () => qoy())
