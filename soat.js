import { harakatsiz, JONLI } from './harakat.js'
import { kuzat } from './manba.js'
import { kutilsin } from './ochilish.js'
import { QISMLAR, rangCss, raqamEni, soatTozala, TENG_CHEGARA } from './soat-sozlama.js'
import { umumiyQiymat } from './sozlama.js'
import { sanaMatni } from './til.js'
import { $, oqi, saqla, yarat } from './umumiy.js'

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
  const yangi = yarat('b', { style: `--m:var(--n${qiymat})` }, qiymat)
  if (!eski || !jonli) { joy.replaceChildren(yangi); return }
  joy.replaceChildren(eski, yangi)
  // Shaffofligi sozlanadi: 1 deb yozilsa almashish paytida yarqirab ketardi, shuning uchun o‘z qiymatidan boshlanadi va unga qaytadi.
  eski.animate([{ transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-42%) scale(.86)', filter: 'blur(6px)' }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' })
    .finished.then(() => eski.remove(), () => {})
  yangi.animate([{ opacity: 0, filter: 'blur(6px)' }, { filter: 'blur(0)' }], { duration: 220, easing: 'ease-out' })
  yangi.animate([{ transform: 'translateY(46%) scale(.86)' }, { transform: 'none' }], JONLI)
}

/* ---------- Ko‘rinishi ---------- */
export const SOAT_KALITI = 'yv-soat'
const quti = $('main'), qismlar = Object.keys(QISMLAR).map((q) => [q, $(`[data-q=${q}]`, quti)])
export const soatOl = () => soatTozala(oqi(SOAT_KALITI, null))

/** Bitta qismning ko‘rinishi. Tayyor uslublarning kichik namunalari ham shundan foydalanadi. */
export function qismKorsat(e, s, q) {
  const p = s.q[q]
  e.dataset.tur = p.tur
  e.toggleAttribute('data-oddiy', p.r === 'oddiy')
  for (const [k, x] of Object.entries({ '--v': p.v, '--k': p.k, '--ch': p.ch, '--loyqa': p.b, '--sh': p.sh, '--rang': rangCss(p.r), '--rang2': rangCss(p.r2), '--en': `${raqamEni(p.v)}em` })) e.style.setProperty(k, String(x))
  // Ota elementdagi filter shishaning orqasidagi fonni to‘sib qo‘yadi: shishaga nur ham, soya ham berilmaydi.
  const nur = s.nur && `drop-shadow(0 0 ${s.nur * 0.0008}em ${rangCss(p.r)}) drop-shadow(0 0 ${s.nur * 0.0026}em ${rangCss(p.r)})`, soya = s.soya && `drop-shadow(0 ${s.soya * 0.0006}em ${s.soya * 0.0014}em rgba(0,0,0,.6))`
  e.style.filter = p.tur === 'shisha' ? '' : [nur, soya].filter(Boolean).join(' ')
}

/** Ko‘rsatadi, lekin saqlamaydi: menyuda oldindan ko‘rish va slayder surilayotganda ham shu orqali. */
export function soatKorsat(s = soatOl()) {
  for (const [q, e] of qismlar) qismKorsat(e, s, q)
  for (const k of ['tuzilish', 'eni', 'sana', 'joy']) quti.dataset[k] = s[k]
  quti.dataset.soniya = s.soniya ? 'bor' : 'yoq'
  quti.toggleAttribute('data-teng', s.soniya && s.q.soniya.k >= TENG_CHEGARA)
  for (const [k, x] of Object.entries({ '--olcham': s.olcham, '--raqam': s.raqam, '--bolak': s.bolak, '--qator': s.qator, '--sana-ora': s.sanaOra })) quti.style.setProperty(k, String(x))
  joyi = [s.x, s.y]
  soatniSigdir()
}
export function soatQoy(s) { saqla(SOAT_KALITI, s); soatKorsat(s) }

