// Vidjetlarni ish stoliga joylash hisobi: DOM’siz, Node testida ham ishlaydi.

export const KATAK = 76, ORALIQ = 12, CHET = 20
const QADAM = KATAK + ORALIQ
export const OLCHAMLAR = { kichik: [2, 2], orta: [4, 2], katta: [4, 4] }
export const px = (n) => n * QADAM - ORALIQ
export const hajm = (olcham) => OLCHAMLAR[olcham].map(px)

/** Nuqtani joyga bog‘laydi: yaqin chetdan (chap yoki o‘ng) nechanchi ustun, tepadan nechanchi qator. Ekran eni o‘zgarsa ham chetida qoladi. */
export function bogla(x, y, w, eni) {
  const ong = x + w / 2 > eni / 2
  const u = Math.max(0, Math.round((ong ? eni - CHET - w - x : x - CHET) / QADAM))
  return { chet: ong ? 'ong' : 'chap', u, q: Math.max(0, Math.round((y - CHET) / QADAM)) }
}

const nuqta = ({ chet, u, q }, w, eni) => [chet === 'ong' ? eni - CHET - w - u * QADAM : CHET + u * QADAM, CHET + q * QADAM]
const urilish = (a, b) => a.x < b.x + b.w + ORALIQ - 1 && b.x < a.x + a.w + ORALIQ - 1 && a.y < b.y + b.h + ORALIQ - 1 && b.y < a.y + a.h + ORALIQ - 1

/**
 * Har vidjetga o‘z joyini, band bo‘lsa eng yaqin bo‘shini beradi. Ro‘yxatda oldin turgani ustun (sudralayotgani birinchi beriladi).
 * Sig‘masa null: vidjet yashirinadi, lekin saqlangan joyi yo‘qolmaydi — oyna kattalashsa qaytadi.
 * @param {{ id: string, olcham: string, chet: string, u: number, q: number }[]} royxat
 * @param {{ eni: number, boyi: number, tosiq?: { x: number, y: number, w: number, h: number }[] }} ekran
 * @returns {Map<string, [number, number] | null>}
 */
export function joylashtir(royxat, { eni, boyi, tosiq = [] }) {
  const band = [...tosiq], natija = new Map()
  for (const v of royxat) {
    const [w, h] = hajm(v.olcham)
    const boshmi = (x, y) => x >= CHET - 1 && x + w <= eni - CHET + 1 && y + h <= boyi && !band.some((b) => urilish({ x, y, w, h }, b))
    const [ix, iy] = nuqta(v, w, eni)
    let joy = boshmi(ix, iy) ? [ix, iy] : null
    if (!joy) {
      let eng = Infinity
      for (let q = 0; CHET + q * QADAM + h <= boyi; q++) for (let u = 0; CHET + u * QADAM + w <= eni - CHET; u++) for (const chet of ['chap', 'ong']) {
        const [x, y] = nuqta({ chet, u, q }, w, eni), m = Math.hypot(x - ix, y - iy)
        if (m < eng && boshmi(x, y)) { eng = m; joy = [x, y] }
      }
    }
    if (joy) band.push({ x: joy[0], y: joy[1], w, h })
    natija.set(v.id, joy)
  }
  return natija
}

/**
 * Klaviatura bilan surish: shu yo‘nalishdagi eng yaqin haqiqiy bo‘sh joy. Soat yoki Dock to‘sib tursa ustidan sakrab o‘tadi,
 * aks holda vidjet to‘siq oldida tiqilib qolardi. Joy bo‘lmasa null.
 */
export function qadamla(id, [dx, dy], royxat, ekran) {
  const v = royxat.find((x) => x.id === id), boshqa = royxat.filter((x) => x.id !== id), hozir = joylashtir([v, ...boshqa], ekran).get(id)
  if (!hozir) return null
  for (let n = 1; n < 40; n++) {
    const joy = bogla(hozir[0] + dx * n * QADAM, hozir[1] + dy * n * QADAM, hajm(v.olcham)[0], ekran.eni)
    const j = joylashtir([{ ...v, ...joy }, ...boshqa], ekran).get(id)
    // Chap va o‘ng chetdan sanalgan kataklar ustma-ust tushmaydi: yarim katakdan kam farq siljish emas.
    if (j && (j[0] - hozir[0]) * dx + (j[1] - hozir[1]) * dy > QADAM / 2) return bogla(j[0], j[1], hajm(v.olcham)[0], ekran.eni)
  }
  return null
}

/* ---------- Ob-havo va xarita joyi bitta ---------- */
const JUFTI = { xarita: 'ob-havo', 'ob-havo': 'xarita' }
const taxminan = (n) => +n.toFixed(2)
const birJoy = (a, b) => (a && b ? taxminan(a.lat) === taxminan(b.lat) && taxminan(a.lon) === taxminan(b.lon) : !a === !b)
/** Ob-havoga aniq nuqta emas, taxminan 1 km li joy beriladi: koordinata prognoz xizmatiga yuboriladi. */
const joyli = (v, j) => ({ ...v, sozlama: { ...v.sozlama, shahar: v.tur === 'ob-havo' && j?.aniq ? { nom: j.nom, lat: taxminan(j.lat), lon: taxminan(j.lon) } : j } })
const turdagi = (royxat, tur) => royxat.filter((v) => v.tur === tur)
const yagonami = (royxat) => turdagi(royxat, 'xarita').length === 1 && turdagi(royxat, 'ob-havo').length === 1

/** Vidjetga yangi joy beradi, jufti ham ergashadi. Bir turdan bir nechta bo‘lsa, faqat avval shu joyda turganlari: boshqa shahar ataylab tanlangan. */
export function joyTarqat(royxat, id, shahar) {
  const manba = royxat.find((v) => v.id === id), yagona = yagonami(royxat)
  return royxat.map((v) => (v === manba || (v.tur === JUFTI[manba?.tur] && (yagona || birJoy(v.sozlama.shahar, manba.sozlama.shahar))) ? joyli(v, shahar) : v))
}

/** Avval har xil joyda qolgan yoki endi qo‘shilgan juft: xaritadagi joy ustun, u tanlanmagan bo‘lsa ob-havoniki. */
export function joyTengla(royxat) {
  if (!yagonami(royxat)) return royxat
  const [x] = turdagi(royxat, 'xarita'), [o] = turdagi(royxat, 'ob-havo'), shahar = x.sozlama.shahar ?? o.sozlama.shahar
  return birJoy(x.sozlama.shahar, o.sozlama.shahar) ? royxat : royxat.map((v) => (v === x || v === o ? joyli(v, shahar) : v))
}

/** Xotiradan o‘qilgan ro‘yxat; notanish vidjet, noto‘g‘ri o‘lcham yoki takror id tashlanadi. Ro‘yxat bo‘lmasa null. */
export function yaroqliVidjetlar(x, turlar) {
  if (!Array.isArray(x)) return null
  const bor = new Set()
  return x.filter((v) => v && typeof v.id === 'string' && !bor.has(v.id) && turlar[v.tur]?.includes(v.olcham) && bor.add(v.id)).map((v) => ({
    id: v.id, tur: v.tur, olcham: v.olcham,
    chet: v.chet === 'ong' ? 'ong' : 'chap', u: Number.isInteger(v.u) && v.u >= 0 ? v.u : 0, q: Number.isInteger(v.q) && v.q >= 0 ? v.q : 0,
    sozlama: v.sozlama && typeof v.sozlama === 'object' ? v.sozlama : {},
  }))
}
