import { chiroqdumniBoshla } from './chiroqdum/chiroqdum.js'
import { rasmManzili } from './chiroqdum/tana.js'
import { numbomi, PET } from './chiroqdum/kim.js'
import { numboRasmi } from './chiroqdum/numbo.js'
import { CHIROQLAR, KOZLAR, TANALAR } from './chiroqdum/ranglar.js'
import { DOCK_CHEGARA, dockniBoshla, dockSozla, xatchoplarniOl } from './dock.js'
import { belgiOl, belgiQoy } from './belgilar/toplam.js'
import { fonKorsat, fonlar, fonOl, fonTayyorla, kichikUslub, rasmOchir, rasmQosh } from './fon.js'
import { galereyaUslubi, galereyaUslubQoy } from './galereya.js'
import { harakatsiz } from './harakat.js'
import { manbalarniBoshla } from './manba.js'
import { boshidan, galereyaOch, hammasiga, maydonniBoshla, ochir, qaytaJoyla, soatSozla, TURLAR, umumiyniQoy, vidjetlarRoyxati, vidjetSozla } from './maydon.js'
import { uslubOl, uslubQoy } from './menyu.js'
import { kutilsin, ochil } from './ochilish.js'
import { oynaOch } from './oynalar.js'
import { mumkinmi, oynaToliq, panelHolati, panelSaqla, panelUzil } from './panel.js'
import { soatniBoshla, soatniSigdir } from './soat.js'
import { umumiyQiymat } from './sozlama.js'
import { sozlamalarniYasa } from './sozlamalar.js'
import { t, til } from './til.js'
import { $, kengaytma, radio, xabarBer, xabarYop, yarat } from './umumiy.js'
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
$('main').hidden = localStorage.getItem('yv-katta-soat') === '0'
soatniSigdir()
maydonniBoshla({ sozlamalar: () => sozlamalar.och(), bosh: boshQatorlar, soatYashir: () => { sozlamaQoy('soat', false); xabarBer(t('Katta soat yashirildi'), t('Qaytarish'), () => sozlamaQoy('soat', true)) } })

/* ---------- Ko‘rinish ---------- */
const tizim = matchMedia('(prefers-color-scheme: dark)')
const kunTun = () => (ildiz.dataset.kt === 'dark' ? 'tun' : 'kun')

