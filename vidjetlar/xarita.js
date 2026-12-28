// Xarita vidjeti: tanlangan shahar yoki hozirgi joy. Surat bir marta chizilib, keshda turadi: yangi varaqda qayta chizilmaydi.
import { harakatsiz } from '../harakat.js'
import { joyniTop } from '../joylashuv.js'
import { kutilsin, ochildimi } from '../ochilish.js'
import { t, til } from '../til.js'
import { xabarBer, yarat } from '../umumiy.js'
import { shaharYaroqli } from './ob-havo-manba.js'
import { standartShahar } from './ob-havo.js'
import { bolakOqi, bolaklar, BOLAK, koordinata, lotinNomi } from './xarita-manba.js'

const YAQINLIK = { uzoq: 8, orta: 10, yaqin: 13 }
/** eni, bo‘yi; nuqta — joy belgisi; xira — yozuv ostidagi loyqa qism: [boshlanishi, to‘liq bo‘lishi] ulushda. */
const JOYLASHUV = {
  kichik: { hajm: [164, 164], nuqta: [82, 64], yon: false, xira: [0.5, 0.78] },
  orta: { hajm: [340, 164], nuqta: [246, 78], yon: true, xira: [0.62, 0.36] },
  katta: { hajm: [340, 340], nuqta: [196, 134], yon: false, xira: [0.6, 0.8] },
}
/** toq — to‘q xarita, ustidagi yozuv oq bo‘ladi. */
const RANG = {
  yalpiz: { yer: '#F3F6F5', dala: '#D3F8DF', yashil: '#A6F4C2', suv: '#5FD0EE', bino: '#E4E9EE', mayda: '#C3D0EA', yol: '#8FA9DB', ozak: '#D9E4F8', matn: '#262C38', hoshiya: 'rgba(255,255,255,.86)', tus: ['#A4F6BE', '#2FE2DE'] },
  tun: { toq: true, yer: '#1A1E27', dala: '#1D2A2B', yashil: '#1E3B33', suv: '#12506C', bino: '#252B37', mayda: '#303D55', yol: '#5475B0', ozak: '#8FB0EA', matn: '#DCE3EF', hoshiya: 'rgba(16,19,26,.85)', tus: ['#12332E', '#0D4A60'] },
  kulrang: { yer: '#ECECEF', dala: '#E6E8E7', yashil: '#DADFDB', suv: '#BFC9D4', bino: '#E0E0E4', mayda: '#F8F8FA', yol: '#FFFFFF', ozak: '#E3E3E8', matn: '#33353D', hoshiya: 'rgba(255,255,255,.86)', tus: ['#EDEDF1', '#CBD3DD'] },
  qumrang: { yer: '#F8F0E4', dala: '#EFEBCB', yashil: '#D6E2B0', suv: '#94CBD2', bino: '#EFE2D0', mayda: '#EFDCC3', yol: '#E3A263', ozak: '#FBE3C4', matn: '#43331F', hoshiya: 'rgba(255,250,242,.88)', tus: ['#F9E3C2', '#F3BD86'] },
}
const QATLAMLAR = new Set(['landcover', 'landuse', 'park', 'water', 'waterway', 'building', 'transportation', 'place'])

