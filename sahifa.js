import { dockniBoshla } from './dock.js'
import { harakatsiz } from './harakat.js'
import { manbalarniBoshla } from './manba.js'
import { galereyaOch, maydonniBoshla, qaytaJoyla } from './maydon.js'
import { soatniBoshla } from './soat.js'
import { $, radio } from './umumiy.js'

const ildiz = document.documentElement

manbalarniBoshla()
soatniBoshla()
// Vidjetlar bo‘sh joyni Dock balandligiga qarab topadi, shuning uchun undan keyin.
await dockniBoshla()
soatHolati(localStorage.getItem('yv-katta-soat') !== '0')
maydonniBoshla()

/* ---------- Ko‘rinish ---------- */
const FONLAR = { shafaq: 'Shafaq', okean: 'Okean', qum: 'Qum' }
const MAVZULAR = { auto: 'Avto', light: 'Yorug‘', dark: 'Qorong‘i' }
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
})
