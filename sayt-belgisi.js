// Sayt ikonkasi: Chrome’dagi saqlangan belgisi, u bo‘lmasa nomining bosh harfi. Dock va pochta vidjeti uchun umumiy.
import { kutilsin, ochildimi } from './ochilish.js'
import { saytNomi } from './saytlar.js'
import { kengaytma, oqi, saqla, yarat } from './umumiy.js'

const O = 64

/**
 * RGBA piksellar tahlili (DOM’siz, testli).
 * och — oq plitkada ko‘rinmaydi: 'kulrang' (oq yoki och kulrang, teskarisiga aylantirsa bo‘ladi) yoki 'rangli' (och sariq kabi, to‘q plitka kerak).
 * asl — haqiqiy o‘lchami: kichik ikonkani Chrome kvadratchalab 64 ga cho‘zib beradi.
 * @param {ArrayLike<number>} d
 */
export function ikonkaTahlili(d, o = O) {
  let jami = 0, toq = 0, tus = 0, qoplagan = 0
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255
    if (a < 0.1) continue
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    jami += a
    qoplagan++
    if (0.299 * r + 0.587 * g + 0.114 * b < 200) toq += a
    tus += (a * (Math.max(r, g, b) - Math.min(r, g, b))) / 255
  }
  // Butun kvadratni qoplagan oq ikonkaning o‘z foni bor: teskarisi qora kvadrat bo‘lib qolardi.
  const och = jami && toq / jami < 0.06 && qoplagan < o * o * 0.95 ? (tus / jami < 0.12 ? 'kulrang' : 'rangli') : null
  const bloklimi = (k) => {
    for (let y = 0; y < o; y++) for (let x = 0; x < o; x++) {
      const a = (y * o + x) * 4, b = ((y - (y % k)) * o + x - (x % k)) * 4
      if (d[a + 3] !== d[b + 3] || (d[a + 3] && (d[a] !== d[b] || d[a + 1] !== d[b + 1] || d[a + 2] !== d[b + 2]))) return false
    }
    return true
  }
  return { och, asl: bloklimi(4) ? o / 4 : bloklimi(2) ? o / 2 : o }
}

/* ---------- Kesh ---------- */
// Tahlil har ochilishda 100–500 ms olardi. Tayyor natijasi saqlanadi: ikonka darhol chiqadi, yangilangani esa sahifa ochilgach tekshiriladi.
// { [url]: { harf: 1, vaqt } | { src, och, mayda, vaqt } }
const KESH = 'yv-ikonka', KOP = 90, KUN = 86_400_000, HARF_MS = 10 * 60_000
let kesh = null, yozish = 0
const keshOl = () => { const k = (kesh ??= oqi(KESH, {})); return k && typeof k === 'object' ? k : (kesh = {}) }
function keshla(url, n) {
  const k = keshOl()
  const { vaqt: _, ...eskisi } = k[url] ?? {}, bir = JSON.stringify(eskisi) === JSON.stringify(n)
  delete k[url]
  k[url] = { ...n, vaqt: Date.now() }
  for (const eski of Object.keys(k).slice(0, -KOP)) delete k[eski]
  clearTimeout(yozish)
  yozish = setTimeout(() => { try { saqla(KESH, k) } catch { /* joy to‘lgan: keshsiz ham ishlaydi */ } }, 300)
  return !bir
}
/** Fonda, bittadan va bo‘sh vaqtda: hammasi birdan tekshirilsa, sahifa ochilgan zahoti sichqoncha ostidagi animatsiya tutilib qolardi. */
let navbat = Promise.resolve()
const boshVaqt = () => new Promise((ha) => { const k = () => (ochildimi() ? requestIdleCallback(ha) : setTimeout(k, 500)); setTimeout(k, 1500) })
const keyinroq = (ish) => { navbat = navbat.then(boshVaqt).then(ish).catch(() => {}) }

export function saytBelgisi(url, nom = saytNomi(url)) {
  const harf = () => yarat('b', {}, [...nom][0].toUpperCase())
  if (!kengaytma) return harf()
  let e = null, bosh = true
  const qoy = (n) => {
    const yangi = n.harf ? harf() : yarat('img', { alt: '', draggable: 'false', src: n.src, 'data-och': n.och, 'data-mayda': Boolean(n.mayda) })
    e?.replaceWith(yangi)
    e = yangi
    bosh = false
  }
  // `bosh`: shu sayt boshqa joyda ham tursa, keshga u yozib ulgurgan bo‘lishi mumkin.
  const tekshir = () => tahlil(url).then((n) => { if (keshla(url, n) || bosh) qoy(n) })
  const bor = keshOl()[url]
  if (bor?.harf || /^data:image\/png;base64,/.test(bor?.src)) { qoy(bor); if (!(Date.now() - bor.vaqt < (bor.harf ? HARF_MS : KUN))) keyinroq(() => (e.isConnected ? tekshir() : null)) } else {
    // Rasm tahlildan keyin qo‘yiladi: avval kvadratchali yoki ko‘rinmas holati lip etib o‘tmasin.
    e = yarat('i')
    kutilsin(tekshir().catch(() => qoy({ harf: 1 })))
  }
  return e
}

const rasmOl = async (m) => (await fetch(m)).blob()
const matni = async (b) => new Uint8Array(await b.arrayBuffer()).join()
const manzil = (url) => { const m = new URL(kengaytma.runtime.getURL('/_favicon/')); m.searchParams.set('pageUrl', url); m.searchParams.set('size', String(O)); return m }
let globus = null

/** Hali kirilmagan saytda Chrome bir xil kulrang globus beradi: { harf } qaytadi, o‘rniga nomining bosh harfi qo‘yiladi. */
async function tahlil(url) {
  const b = await rasmOl(manzil(url))
  if ((await matni(b)) === (await (globus ??= rasmOl(manzil('https://yoq.invalid/')).then(matni)))) return { harf: 1 }
  const rasm = await createImageBitmap(b), c = yarat('canvas', { width: O, height: O }), g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(rasm, 0, 0, O, O)
  const { och, asl } = ikonkaTahlili(g.getImageData(0, 0, O, O).data)
  if (asl < O) {
    // Asl o‘lchamiga qaytarib, silliq kattalashtiriladi.
    const kichik = yarat('canvas', { width: asl, height: asl }), k = kichik.getContext('2d')
    k.imageSmoothingEnabled = false
    k.drawImage(rasm, 0, 0, asl, asl)
    g.clearRect(0, 0, O, O)
    g.imageSmoothingQuality = 'high'
    g.drawImage(kichik, 0, 0, O, O)
  }
  return { src: c.toDataURL(), ...(och && { och }), ...(asl <= 16 && { mayda: 1 }) }
}
