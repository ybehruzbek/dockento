// O‘ng tugma menyusi: bitta tuzilish, uchta uslub (sof, shisha, lift). Uslub faqat CSS, ikonka to‘plami va joylashuvni almashtiradi,
// shuning uchun yangi amal qo‘shilsa uchalasida ham o‘zi chiqadi.
import { harakatsiz, JONLI, SILLIQ } from './harakat.js'
import { $, yarat } from './umumiy.js'
import { t } from './til.js'
import { IKONKA as LIFT } from './belgilar/lift.js'
import { IKONKA as SHISHA } from './belgilar/shisha.js'
import { IKONKA as SOF } from './belgilar/sof.js'
import { QOSHIMCHA } from './belgilar/qoshimcha.js'

export const USLUBLAR = { sof: t('Sof'), shisha: t('Shisha'), lift: t('Ko‘tarilgan') }
const TOPLAM = { sof: { ...SOF, ...QOSHIMCHA.sof }, shisha: { ...SHISHA, ...QOSHIMCHA.shisha }, lift: { ...LIFT, ...QOSHIMCHA.lift } }
// Nishon ranglari (oklch): [tus, to‘yinganlik, yorug‘lik]. Yorug‘ligi yaqin, asosan tusi bilan farq qiladi.
const TUS = {
  sozlash: [52, 0.155, 0.64], shahar: [222, 0.115, 0.6], nusxalash: [292], 'olib-tashlash': [25, 0.19, 0.585], bugun: [38, 0.165, 0.63], 'vidjet-qoshish': [150, 0.135, 0.6], tartib: [255], bekor: [275, 0.022, 0.55],
  ochish: [255], manzil: [195, 0.1, 0.6], tahrir: [52, 0.155, 0.64], gaplashish: [150, 0.135, 0.6], uxlatish: [280], uygotish: [64, 0.145, 0.645], yashirish: [275, 0.022, 0.55],
  chapga: [255], ongga: [255], guruh: [292],
}
const mn = $('#menyu')
let uslub = Object.hasOwn(USLUBLAR, localStorage.getItem('yv-menyu') ?? '') ? localStorage.getItem('yv-menyu') : 'shisha'
let yopilganda = null, qaytish = null, kotarilgan = null
export const uslubOl = () => uslub
export const uslubQoy = (u) => { menyuYop(false); uslub = u }
export const menyuOchiqmi = () => !mn.hidden

function ikonka(nom, o = 18) {
  const s = document.createElement('template')
  // Matn faqat o‘zimizning ikonka fayllaridan keladi.
  s.innerHTML = `<svg class="mn-ik" viewBox="0 0 24 24" width="${o}" height="${o}" aria-hidden="true">${TOPLAM[uslub][nom] ?? ''}</svg>`
  if (uslub !== 'lift' || !TUS[nom]) return s.content.firstChild
  const [h, c = 0.145, l = 0.6] = TUS[nom]
  return yarat('i', { class: 'mn-nishon', style: `--h:${h};--c:${c};--l:${l}` }, s.content.firstChild)
}

/* ---------- Shisha qirrasidagi sinish ---------- */
const NS = 'http://www.w3.org/2000/svg', filtrlar = new Set(), ombor = document.createElementNS(NS, 'svg')
ombor.setAttribute('style', 'position:absolute;width:0;height:0')
ombor.setAttribute('aria-hidden', 'true')
document.body.append(ombor)
/** Siljish xaritasi: chetdan ichkariga 14px da fon markaz tomondan olinadi. O‘lchami bir xil menyuda qayta hisoblanmaydi. */
function sindir(w, h, r) {
  const id = `mn-f-${w}-${h}-${r}`
  if (filtrlar.has(id)) return id
  const c = yarat('canvas'), g = c.getContext('2d')
  c.width = w; c.height = h
  const d = g.createImageData(w, h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r
    let nx = 0, ny = 0, m
    if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy); m = r - l; nx = qx / l; ny = qy / l } else if (qx > qy) { m = r - qx; nx = 1 } else { m = r - qy; ny = 1 }
    const u = Math.max(0, 1 - Math.max(0, m) / 14), k = 1 - Math.sqrt(1 - u * u), i = (y * w + x) * 4
    d.data.set([127.5 - Math.sign(px) * nx * k * 127, 127.5 - Math.sign(py) * ny * k * 127, 0, 255], i)
  }
  g.putImageData(d, 0, 0)
  const s = document.createElementNS(NS, 'svg')
  s.innerHTML = `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="70" xChannelSelector="R" yChannelSelector="G"/></filter>`
  ombor.append(s.firstChild)
  filtrlar.add(id)
  return id
}

