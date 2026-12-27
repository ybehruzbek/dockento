// Vidjet qo‘shish. Mantiq bitta, ko‘rinishi to‘rt xil: foydalanuvchi Sozlamalarda tanlaydi, farqi asosan galereya.css da.
// Faqat ko‘rinayotgan vidjetlar ishga tushadi: hammasi birdan qurilsa sekin ochiladi. Bosish tanlaydi, sudrash ish stoliga qo‘yadi,
// bosib turish kattalashtiradi, o‘ng tugma kattasini menyu bilan ochadi.
import { ikonka } from './belgilar/toplam.js'
import { harakatsiz, SILLIQ } from './harakat.js'
import { menyuOch, menyuYop } from './menyu.js'
import { RANGLAR, toliq } from './sozlama.js'
import { t } from './til.js'
import { $, chizgi, radio, yarat } from './umumiy.js'
import { rangTugmasi } from './vidjet-sozla.js'
import { VARIANTLAR } from './vidjetlar/variantlar.js'
import { VIDJETLAR } from './vidjetlar/royxat.js'

const OLCHAM = { mini: t('Mini'), kichik: t('Kichik'), orta: t('O‘rta'), katta: t('Katta') }
export const GALEREYALAR = { tokcha: t('Tokcha'), sahna: t('Sahna'), devor: t('Devor'), yon: t('Yon panel') }
let uslub = Object.hasOwn(GALEREYALAR, globalThis.localStorage?.getItem('yv-galereya') ?? '') ? localStorage.getItem('yv-galereya') : 'tokcha'
export const galereyaUslubi = () => uslub
export const galereyaUslubQoy = (u) => { uslub = u }
const BOSIB_TURISH = 230
/** Bosib turgandagi kattalik; sahnadagisi ekranga yozuv bilan birga sig‘adi. */
const KATTALIK = { kichik: 2.1, orta: 1.7, katta: 1.4 }, SAHNADA = { kichik: 2.1, orta: 1.55, katta: 1.22 }

/**
 * @param {{ boshla: (v: any, joy: HTMLElement) => () => void, qobiqla: (el: HTMLElement, v: any) => void, hajm: (o: string) => number[],
 *   qosh: (v: { tur: string, olcham: string, sozlama: any }, nuqta?: number[]) => string | null, sozla: (id: string) => void,
 *   joyKorsat: (olcham: string, nuqta: number[] | null) => boolean }} api qosh — yangi id, joy bo‘lmasa null
 */
