// Menyu va Sozlamalar ikonkalari bitta to‘plamdan: foydalanuvchi tanlaydi, menyu uslubiga bog‘liq emas.
import { t } from '../til.js'
import { yarat } from '../umumiy.js'
import { BOLIM } from './bolim.js'
import { IKONKA as LIFT } from './lift.js'
import { QOSHIMCHA } from './qoshimcha.js'
import { IKONKA as SHISHA } from './shisha.js'
import { IKONKA as SOF } from './sof.js'

export const BELGILAR = { sof: t('Chiziqli'), shisha: t('Ikki qavatli'), lift: t('Rangli') }
const TOPLAM = Object.fromEntries(Object.entries({ sof: SOF, shisha: SHISHA, lift: LIFT }).map(([k, x]) => [k, { ...x, ...QOSHIMCHA[k], ...BOLIM[k] }]))
// Nishon ranglari (oklch): [tus, to‘yinganlik, yorug‘lik]. Yorug‘ligi yaqin, asosan tusi bilan farq qiladi.
const TUS = {
  sozlash: [52, 0.155, 0.64], shahar: [222, 0.115, 0.6], nusxalash: [292], 'olib-tashlash': [25, 0.19, 0.585], bugun: [38, 0.165, 0.63], 'vidjet-qoshish': [150, 0.135, 0.6], tartib: [255], bekor: [275, 0.022, 0.55],
  ochish: [255], manzil: [195, 0.1, 0.6], tahrir: [52, 0.155, 0.64], gaplashish: [150, 0.135, 0.6], uxlatish: [280], uygotish: [64, 0.145, 0.645], yashirish: [275, 0.022, 0.55],
  chapga: [255], ongga: [255], guruh: [292],
  musiqa: [350, 0.17, 0.6], 'ob-havo': [240, 0.13, 0.62], soat: [52, 0.155, 0.64], kalendar: [25, 0.19, 0.585], tezlik: [150, 0.135, 0.6], xarita: [175, 0.1, 0.6], pochta: [255, 0.15, 0.6],
  vidjetlar: [255], yorug: [52, 0.155, 0.64], dock: [292], malumot: [150, 0.135, 0.6], klaviatura: [25, 0.19, 0.585], haqida: [275, 0.022, 0.55],
}
let joriy = Object.hasOwn(BELGILAR, globalThis.localStorage?.getItem('yv-belgi') ?? '') ? localStorage.getItem('yv-belgi') : 'sof'
export const belgiOl = () => joriy
export const belgiQoy = (k) => { joriy = k }

/** nishon: “rangli” to‘plamda belgi rangli plitka ichida turadi (ro‘yxat qatorlari uchun). */
export function ikonka(nom, { o = 18, nishon = false, toplam = joriy } = {}) {
  const s = document.createElement('template')
  // Matn faqat o‘zimizning ikonka fayllaridan keladi.
  s.innerHTML = `<svg class="mn-ik" viewBox="0 0 24 24" width="${o}" height="${o}" aria-hidden="true">${TOPLAM[toplam][nom] ?? ''}</svg>`
  if (!nishon || toplam !== 'lift' || !TUS[nom]) return s.content.firstChild
  const [h, c = 0.145, l = 0.6] = TUS[nom]
  s.content.firstChild.setAttribute('width', '18')
  s.content.firstChild.setAttribute('height', '18')
  return yarat('i', { class: 'mn-nishon', style: `--h:${h};--c:${c};--l:${l}` }, s.content.firstChild)
}
