// Musiqa vidjeti: kompyuterda ijro etilayotgan qo‘shiq. Ma’lumot Windows yordamchi dasturidan keladi (QOIDA.md).
import { JONLI, SILLIQ, harakatsiz } from '../harakat.js'
import { t } from '../til.js'
import { yarat } from '../umumiy.js'

const TASDIQ_MUDDATI = 1500

const BELGILAR = {
  ijro: 'M8 5.5v13l10.5-6.5z',
  pauza: 'M7 6h2.6v12H7zM14.4 6H17v12h-2.6z',
  keyingi: 'M5 6.5v11l9-5.5zM17.5 6.5h1.5v11h-1.5z',
  oldingi: 'M19 6.5v11l-9-5.5zM5 6.5h1.5v11H5z',
  nota: 'M9 17.5a2.5 2.5 0 1 1-1.5-2.3V6l11-2v11.5a2.5 2.5 0 1 1-1.5-2.3V7.3l-8 1.5z',
}

function belgi(nom) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', `musiqa-belgi musiqa-belgi-${nom}`)
  const p = document.createElementNS(svg.namespaceURI, 'path')
  p.setAttribute('d', BELGILAR[nom])
  svg.append(p)
  return svg
}

const daqiqa = (s) => {
  const n = Math.max(0, Math.floor(s))
  const soat = Math.floor(n / 3600), d = Math.floor(n / 60) % 60, son = String(n % 60).padStart(2, '0')
  return soat ? `${soat}:${String(d).padStart(2, '0')}:${son}` : `${d}:${son}`
}

/** Matndan barqaror son (FNV-1a): to‘lqin va muqova rangi bir qo‘shiqda doim bir xil bo‘lsin. */
function urug(matn) {
  let h = 2166136261
  for (let i = 0; i < matn.length; i++) h = Math.imul(h ^ matn.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Haqiqiy ovoz tahlili yo‘q — bu bezak. Juft-toq ustunlar baland-past almashadi, shunda ovoz to‘lqiniga o‘xshaydi. */
function balandliklar(kalit, soni) {
  let a = urug(kalit)
  const tasodif = () => {
    a = (a + 0x6d2b79f5) | 0
    let x = Math.imul(a ^ (a >>> 15), 1 | a)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: soni }, (_, i) => {
    const toliq = 0.62 + 0.38 * Math.abs(Math.sin((i / soni) * Math.PI * 3.3 + 0.7))
    return (i % 2 ? 0.14 + tasodif() * 0.38 : 0.5 + tasodif() * 0.5) * toliq
  })
}

function muqova(m) {
  if (m?.rasm) return yarat('img', { class: 'musiqa-muqova', src: m.rasm, alt: '', draggable: 'false' })
  const el = yarat('div', { class: 'musiqa-muqova musiqa-harf' })
  if (m) {
    const rang = urug(`${m.nom}${m.ijrochi}`) % 360
    el.style.backgroundImage = `linear-gradient(145deg, hsl(${rang} 78% 58%), hsl(${(rang + 48) % 360} 70% 34%))`
    el.textContent = [...(m.nom || '').trim()][0]?.toLocaleUpperCase('uz') ?? '♪'
  } else el.append(belgi('nota'))
  return el
}

/** Muqovaning yetakchi tusidan ikki rang: oq yozuv ustida o‘qiladigan qilib to‘qlashtiriladi. rgb — [r,g,b] nuqtalar ro‘yxati. */
export function muqovaTusi(rgb) {
  let x = 0, y = 0, ogirlik = 0
  for (const [r, g, b] of rgb) {
    const eng = Math.max(r, g, b), farq = eng - Math.min(r, g, b)
    if (!farq) continue
    const h = (eng === r ? ((g - b) / farq + 6) % 6 : eng === g ? (b - r) / farq + 2 : (r - g) / farq + 4) * (Math.PI / 3), w = (farq / 255) * (farq / eng)
    // Tus doira bo‘ylab o‘rtalanadi: qizil 359° va 1° orasida ham qizil qoladi.
    x += Math.cos(h) * w; y += Math.sin(h) * w; ogirlik += w
  }
  const kuch = Math.min(1, (ogirlik / Math.max(1, rgb.length)) * 4), tus = Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360), tuyinish = Math.round(12 + kuch * 46)
  return [`hsl(${tus} ${tuyinish}% 42%)`, `hsl(${tus} ${Math.round(tuyinish * 1.1)}% 21%)`]
}
async function muqovaRanglari(m) {
  if (!m.rasm) { const h = urug(`${m.nom}${m.ijrochi}`) % 360; return [`hsl(${h} 50% 42%)`, `hsl(${(h + 48) % 360} 52% 22%)`] }
  const r = new Image()
  r.src = m.rasm
  await r.decode()
  const c = new OffscreenCanvas(16, 16), g = c.getContext('2d')
  g.drawImage(r, 0, 0, 16, 16)
  const d = g.getImageData(0, 0, 16, 16).data
  return muqovaTusi(Array.from({ length: 256 }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]))
}

