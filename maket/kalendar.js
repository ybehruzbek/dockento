import { harakatsiz, SILLIQ } from '../harakat.js'
import { KUNLAR, OYLAR, QISQA_KUNLAR, t } from '../til.js'
import { chizgi, yarat } from '../umumiy.js'
import { raqamYoz } from './soat.js'

/** ISO hafta raqami: yilning birinchi payshanbasi turgan hafta — birinchi. */
export function haftaRaqami(d) {
  const p = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  p.setUTCDate(p.getUTCDate() + 4 - (p.getUTCDay() || 7))
  return Math.ceil(((p - Date.UTC(p.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7)
}

const haftaKunlari = (boshi) => QISQA_KUNLAR.map((_, i) => QISQA_KUNLAR[(i + boshi) % 7])

/** Oy setkasi: dushanbadan boshlanadigan 42 kun — oy almashganda balandlik sakramaydi. */
export function oyKunlari(yil, oy, boshi = 1) {
  const siljish = (new Date(yil, oy, 1).getDay() + 7 - boshi) % 7
  return Array.from({ length: 42 }, (_, i) => new Date(yil, oy, 1 - siljish + i))
}

function kichik(joy, muhit) {
  const hafta = yarat('b'), son = yarat('strong'), oy = yarat('span')
  const karta = yarat('div', { class: 'kalendar-karta kalendar-bugungi' }, hafta, son, oy)
  joy.append(karta)
  const o = muhit.sozlama, boshi = o.boshi === 'ya' ? 0 : 1, qator = o.tarkib === 'hafta' ? yarat('div', { class: 'kalendar-qator', 'data-shakl': o.shakl, 'aria-hidden': 'true' }) : null
  if (qator) { karta.append(qator); karta.dataset.haftali = '' }
  let kun = ''
  return muhit.kuzat('soniya', (d) => {
    if (kun === d.toDateString()) return
    kun = d.toDateString()
    hafta.textContent = KUNLAR[d.getDay()]
    raqamYoz(son, String(d.getDate()))
    oy.textContent = OYLAR[d.getMonth()]
    qator?.replaceChildren(...haftaKunlari(boshi).map((h, i) => yarat('span', { class: (i + boshi) % 7 === d.getDay() ? 'kalendar-bugun' : null }, h[0])))
  })
}

function katta(joy, muhit) {
  const o = muhit.sozlama, boshi = o.boshi === 'ya' ? 0 : 1
  let bugun = new Date()
  // null — joriy oyga ergashadi; aks holda foydalanuvchi ochgan oy (yarim tunda o‘z joyida qoladi).
  let korilgan = null

  const nom = yarat('b'), yil = yarat('span')
  const sarlavha = yarat('h2', { 'aria-live': 'polite' }, nom, yil)
  const qaytish = yarat('button', { type: 'button', class: 'kalendar-qaytish', hidden: true }, t('Bugun'))
  const oldingi = yarat('button', { type: 'button', class: 'kalendar-tugma', 'aria-label': t('Oldingi oy') }, chizgi('M14 7l-5 5 5 5'))
  const keyingi = yarat('button', { type: 'button', class: 'kalendar-tugma', 'aria-label': t('Keyingi oy') }, chizgi('M10 7l5 5-5 5'))
  const oyna = yarat('div', { class: 'kalendar-oyna' })
  joy.append(yarat('div', { class: 'kalendar-karta kalendar-oylik', 'data-raqam': o.raqam, 'data-shakl': o.shakl },
    yarat('div', { class: 'kalendar-boshi' }, sarlavha, qaytish, oldingi, keyingi),
    yarat('div', { class: 'kalendar-hafta', 'aria-hidden': 'true' }, ...(o.raqam ? [yarat('span')] : []), ...haftaKunlari(boshi).map((h) => yarat('span', {}, h))),
    oyna))

  const birinchi = () => korilgan ?? new Date(bugun.getFullYear(), bugun.getMonth(), 1)

  function chiz(yonalish = 0) {
    const bosh = birinchi()
    const tor = yarat('div', { class: 'kalendar-tor' }, ...oyKunlari(bosh.getFullYear(), bosh.getMonth(), boshi).flatMap((k, i) => {
      const hozir = k.toDateString() === bugun.toDateString()
      const kun = yarat('span', {
        class: [k.getMonth() !== bosh.getMonth() && 'kalendar-begona', o.dam && k.getDay() % 6 === 0 && 'kalendar-dam', hozir && 'kalendar-bugun'].filter(Boolean).join(' ') || null,
        'aria-current': hozir ? 'date' : null,
      }, String(k.getDate()))
      // Hafta raqami payshanbadan olinadi: hafta boshi qaysi kun bo‘lsa ham bir xil chiqadi.
      return o.raqam && i % 7 === 0 ? [yarat('small', {}, String(haftaRaqami(new Date(k.getFullYear(), k.getMonth(), k.getDate() + ((4 - boshi + 7) % 7))))), kun] : kun
    }))
    nom.textContent = OYLAR[bosh.getMonth()]
    raqamYoz(yil, String(bosh.getFullYear()))
    qaytish.hidden = !korilgan

    const eski = oyna.lastElementChild
    if (!yonalish || !eski || harakatsiz()) { oyna.replaceChildren(tor); return }
    // Ketma-ket bosilganda eski setka turgan joyidan ketadi, boshiga sakramaydi.
    const { transform, opacity } = getComputedStyle(eski)
    eski.getAnimations().forEach((a) => a.cancel())
    eski.setAttribute('aria-hidden', 'true')
    oyna.replaceChildren(eski, tor)
    eski.animate([{ opacity, transform }, { opacity: 0, transform: `translateX(${-yonalish * 36}px)` }], { duration: 120, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' })
      .finished.then(() => eski.remove(), () => {})
    tor.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' })
    tor.animate([{ transform: `translateX(${yonalish * 56}px)` }, { transform: 'none' }], SILLIQ)
  }

  function otish(qadam) {
    const b = birinchi()
    const yangi = new Date(b.getFullYear(), b.getMonth() + qadam, 1)
    korilgan = yangi.getFullYear() === bugun.getFullYear() && yangi.getMonth() === bugun.getMonth() ? null : yangi
    chiz(qadam)
  }
  oldingi.addEventListener('click', () => otish(-1))
  keyingi.addEventListener('click', () => otish(1))
  qaytish.addEventListener('click', () => {
    const yonalish = Math.sign(bugun - birinchi()) || 1
    korilgan = null
    // Tugma yashirinadi — klaviatura fokusi yo‘qolib ketmasin.
    if (document.activeElement === qaytish) oldingi.focus()
    chiz(yonalish)
  })

  chiz()
  return muhit.kuzat('soniya', (d) => {
    if (d.toDateString() === bugun.toDateString()) return
    bugun = d
    if (korilgan && korilgan.getFullYear() === d.getFullYear() && korilgan.getMonth() === d.getMonth()) korilgan = null
    chiz()
  })
}

const kalendarVidjeti = {
  id: 'kalendar',
  nom: t('Kalendar'),
  olchamlar: ['katta', 'kichik'],
  boshla(joy, muhit) {
    const toxtat = (muhit.olcham === 'kichik' ? kichik : katta)(joy, muhit)
    return () => { toxtat(); joy.replaceChildren() }
  },
}

export default kalendarVidjeti
