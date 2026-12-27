import { harakatsiz, JONLI, qadam, siljit } from './harakat.js'
import { menyuNuqtasi, menyuOch, menyuYop } from './menyu.js'
import { maydon, oynaOch, xatoQatori } from './oynalar.js'
import { boshlangich, tayyorGuruhlar, yangilari, guruhSur, saytManzili, saytNomi, saytOchir, saytQoy, saytSur, saytTop, xost, yangiId, yaroqli } from './saytlar.js'
import { CHEGARA } from './sozlama.js'
import { t } from './til.js'
import { $, chizgi, kengaytma, oqi, radio, ruxsatOl, saqla, xabarBer, xabarYop, yarat } from './umumiy.js'

const KALIT = 'yv-guruhlar', ORALIQ = 10, RADIUS = 118
const dock = $('#dock'), ichi = $('#dock .ichi')
let guruhlar = []

/** Chiroqdum buyruqlari uchun: hozir Dock’da turgan hamma saytlar. */
export const saytlarRoyxati = () => guruhlar.flatMap((g) => g.saytlar)

const guruhTop = (id) => guruhlar.find((g) => g.id === id)

function belgi(url, nom = saytNomi(url)) {
  const harf = () => yarat('b', {}, [...nom][0].toUpperCase())
  if (!kengaytma) return harf()
  const m = new URL(kengaytma.runtime.getURL('/_favicon/'))
  m.searchParams.set('pageUrl', url)
  m.searchParams.set('size', '64')
  const img = yarat('img', { src: m.href, alt: '', draggable: 'false' })
  // Hali kirilmagan saytda Chrome bir xil kulrang globus beradi: o‘rniga nomining bosh harfi.
  globusmi(m).then((ha) => { if (ha) img.replaceWith(harf()) })
  return img
}

const rasmMatni = async (m) => { const r = await fetch(m); return new Uint8Array(await r.arrayBuffer()).join() }
let globus = null
async function globusmi(m) {
  try {
    const yoq = new URL(m)
    yoq.searchParams.set('pageUrl', 'https://yoq.invalid/')
    return (await rasmMatni(m)) === (await (globus ??= rasmMatni(yoq)))
  } catch { return false }
}

/* ---------- Chizish ---------- */
/** Element bir marta yaratiladi, keyin yangilanadi: siljish animatsiyasi va klaviatura fokusi shu bilan saqlanadi. */
const mavjud = new Map()

function ilovaOl(s) {
  let e = mavjud.get(s.id)
  if (!e) {
    e = yarat('a', { class: 'ilova', 'data-id': s.id, draggable: 'false' }, yarat('span', { class: 'plitka' }), yarat('span', { class: 'yorliq', 'aria-hidden': 'true' }))
    mavjud.set(s.id, e)
  }
  if (e.getAttribute('href') !== s.url || e.getAttribute('aria-label') !== s.nom) { e.href = s.url; e.firstElementChild.replaceChildren(belgi(s.url, s.nom || undefined)) }
  e.setAttribute('aria-label', s.nom)
  e.lastElementChild.textContent = s.nom
  return e
}

function guruhOl(g) {
  let e = mavjud.get(g.id)
  if (!e) {
    e = yarat('section', { class: 'guruh', 'data-id': g.id },
      yarat('button', { type: 'button', class: 'nomi', 'aria-haspopup': 'menu', onclick: (x) => guruhMenyusi(g.id, x.currentTarget) }), yarat('div', { class: 'katak' }))
    mavjud.set(g.id, e)
  }
  e.setAttribute('aria-label', g.nom)
  e.firstElementChild.textContent = g.nom
  e.lastElementChild.replaceChildren(...g.saytlar.map(ilovaOl))
  return e
}

const qoshTugma = yarat('button', { type: 'button', class: 'qoshish', 'aria-label': t('Sayt qo‘shish'), onclick: () => saytOynasi() }, chizgi('M12 6v12M6 12h12'))
const fokusli = () => [...ichi.querySelectorAll('.nomi,.ilova,.qoshish')]

