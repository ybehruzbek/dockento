import { galereyaYasa } from './galereya.js'
import { harakatsiz, JONLI, siljit } from './harakat.js'
import { bogla, hajm, joylashtir, joyTarqat, joyTengla, miniMoslash, qadamla, yaroqliVidjetlar } from './joylash.js'
import { buyruq, kuzat } from './manba.js'
import { menyuNuqtasi, menyuOch, menyuYop } from './menyu.js'
import { SOAT_KALITI, soatKorsat, soatniSigdir, soatOl, soatQoy } from './soat.js'
import { KATTA_SOAT, qismQoy, soatTozala } from './soat-sozlama.js'
import { aslSozlama, CHEGARA, MATERIALLAR, RANGLAR, TARIF, toliq, umumiyKalit } from './sozlama.js'
import { ochildimi } from './ochilish.js'
import { t } from './til.js'
import { $, oqi, saqla, xabarBer, xabarYop, yarat } from './umumiy.js'
import { sozlagichYasa } from './vidjet-sozla.js'
import { hisoblarOl, hisoblarOzgarsa } from './vidjetlar/pochta-manba.js'
import { VIDJETLAR } from './vidjetlar/royxat.js'

const KALIT = 'yv-vidjetlar', NOMI = { mini: t('Mini'), kichik: t('Kichik'), orta: t('O‘rta'), katta: t('Katta') }
export const TURLAR = Object.fromEntries(Object.values(VIDJETLAR).map((v) => [v.id, v.olchamlar]))
const maydon = $('#maydon'), soat = $('main'), soya = yarat('div', { class: 'joy-soyasi', hidden: true }), parda = yarat('div', { id: 'parda' })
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
  try { return VIDJETLAR[v.tur].boshla(joy, { olcham: v.olcham, sozlama: toliq(v.tur, v.sozlama), kuzat, buyruq, sozlamaQoy: () => {}, ...muhit }) ?? (() => {}) } catch (e) {
    console.error(v.tur, e)
    joy.replaceChildren(yarat('p', { class: 'vidjet-xato' }, t('Vidjet ochilmadi')))
    return () => {}
  }
}
// Faqat CSS bilan bo‘ladigan sozlamalar: ular o‘zgarsa vidjet qayta boshlanmaydi (qo‘shiq yoki ob-havo miltillamaydi).
const FAQAT_USLUB = new Set(['material', 'rang', ...CHEGARA.map((x) => x.kalit), 'shula', 'fon', 'belgi', 'prognoz', 'chiziq', 'albom', 'yuborish', 'choqqi'])
const kalitOl = (v) => `${v.tur}|${v.olcham}|${JSON.stringify(Object.entries(toliq(v.tur, v.sozlama)).filter(([k]) => !FAQAT_USLUB.has(k)))}`

/** Ko‘rinish sozlamalari qobiq atributlari va o‘zgaruvchilarida turadi (vidjetlar/*.css). */
function qobiqla(el, v) {
  const s = toliq(v.tur, v.sozlama)
  el.dataset.tur = v.tur
  el.dataset.olcham = v.olcham
  el.dataset.material = s.material
  RANGLAR[s.rang].r.forEach((c, i) => el.style.setProperty(['--r-tun', '--r-kun', '--r-ust', '--r-past'][i], c))
  for (const x of [...CHEGARA, ...TARIF[v.tur]]) if (!['shahar', 'pochta', 'hisob'].includes(x.tur)) el.setAttribute(`data-s-${x.kalit}`, s[x.kalit])
}

function vidjetOl(v) {
  const eski = ishlayotgan.get(v.id)
  if (eski) qobiqla(eski.el, v)
  if (eski?.kalit === kalitOl(v)) return eski.el
  const el = eski?.el ?? yarat('section', { class: 'vidjet-qobiq', tabindex: '0', 'data-id': v.id })
  eski?.toxtat()
  qobiqla(el, v)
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
      if (k === 'shahar') joyTarqat(royxat, v.id, q).forEach((y, i) => { royxat[i].sozlama = y.sozlama })
      else h.sozlama = { ...h.sozlama, [k]: q }
      yozuv.kalit = kalitOl(h) // o‘zi o‘zgartirgani uchun qayta boshlanmaydi
      saqla(KALIT, royxat)
      royxat.forEach(vidjetOl) // joyi birga o‘zgargan jufti qayta boshlanadi
      sozlagich?.yangila()
    },
  })
  return el
}

