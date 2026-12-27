import { harakatsiz, JONLI } from './harakat.js'
import { kuzat } from './manba.js'
import { umumiyQiymat } from './sozlama.js'
import { sanaMatni } from './til.js'
import { $, yarat } from './umumiy.js'

const ikki = (n) => String(n).padStart(2, '0')

/** Tanlangan ko‘rinishda vaqt: 18:05 yoki 6:05 PM. */
export function vaqtMatni(d) {
  const s = d.getHours(), m = ikki(d.getMinutes())
  return umumiyQiymat('format') === 'h12' ? `${s % 12 || 12}:${m} ${s < 12 ? 'AM' : 'PM'}` : `${ikki(s)}:${m}`
}

/** Raqam almashganda eskisi yuqoriga xiralashib chiqadi, yangisi pastdan prujina bilan keladi. */
function raqamQoy(joy, qiymat, jonli) {
  const eski = joy.lastElementChild
  if (eski?.textContent === qiymat) return
  const yangi = yarat('b', {}, qiymat)
  if (!eski || !jonli) { joy.replaceChildren(yangi); return }
  joy.replaceChildren(eski, yangi)
  eski.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-42%) scale(.86)', filter: 'blur(6px)' }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' })
    .finished.then(() => eski.remove(), () => {})
  yangi.animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 220, easing: 'ease-out' })
  yangi.animate([{ transform: 'translateY(46%) scale(.86)' }, { transform: 'none' }], JONLI)
}

/** Katta soat. Varaqqa qaytilganda oradagi raqamlar o‘ynatilmay, birdan to‘g‘ri vaqt turadi. */
export function soatniBoshla() {
  const joylar = [...document.querySelectorAll('#soat .r')]
  let oldingi = 0
  kuzat('soniya', (d) => {
    const s = d.getHours(), matn = ikki(umumiyQiymat('format') === 'h12' ? s % 12 || 12 : s) + ikki(d.getMinutes()) + ikki(d.getSeconds()), jonli = d - oldingi < 1500 && !harakatsiz()
    oldingi = d.getTime()
    // 12 soatlikda “07:22” emas, “7:22”: bo‘sh joy qolmasin, faqat soat almashganda siljiydi.
    joylar[0].hidden = matn[0] === '0' && umumiyQiymat('format') === 'h12'
    joylar.forEach((j, i) => raqamQoy(j, matn[i], jonli))
    $('#vaqt').textContent = vaqtMatni(d)
    $('#sana').textContent = sanaMatni(d)
  })
}