/* ---------- Ma’lumot ---------- */
const SOZLAMA = { credentials: 'omit', referrerPolicy: 'no-referrer' }
const NASHR = 'yv-xarita-nashr'
let andoza = null
/** Bo‘lak manzili nashr sanasini o‘z ichiga oladi, u haftada bir yangilanadi. */
function andozaOl() {
  andoza ??= (async () => {
    try { const x = JSON.parse(localStorage.getItem(NASHR)); if (Date.now() - x.vaqt < 7 * 864e5 && x.url.startsWith('https://tiles.openfreemap.org/')) return x.url } catch { /* hali yo‘q */ }
    const r = await fetch('https://tiles.openfreemap.org/planet', { ...SOZLAMA, signal: AbortSignal.timeout(12_000) }), url = (await r.json()).tiles[0]
    if (!url.startsWith('https://tiles.openfreemap.org/')) throw new Error('begona manzil')
    localStorage.setItem(NASHR, JSON.stringify({ vaqt: Date.now(), url }))
    return url
  })()
  andoza.catch(() => { andoza = null })
  return andoza
}
const oqilgan = new Map() // galereyada bir necha variant bitta bo‘lakni ishlatadi
function bolakOl(z, x, y) {
  const k = `${z}/${x}/${y}`
  if (!oqilgan.has(k)) {
    const p = andozaOl().then((u) => fetch(u.replace('{z}', z).replace('{x}', x).replace('{y}', y), { ...SOZLAMA, signal: AbortSignal.timeout(15_000) })).then(async (r) => {
      if (r.status === 204 || r.status === 404) return {}
      if (!r.ok) throw new Error(String(r.status))
      return bolakOqi(new Uint8Array(await r.arrayBuffer()), QATLAMLAR)
    })
    p.catch(() => oqilgan.delete(k))
    oqilgan.set(k, p)
    if (oqilgan.size > 16) oqilgan.delete(oqilgan.keys().next().value)
  }
  return oqilgan.get(k)
}

/* ---------- Chizish ---------- */
const YOL = { motorway: 3, trunk: 2.6, primary: 1.9, secondary: 1.3, tertiary: 0.9, minor: 0.6, service: 0.4 }
const tartibi = { city: 0, town: 1, suburb: 2, village: 3, neighbourhood: 4, quarter: 4 }

