// Xarita vidjetining DOM’siz qismi: koordinata hisobi va vektor bo‘lakni (Mapbox Vector Tile) o‘qish. Node testida ham ishlaydi.
// Manba: OpenFreeMap (kalitsiz, tijoratda ham mumkin). So‘rovda faqat bo‘lak raqami ketadi, aniq nuqta emas.

/** Bitta bo‘lakning ekrandagi o‘lchami. */
export const BOLAK = 512

/** Web Mercator: nuqtaning shu yaqinlikdagi umumiy piksel joyi. */
export function tekis({ lat, lon }, z) {
  const n = BOLAK * 2 ** z, s = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180)
  return [((lon + 180) / 360) * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]
}

/** Suratni qoplaydigan bo‘laklar: { x, y } — manzili, { chap, tepa } — suratdagi joyi. nuqta — joy suratning qayerida turishi. */
export function bolaklar(joy, z, [w, h], [nx, ny]) {
  const [X, Y] = tekis(joy, z), x0 = X - nx, y0 = Y - ny, n = 2 ** z, r = []
  for (let y = Math.floor(y0 / BOLAK); y * BOLAK < y0 + h; y++) for (let x = Math.floor(x0 / BOLAK); x * BOLAK < x0 + w; x++) {
    // Yer sharining sharqi g‘arbiga ulanadi, qutblarda esa bo‘lak yo‘q.
    if (y >= 0 && y < n) r.push({ x: ((x % n) + n) % n, y, chap: x * BOLAK - x0, tepa: y * BOLAK - y0 })
  }
  return r
}

export const koordinata = ({ lat, lon }) => `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'W' : 'E'}`

/** Yozilgan koordinata (“39.89, 66.27”) yoki xarita havolasidagi nuqta; bo‘lmasa null. */
export function nuqtaOqi(matn) {
  const s = '(-?\\d{1,3}(?:\\.\\d+)?)'
  // Google havolasida @ — ekran markazi, !3d…!4d — tanlangan joyning o‘zi: avval shunisi.
  for (const q of [`^\\s*${s}\\s*[,;\\s]\\s*${s}\\s*$`, `!3d${s}!4d${s}`, `[?&](?:q|query|ll|destination)=${s}(?:,|%2C)(?:\\s|\\+|%20)*${s}`, `@${s},${s}`, `#map=\\d+/${s}/${s}`]) {
    const m = matn.match(new RegExp(q, 'i'))
    if (m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) return { lat: +(+m[1]).toFixed(5), lon: +(+m[2]).toFixed(5) }
  }
  return null
}

/* ---------- Protobuf ---------- */
function oquvchi(b, i = 0, oxiri = b.length) {
  const son = () => { let r = 0, k = 1, x; do { x = b[i++]; r += (x & 127) * k; k *= 128 } while (x > 127); return r }
  return {
    bormi: () => i < oxiri, son,
    /** Maydon raqami va turi. */
    bosh: () => { const x = son(); return [Math.floor(x / 8), x & 7] },
    ichi: () => { const n = son(), a = i; i += n; return [a, i] },
    otkaz(tur) { if (tur === 0) son(); else if (tur === 1) i += 8; else if (tur === 2) i += son(); else i += 4 },
    kasr(n) { const v = new DataView(b.buffer, b.byteOffset + i, n); i += n; return n === 4 ? v.getFloat32(0, true) : v.getFloat64(0, true) },
  }
}
const ishorali = (n) => (n % 2 ? -(n + 1) / 2 : n / 2)
const matn = new TextDecoder()

function qiymat(b, a, o) {
  const p = oquvchi(b, a, o)
  let q = null
  while (p.bormi()) {
    const [m, tur] = p.bosh()
    if (m === 1) q = matn.decode(b.subarray(...p.ichi()))
    else if (m === 2) q = p.kasr(4)
    else if (m === 3) q = p.kasr(8)
    else if (m === 6) q = ishorali(p.son())
    else if (m === 7) q = p.son() === 1
    else if (tur === 0) q = p.son()
    else p.otkaz(tur)
  }
  return q
}

/** Shakl: nuqtalar qatorlari, bo‘lak o‘lchamiga (0..1) keltirilgan. */
function shakl(b, a, o, kenglik) {
  const p = oquvchi(b, a, o), r = []
  let x = 0, y = 0, q = null
  while (p.bormi()) {
    const buyruq = p.son(), tur = buyruq & 7
    if (tur === 7) { if (q) q.yopiq = true; continue }
    for (let n = Math.floor(buyruq / 8); n > 0; n--) {
      x += ishorali(p.son()); y += ishorali(p.son())
      if (tur === 1) r.push(q = [])
      q?.push([x / kenglik, y / kenglik])
    }
  }
  return r
}

/**
 * Vektor bo‘lak → qatlamlar. Faqat keraklisi o‘qiladi, shakllar esa so‘ralganda ochiladi.
 * @param {Uint8Array} b
 * @param {Set<string>} kerak
 * @returns {Record<string, { tur: number, x: Record<string, any>, shakl: () => any[] }[]>}
 */
export function bolakOqi(b, kerak) {
  const natija = {}, p = oquvchi(b)
  while (p.bormi()) {
    const [m, tur] = p.bosh()
    if (m !== 3 || tur !== 2) { p.otkaz(tur); continue }
    const [a, o] = p.ichi(), q = oquvchi(b, a, o), kalitlar = [], qiymatlar = [], xom = []
    let nom = '', kenglik = 4096
    while (q.bormi()) {
      const [k, kt] = q.bosh()
      if (k === 1) nom = matn.decode(b.subarray(...q.ichi()))
      else if (k === 2) xom.push(q.ichi())
      else if (k === 3) kalitlar.push(matn.decode(b.subarray(...q.ichi())))
      else if (k === 4) qiymatlar.push(q.ichi())
      else if (k === 5) kenglik = q.son()
      else q.otkaz(kt)
    }
    if (!kerak.has(nom)) continue
    natija[nom] = xom.map(([fa, fo]) => {
      const f = oquvchi(b, fa, fo), x = {}
      let ftur = 0, g = [0, 0]
      while (f.bormi()) {
        const [k, kt] = f.bosh()
        if (k === 2) { const [ta, to] = f.ichi(), t = oquvchi(b, ta, to); while (t.bormi()) { const kalit = kalitlar[t.son()], j = qiymatlar[t.son()]; if (j) x[kalit] = qiymat(b, ...j) } }
        else if (k === 3) ftur = f.son()
        else if (k === 4) g = f.ichi()
        else f.otkaz(kt)
      }
      return { tur: ftur, x, shakl: () => shakl(b, ...g, kenglik) }
    })
  }
  return natija
}

/** Joy nomi: kirill va boshqa yozuvlar ko‘rinmasin, lotinchasi bo‘lmasa yozilmaydi. O‘ va G‘ belgisi bir xil bo‘ladi. */
export const lotinNomi = (x, til) => [x[`name:${til}`], x['name:latin'], x['name:en'], x.name].find((n) => typeof n === 'string' && n && /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}\p{M}\p{Lm}\p{Sk}]+$/u.test(n))?.replace(/([OoGg])['`\u2019\u02bb\u02bc]/g, til === 'uz' ? '$1‘' : '$&') ?? null