let joyi = [50, 40]
/** Dock ustidagi joyga sig‘masa, o‘zi kichrayadi; Chiroqdumning yo‘liga tushsa, tepaga suriladi. */
export function soatniSigdir() {
  const erkin = quti.dataset.joy === 'erkin'
  quti.style.removeProperty('--sig')
  Object.assign(quti.style, { marginBottom: '', left: '', top: '' })
  if (!quti.offsetHeight) return
  // Dock’ning o‘rni emas, bo‘yi olinadi: baland soat uni pastga itarib turgan bo‘lishi mumkin.
  const dock = $('#dock'), joy = innerHeight - (dock.offsetHeight ? dock.offsetHeight + 16 : 0), raqam = $('#soat').offsetHeight
  const past = ['orta', 'tepa', 'erkin'].includes(quti.dataset.joy) && $('#chiroqdum:not([hidden])') ? 100 : 20
  // Balandlikka sana va bo‘sh joy ham kiradi, ular kichraymaydi.
  const sig = Math.min(1, (innerWidth - 60) / quti.offsetWidth, (joy - past - 12 - quti.offsetHeight + raqam) / raqam)
  if (sig < 1) quti.style.setProperty('--sig', String(Math.max(0.2, sig)))
  const w = quti.offsetWidth, h = quti.offsetHeight
  if (erkin) {
    const chap = Math.max(12, Math.min(innerWidth - w - 12, (joyi[0] / 100) * innerWidth - w / 2))
    // Dock’ning yonida pastgacha tushsa bo‘ladi, ustida esa undan yuqorida to‘xtaydi.
    const ustida = chap < dock.offsetLeft + dock.offsetWidth + 12 && dock.offsetLeft - 12 < chap + w
    quti.style.left = `${chap}px`
    quti.style.top = `${Math.max(8, Math.min((ustida ? joy - past : innerHeight - 76) - h, (joyi[1] / 100) * innerHeight - h / 2))}px`
  } else if (quti.dataset.joy !== 'tepa') {
    const kam = 2 * past - (joy - h)
    if (kam > 0) quti.style.marginBottom = `${kam}px`
  }
  kutilsin(niqobla())
}

/* ---------- Shisha raqamlar ---------- */
// Matn ortidagi fonni loyqalab bo‘lmaydi (backdrop-filter faqat to‘rtburchakka ishlaydi), shuning uchun har raqamning o‘z shakli niqob bo‘ladi.
const niqoblar = new Map()
async function niqobla() {
  for (const [q, e] of qismlar) {
    if (e.dataset.tur !== 'shisha') { e.removeAttribute('data-niqob'); niqoblar.delete(q); continue }
    const c = getComputedStyle(e), boy = parseFloat(c.fontSize), qator = parseFloat(c.lineHeight), shrift = `${c.fontWeight} ${boy}px "DM Sans"`, kalit = [shrift, qator, devicePixelRatio].join()
    if (niqoblar.get(q) === kalit || !boy) continue
    niqoblar.set(q, kalit)
    if (!document.fonts.check(shrift)) await document.fonts.load(shrift)
    if (niqoblar.get(q) !== kalit) continue // kutayotganda yana o‘zgardi
    const g = yarat('canvas').getContext('2d'), k = devicePixelRatio
    for (const b of q === 'nuqta' ? ':' : '0123456789:') {
      g.font = shrift
      const o = g.measureText(b), eni = b === ':' ? boy * 0.29 : o.width
      g.canvas.width = Math.ceil(eni * k); g.canvas.height = Math.ceil(qator * k)
      g.scale(g.canvas.width / eni, g.canvas.height / qator)
      g.font = shrift; g.textAlign = 'center'
      g.fillText(b, eni / 2, (qator - o.fontBoundingBoxAscent - o.fontBoundingBoxDescent) / 2 + o.fontBoundingBoxAscent)
      e.style.setProperty(b === ':' ? '--nuqta' : `--n${b}`, `url(${g.canvas.toDataURL()})`)
    }
    // Niqob tayyor bo‘lmasdan yoqilsa, raqam o‘rnida loyqa to‘rtburchak ko‘rinardi.
    e.setAttribute('data-niqob', '')
  }
}

/** Katta soat. Varaqqa qaytilganda oradagi raqamlar o‘ynatilmay, birdan to‘g‘ri vaqt turadi. */
export function soatniBoshla() {
  const joylar = [...document.querySelectorAll('#soat .r')]
  let oldingi = 0
  soatKorsat()
  // maydon.js dagi kuzatuvchilardan oldin ulanadi: vidjetlar soatning yangi o‘lchamiga qarab joylashadi.
  new ResizeObserver(soatniSigdir).observe($('#dock'))
  addEventListener('resize', soatniSigdir)
  kuzat('soniya', (d) => {
    const s = d.getHours(), matn = ikki(umumiyQiymat('format') === 'h12' ? s % 12 || 12 : s) + ikki(d.getMinutes()) + ikki(d.getSeconds()), jonli = d - oldingi < 1500 && !harakatsiz()
    oldingi = d.getTime()
    // 12 soatlikda “07:22” emas, “7:22”: bo‘sh joy qolmasin, faqat soat almashganda siljiydi.
    joylar[0].hidden = matn[0] === '0' && umumiyQiymat('format') === 'h12'
    joylar.forEach((j, i) => raqamQoy(j, matn[i], jonli))
    $('#vaqt').textContent = vaqtMatni(d)
    $('#sana b').textContent = sanaMatni(d)
  })
}
