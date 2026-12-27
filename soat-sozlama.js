// Katta soatning sozlamasi (DOM’siz, testli): tuzilishi, chegaralari, tayyor uslublari. `yv-soat` da saqlanadi.
import { RANGLAR } from './sozlama.js'
import { t, til } from './til.js'

export const KATTA_SOAT = 'katta-soat'
export const QISMLAR = { soat: til === 'en' ? 'Hours' : 'Soat', nuqta: t('Ikki nuqta'), daqiqa: t('Daqiqa'), soniya: t('Soniya'), sana: t('Sana') }
/** [eng kami, eng ko‘pi, asli]. Oraliqlar shu qism shrift bo‘yining foizida, sanaOra — pikselda. */
export const UMUMIY_CHEK = { olcham: [40, 220, 100], raqam: [-30, 40, 0], bolak: [-30, 60, 0], qator: [-30, 60, 0], sanaOra: [-40, 80, 0], nur: [0, 100, 0], soya: [0, 100, 0], x: [0, 100, 50], y: [0, 100, 40] }
/** v — qalinlik, k — o‘lcham (%), ch — chet chizig‘i (shrift bo‘yining mingdan biri), b — shisha loyqaligi (px), sh — shaffoflik (%). */
export const QISM_CHEK = { v: [100, 1000, 600], k: [30, 300, 100], ch: [5, 80, 20], b: [0, 40, 12], sh: [10, 100, 100] }
const TANLOV = { tuzilish: ['qator', 'ustma'], eni: ['bir', 'zich'], sana: ['tepada', 'pastda', 'yoq'], joy: ['orta', 'tepa', 'chap', 'ong', 'erkin'] }
export const TURLAR = { tola: t('To‘la'), oqim: t('Oqim'), kontur: t('Kontur'), shisha: t('Shisha') }
/** Soniya shundan katta bo‘lsa, raqamlar bilan teng hisoblanadi: oldiga “:” qo‘yiladi, ustma-ustda alohida qatorga tushadi. */
export const TENG = 278, TENG_CHEGARA = 180

const ASL_QISM = { soniya: { v: 500, sh: 64 }, sana: { sh: 82 } }
const aslQism = (q) => ({ tur: 'tola', r: 'oddiy', r2: 'pushti', ...Object.fromEntries(Object.entries(QISM_CHEK).map(([k, c]) => [k, c[2]])), ...ASL_QISM[q] })
/** @returns {any} */
export const soatAsl = () => ({
  ...Object.fromEntries(Object.entries(TANLOV).map(([k, v]) => [k, v[0]])), ...Object.fromEntries(Object.entries(UMUMIY_CHEK).map(([k, c]) => [k, c[2]])),
  soniya: true, q: Object.fromEntries(Object.keys(QISMLAR).map((q) => [q, aslQism(q)])),
})

export const rangYaroqli = (r) => typeof r === 'string' && (r === 'oddiy' || Object.hasOwn(RANGLAR, r) || /^#[0-9a-f]{6}$/i.test(r))
/** Tayyor ranglar kun va tunda o‘zi moslashadi, o‘z rangi doim bir xil. */
export const rangCss = (r) => (r === 'oddiy' ? 'var(--ink)' : r[0] === '#' ? r : `light-dark(${RANGLAR[r].r[1]},${RANGLAR[r].r[0]})`)

const obyekt = (x) => x && typeof x === 'object' && !Array.isArray(x)
const son = (x, [a, b, asl]) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(b, Math.max(a, Math.round(x))) : asl)

/** 0.8.0 dagi yozuv ({ uslub, olcham: 'katta', rang, rangJoyi … }) yangi tuzilishga o‘tadi: tanlangan ko‘rinish yo‘qolmasin. */
function eskidan(e) {
  const s = soatAsl(), hamma = ['soat', 'nuqta', 'daqiqa', 'soniya'], ber = (qlar, o) => { for (const q of qlar) Object.assign(s.q[q], o) }
  s.olcham = { kichik: 66, katta: 132 }[e.olcham] ?? 100
  if (e.uslub === 'ingichka') { ber(hamma, { v: 200 }); s.q.soniya.v = 300 }
  if (e.uslub === 'qalin') { ber(hamma, { v: 900 }); s.q.soniya.v = 800 }
  if (e.uslub === 'kontur') ber(hamma, { v: 700, tur: 'kontur' })
  if (e.uslub === 'ustma') { ber(hamma, { v: 700 }); s.tuzilish = 'ustma' }
  if (e.soniya === 'teng') Object.assign(s.q.soniya, { k: TENG, v: s.q.soat.v, sh: 100 })
  s.soniya = e.soniya !== 'yoq'
  const joyi = { daqiqa: ['daqiqa'], soniya: ['soniya'] }[e.rangJoyi] ?? hamma
  if (e.rang === 'shisha') ber(joyi, { tur: 'shisha', sh: 100 })
  else if (rangYaroqli(e.rang) && e.rang !== 'oddiy') ber(joyi, { r: e.rang, sh: 100 })
  if (TANLOV.sana.includes(e.sana)) s.sana = e.sana
  if (TANLOV.joy.includes(e.joy)) s.joy = e.joy
  return s
}