/* ---------- Yopish ---------- */
export function menyuYop(fokus = true) {
  if (mn.hidden) return
  mn.hidden = true
  kotarilgan?.removeAttribute('data-kotarilgan')
  document.body.toggleAttribute('data-parda', false)
  kotarilgan = null
  const y = yopilganda
  yopilganda = null
  y?.()
  if (fokus) qaytish?.focus({ preventScroll: true })
}

/* ---------- Joyi ---------- */
/** Langarning yonida, uni yopmaydi: o‘ngda, sig‘masa chapda, bo‘lmasa ostida yoki ustida. */
function yonida(r, w, h) {
  const o = 14, c = 10, y = Math.max(c, Math.min(r.y - 2, innerHeight - h - c))
  if (r.right + o + w <= innerWidth - c) return [r.right + o, y]
  if (r.x - o - w >= c) return [r.x - o - w, y]
  const x = Math.max(c, Math.min(r.x, innerWidth - w - c))
  return [x, r.bottom + o + h <= innerHeight - c ? r.bottom + o : Math.max(c, r.y - o - h)]
}

/**
 * qatorlar: '-' ajratgich; { ik, nom, ish, tugma?, xavfli?, fokussiz? } amal;
 * { yorliq, sinf, variantlar: [{ k, nom, ik?, rasm?, rang? }], joriy, korsat?, kechikish?, tanla, ochiq? } tanlovlar qatori:
 * ustiga borilganda korsat(k), qator tark etilganda korsat(null).
 * langar — menyu tegishli bo‘lgan element (vidjet, sayt): sof uslubdan boshqasida menyu uning yonida ochiladi.
 */
export function menyuOch(qatorlar, x, y, { yop, ortga, langar, tepada } = {}) {
  menyuYop(false)
  yopilganda = yop ?? null
  if (ortga) qaytish = ortga
  let taymer = 0
  const linza = yarat('div', { class: 'mn-linza', 'aria-hidden': 'true' })
  const kel = (b) => { linza.style.transform = `translateY(${b.offsetTop}px)`; linza.style.height = `${b.offsetHeight}px`; linza.setAttribute('data-bor', '') }
  const ket = () => { const f = mn.querySelector('.mn-amal:focus-visible'); if (f) kel(f); else linza.removeAttribute('data-bor') }

  const tanlovlar = [], amallar = []
  for (const q of qatorlar) {
    if (!q) continue
    if (q === '-') { if (amallar.length) amallar.push(yarat('hr')); continue }
    if (!q.variantlar) {
      amallar.push(yarat('button', { type: 'button', role: 'menuitem', class: `mn-amal${q.xavfli ? ' xavfli' : ''}`, onpointerenter: (e) => kel(e.currentTarget), onfocus: (e) => e.currentTarget.matches(':focus-visible') && kel(e.currentTarget), onblur: ket, onclick: () => { menyuYop(!q.fokussiz); q.ish() } }, ikonka(q.ik), yarat('span', {}, q.nom), q.tugma ? yarat('kbd', {}, q.tugma) : null))
      continue
    }
    const j = yarat('div', { class: `mn-qator ${q.sinf}`, role: 'group', 'aria-label': q.yorliq })
    j.append(...q.variantlar.map((v) => {
      const kor = () => { clearTimeout(taymer); if (q.korsat) taymer = setTimeout(q.korsat, q.kechikish ?? 0, v.k) }
      return yarat('button', { type: 'button', role: 'menuitemradio', 'aria-label': v.nom, title: v.rang ? v.nom : null, 'data-k': v.k, 'aria-checked': String(v.k === q.joriy), style: v.rang ? `--r:${v.rang}` : null, onpointerenter: kor, onfocus: (e) => e.target.matches(':focus-visible') && kor(), onclick: () => { clearTimeout(taymer); q.tanla(v.k); if (q.ochiq) for (const b of j.children) b.setAttribute('aria-checked', String(b.dataset.k === v.k)); else menyuYop() } },
        v.rang || v.rasm ? yarat('i') : v.ik ? ikonka(v.ik, q.sinf === 'mn-olcham' && uslub === 'shisha' ? 24 : 18) : null, v.rang ? null : yarat('span', {}, v.nom))
    }))
    const tark = () => { clearTimeout(taymer); if (menyuOchiqmi()) q.korsat?.(null) }
    j.addEventListener('pointerleave', tark)
    j.addEventListener('focusout', (e) => { if (!j.contains(e.relatedTarget) && !j.matches(':hover')) tark() })
    tanlovlar.push(j)
  }
  const bolak = (sinf, ...ichi) => yarat('div', { class: `mn-bolak ${sinf}` }, yarat('div', { class: 'mn-qirra' }), yarat('div', { class: 'mn-yadro' }), yarat('div', { class: 'mn-nur' }), yarat('div', { class: 'mn-ichi' }, ...ichi))
  const royxat = bolak('mn-royxat', linza, ...amallar)
  royxat.addEventListener('pointerleave', ket)
  mn.dataset.uslub = uslub
  mn.replaceChildren(...(tanlovlar.length ? [bolak(`mn-tanlovlar${tanlovlar.length === 1 && tanlovlar[0].matches('.mn-rang') ? ' mn-yakka' : ''}`, ...tanlovlar)] : []), royxat)
  mn.hidden = false

  const w = mn.offsetWidth, h = mn.offsetHeight, r = langar?.getBoundingClientRect()
  let chap, tepa
  if (r && tepada) { chap = Math.max(8, Math.min(innerWidth - w - 8, r.x + r.width / 2 - w / 2)); tepa = Math.max(8, r.y - h - 14) } else if (r && uslub !== 'sof') [chap, tepa] = yonida(r, w, h)
  else { chap = x + 2 + w > innerWidth - 8 ? Math.max(8, x - w - 2) : x + 2; tepa = Math.max(8, Math.min(innerHeight - h - 8, y + 2)) }
  mn.style.left = `${chap}px`
  mn.style.top = `${tepa}px`
  const markaz = `${Math.max(0, Math.min(w, x - chap))}px ${Math.max(0, Math.min(h, y - tepa))}px`
  if (uslub === 'lift' && langar) {
    kotarilgan = langar
    langar.setAttribute('data-kotarilgan', '')
    document.body.toggleAttribute('data-parda', langar.matches('.vidjet-qobiq'))
  }

  const bolaklar = [...mn.children]
  if (uslub === 'shisha') for (const b of bolaklar) b.firstChild.style.backdropFilter = `blur(1.5px) url(#${sindir(b.offsetWidth, b.offsetHeight, parseFloat(getComputedStyle(b).borderTopLeftRadius))}) saturate(1.5)`
  // Shishada shaffoflik faqat ichki qatlamlarga beriladi: ota elementda opacity bo‘lsa, backdrop-filter fonni ko‘rmay qoladi.
  if (uslub === 'shisha') bolaklar.forEach((b, i) => {
    for (const e of b.children) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, delay: i * 35, fill: 'backwards', easing: 'ease-out' })
    if (harakatsiz()) return
    b.style.transformOrigin = i ? '50% 0' : markaz
    b.animate([{ transform: i ? 'translateY(-26px) scale(.7,.6)' : 'scale(.6)' }, { transform: 'none' }], { ...(i ? JONLI : SILLIQ), delay: i * 35, fill: 'backwards' })
  })
  else if (!harakatsiz()) { mn.style.transformOrigin = markaz; mn.animate([{ opacity: 0, transform: uslub === 'lift' ? 'scale(.9)' : 'scale(.96)' }, { opacity: 1, transform: 'none' }], uslub === 'lift' ? SILLIQ : { duration: 130, easing: 'cubic-bezier(.22,1,.36,1)' }) }
  mn.focus({ preventScroll: true })
}

