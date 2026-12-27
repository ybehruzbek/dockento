// Pochta: hisoblar ro‘yxati, yangi xatlarni olish va kesh. Yuqori qismi DOM’siz va brauzersiz, Node testida ham ishlaydi.
// Gmail o‘qilmaganlar ro‘yxatini o‘zi beradi (xizmat.js). Boshqa saytlarda umumiy yo‘l yo‘q: ochiq varag‘ining nomidagi son o‘qiladi.
import { yangiId } from '../saytlar.js'
import { t } from '../til.js'
import { kengaytma, oqi, saqla } from '../umumiy.js'

/** @typedef {{ kimdan: string, mavzu: string, vaqt: number, url: string }} Xat */
/** @typedef {{ id: string, nom: string, url: string, gmail?: string }} Hisob gmail — hisob manzili; hali kirilmagan bo‘lsa bo‘sh matn */

const GMAIL = 'mail.google.com', ENG_KOP = 12
const http = (u) => typeof u === 'string' && /^https?:/i.test(u) && URL.canParse(u)
export const gmailmi = (url) => new URL(url).hostname === GMAIL
export const gmailURL = (n) => `https://${GMAIL}/mail/u/${n}/`
const gmailRaqami = (url) => +(/\/mail\/u\/(\d{1,2})\//.exec(url)?.[1] ?? 0)

/** Xotira yoki zaxiradan kelgan ro‘yxat: begona bo‘lishi mumkin, javascript: manzil o‘tmaydi. */
export function hisoblarTozala(x) {
  if (!Array.isArray(x)) return []
  const bor = new Set()
  return x.filter((h) => h && typeof h.id === 'string' && !bor.has(h.id) && typeof h.nom === 'string' && http(h.url) && bor.add(h.id)).slice(0, ENG_KOP)
    .map((h) => ({ id: h.id, nom: h.nom.slice(0, 80), url: h.url, ...(gmailmi(h.url) && { gmail: typeof h.gmail === 'string' ? h.gmail : '' }) }))
}

const BELGI = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const yech = (s) => s.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (asl, o, x, n) => {
  if (n) return BELGI[n] ?? asl
  const k = o ? +o : parseInt(x, 16)
  return k > 0 && k <= 0x10FFFF ? String.fromCodePoint(k) : ''
}).replace(/\s+/g, ' ').trim()
const teg = (s, n) => yech(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`).exec(s)?.[1] ?? '')

/** Gmail’ning Atom javobi → hisob manzili, o‘qilmaganlar soni va oxirgi xatlar. Boshqa narsa kelsa (masalan kirish sahifasi) null. */
export function atomOqi(matn) {
  if (!/<feed[\s>]/.test(matn)) return null
  const [bosh, ...yozuvlar] = matn.split(/<entry(?:\s[^>]*)?>/), soni = +teg(bosh, 'fullcount')
  if (!/<fullcount>/.test(bosh) || !Number.isInteger(soni)) return null
  return {
    manzil: /[^\s<>]+@[^\s<>]+/.exec(teg(bosh, 'title'))?.[0].toLowerCase() ?? '',
    soni,
    xatlar: yozuvlar.map((y) => {
      const url = yech(/<link\s[^>]*href="([^"]*)"/.exec(y)?.[1] ?? '').replace(/^http:/, 'https:'), kim = /<author>([\s\S]*?)<\/author>/.exec(y)?.[1] ?? ''
      return { kimdan: teg(kim, 'name') || teg(kim, 'email'), mavzu: teg(y, 'title'), vaqt: Date.parse(teg(y, 'issued')) || 0, url }
    }).filter((x) => http(x.url) && gmailmi(x.url)),
  }
}

/** Varaq nomidagi o‘qilmaganlar soni: “(3) Kiruvchi”, “Inbox (3) - …”, “3 · Kiruvchi”. Son bo‘lmasa null. */
export function sarlavhaSoni(nom) {
  const m = /[([](\d{1,5})\+?[)\]]/.exec(nom ?? '') ?? /^\s*(\d{1,5})\s*[·•|]/.exec(nom ?? '')
  return m ? +m[1] : null
}

/**
 * Ikonkadagi son: { n, kop }. Gmail’ning soni eski o‘qilmaganlarni ham, Reklama va Ijtimoiy bo‘limlarini ham qo‘shadi. Shuning uchun odatda faqat pochta
 * oxirgi ochilganidan (`korildi`) keyin kelgani sanaladi. Gmail oxirgi 20 xatni beradi: hammasi yangi bo‘lsa, undan ko‘p ham bo‘lishi mumkin.
 */
export function yangiSoni(k, korildi, hammasi = false) {
  if (typeof k?.soni !== 'number') return { n: null, kop: false }
  if (hammasi || !korildi || k.holat === 'havola') return { n: k.soni, kop: false }
  const n = k.xatlar.filter((x) => x.vaqt > korildi).length
  return { n, kop: n > 0 && n === k.xatlar.length && k.soni > n }
}

/** Hamma hisobning xatlari bitta ro‘yxatda, yangisi tepada. */
export const hammaXatlar = (hisoblar, kesh) => hisoblar.flatMap((h) => (kesh[h.id]?.xatlar ?? []).map((x) => ({ ...x, hisob: h }))).sort((a, b) => b.vaqt - a.vaqt)

/** Bugungi xatga soat, eskisiga sana. */
export function xatVaqti(vaqt, hozir, h12) {
  if (!vaqt) return ''
  const d = new Date(vaqt), ikki = (n) => String(n).padStart(2, '0')
  if (d.toDateString() !== new Date(hozir).toDateString()) return `${ikki(d.getDate())}.${ikki(d.getMonth() + 1)}`
  return h12 ? `${d.getHours() % 12 || 12}:${ikki(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}` : `${ikki(d.getHours())}:${ikki(d.getMinutes())}`
}

/* ---------- Saqlash ---------- */
export const POCHTA_KALITI = 'yv-pochta'
const KESH = 'yv-pochta-kesh', YANGILASH_MS = 60_000
export const hisoblarOl = () => hisoblarTozala(oqi(POCHTA_KALITI, []))
/** { [id]: { vaqt, holat, soni, xatlar, raqamli } }; holat: bor, havola, ruxsatsiz, kirilmagan, xato. */
export const keshOl = () => { const k = oqi(KESH, {}); return k && typeof k === 'object' ? k : {} }

const KORILDI = 'yv-pochta-korildi'
/** { [id]: vaqt } — Gmail oxirgi marta qachon ochilgan. */
export const korildiOl = () => { const k = oqi(KORILDI, {}); return k && typeof k === 'object' ? k : {} }
export function korildiQoy(id, vaqt = Date.now()) {
  const k = korildiOl()
  if (k[id] >= vaqt) return
  saqla(KORILDI, { ...k, [id]: vaqt })
  xabarla()
}

const kuzatuvchilar = new Set()
const xabarla = () => { for (const fn of kuzatuvchilar) fn() }
const keshQoy = (k) => { saqla(KESH, k); xabarla() }

const royxatKuzatuvchilari = new Set()
/** Hisob qo‘shilganda yoki olib tashlanganda: fn(oldingi hisoblar id’lari). */
export const hisoblarOzgarsa = (fn) => { royxatKuzatuvchilari.add(fn) }

export function hisoblarQoy(x) {
  const eski = hisoblarOl().map((h) => h.id), toza = hisoblarTozala(x), bor = new Set(toza.map((h) => h.id))
  saqla(POCHTA_KALITI, toza)
  // Olib tashlangan hisobning xatlari kompyuterda qolmasin.
  keshQoy(Object.fromEntries(Object.entries(keshOl()).filter(([id]) => bor.has(id))))
  for (const fn of royxatKuzatuvchilari) fn(eski)
  void yangila(true)
}

/* ---------- Ruxsat ---------- */
/** Match pattern port qabul qilmaydi, portsizi esa hamma portga mos keladi. */
const naqsh = (url) => { const u = new URL(url); return `${u.protocol}//${u.hostname}/*` }
const ruxsatBormi = async (url) => { try { return Boolean(await kengaytma?.permissions.contains({ origins: [naqsh(url)] })) } catch { return false } }
/** Faqat bosish hodisasi ichida, `await` dan oldin chaqiriladi. */
export async function pochtagaRuxsat(...manzillar) {
  try { return Boolean(await kengaytma?.permissions.request({ origins: [...new Set(manzillar.map(naqsh))] })) } catch { return false }
}

/* ---------- Olish ---------- */
async function gmailOl(n) {
  const r = await kengaytma.runtime.sendMessage({ tur: 'gmail', n }).catch(() => null)
  return { kod: r?.kod ?? 0, malumot: r?.kod === 200 ? atomOqi(r.matn) : null }
}
/** Chrome’da ochiq turgan hamma Gmail hisobi. Yo‘q raqamda Gmail birinchisini qaytarishi mumkin: takrorida to‘xtaydi. */
async function gmaillar() {
  const topildi = new Map()
  for (let n = 0; n < 10; n++) {
    const { malumot } = await gmailOl(n)
    if (!malumot?.manzil || topildi.has(malumot.manzil)) break
    topildi.set(malumot.manzil, { n, malumot })
  }
  return topildi
}

/** Yangi topilgan Gmail hisoblarini qo‘shadi; hech biri ochiq bo‘lmasa bitta bo‘sh yozuv turadi, kirilgach o‘zi to‘ladi. Qo‘shilgan soni. */
export async function gmailQosh(nom = '') {
  const hisoblar = hisoblarOl(), bor = new Set(hisoblar.map((h) => h.gmail)), topildi = await ruxsatBormi(gmailURL(0)) ? await gmaillar() : new Map()
  const yangilar = [...topildi].filter(([m]) => !bor.has(m)).map(([m, { n }]) => ({ id: yangiId(), nom: m, url: gmailURL(n), gmail: m }))
  if (!topildi.size && !hisoblar.some((h) => 'gmail' in h)) yangilar.push({ id: yangiId(), nom: 'Gmail', url: gmailURL(0), gmail: '' })
  if (nom && yangilar.length === 1) yangilar[0].nom = nom
  if (yangilar.length) hisoblarQoy([...hisoblar, ...yangilar])
  return yangilar.length
}

async function saytniOl(h, eski) {
  const varaqlar = await kengaytma.tabs.query({ url: naqsh(h.url) }).catch(() => [])
  const sonlar = varaqlar.map((v) => sarlavhaSoni(v.title)).filter((n) => n !== null), raqamli = Boolean(eski?.raqamli || sonlar.length)
  // Nomda son yo‘qligi “xat yo‘q” degani emas: sayt uni umuman yozmasligi mumkin. Oldin yozgan bo‘lsa, demak nol.
  return { holat: 'havola', soni: sonlar.length ? Math.max(...sonlar) : varaqlar.length && raqamli ? 0 : null, xatlar: [], raqamli }
}

let ketmoqda = null
/** Hamma hisobni yangilaydi. Boshqa varaq yaqinda yangilagan bo‘lsa, Gmail qayta so‘ralmaydi. */
export function yangila(majbur = false) {
  if (!kengaytma) return Promise.resolve()
  if (ketmoqda) return majbur ? ketmoqda.then(() => yangila(true)) : ketmoqda
  const ish = async () => {
    const hisoblar = hisoblarOl(), kesh = keshOl(), natija = {}, hozir = Date.now()
    let hammasi = null, nomlandi = false
    for (const h of hisoblar) {
      const eski = kesh[h.id]
      if (!(await ruxsatBormi(h.url))) { natija[h.id] = { vaqt: hozir, holat: 'ruxsatsiz', soni: null, xatlar: [] }; continue }
      if (!('gmail' in h)) { natija[h.id] = { vaqt: hozir, ...await saytniOl(h, eski) }; continue }
      // Birinchi marta: shu paytgacha yig‘ilgani yangi emas. Gmail Dockento’siz ochilgan bo‘lsa, varag‘idan bilinadi.
      if (!korildiOl()[h.id]) korildiQoy(h.id, hozir)
      const varaqlar = await kengaytma.tabs.query({ url: `${h.url}*` }).catch(() => [])
      for (const v of varaqlar) if (v.lastAccessed) korildiQoy(h.id, v.lastAccessed)
      if (!majbur && eski && hozir - eski.vaqt < YANGILASH_MS - 5000) { natija[h.id] = eski; continue }
      let { kod, malumot } = await gmailOl(gmailRaqami(h.url))
      // Hisoblar tartibi o‘zgargan: raqam emas, manzil bo‘yicha qayta topiladi.
      if (malumot && h.gmail && malumot.manzil !== h.gmail) {
        hammasi ??= await gmaillar()
        const top = hammasi.get(h.gmail)
        malumot = top?.malumot ?? null
        kod = top ? 200 : 401
        if (top) { h.url = gmailURL(top.n); nomlandi = true }
      }
      if (malumot && !h.gmail) { h.gmail = malumot.manzil; if (h.nom === 'Gmail') h.nom = malumot.manzil; nomlandi = true }
      natija[h.id] = malumot ? { vaqt: hozir, holat: 'bor', soni: malumot.soni, xatlar: malumot.xatlar }
        : kod === 401 || kod === 200 ? { vaqt: hozir, holat: 'kirilmagan', soni: null, xatlar: [] }
          : { soni: null, xatlar: [], ...eski, vaqt: hozir, holat: 'xato' }
    }
    // Shu orada ro‘yxat o‘zgargan bo‘lsa, eski javob yangi ro‘yxatni bosib ketmasin.
    const bor = new Set(hisoblarOl().map((h) => h.id))
    if (nomlandi) saqla(POCHTA_KALITI, hisoblarOl().map((h) => { const y = hisoblar.find((x) => x.id === h.id); return y ? { ...h, url: y.url, gmail: y.gmail, nom: h.nom === 'Gmail' ? y.nom : h.nom } : h }))
    const yangi = Object.fromEntries(Object.entries(natija).filter(([id]) => bor.has(id)))
    if (nomlandi || JSON.stringify(yangi) !== JSON.stringify(kesh)) keshQoy(yangi)
  }
  ketmoqda = ish().catch((e) => console.error('pochta', e)).finally(() => { ketmoqda = null })
  return ketmoqda
}

let taymer = 0
const yur = () => { clearInterval(taymer); taymer = 0; if (!document.hidden && kuzatuvchilar.size) { void yangila(); taymer = setInterval(yangila, YANGILASH_MS) } }
const varaqda = (id, o) => { if (o.title && !document.hidden) void yangila() }
const xotirada = (e) => { if (e.key === POCHTA_KALITI || e.key === KESH || e.key === KORILDI) xabarla() }

/** Pochta o‘zgarganda chaqiriladi; bekor qiluvchi funksiya qaytaradi. Bir nechta vidjet bo‘lsa ham so‘rov bitta. */
export function pochtaniKuzat(fn) {
  if (!kuzatuvchilar.size) { document.addEventListener('visibilitychange', yur); addEventListener('storage', xotirada); kengaytma?.tabs?.onUpdated.addListener(varaqda) }
  kuzatuvchilar.add(fn)
  if (!taymer) yur()
  return () => {
    kuzatuvchilar.delete(fn)
    if (kuzatuvchilar.size) return
    yur()
    document.removeEventListener('visibilitychange', yur); removeEventListener('storage', xotirada); kengaytma?.tabs?.onUpdated.removeListener(varaqda)
  }
}

/** Galereyada hali hisob yo‘q bo‘lsa ko‘rinadigan namuna. */
export const NAMUNA = () => {
  const hozir = Date.now(), h = [['Gmail', gmailURL(0), 3], [t('Ish'), 'https://mail.example.com/', 1], [t('Shaxsiy'), 'https://pochta.example.com/', 0]].map(([nom, url, soni], i) => ({ id: `n${i}`, nom, url, soni }))
  const xat = (kimdan, mavzu, daqiqa) => ({ kimdan, mavzu, vaqt: hozir - daqiqa * 60_000, url: gmailURL(0) })
  return { hisoblar: h.map(({ id, nom, url }) => ({ id, nom, url })), kesh: Object.fromEntries(h.map(({ id, soni }, i) => [id, { holat: 'bor', soni, xatlar: i ? [] : [xat(t('Dilnoza'), t('Ertangi uchrashuv'), 4), xat('GitHub', t('Yangi izoh qoldirildi'), 26), xat(t('Bank'), t('Oylik hisobot tayyor'), 70)] }])) }
}