export function galereyaYasa(api) {
  const oyna = $('#galereya'), turlar = Object.keys(VIDJETLAR)
  let bolim = turlar[0], tanlangan = 0, variantlar = [], ishlayotgan = [], sahna = null, katta = null, taymer = 0, bosilgan = null, sudrash = null, yutilsin = false

  const toxtat = () => { for (const x of ishlayotgan) x(); ishlayotgan = []; sahna?.(); sahna = null }
  const plitkalar = () => [...oyna.querySelectorAll('.namuna')]
  const qobiqYasa = (v) => { const el = yarat('div', { class: 'vidjet-qobiq', inert: true }, yarat('div', { class: 'vidjet-ichi' })); api.qobiqla(el, v); return el }
  const xabarQoy = (x) => { const e = $('.galereya-xabar', oyna); if (e) e.textContent = x }
  const nomi = (v) => VIDJETLAR[v.tur].nom

  /* ---------- Tanlash ---------- */
  function belgila(i, fokus) {
    tanlangan = i
    plitkalar().forEach((b, n) => { b.setAttribute('aria-checked', String(n === i)); b.tabIndex = n === i ? 0 : -1 })
    const v = variantlar[i]
    $('.gl-tanlov', oyna).replaceChildren(yarat('b', {}, uslub === 'devor' ? `${nomi(v)} · ${v.nom}` : v.nom), yarat('span', {}, OLCHAM[v.olcham]))
    xabarQoy('')
    if (uslub === 'sahna') chizSahna()
    if (fokus) { plitkalar()[i].focus({ preventScroll: true }); plitkalar()[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }) }
  }
  function rangla(i, k) {
    const v = variantlar[i]
    v.sozlama = { ...v.sozlama, rang: k }
    api.qobiqla(plitkalar()[i].firstChild, v)
  }

  /* ---------- Bo‘lim ---------- */
  function chizPanel(jonli) {
    toxtat()
    const hammasi = uslub === 'devor', joy = yarat('div', { class: 'namunalar', role: 'radiogroup', 'aria-label': t('Variantlar') })
    variantlar = (hammasi ? turlar : [bolim]).flatMap((tur) => VARIANTLAR[tur].map(([olcham, nom, sozlama]) => ({ tur, olcham, nom, sozlama })))
    const qobiqlar = variantlar.map(qobiqYasa)
    const plitka = (v, i) => yarat('button', { type: 'button', role: 'radio', class: 'namuna', 'data-olcham': v.olcham, 'data-i': i, 'aria-label': `${nomi(v)}: ${v.nom}, ${OLCHAM[v.olcham]}` }, qobiqlar[i], yarat('span', {}, v.nom, yarat('small', {}, OLCHAM[v.olcham])))
    if (hammasi) for (const tur of turlar) joy.append(yarat('section', { 'data-tur': tur, role: 'presentation' }, yarat('h3', {}, VIDJETLAR[tur].nom), yarat('div', { class: 'gl-qator' }, ...variantlar.map((v, i) => (v.tur === tur ? plitka(v, i) : null)))))
    else joy.append(...variantlar.map(plitka))
    const ichi = $('.gl-ichi', oyna)
    ichi.replaceChildren(joy)
    ichi.scrollTop = ichi.scrollLeft = 0
    belgila(0)
    if (jonli && !harakatsiz()) joy.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: 'cubic-bezier(.23,1,.32,1)' })
    // Ko‘ringani ishga tushadi, kadriga bittadan: oyna darhol ochiladi.
    const navbat = [], boshlangan = new Set()
    let kadr = 0
    const yur = () => { kadr = 0; const i = navbat.shift(); if (i === undefined) return; ishlayotgan.push(api.boshla(variantlar[i], qobiqlar[i].firstChild)); if (navbat.length) kadr = requestAnimationFrame(yur) }
    const korindi = new IntersectionObserver((r) => {
      for (const x of r) { const i = +x.target.dataset.i; if (x.isIntersecting && !boshlangan.has(i)) { boshlangan.add(i); korindi.unobserve(x.target); navbat.push(i) } }
      if (navbat.length && !kadr) kadr = requestAnimationFrame(yur)
    }, { root: ichi, rootMargin: '160px' })
    for (const b of plitkalar()) korindi.observe(b)
    ishlayotgan.push(() => { korindi.disconnect(); cancelAnimationFrame(kadr) })
  }
  function bolimBelgila() { for (const b of oyna.querySelectorAll('[role=tab]')) { const ha = b.dataset.b === bolim; b.setAttribute('aria-selected', String(ha)); b.tabIndex = ha ? 0 : -1 } }
  function otish(tur) {
    if (uslub === 'devor') {
      bolim = tur
      bolimBelgila()
      $(`section[data-tur="${tur}"]`, oyna).scrollIntoView({ block: 'start', behavior: harakatsiz() ? 'auto' : 'smooth' })
      belgila(variantlar.findIndex((v) => v.tur === tur))
      return
    }
    if (tur === bolim) return
    bolim = tur
    bolimBelgila()
    chizPanel(true)
  }

  /* ---------- Sahna: tanlangani katta, yonida nomi va rangi ---------- */
  function chizSahna() {
    sahna?.()
    const v = variantlar[tanlangan], joy = $('.gl-sahna', oyna), qobiq = qobiqYasa(v), eski = joy.firstChild
    qobiq.style.zoom = SAHNADA[v.olcham]
    joy.replaceChildren(qobiq)
    sahna = api.boshla(v, qobiq.firstChild)
    if (eski && !harakatsiz()) qobiq.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.23,1,.32,1)' })
    const ranglar = yarat('div', { class: 'sz-ranglar', role: 'radiogroup', 'aria-label': t('Rangi') })
    radio(ranglar, Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.nom])), () => toliq(v.tur, v.sozlama).rang, (k, _e, y) => { rangla(tanlangan, k); api.qobiqla(qobiq, v); y() }, () => [])
    for (const b of ranglar.children) rangTugmasi(b, RANGLAR[b.dataset.q])
    $('.gl-malumot', oyna).replaceChildren(yarat('span', {}, nomi(v)), yarat('h3', {}, v.nom), yarat('p', {}, OLCHAM[v.olcham]), ranglar)
  }

  /* ---------- Qo‘shish ---------- */
  function qosh(i, sozlab = false, nuqta) {
    const v = variantlar[i], id = api.qosh({ tur: v.tur, olcham: v.olcham, sozlama: { ...v.sozlama } }, nuqta)
    if (!id) { if (tanlangan !== i) belgila(i); xabarQoy(t('{0} ({1}) uchun joy qolmagan. Kichikrog‘ini tanlang yoki bitta vidjetni olib tashlang.', nomi(v), OLCHAM[v.olcham].toLowerCase())); return }
    // Sudrab qo‘yilgach oyna ochiq qoladi: ketma-ket bir nechtasini qo‘yish mumkin.
    if (nuqta && !sozlab) return
    oyna.close()
    if (sozlab) api.sozla(id)
  }

  /* ---------- Ish stoliga sudrash ---------- */
  function sudrashBoshla(e) {
    const { i, plitka } = bosilgan, v = variantlar[i], r = plitka.firstChild.getBoundingClientRect(), [w, h] = api.hajm(v.olcham), arvoh = qobiqYasa(v)
    arvoh.classList.add('gl-arvoh')
    clearTimeout(taymer)
    belgila(i)
    oyna.append(arvoh)
    sudrash = { i, arvoh, w, h, dx: ((bosilgan.x - r.x) / r.width) * w, dy: ((bosilgan.y - r.y) / r.height) * h, toxtat: api.boshla(v, arvoh.firstChild), nuqta: null }
    oyna.dataset.sudrash = ''
    yutilsin = true
    if (!harakatsiz()) arvoh.animate([{ scale: r.width / w }, { scale: 1.03 }], { ...SILLIQ, fill: 'forwards' })
    sur(e)
  }
  function sur(e) {
    const s = sudrash
    s.nuqta = [e.clientX - s.dx, e.clientY - s.dy]
    s.arvoh.style.translate = `${s.nuqta[0]}px ${s.nuqta[1]}px`
    s.bor = api.joyKorsat(variantlar[s.i].olcham, s.nuqta)
  }
  function sudrashTugat(bekor) {
    const s = sudrash
    if (!s) return
    sudrash = null
    s.toxtat()
    s.arvoh.remove()
    api.joyKorsat('', null)
    delete oyna.dataset.sudrash
    if (!bekor) qosh(s.i, false, s.nuqta)
  }

  /* ---------- Kattalashtirish ---------- */
  function kattaOch(i, jonli = true) {
    kattaYop(true)
    const v = variantlar[i], manba = plitkalar()[i].firstChild.getBoundingClientRect(), qobiq = qobiqYasa(v)
    qobiq.style.zoom = KATTALIK[v.olcham]
    const parda = yarat('div', { class: 'gl-katta' }, yarat('div', { class: 'gl-katta-ichi' }, qobiq), yarat('p', {}, yarat('b', {}, `${nomi(v)} · ${v.nom}`), yarat('span', {}, OLCHAM[v.olcham])))
    oyna.append(parda)
    katta = { i, parda, qobiq, toxtat: api.boshla(v, qobiq.firstChild) }
    if (jonli) kattaYoyil(manba)
    return qobiq
  }
  /** Bosilgan namunadan o‘sib chiqadi. */
  function kattaYoyil(manba) {
    if (harakatsiz()) return
    const { parda } = katta, ichi = parda.firstChild, r = ichi.getBoundingClientRect()
    parda.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' })
    ichi.animate([{ transform: `translate(${manba.x + manba.width / 2 - r.x - r.width / 2}px,${manba.y + manba.height / 2 - r.y - r.height / 2}px) scale(${manba.width / r.width})` }, { transform: 'none' }], SILLIQ)
  }
  function kattaYop(birdan = false) {
    clearTimeout(taymer)
    if (!katta) return
    const { parda, toxtat: t0 } = katta
    katta = null
    const tugat = () => { t0(); parda.remove() }
    if (birdan || harakatsiz()) { tugat(); return }
    parda.style.pointerEvents = 'none'
    const a = parda.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-out', fill: 'forwards' })
    a.onfinish = a.oncancel = tugat
  }
  function menyu(i) {
    belgila(i)
    const plitka = plitkalar()[i], v = variantlar[i], qobiq = kattaOch(i, false), manba = plitka.firstChild.getBoundingClientRect()
    // Menyu joyi kattasining oxirgi o‘rniga qarab topiladi, harakat shundan keyin boshlanadi.
    const r = qobiq.getBoundingClientRect()
    menyuOch([
      { yorliq: t('Rangi'), sinf: 'mn-rang', joriy: toliq(v.tur, v.sozlama).rang, ochiq: true, korsat: (k) => api.qobiqla(qobiq, k ? { ...v, sozlama: { ...v.sozlama, rang: k } } : v), tanla: (k) => { rangla(i, k); api.qobiqla(qobiq, v); if (uslub === 'sahna') chizSahna() }, variantlar: Object.entries(RANGLAR).map(([k, x]) => ({ k, nom: x.nom, rang: x.r[0] })) },
      { ik: 'vidjet-qoshish', nom: t('Ish stoliga qo‘shish'), tugma: 'Enter', fokussiz: true, ish: () => qosh(i) },
      { ik: 'sozlash', nom: t('Qo‘shib, sozlash…'), fokussiz: true, ish: () => qosh(i, true) },
    ], r.right + 12, r.y, { langar: qobiq, ortga: plitka, yop: () => kattaYop() })
    kattaYoyil(manba)
  }

  /* ---------- Sichqoncha va klaviatura ---------- */
  oyna.addEventListener('pointerdown', (e) => {
    yutilsin = false
    const b = e.target.closest('.namuna')
    if (!b || e.button) return
    bosilgan = { p: e.pointerId, x: e.clientX, y: e.clientY, i: +b.dataset.i, plitka: b }
    clearTimeout(taymer)
    taymer = setTimeout(() => { yutilsin = true; belgila(+b.dataset.i); kattaOch(+b.dataset.i) }, BOSIB_TURISH)
  })
  addEventListener('pointermove', (e) => {
    if (bosilgan?.p !== e.pointerId || katta) return
    if (sudrash) { sur(e); return }
    if (Math.hypot(e.clientX - bosilgan.x, e.clientY - bosilgan.y) < 8) return
    clearTimeout(taymer)
    // Barmoq bilan surish ro‘yxatni aylantiradi, sudrash esa sichqoncha va qalamda.
    if (e.pointerType !== 'touch') sudrashBoshla(e)
  })
  const qoyvor = (e) => { if (!bosilgan) return; bosilgan = null; sudrashTugat(e.type !== 'pointerup'); kattaYop() }
  for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, qoyvor)
  oyna.addEventListener('click', (e) => {
    // Bosib turib yoki sudrab qo‘yvorilganda bosish oynaning o‘ziga tegadi: bu “tashqariga bosish” emas.
    if (yutilsin) { yutilsin = false; return }
    const b = e.target.closest('.namuna')
    if (b) { if (+b.dataset.i !== tanlangan) belgila(+b.dataset.i); return }
    if (e.target === oyna || e.target.matches('.gl-tana,.gl-ichi,.namunalar,.gl-qator,.gl-sahna') && (uslub === 'devor' || uslub === 'sahna')) oyna.close()
  })
  oyna.addEventListener('dblclick', (e) => { const b = e.target.closest('.namuna'); if (b) qosh(+b.dataset.i) })
  oyna.addEventListener('contextmenu', (e) => {
    e.preventDefault()
    const b = e.target.closest('.namuna')
    // Sensorli ekranda bosib turish shu hodisani ham beradi: menyu ochiladi, barmoq ko‘tarilganda yopilmaydi.
    if (b && !sudrash) { bosilgan = null; menyu(+b.dataset.i) }
  })
  oyna.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sudrash) { e.preventDefault(); bosilgan = null; sudrashTugat(true); return }
    const tab = e.target.closest('[role=tab]'), b = e.target.closest('.namuna'), qadam = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (tab && qadam) { e.preventDefault(); const y = turlar[(turlar.indexOf(bolim) + qadam + turlar.length) % turlar.length]; otish(y); $(`[data-b="${y}"]`, oyna).focus({ preventScroll: true }) }
    if (!b) return
    if (qadam) { e.preventDefault(); kattaYop(true); belgila((tanlangan + qadam + variantlar.length) % variantlar.length, true) }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) qosh(+b.dataset.i) }
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) kattaOch(+b.dataset.i) }
  })
  oyna.addEventListener('keyup', (e) => { if (e.key === ' ' && katta) { e.preventDefault(); kattaYop() } })
  // Tokchada va sahnada ro‘yxat yotiq: g‘ildirak uni yonga suradi.
  oyna.addEventListener('wheel', (e) => { const i = e.target.closest('.gl-ichi'); if (i && !e.deltaX && (uslub === 'tokcha' || uslub === 'sahna')) i.scrollLeft += e.deltaY }, { passive: true })
  oyna.addEventListener('close', () => {
    menyuYop(false)
    bosilgan = null
    sudrashTugat(true)
    kattaYop(true)
    toxtat()
    // Yopilish animatsiyasi tugaguncha ichi turadi, aks holda oyna birdan yig‘ilib qoladi.
    setTimeout(() => { if (!oyna.open) oyna.replaceChildren() }, 200)
  })

  function qur() {
    oyna.dataset.uslub = uslub
    const strelka = (s, yol, nom) => yarat('button', { type: 'button', class: `gl-strelka gl-strelka-${s < 0 ? 'chap' : 'ong'}`, 'aria-label': nom, onclick: () => { belgila((tanlangan + s + variantlar.length) % variantlar.length); plitkalar()[tanlangan].scrollIntoView({ block: 'nearest', inline: 'nearest' }) } }, chizgi(yol))
    const past = yarat('footer', { class: 'gl-past' }, yarat('div', {}, yarat('p', { class: 'gl-tanlov' }), yarat('p', { class: 'gl-yordam' }, t('Ish stoliga sudrang yoki bosib turib kattalashtiring')), yarat('p', { class: 'galereya-xabar', role: 'status' })),
      yarat('button', { type: 'button', class: 'gl-qosh', onclick: () => qosh(tanlangan) }, t('Qo‘shish')))
    oyna.replaceChildren(yarat('div', { class: 'gl-tana' },
      yarat('header', { class: 'gl-bosh' }, yarat('h2', { id: 'galereya-nomi' }, t('Vidjet qo‘shish')),
        yarat('nav', { class: 'gl-turlar', role: 'tablist', 'aria-label': t('Vidjetlar') }, ...turlar.map((k) => yarat('button', { type: 'button', role: 'tab', 'data-b': k, title: VIDJETLAR[k].nom, 'aria-controls': 'gl-panel', onclick: () => otish(k) }, ikonka(k, { o: 19 }), yarat('span', {}, VIDJETLAR[k].nom)))),
        yarat('button', { type: 'button', class: 'sz-yop', 'aria-label': t('Yopish'), onclick: () => oyna.close() }, chizgi('M7 7l10 10M17 7L7 17'))),
      uslub === 'sahna' ? yarat('div', { class: 'gl-ora' }, strelka(-1, 'M14.500 6 8.500 12l6 6', t('Oldingisi')), yarat('div', { class: 'gl-sahna' }), yarat('div', {}, yarat('div', { class: 'gl-malumot' }), past), strelka(1, 'M9.500 6l6 6-6 6', t('Keyingisi'))) : null,
      yarat('div', { class: 'gl-ichi', id: 'gl-panel', role: 'tabpanel', 'aria-labelledby': 'galereya-nomi' }),
      uslub === 'sahna' ? null : past))
    bolimBelgila()
    chizPanel(false)
  }

  return function och(tur) {
    if (oyna.open) return
    if (Object.hasOwn(VIDJETLAR, tur ?? '')) bolim = tur
    oyna.dataset.uslub = uslub
    oyna.showModal()
    qur()
    plitkalar()[0].focus({ preventScroll: true })
  }
}
