import { chiroqdumniBoshla } from './chiroqdum/chiroqdum.js'
import { dockniBoshla, xatchoplarniOl } from './dock.js'
import { harakatsiz } from './harakat.js'
import { manbalarniBoshla, tarqat } from './manba.js'
import { galereyaOch, maydonniBoshla, qaytaJoyla, TURLAR } from './maydon.js'
import { oynaOch } from './oynalar.js'
import { soatniBoshla } from './soat.js'
import { t, til } from './til.js'
import { $, kengaytma, radio, xabarBer, yarat } from './umumiy.js'
import { haroratBirligi } from './vidjetlar/ob-havo.js'
import { zaxiraOqi, zaxiraYasa } from './zaxira.js'

const ildiz = document.documentElement

// sahifa.html dagi tayyor yozuvlar o‘zbekcha turadi.
if (til !== 'uz') {
  document.title = t(document.title)
  for (const e of document.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', t(e.getAttribute('aria-label')))
  const yur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (yur.nextNode()) { const m = yur.currentNode.data.trim(); if (m) yur.currentNode.data = yur.currentNode.data.replace(m, () => t(m)) }
}

// Birinchi ochilish oynasi yopilguncha shu belgi turadi: til almashib sahifa yangilansa, oyna yana chiqadi.
const SALOM = 'yv-salom'
if (!localStorage.getItem('yv-guruhlar')) localStorage.setItem(SALOM, '1')
const birinchi = localStorage.getItem(SALOM) === '1'

manbalarniBoshla()
soatniBoshla()
// Vidjetlar bo‘sh joyni Dock balandligiga qarab topadi, shuning uchun undan keyin.
await dockniBoshla(birinchi)
soatHolati(localStorage.getItem('yv-katta-soat') !== '0')
maydonniBoshla()

/* ---------- Ko‘rinish ---------- */
const FONLAR = { shafaq: t('Shafaq'), okean: t('Okean'), qum: t('Qum') }
const MAVZULAR = { auto: t('Avto'), light: t('Yorug‘'), dark: t('Qorong‘i') }
const tizim = matchMedia('(prefers-color-scheme: dark)')
const kunTun = () => ((ildiz.dataset.theme ? ildiz.dataset.theme === 'dark' : tizim.matches) ? 'tun' : 'kun')

/** Yangi ko‘rinish bosilgan joydan doira bo‘lib yoyiladi. Klaviaturadan tanlansa birdan almashadi. */
function almashtir(ish, e) {
  if (!e.detail || harakatsiz()) { ish(); return }
  const { clientX: x, clientY: y } = e
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  ildiz.classList.add('almashish')
  const t = document.startViewTransition(ish)
  t.ready.then(() => ildiz.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 560, easing: 'cubic-bezier(.77,0,.175,1)', pseudoElement: '::view-transition-new(root)' },
  )).catch(() => {})
  t.finished.catch(() => {}).finally(() => ildiz.classList.remove('almashish'))
}

const kichiklar = () => {
  for (const b of document.querySelectorAll('#fonlar button')) b.style.backgroundImage = `url(fon/${b.dataset.q}-${kunTun()}-kichik.webp)`
}
let fonNavbati = 0
const fonYangila = radio($('#fonlar'), FONLAR, () => ildiz.dataset.fon, async (f, e, yangila) => {
  // Rasm tayyor bo‘lmasdan doira bo‘sh joyga ochilmasin.
  const n = ++fonNavbati
  const r = new Image()
  r.src = `fon/${f}-${kunTun()}.webp`
  await r.decode().catch(() => {})
  if (n !== fonNavbati) return // kutayotganda boshqa fon bosildi
  almashtir(() => { ildiz.dataset.fon = f; localStorage.setItem('yv-fon', f); yangila() }, e)
}, () => [])
const mavzuQoy = (m) => { if (m === 'auto' || !m) delete ildiz.dataset.theme; else ildiz.dataset.theme = m; kichiklar() }
const mavzuYangila = radio($('#mavzular'), MAVZULAR, () => ildiz.dataset.theme ?? 'auto', (m, e, yangila) => almashtir(() => {
  mavzuQoy(m)
  localStorage.setItem('yv-mavzu', m)
  yangila()
}, e))
function soatHolati(ha) {
  $('main').hidden = !ha
  $('#katta-soat').setAttribute('aria-checked', String(ha))
}
$('#katta-soat').addEventListener('click', () => {
  const ha = $('main').hidden
  soatHolati(ha)
  localStorage.setItem('yv-katta-soat', ha ? '1' : '0')
  qaytaJoyla()
})
$('#vidjet-qoshish').addEventListener('click', () => { $('#sozlama').hidePopover(); galereyaOch() })
kichiklar()
tizim.addEventListener('change', kichiklar)
addEventListener('storage', (e) => {
  if (e.key === 'yv-fon' && e.newValue) { ildiz.dataset.fon = e.newValue; fonYangila() }
  if (e.key === 'yv-mavzu') { mavzuQoy(e.newValue); mavzuYangila() }
  if (e.key === 'yv-birlik') { birlikYangila(); tarqat('birlik', haroratBirligi()) }
  if (e.key === 'yv-til' && e.newValue !== til) location.reload()
})

