// Katta soat paneli: tayyor uslublar, shakl va oraliqlar, rang, effekt, joyi. Vidjet oynachasining ichiga chiziladi (vidjet-sozla.js).
import { qismKorsat } from './soat.js'
import { QISM_CHEK, QISMLAR, qismQoy, soatAsl, TAYYOR, tayyorQoy, TENG, TENG_CHEGARA, turlari, TURLAR, UMUMIY_CHEK } from './soat-sozlama.js'
import { RANGLAR } from './sozlama.js'
import { t } from './til.js'
import { $, radio, yarat } from './umumiy.js'

const BOLIMLAR = { tayyor: t('Uslublar'), shakl: t('Shakl'), rang: t('Rang'), effekt: t('Effekt'), joy: t('Joyi') }
const chekla = (x, a, b) => Math.min(b, Math.max(a, x))

/* ---------- Rang hisobi (tus 0–360, to‘yinganlik va yorqinlik 0–1) ---------- */
export function hsvHex(h, s, v) {
  const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0') }
  return `#${f(5)}${f(3)}${f(1)}`
}
export function hexHsv(x) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255), m = Math.max(r, g, b), d = m - Math.min(r, g, b)
  return [d ? ((m === r ? (g - b) / d + 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360 : 0, m ? d / m : 0, m]
}

/**
 * @param {{ oynacha: HTMLElement, bosh: () => HTMLElement, ol: () => any, jonli: (s: any) => void, yoz: (s: any) => void }} api
 *   jonli — faqat ko‘rsatadi, yoz — saqlaydi va tarixga qo‘shadi
 */
export function soatPanelYasa({ oynacha, bosh, ol, jonli, yoz }) {
  const soat = $('main')
  let bolim = 'tayyor', qism = 'hammasi', s = soatAsl(), ochiq = false, kutmoqda = 0, ozim = false
  const tus = {} // rang oq yoki qora bo‘lganda tus yo‘qolib qolmasin

  const qiymat = (k) => s.q[qism === 'hammasi' ? 'soat' : qism][k]
  const qoy = (ish) => { ish(); jonli(s) }
  /** Slayder surilgach bir marta saqlanadi: Ctrl+Z har pikselga emas, butun harakatga tegishli bo‘ladi. */
  function saqla() {
    clearTimeout(kutmoqda)
    kutmoqda = 0
    ozim = true
    yoz(s)
    ozim = false
    aslTugma()
  }
  /** Klaviatura bosib turilganda ham bitta o‘zgarish bo‘lib yoziladi. */
  const keyinSaqla = () => { clearTimeout(kutmoqda); kutmoqda = setTimeout(saqla, 500) }
  const almashtir = (ish) => { ish(); yoz(s) }
  const aslTugma = () => { const b = $('.sp-asl', oynacha); if (b) b.disabled = JSON.stringify(s) === JSON.stringify(soatAsl()) }

  /* ---------- Boshqaruvlar ---------- */
  const guruh = (nom, ...ichi) => yarat('div', { class: 'sp-guruh' }, yarat('span', { class: 'sz-nom' }, nom), ...ichi)
  const tanlov = (nom, v, joriy, tanla, sinf = 'tanlov', ichi) => { const j = yarat('div', { class: sinf, role: 'radiogroup', 'aria-label': nom }); radio(j, v, joriy, tanla, ichi); return j }

  /** Sudraladigan joy: slayder, rang maydoni va joy xaritasi uchun bitta mantiq. sur(x, y) — 0…1 oralig‘ida. */
  function sudraladigan(e, sur, chet = 0) {
    const h = (ev) => { const r = e.getBoundingClientRect(); sur(chekla((ev.clientX - r.x - chet) / (r.width - 2 * chet), 0, 1), chekla((ev.clientY - r.y - chet) / (r.height - 2 * chet), 0, 1)) }
    e.addEventListener('pointerdown', (ev) => { if (ev.button) return; e.setPointerCapture(ev.pointerId); h(ev); e.addEventListener('pointermove', h) })
    const tugat = () => { e.removeEventListener('pointermove', h) }
    e.addEventListener('pointerup', (ev) => { if (ev.button) return; tugat(); saqla() })
    e.addEventListener('pointercancel', () => { tugat(); saqla() })
    return e
  }
  function slayder(nom, k, [a, b, asl], qiym, ber, { birlik = '', iz } = {}) {
    const son = yarat('output'), nuqta = yarat('i')
    const e = yarat('div', { class: 'sl', role: 'slider', tabindex: '0', 'data-k': k, 'aria-label': nom, 'aria-valuemin': a, 'aria-valuemax': b, title: t('Ikki bosish: asl qiymati') }, nuqta)
    const chiz = () => {
      const x = qiym(), n = (x - a) / (b - a), nol = a < 0 ? -a / (b - a) : 0
      e.style.setProperty('--n', String(n))
      e.style.setProperty('--dan', String(Math.min(n, nol)))
      e.style.setProperty('--gacha', String(Math.max(n, nol)))
      if (iz) e.style.setProperty('--iz', iz())
      e.setAttribute('aria-valuenow', String(Math.round(x)))
      son.textContent = `${Math.round(x)}${birlik}`
    }
    const ol2 = (x) => { qoy(() => ber(chekla(Math.round(x), a, b))); chiz() }
    sudraladigan(e, (x) => ol2(a + x * (b - a)), 10)
    e.addEventListener('dblclick', () => { if (asl !== undefined) { ol2(asl); saqla() } })
    e.addEventListener('keydown', (ev) => {
      const q = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[ev.key], qadam = Math.max(1, Math.round((b - a) / 100))
      const x = ev.key === 'Home' ? a : ev.key === 'End' ? b : q ? qiym() + q * qadam : null
      if (x === null) return
      ev.preventDefault()
      ol2(x)
      keyinSaqla()
    })
    chiz()
    return Object.assign(yarat('div', { class: 'sp-guruh' }, yarat('div', { class: 'sp-qator' }, yarat('span', { class: 'sz-nom' }, nom), son), e), { yangila: chiz })
  }
  const umumiy = (nom, k, birlik) => slayder(nom, k, UMUMIY_CHEK[k], () => s[k], (x) => { s[k] = x }, { birlik })
  const qismli = (nom, k, birlik) => slayder(nom, k, qism === 'hammasi' ? QISM_CHEK[k] : [...QISM_CHEK[k].slice(0, 2), soatAsl().q[qism][k]], () => qiymat(k), (x) => qismQoy(s, qism, { [k]: x }), { birlik })

  /** Rang: tayyorlari kun va tunga moslashadi, oxirgisi — istalgan rang. */
  function rang(nom, k) {
    const joriy = () => (qiymat(k)[0] === '#' ? 'oz' : qiymat(k))
    const nomlar = { oddiy: t('Oddiy'), ...Object.fromEntries(Object.entries(RANGLAR).map(([n, r]) => [n, r.nom])), oz: t('O‘z rangi') }
    const hozirgiHex = () => { const x = qiymat(k), tun = document.documentElement.dataset.kt === 'dark'; return x[0] === '#' ? x : x === 'oddiy' ? (tun ? '#ffffff' : '#16161a') : RANGLAR[x].r[tun ? 0 : 1].toLowerCase() }
    const j = tanlov(nom, nomlar, joriy, (x) => almashtir(() => qismQoy(s, qism, { [k]: x === 'oz' ? hozirgiHex() : x })), 'sz-ranglar sp-ranglar', () => [])
    for (const b of j.children) { b.title = nomlar[b.dataset.q]; if (b.dataset.q in RANGLAR) b.style.background = `linear-gradient(145deg,${RANGLAR[b.dataset.q].r[0]},${RANGLAR[b.dataset.q].r[2]})` }
    if (joriy() !== 'oz') return [guruh(nom, j)]

    const hsv = () => { const x = hexHsv(qiymat(k)); if (x[1] > 0.01 && x[2] > 0.01) tus[k] = x[0]; return [tus[k] ?? x[0], x[1], x[2]] }
    const ber = (h, sat, v) => { tus[k] = h; qismQoy(s, qism, { [k]: hsvHex(h, sat, v) }) }
    const maydon = yarat('div', { class: 'sp-maydon', role: 'slider', tabindex: '0', 'data-k': `${k}-maydon`, 'aria-label': t('To‘yinganlik va yorqinlik'), 'aria-valuemin': 0, 'aria-valuemax': 100 }, yarat('i'))
    const hex = yarat('input', { type: 'text', class: 'sp-hex', 'aria-label': t('Rang kodi'), maxlength: '7', spellcheck: 'false', autocomplete: 'off', 'data-k': `${k}-hex` })
    const chiz = () => {
      const [h, sat, v] = hsv()
      for (const [n, x] of [['--x', sat], ['--y', 1 - v], ['--tus', hsvHex(h, 1, 1)], ['--joriy', qiymat(k)]]) maydon.style.setProperty(n, String(x))
      maydon.setAttribute('aria-valuenow', String(Math.round(v * 100)))
      maydon.setAttribute('aria-valuetext', t('To‘yinganlik {0}, yorqinlik {1}', Math.round(sat * 100), Math.round(v * 100)))
      if (document.activeElement !== hex) hex.value = qiymat(k)
    }
    const tusi = slayder(t('Tusi'), `${k}-tus`, [0, 359, undefined], () => hsv()[0], (h) => { const [, sat, v] = hsv(); ber(h, sat, v); chiz() }, { birlik: '°', iz: () => 'linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)' })
    const sur = (x, y) => { qoy(() => ber(hsv()[0], x, 1 - y)); chiz() }
    sudraladigan(maydon, sur)
    maydon.addEventListener('keydown', (e) => {
      const q = { ArrowRight: [0.02, 0], ArrowLeft: [-0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]
      if (!q) return
      e.preventDefault()
      const [, sat, v] = hsv()
      sur(chekla(sat + q[0], 0, 1), chekla(1 - v + q[1], 0, 1))
      keyinSaqla()
    })
    hex.addEventListener('input', () => {
      const x = `#${hex.value.replace(/[^0-9a-f]/gi, '')}`.toLowerCase()
      if (x.length !== 7) return
      qoy(() => qismQoy(s, qism, { [k]: x }))
      chiz(); tusi.yangila()
      keyinSaqla()
    })
    hex.addEventListener('blur', chiz)
    chiz()
    return [guruh(nom, j, maydon), yarat('div', { class: 'sp-tus' }, tusi, hex)]
  }

  /** Ekranning kichik nusxasi: nuqta — soatning markazi, pastdagi chiziq — Dock. */
  function joyXaritasi() {
    const r = soat.getBoundingClientRect(), d = $('#dock').getBoundingClientRect(), foiz = (x, y) => `${(x * 100).toFixed(2)}${y}`
    const nuqta = yarat('i', { style: `width:${foiz(r.width / innerWidth, '%')};height:${foiz(r.height / innerHeight, '%')}` })
    const e = yarat('div', { class: 'sp-xarita', role: 'slider', tabindex: '0', 'data-k': 'xarita', 'aria-label': t('Ekrandagi joyi'), 'aria-valuemin': 0, 'aria-valuemax': 100, style: `aspect-ratio:${innerWidth}/${innerHeight}` },
      yarat('b', { style: `left:${foiz(d.x / innerWidth, '%')};width:${foiz(d.width / innerWidth, '%')};top:${foiz(d.y / innerHeight, '%')};height:${foiz(d.height / innerHeight, '%')}` }), nuqta)
    const chiz = () => {
      const m = soat.getBoundingClientRect()
      nuqta.style.left = foiz((m.x + m.width / 2) / innerWidth, '%')
      nuqta.style.top = foiz((m.y + m.height / 2) / innerHeight, '%')
      e.setAttribute('aria-valuenow', String(Math.round(((m.x + m.width / 2) / innerWidth) * 100)))
      e.setAttribute('aria-valuetext', t('Chapdan {0}%, tepadan {1}%', Math.round(((m.x + m.width / 2) / innerWidth) * 100), Math.round(((m.y + m.height / 2) / innerHeight) * 100)))
    }
    sudraladigan(e, (x, y) => { qoy(() => erkin(x * 100, y * 100)); chiz() })
    e.addEventListener('keydown', (ev) => {
      const q = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]
      if (!q) return
      ev.preventDefault()
      const [x, y] = markaz()
      qoy(() => erkin(x + q[0], y + q[1])); chiz()
      keyinSaqla()
    })
    chiz()
    return e
  }
  /** Soatning hozirgi haqiqiy markazi, foizda. */
  const markaz = () => { const r = soat.getBoundingClientRect(); return [((r.x + r.width / 2) / innerWidth) * 100, ((r.y + r.height / 2) / innerHeight) * 100] }
  /** Ekran o‘rtasiga yaqinlashsa, o‘zi o‘rtaga tushadi. */
  const erkin = (x, y) => Object.assign(s, { joy: 'erkin', x: Math.abs(x - 50) < 1.2 ? 50 : chekla(Math.round(x), 0, 100), y: chekla(Math.round(y), 0, 100) })

  const namuna = (k) => {
    const m = TAYYOR[k].s(), bolak = (q, matn) => { const e = yarat('span', {}, yarat('b', {}, matn)); qismKorsat(e, m, q); return e }
    return [yarat('span', { class: 'sp-namuna', 'aria-hidden': 'true', 'data-tuzilish': m.tuzilish, style: `--raqam:${m.raqam}` }, bolak('soat', '12'), m.tuzilish === 'ustma' ? null : bolak('nuqta', ':'), bolak('daqiqa', '45')), yarat('span', {}, TAYYOR[k].nom)]
  }

  const ICHI = {
    tayyor: () => [yarat('div', { class: 'sp-tayyor' }, ...Object.keys(TAYYOR).map((k) => yarat('button', { type: 'button', 'data-k': `t-${k}`, onclick: () => almashtir(() => { s = tayyorQoy(s, k) }) }, ...namuna(k))))],
    shakl: () => [
      qismli(t('Qalinligi'), 'v'),
      qism === 'hammasi' ? umumiy(t('O‘lchami'), 'olcham', '%') : qismli(t('O‘lchami'), 'k', '%'),
      yarat('h3', {}, t('Oraliqlar')),
      umumiy(t('Raqamlar orasi'), 'raqam'),
      guruh(t('Raqam eni'), tanlov(t('Raqam eni'), { bir: t('Bir xil'), zich: t('Zich') }, () => s.eni, (x) => almashtir(() => { s.eni = x })), yarat('p', { class: 'sp-izoh' }, t('Zichda “1” yonida bo‘sh joy qolmaydi, lekin daqiqa almashganda soat sal siljiydi.'))),
      s.tuzilish === 'ustma' ? umumiy(t('Qatorlar orasi'), 'qator') : umumiy(t('Ikki nuqta va soniya atrofi'), 'bolak'),
      s.sana === 'yoq' ? null : umumiy(t('Sana bilan orasi'), 'sanaOra'),
    ],
    rang: () => [
      guruh(t('To‘ldirish'), tanlov(t('To‘ldirish'), Object.fromEntries((qism === 'hammasi' ? Object.keys(TURLAR) : turlari(qism)).map((k) => [k, TURLAR[k]])), () => qiymat('tur'), (x) => almashtir(() => qismQoy(s, qism, { tur: x })))),
      ...rang(qiymat('tur') === 'oqim' ? t('Tepadagi rang') : qiymat('tur') === 'shisha' ? t('Shisha tusi') : t('Rangi'), 'r'),
      ...(qiymat('tur') === 'oqim' ? rang(t('Pastdagi rang'), 'r2') : []),
      qismli(t('Ravshanligi'), 'sh', '%'),
    ],
    effekt: () => {
      const tur = qiymat('tur')
      return [
        tur === 'shisha' ? qismli(t('Shisha loyqaligi'), 'b') : null,
        tur === 'shisha' || tur === 'kontur' ? qismli(t('Chet chizig‘i'), 'ch') : null,
        umumiy(t('Nur'), 'nur'), umumiy(t('Soya'), 'soya'),
        Object.values(s.q).some((x) => x.tur === 'shisha') ? yarat('p', { class: 'sp-izoh' }, t('Nur va soya shisha qismlarga ta’sir qilmaydi.')) : null,
      ]
    },
    joy: () => [
      guruh(t('Ekrandagi joyi'), joyXaritasi(), tanlov(t('Tayyor joylar'), { orta: t('O‘rtada'), tepa: t('Tepada'), chap: t('Chapda'), ong: t('O‘ngda') }, () => s.joy, (x) => almashtir(() => { s.joy = x })), yarat('p', { class: 'sp-izoh' }, t('Soatning o‘zini ekranda sudrasa ham bo‘ladi.'))),
      guruh(t('Tuzilishi'), tanlov(t('Tuzilishi'), { qator: t('Bir qatorda'), ustma: t('Ustma-ust') }, () => s.tuzilish, (x) => almashtir(() => { s.tuzilish = x }))),
      guruh(t('Soniya'), tanlov(t('Soniya'), { kichik: t('Kichik'), teng: t('Teng'), yoq: t('Yo‘q') }, () => (!s.soniya ? 'yoq' : s.q.soniya.k >= TENG_CHEGARA ? 'teng' : 'kichik'), (x) => almashtir(() => { s.soniya = x !== 'yoq'; if (s.soniya) s.q.soniya.k = x === 'teng' ? TENG : 100 }))),
      guruh(t('Sana'), tanlov(t('Sana'), { tepada: t('Tepada'), pastda: t('Pastda'), yoq: t('Yo‘q') }, () => s.sana, (x) => almashtir(() => { s.sana = x }))),
    ],
  }

  const belgila = () => { for (const e of soat.querySelectorAll('[data-q]')) e.toggleAttribute('data-faol', ochiq && qism === e.dataset.q && ['shakl', 'rang', 'effekt'].includes(bolim)) }
  function chiz() {
    ochiq = true
    if (ozim) return
    s = structuredClone(ol())
    const f = document.activeElement, iz = oynacha.contains(f) ? [f.closest('[role=radiogroup]')?.ariaLabel, f.dataset.q, f.dataset.k] : null, scroll = $('.sz-ichi', oynacha)?.scrollTop ?? 0
    oynacha.replaceChildren(bosh(),
      tanlov(t('Bo‘lim'), BOLIMLAR, () => bolim, (k) => { bolim = k; chiz(); $('.sz-ichi', oynacha).scrollTop = 0 }, 'tanlov sz-bolim'),
      ...(['tayyor', 'joy'].includes(bolim) ? [] : [tanlov(t('Qaysi qismi'), { hammasi: t('Hammasi'), ...QISMLAR }, () => qism, (k) => { qism = k; chiz() }, 'sp-qismlar')]),
      yarat('div', { class: 'sz-ichi sp-ichi' }, ...ICHI[bolim]().filter(Boolean)),
      yarat('footer', {}, yarat('button', { type: 'button', class: 'sp-asl', onclick: () => almashtir(() => { s = soatAsl() }) }, t('Asliga qaytarish'))))
    aslTugma()
    belgila()
    $('.sz-ichi', oynacha).scrollTop = scroll
    if (!iz) return
    const j = iz[0] && [...oynacha.querySelectorAll('[role=radiogroup]')].find((x) => x.ariaLabel === iz[0])
    ;((j && (j.querySelector(`[data-q="${iz[1]}"]`) ?? j.querySelector('[tabindex="0"]'))) || (iz[2] && oynacha.querySelector(`[data-k="${iz[2]}"]`)) || oynacha).focus({ preventScroll: true })
  }

  /* ---------- Soatning o‘zida: bosilsa qismi tanlanadi, sudralsa ko‘chadi ---------- */
  let sudrash = null
  soat.addEventListener('pointerdown', (e) => {
    if (!ochiq || e.button) return
    const [x, y] = markaz()
    sudrash = { x0: e.clientX, y0: e.clientY, x, y, q: e.target.closest('[data-q]')?.dataset.q ?? 'hammasi', surildi: false }
    soat.setPointerCapture(e.pointerId)
  })
  soat.addEventListener('pointermove', (e) => {
    const d = sudrash
    if (!d || (!d.surildi && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6)) return
    d.surildi = true
    soat.dataset.sudralmoqda = ''
    qoy(() => erkin(d.x + ((e.clientX - d.x0) / innerWidth) * 100, d.y + ((e.clientY - d.y0) / innerHeight) * 100))
  })
  const qoyibYubor = (e) => {
    const d = sudrash
    sudrash = null
    delete soat.dataset.sudralmoqda
    if (!d) return
    if (d.surildi) yoz(s)
    else if (e.type === 'pointerup') { qism = d.q; if (['tayyor', 'joy'].includes(bolim)) bolim = 'rang'; chiz() }
  }
  soat.addEventListener('pointerup', qoyibYubor)
  soat.addEventListener('pointercancel', qoyibYubor)

  return { chiz, tugat: () => { if (!ochiq) return; if (kutmoqda) saqla(); ochiq = false; belgila() } }
}
