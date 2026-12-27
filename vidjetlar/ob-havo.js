// Ob-havo vidjeti. Ma’lumot mantiqi ob-havo-manba.js da; bu yerda faqat ko‘rinish, kesh va qidiruv.
import { umumiyQiymat } from '../sozlama.js'
import { t } from '../til.js'
import { yarat, chizgi, oqi, saqla } from '../umumiy.js'
import {
  ajrat, bugungi, daraja as darajaMatni, eskirgan, haftaKuni, holat, joySoati, keshKaliti, keshOqi, keyingiKunlar,
  keyingiSoatlar, mahalliyShahar, prognozURL, qanchaOldin, qidiruvURL, shaharYaroqli, shaharlar,
  zonadagiShahar, zonaShahri,
} from './ob-havo-manba.js'

// Xatodan keyin har soniyada urinib, tarmoqni band qilmaslik uchun.
const QAYTA_MS = 2 * 60_000

const ZONA = Intl.DateTimeFormat().resolvedOptions().timeZone

/** Shahar hali tanlanmagan bo‘lsa: vaqt mintaqasining bosh shahri. Bir marta qidiriladi, keyin xotiradan olinadi. */
const saqlanganStandart = () => { const s = oqi('yv-standart-shahar', null); return s ? shaharYaroqli(s) : mahalliyShahar(ZONA) }
let aniqlanmoqda = null
function standartniTop() {
  const nom = zonaShahri(ZONA)
  if (!nom) return Promise.resolve(null)
  aniqlanmoqda ??= fetch(qidiruvURL(nom), { signal: AbortSignal.timeout(10_000), credentials: 'omit', referrerPolicy: 'no-referrer' })
    .then((r) => (r.ok ? r.json() : null)).then((x) => zonadagiShahar(x, ZONA)).catch(() => null)
    .then((s) => { if (s) saqla('yv-standart-shahar', s); else aniqlanmoqda = null; return s })
  return aniqlanmoqda
}

/** Tanlanmagan bo‘lsa: ob-havo va xarita bitta standart shaharni ko‘rsatadi. */
export const standartShahar = async () => saqlanganStandart() ?? await standartniTop()

