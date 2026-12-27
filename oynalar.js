import { t } from './til.js'
import { $, yarat } from './umumiy.js'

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
