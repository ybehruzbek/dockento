import { t } from './til.js'
import { $, yarat } from './umumiy.js'

/* ---------- Menyu ---------- */
const menyu = $('#menyu')

/** Bandlar: { nom, ish, xavfli?, belgilangan? }, '-' — ajratgich, bo‘sh qiymat tashlanadi. Bosilgan nuqtadan o‘sib chiqadi. */
export function menyuOch(bandlar, x, y, tepaga) {
  menyu.replaceChildren(...bandlar.filter(Boolean).map((b) => (b === '-' ? yarat('hr') : yarat('button', {
    type: 'button', role: b.belgilangan === undefined ? 'menuitem' : 'menuitemradio', 'aria-checked': b.belgilangan === undefined ? null : String(b.belgilangan),
    class: b.xavfli ? 'xavfli' : null, onclick: () => { menyu.hidePopover(); b.ish() },
  }, b.nom))))
  menyu.showPopover()
  const { offsetWidth: w, offsetHeight: h } = menyu
  const chap = Math.max(8, Math.min(innerWidth - w - 8, x)), tepa = tepaga || y + h > innerHeight - 8 ? Math.max(8, y - h) : y
  menyu.style.cssText = `left:${chap}px;top:${tepa}px;transform-origin:${x - chap}px ${tepa < y ? '100%' : '0'}`
  $('button', menyu).focus()
}
export const menyuYop = () => menyu.hidePopover()

menyu.addEventListener('keydown', (e) => {
  const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]
  if (!s) return
  e.preventDefault()
  const b = [...menyu.querySelectorAll('button')]
  b[(b.indexOf(document.activeElement) + s + b.length) % b.length].focus()
})

/** Klaviaturadan (Shift+F10) chaqirilsa kursor joyi yo‘q — element burchagidan ochiladi. */
export function menyuNuqtasi(e, el) {
  if (e.clientX || e.clientY) return [e.clientX, e.clientY]
  const r = el.getBoundingClientRect()
  return [r.x + 12, r.y + 12]
}

/* ---------- Forma oynasi ---------- */
const oyna = $('#oyna')
oyna.addEventListener('click', (e) => { if (e.target === oyna) oyna.close() })

/** `ish` false qaytarsa oyna yopilmaydi (xato ko‘rsatilgan). */
export function oynaOch(sarlavha, ich, ish, { ha = t('Saqlash'), yoq = t('Bekor qilish') } = {}) {
  const forma = yarat('form', { method: 'dialog', autocomplete: 'off', novalidate: true, onsubmit: (e) => { e.preventDefault(); if (ish() !== false) oyna.close() } },
    yarat('h2', { id: 'oyna-nomi' }, sarlavha), ...ich,
    yarat('div', { class: 'tugmalar' }, yarat('button', { type: 'button', onclick: () => oyna.close() }, yoq), yarat('button', { class: 'asosiy' }, ha)))
  oyna.replaceChildren(forma)
  oyna.showModal()
  $('input', oyna)?.select()
}

export const maydon = (nom, xossa) => {
  const input = yarat('input', { type: 'text', spellcheck: 'false', ...xossa })
  return [yarat('label', { class: 'maydon' }, yarat('span', {}, nom), input), input]
}

export const xatoQatori = () => yarat('p', { id: 'xato', role: 'alert' })
