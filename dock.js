import { harakatsiz, JONLI, qadam, siljit } from './harakat.js'
import { maydon, menyuNuqtasi, menyuOch, menyuYop, oynaOch, xatoQatori } from './oynalar.js'
import { boshlangich, guruhSur, saytManzili, saytNomi, saytOchir, saytQoy, saytSur, saytTop, xost, yangiId, yaroqli } from './saytlar.js'
import { $, chizgi, kengaytma, oqi, radio, saqla, xabarBer, xabarYop, yarat } from './umumiy.js'

const KALIT = 'yv-guruhlar', ORALIQ = 10, RADIUS = 118
const dock = $('#dock'), ichi = $('#dock .ichi')
let guruhlar = []

const guruhTop = (id) => guruhlar.find((g) => g.id === id)

function belgi(url) {
  if (!kengaytma) return yarat('b', {}, saytNomi(url)[0])
  const m = new URL(kengaytma.runtime.getURL('/_favicon/'))
  m.searchParams.set('pageUrl', url)
  m.searchParams.set('size', '64')
  return yarat('img', { src: m.href, alt: '', draggable: 'false' })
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
  if (e.getAttribute('href') !== s.url) { e.href = s.url; e.firstElementChild.replaceChildren(belgi(s.url)) }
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

const qoshTugma = yarat('button', { type: 'button', class: 'qoshish', 'aria-label': 'Sayt qo‘shish', onclick: () => saytOynasi() }, chizgi('M12 6v12M6 12h12'))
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
  let t = 54
  dock.style.setProperty('--t', `${t}px`)
  // Guruh nomlari ham joy oladi, shuning uchun hisoblanmaydi, o‘lchab to‘g‘rilanadi.
  for (let i = 0; i < 4 && ichi.scrollWidth > joy && t > 34; i++) {
    t = Math.max(34, t - Math.ceil(((ichi.scrollWidth - joy) / ustun) * 10) / 10)
    dock.style.setProperty('--t', `${t}px`)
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

function kadrChiz(t) {
  const dt = Math.min(0.05, (t - oxirgi) / 1000 || 0.016)
  oxirgi = t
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
  if (sudrash?.boshlandi || harakatsiz() || !nozik.matches || e.pointerType !== 'mouse') return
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
  const katak = $('.katak', joy), r = katak.getBoundingClientRect(), t = s.el.offsetWidth + ORALIQ
  const boshqa = [...katak.children].filter((e) => e !== s.el)
  // Kataklar ustunma-ustun to‘ladi: har ustunda ikkita.
  const n = Math.max(0, Math.min(boshqa.length, Math.floor((x - r.left + ORALIQ / 2) / t) * 2 + (y > r.top + t - ORALIQ / 2 ? 1 : 0)))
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
      ochiladi = { id: yangiId(), nom: 'Yangi guruh', saytlar: [] }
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
    { nom: 'Sayt qo‘shish', ish: () => saytOynasi(null, id) },
    { nom: 'Nomini o‘zgartirish', ish: () => nomOynasi(id) },
    i > 0 && { nom: 'Chapga surish', ish: () => yoz(guruhSur(guruhlar, id, -1)) },
    i < guruhlar.length - 1 && { nom: 'O‘ngga surish', ish: () => yoz(guruhSur(guruhlar, id, 1)) },
    '-',
    { nom: 'Yangi guruh', ish: yangiGuruh },
    { nom: 'Guruhni o‘chirish', xavfli: true, ish: () => guruhniOchir(id) },
  ], r.x, r.y - 6, true)
}

function guruhniOchir(id) {
  const g = guruhTop(id), joy = guruhlar.indexOf(g)
  if (!g) return
  yoz(guruhlar.filter((x) => x !== g))
  xabarBer(`“${g.nom}” o‘chirildi`, 'Qaytarish', () => yoz(guruhlar.toSpliced(joy, 0, g)))
}

function saytniOchir(id) {
  const t = saytTop(guruhlar, id)
  if (!t) return
  yoz(saytOchir(guruhlar, id))
  xabarBer(`“${t.sayt.nom}” o‘chirildi`, 'Qaytarish', () => yoz(saytQoy(guruhlar, t.sayt, t.guruhId, t.joy)))
}

function saytMenyusi(id, x, y) {
  const { sayt } = saytTop(guruhlar, id)
  menyuOch([
    { nom: 'Yangi varaqda ochish', ish: () => window.open(sayt.url, '_blank', 'noopener') },
    { nom: 'Tahrirlash', ish: () => saytOynasi(id) },
    // Sudrashning klaviatura va sensorli ekran uchun muqobili.
    saytSur(guruhlar, id, -1) !== guruhlar && { nom: 'Oldinga surish', ish: () => yoz(saytSur(guruhlar, id, -1)) },
    saytSur(guruhlar, id, 1) !== guruhlar && { nom: 'Orqaga surish', ish: () => yoz(saytSur(guruhlar, id, 1)) },
    '-',
    { nom: 'O‘chirish', xavfli: true, ish: () => saytniOchir(id) },
  ], x, y)
}