function chiz(jonli = true) {
  const faol = document.activeElement, tartib = fokusli().indexOf(faol)
  const ish = () => { ichi.replaceChildren(...guruhlar.map(guruhOl), qoshTugma); olchamla() }
  if (jonli) siljit(elementlar, ish)
  else ish()
  const bor = new Set(guruhlar.flatMap((g) => [g.id, ...g.saytlar.map((s) => s.id)]))
  for (const id of mavjud.keys()) if (!bor.has(id)) mavjud.delete(id)
  markazlar = []
  // DOM’da ko‘chirilgan element fokusni yo‘qotadi; o‘chirilgan bo‘lsa fokus qo‘shnisiga o‘tadi.
  if (tartib >= 0) { const f = fokusli(); (f.includes(faol) ? faol : f[Math.min(tartib, f.length - 1)]).focus({ preventScroll: true }) }
}

const elementlar = () => [...dock.querySelectorAll('.dock-fon,.ilova,.nomi,.qoshish')]

/** Ustunlar ko‘paysa plitkalar kichrayadi; eng kichigida ham sig‘masa Dock yon tomonga aylanadi. */
function olchamla() {
  const ustun = [...ichi.querySelectorAll('.katak')].reduce((j, k) => j + Math.max(1, Math.ceil(k.childElementCount / 2)), 1)
  const joy = innerWidth - 136 // ikki chetda sozlama tugmasiga joy
  delete dock.dataset.tor
  let eni = { kichik: 44, katta: 64 }[localStorage.getItem('yv-dock')] ?? 54
  dock.style.setProperty('--t', `${eni}px`)
  // Guruh nomlari ham joy oladi, shuning uchun hisoblanmaydi, o‘lchab to‘g‘rilanadi.
  for (let i = 0; i < 5 && ichi.scrollWidth > joy && eni > 34; i++) {
    eni = Math.max(34, eni - Math.ceil(((ichi.scrollWidth - joy) / ustun) * 10) / 10)
    dock.style.setProperty('--t', `${eni}px`)
  }
  dock.toggleAttribute('data-tor', ichi.scrollWidth > joy)
}

/** Har o‘zgarish shu yerdan o‘tadi. Eski “Qaytarish” taklifi yopiladi: u endi boshqa holatga tegishli. */
function yoz(yangi) {
  guruhlar = yangi
  saqla(KALIT, guruhlar)
  xabarYop()
  chiz()
}

/** Dock chegarasi: vidjetlardagi uchta sozlamaning o‘zi, faqat Dock’niki alohida saqlanadi. */
export const DOCK_CHEGARA = CHEGARA.map((x) => ({ ...x, nomi: `dock-${x.kalit}`, k: `yv-dock-${x.kalit}` }))
function atributlar() {
  dock.toggleAttribute('data-nomsiz', localStorage.getItem('yv-dock-nomlar') === '0')
  dock.toggleAttribute('data-tekis', localStorage.getItem('yv-dock-kattalash') === '0')
  for (const x of DOCK_CHEGARA) dock.setAttribute(`data-s-${x.kalit}`, localStorage.getItem(x.k) ?? Object.keys(x.v)[0])
}
/** Sozlama o‘zgarganda: belgilar o‘lchami va nomlari. */
export function dockSozla() {
  siljit(elementlar, () => { atributlar(); olchamla() })
  markazlar = []
}

/* ---------- Kattalashish ---------- */
// macOS’dagidek: kursorga yaqin plitkalar kattalashadi va bir-biridan qochadi. Har biri o‘z prujinasida, shuning uchun
// kursor tez yursa ham sakramaydi. Faqat transform o‘zgaradi, tartib qayta hisoblanmaydi.
const kattalik = new WeakMap()
let kursor = null, kadr = 0, oxirgi = 0, markazlar = []

function markazlarniOl() {
  markazlar = [...dock.querySelectorAll('.ilova')].map((e) => {
    // offset* — transform’ni hisobga olmaydi, kattalashib turganda ham asl joyi chiqadi.
    let x = e.offsetWidth / 2, y = e.offsetHeight / 2
    for (let o = e; o && o !== dock; o = o.offsetParent) { x += o.offsetLeft; y += o.offsetTop }
    return [e, x, y]
  })
}