/** Prognozni olib, keshga yozadi. Javob yaroqsiz bo‘lsa xato tashlaydi. */
async function prognozOl(shahar, signal) {
  const r = await fetch(prognozURL(shahar), { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  const javob = r.ok ? await r.json() : null, malumot = ajrat(javob)
  if (!malumot) throw new Error('javob yaroqsiz')
  const vaqt = Date.now()
  if (!signal.aborted) try { localStorage.setItem(keshKaliti(shahar), JSON.stringify({ vaqt, javob })) } catch { /* joy tugagan bo‘lsa keshsiz ishlaydi */ }
  return { vaqt, javob, malumot }
}

/** “Osmon” foni uchun havo holati: beshta fonga jamlanadi. */
const osmon = (belgi, kun) => (['yomgir', 'jala', 'momaqaldiroq'].includes(belgi) ? 'yomgir' : belgi === 'qor' ? 'qor' : !kun ? 'tun' : belgi === 'quyosh' ? 'ochiq' : 'bulut')

/** Shahar qidiruvi: vidjetning o‘zida ham, sozlash oynachasida ham shu. Xato bo‘lsa tashlaydi. */
export async function shaharIzla(nom, signal) {
  const r = await fetch(qidiruvURL(nom), { signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]), credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!r.ok) throw new Error(String(r.status))
  return shaharlar(await r.json())
}

/** Chiroqdum uchun: birinchi ob-havo vidjetining shahri, vidjet bo‘lmasa standart shahar. Shahar noma’lum bo‘lsa 'shahar', olinmasa null. */
export async function hozirgiHavo() {
  const tanlangan = [oqi('yv-vidjetlar', [])].flat().find((v) => v?.tur === 'ob-havo' && v.sozlama?.shahar)?.sozlama.shahar
  const shahar = tanlangan ? shaharYaroqli(tanlangan) : saqlanganStandart() ?? await standartniTop()
  if (!shahar) return 'shahar'
  let kesh = keshOqi(localStorage.getItem(keshKaliti(shahar)))
  const hozir = Date.now()
  if (!kesh || eskirgan(kesh.vaqt, hozir)) kesh = await prognozOl(shahar, AbortSignal.timeout(10_000)).catch(() => null)
  if (!kesh) return null
  const { malumot: m } = kesh, d = (n) => darajaMatni(n, umumiyQiymat('birlik')), h = holat(m.hozir.kod, m.hozir.kun), [e] = keyingiKunlar(m, hozir, 1)
  return {
    shahar: t(shahar.nom), harorat: d(m.hozir.harorat), nom: h.nom.toLowerCase(), yomgir: ['yomgir', 'jala', 'momaqaldiroq'].includes(h.belgi), sovuq: m.hozir.harorat <= 0,
    ertaga: e ? { nom: holat(e.kod).nom.toLowerCase(), min: d(e.min), maks: d(e.maks) } : null,
  }
}

/* ---------- Belgilar ---------- */

let raqam = 0

const bulut = (g, x = 0, y = 0, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path fill="url(#${g})" d="M13 38C7.5 38 4 34.4 4 29.8c0-4.3 3.1-7.6 7.3-8.1C12.4 15.5 17.4 11 23.6 11c5.900 0 10.800 4 12.200 9.500C40.700 20.9 44 24.500 44 29.200 44 34.200 40.200 38 35 38z"/><path fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round" d="M14.500 20c1.600-4 5-6.500 9.100-6.500 2.600 0 4.900 1 6.600 2.600"/></g>`

const quyosh = (g, x, y, r) => {
  const nurlar = Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 ${-r - 4}v-3.200"/>`).join('')
  return `<g transform="translate(${x} ${y})"><g class="ob-havo-nur" fill="none" stroke="#FFAE1F" stroke-width="${r / 3.4}" stroke-linecap="round">${nurlar}</g><circle r="${r}" fill="url(#${g})"/></g>`
}

const yulduz = (x, y, r) =>
  `<g transform="translate(${x} ${y})"><path class="ob-havo-yulduz" fill="#FFA63D" d="M0 ${-r}C${r * 0.18} ${-r * 0.3} ${r * 0.3} ${-r * 0.18} ${r} 0 ${r * 0.3} ${r * 0.18} ${r * 0.18} ${r * 0.3} 0 ${r} ${-r * 0.18} ${r * 0.3} ${-r * 0.3} ${r * 0.18} ${-r} 0 ${-r * 0.3} ${-r * 0.18} ${-r * 0.18} ${-r * 0.3} 0 ${-r}Z"/></g>`

const oy = (g, x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path fill="url(#${g})" d="M-3-15C-10.500-12.800-16-5.900-16 2.200-16 12-8 19 1.500 19c7.600 0 14.100-4.700 16.500-11.500-2.200 1.100-4.700 1.700-7.300 1.700C2 9.200-5 2.400-5-6c0-3.200.7-6.300 2-9z"/></g>`

const tomchi = (g, x, y, i) =>
  `<g transform="translate(${x} ${y})"><path class="ob-havo-tomchi" style="animation-delay:${-i * 0.37}s" fill="url(#${g})" d="M0-4.500C1.800-1.700 2.900 0 2.900 1.600a2.900 2.900 0 0 1-5.800 0C-2.900 0-1.800-1.700 0-4.500z"/></g>`

const parcha = (x, y, i) =>
  `<g transform="translate(${x} ${y})"><g class="ob-havo-parcha" style="animation-delay:${-i * 0.9}s" fill="none" stroke="#57A8F0" stroke-width="1.7" stroke-linecap="round"><path d="M0-3.400v6.800M-2.900-1.700 2.900 1.700M-2.900 1.700 2.900-1.700"/></g></g>`

/** Hamma belgi bitta 48×48 to‘rda, bitta yorug‘lik (tepa-chap) va bir xil gradientlar bilan chiziladi. */
function belgi(tur, { jonli = false, nom } = {}) {
  const n = ++raqam
  const id = (x) => `ob-havo-${x}${n}`
  const chiziqli = (x, a, b) => `<linearGradient id="${id(x)}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
  const defs = `<defs><radialGradient id="${id('q')}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFE680"/><stop offset=".55" stop-color="#FFBE2E"/><stop offset="1" stop-color="#F68A0A"/></radialGradient>${
    chiziqli('o', '#B9A6FF', '#7456E0')}${chiziqli('b', '#F4F8FF', '#A3B8DC')}${chiziqli('k', '#C3CEE3', '#7F90B2')}${chiziqli('t', '#8CD0FF', '#2F7FE0')}${chiziqli('y', '#FFE45C', '#FF9A12')}</defs>`
  const suz = (ichi) => `<g class="ob-havo-suz">${ichi}</g>`
  const chiz = {
    quyosh: () => quyosh(id('q'), 24, 24, 11.5),
    oy: () => oy(id('o'), 22, 23, 1) + yulduz(36, 12, 5) + yulduz(29, 5.5, 3),
    bulutli: (kun) => (kun ? quyosh(id('q'), 31, 17.5, 10) : oy(id('o'), 33, 15, 0.78) + yulduz(17, 10, 4)) + suz(bulut(id('b'), -1, 10, 0.88)),
    bulut: () => bulut(id('k'), 14, 0, 0.74) + suz(bulut(id('b'), -1, 6, 0.93)),
    tuman: () => bulut(id('b'), 3, -6, 0.88) + [[9, 34, 26], [15, 40, 26], [11, 46, 18]].map(([x, y, w], i) =>
      `<path class="ob-havo-qatlam" style="animation-delay:${-i * 1.3}s" fill="none" stroke="#98A9C6" stroke-width="3.2" stroke-linecap="round" d="M${x} ${y}h${w}"/>`).join(''),
    yomgir: () => suz(bulut(id('b'), 0, -6)) + [15, 25, 35].map((x, i) => tomchi(id('t'), x, 39, i)).join(''),
    jala: () => suz(bulut(id('k'), 0, -6)) + [13, 21, 29, 37].map((x, i) =>
      // Tik chiziqning chegara qutisi nol enli bo‘lsa gradient chizilmaydi, shuning uchun qiya.
      `<g transform="translate(${x} ${i % 2 ? 41 : 38})"><path class="ob-havo-oqim" style="animation-delay:${-i * 0.23}s" fill="none" stroke="url(#${id('t')})" stroke-width="3" stroke-linecap="round" d="M1.500-4-1.500 4"/></g>`).join(''),
    qor: () => suz(bulut(id('b'), 0, -6)) + [[15, 38], [25, 42], [35, 38]].map(([x, y], i) => parcha(x, y, i)).join(''),
    momaqaldiroq: () => suz(bulut(id('k'), 0, -6)) + tomchi(id('t'), 13, 39, 0) + tomchi(id('t'), 37, 39, 1) +
      `<path class="ob-havo-chaqmoq" fill="url(#${id('y')})" d="M25 26h8l-5 8h5L21 47l3.500-10H19z"/>`,
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 48 48')
  svg.setAttribute('class', jonli ? 'ob-havo-belgi ob-havo-jonli' : 'ob-havo-belgi')
  if (nom) {
    svg.setAttribute('role', 'img')
    svg.setAttribute('aria-label', nom)
  } else svg.setAttribute('aria-hidden', 'true')
  // innerHTML xavfsiz: matn faqat shu fayldagi o‘zgarmas chizmalardan yig‘iladi, tashqi ma’lumot qo‘shilmaydi.
  svg.innerHTML = defs + chiz[tur.belgi](tur.kun)
  return svg
}

const holatBelgisi = (kod, kun, xossa) => belgi({ ...holat(kod, kun), kun }, xossa)

/* ---------- Vidjet ---------- */

const p = (sinf, ...ichi) => yarat('p', { class: sinf }, ...ichi)
const b = (sinf, ...ichi) => yarat('div', { class: sinf }, ...ichi)

const obHavo = {
  id: 'ob-havo',
  nom: t('Ob-havo'),
  olchamlar: ['orta', 'kichik', 'katta'],
  boshla(joy, muhit) {
    const { olcham } = muhit
    let shahar = muhit.sozlama?.shahar ? shaharYaroqli(muhit.sozlama.shahar) : saqlanganStandart()
    let tugadi = false
    const daraja = (n) => darajaMatni(n, muhit.sozlama.birlik)
    let kesh = null
    let xato = false
    let urinish = 0
    let sorov = null
    let chizilganSoat = ''
    let eskiYozuv = null
    let qidiruv = null

    const karta = b('ob-havo-karta')
    const ildiz = yarat('div', { class: 'ob-havo', 'data-olcham': olcham }, karta)
    joy.replaceChildren(ildiz)

    const oqiKesh = () => {
      try { return keshOqi(localStorage.getItem(keshKaliti(shahar))) } catch { return null }
    }

    const shaharTugma = () =>
      yarat('button', { type: 'button', class: 'ob-havo-shahar', 'aria-label': shahar ? t('{0}. Shaharni almashtirish', t(shahar.nom)) : t('Shahar tanlang'), 'aria-haspopup': 'dialog', onclick: qidiruvOch },
        yarat('span', {}, shahar ? t(shahar.nom) : t('Shahar tanlang')), chizgi('M8 10l4 4 4-4'))

    // Ma’lumot yangi bo‘lsa yozuv yo‘q: faqat yangilab bo‘lmaganda xira eslatma chiqadi.
    function eskiMatni() {
      const yosh = Date.now() - kesh.vaqt
      if (!xato || yosh < 60_000) return ''
      return olcham === 'kichik' ? qanchaOldin(yosh) : t('yangilangan: {0}', qanchaOldin(yosh))
    }

    function chiz() {
      // Qayta chizishda fokus yo‘qolmasin (klaviatura bilan yurgan odam uchun).
      const fokus = karta.contains(document.activeElement) ? document.activeElement.className : null
      eskiYozuv = null
      if (!kesh) {
        chizilganSoat = ''
        karta.replaceChildren(b('ob-havo-bosh',
          belgi({ belgi: 'bulut' }),
          yarat('p', { class: 'ob-havo-xabar', role: 'status' }, xato ? t('Ob-havo olinmadi') : t('Yuklanmoqda…')),
          xato && shahar ? yarat('button', { type: 'button', class: 'ob-havo-qayta', onclick: () => yangila(true) }, t('Qayta urinish')) : null,
          shaharTugma()))
      } else {
        const m = kesh.malumot
        const hozir = Date.now()
        chizilganSoat = joySoati(hozir, m.siljish)
        const h = holat(m.hozir.kod, m.hozir.kun)
        ildiz.dataset.osmon = osmon(h.belgi, m.hozir.kun)
        const bugun = bugungi(m, hozir)
        const asosiy = holatBelgisi(m.hozir.kod, m.hozir.kun, { jonli: true })
        const harorat = p('ob-havo-harorat', daraja(m.hozir.harorat))
        eskiYozuv = p('ob-havo-eski', eskiMatni())
        const chegara = () => bugun && yarat('p', { class: 'ob-havo-chegara', 'aria-label': t('Eng yuqori {0}, eng past {1}', daraja(bugun.maks), daraja(bugun.min)) },
          yarat('b', {}, daraja(bugun.maks)), yarat('span', {}, daraja(bugun.min)))

        if (olcham === 'kichik') {
          karta.replaceChildren(
            yarat('div', { class: 'ob-havo-tepa' }, asosiy, chegara()),
            yarat('div', { class: 'ob-havo-past', title: h.nom }, harorat, yarat('span', { class: 'yashirin' }, h.nom), shaharTugma(), eskiYozuv))
        } else if (olcham === 'orta') {
          karta.replaceChildren(
            b('ob-havo-hozir', b('ob-havo-qator', harorat, asosiy), p('ob-havo-nom', h.nom), shaharTugma(), eskiYozuv),
            yarat('ul', { class: 'ob-havo-kunlar', 'aria-label': t('Keyingi kunlar') }, ...keyingiKunlar(m, hozir, 4).map((k) =>
              yarat('li', {},
                yarat('span', { class: 'ob-havo-kun' }, haftaKuni(k.sana)),
                holatBelgisi(k.kod, true, { nom: holat(k.kod).nom }),
                yarat('b', {}, daraja(k.maks)),
                yarat('span', { class: 'ob-havo-min' }, daraja(k.min))))))
        } else {
          const soatlar = keyingiSoatlar(m, hozir, 7)
          const kunlar = keyingiKunlar(m, hozir, 5, true)
          const eng = Math.max(...kunlar.map((k) => k.maks))
          const past = Math.min(...kunlar.map((k) => k.min))
          const foiz = (n) => ((eng - n) / Math.max(1, eng - past)) * 100
          karta.replaceChildren(
            b('ob-havo-hozir',
              b('', harorat, p('ob-havo-nom', h.nom, m.hozir.his === null ? null : yarat('span', {}, t(' · his {0}', daraja(m.hozir.his)))), shaharTugma(), eskiYozuv),
              b('ob-havo-ong', asosiy, chegara())),
            yarat('ul', { class: 'ob-havo-soatlar', 'aria-label': t('Soatlik prognoz') }, ...soatlar.map((s, i) => {
              // Birinchi ustun tepadagi raqam bilan bir xil bo‘lsin; kesh eski bo‘lsa esa prognozning o‘zi aniqroq.
              const joriy = i === 0 && !eskirgan(kesh.vaqt, hozir) ? m.hozir : s
              return yarat('li', {},
                yarat('span', { class: 'ob-havo-kun' }, i === 0 ? t('Hozir') : s.vaqt.slice(11, 16)),
                holatBelgisi(joriy.kod, joriy.kun, { nom: holat(joriy.kod, joriy.kun).nom }),
                yarat('b', {}, daraja(joriy.harorat)))
            })),
            yarat('ul', { class: 'ob-havo-besh', 'aria-label': t('Kunlik prognoz') }, ...kunlar.map((k) => {
              const yolak = yarat('i', {})
              yolak.style.top = `${foiz(k.maks)}%`
              yolak.style.bottom = `${100 - foiz(k.min)}%`
              return yarat('li', {},
                yarat('span', { class: 'ob-havo-kun' }, k.sana === chizilganSoat.slice(0, 10) ? t('Bugun') : haftaKuni(k.sana)),
                holatBelgisi(k.kod, true, { nom: holat(k.kod).nom }),
                yarat('b', {}, daraja(k.maks)),
                yarat('span', { class: 'ob-havo-yolak', 'aria-hidden': 'true' }, yolak),
                yarat('span', { class: 'ob-havo-min' }, daraja(k.min)))
            })))
        }
      }
      if (fokus) [...karta.querySelectorAll('button')].find((x) => x.className === fokus)?.focus()
    }

    async function yangila(majburiy = false) {
      if (sorov || !shahar) return
      if (!majburiy && xato && Date.now() - urinish < QAYTA_MS) return
      // Boshqa nusxa yoki boshqa varaq yangilab qo‘ygan bo‘lishi mumkin: avval keshga qaraladi.
      const saqlangan = oqiKesh()
      if (saqlangan && saqlangan.vaqt > (kesh?.vaqt ?? 0)) {
        kesh = saqlangan
        xato = false
        chiz()
      }
      if (!majburiy && kesh && !eskirgan(kesh.vaqt, Date.now())) return
      urinish = Date.now()
      const bu = new AbortController()
      sorov = bu
      const uchun = shahar
      if (majburiy && !kesh) {
        xato = false
        chiz()
      }
      try {
        const yangi = await prognozOl(uchun, AbortSignal.any([bu.signal, AbortSignal.timeout(10_000)]))
        if (bu.signal.aborted) return
        kesh = yangi
        xato = false
      } catch {
        if (bu.signal.aborted) return
        xato = true
      } finally {
        if (sorov === bu) sorov = null
      }
      chiz()
    }

    /* ---------- Shahar qidirish ---------- */

    function qidiruvOch(e) {
      if (qidiruv) return
      let natijalar = [], faol = -1, taymer = 0, q = null
      const raqami = ++raqam
      const royxatId = `ob-havo-royxat${raqami}`
      const maydon = yarat('input', {
        type: 'text', class: 'ob-havo-maydon', placeholder: t('Shahar nomi'), 'aria-label': t('Shahar nomi'), role: 'combobox',
        'aria-expanded': 'false', 'aria-controls': royxatId, 'aria-autocomplete': 'list', autocomplete: 'off', spellcheck: 'false', maxlength: '60',
      })
      const royxat = yarat('ul', { id: royxatId, class: 'ob-havo-royxat', role: 'listbox', 'aria-label': t('Topilgan shaharlar') })
      const holati = yarat('p', { class: 'ob-havo-holati', role: 'status' })
      const yop = yarat('button', { type: 'button', class: 'ob-havo-yop', 'aria-label': t('Yopish'), onclick: (ev) => qidiruvYop(true, ev.detail === 0) }, chizgi('M7 7l10 10M17 7L7 17'))
      const panel = yarat('div', { class: 'ob-havo-qidiruv', role: 'dialog', tabindex: '-1', 'aria-label': t('Shaharni tanlash') },
        b('ob-havo-izlash', maydon, yop), royxat, holati)
      // Klaviaturadan ochilsa animatsiyasiz: takrorlanadigan amal kutdirmasin.
      if (e.detail === 0) panel.dataset.birdan = ''

      const yozuv = (matn) => {
        holati.textContent = matn
        holati.hidden = !matn
      }
      const boshIzoh = () => yozuv(olcham === 'kichik' ? 'Open-Meteo' : t('Nomini yozing. Manba: Open-Meteo'))

      const belgila = (i) => {
        faol = i
        ;[...royxat.children].forEach((li, j) => li.setAttribute('aria-selected', String(j === i)))
        const li = royxat.children[i]
        if (!li) return maydon.removeAttribute('aria-activedescendant')
        maydon.setAttribute('aria-activedescendant', li.id)
        // scrollIntoView butun sahifani ham surib yuborishi mumkin, shuning uchun faqat ro‘yxat suriladi.
        if (li.offsetTop < royxat.scrollTop) royxat.scrollTop = li.offsetTop
        else if (li.offsetTop + li.offsetHeight > royxat.scrollTop + royxat.clientHeight) royxat.scrollTop = li.offsetTop + li.offsetHeight - royxat.clientHeight
      }

      const korsat = (yangi) => {
        natijalar = yangi
        royxat.replaceChildren(...yangi.map((s, i) => yarat('li', {
          id: `${royxatId}-${i}`, role: 'option',
          // mousedown bekor qilinadi: fokus maydonda qolsin.
          onmousedown: (ev) => ev.preventDefault(), onclick: () => tanla(i, false), onpointermove: () => faol !== i && belgila(i),
        }, yarat('b', {}, s.nom), yarat('span', {}, s.izoh))))
        royxat.scrollTop = 0
        maydon.setAttribute('aria-expanded', String(yangi.length > 0))
        belgila(yangi.length ? 0 : -1)
      }

      const tanla = (i, klaviatura) => {
        const s = natijalar[i]
        if (!s) return
        shahar = { nom: s.nom, lat: s.lat, lon: s.lon }
        muhit.sozlamaQoy('shahar', shahar)
        sorov?.abort()
        sorov = null
        kesh = oqiKesh()
        xato = false
        urinish = 0
        chiz()
        qidiruvYop(true, klaviatura)
        yangila()
      }

      const izla = async (nom) => {
        const bu = (q = new AbortController())
        try {
          const topildi = await shaharIzla(nom, bu.signal)
          if (bu.signal.aborted) return
          korsat(topildi)
          yozuv(topildi.length ? '' : t('Topilmadi'))
        } catch {
          if (bu.signal.aborted) return
          korsat([])
          yozuv(t('Qidirib bo‘lmadi'))
        }
      }

      const bekor = () => {
        clearTimeout(taymer)
        q?.abort()
      }

      maydon.addEventListener('input', () => {
        bekor()
        const nom = maydon.value.trim()
        // Bitta harfga API hech narsa qaytarmaydi.
        if (nom.length < 2) {
          korsat([])
          return boshIzoh()
        }
        korsat([])
        yozuv(t('Qidirilmoqda…'))
        taymer = setTimeout(izla, 300, nom)
      })

      panel.addEventListener('keydown', (ev) => {
        // Sahifaning umumiy tugma ishlovchilari yozilayotgan matnga aralashmasin.
        ev.stopPropagation()
        if (ev.key === 'Escape') {
          ev.preventDefault()
          qidiruvYop(true, true)
        } else if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && natijalar.length) {
          ev.preventDefault()
          belgila((faol + (ev.key === 'ArrowDown' ? 1 : -1) + natijalar.length) % natijalar.length)
        } else if (ev.key === 'Enter' && ev.target === maydon && !ev.isComposing) {
          ev.preventDefault()
          tanla(faol, true)
        }
      })

      const tashqi = (ev) => !ildiz.contains(ev.target) && qidiruvYop(false)
      document.addEventListener('pointerdown', tashqi, true)
      panel.addEventListener('focusout', (ev) => ev.relatedTarget && !panel.contains(ev.relatedTarget) && qidiruvYop(false))

      qidiruv = { panel, toxta: () => { bekor(); document.removeEventListener('pointerdown', tashqi, true) } }
      karta.inert = true
      boshIzoh()
      ildiz.append(panel)
      maydon.focus({ preventScroll: true })
    }

    function qidiruvYop(fokus, birdan = false) {
      if (!qidiruv) return
      const { panel, toxta } = qidiruv
      qidiruv = null
      toxta()
      karta.inert = false
      panel.inert = true
      if (fokus) karta.querySelector('.ob-havo-shahar')?.focus({ preventScroll: true })
      if (birdan) panel.remove()
      else panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: 'ease-out', fill: 'forwards' }).finished.then(() => panel.remove(), () => panel.remove())
    }

    /* ---------- Hayot sikli ---------- */

    const korinish = () => ildiz.toggleAttribute('data-yashirin', document.hidden)
    async function shaharniAniqla() {
      if (shahar || document.hidden) return
      const s = await standartniTop()
      if (tugadi || shahar) return // javob kelguncha o‘zi tanlab qo‘ydi
      shahar = s
      xato = !s
      kesh = oqiKesh()
      chiz()
      yangila()
    }
    const internet = () => {
      urinish = 0
      if (!document.hidden) { yangila(); shaharniAniqla() }
    }
    document.addEventListener('visibilitychange', korinish)
    addEventListener('online', internet)
    korinish()

    kesh = oqiKesh()
    chiz()
    if (!document.hidden) yangila()
    shaharniAniqla()

    // 'soniya' faqat varaq ko‘rinib turganda keladi: alohida taymer shart emas.
    const bekorQil = muhit.kuzat('soniya', () => {
      if (kesh) {
        // Soat almashsa qatorlar suriladi; boshqa paytda faqat eslatma matni yangilanadi (animatsiya uzilmasin).
        if (joySoati(Date.now(), kesh.malumot.siljish) !== chizilganSoat) chiz()
        else if (eskiYozuv) eskiYozuv.textContent = eskiMatni()
        if (!xato && !eskirgan(kesh.vaqt, Date.now())) return
      }
      // Birinchi urinish muvaffaqiyatsiz bo‘lsa ham shu yerdan qayta uriniladi (QAYTA_MS oralig‘ida).
      yangila()
    })

    return () => {
      tugadi = true
      bekorQil()
      sorov?.abort()
      sorov = null
      qidiruv?.toxta()
      qidiruv = null
      document.removeEventListener('visibilitychange', korinish)
      removeEventListener('online', internet)
      joy.replaceChildren()
    }
  },
}

export default obHavo
