// Numbo’ning tanasi va o‘ziga xos harakati: suzadi, ushlab otsa uchadi, boshi aylanadi, ko‘p otilsa xafa bo‘ladi, silansa yarashadi.
// Shakli va fe’li portfoliodagi pet’dan (E:\portfolio, components/NumboPet.tsx). Nima deyishni va qachon uxlashni chiroqdum.js hal qiladi.
import { harakatsiz, qadam } from '../harakat.js'
import { t } from '../til.js'
import { KOZLAR } from './ranglar.js'

const TANA = 'M0 146A146 146 0 0 1 270 70C280 86 292 91 314 91A97 97 0 0 1 314 285H94A94 94 0 0 1 0 191Z'
const spiral = (cx) => Array.from({ length: 37 }, (_, i) => { const a = (i / 36) * 3.3 * Math.PI, r = 2 + (i / 36) * 40; return `${i ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(170 + r * Math.sin(a)).toFixed(1)}` }).join('')
/** Matn faqat shu fayldan: begona ma’lumot kirmaydi. Chetdagi yorug‘lik ustma-ust chiziqlar, filter:blur har kadrda qayta hisoblanardi. */
const RASM = (k1, k2) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 423 297" aria-hidden="true">
<defs><clipPath id="nb-t"><path d="${TANA}"/></clipPath><linearGradient id="nb-k" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${k1}"/><stop offset="1" stop-color="${k2}"/></linearGradient>
<linearGradient id="nb-f" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1A1C52"/><stop offset="1" stop-color="#080924"/></linearGradient></defs>
<path d="${TANA}" fill="url(#nb-f)"/><g clip-path="url(#nb-t)" fill="none" stroke="#A9AEFF">${[84, 62, 42, 24].map((e) => `<path d="${TANA}" stroke-width="${e}" opacity=".13"/>`).join('')}</g>
<path d="${TANA}" fill="none" stroke="#B9BDFF" stroke-width="7" opacity=".85"/>
<g clip-path="url(#nb-t)"><g class="nb-nigoh"><g class="nb-ochiq" fill="url(#nb-k)"><rect x="105" y="109" width="62" height="121" rx="31"/><rect x="242" y="109" width="62" height="121" rx="31"/></g>
<g class="nb-chiziq" fill="none" stroke="${k2}" stroke-width="21" stroke-linecap="round"><path class="nb-uyqu" d="M94 170Q136 212 178 170M231 170Q273 212 315 170"/><path class="nb-xursand" d="M94 192Q136 140 178 192M231 192Q273 140 315 192"/>
<path class="nb-qisiq" d="M108 132L162 170L108 208M301 132L247 170L301 208" stroke-linejoin="round"/><g class="nb-spiral" stroke-width="11"><path d="${spiral(136)}"/><path d="${spiral(273)}"/></g></g>
<path class="nb-xafa" fill="url(#nb-k)" d="M105 184L167 150V199A31 31 0 0 1 105 199ZM304 184L242 150V199A31 31 0 0 0 304 199Z"/></g></g></svg>`

/** Sozlamalar oynasi uchun qimirlamaydigan rasmi. */
export const numboRasmi = ([k1, k2]) => `data:image/svg+xml,${encodeURIComponent(RASM(k1, k2).replace(/<g class="nb-chiziq"[\s\S]*?<\/g><\/g>|<path class="nb-xafa"[^>]*>/g, ''))}`

const ENI = 84, BOYI = 59, BALAND = 10, BOSH_AYLANISH = 2200, XAFALIK = 60_000
/** Bir xil qiymat qayta yozilmaydi: SVG ichi har kadrda bekorga qayta chizilmasin. */
const siljit = (e, q) => { if (e.nbOldin !== q) { e.nbOldin = q; e.style.transform = q } }
const chekla = (q, a, b) => Math.max(a, Math.min(Math.max(a, b), q))
const KOZ = { tinch: '', tingla: 'hayrat', musiqa: 'xursand', uxla: 'uyqu', salom: 'xursand', ayt: '' }

/**
 * chiroqdum.js dagi tana bilan bir xil: { chiz, rangQoy }. Qo‘shimcha: band() — erkin uchyapti, hozir() — ekrandagi joyi, sila() — silandi.
 * @param {HTMLElement} joy
 * @param {{ tugma: HTMLElement, uygot: () => void, ayt: (matn: string, ms: number) => void, qondi: (x: number) => void, uygon: () => void }} api
 */
export function numboYasa(joy, { tugma, uygot, ayt, qondi, uygon }) {
  const shakl = document.createElement('div')
  shakl.className = 'nb-shakl'
  shakl.innerHTML = `${RASM(...KOZLAR.binafsha.rang)}<span class="nb-z"><i>z</i><i>z</i><i>z</i></span><span class="nb-yomgir"><i></i><i></i><i></i><i></i></span>`
  shakl.setAttribute('aria-hidden', 'true')
  joy.prepend(shakl)
  const nigoh = shakl.querySelector('.nb-nigoh'), kozi = [...shakl.querySelectorAll('.nb-ochiq rect')], [k1, k2] = shakl.querySelectorAll('#nb-k stop'), chiziq = shakl.querySelector('.nb-chiziq')

  // Prujinalar: [qiymat, tezlik]
  let px = [0, 0], py = [0, 0], choz = [0, 0], aylan = 0, aylanV = 0, ex = 0, ey = 0, pir = 2, joylandi = false
  /** null — uyida; 'qol' — ushlangan; 'uch' — uchyapti; 'qayt' — uyiga qaytyapti. */
  let erkin = null, uchTugar = 0, kuch = 0, bosh = 0, xafa = 0, otishlar = [], kayf = '', kayfTugar = 0
  const kayfiyat = (k, ms) => { kayf = k; kayfTugar = performance.now() + ms }

  /* ---------- Ushlash va otish ---------- */
  let ushlagan = null
  tugma.addEventListener('pointerdown', (e) => {
    if (e.button || harakatsiz()) return
    tugma.setPointerCapture(e.pointerId) // tez otganda birinchi harakatdayoq tugmadan chiqib ketadi
    ushlagan = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - px[0], dy: e.clientY - py[0], izlar: [], surildi: false }
  })
  tugma.addEventListener('pointermove', (e) => {
    const u = ushlagan
    if (!u || e.pointerId !== u.id) return
    if (!u.surildi) {
      if (Math.hypot(e.clientX - u.x, e.clientY - u.y) < 6) return // qo‘l titrashi emas
      u.surildi = true
      joy.dataset.sudra = ''
      erkin = 'qol'
      uygon()
    }
    u.x = e.clientX; u.y = e.clientY
    u.izlar.push([e.timeStamp, e.clientX, e.clientY])
    u.izlar = u.izlar.filter(([v]) => e.timeStamp - v < 90)
    uygot()
  })
  const qoyib = (e) => {
    const u = ushlagan
    ushlagan = null
    if (!u?.surildi || e.pointerId !== u.id) return
    delete joy.dataset.sudra
    // Surib qo‘yib yuborish suhbatni ochmasin.
    const toxta = (x) => { x.stopPropagation(); x.preventDefault() }
    addEventListener('click', toxta, { capture: true, once: true })
    setTimeout(() => removeEventListener('click', toxta, true))
    const [a, b] = [u.izlar[0], u.izlar.at(-1)], dt = a && b ? Math.max(16, b[0] - a[0]) / 1000 : 1
    px[1] = a ? (b[1] - a[1]) / dt : 0
    py[1] = a ? (b[2] - a[2]) / dt : 0
    kuch = Math.hypot(px[1], py[1])
    if (kuch < 120) { erkin = 'qayt'; uygot(); return } // shunchaki qo‘yildi, otish emas
    const c = Math.min(1, 3200 / kuch)
    px[1] *= c; py[1] *= c
    aylanV = kuch > 600 ? chekla(px[1] * 0.5, -900, 900) : 0
    erkin = 'uch'
    uchTugar = performance.now() + 1500
    uygot()
  }
  tugma.addEventListener('pointerup', qoyib)
  tugma.addEventListener('pointercancel', qoyib)

  function tushdi(t0) {
    erkin = 'qayt'
    aylan = ((aylan + 180) % 360 + 360) % 360 - 180 // qisqa yo‘ldan to‘g‘rilanadi
    if (kuch > 1800) {
      bosh = t0 + BOSH_AYLANISH
      otishlar = [...otishlar.filter((o) => t0 - o < 30_000), t0]
      if (otishlar.length >= 3) { xafa = bosh + XAFALIK; otishlar = []; setTimeout(() => { if (xafa) ayt(t('Xafa bo‘ldim. Silab qo‘ying'), 2600) }, BOSH_AYLANISH) } else ayt(t('Voy!'), 1100)
    } else if (kuch > 600) kayfiyat('hayrat', 600)
    else { kayfiyat('xursand', 1400); if (!xafa) ayt(t('Yana!'), 1100) }
    qondi(px[0])
  }

  /** Bitta kadr, chiroqdum.js bilan bir xil qiymatlar: x — chap cheti, y — Dock usti. */
  function chiz({ t: vaqt, dt, holat, v, kul, x, y, kursor }) {
    const kam = harakatsiz(), hozir = vaqt * 1000, uyqu = holat === 'uxla', m = holat === 'musiqa' && !kam
    const uyX = x, uyY = y - 3 - BOYI - (uyqu ? -4 : BALAND)
    if (!joylandi || kam) { px = [uyX, 0]; py = [uyY, 0]; joylandi = true; if (kam) erkin = null }
    if (erkin === 'qol' && ushlagan) {
      const ox = px[0], oy = py[0]
      px = qadam(...px, ushlagan.x - ushlagan.dx, dt, { sonish: 0.8, javob: 0.16 }); py = qadam(...py, ushlagan.y - ushlagan.dy, dt, { sonish: 0.8, javob: 0.16 })
      choz = qadam(...choz, chekla(Math.hypot(px[0] - ox, py[0] - oy) / Math.max(dt, 0.008) / 6000, 0, 0.22), dt, { sonish: 0.7, javob: 0.25 })
    } else if (erkin === 'uch') {
      const s = Math.exp(-2.4 * dt)
      px[1] *= s; py[1] *= s
      px[0] += px[1] * dt; py[0] += py[1] * dt; aylan += aylanV * dt
      const yon = px[0] < 6 ? -1 : px[0] > innerWidth - ENI - 6 ? 1 : 0, tik = py[0] < 6 ? -1 : py[0] > innerHeight - BOYI - 6 ? 1 : 0
      if (yon) { px = [yon < 0 ? 6 : innerWidth - ENI - 6, -yon * Math.abs(px[1]) * 0.55]; choz[1] -= Math.min(7, Math.abs(px[1]) / 220) }
      if (tik) { py = [tik < 0 ? 6 : innerHeight - BOYI - 6, -tik * Math.abs(py[1]) * 0.55]; choz[1] += Math.min(6, Math.abs(py[1]) / 260) }
      if (hozir > uchTugar || Math.hypot(px[1], py[1]) < 90) tushdi(hozir)
    } else {
      // Uyida: yurish va sakrash chiroqdum.js dan keladi, prujina uni suzishga aylantiradi. Uzoqdan qaytishda sekinroq.
      const q = erkin === 'qayt' ? { sonish: 0.82, javob: 1 } : { sonish: 0.85, javob: 0.42 }
      px = qadam(...px, uyX, dt, q); py = qadam(...py, uyY, dt, q)
      if (erkin === 'qayt' && Math.hypot(px[0] - uyX, py[0] - uyY) < 2 && Math.hypot(px[1], py[1]) < 25) erkin = null
    }
    if (erkin !== 'uch') { [aylan, aylanV] = qadam(aylan, aylanV, 0, dt, { sonish: 0.8, javob: 0.7 }) }
    if (erkin !== 'qol') choz = qadam(...choz, 0, dt, { sonish: 0.45, javob: 0.4 })

    const to = (tez, k) => (kam ? 0 : Math.sin(vaqt * tez) * k), gandirak = kam ? 0 : chekla((bosh - hozir) / 700, 0, 1), zarb = m ? Math.abs(Math.sin(vaqt * 4.2)) : 0
    const suzish = erkin === 'qol' || uyqu ? 0 : to(1.6, 3), c = chekla(choz[0] + (uyqu ? to(1.7, 0.03) : 0) - (m ? (1 - zarb) * 0.05 : 0), -0.4, 0.3)
    joy.style.transform = `translate3d(${(px[0] + Math.sin(vaqt * 4.3) * 6 * gandirak).toFixed(2)}px,${(py[0] + suzish - zarb * 7).toFixed(2)}px,0)`
    const ogish = uyqu ? 0 : chekla(px[1] * 0.02 + v * 0.03, -10, 10) + aylan + Math.sin(vaqt * 6.7) * 11 * gandirak + (m ? Math.sin(vaqt * 4.2) * 7 : 0)
    siljit(shakl, `rotate(${ogish.toFixed(2)}deg) scale(${(1 + c).toFixed(3)},${(1 - c * 0.75).toFixed(3)})`)

    /* ---------- Yuzi ---------- */
    if (kayf && hozir > kayfTugar) kayf = ''
    if (xafa && hozir > xafa) xafa = 0
    const yuz = bosh > hozir ? 'spiral' : erkin === 'qol' ? 'hayrat' : erkin === 'uch' && kuch > 600 ? 'qisiq' : uyqu ? 'uyqu' : kul ? 'xursand' : kayf || (xafa ? 'xafa' : KOZ[holat])
    if (joy.dataset.yuz !== yuz) joy.dataset.yuz = yuz
    pir -= dt
    const yum = kam || pir > 0.13 || pir < 0 ? 1 : Math.max(0.08, Math.abs(pir - 0.065) / 0.065)
    if (pir <= 0) pir = 2.2 + Math.random() * 3.5
    for (const e of kozi) siljit(e, yuz === 'hayrat' ? 'scale(1.12)' : `scale(1,${yum.toFixed(2)})`)
    let nx = 0, ny = 0
    if (holat === 'ayt') ny = -14
    else if (kursor && !uyqu) {
      const dx = kursor[0] - px[0] - ENI * 0.49, dy = kursor[1] - py[0] - BOYI * 0.57, d = Math.hypot(dx, dy) || 1, u = Math.min(1, d / 120)
      nx = (dx / d) * 26 * u; ny = (dy / d) * 20 * u
    }
    const sil = kam ? 1 : 1 - Math.exp(-9 * dt)
    ex += (nx - ex) * sil; ey += (ny - ey) * sil
    siljit(nigoh, `translate(${Math.round(ex)}px,${Math.round(ey)}px)`)
  }

  return {
    chiz,
    rangQoy([a, b]) { k1.style.stopColor = a; k2.style.stopColor = b; chiziq.style.stroke = b },
    band: () => Boolean(erkin) || bosh > performance.now() || Math.abs(choz[0]) > 0.004 || Math.abs(px[1]) > 3,
    hozir: () => [px[0], py[0]],
    /** Silansa arazi ketadi: true — endi yarashdi. */
    sila() { if (!xafa) return false; xafa = 0; otishlar = []; kayfiyat('xursand', 1800); choz[1] += 1.6; return true },
  }
}
