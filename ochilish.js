// Yangi varaqning ochilishi: hamma narsa joylashguncha ustida fonning loyqa nusxasi turadi (#ochilish), keyin bir marta so‘nadi. Bo‘laklar
// birma-bir sakrab chiqmaydi. Kontentning o‘ziga opacity berilmaydi: shisha soat va vidjetlar so‘nish paytida shishaligini yo‘qotardi.
import { harakatsiz } from './harakat.js'

/** Sahifa ochila boshlaganidan ko‘pi bilan shuncha kutiladi: sekin narsa butun sahifani ushlab turmasin. */
const ENG_KOP = 400, SONISH = 200
const navbat = [], parda = globalThis.document?.querySelector('#ochilish')
let ochildi = !parda

export const ochildimi = () => ochildi
let boshlat = () => {}
/** Sahifa ko‘ringandan keyin bajariladigan og‘ir ish uchun. */
export const ochilgach = ochildi ? Promise.resolve() : new Promise((ha) => { boshlat = ha })
/** Ochilishdan oldin tayyor bo‘lsa yaxshi narsa (ikonka, xarita surati, raqam niqobi). O‘sha va’daning o‘zini qaytaradi. */
export function kutilsin(vada) {
  if (!ochildi) navbat.push(Promise.resolve(vada).catch(() => {}))
  return vada
}

export async function ochil() {
  if (ochildi) return
  const hammasi = async () => { for (let n = -1; n < navbat.length;) { n = navbat.length; await Promise.all(navbat) } }
  await Promise.race([hammasi(), new Promise((r) => setTimeout(r, Math.max(0, ENG_KOP - performance.now())))])
  ochildi = true
  performance.mark('ochildi') // sinov/ochilish.mjs o‘lchaydi
  if (document.hidden) { parda.remove(); boshlat(); return }
  // Ikki kadr: ostidagi sahifa chizib bo‘lingach so‘na boshlaydi, aks holda birinchi kadrlar tushib qolardi.
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  parda.animate([{ opacity: 1 }, { opacity: 0 }], { duration: harakatsiz() ? 90 : SONISH, easing: 'cubic-bezier(.33,0,.4,1)', fill: 'forwards' }).finished.finally(() => { parda.remove(); boshlat() })
}
