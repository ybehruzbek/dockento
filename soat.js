import { harakatsiz, JONLI } from './harakat.js'
import { kuzat } from './manba.js'
import { $, yarat } from './umumiy.js'

const KUNLAR = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']
const OYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
const ikki = (n) => String(n).padStart(2, '0')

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
    const matn = ikki(d.getHours()) + ikki(d.getMinutes()) + ikki(d.getSeconds()), jonli = d - oldingi < 1500 && !harakatsiz()
    oldingi = d.getTime()
    joylar.forEach((j, i) => raqamQoy(j, matn[i], jonli))
    $('#vaqt').textContent = `${matn.slice(0, 2)}:${matn.slice(2, 4)}`
    $('#sana').textContent = `${KUNLAR[d.getDay()]}, ${d.getDate()}-${OYLAR[d.getMonth()]}`
  })
}
