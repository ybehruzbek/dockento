import { harakatsiz } from '../harakat.js'
import { t } from '../til.js'
import { yarat } from '../umumiy.js'
import { KUNLAR } from '../til.js'
import { farqMatni, zonaFarqi } from './shaharlar.js'

const NS = 'http://www.w3.org/2000/svg'
const chiz = (teg, xossa = {}, ...ichi) => {
  const el = document.createElementNS(NS, teg)
  for (const [k, v] of Object.entries(xossa)) el.setAttribute(k, v)
  el.append(...ichi)
  return el
}
const nuqta = (burchak, r) => [Math.sin((burchak * Math.PI) / 180) * r, -Math.cos((burchak * Math.PI) / 180) * r].map((n) => +n.toFixed(2))
const nur = (burchak, a, b, sinf) => {
  const [x1, y1] = nuqta(burchak, a), [x2, y2] = nuqta(burchak, b)
  return chiz('line', { x1, y1, x2, y2, class: sinf })
}

/** DM Sans’da raqamlar har xil enli: har biriga qat’iy quti berilmasa vaqt almashganda qator siljiydi. */
export function raqamYoz(joy, matn) {
  if (joy.dataset.matn === matn) return
  joy.dataset.matn = matn
  joy.replaceChildren(...[...matn].map((b) => (/\d/.test(b) ? yarat('span', { style: 'display:inline-block;width:.64em;text-align:center' }, b) : b)))
}

/**
 * Milning yangi burchagi (yig‘ilib boradi, 360 da nolga qaytmaydi: aks holda 12 dan o‘tishda mil orqaga bir aylanadi).
 * Orqaga faqat kichik tuzatish (soat bir necha daqiqaga to‘g‘rilanganda) yuradi.
 */
export function keyingiBurchak(joriy, maqsad) {
  let farq = (((maqsad - joriy) % 360) + 360) % 360
  if (farq > 354) farq -= 360
  return joriy + farq
}

function mil(uzunlik, eni, sinf, chiziqli) {
  const y = eni / 2
  const ichi = [chiz('path', { d: `M${-y} 0V${-(uzunlik - eni * 1.6)}L0 ${-uzunlik}L${y} ${-(uzunlik - eni * 1.6)}V0Z`, class: 'soat-tana' })]
  if (chiziqli) ichi.push(chiz('line', { x1: 0, y1: -uzunlik * 0.45, x2: 0, y2: -(uzunlik - eni * 2.2), class: 'soat-ozak' }))
  return chiz('g', { class: sinf }, ...ichi)
}

const RIM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
/** Siferblatdagi yozuv: i — 0..11 (0 — o‘n ikki). Bo‘sh bo‘lsa raqam chizilmaydi. */
const sonMatni = (i, tur) => (tur === 'rim' ? RIM[i] : tur === 'yoq' || (tur === 'tort' && i % 3) ? '' : String(i || 12))
/** Tanlangan shahar vaqti: Date mahalliy usullar bilan o‘qiladigan qilib suriladi. */
const shaharVaqti = (d, sh) => (sh ? new Date(d.getTime() + zonaFarqi(sh.zona, d) * 60000) : d)
const soatSoni = (s, format) => (format === 'h12' ? String(s % 12 || 12) : String(s).padStart(2, '0'))
const ikki = (n) => String(n).padStart(2, '0')

/* ---------- Kichik: siferblatning faqat hozirgi soat atrofi ---------- */
const RAQAM_R = 85
/** Markaz mildan teskari tomonga suriladi: shunda istalgan vaqtda milning uchi va raqami kartada qoladi. */
const markaz = (b) => [72 - 30 * Math.sin((b * Math.PI) / 180), 72 + 24 * Math.cos((b * Math.PI) / 180)]

