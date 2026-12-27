import { harakatsiz, qadam } from '../harakat.js'
import { silliqYol, tezlikMatni } from '../tezlik.js'
import { t } from '../til.js'
import { chizgi, yarat } from '../umumiy.js'
import { raqamYoz } from './soat.js'

const OYNA = 3 * 60 * 1000
const MB = 1024 * 1024
const R = 46
const AYLANA = 2 * Math.PI * R
// Grafik: ko‘rinadigan eni, bo‘yi va nuqtalar oralig‘i soni.
const ENI = 176, BOYI = 104, ORALIQ = 32, BIR = ENI / ORALIQ

const PASTGA = 'M12 5v14M6 13l6 6 6-6', YUQORIGA = 'M12 19V5M6 11l6-6 6 6'
const NS = 'http://www.w3.org/2000/svg'
const chiz = (teg, xossa = {}, ...ichi) => {
  const el = document.createElementNS(NS, teg)
  for (const [k, v] of Object.entries(xossa)) el.setAttribute(k, v)
  el.append(...ichi)
  return el
}

/** Bitta tezlik yozuvi: son va birlik alohida, raqamlar qat’iy enli. */
function yozuv(sinf, nom, belgi, bit) {
  const son = yarat('b'), birlik = yarat('small')
  const el = yarat('div', { class: sinf, role: 'group', 'aria-label': nom }, ...(belgi ? [chizgi(belgi)] : []), son, birlik)
  const qoy = (b) => {
    const [s, br] = b === null ? ['—', ''] : tezlikMatni(b, bit)
    raqamYoz(son, s)
    birlik.textContent = br
  }
  qoy(null)
  return { el, qoy }
}

/** Halqa: to‘lish prujina bilan; tinchlanganda rAF to‘xtaydi. */
function halqaYasa() {
  const toliq = chiz('circle', { r: R, cx: 52, cy: 52, class: 'tezlik-toliq', transform: 'rotate(-90 52 52)' })
  const svg = chiz('svg', { viewBox: '0 0 104 104', 'aria-hidden': 'true' }, chiz('circle', { r: R, cx: 52, cy: 52, class: 'tezlik-iz' }), toliq)
  let x = 0, v = 0, maqsad = 0, kadr = 0, oldin = 0
  const qoy = () => {
    const u = Math.max(0, Math.min(1, x))
    toliq.style.strokeDasharray = `${(u * AYLANA).toFixed(2)} ${AYLANA.toFixed(2)}`
    // Yumaloq uchli chiziq nol uzunlikda ham nuqta bo‘lib qoladi.
    toliq.style.opacity = u < 0.004 ? '0' : '1'
  }
  const yur = (t) => {
    ;[x, v] = qadam(x, v, maqsad, Math.max(0, Math.min(0.05, (t - oldin) / 1000)), { sonish: 0.85, javob: 0.6 })
    oldin = t
    kadr = Math.abs(maqsad - x) > 0.001 || Math.abs(v) > 0.005 ? requestAnimationFrame(yur) : 0
    if (!kadr) x = maqsad
    qoy()
  }
  qoy()
  return {
    svg,
    toldir(u) {
      maqsad = u
      if (harakatsiz()) { x = u; qoy(); return }
      if (!kadr) { oldin = performance.now(); kadr = requestAnimationFrame(yur) }
    },
    toxtat: () => cancelAnimationFrame(kadr),
  }
}