/* ---------- Joylash ---------- */
function chegara() {
  // Dock, katta soat va sozlama tugmasi — band joylar; Dock’ning ikki yoni esa vidjetga ochiq.
  // Soat joyi offset* bilan: siljish animatsiyasi ketayotganda ham oxirgi joyi olinadi.
  const tosiq = ['#dock', 'main', '#sozla'].map((s) => $(s)).filter((e) => !e.hidden).map((e) => (e === soat ? new DOMRect(e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight) : e.getBoundingClientRect()))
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
    if (j && sudrash?.id !== v.id) { el.style.left = `${j[0]}px`; el.style.top = `${j[1]}px` }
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

/* ---------- Tarix ---------- */
const tarix = []
const eslab = (holat = royxat) => { tarix.push({ royxat: structuredClone(holat), soat: soatOl() }); if (tarix.length > 50) tarix.shift() }

function yoz(x, eslansin = true) {
  if (eslansin) eslab()
  const hisoblar = hisoblarOl().map((h) => h.id)
  // Hisobi tanlanmagan mini — endi qo‘shilgan yoki kichraytirilgan: har hisob o‘z ikonkasini oladi.
  royxat = miniMoslash(joyTengla(x), hisoblar, x.some((v) => v.tur === 'pochta' && v.olcham === 'mini' && !v.sozlama.hisob) ? hisoblar : [])
  saqla(KALIT, royxat)
  xabarYop()
  chiz()
  sozlagich?.yangila()
}
export function orqaga() {
  if (!tarix.length) { xabarBer(t('Bekor qiladigan narsa yo‘q')); return }
  const oldingi = tarix.pop()
  soatQoy(oldingi.soat)
  yoz(oldingi.royxat, false)
}

/* ---------- Sozlash ---------- */
let sozlagich = null
const topilsin = (id) => royxat.find((v) => v.id === id)
const almashtir = (id, sozlama) => royxat.map((v) => (v.id === id ? { ...v, sozlama } : v))
export function hammasiga(ozgarish) {
  yoz(royxat.map((v) => ({ ...v, sozlama: { ...v.sozlama, ...ozgarish } })))
  xabarBer(t('Hamma vidjetga qo‘llandi'), t('Qaytarish'), orqaga)
}
/** Umumiy sozlama (vaqt, hafta boshi, harorat): alohida tanlab qo‘yilgan vidjetlar ham shunga qaytadi. */
export function umumiyniQoy(kalit, x) {
  localStorage.setItem(umumiyKalit(kalit), x)
  yoz(royxat.map((v) => { if (v.tur === 'tezlik' || !(kalit in v.sozlama)) return v; return { ...v, sozlama: Object.fromEntries(Object.entries(v.sozlama).filter(([k]) => k !== kalit)) } }))
}
/** Katta soat vidjetlar bilan bitta tarixda: Ctrl+Z oxirgi o‘zgarishni qaytaradi, u qayerda bo‘lishidan qat’i nazar. */
function soatYoz(sozlama) {
  eslab()
  const joyi = soat.dataset.joy
  siljit(() => (joyi === sozlama.joy ? [] : [soat]), () => soatQoy(sozlama))
  yoz(royxat, false)
}
let joylashVaqti = 0
/** Slayder surilayotganda: soat darhol, vidjetlar esa sekundiga bir necha marta ergashadi. Saqlanmaydi. */
function soatJonli(sozlama) {
  soatKorsat(sozlama)
  if (!joylashVaqti) joylashVaqti = setTimeout(() => { joylashVaqti = 0; siljit(qobiqlar, () => qoy()) }, 140)
}
export const soatSozla = () => sozlagich.och(KATTA_SOAT)
/** Sozlamalar oynasi uchun qisqa ro‘yxat. */
export const vidjetlarRoyxati = () => royxat.map((v) => {
  const s = toliq(v.tur, v.sozlama)
  return { id: v.id, nom: VIDJETLAR[v.tur].nom, olcham: v.olcham, rang: RANGLAR[s.rang].r[0], izoh: [NOMI[v.olcham], MATERIALLAR[s.material], s.shahar && t(s.shahar.nom), ishlayotgan.get(v.id)?.el.hidden && t('joy yetmay, yashirin')].filter(Boolean).join(' · ') }
})
export const vidjetSozla = (id, joyi) => { if (topilsin(id)) sozlagich.och(id, joyi) }
export function boshidan() {
  yoz(boshlangichlar())
  xabarBer(t('Vidjetlar asl holatiga qaytdi'), t('Qaytarish'), orqaga)
}

/* ---------- Sudrash ---------- */
let sudrash = null
const BOSILADIGAN = 'button,a,input,textarea,[role=slider],[role=listbox],[data-sudralmasin]'

maydon.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.vidjet-qobiq')
  if (!el || e.button || sudrash || (e.target.closest(BOSILADIGAN) && !e.target.closest('[data-sudraladi]'))) return
  const r = el.getBoundingClientRect()
  sudrash = { el, id: el.dataset.id, p: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.x, dy: e.clientY - r.y }
})

