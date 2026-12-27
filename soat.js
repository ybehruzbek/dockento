import { harakatsiz, JONLI } from './harakat.js'
import { kuzat } from './manba.js'
import { KATTA_SOAT, RANGLAR, soatTozala, toliq, umumiyQiymat } from './sozlama.js'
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
  eski.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-42%) scale(.86)', filter: 'blur(6px)' }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' })
    .finished.then(() => eski.remove(), () => {})
  yangi.animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 220, easing: 'ease-out' })
  yangi.animate([{ transform: 'translateY(46%) scale(.86)' }, { transform: 'none' }], JONLI)
}

/* ---------- Ko‘rinishi ---------- */
export const SOAT_KALITI = 'yv-soat'
const quti = $('main')
/** Faqat asldan farqi: hech narsa tanlanmagan bo‘lsa {}. */
export const soatOl = () => soatTozala(oqi(SOAT_KALITI, {}))

/** Ko‘rsatadi, lekin saqlamaydi: menyuda oldindan ko‘rish ham shu orqali. */
export function soatKorsat(sozlama = soatOl()) {
  const s = toliq(KATTA_SOAT, sozlama), shisha = s.rang === 'shisha', r = shisha ? ['#fff', '#fff'] : RANGLAR[s.rang]?.r
  for (const k of ['uslub', 'olcham', 'soniya', 'sana', 'joy']) quti.dataset[k] = s[k]
  quti.dataset.rangJoyi = r ? s.rangJoyi : 'yoq'
  if (r) { quti.style.setProperty('--r-kun', r[1]); quti.style.setProperty('--r-tun', r[0]) }
  shishali = shisha
  if (!shisha) delete quti.dataset.shisha
  soatniSigdir()
}
export function soatQoy(sozlama) { saqla(SOAT_KALITI, sozlama); soatKorsat(sozlama) }

/** Dock ustidagi joyga va ikki yondagi keng vidjetlar orasiga sig‘masa, o‘zi kichrayadi; Chiroqdumning yo‘liga tushsa, tepaga suriladi. */
export function soatniSigdir() {
  quti.style.removeProperty('--sig')
  quti.style.marginBottom = ''
  if (!quti.offsetHeight) return
  // Dock’ning o‘rni emas, bo‘yi olinadi: baland soat uni pastga itarib turgan bo‘lishi mumkin.
  const dock = $('#dock').offsetHeight, joy = innerHeight - (dock ? dock + 16 : 0)
  const past = ['orta', 'tepa'].includes(quti.dataset.joy) && $('#chiroqdum:not([hidden])') ? 100 : 20
  const eni = Math.max(innerWidth - 744, Math.min(560, innerWidth - 40)), raqam = $('#soat').offsetHeight
  // Balandlikka sana va bo‘sh joy ham kiradi, ular kichraymaydi.
  const sig = Math.min(1, eni / quti.offsetWidth, (joy - past - 12 - quti.offsetHeight + raqam) / raqam)
  if (sig < 1) quti.style.setProperty('--sig', String(Math.max(0.3, sig)))
  const kam = 2 * past - (joy - quti.offsetHeight)
  if (kam > 0 && quti.dataset.joy !== 'tepa') quti.style.marginBottom = `${kam}px`
  if (shishali) niqobla()
}

/* ---------- Shisha raqamlar ---------- */
// Matn ortidagi fonni loyqalab bo‘lmaydi (backdrop-filter faqat to‘rtburchakka ishlaydi), shuning uchun har raqamning o‘z shakli niqob bo‘ladi.
let shishali = false, niqobKaliti = ''
async function niqobla() {
  const joylar = [$('#soat'), $('#soat .soniya')].map((e) => { const c = getComputedStyle(e); return { e, boy: parseFloat(c.fontSize), vazn: c.fontWeight, qator: parseFloat(c.lineHeight) } })
  const kalit = [devicePixelRatio, ...joylar.map((j) => [j.boy, j.vazn, j.qator])].join()
  if (kalit !== niqobKaliti) {
    niqobKaliti = kalit
    await Promise.all(joylar.map((j) => document.fonts.load(`${j.vazn} ${j.boy}px "DM Sans"`)))
    if (kalit !== niqobKaliti) return // kutayotganda o‘lcham yana o‘zgardi
    const c = yarat('canvas'), g = c.getContext('2d'), k = devicePixelRatio
    for (const { e, boy, vazn, qator } of joylar) for (const b of '0123456789:') {
      const shrift = `${vazn} ${boy}px "DM Sans"`
      g.font = shrift
      const o = g.measureText(b), eni = b === ':' ? boy * 0.29 : o.width
      c.width = Math.ceil(eni * k); c.height = Math.ceil(qator * k)
      g.scale(c.width / eni, c.height / qator)
      g.font = shrift; g.textAlign = 'center'
      g.fillText(b, eni / 2, (qator - o.fontBoundingBoxAscent - o.fontBoundingBoxDescent) / 2 + o.fontBoundingBoxAscent)
      e.style.setProperty(b === ':' ? '--nuqta' : `--n${b}`, `url(${c.toDataURL()})`)
    }
  }
  // Niqob tayyor bo‘lmasdan yoqilsa, raqam o‘rnida loyqa to‘rtburchak ko‘rinardi.
  if (shishali) quti.dataset.shisha = ''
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
    $('#sana').textContent = sanaMatni(d)
  })
}