/** Yangi ko‘rinish bosilgan joydan doira bo‘lib yoyiladi. Klaviaturadan tanlansa birdan almashadi. */
function almashtir(ish, e) {
  if (!e?.detail || harakatsiz()) { ish(); return }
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

function mavzuQoy(m) {
  if (m === 'light' || m === 'dark') ildiz.dataset.theme = m
  else delete ildiz.dataset.theme
  ildiz.dataset.kt = ildiz.dataset.theme ?? (tizim.matches ? 'dark' : 'light')
}
let fonNavbati = 0
async function fonAlmashtir(f, e, keyin) {
  // Rasm tayyor bo‘lmasdan doira bo‘sh joyga ochilmasin.
  const n = ++fonNavbati
  await fonTayyorla(f, kunTun())
  if (n !== fonNavbati) return // kutayotganda boshqa fon bosildi
  almashtir(() => { fonKorsat(f); keyin() }, e)
}

/* ---------- Sozlamalar ---------- */
const yoqilgan = (k) => localStorage.getItem(k) !== '0'
const fonTusi = (n) => ({ k: `yv-fon-${n}`, ol: () => ildiz.dataset[n] ?? 'yoq', qoll: (x) => { if (x === 'yoq') delete ildiz.dataset[n]; else ildiz.dataset[n] = x } })
/** Har sozlama: xotira kaliti, o‘qilishi va qo‘llanishi. qoll(x, e, yangila) — yangila() oynachalarni qayta chizadi. */
const SOZLAMALAR = {
  mavzu: { k: 'yv-mavzu', ol: () => ildiz.dataset.theme ?? 'auto', qoll: (x, e, yangila) => almashtir(() => { mavzuQoy(x); yangila() }, e) },
  fon: { k: 'yv-fon', ol: fonOl, qoll: fonAlmashtir },
  fonLoyqa: fonTusi('loyqa'), fonParda: fonTusi('parda'),
  galereya: { k: 'yv-galereya', ol: galereyaUslubi, qoll: galereyaUslubQoy },
  belgi: { k: 'yv-belgi', ol: belgiOl, qoll: belgiQoy },
  rejim: { k: 'yv-rejim', ol: () => ildiz.dataset.rejim ?? 'toliq', qoll: (x) => { if (x === 'sokin') ildiz.dataset.rejim = x; else delete ildiz.dataset.rejim; qaytaJoyla() } },
  menyu: { k: 'yv-menyu', ol: uslubOl, qoll: uslubQoy },
  soat: { k: 'yv-katta-soat', bul: true, qoll: (x) => { $('main').hidden = !x; qaytaJoyla() } },
  dock: { k: 'yv-dock', ol: () => localStorage.getItem('yv-dock') ?? 'orta', qoll: dockSozla },
  ...Object.fromEntries(DOCK_CHEGARA.map((x) => [x.nomi, { k: x.k, ol: () => localStorage.getItem(x.k) ?? Object.keys(x.v)[0], qoll: dockSozla }])),
  kattalash: { k: 'yv-dock-kattalash', bul: true, ol: () => localStorage.getItem('yv-dock-kattalash') === '1', qoll: dockSozla },
  nomlar: { k: 'yv-dock-nomlar', bul: true, qoll: dockSozla },
  cd: { k: PET.kalit, bul: true, qoll: () => chiroqdum.yangila() },
  cdTana: { k: 'yv-cd-tana', ol: () => localStorage.getItem('yv-cd-tana') ?? 'tun', qoll: () => chiroqdum.rangQoy() },
  cdChiroq: { k: 'yv-cd-chiroq', ol: () => localStorage.getItem('yv-cd-chiroq') ?? 'oltin', qoll: () => chiroqdum.rangQoy() },
  numboKoz: { k: 'yv-numbo-koz', ol: () => localStorage.getItem('yv-numbo-koz') ?? 'binafsha', qoll: () => chiroqdum.rangQoy() },
  cdSayr: { k: 'yv-cd-sayr', bul: true },
  til: { k: 'yv-til', ol: () => til, qoll: () => location.reload() },
  birlik: { ol: () => umumiyQiymat('birlik'), qoll: (x) => umumiyniQoy('birlik', x) },
  format: { ol: () => umumiyQiymat('format'), qoll: (x) => umumiyniQoy('format', x) },
  hafta: { ol: () => umumiyQiymat('boshi'), qoll: (x) => umumiyniQoy('boshi', x) },
}
const sozlamaOl = (n) => { const s = SOZLAMALAR[n]; return s.ol ? s.ol() : yoqilgan(s.k) }
function sozlamaQoy(n, x, e = null, yangila = () => sozlamalar.yangila()) {
  const s = SOZLAMALAR[n]
  if (s.k) localStorage.setItem(s.k, s.bul ? (x ? '1' : '0') : x)
  // Mavzu va fon animatsiya ichida qayta chizadi, qolganlari darhol.
  if (n === 'mavzu' || n === 'fon') { s.qoll(x, e, yangila); return }
  s.qoll?.(x)
  yangila()
}

const chiroqdum = chiroqdumniBoshla({
  mavzu: (m) => sozlamaQoy('mavzu', m), fon: (f) => sozlamaQoy('fon', f), vidjet: galereyaOch, qaytaJoyla, sozlamalar: (b) => sozlamalar.och(b), rang: (k) => sozlamaQoy(numbomi ? 'numboKoz' : 'cdTana', k),
  yashir: () => { sozlamaQoy('cd', false); xabarBer(t('{0} yashirildi', PET.nom), t('Qaytarish'), () => sozlamaQoy('cd', true)) },
})
const sozlamalar = sozlamalarniYasa({
  ol: sozlamaOl, qoy: sozlamaQoy, vidjetlar: vidjetlarRoyxati, vidjetSozla, soatSozla, vidjetOchir: ochir, vidjetQosh: galereyaOch, hammasiga, boshidan, zaxiraOl, tikla: () => $('#zaxira-fayl').click(),
  fonQosh: () => $('#fon-fayl').click(), fonOchir, xatchoplar: kengaytma ? () => xatchoplarniOl() : null, versiya: kengaytma?.runtime.getManifest().version ?? '',
  panel: kengaytma && mumkinmi() ? { holati: panelHolati, uzil: panelUzil, yasa: panelYasash } : null,
  chiroqdumRasmi: async () => { if (numbomi) return numboRasmi((KOZLAR[sozlamaOl('numboKoz')] ?? KOZLAR.binafsha).rang); const [n1, n2, n3] = (TANALAR[sozlamaOl('cdTana')] ?? TANALAR.tun).rang, [ch, ch2] = (CHIROQLAR[sozlamaOl('cdChiroq')] ?? CHIROQLAR.oltin).rang; return rasmManzili({ n1, n2, n3, ch, ch2 }) },
})

/** Bo‘sh joy menyusining yuqorisi: fon ustiga borilganda ko‘rinadi, tanlanmasa qaytadi. */
function boshQatorlar() {
  const asl = fonOl()
  let tanlandi = false
  return {
    qatorlar: [
      { yorliq: t('Fon'), sinf: 'mn-fon', joriy: asl, kechikish: 90, ochiq: true, korsat: (k) => { if (k) fonKorsat(k); else if (!tanlandi) fonKorsat(asl) }, tanla: (k) => { tanlandi = true; sozlamaQoy('fon', k) }, variantlar: Object.entries(fonlar()).map(([k, nom]) => ({ k, nom, rasm: true, uslub: kichikUslub(k) })) },
      { yorliq: t('Mavzu'), sinf: 'mn-mavzu', joriy: ildiz.dataset.kt, ochiq: true, tanla: (k) => sozlamaQoy('mavzu', k), variantlar: [['light', t('Yorug‘'), 'yorug'], ['dark', t('Qorong‘i'), 'qorongi']].map(([k, nom, ik]) => ({ k, nom, ik })) },
    ],
    yop: () => { if (!tanlandi) fonKorsat(asl) },
  }
}

tizim.addEventListener('change', () => { mavzuQoy(localStorage.getItem('yv-mavzu')); sozlamalar.yangila() })
// Boshqa varaqda o‘zgargan sozlama bu yerda ham qo‘llanadi (yozilmaydi, faqat ko‘rsatiladi).
addEventListener('storage', (e) => {
  if (e.key === 'yv-til' && e.newValue !== til) { location.reload(); return }
  const n = Object.keys(SOZLAMALAR).find((x) => SOZLAMALAR[x].k === e.key)
  if (!n || n === 'til' || e.newValue === null) return
  const s = SOZLAMALAR[n]
  if (n === 'mavzu') mavzuQoy(e.newValue)
  else if (n === 'fon') fonKorsat(e.newValue)
  else s.qoll?.(s.bul ? e.newValue !== '0' : e.newValue)
  sozlamalar.yangila()
})

/* ---------- O‘z rasmini fon qilish ---------- */
kutilsin(ildiz.dataset.rasm ? fonKorsat(ildiz.dataset.rasm) : fonTayyorla(fonOl(), kunTun()))
async function fonQosh(fayl) {
  const { id, xato } = await rasmQosh(fayl)
  if (id) sozlamaQoy('fon', id)
  else if ($('#oyna-katta').open) sozlamalar.fonXato(xato)
  else xabarBer(xato)
}
function fonOchir(id) {
  // Avval boshqa fonga o‘tiladi: boshqa varaqlarda ham o‘chgan rasm ekranda qolmasin.
  if (fonOl() === id) { localStorage.setItem('yv-fon', 'shafaq'); fonKorsat('shafaq') }
  rasmOchir(id)
  sozlamalar.yangila()
}
const fonFayl = $('#fon-fayl')
fonFayl.addEventListener('change', () => { const f = fonFayl.files[0]; fonFayl.value = ''; if (f) fonQosh(f) })
// Rasmni sahifaning istalgan joyiga tashlasa ham bo‘ladi. Ushlanmasa brauzer faylni ochib, sahifadan chiqib ketadi.
const faylmi = (e) => e.dataTransfer?.types.includes('Files')
addEventListener('dragover', (e) => { if (faylmi(e)) { e.preventDefault(); ildiz.dataset.tashlash = '' } })
addEventListener('dragleave', (e) => { if (!e.relatedTarget) delete ildiz.dataset.tashlash })
addEventListener('drop', (e) => { delete ildiz.dataset.tashlash; if (!faylmi(e)) return; e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) fonQosh(f) })