async function chiz({ joy, olcham, yaqinlik, uslub, nomlar }) {
  const { hajm: [w, h], nuqta, yon, xira } = JOYLASHUV[olcham], z = YAQINLIK[yaqinlik], c = RANG[uslub], K = 2
  const joylar = bolaklar(joy, z, [w, h], nuqta)
  const malumot = await Promise.all(joylar.map((b) => bolakOl(z, b.x, b.y)))
  await document.fonts.load('600 12px "DM Sans"')
  const rasm = new OffscreenCanvas(w * K, h * K), g = rasm.getContext('2d')
  g.scale(K, K)
  g.fillStyle = c.yer
  g.fillRect(0, 0, w, h)
  g.lineJoin = g.lineCap = 'round'
  const yozuvlar = []
  joylar.forEach(({ chap, tepa }, i) => {
    const m = malumot[i]
    const iz = (f) => { for (const q of f.shakl()) { q.forEach(([x, y], n) => (n ? g.lineTo(x * BOLAK, y * BOLAK) : g.moveTo(x * BOLAK, y * BOLAK))); if (q.yopiq) g.closePath() } }
    const boya = (qatlam, rang) => { for (const f of m[qatlam] ?? []) { const r = f.tur === 3 && rang(f.x); if (r) { g.fillStyle = r; g.beginPath(); iz(f); g.fill('evenodd') } } }
    g.save()
    g.translate(chap, tepa)
    g.beginPath(); g.rect(0, 0, BOLAK, BOLAK); g.clip()
    boya('landcover', (x) => ({ wood: c.yashil, grass: c.yashil, wetland: c.yashil, farmland: c.dala })[x.class])
    boya('landuse', (x) => (['cemetery', 'stadium', 'pitch', 'garages'].includes(x.class) ? c.dala : null))
    boya('park', () => c.yashil)
    boya('water', () => c.suv)
    g.strokeStyle = c.suv
    for (const f of m.waterway ?? []) { g.lineWidth = f.x.class === 'river' ? 1.6 : 0.8; g.beginPath(); iz(f); g.stroke() }
    if (z >= 13) boya('building', () => c.bino)
    // Bir turdagi yo‘llar bitta chiziqda: minglab alohida stroke() sekin.
    const kat = z >= 13 ? 1.9 : z >= 10 ? 1 : 0.8, tur = (x) => (m.transportation ?? []).filter((f) => f.tur === 2 && f.x.class === x)
    const chizYol = (x, rang, e) => { g.strokeStyle = rang; g.lineWidth = e * kat; g.beginPath(); for (const f of tur(x)) iz(f); g.stroke() }
    for (const [x, e] of Object.entries(YOL).reverse()) chizYol(x, e < 1.2 ? c.mayda : c.yol, e)
    for (const x of ['trunk', 'motorway']) chizYol(x, c.ozak, 0.9)
    g.restore()
    if (nomlar) for (const f of m.place ?? []) {
      const nom = f.x.class in tartibi && lotinNomi(f.x, til), [n] = nom ? f.shakl()[0] ?? [] : []
      if (n) yozuvlar.push({ nom, daraja: tartibi[f.x.class], ichki: f.x.rank ?? 99, x: chap + n[0] * BOLAK, y: tepa + n[1] * BOLAK })
    }
  })
  // Nomlar bir-birini va joy belgisini yopmaydi: muhimi oldin joylashadi.
  const band = [[nuqta[0] - 26, nuqta[1] - 26, 52, 52]]
  g.textAlign = 'center'; g.textBaseline = 'middle'
  let soni = 0
  for (const y of yozuvlar.sort((a, b) => a.daraja - b.daraja || a.ichki - b.ichki)) {
    if (soni >= (olcham === 'kichik' ? 4 : 11)) break
    const katta = y.daraja === 0
    g.font = `${katta ? 700 : 500} ${katta ? 12.5 : 10}px "DM Sans"`
    const e = g.measureText(y.nom).width, q = [y.x - e / 2 - 5, y.y - 9, e + 10, 18]
    if (q[0] < 12 || q[0] + q[2] > w - 12 || q[1] < 12 || q[1] + q[3] > h - 12 || (yon ? q[0] < w * 0.56 : q[1] > h * 0.66) || band.some((b) => q[0] < b[0] + b[2] && b[0] < q[0] + q[2] && q[1] < b[1] + b[3] && b[1] < q[1] + q[3])) continue
    band.push(q); soni++
    g.strokeStyle = c.hoshiya; g.lineWidth = 3; g.strokeText(y.nom, y.x, y.y)
    g.fillStyle = c.matn; g.fillText(y.nom, y.x, y.y)
  }
  // Yozuv osti: xaritaning loyqa, bo‘yalgan nusxasi. Suratga singdiriladi, shuning uchun ekranda jonli blur yo‘q.
  // Chorak o‘lchamda: natijasi bir xil, blur esa o‘n barobar yengil.
  const loyqa = new OffscreenCanvas(w / 2, h / 2), l = loyqa.getContext('2d')
  l.filter = 'blur(7.5px)'
  l.drawImage(rasm, -10, -10, w / 2 + 20, h / 2 + 20)
  l.filter = 'none'
  l.scale(0.5, 0.5)
  const dog = (x, y, r, rang, kuch) => { const d = l.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, rang); d.addColorStop(1, `${rang}00`); l.globalAlpha = kuch; l.fillStyle = d; l.fillRect(0, 0, w, h); l.globalAlpha = 1 }
  l.globalAlpha = 0.62; l.fillStyle = c.tus[0]; l.fillRect(0, 0, w, h); l.globalAlpha = 1
  dog(w * (yon ? 0.02 : 0.24), h, Math.max(w, h) * 0.42, c.tus[1], 0.85)
  l.globalCompositeOperation = 'destination-in'
  const o = yon ? l.createLinearGradient(w * xira[0], 0, w * xira[1], 0) : l.createLinearGradient(0, h * xira[0], 0, h * xira[1])
  o.addColorStop(0, 'rgba(0,0,0,0)'); o.addColorStop(0.5, 'rgba(0,0,0,.62)'); o.addColorStop(1, '#000')
  l.fillStyle = o; l.fillRect(0, 0, w, h)
  g.drawImage(loyqa, 0, 0, w, h)
  return rasm.convertToBlob({ type: 'image/webp', quality: 0.9 })
}