addEventListener('pointermove', (e) => {
  const s = sudrash
  if (!s || e.pointerId !== s.p) return
  if (!s.oldingi) {
    if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6) return // qo‘l titrashi sudrash emas
    s.oldingi = structuredClone(royxat)
    sozlagich.yop()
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
  if (s.nishon) soya.style.cssText = `border-radius:${getComputedStyle(s.el).borderRadius};width:${w}px;height:${h}px;transform:translate(${s.nishon[0]}px,${s.nishon[1]}px)`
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
    eslab(s.oldingi)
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
addEventListener('pointerup', (e) => {
  if (e.pointerId !== sudrash?.p) return
  if (sudrash.oldingi) {
    // Mini ikonkaning o‘zi havola: surib qo‘yib yuborish uni ochib yubormasin.
    const toxta = (x) => { x.preventDefault(); x.stopPropagation() }
    addEventListener('click', toxta, { capture: true, once: true })
    setTimeout(() => removeEventListener('click', toxta, true))
  }
  tugat(false)
})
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
  if (e.key === 'Enter') { e.preventDefault(); sozlagich.och(id) }
  if (!s || !e.altKey) return
  e.preventDefault()
  const joy = qadamla(id, s, royxat, chegara())
  if (joy) yoz(oldinga(id, joy))
})

/* ---------- Menyu ---------- */
export function ochir(id) {
  const joy = royxat.findIndex((x) => x.id === id), v = royxat[joy]
  if (!v) return
  const fokusda = ishlayotgan.get(id).el.contains(document.activeElement)
  if (sozlagich.idsi() === id) sozlagich.yop()
  yoz(royxat.toSpliced(joy, 1))
  xabarBer(t('“{0}” olib tashlandi', VIDJETLAR[v.tur].nom), t('Qaytarish'), () => { yoz(royxat.toSpliced(joy, 0, v)); ishlayotgan.get(id).el.focus({ preventScroll: true }) })
  // Klaviaturada ishlayotgan odam fokusni yo‘qotmasin: qaytarish shu zahoti qo‘l ostida.
  if (fokusda) $('#xabar button').focus()
}

/** Nusxasi: sozlamalari bilan, eng yaqin bo‘sh joyga. */
function nusxala(id) {
  const v = topilsin(id), n = { ...structuredClone(v), id: crypto.randomUUID() }, j = joylashtir([...royxat, n], chegara()).get(n.id)
  if (!j) { xabarBer(t('Ish stolida joy qolmagan')); return }
  yoz([...royxat, { ...n, ...bogla(j[0], j[1], hajm(n.olcham)[0], innerWidth) }])
  ishlayotgan.get(n.id).el.focus({ preventScroll: true })
}
/** Keng vidjetlar chapga, kichiklari o‘ngga, yuqoridan pastga. */
function tartibla() {
  const yuza = (v) => { const [w, h] = hajm(v.olcham); return w * h }
  const x = [...royxat].sort((a, b) => yuza(b) - yuza(a)).map((v) => ({ ...v, chet: ['mini', 'kichik'].includes(v.olcham) ? 'ong' : 'chap', u: 0, q: 0 })), j = joylashtir(x, chegara())
  yoz(x.map((v) => { const n = j.get(v.id); return n ? { ...v, ...bogla(n[0], n[1], hajm(v.olcham)[0], innerWidth) } : v }))
}