/* ---------- Fon davomi: Chrome paneli ---------- */
async function panelYasash() {
  if (!oynaToliq()) { xabarBer(t('Avval Chrome oynasini to‘liq oching va masshtabni 100% qiling')); return }
  let joy
  try { joy = await panelSaqla(() => xabarBer(t('Mavzu yasalmoqda…'))) } catch (e) { console.error('panel', e); xabarBer(t('Mavzuni yozib bo‘lmadi. Boshqa papka tanlab ko‘ring')); return }
  if (!joy) return
  xabarYop()
  sozlamalar.yangila()
  const qadam = (matn) => yarat('li', {}, matn)
  oynaOch(t('Mavzu tayyor'), [yarat('ol', { class: 'qadamlar' },
    qadam(t('Pastdagi tugma Chrome’ning kengaytmalar sahifasini ochadi.')), qadam(t('Tepada o‘ngdagi “Dasturchi rejimi” yoqilgan bo‘lsin.')),
    qadam(t('“Ochilgan kengaytmani yuklash” ni bosib, shu papkani tanlang: {0}', joy)), qadam(t('Yangi varaq oching.'))),
  yarat('p', { class: 'izoh' }, t('Olib tashlash: Chrome sozlamalari → Tashqi ko‘rinish → standart mavzu.'))],
  () => { void kengaytma.tabs.create({ url: 'chrome://extensions/' }) }, { ha: t('Sahifani ochish'), yoq: t('Yopish') })
}