function kadrChiz(vaqt) {
  const dt = Math.min(0.05, (vaqt - oxirgi) / 1000 || 0.016)
  oxirgi = vaqt
  let harakatda = false
  for (const [e, mx, my] of markazlar) {
    let s = 1, x = 0, y = 0
    if (kursor) {
      const dx = mx - kursor[0], dy = my - kursor[1], d = Math.hypot(dx, dy), n = Math.min(1, d / RADIUS)
      s = 1 + 0.36 * ((Math.cos(n * Math.PI) + 1) / 2)
      const itar = Math.sin(n * Math.PI) * 9
      if (d > 0.5) { x = (dx / d) * itar; y = (dy / d) * itar * 0.6 }
    }
    const h = kattalik.get(e) ?? { s: [1, 0], x: [0, 0], y: [0, 0] }
    const tur = { sonish: 0.9, javob: 0.2 }
    h.s = qadam(...h.s, s, dt, tur); h.x = qadam(...h.x, x, dt, tur); h.y = qadam(...h.y, y, dt, tur)
    const tinch = Math.abs(h.s[0] - s) < 0.001 && Math.abs(h.x[0] - x) < 0.05 && Math.abs(h.y[0] - y) < 0.05 && Math.abs(h.s[1]) < 0.01
    if (tinch) { h.s = [s, 0]; h.x = [x, 0]; h.y = [y, 0] } else harakatda = true
    kattalik.set(e, h)
    const p = e.firstElementChild
    p.style.transform = tinch && s === 1 ? '' : `translate(${h.x[0].toFixed(2)}px,${h.y[0].toFixed(2)}px) scale(${h.s[0].toFixed(4)})`
    e.style.zIndex = s > 1.25 ? 2 : s > 1.05 ? 1 : ''
  }
  kadr = harakatda ? requestAnimationFrame(kadrChiz) : 0
}
function uygot() { if (!kadr) { oxirgi = performance.now(); kadr = requestAnimationFrame(kadrChiz) } }

const nozik = matchMedia('(hover: hover) and (pointer: fine)')
dock.addEventListener('pointermove', (e) => {
  if (localStorage.getItem('yv-dock-kattalash') === '0' || sudrash?.boshlandi || harakatsiz() || !nozik.matches || e.pointerType !== 'mouse') return
  const r = dock.getBoundingClientRect()
  if (!markazlar.length) markazlarniOl()
  kursor = [e.clientX - r.x + ichi.scrollLeft, e.clientY - r.y]
  uygot()
})
const tinchlan = () => { kursor = null; uygot() }
dock.addEventListener('pointerleave', tinchlan)

/* ---------- Sudrash ---------- */
let sudrash = null

dock.addEventListener('dragstart', (e) => e.preventDefault())
dock.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.ilova')
  if (!el || e.button || e.pointerType === 'touch' || sudrash) return
  const r = el.getBoundingClientRect()
  sudrash = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.x, dy: e.clientY - r.y, boshlandi: false }
})

addEventListener('pointermove', (e) => {
  const s = sudrash
  if (!s || e.pointerId !== s.id) return
  if (!s.boshlandi) {
    // Qo‘l titrashi sudrash deb olinmasin.
    if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6) return
    boshlaSudrash(s)
  }
  s.nusxa.style.transform = `translate(${e.clientX - s.dx}px,${e.clientY - s.dy}px) scale(1.14)`
  joylash(e.clientX, e.clientY)
})

function boshlaSudrash(s) {
  s.boshlandi = true
  tinchlan()
  s.nusxa = s.el.firstElementChild.cloneNode(true)
  s.nusxa.className = 'plitka sudralmoqda'
  s.nusxa.style.cssText = `width:${s.el.offsetWidth}px;height:${s.el.offsetHeight}px`
  document.body.append(s.nusxa)
  s.el.dataset.bosh = ''
  document.body.dataset.sudrash = ''
}

function joylash(x, y) {
  const s = sudrash, q = qoshTugma.getBoundingClientRect(), d = dock.getBoundingClientRect()
  const yaqin = y > d.top - 40
  s.yangi = yaqin && x > q.left - 6 && x < q.right + 20
  qoshTugma.toggleAttribute('data-nishon', s.yangi)
  if (!yaqin || s.yangi) return
  const joy = [...ichi.querySelectorAll('.guruh')].find((g) => { const r = g.getBoundingClientRect(); return x > r.left - 14 && x < r.right + 14 })
  if (!joy) return
  const katak = $('.katak', joy), r = katak.getBoundingClientRect(), qadami = s.el.offsetWidth + ORALIQ
  const boshqa = [...katak.children].filter((e) => e !== s.el)
  // Kataklar ustunma-ustun to‘ladi: har ustunda ikkita.
  const n = Math.max(0, Math.min(boshqa.length, Math.floor((x - r.left + ORALIQ / 2) / qadami) * 2 + (y > r.top + qadami - ORALIQ / 2 ? 1 : 0)))
  if (s.el.parentElement === katak && [...katak.children].indexOf(s.el) === n) return
  siljit(elementlar, () => { katak.insertBefore(s.el, boshqa[n] ?? null); olchamla() })
}

