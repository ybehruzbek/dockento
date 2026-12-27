// Hozirgi joy: avval Windows yordamchisidan, u bo‘lmasa Chrome’ning o‘zidan. Faqat tugma bosilganda so‘raladi.
import { buyruq, kuzat } from './manba.js'
import { t } from './til.js'

/** Bundan qo‘poli internet manzilidan olingan taxmin: boshqa shaharni ko‘rsatishi mumkin, shuning uchun qabul qilinmaydi. */
const ENG_QOPOL = 20_000
const yaxlit = (n) => +n.toFixed(4)

/** Yordamchi javobi; eski yordamchi bu buyruqni bilmaydi va jim turadi, shuning uchun kutish cheklangan. */
function windowsdan() {
  return new Promise((ha, yoq) => {
    let holat = ''
    kuzat('yordamchi', (h) => { holat = h })()
    if (holat !== 'bor') { yoq(new Error('yordamchi')); return }
    let eskimi = true // obuna bo‘lganda oldingi javob ham keladi
    const tugat = (ish, q) => { clearTimeout(taymer); bekor(); ish(q) }
    const taymer = setTimeout(() => tugat(yoq, new Error('vaqt')), 46_000)
    const bekor = kuzat('joy', (x) => {
      if (eskimi) return
      if (typeof x.lat === 'number' && typeof x.lon === 'number') tugat(ha, { lat: yaxlit(x.lat), lon: yaxlit(x.lon), aniqlik: x.aniqlik })
      else tugat(yoq, new Error(x.xato))
    })
    eskimi = false
    buyruq('joy')
  })
}
const chromedan = () => new Promise((ha, yoq) => navigator.geolocation.getCurrentPosition(
  ({ coords: c }) => ha({ lat: yaxlit(c.latitude), lon: yaxlit(c.longitude), aniqlik: Math.round(c.accuracy) }),
  (e) => yoq(new Error(e.code === 1 ? 'ruxsat' : 'topilmadi')), { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 }))

let ketmoqda = null
/** { lat, lon, aniqlik (metr) }; topilmasa foydalanuvchiga ko‘rsatiladigan matnli xato tashlaydi. */
export function joyniTop() {
  ketmoqda ??= windowsdan().catch(async (e) => {
    try { return await chromedan() } catch (c) {
      throw new Error([e.message, c.message].includes('ruxsat') ? t('Joylashuvga ruxsat yo‘q: Windows yoki Chrome sozlamasida yoqing') : t('Joyni aniqlab bo‘lmadi. Qayta urining yoki sozlamada koordinatani yozing'), { cause: c })
    }
  }).then((j) => {
    if (j.aniqlik > ENG_QOPOL) throw new Error(t('Windows hozir aniq joyni bera olmadi. Qayta urining yoki sozlamada koordinatani yozing'))
    return j
  }).finally(() => { ketmoqda = null })
  return ketmoqda
}