/* ---------- Tayyor suratlar keshi ---------- */
const OMBOR = 'xarita-3', KOP = 40
let navbat = Promise.resolve()
const kadr = () => new Promise((r) => setTimeout(r, 0))
async function suratOl(x) {
  // Cache faqat http(s) kalit oladi; manzil hech qachon so‘ralmaydi.
  const kalit = `https://xarita.invalid/?${new URLSearchParams({ lat: x.joy.lat.toFixed(3), lon: x.joy.lon.toFixed(3), o: x.olcham, z: x.yaqinlik, u: x.uslub, n: x.nomlar, til })}`
  const ombor = await caches.open(OMBOR).catch(() => null), bor = await ombor?.match(kalit)
  if (bor) return bor.blob()
  x.keshdaYoq?.()
  // Navbat bilan: galereyadagi bir necha xarita birga chizilib, oynani qotirmasin.
  const ish = navbat.then(kadr).then(() => chiz(x))
  navbat = ish.catch(() => {})
  const blob = await ish
  if (ombor) (async () => { await ombor.put(kalit, new Response(blob)); const k = await ombor.keys(); await Promise.all(k.slice(0, Math.max(0, k.length - KOP)).map((s) => ombor.delete(s))) })().catch(() => {})
  return blob
}

/** Nuqtaga eng yaqin shahar yoki tuman nomi; xarita bo‘lagining o‘zidan olinadi, koordinata boshqa xizmatga yuborilmaydi. */
async function joyNomi(joy) {
  const z = 10, km = (40075 * Math.cos((joy.lat * Math.PI) / 180)) / (BOLAK * 2 ** z), topildi = []
  const joylar = bolaklar(joy, z, [BOLAK, BOLAK], [BOLAK / 2, BOLAK / 2]), malumot = await Promise.all(joylar.map((b) => bolakOl(z, b.x, b.y)))
  joylar.forEach(({ chap, tepa }, i) => { for (const f of malumot[i].place ?? []) {
    const nom = f.x.class in tartibi && lotinNomi(f.x, til), n = nom && f.shakl()[0]?.[0]
    if (n) topildi.push({ nom, shahar: tartibi[f.x.class] < 2, uzoq: Math.hypot(chap + (n[0] - 0.5) * BOLAK, tepa + (n[1] - 0.5) * BOLAK) * km })
  } })
  topildi.sort((a, b) => a.uzoq - b.uzoq)
  // Yaqin atrofda shahar bo‘lsa o‘sha: mahalla nomi ko‘pchilikka tanish emas.
  return (topildi.find((x) => x.shahar && x.uzoq < 12) ?? topildi.find((x) => x.uzoq < 25))?.nom ?? null
}
/** Hozirgi joy, vidjet sozlamasiga yoziladigan ko‘rinishda. */
export async function hozirgiJoy() {
  const { lat, lon, aniqlik } = await joyniTop()
  return { shahar: await nuqtaJoyi({ lat, lon }), aniqlik }
}
/** Nuqtaning vidjetda yoziladigan ko‘rinishi: nomi xaritadan. */
export const nuqtaJoyi = async (joy) => ({ nom: (await joyNomi(joy).catch(() => null)) ?? t('Belgilangan joy'), ...joy, aniq: true })
export const aniqlikMatni = (m) => (m >= 1000 ? t('Joyingiz topildi, aniqligi taxminan {0} km', Math.round(m / 1000)) : t('Joyingiz topildi, aniqligi taxminan {0} m', Math.max(10, Math.round(m / 10) * 10)))
export const NISHON = 'M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M12 5.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM12 10.300a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400Z'