/** Sudrab qo‘yib yuborilganda brauzer “click” ham yuboradi — sayt ochilib ketmasin. */
function clickniTos(tugmaBosiq) {
  const tos = (e) => { e.preventDefault(); e.stopPropagation() }
  const ochir = () => setTimeout(() => removeEventListener('click', tos, true), 60)
  addEventListener('click', tos, true)
  // Esc bosilganda tugma hali qo‘yib yuborilmagan: click undan keyin keladi.
  if (tugmaBosiq) addEventListener('pointerup', ochir, { once: true })
  else ochir()
}

function tugatSudrash(bekor) {
  const s = sudrash
  sudrash = null
  if (!s?.boshlandi) return
  delete document.body.dataset.sudrash
  qoshTugma.removeAttribute('data-nishon')
  clickniTos(bekor)

  let ochiladi = null
  if (bekor) chiz()
  else {
    const hammasi = new Map(guruhlar.flatMap((g) => g.saytlar.map((x) => [x.id, x])))
    let yangi = [...ichi.querySelectorAll('.guruh')].map((g) => ({ ...guruhTop(g.dataset.id), saytlar: [...g.querySelectorAll('.ilova')].map((e) => hammasi.get(e.dataset.id)) }))
    if (s.yangi) {
      ochiladi = { id: yangiId(), nom: t('Yangi guruh'), saytlar: [] }
      yangi = saytQoy([...yangi, ochiladi], hammasi.get(s.el.dataset.id), ochiladi.id)
    }
    yoz(yangi)
  }

  const { el } = s
  const tugat = () => { delete el.dataset.bosh; s.nusxa.remove(); if (ochiladi) nomOynasi(ochiladi.id) }
  if (harakatsiz()) { tugat(); return }
  for (const a of el.getAnimations()) a.cancel()
  const r = el.getBoundingClientRect()
  s.nusxa.animate([{ transform: s.nusxa.style.transform }, { transform: `translate(${r.x}px,${r.y}px) scale(1)` }], { ...JONLI, fill: 'forwards' }).finished.then(tugat, tugat)
}
addEventListener('pointerup', (e) => { if (e.pointerId === sudrash?.id) tugatSudrash(false) })
addEventListener('pointercancel', (e) => { if (e.pointerId === sudrash?.id) tugatSudrash(true) })
addEventListener('blur', () => { if (sudrash) tugatSudrash(true) })
addEventListener('keydown', (e) => { if (e.key === 'Escape' && sudrash?.boshlandi) { e.preventDefault(); tugatSudrash(true) } })

/* ---------- Menyu ---------- */
function guruhMenyusi(id, el) {
  const i = guruhlar.findIndex((g) => g.id === id), r = el.getBoundingClientRect()
  menyuOch([
    { ik: 'vidjet-qoshish', nom: t('Sayt qo‘shish'), fokussiz: true, ish: () => saytOynasi(null, id) },
    { ik: 'tahrir', nom: t('Nomini o‘zgartirish'), fokussiz: true, ish: () => nomOynasi(id) },
    i > 0 && { ik: 'chapga', nom: t('Chapga surish'), ish: () => yoz(guruhSur(guruhlar, id, -1)) },
    i < guruhlar.length - 1 && { ik: 'ongga', nom: t('O‘ngga surish'), ish: () => yoz(guruhSur(guruhlar, id, 1)) },
    '-',
    { ik: 'guruh', nom: t('Yangi guruh'), fokussiz: true, ish: yangiGuruh },
    { ik: 'olib-tashlash', nom: t('Guruhni o‘chirish'), xavfli: true, fokussiz: true, ish: () => guruhniOchir(id) },
  ], r.x + r.width / 2, r.y, { langar: el, tepada: true, ortga: el })
}

function guruhniOchir(id) {
  const g = guruhTop(id), joy = guruhlar.indexOf(g)
  if (!g) return
  yoz(guruhlar.filter((x) => x !== g))
  xabarBer(t('“{0}” o‘chirildi', g.nom), t('Qaytarish'), () => yoz(guruhlar.toSpliced(joy, 0, g)))
}

function saytniOchir(id) {
  const s = saytTop(guruhlar, id)
  if (!s) return
  yoz(saytOchir(guruhlar, id))
  xabarBer(t('“{0}” o‘chirildi', s.sayt.nom), t('Qaytarish'), () => yoz(saytQoy(guruhlar, s.sayt, s.guruhId, s.joy)))
}