/* ---------- Xatcho‘plar va zaxira ---------- */
function zaxiraOl() {
  const sana = new Date(), url = URL.createObjectURL(new Blob([zaxiraYasa((k) => localStorage.getItem(k), sana)], { type: 'application/json' }))
  yarat('a', { href: url, download: `dockento-${sana.toISOString().slice(0, 10)}.json` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

const fayl = $('#zaxira-fayl')
fayl.addEventListener('change', async () => {
  const f = fayl.files[0]
  fayl.value = '' // shu faylning o‘zi qayta tanlansa ham ishlasin
  if (!f) return
  const z = zaxiraOqi(await f.text(), TURLAR)
  $('#oyna-katta').close()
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

void ochil()

/* ---------- Birinchi ochilish ---------- */
const davom = sessionStorage.getItem('yv-xatchop')
sessionStorage.removeItem('yv-xatchop')
if (davom && kengaytma?.bookmarks && kengaytma.topSites) xatchoplarniOl(davom === 'almashtir')
if (birinchi) {
  const tillar = yarat('div', { class: 'tanlov', role: 'radiogroup', 'aria-label': t('Til') })
  radio(tillar, { en: 'English', uz: 'O‘zbekcha' }, () => til, (x) => sozlamaQoy('til', x))
  $('#oyna').addEventListener('close', () => localStorage.removeItem(SALOM), { once: true })
  oynaOch(t('Dockento’ga xush kelibsiz'), [
    yarat('p', {}, t('Xatcho‘plaringizdan guruhlar yig‘ib beramiz yoki tayyor saytlar bilan boshlaysiz. Hammasi shu kompyuterda qoladi.')),
    yarat('div', { class: 'maydon' }, yarat('span', {}, t('Til')), tillar),
    kengaytma && yarat('p', { class: 'izoh' }, t('Chrome xatcho‘plar va ko‘p kiriladigan saytlarga ruxsat so‘raydi.')),
  ].filter(Boolean), () => { xatchoplarniOl(true) }, { ha: t('Xatcho‘plarni olish'), yoq: t('Tayyor saytlar bilan') })
}