function vidjetMenyusi(id, x, y) {
  const v = topilsin(id), { el } = ishlayotgan.get(id), asl = structuredClone(royxat), aslV = asl.find((w) => w.id === id), s = toliq(v.tur, v.sozlama), bugun = $('.kalendar-qaytish:not([hidden])', el)
  let tanlandi = false
  /** Oldindan ko‘rsatish saqlanmaydi. Tanlanmasa menyu yopilganda asliga qaytadi. */
  const kor = (ozgarish) => { royxat = ozgarish ? oldinga(id, ozgarish) : structuredClone(asl); chiz() }
  const olcham = (o) => { if (topilsin(id)?.olcham !== (o ?? aslV.olcham)) kor(o && o !== aslV.olcham ? { olcham: o } : null) }
  const rang = (r) => qobiqla(el, r ? { ...aslV, sozlama: { ...aslV.sozlama, rang: r } } : aslV)
  const tanla = (ozgarish) => { tanlandi = true; royxat = asl; yoz('olcham' in ozgarish ? oldinga(id, ozgarish) : almashtir(id, { ...aslV.sozlama, ...ozgarish })) }
  sozlagich.yop()
  el.dataset.menyuli = ''
  menyuOch([
    TURLAR[v.tur].length > 1 && { yorliq: t('O‘lchami'), sinf: 'mn-olcham', joriy: v.olcham, kechikish: 130, korsat: olcham, tanla: (o) => tanla({ olcham: o }), variantlar: Object.keys(NOMI).filter((o) => TURLAR[v.tur].includes(o)).map((o) => ({ k: o, nom: NOMI[o], ik: `olcham-${o}` })) },
    { yorliq: t('Rangi'), sinf: 'mn-rang', joriy: s.rang, korsat: rang, tanla: (r) => tanla({ rang: r }), variantlar: Object.entries(RANGLAR).map(([k, r]) => ({ k, nom: r.nom, rang: r.r[0] })) },
    { ik: 'sozlash', nom: t('Sozlash…'), tugma: 'Enter', fokussiz: true, ish: () => sozlagich.och(id) },
    TARIF[v.tur].some((q) => q.tur === 'shahar') && { ik: 'shahar', nom: t('Shaharni almashtirish'), fokussiz: true, ish: () => sozlagich.och(id, 'shahar') },
    bugun && { ik: 'bugun', nom: t('Bugunga qaytish'), ish: () => bugun.click() },
    { ik: 'nusxalash', nom: t('Nusxalash'), fokussiz: true, ish: () => nusxala(id) },
    '-',
    { ik: 'olib-tashlash', nom: t('Olib tashlash'), tugma: 'Delete', xavfli: true, fokussiz: true, ish: () => ochir(id) },
  ], x, y, { ortga: el, langar: el, yop: () => { delete el.dataset.menyuli; if (!tanlandi && topilsin(id)) { olcham(null); rang(null) } } })
}