function saytMenyusi(id, x, y) {
  const { sayt } = saytTop(guruhlar, id)
  menyuOch([
    { ik: 'ochish', nom: t('Yangi varaqda ochish'), ish: () => window.open(sayt.url, '_blank', 'noopener') },
    { ik: 'manzil', nom: t('Manzilini nusxalash'), ish: () => navigator.clipboard.writeText(sayt.url).then(() => xabarBer(t('Manzil nusxalandi')), () => xabarBer(t('Nusxalab bo‘lmadi'))) },
    { ik: 'tahrir', nom: t('Tahrirlash…'), fokussiz: true, ish: () => saytOynasi(id) },
    // Sudrashning klaviatura va sensorli ekran uchun muqobili.
    saytSur(guruhlar, id, -1) !== guruhlar && { ik: 'chapga', nom: t('Oldinga surish'), ish: () => yoz(saytSur(guruhlar, id, -1)) },
    saytSur(guruhlar, id, 1) !== guruhlar && { ik: 'ongga', nom: t('Orqaga surish'), ish: () => yoz(saytSur(guruhlar, id, 1)) },
    '-',
    { ik: 'olib-tashlash', nom: t('O‘chirish'), xavfli: true, fokussiz: true, ish: () => saytniOchir(id) },
  ], x, y, { langar: mavjud.get(id), tepada: true, ortga: mavjud.get(id) })
}

dock.addEventListener('contextmenu', (e) => {
  e.preventDefault()
  const ilova = e.target.closest('.ilova'), guruh = e.target.closest('.guruh')
  tinchlan()
  if (ilova) {
    saytMenyusi(ilova.dataset.id, ...menyuNuqtasi(e, ilova))
  } else if (guruh) guruhMenyusi(guruh.dataset.id, $('.nomi', guruh))
  else menyuOch([{ ik: 'vidjet-qoshish', nom: t('Sayt qo‘shish'), fokussiz: true, ish: () => saytOynasi() }, { ik: 'guruh', nom: t('Yangi guruh'), fokussiz: true, ish: yangiGuruh }], e.clientX, e.clientY)
})

/* ---------- Oynalar ---------- */
function nomOynasi(id) {
  const [qator, input] = maydon(t('Nomi'), { value: guruhTop(id).nom, maxlength: 24, 'aria-describedby': 'xato' })
  const xato = xatoQatori()
  oynaOch(t('Guruh nomi'), [qator, xato], () => {
    const nom = input.value.trim()
    if (!nom) { xato.textContent = t('Guruhga nom yozing'); input.focus(); return false }
    yoz(guruhlar.map((g) => (g.id === id ? { ...g, nom } : g)))
  })
}

function yangiGuruh() {
  const g = { id: yangiId(), nom: t('Yangi guruh'), saytlar: [] }
  yoz([...guruhlar, g])
  nomOynasi(g.id)
}