const musiqa = {
  id: 'musiqa',
  nom: t('Musiqa'),
  olchamlar: ['orta', 'kichik', 'katta'],
  boshla(joy, muhit) {
    const olcham = muhit.olcham
    const kichik = olcham === 'kichik'

    let haqiqiy = null // yordamchidan kelgan oxirgi qiymat
    let yordamchi = 'kutilmoqda'
    let tasdiqIjro = null // optimistik ijro/pauza: { ijroda, joy, vaqt }
    let tasdiqOtish = null // optimistik otish: { joy, vaqt }
    let sudrash = null // { id, joy }
    let yonalish = { ishora: 1, vaqt: 0 }
    let kalit = null, rasmKaliti = null, tolqinKaliti = null
    let ijroTaymer = 0, otishTaymer = 0, yurish = 0, navbat = 0
    let tayyor = false

    const tugma = (nom, sinf, yorliq, ish) => yarat(
      'button',
      { type: 'button', class: `musiqa-tugma ${sinf}`, 'aria-label': yorliq, onclick: ish },
      yarat('span', { class: 'musiqa-doira' }, ...(nom === 'ijro' ? [belgi('ijro'), belgi('pauza')] : [belgi(nom)])),
    )
    const almashtir = (tomon, ishora) => () => {
      yonalish = { ishora, vaqt: Date.now() }
      muhit.buyruq(tomon)
    }
    const keyingi = kichik ? null : tugma('keyingi', 'musiqa-keyingi', t('Keyingi qo‘shiq'), almashtir('keyingi', 1))
    const oldingi = kichik ? null : tugma('oldingi', 'musiqa-oldingi', t('Oldingi qo‘shiq'), almashtir('oldingi', -1))
    const ijro = tugma('ijro', 'musiqa-ijro', t('Ijro etish'), (e) => {
      const m = korinish()
      if (!m) return
      // Klaviaturadan bosilganda belgi animatsiyasiz almashadi: takroriy ish kutib turmasin.
      ijro.toggleAttribute('data-birdan', !e.detail)
      tasdiqIjro = { ijroda: !m.ijroda, joy: hozirgiJoy(m), vaqt: Date.now() }
      clearTimeout(ijroTaymer)
      ijroTaymer = setTimeout(() => { tasdiqIjro = null; chiz() }, TASDIQ_MUDDATI)
      muhit.buyruq('ijro', tasdiqIjro.ijroda)
      chiz()
    })

    const rasmJoy = yarat('div', { class: 'musiqa-rasm', 'aria-hidden': 'true' })
    const matnJoy = yarat('div', { class: 'musiqa-matn-joy' })
    const albom = kichik ? null : yarat('p', { class: 'musiqa-albom' }, belgi('nota'), yarat('span'))

    const otgan = yarat('div', { class: 'musiqa-ustunlar', 'aria-hidden': 'true' })
    const qolgan = yarat('div', { class: 'musiqa-nuqtalar', 'aria-hidden': 'true' })
    const kursor = yarat('div', { class: 'musiqa-kursor', 'aria-hidden': 'true' }, yarat('i'))
    const slayder = yarat('div', { class: 'musiqa-slayder', role: 'slider', 'aria-label': t('Qo‘shiq vaqti'), 'aria-valuemin': '0' }, otgan, qolgan, kursor)
    const joriyVaqt = yarat('span', { class: 'musiqa-vaqt' })
    const jamiVaqt = yarat('span', { class: 'musiqa-vaqt musiqa-jami' })
    const qator = kichik ? null : yarat('div', { class: 'musiqa-qator' }, joriyVaqt, slayder, jamiVaqt)
    // Slayder eniga qarab: ustunlar qadami roppa-rosa 4px chiqsa, hammasi bir xil qalinlikda ko‘rinadi.
    const USTUN = olcham === 'katta' ? 56 : 43
    for (let i = 0; i < USTUN; i++) { otgan.append(yarat('i')); qolgan.append(yarat('i')) }

    const karta = yarat('div', { class: 'musiqa-karta' }, rasmJoy, matnJoy, albom, qator)
    const tugmalar = kichik ? [ijro] : olcham === 'orta' ? [keyingi, ijro, oldingi] : [oldingi, ijro, keyingi]
    const ildiz = yarat('div', { class: 'musiqa', 'data-olcham': olcham },
      ...(kichik ? [karta, ijro] : [yarat('div', { class: 'musiqa-tugmalar' }, ...tugmalar), karta]))
    ildiz.style.setProperty('--musiqa-prujina', JONLI.easing)
    ildiz.style.setProperty('--musiqa-muddat', `${JONLI.duration}ms`)
    joy.append(ildiz)

    /** Vidjet rangi muqovadan: qobiq shu ikki rangga boyaladi, qo‘shiq yo‘q bo‘lsa oddiy rangida qoladi. */
    const qobiq = joy.closest('.vidjet-qobiq')
    let rangNavbati = 0
    async function boya(m) {
      if (!muhit.sozlama.muqova || !qobiq) return
      const n = ++rangNavbati, ranglar = m ? await muqovaRanglari(m).catch(() => null) : null
      if (n !== rangNavbati) return
      qobiq.toggleAttribute('data-muqovali', Boolean(ranglar))
      ranglar?.forEach((r, i) => qobiq.style.setProperty(['--m-ust', '--m-past'][i], r))
    }

    /** Ko‘rsatiladigan holat: yordamchi yo‘q bo‘lsa eskirgan qo‘shiq ko‘rsatilmaydi. */
    function korinish() {
      if (yordamchi === 'yoq' || !haqiqiy) return null
      return tasdiqIjro ? { ...haqiqiy, ...tasdiqIjro } : haqiqiy
    }

    function hisob(m) {
      const s = m.joy + (m.ijroda ? ((Date.now() - m.vaqt) / 1000) * (m.tezlik || 1) : 0)
      return Math.max(0, m.davomi > 0 ? Math.min(s, m.davomi) : s)
    }

    function hozirgiJoy(m) {
      if (sudrash) return sudrash.joy
      if (tasdiqOtish) return hisob({ ...m, ...tasdiqOtish })
      return hisob(m)
    }

    function chizVaqt() {
      if (kichik) return
      const m = korinish()
      const davomi = m?.davomi > 0 ? m.davomi : 0
      const s = m ? hozirgiJoy(m) : 0
      const foiz = davomi ? (s / davomi) * 100 : 0
      otgan.style.clipPath = `inset(-4px ${100 - foiz}% -4px 0)`
      qolgan.style.clipPath = davomi ? `inset(0 0 0 ${foiz}%)` : 'none'
      kursor.style.transform = `translateX(${foiz}%)`
      kursor.hidden = !davomi
      const matn = m ? daqiqa(s) : ''
      if (joriyVaqt.textContent !== matn) joriyVaqt.textContent = matn
      const jami = m ? (davomi ? daqiqa(davomi) : '–:––') : ''
      if (jamiVaqt.textContent !== jami) jamiVaqt.textContent = jami
      qator.toggleAttribute('data-uzun', davomi >= 3600)
      // Ekran o‘quvchi har kadrda emas, soniya almashganda xabar olsin.
      const qiymat = davomi ? `${matn} / ${jami}` : t('Vaqt noma’lum')
      if (slayder.getAttribute('aria-valuetext') !== qiymat) {
        slayder.setAttribute('aria-valuetext', qiymat)
        slayder.setAttribute('aria-valuenow', String(Math.floor(s)))
        slayder.setAttribute('aria-valuemax', String(Math.floor(davomi)))
      }
    }

    /** Taymer faqat ijroda va varaq ko‘rinib turganda: kursor sekundiga bir pikselcha yuradi, rAF ortiqcha. */
    function yurishniSozla() {
      const kerak = !kichik && !document.hidden && Boolean(korinish()?.ijroda)
      if (kerak && !yurish) yurish = setInterval(chizVaqt, 250)
      else if (!kerak && yurish) { clearInterval(yurish); yurish = 0 }
    }

    function chiq(el, ishora) {
      el.setAttribute('aria-hidden', 'true')
      el.dataset.chiqmoqda = ''
      const a = el.animate(
        [{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: harakatsiz() ? 'none' : `translateX(${-16 * ishora}px)`, filter: 'blur(3px)' }],
        { duration: 160, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' },
      )
      a.onfinish = a.oncancel = () => el.remove()
    }

    function kir(el, ishora) {
      el.animate(
        [{ opacity: 0, transform: harakatsiz() ? 'none' : `translateX(${22 * ishora}px)`, filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        harakatsiz() ? { duration: 200, easing: 'ease' } : SILLIQ,
      )
    }

    /** Eski matn chiqib ketadi, yangisi qarama-qarshi tomondan kiradi. ishora 0 — faqat xiralashib almashadi. */
    function qoy(ota, yangi, ishora, jonli) {
      for (const e of ota.querySelectorAll(':scope > [data-chiqmoqda]')) e.remove()
      const eski = ota.firstElementChild
      ota.append(yangi)
      if (!eski) return
      if (!jonli) { eski.remove(); return }
      chiq(eski, ishora)
      kir(yangi, ishora)
    }

    /** Rasmda eskisi joyida qoladi, yangisi ustidan kiradi: ikkalasi surilsa chetda bo‘sh yo‘lak ochiladi. */
    function qoyRasm(yangi, ishora, jonli) {
      // Tez ketma-ket almashganda faqat eng ustki nusxa asos bo‘lib qoladi.
      while (rasmJoy.children.length > 1) rasmJoy.firstElementChild.remove()
      const eski = rasmJoy.firstElementChild
      rasmJoy.append(yangi)
      if (!eski) return
      if (!jonli) { eski.remove(); return }
      const a = yangi.animate(
        [{ opacity: 0, transform: harakatsiz() ? 'none' : `translateX(${22 * ishora}px)` }, { opacity: 1, transform: 'none' }],
        harakatsiz() ? { duration: 200, easing: 'ease' } : SILLIQ,
      )
      a.onfinish = () => eski.remove()
    }

    function chizQoshiq(m) {
      const holat = m ? 'bor' : yordamchi === 'yoq' ? 'ulanmagan' : 'bosh'
      const [nom, izoh] = m ? [m.nom || t('Nomsiz'), m.ijrochi || '']
        : holat === 'ulanmagan' ? [t('Tezlik dasturi ulanmagan'), t('Musiqani ko‘rish uchun Windows dasturini o‘rnating')]
          : [t('Hech narsa ijro etilmayapti'), t('Spotify, YouTube yoki boshqa pleyerda musiqa qo‘ying')]
      const yangiKalit = JSON.stringify([holat, nom, izoh])
      const yangiRasm = JSON.stringify([yangiKalit, m?.rasm ?? null])
      const birinchi = kalit === null
      const almashdi = yangiKalit !== kalit
      // O‘zi keyingisiga o‘tsa ham (tugma bosilmagan) “keyingi” yo‘nalishi.
      const ishora = almashdi ? (Date.now() - yonalish.vaqt < 4000 ? yonalish.ishora : 1) : 0
      ildiz.dataset.holat = holat
      if (almashdi) {
        kalit = yangiKalit
        yonalish = { ishora: 1, vaqt: 0 }
        qoy(matnJoy, yarat('div', { class: 'musiqa-matn' },
          yarat('p', { class: 'musiqa-nom', title: m ? nom : null }, nom),
          yarat('p', { class: 'musiqa-ijrochi', title: m ? izoh : null }, izoh)), ishora, !birinchi)
      }
      if (yangiRasm !== rasmKaliti) {
        rasmKaliti = yangiRasm
        boya(m)
        const n = ++navbat
        const yangi = muqova(m)
        const qoyish = () => { if (n === navbat) qoyRasm(yangi, ishora, !birinchi) }
        // Rasm dekodlanmasdan almashtirilsa bo‘sh kadr miltillaydi.
        if (yangi.decode && !birinchi) yangi.decode().then(qoyish, qoyish)
        else qoyish()
      }
      if (albom) {
        albom.hidden = !m?.albom
        ildiz.toggleAttribute('data-albomsiz', !m?.albom)
        albom.lastElementChild.textContent = m?.albom ?? ''
      }
      if (!kichik && tolqinKaliti !== yangiKalit) {
        tolqinKaliti = yangiKalit
        const h = m ? balandliklar(`${m.nom}|${m.ijrochi}`, USTUN) : []
        ;[...otgan.children].forEach((e, i) => { e.style.height = `${Math.round((h[i] ?? 0) * 100)}%` })
      }
    }

    function chiz() {
      if (!tayyor) return
      const m = korinish()
      chizQoshiq(m)
      ijro.disabled = !m
      ijro.toggleAttribute('data-ijroda', Boolean(m?.ijroda))
      ijro.setAttribute('aria-label', m?.ijroda ? t('Pauza') : t('Ijro etish'))
      if (!kichik) {
        keyingi.disabled = !m?.mumkin?.keyingi
        oldingi.disabled = !m?.mumkin?.oldingi
        const otadi = Boolean(m?.mumkin?.otish && m.davomi > 0)
        slayder.setAttribute('aria-disabled', String(!otadi))
        slayder.tabIndex = otadi ? 0 : -1
        if (!otadi) sudrash = null
      }
      chizVaqt()
      yurishniSozla()
    }

    function otish(soniya) {
      tasdiqOtish = { joy: soniya, vaqt: Date.now() }
      clearTimeout(otishTaymer)
      otishTaymer = setTimeout(() => { tasdiqOtish = null; chiz() }, TASDIQ_MUDDATI)
      muhit.buyruq('otish', soniya)
      chizVaqt()
    }

    const otaOladi = () => slayder.getAttribute('aria-disabled') === 'false'
    const nuqtaJoyi = (e) => {
      const r = slayder.getBoundingClientRect()
      return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * korinish().davomi
    }
    if (!kichik) {
      slayder.addEventListener('pointerdown', (e) => {
        // Varaqda vidjetni sudrash bo‘lsa, slayder bosilishi uni ko‘chirib yubormasin.
        e.stopPropagation()
        if (e.button !== 0 || sudrash || !otaOladi()) return
        e.preventDefault()
        slayder.focus({ preventScroll: true, focusVisible: false })
        slayder.setPointerCapture(e.pointerId)
        sudrash = { id: e.pointerId, joy: nuqtaJoyi(e) }
        chizVaqt()
      })
      slayder.addEventListener('pointermove', (e) => {
        if (sudrash?.id !== e.pointerId) return
        sudrash.joy = nuqtaJoyi(e)
        chizVaqt()
      })
      slayder.addEventListener('pointerup', (e) => {
        if (sudrash?.id !== e.pointerId) return
        const s = nuqtaJoyi(e)
        sudrash = null
        otish(s)
      })
      // Brauzer ishorani tortib olsa (pointercancel) hech qayoqqa otilmaydi.
      const bekor = () => { if (sudrash) { sudrash = null; chizVaqt() } }
      slayder.addEventListener('pointercancel', bekor)
      slayder.addEventListener('lostpointercapture', bekor)
      slayder.addEventListener('keydown', (e) => {
        if (!otaOladi() || e.altKey || e.ctrlKey || e.metaKey) return
        const m = korinish()
        const s = hozirgiJoy(m)
        const maqsad = { ArrowLeft: s - 5, ArrowDown: s - 5, ArrowRight: s + 5, ArrowUp: s + 5, PageDown: s - 30, PageUp: s + 30, Home: 0, End: m.davomi }[e.key]
        if (maqsad === undefined) return
        e.preventDefault()
        e.stopPropagation()
        otish(Math.min(m.davomi, Math.max(0, maqsad)))
      })
    }

    const korinishOzgardi = () => { chizVaqt(); yurishniSozla() }
    document.addEventListener('visibilitychange', korinishOzgardi)

    const bekorlar = [
      muhit.kuzat('musiqa', (m) => {
        const qoshiqAlmashdi = !m || !haqiqiy || m.nom !== haqiqiy.nom || m.ijrochi !== haqiqiy.ijrochi
        haqiqiy = m
        if (qoshiqAlmashdi) { tasdiqIjro = tasdiqOtish = sudrash = null }
        else {
          // Tasdiq kelguncha eski qiymatlar ham kelishi mumkin: faqat mos kelgani optimistik holatni yopadi.
          if (tasdiqIjro && m.ijroda === tasdiqIjro.ijroda) tasdiqIjro = null
          if (tasdiqOtish && Math.abs(hisob(m) - hisob({ ...m, ...tasdiqOtish })) < 3) tasdiqOtish = null
        }
        chiz()
      }),
      muhit.kuzat('yordamchi', (y) => { yordamchi = y; chiz() }),
    ]
    // Obunalar oxirgi qiymatni darhol beradi: birinchi chizish bir marta, kirish animatsiyasisiz bo‘lsin.
    tayyor = true
    chiz()

    return () => {
      bekorlar.forEach((b) => b?.())
      clearInterval(yurish)
      clearTimeout(ijroTaymer)
      clearTimeout(otishTaymer)
      navbat++
      rangNavbati++
      qobiq?.removeAttribute('data-muqovali')
      document.removeEventListener('visibilitychange', korinishOzgardi)
      ildiz.getAnimations({ subtree: true }).forEach((a) => a.cancel())
      ildiz.remove()
    }
  },
}

export default musiqa
