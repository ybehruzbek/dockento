import { kengaytma } from './umumiy.js'

// Vidjetlar ma’lumotni shu yerdan oladi: bitta ulanish va bitta soat hammaga xizmat qiladi, vidjet soni ortsa ham yuk ortmaydi.
const obunalar = new Map(), oxirgi = new Map()

export function tarqat(manba, qiymat) {
  oxirgi.set(manba, qiymat)
  for (const fn of obunalar.get(manba) ?? []) {
    // Bitta vidjetdagi xato qolganlarini to‘xtatmasin.
    try { fn(qiymat) } catch (e) { console.error(manba, e) }
  }
}

/** Manbaga obuna; bekor qiluvchi funksiya qaytaradi. */
export function kuzat(manba, fn) {
  if (!obunalar.has(manba)) obunalar.set(manba, new Set())
  // Bir funksiya ikki marta obuna bo‘lsa ham alohida sanalsin.
  const o = (q) => fn(q)
  obunalar.get(manba).add(o)
  if (oxirgi.has(manba)) o(oxirgi.get(manba))
  return () => obunalar.get(manba).delete(o)
}

/* ---------- Soniya ---------- */
let soat = 0
function yur() {
  clearTimeout(soat)
  if (document.hidden) return
  tarqat('soniya', new Date())
  soat = setTimeout(yur, 1000 - (Date.now() % 1000) + 4)
}

/* ---------- Yordamchi dastur ---------- */
// Tarmoq hisoblagichi va musiqa Windows’dan keladi: kengaytmaning o‘zi ularni o‘qiy olmaydi. Varaq yashirin bo‘lsa dastur o‘chadi.
let port = null, urinish = Infinity, rasm = { id: null, url: null }, musiqa = null

const musiqaBer = () => tarqat('musiqa', musiqa && { ...musiqa, rasm: musiqa.rasmId && musiqa.rasmId === rasm.id ? rasm.url : null })

function qabul(x) {
  urinish = 0
  // Faqat o‘zgarganda: har soniya qayta chizish va ekran o‘quvchiga takror aytish bo‘lmasin.
  if (oxirgi.get('yordamchi') !== 'bor') tarqat('yordamchi', 'bor')
  // Eski yordamchi “tur”siz faqat tezlik yuboradi.
  if (!x.tur || x.tur === 'tezlik') tarqat('tezlik', { past: x.past, yuqori: x.yuqori, ulangan: x.ulangan })
  else if (x.tur === 'rasm') {
    // Rasm begona dasturdan keladi: faqat data:image qabul qilinadi, tashqi manzil ochilib ketmasin.
    rasm = { id: x.id, url: typeof x.rasm === 'string' && /^data:image\/(png|jpeg|webp|bmp|gif);base64,/.test(x.rasm) ? x.rasm : null }
    musiqaBer()
  } else if (x.tur === 'joy') tarqat('joy', x)
  else if (x.tur === 'musiqa') {
    const h = x.holat
    musiqa = h && { ...h, vaqt: Date.now() - (h.yoshi ?? 0) }
    musiqaBer()
  }
}

function ula() {
  if (port || document.hidden) return
  if (!kengaytma?.runtime.connectNative) { tarqat('yordamchi', 'yoq'); return }
  port = kengaytma.runtime.connectNative('uz.numbo.tezlik')
  port.onMessage.addListener(qabul)
  port.onDisconnect.addListener(() => {
    void kengaytma.runtime.lastError // o‘qilmasa Chrome uni xato deb jurnalga yozadi
    port = null
    musiqa = null
    musiqaBer()
    // Oldin ishlagan bo‘lsa dastur bor, shunchaki to‘xtab qolgan: o‘rnatishni so‘ramay, bir necha marta qayta ulanadi.
    if (urinish++ < 5) { tarqat('yordamchi', 'kutilmoqda'); setTimeout(ula, 2500) } else tarqat('yordamchi', 'yoq')
  })
}

export const buyruq = (nom, qiymat) => port?.postMessage({ buyruq: nom, ...(nom === 'otish' && { joy: qiymat }), ...(nom === 'ijro' && { ijroda: qiymat }) })

export function manbalarniBoshla() {
  tarqat('yordamchi', 'kutilmoqda')
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { port?.disconnect(); port = null; clearTimeout(soat) } else { yur(); ula() }
  })
  yur()
  ula()
}
