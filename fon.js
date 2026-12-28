// Orqa fon: uchta tayyor va foydalanuvchining o‘z rasmlari. Rasm IndexedDB’da, kichik nusxasi localStorage’da turadi:
// sahifa ochilganda boshlash.js shuni darhol ko‘rsatadi, asli tayyor bo‘lgach o‘rniga tushadi.
import { t } from './til.js'
import { oqi, saqla } from './umumiy.js'

export const TAYYOR = { shafaq: t('Shafaq'), okean: t('Okean'), qum: t('Qum') }
export const ENG_KOP = 6
const KALIT = 'yv-fonlar', ENG_KATTA = 40 * 1024 * 1024, ENI = 2560
const ildiz = document.documentElement
const royxatOl = () => { const x = oqi(KALIT, []); return Array.isArray(x) ? x.filter((r) => /^r-[\w-]+$/.test(r?.id) && /^data:image\/[a-z]+;base64,[\w+/=]+$/.test(r.kichik)) : [] }
let royxat = royxatOl()
const manzillar = new Map() // id → Promise<string>: ochilgan (decode qilingan) rasm manzili

const baza = () => new Promise((ha, yoq) => {
  const s = indexedDB.open('dockento', 1)
  s.onupgradeneeded = () => s.result.createObjectStore('fonlar')
  s.onsuccess = () => ha(s.result)
  s.onerror = () => yoq(s.error)
})
async function ombor(rejim, ish) {
  const b = await baza()
  try {
    return await new Promise((ha, yoq) => { const a = b.transaction('fonlar', rejim), s = ish(a.objectStore('fonlar')); a.oncomplete = () => ha(s.result); a.onerror = a.onabort = () => yoq(a.error) })
  } finally { b.close() }
}

const ozimizniki = (k) => royxat.find((r) => r.id === k)
export const fonOl = () => ildiz.dataset.rasm ?? ildiz.dataset.fon
export const fonlar = () => ({ ...TAYYOR, ...Object.fromEntries(royxat.map((r, i) => [r.id, t('Rasmim {0}', i + 1)])) })
export const joyBormi = () => royxat.length < ENG_KOP
/** Kichik nusxa uchun CSS o‘zgaruvchilari; tayyor fonda bo‘sh (uslub.css dagi qoida ishlaydi). */
export const kichikUslub = (k) => { const r = ozimizniki(k); return r ? `--kun:url(${r.kichik});--tun:url(${r.kichik})` : null }
export const fonBelgisi = (k) => (ozimizniki(k) ? 'rasm' : k)

function manzilOl(id) {
  if (!manzillar.has(id)) {
    const p = globalThis.erkaFon?.id === id ? globalThis.erkaFon.vada : (async () => {
      const blob = await ombor('readonly', (o) => o.get(id))
      if (!blob) throw new Error('rasm yo‘q')
      const m = URL.createObjectURL(blob), r = new Image()
      r.src = m
      await r.decode()
      return m
    })()
    p.catch(() => manzillar.delete(id))
    manzillar.set(id, p)
  }
  return manzillar.get(id)
}
/** Rasmi ochilguncha kutadi; ochilmasa ham davom etiladi (kichik nusxasi turadi). */
export async function fonTayyorla(k, vaqt) {
  if (ozimizniki(k)) { await manzilOl(k).catch(() => {}); return }
  const r = new Image()
  r.src = `fon/${k}-${vaqt}.webp`
  await r.decode().catch(() => {})
}

const chiz = (m) => { for (const x of ['--kun', '--tun']) { if (m) ildiz.style.setProperty(x, `url(${m})`); else ildiz.style.removeProperty(x) } }
export function fonKorsat(k) {
  const r = ozimizniki(k)
  ildiz.dataset.fon = r ? 'rasm' : Object.hasOwn(TAYYOR, k) ? k : 'shafaq'
  if (!r) { delete ildiz.dataset.rasm; chiz(null); return }
  if (ildiz.dataset.rasm !== k) chiz(r.kichik)
  ildiz.dataset.rasm = k
  return manzilOl(k).then((m) => { if (ildiz.dataset.rasm === k) chiz(m) }, () => {})
}

const toval = (rasm, eni, sifat) => {
  const k = Math.min(1, eni / rasm.width), c = new OffscreenCanvas(Math.max(1, Math.round(rasm.width * k)), Math.max(1, Math.round(rasm.height * k)))
  c.getContext('2d').drawImage(rasm, 0, 0, c.width, c.height)
  return c.convertToBlob({ type: 'image/webp', quality: sifat })
}
const matnga = (blob) => new Promise((ha, yoq) => { const f = new FileReader(); f.onload = () => ha(String(f.result)); f.onerror = () => yoq(f.error); f.readAsDataURL(blob) })

/** Rasm qo‘shadi: { id } yoki { xato }. Katta surat ekranga yetadigan o‘lchamga kichraytiriladi. */
export async function rasmQosh(fayl) {
  if (!joyBormi()) return { xato: t('Ko‘pi bilan {0} ta rasm. Avval bittasini o‘chiring.', ENG_KOP) }
  if (fayl.size > ENG_KATTA) return { xato: t('Rasm juda katta: 40 MB dan oshmasin.') }
  const rasm = await createImageBitmap(fayl).catch(() => null)
  if (!rasm) return { xato: t('Bu faylni rasm sifatida ochib bo‘lmadi. JPG, PNG yoki WebP tanlang.') }
  const id = `r-${crypto.randomUUID()}`
  try {
    const [katta, kichik] = await Promise.all([toval(rasm, ENI, 0.88), toval(rasm, 240, 0.7).then(matnga)])
    await ombor('readwrite', (o) => o.put(katta, id))
    // Kutayotganda boshqa varaq ham rasm qo‘shgan bo‘lishi mumkin.
    const yangi = [...royxatOl(), { id, kichik }]
    saqla(KALIT, yangi)
    royxat = yangi
    return { id }
  } catch {
    await ombor('readwrite', (o) => o.delete(id)).catch(() => {})
    return { xato: t('Rasmni saqlab bo‘lmadi: joy yetmayotgan bo‘lishi mumkin.') }
  } finally { rasm.close() }
}
export async function rasmOchir(id) {
  royxat = royxatOl().filter((r) => r.id !== id)
  saqla(KALIT, royxat)
  manzillar.get(id)?.then(URL.revokeObjectURL, () => {})
  manzillar.delete(id)
  await ombor('readwrite', (o) => o.delete(id)).catch(() => {})
}
addEventListener('storage', (e) => { if (e.key === KALIT) royxat = royxatOl() })
