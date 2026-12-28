// “Fon davomi”: hozirgi fonning tepa qismidan Chrome mavzusi yasaladi va foydalanuvchi tanlagan papkaga yoziladi. Kengaytma panelga o‘zi
// tega olmaydi, shuning uchun mavzuni chrome://extensions dan foydalanuvchi yuklaydi. Sahifa tomoni: boshlash.js (`panelBogla`) va uslub.css.
import { fonOl, fonTayyorla } from './fon.js'
import { BOYI, mavzuManifesti, ortacha, qoplama, SILJISH, tusla, VARAQ, versiyaOl, yorugmi } from './panel-hisob.js'
import { oqi, saqla } from './umumiy.js'

const PAPKA = 'dockento-panel', SHISHA = 22, CHET = 90, LOYQA = { yengil: 8, kuchli: 26 }, PARDA = { light: { yengil: [255, 0.28], kuchli: [255, 0.52] }, dark: { yengil: [0, 0.3], kuchli: [0, 0.55] } }
const ildiz = document.documentElement
export const mumkinmi = () => typeof globalThis.showDirectoryPicker === 'function'
/** To‘liq ochilgan oynada va 100% masshtabda yasaladi: rasm shu o‘lchamga chiziladi. */
export const oynaToliq = () => outerWidth === innerWidth && outerWidth >= screen.availWidth - 1 && outerHeight > innerHeight

/** Shisha orqasidagi fon: loyqalanganda chetlari so‘nib qolmasligi uchun rasm yon va tepa chetidan ko‘zgudek davom etadi. */
function orqasi(rasm, w, h) {
  const m = ildiz.dataset.loyqa ? 64 : 0, c = new OffscreenCanvas(w + 2 * CHET, BOYI + 2 * CHET), g = c.getContext('2d')
  const q = qoplama({ w: rasm.width, h: rasm.height }, { x: -m, y: -m, w: w + 2 * m, h: h + 2 * m })
  g.imageSmoothingQuality = 'high'
  for (const y of [-1, 0]) for (const x of [-1, 0, 1]) {
    g.setTransform(1, 0, 0, 1, CHET + q.x + (x + (x ? 1 : 0)) * q.w, CHET + SILJISH + q.y)
    if (x === -1) g.translate(-q.w, 0)
    g.scale(x ? -1 : 1, y ? -1 : 1)
    g.drawImage(rasm, 0, 0, q.w, q.h)
  }
  return c
}

/** Xira shisha: sahifadagi fonning davomi, lekin loyqa. Mavzu rasmi qotib turadi, shuning uchun loyqa unga chizib qo‘yiladi. Loyqa rasmga ekran zichligi kerak emas. */
function chiz(orqa, w, yorug, faolVaraq) {
  const { loyqa, parda: fonParda, kt } = ildiz.dataset, c = new OffscreenCanvas(w, BOYI), g = c.getContext('2d', { willReadFrequently: true })
  g.filter = `blur(${Math.max(SHISHA, LOYQA[loyqa] ?? 0)}px) saturate(1.45)`
  g.drawImage(orqa, -CHET, -CHET)
  g.filter = 'none'
  const tola = (rang, kuch) => { g.fillStyle = `rgba(${rang},${rang},${rang},${kuch})`; g.fillRect(0, 0, w, BOYI) }
  const otish = (y0, y1, a, b) => { const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, `rgba(255,255,255,${a})`); s.addColorStop(1, `rgba(255,255,255,${b})`); g.fillStyle = s; g.fillRect(0, 0, w, BOYI) }
  if (fonParda) tola(...PARDA[kt][fonParda])
  if (yorug === null) return c
  const d = g.getImageData(0, 0, c.width, c.height)
  tusla(d.data, yorug)
  g.putImageData(d, 0, 0)
  // Shishaning yaltirashi: tepasi sal yorug‘roq. Faol varaq esa qalinroq shisha bo‘lib ajraladi va panelga qo‘shilib ketadi.
  otish(SILJISH, SILJISH + 87, yorug ? 0.1 : 0.05, 0)
  if (faolVaraq) otish(SILJISH + VARAQ - 6, SILJISH + VARAQ + 44, yorug ? 0.5 : 0.13, yorug ? 0.06 : 0.02)
  return c
}

/** Mavzu fayllari: { nom: Blob }, va sahifaga kerak bo‘ladigan yozuv. */
export async function panelYasa() {
  await fonTayyorla(fonOl(), ildiz.dataset.kt === 'dark' ? 'tun' : 'kun')
  const manzil = /url\("?([^")]+)"?\)/.exec(getComputedStyle(document.body).backgroundImage)?.[1]
  const rasm = await createImageBitmap(await (await fetch(manzil)).blob()), w = innerWidth, panel = globalThis.panelBoyi || outerHeight - innerHeight, h = panel + innerHeight
  try {
    const orqa = orqasi(rasm, w, h), namuna = chiz(orqa, w, null).getContext('2d').getImageData(0, SILJISH, w, panel).data, yorug = ildiz.dataset.kt !== 'dark' && yorugmi(namuna), fayllar = {}
    for (const [nom, faol] of [['oyna', false], ['panel', true]]) fayllar[`${nom}.png`] = await chiz(orqa, w, yorug, faol).convertToBlob({ type: 'image/png' })
    fayllar['manifest.json'] = new Blob([JSON.stringify(mavzuManifesti({ yorug, rang: ortacha(tusla(namuna, yorug)), versiya: versiyaOl(Date.now()) }), null, 2)], { type: 'application/json' })
    return { fayllar, yozuv: { eni: w, boyi: h, panel, uslub: 'shisha', kt: ildiz.dataset.kt, iz: globalThis.panelIzi() } }
  } finally { rasm.close() }
}

/** Papka so‘raydi va yozadi. Bosish hodisasida chaqiriladi. Bekor qilinsa null, bo‘lmasa papka nomi. */
export async function panelSaqla(boshlandi = () => {}) {
  let papka
  try { papka = await showDirectoryPicker({ id: PAPKA, mode: 'readwrite' }) } catch (e) { if (e.name === 'AbortError') return null; throw e }
  boshlandi()
  const { fayllar, yozuv } = await panelYasa(), ichki = papka.name === PAPKA ? papka : await papka.getDirectoryHandle(PAPKA, { create: true })
  for (const [nom, b] of Object.entries(fayllar)) { const y = await (await ichki.getFileHandle(nom, { create: true })).createWritable(); await y.write(b); await y.close() }
  saqla('yv-panel', yozuv)
  globalThis.panelBogla()
  return ichki === papka ? PAPKA : `${papka.name} › ${PAPKA}`
}
export function panelUzil() { localStorage.removeItem('yv-panel'); globalThis.panelBogla() }
/** 'yoq' — ulanmagan, 'bor' — hozirgi ko‘rinish bilan bir xil, 'eski' — fon yoki oyna o‘lchami, 'mavzu' — yorug‘ yoki qorong‘i mavzu almashgan. */
export function panelHolati() {
  const p = oqi('yv-panel', null)
  return !p ? 'yoq' : !ildiz.hasAttribute('data-panel') ? 'eski' : p.kt && p.kt !== ildiz.dataset.kt ? 'mavzu' : 'bor'
}
