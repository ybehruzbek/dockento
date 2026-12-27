// Sayt ikonkasi: Chrome’dagi saqlangan belgisi, u bo‘lmasa nomining bosh harfi. Dock va pochta vidjeti uchun umumiy.
import { saytNomi } from './saytlar.js'
import { kengaytma, yarat } from './umumiy.js'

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

export function saytBelgisi(url, nom = saytNomi(url)) {
  const harf = () => yarat('b', {}, [...nom][0].toUpperCase())
  if (!kengaytma) return harf()
  const m = new URL(kengaytma.runtime.getURL('/_favicon/'))
  m.searchParams.set('pageUrl', url)
  m.searchParams.set('size', String(O))
  // Rasm tahlildan keyin qo‘yiladi: avval kvadratchali yoki ko‘rinmas holati lip etib o‘tmasin.
  const img = yarat('img', { alt: '', draggable: 'false' })
  tayyorla(m, img).then((globus) => { if (globus) img.replaceWith(harf()) }, () => { img.src = m.href })
  return img
}

const rasmOl = async (m) => (await fetch(m)).blob()
const matni = async (b) => new Uint8Array(await b.arrayBuffer()).join()
let globus = null

/** Hali kirilmagan saytda Chrome bir xil kulrang globus beradi: true qaytadi, o‘rniga nomining bosh harfi qo‘yiladi. */
async function tayyorla(m, img) {
  const yoq = new URL(m)
  yoq.searchParams.set('pageUrl', 'https://yoq.invalid/')
  const b = await rasmOl(m)
  if ((await matni(b)) === (await (globus ??= rasmOl(yoq).then(matni)))) return true
  const rasm = await createImageBitmap(b), g = new OffscreenCanvas(O, O).getContext('2d', { willReadFrequently: true })
  g.drawImage(rasm, 0, 0, O, O)
  const { och, asl } = ikonkaTahlili(g.getImageData(0, 0, O, O).data)
  if (och) img.dataset.och = och
  if (asl < O) {
    // Asl o‘lchamiga qaytarib, silliq kattalashtiriladi.
    const kichik = new OffscreenCanvas(asl, asl), k = kichik.getContext('2d'), c = yarat('canvas', { width: O, height: O }), s = c.getContext('2d')
    k.imageSmoothingEnabled = false
    k.drawImage(rasm, 0, 0, asl, asl)
    s.imageSmoothingQuality = 'high'
    s.drawImage(kichik, 0, 0, O, O)
    if (asl <= 16) img.dataset.mayda = ''
    img.src = c.toDataURL()
  } else img.src = m.href
  return false
}