function soatMenyusi(x, y) {
  const asl = soatOl(), { soat: q, daqiqa } = asl.q, OLCHAMI = { kichik: 66, orta: 100, katta: 132 }
  // Har qismi har xil bo‘yalgan soatda hech biri belgilanmaydi.
  const joriyRang = q.tur === daqiqa.tur && q.r === daqiqa.r ? (q.tur === 'shisha' ? 'shisha' : q.r) : null
  /** Rang to‘rt qismga birdan beriladi; shishadan rangga o‘tilsa, to‘la bo‘ladi. */
  const rangli = (r) => { const y = structuredClone(asl); for (const k of ['soat', 'nuqta', 'daqiqa', 'soniya']) qismQoy(y, k, r === 'shisha' ? { tur: 'shisha', r: 'oddiy' } : { r, ...(y.q[k].tur === 'shisha' ? { tur: 'tola' } : {}) }); return y }
  let tanlandi = false
  const kor = (ozgarish) => { soatKorsat(soatTozala({ ...asl, ...ozgarish })); qaytaJoyla() }
  const tanla = (ozgarish) => { tanlandi = true; soatYoz({ ...asl, ...ozgarish }) }
  sozlagich.yop()
  soat.dataset.menyuli = ''
  menyuOch([
    { yorliq: t('O‘lchami'), sinf: 'mn-olcham', joriy: Object.keys(OLCHAMI).find((o) => OLCHAMI[o] === asl.olcham), kechikish: 130, korsat: (o) => kor(o && { olcham: OLCHAMI[o] }), tanla: (o) => tanla({ olcham: OLCHAMI[o] }), variantlar: Object.keys(OLCHAMI).map((o) => ({ k: o, nom: NOMI[o], ik: `olcham-${o}` })) },
    { yorliq: t('Rangi'), sinf: 'mn-rang', joriy: joriyRang, korsat: (r) => kor(r && rangli(r)), tanla: (r) => tanla(rangli(r)), variantlar: Object.entries({ oddiy: t('Oddiy'), shisha: t('Shisha'), ...Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.nom])) }).map(([k, nom]) => ({ k, nom, rang: RANGLAR[k]?.r[0] ?? (k === 'shisha' ? 'rgba(170,185,220,.45)' : 'var(--ink)') })) },
    { ik: 'sozlash', nom: t('Soatni sozlash…'), tugma: 'Enter', fokussiz: true, ish: soatSozla },
    '-',
    { ik: 'olib-tashlash', nom: t('Yashirish'), tugma: 'Delete', fokussiz: true, ish: soatYashir },
  ], x, y, { ortga: soat, langar: soat, yop: () => { delete soat.dataset.menyuli; if (!tanlandi) kor(null) } })
}
soat.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!sudrash?.oldingi) soatMenyusi(...menyuNuqtasi(e, soat)) })
soat.addEventListener('dblclick', () => soatSozla())
soat.addEventListener('keydown', (e) => {
  if (sudrash || (e.key !== 'Enter' && e.key !== 'Delete')) return
  e.preventDefault()
  if (e.key === 'Enter') soatSozla()
  else soatYashir()
})

let boshMenyusi = () => []
maydon.addEventListener('contextmenu', (e) => {
  e.preventDefault()
  if (sudrash?.oldingi) return
  const el = e.target.closest('.vidjet-qobiq')
  if (el) { vidjetMenyusi(el.dataset.id, ...menyuNuqtasi(e, el)); return }
  const { qatorlar, yop } = boshMenyusi()
  menyuOch([
    ...qatorlar,
    { ik: 'vidjet-qoshish', nom: t('Vidjet qo‘shish…'), fokussiz: true, ish: galereyaOch },
    { ik: 'tartib', nom: t('Tartibga solish'), ish: tartibla },
    { ik: 'bekor', nom: t('Bekor qilish'), tugma: 'Ctrl Z', ish: orqaga },
    '-',
    { ik: 'sozlash', nom: t('Sozlamalar…'), fokussiz: true, ish: () => sozlamalarOch() },
  ], e.clientX, e.clientY, { yop })
})
maydon.addEventListener('dblclick', (e) => { const el = e.target.closest('.vidjet-qobiq'); if (el && !e.target.closest(BOSILADIGAN)) sozlagich.och(el.dataset.id) })
addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.code !== 'KeyZ' || sudrash || e.target.closest?.('input,textarea,dialog')) return
  e.preventDefault()
  orqaga()
})

/* ---------- Galereya ---------- */
const galereya = galereyaYasa({
  // Namunalar haqiqiy vidjetlar; faqat tomosha uchun, buyruq yubormaydi.
  boshla: (v, joy) => boshla(v, joy, { buyruq: () => {} }), qobiqla, qosh, hajm, joyKorsat, sozla: (id) => sozlagich.och(id),
})
export const galereyaOch = () => galereya()

/** Galereyadan sudralayotganda tushadigan joyi ko‘rinib turadi; nuqta — vidjetning chap yuqori burchagi. */
function joyKorsat(olcham, nuqta) {
  const [w, h] = nuqta ? hajm(olcham) : [0, 0], b = nuqta && bogla(...nuqta, w, innerWidth)
  const j = b && joylashtir([...royxat, { id: '', olcham, ...b }], chegara()).get('')
  soya.hidden = !j
  if (j) soya.style.cssText = `border-radius:${olcham === 'mini' ? 17 : 34}px;width:${w}px;height:${h}px;transform:translate(${j[0]}px,${j[1]}px)`
  return Boolean(j)
}

