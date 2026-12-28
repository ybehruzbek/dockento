// Chrome panelini fon bilan ulash hisobi: DOM’siz, Node testida ham ishlaydi. Rasmni panel.js chizadi.

/** Chrome mavzu rasmini oyna tepasidan shuncha piksel pastdan boshlab ko‘rsatadi (to‘liq ochilgan oynada o‘lchangan, sinov/panel.mjs tekshiradi). */
export const SILJISH = 16
/** Rasm bo‘yi: panel, xatcho‘plar qatori va “mavzu o‘rnatildi” xabari ham sig‘sin. */
export const BOYI = 220
/** Varaqlar qatorining bo‘yi: faol varaq shu yerda ajralib turadi. */
export const VARAQ = 41

/** CSS’dagi `cover` va `50% 60%`: rasm qutining qayeriga, qanday o‘lchamda tushadi. */
export function qoplama(rasm, quti, joy = [0.5, 0.6]) {
  const k = Math.max(quti.w / rasm.w, quti.h / rasm.h), w = rasm.w * k, h = rasm.h * k
  return { x: quti.x + (quti.w - w) * joy[0], y: quti.y + (quti.h - h) * joy[1], w, h }
}

/**
 * Yozuv qora (yorug‘ shisha) yoki oq bo‘lsin: rasmni kamroq o‘zgartiradigani tanlanadi.
 * @param {ArrayLike<number>} d RGBA
 */
export function yorugmi(d) {
  const g = []
  for (let i = 0; i < d.length; i += 4) g.push((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255)
  g.sort((a, b) => a - b)
  const past = g[Math.floor(g.length * 0.05)] ?? 0, baland = g[Math.floor(g.length * 0.95)] ?? 1
  return Math.max(0, (0.52 - past) / Math.max(1 - past, 0.01)) <= Math.max(0, 1 - 0.46 / Math.max(baland, 0.01))
}

const DARAJA = 5, OCH = 0.54, TOQ = 0.38
/** Yorug‘da eng to‘q joy OCH gacha ko‘tariladi, qorong‘ida eng och joy TOQ gacha tushadi; o‘zi mos joylar deyarli o‘zgarmaydi. */
const kerakli = (g, yorug) => (yorug ? Math.min(1, (g ** DARAJA + OCH ** DARAJA) ** (1 / DARAJA)) : 1 - Math.min(1, ((1 - g) ** DARAJA + (1 - TOQ) ** DARAJA) ** (1 / DARAJA)))
/**
 * Shisha tusi: har nuqta yozuv o‘qiladigan yorqinlikka o‘z rangini saqlab keltiriladi (to‘q moviy — och moviy bo‘ladi, kulrang emas).
 * Butun panelga bir xil parda bulutni ham, osmonni ham rangsizlantirardi. `d` ning o‘zi o‘zgaradi.
 * @param {Uint8ClampedArray | number[]} d RGBA
 */
export function tusla(d, yorug) {
  const jadval = Array.from({ length: 256 }, (_, i) => kerakli(i / 255, yorug) * 255)
  for (let i = 0; i < d.length; i += 4) {
    const r = Math.max(d[i], 2), gr = Math.max(d[i + 1], 2), b = Math.max(d[i + 2], 2), g = 0.299 * r + 0.587 * gr + 0.114 * b, y = jadval[Math.round(g)], k = y / g
    // 255 dan oshgan qismi oqqa aralashtiriladi: rang buzilmaydi, yorqinlik kerakligicha chiqadi.
    let c = [r * k, gr * k, b * k]
    const eng = Math.max(...c)
    if (eng > 255) { const m = (255 - y) / (eng - y); c = c.map((x) => y + (x - y) * m) }
    // Faqat ko‘paytirilsa to‘q moviy neon bo‘lib ketadi: o‘zgargan qismining yarmi oddiy pardadek yumshatiladi.
    const u = Math.min(0.45, Math.abs(y - g) / 255 * 1.6)
    c = c.map((x) => x + (y - x) * u)
    // To‘yingan ko‘k va qizilning haqiqiy yorqinligi past: yozuv o‘qilguncha oqartiriladi.
    if (yorug) for (let n = 0; n < 8 && yorqinlik(c) < 0.215; n++) c = c.map((x) => x + (255 - x) * 0.1)
    else for (let n = 0; n < 8 && yorqinlik(c) > 0.14; n++) c = c.map((x) => x * 0.92)
    for (let q = 0; q < 3; q++) d[i + q] = Math.round(c[q])
  }
  return d
}

/** O‘rtacha rang: rasm ishlatilmaydigan joylar uchun. */
export function ortacha(d) {
  const s = [0, 0, 0], n = d.length / 4 || 1
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += d[i + k]
  return s.map((x) => Math.round(x / n))
}

const yorqinlik = (c) => { const [r, g, b] = c.map((x) => (x / 255 <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const kontrast = (a, b) => { const [x, y] = [yorqinlik(a), yorqinlik(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const aralash = (c, oxiri, k) => c.map((x) => Math.round(x + (oxiri - x) * k))
/**
 * Chrome manzil qatorini panelning tekis rangidan atigi ~1.3 kontrastda ushlaydi: berilgani kamroq bo‘lsa tashlaydi, ko‘proq bo‘lsa shungacha
 * yaqinlashtiradi. Demak och manzil qatori uchun tekis rangning o‘zi och bo‘lishi kerak (uni rasm yopib turadi).
 */
export function manzilRangi(rang, yorug) {
  let tekis = yorug ? aralash(rang, 255, 0.85) : rang, maydon = aralash(rang, 255, yorug ? 0.92 : 0.12)
  for (let k = 0.01; kontrast(maydon, tekis) < 1.36 && k < 0.9; k += 0.01) { if (yorug) tekis = aralash(aralash(rang, 255, 0.85), 0, k); else maydon = aralash(rang, 255, 0.12 + k) }
  return { maydon, tekis }
}

/** Mavzu manifesti. Manzil qatorida shaffoflik ishlamaydi: shishaga mos och tus tayyor hisoblab beriladi. Versiya har safar oshadi: aks holda Chrome papkadagi eski keshini ishlatadi. */
export function mavzuManifesti({ yorug, rang, versiya }) {
  const yozuv = yorug ? [22, 22, 26] : [255, 255, 255], sokin = yorug ? [52, 52, 58] : [226, 226, 232]
  const { maydon, tekis } = manzilRangi(rang, yorug)
  return {
    manifest_version: 3, name: 'Dockento: fon davomi', description: 'Chrome paneli yangi varaq fonining davomi bo‘ladi.', version: versiya,
    theme: {
      images: { theme_frame: 'oyna.png', theme_frame_inactive: 'oyna.png', theme_tab_background: 'oyna.png', theme_toolbar: 'panel.png' },
      colors: {
        frame: rang, frame_inactive: rang, background_tab: rang, background_tab_inactive: rang, toolbar: tekis,
        tab_text: yozuv, tab_background_text: sokin, tab_background_text_inactive: sokin, bookmark_text: yozuv, toolbar_button_icon: yozuv, toolbar_text: yozuv,
        omnibox_background: maydon, omnibox_text: yozuv, button_background: [...rang, 0], ntp_background: rang, ntp_text: yozuv,
      },
    },
  }
}
/** 1.kun.daqiqa: Chrome faqat to‘rttagacha 65535 dan kichik sonni qabul qiladi. */
export const versiyaOl = (sana) => `1.${Math.floor(sana / 86_400_000)}.${Math.floor((sana % 86_400_000) / 1000 / 2)}`