/* ---------- Chiroqdum ---------- */
chiroqdumniBoshla({
  mavzu(m) { mavzuQoy(m); localStorage.setItem('yv-mavzu', m); mavzuYangila() },
  fon(f) { ildiz.dataset.fon = f; localStorage.setItem('yv-fon', f); fonYangila() },
  vidjet: galereyaOch,
  qaytaJoyla,
})

/* ---------- Til va birlik ---------- */
const TILLAR = { en: 'English', uz: 'O‘zbekcha' }
// Matnlar modul ochilganda tarjima qilinadi, shuning uchun til sahifani yangilab almashadi.
const tilTanlovi = (joy) => radio(joy, TILLAR, () => til, (x) => { localStorage.setItem('yv-til', x); location.reload() })
tilTanlovi($('#tillar'))
const birlikYangila = radio($('#birliklar'), { c: '°C', f: '°F' }, haroratBirligi, (x, _e, yangila) => {
  localStorage.setItem('yv-birlik', x)
  yangila()
  tarqat('birlik', x)
})

/* ---------- Xatcho‘plar va zaxira ---------- */
$('#xatchoplar').hidden = !kengaytma
$('#xatchoplar').addEventListener('click', () => { $('#sozlama').hidePopover(); xatchoplarniOl() })

$('#zaxira-olish').addEventListener('click', () => {
  const sana = new Date(), url = URL.createObjectURL(new Blob([zaxiraYasa((k) => localStorage.getItem(k), sana)], { type: 'application/json' }))
  yarat('a', { href: url, download: `dockento-${sana.toISOString().slice(0, 10)}.json` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
})

const fayl = $('#zaxira-fayl')
$('#zaxira-tiklash').addEventListener('click', () => fayl.click())
fayl.addEventListener('change', async () => {
  const f = fayl.files[0]
  fayl.value = '' // shu faylning o‘zi qayta tanlansa ham ishlasin
  if (!f) return
  const z = zaxiraOqi(await f.text(), TURLAR)
  $('#sozlama').hidePopover()
  if (!z) { xabarBer(t('Bu fayl Dockento zaxirasi emas')); return }
  oynaOch(t('Zaxiradan tiklash'), [yarat('p', {}, t('Hozirgi guruhlar, vidjetlar va ko‘rinish zaxiradagisi bilan almashadi: {0} guruh, {1} sayt.', z.guruhSoni, z.saytSoni))], () => {
    const eski = Object.keys(z.yozuvlar).map((k) => [k, localStorage.getItem(k)])
    try {
      for (const [k, q] of Object.entries(z.yozuvlar)) localStorage.setItem(k, q)
    } catch {
      // Yarmi yozilib qolmasin: hammasi avvalgi holatiga qaytadi.
      for (const [k, q] of eski) { if (q === null) localStorage.removeItem(k); else localStorage.setItem(k, q) }
      xabarBer(t('Zaxirani saqlab bo‘lmadi'))
      return
    }
    location.reload()
  }, { ha: t('Tiklash') })
})

/* ---------- Birinchi ochilish ---------- */
const davom = sessionStorage.getItem('yv-xatchop')
sessionStorage.removeItem('yv-xatchop')
if (davom && kengaytma?.bookmarks && kengaytma.topSites) xatchoplarniOl(davom === 'almashtir')
if (birinchi) {
  const tillar = yarat('div', { class: 'tanlov', role: 'radiogroup', 'aria-label': t('Til') })
  tilTanlovi(tillar)
  $('#oyna').addEventListener('close', () => localStorage.removeItem(SALOM), { once: true })
  oynaOch(t('Dockento’ga xush kelibsiz'), [
    yarat('p', {}, t('Xatcho‘plaringizdan guruhlar yig‘ib beramiz yoki tayyor saytlar bilan boshlaysiz. Hammasi shu kompyuterda qoladi.')),
    yarat('div', { class: 'maydon' }, yarat('span', {}, t('Til')), tillar),
    kengaytma && yarat('p', { class: 'izoh' }, t('Chrome xatcho‘plar va ko‘p kiriladigan saytlarga ruxsat so‘raydi.')),
  ].filter(Boolean), () => { xatchoplarniOl(true) }, { ha: t('Xatcho‘plarni olish'), yoq: t('Tayyor saytlar bilan') })
}