/** Har qanday yozuvdan to‘liq va yaroqli sozlama. Zaxira fayli begona bo‘lishi mumkin: qiymatlar CSS’ga boradi, shuning uchun hammasi tekshiriladi. */
export function soatTozala(x) {
  if (!obyekt(x)) return soatAsl()
  if (!obyekt(x.q)) return Object.keys(x).length ? eskidan(x) : soatAsl()
  const s = soatAsl()
  for (const [k, v] of Object.entries(TANLOV)) if (v.includes(x[k])) s[k] = x[k]
  for (const [k, c] of Object.entries(UMUMIY_CHEK)) s[k] = son(x[k], c)
  if (typeof x.soniya === 'boolean') s.soniya = x.soniya
  for (const q of Object.keys(QISMLAR)) {
    const e = obyekt(x.q[q]) ? x.q[q] : {}, y = s.q[q]
    for (const [k, c] of Object.entries(QISM_CHEK)) y[k] = son(e[k], [c[0], c[1], y[k]])
    if (turlari(q).includes(e.tur)) y.tur = e.tur
    for (const k of ['r', 'r2']) if (rangYaroqli(e[k])) y[k] = e[k]
  }
  return s
}
/** Mayda yozuvda kontur ham, shisha ham o‘qilmaydi. */
export const turlari = (q) => (q === 'sana' ? ['tola', 'oqim'] : Object.keys(TURLAR))

/** Bitta qismga yoki 'hammasi' ga qiymat beradi (o‘zini o‘zgartiradi). Sana qo‘llab-quvvatlamaydigan turni olmaydi. */
export function qismQoy(s, qism, ozgarish) {
  for (const q of qism === 'hammasi' ? Object.keys(QISMLAR) : [qism]) {
    const o = { ...ozgarish }
    if (o.tur && !turlari(q).includes(o.tur)) delete o.tur
    Object.assign(s.q[q], o)
  }
  return s
}

const DM_ENI = [0.653, 0.667, 0.68, 0.684, 0.69, 0.698, 0.704, 0.706, 0.715, 0.75]
/** Shu qalinlikdagi eng keng raqam joyi (em): DM Sans’dan 100, 200 … 1000 da o‘lchangan, yon bo‘shlig‘i kamaytirilgan (1000 da raqamning o‘zi keng, shuning uchun sal ko‘proq). 600 da 0.62. */
export function raqamEni(v) {
  const n = Math.min(8.999, Math.max(0, v / 100 - 1)), i = Math.floor(n)
  return +((DM_ENI[i] + (DM_ENI[i + 1] - DM_ENI[i]) * (n - i)) * 0.888).toFixed(4)
}

const yasa = (umumiy, hamma, qismlar = {}) => () => {
  const s = { ...soatAsl(), ...umumiy }
  for (const q of ['soat', 'nuqta', 'daqiqa', 'soniya']) Object.assign(s.q[q], hamma, qismlar[q])
  Object.assign(s.q.sana, qismlar.sana)
  return s
}
/** Tayyor uslublar: joyi va sanasi o‘zgarmaydi, faqat ko‘rinishi. */
export const TAYYOR = {
  klassik: { nom: t('Klassik'), s: soatAsl },
  zich: { nom: t('Zich'), s: yasa({ eni: 'zich', raqam: -7, bolak: -6, sanaOra: -6 }, { v: 800 }, { soniya: { v: 600 } }) },
  shisha: { nom: t('Shisha'), s: yasa({}, { tur: 'shisha', v: 800, sh: 100 }) },
  neon: { nom: t('Neon'), s: yasa({ nur: 65 }, { tur: 'kontur', v: 500, r: 'pushti', sh: 100 }, { daqiqa: { r: 'moviy' }, soniya: { r: 'moviy' } }) },
  oqim: { nom: t('Oqim'), s: yasa({}, { tur: 'oqim', v: 800, r: 'sariq', r2: 'pushti', sh: 100 }) },
  kontur: { nom: t('Kontur'), s: yasa({}, { tur: 'kontur', v: 700 }) },
  ustma: { nom: t('Ustma-ust'), s: yasa({ tuzilish: 'ustma', eni: 'zich', raqam: -5, qator: -4 }, { v: 800 }, { daqiqa: { r: 'sariq' }, soniya: { v: 600 } }) },
  ikki: { nom: t('Ikki xil'), s: yasa({ raqam: -3 }, { v: 900 }, { daqiqa: { v: 200 }, soniya: { v: 200 } }) },
  ingichka: { nom: t('Ingichka'), s: yasa({ olcham: 112 }, { v: 150 }, { soniya: { v: 300 } }) },
}
export function tayyorQoy(s, nom) {
  const y = TAYYOR[nom].s()
  return { ...y, joy: s.joy, x: s.x, y: s.y, sana: s.sana, soniya: s.soniya }
}