dock.addEventListener('contextmenu', (e) => {
  e.preventDefault()
  const ilova = e.target.closest('.ilova'), guruh = e.target.closest('.guruh')
  tinchlan()
  if (ilova) {
    saytMenyusi(ilova.dataset.id, ...menyuNuqtasi(e, ilova))
  } else if (guruh) guruhMenyusi(guruh.dataset.id, $('.nomi', guruh))
  else menyuOch([{ nom: 'Sayt qo‘shish', ish: () => saytOynasi() }, { nom: 'Yangi guruh', ish: yangiGuruh }], e.clientX, e.clientY)
})

/* ---------- Oynalar ---------- */
function nomOynasi(id) {
  const [qator, input] = maydon('Nomi', { value: guruhTop(id).nom, maxlength: 24, 'aria-describedby': 'xato' })
  const xato = xatoQatori()
  oynaOch('Guruh nomi', [qator, xato], () => {
    const nom = input.value.trim()
    if (!nom) { xato.textContent = 'Guruhga nom yozing'; input.focus(); return false }
    yoz(guruhlar.map((g) => (g.id === id ? { ...g, nom } : g)))
  })
}

function yangiGuruh() {
  const g = { id: yangiId(), nom: 'Yangi guruh', saytlar: [] }
  yoz([...guruhlar, g])
  nomOynasi(g.id)
}

async function saytOynasi(id, guruhId) {
  const eski = id ? saytTop(guruhlar, id) : null, s = eski?.sayt
  let tanlangan = eski?.guruhId ?? guruhId ?? guruhlar.at(-1)?.id ?? 'yangi'
  const [q1, manzil] = maydon('Manzil', { value: s?.url ?? '', placeholder: 'masalan, github.com', inputmode: 'url', 'aria-describedby': 'xato' })
  const [q2, nom] = maydon('Nomi', { value: s?.nom ?? '', maxlength: 40, placeholder: 'bo‘sh qolsa, manzildan olinadi' })
  const xato = xatoQatori()
  const tanlov = yarat('div', { class: 'tanlov', role: 'radiogroup', 'aria-label': 'Guruh' })
  radio(tanlov, Object.fromEntries([...guruhlar.map((g) => [g.id, g.nom]), ['yangi', 'Yangi guruh']]), () => tanlangan, (k, _e, yangila) => { tanlangan = k; yangila() })
  const taklif = yarat('div', { class: 'taklif' })
  oynaOch(s ? 'Saytni tahrirlash' : 'Sayt qo‘shish', [q1, xato, q2, yarat('div', { class: 'maydon' }, yarat('span', {}, 'Guruh'), tanlov), taklif], () => {
    // O‘zgarmagan manzil qayta tekshirilmaydi: xatcho‘pdan kelgan http://intranet/ kabi manzil ham ishlayversin.
    const url = s && manzil.value.trim() === s.url ? s.url : saytManzili(manzil.value)
    if (!url) { xato.textContent = 'Sayt manzili noto‘g‘ri. Masalan: github.com'; manzil.focus(); return false }
    const yangi = { id: s?.id ?? yangiId(), url, nom: nom.value.trim() || saytNomi(url) }
    let royxat = guruhlar
    if (tanlangan === 'yangi') { const g = { id: yangiId(), nom: 'Yangi guruh', saytlar: [] }; royxat = [...royxat, g]; tanlangan = g.id }
    const hozir = saytTop(guruhlar, yangi.id)
    yoz(saytQoy(royxat, yangi, tanlangan, hozir?.guruhId === tanlangan ? hozir.joy : undefined))
  })
  if (s || !kengaytma) return
  // Ko‘p kiriladigan, lekin hali Dock’da yo‘q saytlar bir bosishda to‘ldiriladi.
  const bor = new Set(guruhlar.flatMap((g) => g.saytlar.map((x) => xost(x.url))))
  const kop = (await kengaytma.topSites.get()).filter((t) => /^https?:/.test(t.url) && !bor.has(xost(t.url))).slice(0, 6)
  if (kop.length) taklif.append(yarat('span', {}, 'Ko‘p kiradiganlaringiz'), ...kop.map((t) => yarat('button', { type: 'button', title: t.url, onclick: () => { manzil.value = t.url; nom.value = saytNomi(t.url); xato.textContent = '' } }, belgi(t.url), saytNomi(t.url))))
}

/* ---------- Ishga tushirish ---------- */
export async function dockniBoshla() {
  guruhlar = yaroqli(oqi(KALIT, null))
  if (!guruhlar) {
    if (kengaytma) {
      const [[daraxt], kop] = await Promise.all([kengaytma.bookmarks.getTree(), kengaytma.topSites.get()])
      const panel = daraxt.children.find((t) => t.folderType === 'bookmarks-bar') ?? daraxt.children[0]
      guruhlar = boshlangich(panel.children, kop)
    } else guruhlar = boshlangich([{ title: 'GitHub', url: 'https://github.com/' }], [])
    saqla(KALIT, guruhlar)
  }
  dock.hidden = false // ko‘rinmay tursa enini o‘lchab bo‘lmaydi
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