async function saytOynasi(id, guruhId) {
  const eski = id ? saytTop(guruhlar, id) : null, s = eski?.sayt
  let tanlangan = eski?.guruhId ?? guruhId ?? guruhlar.at(-1)?.id ?? 'yangi'
  const [q1, manzil] = maydon(t('Manzil'), { value: s?.url ?? '', placeholder: t('masalan, github.com'), inputmode: 'url', 'aria-describedby': 'xato' })
  const [q2, nom] = maydon(t('Nomi'), { value: s?.nom ?? '', maxlength: 40, placeholder: t('bo‘sh qolsa, manzildan olinadi') })
  const xato = xatoQatori()
  const tanlov = yarat('div', { class: 'tanlov', role: 'radiogroup', 'aria-label': t('Guruh') })
  radio(tanlov, Object.fromEntries([...guruhlar.map((g) => [g.id, g.nom]), ['yangi', t('Yangi guruh')]]), () => tanlangan, (k, _e, yangila) => { tanlangan = k; yangila() })
  const taklif = yarat('div', { class: 'taklif' })
  oynaOch(s ? t('Saytni tahrirlash') : t('Sayt qo‘shish'), [q1, xato, q2, yarat('div', { class: 'maydon' }, yarat('span', {}, t('Guruh')), tanlov), taklif], () => {
    // O‘zgarmagan manzil qayta tekshirilmaydi: xatcho‘pdan kelgan http://intranet/ kabi manzil ham ishlayversin.
    const url = s && manzil.value.trim() === s.url ? s.url : saytManzili(manzil.value)
    if (!url) { xato.textContent = t('Sayt manzili noto‘g‘ri. Masalan: github.com'); manzil.focus(); return false }
    const yangi = { id: s?.id ?? yangiId(), url, nom: nom.value.trim() || saytNomi(url) }
    let royxat = guruhlar
    if (tanlangan === 'yangi') { const g = { id: yangiId(), nom: t('Yangi guruh'), saytlar: [] }; royxat = [...royxat, g]; tanlangan = g.id }
    const hozir = saytTop(guruhlar, yangi.id)
    yoz(saytQoy(royxat, yangi, tanlangan, hozir?.guruhId === tanlangan ? hozir.joy : undefined))
  })
  if (s || !kengaytma) return
  // Ko‘p kiriladigan, lekin hali Dock’da yo‘q saytlar bir bosishda to‘ldiriladi.
  const takliflar = async () => {
    const bor = new Set(guruhlar.flatMap((g) => g.saytlar.map((x) => xost(x.url))))
    const kop = (await kengaytma.topSites.get()).filter((x) => /^https?:/.test(x.url) && !bor.has(xost(x.url))).slice(0, 6)
    taklif.replaceChildren(...(kop.length ? [yarat('span', {}, t('Ko‘p kiradiganlaringiz'))] : []), ...kop.map((x) => yarat('button', { type: 'button', title: x.url, onclick: () => { manzil.value = x.url; nom.value = saytNomi(x.url); xato.textContent = '' } }, belgi(x.url), saytNomi(x.url))))
  }
  if (kengaytma.topSites) await takliflar()
  else taklif.append(yarat('button', { type: 'button', class: 'oddiy', onclick: async () => { if (await ruxsatOl('topSites')) await takliflar() } }, t('Ko‘p kiradiganlarni ko‘rsatish')))
}

/* ---------- Xatcho‘plar ---------- */
/** Xatcho‘plardan guruhlar. Tugma bosilganda chaqiriladi: Chrome ruxsatni faqat foydalanuvchi harakatida so‘raydi. */
export async function xatchoplarniOl(almashtir = false) {
  if (!(await ruxsatOl('bookmarks', 'topSites'))) { xabarBer(t('Ruxsat berilmadi')); return }
  // Ruxsat berilgan, lekin API shu sahifada hali ko‘rinmasa: yangilangandan keyin davom etadi.
  if (!kengaytma.bookmarks || !kengaytma.topSites) { sessionStorage.setItem('yv-xatchop', almashtir ? 'almashtir' : 'qosh'); location.reload(); return }
  const [[daraxt], kop] = await Promise.all([kengaytma.bookmarks.getTree(), kengaytma.topSites.get()])
  const panel = daraxt.children.find((x) => x.folderType === 'bookmarks-bar') ?? daraxt.children[0]
  const oldin = guruhlar, asos = almashtir ? [] : guruhlar, yangi = yangilari(asos, boshlangich(panel.children, kop))
  if (!yangi.length) { xabarBer(t('Yangi xatcho‘p topilmadi')); return }
  yoz([...asos, ...yangi])
  xabarBer(t('Saytlar qo‘shildi'), t('Qaytarish'), () => yoz(oldin))
}

/* ---------- Ishga tushirish ---------- */
/** @param {boolean} birinchi birinchi ochilish oynasi hali yopilmagan: til almashsa tayyor guruhlar ham shu tilda qayta yoziladi */
export async function dockniBoshla(birinchi) {
  guruhlar = birinchi ? null : yaroqli(oqi(KALIT, null))
  if (!guruhlar) {
    guruhlar = tayyorGuruhlar()
    saqla(KALIT, guruhlar)
  }
  dock.hidden = false // ko‘rinmay tursa enini o‘lchab bo‘lmaydi
  atributlar()
  chiz(false)
  addEventListener('resize', () => { olchamla(); markazlar = [] })
  ichi.addEventListener('wheel', (e) => { if (!e.deltaX) ichi.scrollLeft += e.deltaY }, { passive: true })
  // Boshqa varaqda o‘zgargan tartib shu yerda ham ko‘rinsin, aks holda eskisi yangisini bosib yozadi.
  addEventListener('storage', (e) => {
    const yangi = e.key === KALIT && yaroqli(oqi(KALIT, null))
    if (!yangi) return
    if (sudrash) tugatSudrash(true)
    menyuYop()
    xabarYop()
    guruhlar = yangi
    chiz()
  })
}