function qosh({ tur, olcham, sozlama }, nuqta) {
  const b = nuqta ? bogla(...nuqta, hajm(olcham)[0], innerWidth) : { chet: 'chap', u: 0, q: 0 }
  const v = { ...yangi(tur, olcham, b.chet, b.u, b.q), sozlama }, j = joylashtir([...royxat, v], chegara()).get(v.id)
  if (!j) return null
  // Topilgan joy o‘ziniki bo‘lib qoladi: boshqa vidjet surilganda bu ham sakramasin.
  yoz([...royxat, { ...v, ...bogla(j[0], j[1], hajm(olcham)[0], innerWidth) }])
  // Oyna yopilgach fokus yangi vidjetda bo‘ladi.
  if (!nuqta) setTimeout(() => { if (!sozlagich.idsi()) ishlayotgan.get(v.id)?.el.focus({ preventScroll: true }) })
  return v.id
}

/* ---------- Ishga tushirish ---------- */
let sozlamalarOch = () => {}, soatYashir = () => {}
const boshlangichlar = () => BOSHLANGICH.filter(([tur, o]) => TURLAR[tur]?.includes(o)).map((x) => yangi(...x))

/** @param {{ sozlamalar: () => void, soatYashir: () => void, bosh: () => { qatorlar: any[], yop: () => void } }} amallar bosh — bo‘sh joy menyusining yuqori qatorlari (fon, mavzu) */
export function maydonniBoshla(amallar) {
  sozlamalarOch = amallar.sozlamalar
  boshMenyusi = amallar.bosh
  soatYashir = () => { sozlagich.yop(); amallar.soatYashir() }
  maydon.append(soya, parda)
  sozlagich = sozlagichYasa({
    soat: { ol: soatOl, jonli: soatJonli, yoz: soatYoz }, ol: topilsin, el: (id) => (id === KATTA_SOAT ? soat : ishlayotgan.get(id)?.el), hammasiga,
    ozgartir: (id, k, x) => yoz(k === 'shahar' ? joyTarqat(royxat, id, x) : almashtir(id, { ...topilsin(id).sozlama, [k]: x })),
    olcham: (id, o) => yoz(oldinga(id, { olcham: o })),
    asl: (id) => yoz(almashtir(id, aslSozlama(topilsin(id)))),
  })
  const saqlangan = yaroqliVidjetlar(oqi(KALIT, null), TURLAR) ?? boshlangichlar()
  royxat = joyTengla(saqlangan)
  if (royxat !== saqlangan) saqla(KALIT, royxat)
  chiz(false)
  hisoblarOzgarsa((eski) => {
    const hisoblar = hisoblarOl().map((h) => h.id), y = miniMoslash(royxat, hisoblar, hisoblar.filter((h) => !eski.includes(h)))
    if (y === royxat) return
    royxat = y
    saqla(KALIT, royxat)
    chiz()
  })
  // Dock balandligi va soat o‘lchami oyna bilan birga o‘zgaradi.
  new ResizeObserver(() => { if (!sudrash) qoy() }).observe($('#dock'))
  addEventListener('resize', () => { if (!sudrash) qoy() })
  addEventListener('storage', (e) => {
    if (e.key === SOAT_KALITI) { menyuYop(); tarix.length = 0; soatKorsat(); qaytaJoyla(); sozlagich.yangila(); return }
    const x = e.key === KALIT && yaroqliVidjetlar(oqi(KALIT, null), TURLAR)
    if (!x) return
    if (sudrash) tugat(true)
    menyuYop()
    royxat = x
    // Boshqa varaqdagi o‘zgarish: bu yerdagi tarix endi boshqa holatga tegishli.
    tarix.length = 0
    xabarYop()
    chiz()
    sozlagich.yangila()
  })
}
export function qaytaJoyla() {
  const ish = () => { soatniSigdir(); qoy() }
  if (ochildimi()) siljit(qobiqlar, ish)
  else ish() // parda ostida: harakat shart emas
}