function kichik(joy, muhit) {
  const o = muhit.sozlama
  const belgilar = [], raqamlar = []
  const qosh = (burchak, el) => { belgilar.push([burchak, el]); return el }
  const tabaq = chiz('svg', { class: 'soat-qatlam', width: 1, height: 1, 'aria-hidden': 'true' })
  for (let i = 0; i < 12; i++) tabaq.append(qosh(i * 30, nur(i * 30, 14, 60, 'soat-shula')))
  for (let i = 0; i < 60; i++) {
    const b = i * 6
    if (i % 5) tabaq.append(qosh(b, nur(b, 68, 74, 'soat-mayda')))
    else {
      tabaq.append(qosh(b, chiz('g', {}, nur(b, 61, 76, 'soat-belgi-tag'), nur(b, 61, 76, 'soat-belgi'))))
      const matn = chiz('text', { class: 'soat-son' }, sonMatni(i / 5, o.sonlar))
      // Raqam tik turadi: burilgan 9 “6” bo‘lib o‘qiladi.
      const [x, y] = nuqta(b, RAQAM_R)
      matn.setAttribute('x', x)
      matn.setAttribute('y', y)
      raqamlar.push([x, y, matn])
      qosh(b, matn)
      tabaq.append(matn)
    }
  }
  const strelka = chiz('svg', { class: 'soat-qatlam soat-strelka', width: 1, height: 1, 'aria-hidden': 'true' },
    mil(54, 7, 'soat-mil', true), chiz('circle', { r: 8, class: 'soat-gupchak' }))
  const lupa = yarat('div', { class: 'soat-lupa' })
  lupa.append(tabaq, strelka)

  const soatSon = yarat('span', { class: 'soat-s' }), daqiqaSon = yarat('span', { class: 'soat-d' }), chiroq = yarat('i')
  chiroq.hidden = !o.soniyali
  const kod = o.shahar ? yarat('em', {}, o.shahar.nom.slice(0, 3)) : null
  const kapsula = yarat('div', { class: 'soat-kapsula', 'aria-hidden': 'true' }, kod, soatSon, daqiqaSon, chiroq)
  const karta = yarat('div', { class: 'soat-karta soat-bolak', role: 'img' }, lupa, kapsula)
  joy.append(karta)

  let burchak = null
  return muhit.kuzat('soniya', (asl) => {
    const d = shaharVaqti(asl, o.shahar)
    const s = d.getHours(), m = d.getMinutes()
    const maqsad = (s % 12) * 30 + m * 0.5 + d.getSeconds() / 120
    const yangi = burchak === null ? maqsad : keyingiBurchak(burchak, maqsad)
    // Katta sakrash (uzoq yashirin turgan varaq) o‘ynatilmaydi: to‘g‘ri vaqt birdan turadi.
    karta.toggleAttribute('data-silliq', burchak !== null && Math.abs(yangi - burchak) < 3 && !harakatsiz())
    if (burchak === null || Math.abs(yangi - burchak) > 0.05) {
      const [x, y] = markaz(maqsad)
      lupa.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`
      strelka.style.transform = `rotate(${yangi.toFixed(3)}deg)`
      for (const [b, el] of belgilar) {
        const farq = Math.abs(((b - maqsad + 540) % 360) - 180)
        el.style.opacity = Math.max(0.08, Math.min(1, 1 - (farq - 40) / 65)).toFixed(2)
        el.style.filter = farq > 80 ? 'blur(1.2px)' : ''
      }
      burchak = yangi
    }
    raqamYoz(soatSon, soatSoni(s, o.format))
    raqamYoz(daqiqaSon, String(m).padStart(2, '0'))
    // Kapsula mil ko‘rsatayotgan tomonning qarshisida turadi, aks holda raqamlarni yopadi.
    const kx = Math.round((o.shahar ? -6 : -24) * Math.sin((maqsad * Math.PI) / 180)), pastda = maqsad < 90 || maqsad > 270
    kapsula.style.setProperty('--x', `${kx}px`)
    kapsula.toggleAttribute('data-pastda', pastda)
    // Chetda kesilgan yoki kapsula ostida qolgan raqam ko‘rsatilmaydi: “10”ning yarmi “0” bo‘lib o‘qiladi.
    const [mx, my] = markaz(maqsad)
    for (const [x, y, el] of raqamlar) {
      const X = mx + x, Y = my + y, w = el.textContent.length * 3.8
      const kesilgan = X < w + 1 || X > 143 - w || Y < 6 || Y > 138
      const yopilgan = Math.abs(X - 72 - kx) < 50 && (pastda ? Y > 102 : Y < 42)
      if (kesilgan || yopilgan) el.style.opacity = '0'
    }
    karta.setAttribute('aria-label', t('Soat {0}', `${s}:${String(m).padStart(2, '0')}`))
    if (!harakatsiz()) chiroq.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.4)', offset: 0.3 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' })
  })
}

/* ---------- Katta: to‘liq siferblat ---------- */
function katta(joy, muhit) {
  const o = muhit.sozlama
  const qatlam = (sinf, ...ichi) => chiz('svg', { class: `soat-toliq ${sinf}`, viewBox: '-160 -160 320 320', 'aria-hidden': 'true' }, ...ichi)
  const tabaq = qatlam('', chiz('circle', { r: 150, class: 'soat-doira' }))
  for (let i = 0; i < 60; i++) {
    const b = i * 6
    if (i % 5) tabaq.append(nur(b, 136, 142, 'soat-mayda'))
    else {
      const [x, y] = nuqta(b, 109)
      tabaq.append(nur(b, 128, 142, 'soat-belgi-tag'), nur(b, 128, 142, 'soat-belgi'), chiz('text', { class: 'soat-son', x, y }, sonMatni(i / 5, o.sonlar)))
    }
  }
  const joyNomi = o.shahar && chiz('text', { class: 'soat-joy', x: 0, y: 50 }, o.shahar.nom), joyFarqi = o.shahar && chiz('text', { class: 'soat-farq', x: 0, y: 71 })
  if (o.shahar) tabaq.append(joyNomi, joyFarqi)
  const soatMil = qatlam('soat-strelka', mil(80, 10, 'soat-mil', true))
  const daqiqaMil = qatlam('soat-strelka', mil(122, 8, 'soat-mil'))
  const soniyaMil = qatlam('soat-soniya', chiz('line', { x1: 0, y1: 26, x2: 0, y2: -134 }), chiz('circle', { r: 6 }), chiz('circle', { r: 2, class: 'soat-mix' }))
  const karta = yarat('div', { class: 'soat-karta soat-butun', role: 'img' })
  karta.append(tabaq, soatMil, daqiqaMil, qatlam('soat-strelka', chiz('circle', { r: 11, class: 'soat-gupchak' })), soniyaMil)
  joy.append(karta)
  soniyaMil.toggleAttribute('hidden', o.soniya === 'yoq')

  // Uzluksiz harakat kompozitorda yuradi: har kadrda JS uyg‘onmaydi.
  const aylanish = harakatsiz() || o.soniya !== 'silliq' ? null : soniyaMil.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 60000, iterations: Infinity, easing: 'linear' })
  let s = null, m = null
  const obuna = muhit.kuzat('soniya', (asl) => {
    const d = shaharVaqti(asl, o.shahar)
    if (joyFarqi) joyFarqi.textContent = farqMatni(zonaFarqi(o.shahar.zona, asl))
    const soniya = d.getSeconds() + d.getMilliseconds() / 1000
    if (aylanish) {
      const hozir = (aylanish.currentTime ?? 0) % 60000
      // Faqat sezilarli og‘ishda to‘g‘rilanadi: har soniyada surilsa mil titraydi.
      if (Math.abs(hozir - soniya * 1000) > 250) aylanish.currentTime = soniya * 1000
    } else soniyaMil.style.transform = `rotate(${d.getSeconds() * 6}deg)`

    const mt = d.getMinutes() * 6 + d.getSeconds() * 0.1, st = (d.getHours() % 12) * 30 + d.getMinutes() * 0.5 + d.getSeconds() / 120
    const ym = m === null ? mt : keyingiBurchak(m, mt), ys = s === null ? st : keyingiBurchak(s, st)
    karta.toggleAttribute('data-silliq', m !== null && Math.abs(ym - m) < 3 && !harakatsiz())
    m = ym
    s = ys
    daqiqaMil.style.transform = `rotate(${m.toFixed(3)}deg)`
    soatMil.style.transform = `rotate(${s.toFixed(3)}deg)`
    karta.setAttribute('aria-label', t('Soat {0}', `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`))
  })
  return () => { obuna(); aylanish?.cancel() }
}

/* ---------- Raqamli ---------- */
function raqamli(joy, muhit) {
  const o = muhit.sozlama, yirik = muhit.olcham === 'katta'
  const ust = yarat('span', { class: 'soat-r-ust' }), soat = yarat('b'), daqiqa = yarat('b'), qism = yarat('small')
  const vaqt = yarat('div', { class: 'soat-r-vaqt' }, soat, ...(yirik ? [] : [yarat('span', {}, ':')]), daqiqa)
  const past = yarat('div', { class: 'soat-r-past' }, qism)
  past.hidden = o.format !== 'h12'
  const chiziq = yarat('div', { class: 'soat-r-chiziq', 'aria-hidden': 'true' }, yarat('i'))
  chiziq.hidden = !o.soniyali
  const karta = yarat('div', { class: `soat-karta soat-raqamli${yirik ? ' soat-r-yirik' : ''}`, role: 'img' }, ust, vaqt, past, chiziq)
  joy.append(karta)
  return muhit.kuzat('soniya', (asl) => {
    const d = shaharVaqti(asl, o.shahar), s = d.getHours()
    ust.textContent = o.shahar ? `${o.shahar.nom} · ${farqMatni(zonaFarqi(o.shahar.zona, asl)).replace(' soat', '')}` : KUNLAR[d.getDay()]
    raqamYoz(soat, soatSoni(s, o.format))
    raqamYoz(daqiqa, ikki(d.getMinutes()))
    qism.textContent = s < 12 ? 'AM' : 'PM'
    chiziq.firstElementChild.style.transform = `scaleX(${(d.getSeconds() / 59).toFixed(3)})`
    karta.setAttribute('aria-label', `Soat ${s}:${ikki(d.getMinutes())}`)
  })
}

const soatVidjeti = {
  id: 'soat',
  nom: t('Soat'),
  olchamlar: ['kichik', 'katta'],
  boshla(joy, muhit) {
    const toxtat = (muhit.sozlama.turi === 'raqam' ? raqamli : muhit.olcham === 'katta' ? katta : kichik)(joy, muhit)
    return () => { toxtat(); joy.replaceChildren() }
  },
}

export default soatVidjeti