// Tepaga-pastga qatorlar, chapga-o‘ngga tanlovlar orasida.
mn.addEventListener('keydown', (e) => {
  const qatorlar = [...mn.querySelectorAll('.mn-qator,.mn-amal')].map((q) => (q.matches('.mn-qator') ? [...q.children] : [q]))
  const f = document.activeElement, i = qatorlar.findIndex((q) => q.includes(f)), n = qatorlar.length
  const bor = (q) => (q.find((b) => b.ariaChecked === 'true') ?? q[0]).focus()
  if (e.key === 'ArrowDown') bor(qatorlar[(i + 1) % n])
  else if (e.key === 'ArrowUp') bor(qatorlar[(i < 1 ? n : i) - 1])
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && i >= 0) { const q = qatorlar[i]; q[(q.indexOf(f) + (e.key === 'ArrowRight' ? 1 : -1) + q.length) % q.length].focus() }
  else if (e.key === 'Home') bor(qatorlar[0])
  else if (e.key === 'End') bor(qatorlar[n - 1])
  else if (e.key === 'Escape' || e.key === 'Tab') menyuYop()
  else return
  e.preventDefault()
  e.stopPropagation()
})
addEventListener('pointerdown', (e) => { if (!mn.contains(e.target)) menyuYop(false) }, true)
addEventListener('blur', () => menyuYop(false))
addEventListener('resize', () => menyuYop(false))
mn.addEventListener('contextmenu', (e) => e.preventDefault())

/** Klaviaturadan (Shift+F10) chaqirilsa kursor joyi yo‘q: element burchagidan ochiladi. */
export function menyuNuqtasi(e, el) {
  if (e.clientX || e.clientY) return [e.clientX, e.clientY]
  const r = el.getBoundingClientRect()
  return [r.x + 12, r.y + 12]
}