/* ---------- Vidjet ---------- */
const NS = 'http://www.w3.org/2000/svg'
function belgi(viewBox, sinf, ...yollar) {
  const s = document.createElementNS(NS, 'svg')
  for (const [k, v] of Object.entries({ viewBox, class: sinf, 'aria-hidden': 'true' })) s.setAttribute(k, v)
  for (const [teg, x] of yollar) { const p = document.createElementNS(NS, teg); for (const [k, v] of Object.entries(x)) p.setAttribute(k, v); s.append(p) }
  return s
}

const xaritaVidjeti = {
  id: 'xarita',
  nom: t('Xarita'),
  olchamlar: ['katta', 'orta', 'kichik'],
  boshla(ota, muhit) {
    const { olcham, sozlama: s } = muhit, { nuqta } = JOYLASHUV[olcham]
    let joy = s.shahar ? shaharYaroqli(s.shahar) : null, tugadi = false, manzil = null, chizilgan = '', urinish = 0, taymer = 0
    const nom = yarat('b', { class: 'xarita-nom' }), ikkinchi = yarat('span', { class: 'xarita-koordinata' }), xabar = yarat('p', { class: 'xarita-xabar', role: 'status' })
    const ulash = yarat('button', { type: 'button', class: 'xarita-ulash', 'aria-label': t('Joy havolasini nusxalash'), title: t('Joy havolasini nusxalash'), onclick: () => {
      navigator.clipboard.writeText(`https://www.google.com/maps/search/?api=1&query=${joy.lat},${joy.lon}`).then(() => xabarBer(t('Joy havolasi nusxalandi')), () => xabarBer(t('Nusxalab bo‘lmadi')))
    } }, belgi('0 0 24 24', 'xarita-chiziq', ['path', { d: 'M12 14.500V4M8 7.500 12 3.500l4 4M4.500 13v4a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-4' }]))
    ulash.hidden = true
    const topish = yarat('button', { type: 'button', class: 'xarita-topish', 'aria-label': t('Joyimni aniqlash'), title: t('Joyimni aniqlash'), onclick: async () => {
      if (topish.ariaBusy === 'true') return
      topish.ariaBusy = 'true'
      xabarBer(t('Joyingiz aniqlanmoqda. Birinchi marta yarim daqiqagacha cho‘zilishi mumkin'))
      try {
        const { shahar, aniqlik } = await hozirgiJoy()
        if (tugadi) return
        joy = shaharYaroqli(shahar)
        muhit.sozlamaQoy('shahar', shahar)
        yozuv()
        xabarBer(aniqlikMatni(aniqlik))
      } catch (e) { if (!tugadi) xabarBer(e.message) } finally { topish.ariaBusy = 'false' }
    } }, belgi('0 0 24 24', 'xarita-chiziq', ['path', { d: NISHON }]))
    const karta = yarat('div', { class: 'xarita-karta', 'data-olcham': olcham },
      yarat('div', { class: 'xarita-joy', style: `left:${nuqta[0] - 10}px;top:${nuqta[1] - 10}px`, 'aria-hidden': 'true' }, yarat('i'), belgi('0 0 28 32', 'xarita-nina', ['path', { class: 'xarita-nina-tana', d: 'M14 1.500a12.500 12.500 0 0 1 12.500 12.500c0 6.500-5.500 11-10.800 15.700a2.600 2.600 0 0 1-3.400 0C7 25 1.500 20.500 1.500 14A12.500 12.500 0 0 1 14 1.500Z' }], ['circle', { cx: 14, cy: 14, r: 5.2, fill: '#fff' }])),
      yarat('div', { class: 'xarita-yozuv' }, yarat('span', { class: 'xarita-ust' }, t('Joylashuv')), nom, yarat('span', { class: 'xarita-past' }, belgi('0 0 24 24', 'xarita-oq', ['path', { d: 'M20.600 3.400 3.800 10.300c-1.300.500-1.200 2.400.100 2.700l6 1.500 1.500 6c.300 1.300 2.200 1.400 2.700.100L21 3.800Z' }]), ikkinchi)),
      olcham === 'kichik' ? null : ulash, topish, xabar, yarat('small', { class: 'xarita-manba', title: 'OpenFreeMap © OpenMapTiles, OpenStreetMap' }, olcham === 'kichik' ? '© OpenStreetMap' : '© OpenMapTiles © OpenStreetMap'))
    ota.append(karta)

    /** “Avto”: vidjet materiali va mavzudan kelib chiqib kunduzgi yoki tungi xarita. */
    const uslub = () => {
      if (s.uslub !== 'avto') return s.uslub
      const m = karta.closest('.vidjet-qobiq')?.dataset.material
      return m === 'oq' ? 'yalpiz' : m === 'qora' || m === 'rangli' || document.documentElement.dataset.kt === 'dark' ? 'tun' : 'yalpiz'
    }
    async function yangila(keshdaYoq) {
      if (tugadi || !joy) return
      const u = uslub(), k = `${u}|${joy.lat}|${joy.lon}`
      if (k === chizilgan) return
      chizilgan = k
      karta.toggleAttribute('data-toq', Boolean(RANG[u].toq))
      karta.style.backgroundColor = RANG[u].yer
      xabar.textContent = ''
      try {
        const m = URL.createObjectURL(await suratOl({ joy, olcham, yaqinlik: s.yaqinlik, uslub: u, nomlar: s.nomlar, keshdaYoq })), r = new Image()
        r.src = m
        await r.decode()
        if (tugadi || chizilgan !== k) { URL.revokeObjectURL(m); return }
        karta.style.backgroundImage = `url(${m})`
        if (manzil) URL.revokeObjectURL(manzil)
        else if (ochildimi() && !harakatsiz()) karta.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' })
        manzil = m
        karta.dataset.tayyor = ''
        urinish = 0
      } catch {
        if (tugadi || chizilgan !== k) return
        chizilgan = ''
        xabar.textContent = t('Xarita yuklanmadi')
        // Sekin tarmoqda birinchi so‘rov tushib qoladi: oralig‘i uzayib boradigan uchta urinish, keyin internet qaytishini kutadi.
        if (urinish < 3) taymer = setTimeout(() => yangila(), 3000 * 2 ** urinish++)
      }
    }
    async function boshla() {
      if (!joy) { const x = await standartShahar(); joy ??= x }
      // Kutayotganda joy tugma bilan topilgan bo‘lishi mumkin.
      if (!tugadi) yozuv()
    }
    function yozuv() {
      if (!joy) { nom.textContent = t('Shahar tanlanmagan'); return }
      nom.textContent = t(joy.nom)
      ikkinchi.textContent = koordinata(joy)
      ikkinchi.parentElement.hidden = !s.koordinata
      ulash.hidden = false
      // Tayyor surat ochilishda kutiladi; hali chizilmagani (tarmoqdan keladi) sahifani ushlab turmaydi.
      kutilsin(new Promise((ha) => { yangila(ha).then(ha) }))
    }
    const internet = () => yangila()
    boshla()
    // Mavzu yoki material almashsa boshqa surat kerak; internet qaytsa yuklanmagani qayta uriniladi.
    const kuzatuvchi = new MutationObserver(() => yangila())
    kuzatuvchi.observe(document.documentElement, { attributeFilter: ['data-kt'] })
    const qobiq = karta.closest('.vidjet-qobiq')
    if (qobiq) kuzatuvchi.observe(qobiq, { attributeFilter: ['data-material'] })
    addEventListener('online', internet)
    return () => { tugadi = true; clearTimeout(taymer); kuzatuvchi.disconnect(); removeEventListener('online', internet); if (manzil) URL.revokeObjectURL(manzil); ota.replaceChildren() }
  },
}
export default xaritaVidjeti