function grafikYasa() {
  // Bitta ortiqcha nuqta o‘ng chetdan tashqarida turadi: chiziq oqayotganda bo‘sh joy ochilmaydi.
  const q = Array(ORALIQ + 2).fill(0)
  const soya = chiz('path', { class: 'tezlik-soya', fill: 'url(#tezlik-rang)' }), chiziq = chiz('path', { class: 'tezlik-chiziq' })
  const rang = chiz('linearGradient', { id: 'tezlik-rang', x1: 0, y1: 0, x2: 0, y2: 1 }, chiz('stop', { offset: 0 }), chiz('stop', { offset: 1 }))
  const svg = chiz('svg', { width: ENI + BIR, height: BOYI, 'aria-hidden': 'true' }, chiz('defs', {}, rang), soya, chiziq)
  svg.style.transform = `translateX(${-BIR}px)`
  const el = yarat('div', { class: 'tezlik-chizma' })
  el.append(svg)
  let balandlik = 0, oqim = null
  const yangila = () => {
    const d = silliqYol(q, ENI + BIR, BOYI, balandlik || MB)
    chiziq.setAttribute('d', d)
    soya.setAttribute('d', `${d}L${ENI + BIR} ${BOYI}L0 ${BOYI}Z`)
  }
  yangila()
  return {
    el,
    qosh(b) {
      q.push(b)
      q.shift()
      // Shkala asta pasayadi: bitta sakrashdan keyin chiziq birdan “o‘sib” ketmasin.
      balandlik = Math.max(256 * 1024, ...q, balandlik * 0.9)
      yangila()
      oqim?.cancel()
      oqim = harakatsiz() ? null : svg.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-BIR}px)` }], { duration: 1000, easing: 'linear', fill: 'forwards' })
    },
    toxtat: () => oqim?.cancel(),
  }
}

const tezlikVidjeti = {
  id: 'tezlik',
  nom: t('Internet tezligi'),
  olchamlar: ['kichik', 'orta'],
  boshla(joy, muhit) {
    const orta = muhit.olcham === 'orta', bit = muhit.sozlama.birlik === 'bit'
    const past = yozuv('tezlik-past', t('Yuklab olish'), orta ? PASTGA : null, bit)
    const yuqori = yozuv('tezlik-yuqori', t('Yuborish'), YUQORIGA, bit)
    const halqa = orta ? null : halqaYasa()
    const grafik = orta ? grafikYasa() : null
    const choqqiMatn = yarat('span', { class: 'tezlik-choqqi' })
    const tana = orta
      ? [yarat('div', { class: 'tezlik-sonlar' }, past.el, yuqori.el), yarat('div', { class: 'tezlik-ong' }, choqqiMatn, grafik.el)]
      : [yarat('div', { class: 'tezlik-halqa' }, halqa.svg, past.el), yuqori.el]

    const sarlavha = yarat('b'), izoh = yarat('span')
    const bosh = yarat('div', { class: 'tezlik-bosh', role: 'status' }, chizgi('M4 4l16 16M5 10a11 11 0 0 1 4-2.4M13 7.1a11 11 0 0 1 6 2.9M8.5 14a6 6 0 0 1 4-1.5M12 18h.01'), sarlavha, izoh)
    const karta = yarat('div', { class: `tezlik-karta tezlik-${orta ? 'keng' : 'tor'}`, 'data-holat': 'kutish' }, yarat('div', { class: 'tezlik-tana' }, ...tana), bosh)
    joy.append(karta)

    let yordamchi = 'kutilmoqda', ulangan = true
    const namunalar = []
    function holat() {
      const h = yordamchi === 'yoq' ? 'yoq' : !ulangan ? 'uzilgan' : 'bor'
      if (karta.dataset.holat === h) return
      karta.dataset.holat = h
      sarlavha.textContent = h === 'yoq' ? t('Dastur yo‘q') : h === 'uzilgan' ? t('Internet yo‘q') : ''
      izoh.textContent = h === 'yoq' ? t('Tezlik uchun yordamchi dasturni o‘rnating') : h === 'uzilgan' ? t('Ulanishni tekshiring') : ''
    }

    const obunalar = [
      muhit.kuzat('yordamchi', (y) => { yordamchi = y; holat() }),
      muhit.kuzat('tezlik', (x) => {
        ulangan = x.ulangan
        holat()
        const hozir = Date.now()
        namunalar.push([hozir, x.past])
        while (namunalar[0][0] < hozir - OYNA) namunalar.shift()
        // 1 MB/s dan past shkala olinmaydi: aks holda fon trafigi ham halqani to‘ldirib yuboradi.
        const choqqi = Math.max(MB, ...namunalar.map((n) => n[1]))
        past.qoy(x.past)
        yuqori.qoy(x.yuqori)
        halqa?.toldir(x.ulangan ? x.past / choqqi : 0)
        grafik?.qosh(x.past)
        if (orta) raqamYoz(choqqiMatn, t('eng yuqori {0}', tezlikMatni(Math.max(...namunalar.map((n) => n[1])), bit).join(' ')))
      }),
    ]

    return () => {
      obunalar.forEach((bekor) => bekor())
      halqa?.toxtat()
      grafik?.toxtat()
      joy.replaceChildren()
    }
  },
}

export default tezlikVidjeti
