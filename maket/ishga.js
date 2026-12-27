// Sozlash maketi: haqiqiy vidjetlar namunaviy ma’lumot bilan. Hech narsa saqlanmaydi, internetga chiqilmaydi.
import { CHIROQLAR, TANALAR } from '../chiroqdum/ranglar.js'
import { harakatsiz, siljit } from '../harakat.js'
import { bogla, hajm, joylashtir } from '../joylash.js'
import { $, chizgi, radio, yarat } from '../umumiy.js'
import musiqa from '../vidjetlar/musiqa.js'
import obHavo from '../vidjetlar/ob-havo.js'
import tezlik from '../vidjetlar/tezlik.js'
import kalendar from './kalendar.js'
import { menyuOch, menyuOchiqmi, menyuYop, uslubOl, uslubQoy } from './menyu.js'
import { farqMatni, SHAHARLAR, zonaFarqi } from './shaharlar.js'
import { sozlamalarniYasa } from './sozlamalar.js'
import soat from './soat.js'
import { MATERIALLAR, RANGLAR, TARIF, toliq } from './sozlama.js'

const VIDJETLAR = Object.fromEntries([musiqa, obHavo, soat, kalendar, tezlik].map((v) => [v.id, v]))
const OLCHAM_NOMI = { kichik: 'Kichik', orta: 'O‘rta', katta: 'Katta' }
const BOSH = [['musiqa', 'orta', 'chap', 0, 0], ['ob-havo', 'orta', 'chap', 0, 2], ['kalendar', 'kichik', 'ong', 0, 0], ['soat', 'kichik', 'ong', 2, 0], ['tezlik', 'kichik', 'ong', 0, 2]]
const yangiRoyxat = () => BOSH.map(([tur, olcham, chet, u, q]) => ({ id: tur, tur, olcham, chet, u, q, s: {} }))
let royxat = yangiRoyxat()

/* ---------- Namunaviy ma’lumot ---------- */
const muqova = (a, b, c) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="300" fill="url(#a)"/><circle cx="205" cy="105" r="62" fill="${c}"/><path d="M0 230C80 170 150 260 300 180V300H0Z" fill="#fff" opacity=".2"/><path d="M0 262C90 210 180 290 300 226V300H0Z" fill="#000" opacity=".25"/></svg>`)}`
const QOSHIQLAR = [['Tungi shahar', 'Sayyora', 'Yo‘llar', '#5B2BD8', '#FF5E8A', '#FFC46B', ['#7A45D6', '#3B1C86']], ['Dengiz bo‘yida', 'Nilufar', 'Yoz', '#0E7C9E', '#2FD0B0', '#FFF1B8', ['#168AA0', '#0A4A66']], ['Kuz bargi', 'Oqshom', 'Fasllar', '#A2371C', '#F2A23A', '#FFE3B0', ['#B9551F', '#6C260F']]]
let q = 0
const qoshiq = { ijroda: true, joy: 74, vaqt: Date.now() }
const musiqaHolati = () => { const [nom, ijrochi, albom, a, b, c] = QOSHIQLAR[q]; return { nom, ijrochi, albom, rasm: muqova(a, b, c), davomi: 214, tezlik: 1, mumkin: { otish: true, keyingi: true, oldingi: true }, ...qoshiq } }
const obuna = new Map(), oxirgi = new Map()
const tarqat = (m, x) => { oxirgi.set(m, x); for (const f of obuna.get(m) ?? []) f(x) }
const kuzat = (m, f) => { if (!obuna.has(m)) obuna.set(m, new Set()); obuna.get(m).add(f); if (oxirgi.has(m)) f(oxirgi.get(m)); return () => obuna.get(m).delete(f) }
function buyruq(nom, x) {
  const hozir = qoshiq.joy + (qoshiq.ijroda ? (Date.now() - qoshiq.vaqt) / 1000 : 0)
  if (nom === 'ijro') Object.assign(qoshiq, { ijroda: x, joy: hozir, vaqt: Date.now() })
  else if (nom === 'otish') Object.assign(qoshiq, { joy: x, vaqt: Date.now() })
  else { q = (q + (nom === 'keyingi' ? 1 : QOSHIQLAR.length - 1)) % QOSHIQLAR.length; Object.assign(qoshiq, { joy: 0, vaqt: Date.now(), ijroda: true }); setTimeout(() => royxat.filter((v) => v.tur === 'musiqa').forEach(qobiqla), 0) }
  tarqat('musiqa', musiqaHolati())
}
const MB = 1048576
let oqim = 4
const tik = () => { tarqat('soniya', new Date()); oqim = Math.max(0.3, Math.min(11, oqim + (Math.random() - 0.48) * 3)); tarqat('tezlik', { past: oqim * MB, yuqori: oqim * MB * 0.12, ulangan: true }); setTimeout(tik, 1000 - (Date.now() % 1000) + 4) }

/* Ob-havo so‘rovi o‘rniga tayyor javob: shaharga qarab iqlimi har xil. */
globalThis.fetch = async (url) => {
  if (url.includes('geocoding')) { const n = new URL(url).searchParams.get('name').toLowerCase(); return new Response(JSON.stringify({ results: SHAHARLAR.filter((s) => s.nom.toLowerCase().includes(n)).map((s) => ({ name: s.nom, latitude: s.lat, longitude: s.lon, timezone: s.zona })) })) }
  const p = new URL(url).searchParams, lat = +p.get('latitude'), sh = SHAHARLAR.find((s) => Math.abs(s.lat - lat) < 0.01) ?? SHAHARLAR[0]
  const siljish = (zonaFarqi(sh.zona, new Date()) - new Date().getTimezoneOffset()) * 60, asos = Math.round(26 - Math.abs(lat) * 0.62), kodlar = [[3, 71, 2, 0], [61, 3, 80, 2], [0, 1, 2, 0], [2, 95, 61, 1]][Math.abs(Math.round(lat)) % 4]
  const joy = new Date(Date.now() + siljish * 1000), kun0 = Date.UTC(joy.getUTCFullYear(), joy.getUTCMonth(), joy.getUTCDate())
  const soatlar = Array.from({ length: 144 }, (_, i) => i), kunlar = Array.from({ length: 6 }, (_, i) => i), kunmi = (h) => +(h % 24 >= 7 && h % 24 < 18)
  return new Response(JSON.stringify({
    utc_offset_seconds: siljish, current: { temperature_2m: asos + 2, apparent_temperature: asos - 1, weather_code: kodlar[0], is_day: kunmi(joy.getUTCHours()) },
    hourly: { time: soatlar.map((h) => new Date(kun0 + h * 36e5).toISOString().slice(0, 16)), temperature_2m: soatlar.map((h) => asos + Math.sin(((h % 24) - 9) / 3.8) * 4), weather_code: soatlar.map((h) => kodlar[Math.floor(h / 5) % 4]), is_day: soatlar.map(kunmi) },
    daily: { time: kunlar.map((k) => new Date(kun0 + k * 864e5).toISOString().slice(0, 10)), weather_code: kunlar.map((k) => kodlar[k % 4]), temperature_2m_max: kunlar.map((k) => asos + 4 + ((k * 3) % 5)), temperature_2m_min: kunlar.map((k) => asos - 4 - ((k * 2) % 4)) },
  }))
}

/* ---------- Vidjetlar ---------- */
const maydon = $('#maydon'), ishlayotgan = new Map()

/** Ko‘rinish atributlari qobiqda: vidjet qayta boshlanmaydi. */
function qobiqla(v) {
  const e = ishlayotgan.get(v.id)?.el, s = toliq(v.tur, v.s)
  if (!e) return
  const [a, b, c, d] = RANGLAR[s.rang].r
  e.dataset.material = s.material
  for (const t of TARIF[v.tur]) if (t.tur !== 'shahar') e.dataset[`s${t.kalit[0].toUpperCase()}${t.kalit.slice(1)}`] = s[t.kalit]
  for (const [k, x] of Object.entries({ '--r-tun': a, '--r-kun': b, '--r-ust': c, '--r-past': d })) e.style.setProperty(k, x)
  if (v.tur === 'musiqa') { const [u, p] = QOSHIQLAR[q][6]; e.style.setProperty('--m-ust', u); e.style.setProperty('--m-past', p) }
}
function boshla(v) {
  const eski = ishlayotgan.get(v.id), el = eski?.el ?? yarat('section', { class: 'vidjet-qobiq', tabindex: '0', 'data-id': v.id, 'aria-label': `${VIDJETLAR[v.tur].nom} vidjeti` })
  eski?.toxtat()
  el.dataset.olcham = v.olcham
  el.dataset.tur = v.tur
  const ichi = yarat('div', { class: 'vidjet-ichi' }), s = toliq(v.tur, v.s)
  el.replaceChildren(ichi)
  const yozuv = { el, toxtat: () => {} }
  ishlayotgan.set(v.id, yozuv)
  qobiqla(v)
  let kz = kuzat
  if (v.tur === 'ob-havo') { kz = (m, f) => (m === 'birlik' ? (f(s.birlik), () => {}) : kuzat(m, f)); osmonKuzat(el, ichi) }
  if (v.tur === 'tezlik' && s.birlik === 'bit') kz = (m, f) => kuzat(m, m !== 'tezlik' ? f : (x) => { f({ ...x, past: x.past * 8, yuqori: x.yuqori * 8 }); for (const k of ichi.querySelectorAll('small')) k.textContent = k.textContent.replace('B/s', 'bit/s'); for (const n of $('.tezlik-choqqi', ichi)?.childNodes ?? []) if (n.data === 'B') n.data = 'bit' })
  const eskiToxta = VIDJETLAR[v.tur].boshla(ichi, { olcham: v.olcham, sozlama: s, kuzat: kz, buyruq, sozlamaQoy(k, x) { v.s = { ...v.s, [k]: x }; if (tanlangan === v.id) oynachaChiz() } })
  yozuv.toxtat = () => { eskiToxta?.(); yozuv.kuz?.disconnect() }
  return el
}
/** Osmon foni ob-havo holatiga qarab: holat vidjetning o‘z matnidan o‘qiladi (faqat maketda). */
function osmonKuzat(el, ichi) {
  const oqi = () => { const m = ichi.textContent, tun = new Date().getHours() < 7 || new Date().getHours() >= 18; el.dataset.osmon = /Yomg|Jala|Momaq/.test(m.slice(0, 40)) ? 'yomgir' : /Qor/.test(m.slice(0, 40)) ? 'qor' : tun ? 'tun' : /Ochiq/.test(m.slice(0, 40)) ? 'ochiq' : 'bulut' }
  const k = new MutationObserver(oqi)
  k.observe(ichi, { childList: true, subtree: true })
}
const chegara = () => ({ eni: innerWidth, boyi: innerHeight - 16, tosiq: ['#dock', '#vaqt-joyi', '#maket-izoh'].map((s) => $(s).getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height })) })

/* ---------- Tarix ---------- */
const ildiz = document.documentElement
const tarix = []
/** O‘zgarishdan oldin chaqiriladi: Ctrl+Z shu holatga qaytaradi. */
const eslab = (holat = royxat) => { tarix.push(structuredClone(holat)); if (tarix.length > 50) tarix.shift() }
function qayta(yangi) {
  siljit(qobiqlar, () => {
    royxat = yangi
    for (const [id, w] of ishlayotgan) if (!royxat.some((v) => v.id === id)) { w.toxtat(); w.el.remove(); ishlayotgan.delete(id) }
    for (const v of royxat) { const e = boshla(v); if (!e.isConnected) maydon.append(e) }
    qoy()
  })
}
function orqaga() {
  if (!tarix.length) { xabar('Bekor qiladigan narsa yo‘q'); return }
  yopish()
  qayta(tarix.pop())
}

function qoy() {
  const t = royxat.find((v) => v.id === tanlangan), tartib = t ? [t, ...royxat.filter((v) => v !== t)] : royxat, j = joylashtir(tartib, chegara())
  for (const v of royxat) { const { el } = ishlayotgan.get(v.id), n = j.get(v.id); el.hidden = !n; if (n) { el.style.left = `${n[0]}px`; el.style.top = `${n[1]}px` } }
}
const qobiqlar = () => [...maydon.querySelectorAll('.vidjet-qobiq:not([hidden])')]

/* ---------- Sozlash oynachasi ---------- */
const oynacha = $('#sozlagich')
let tanlangan = null, bolim = 'korinish'
const ol = () => royxat.find((v) => v.id === tanlangan)

function ozgartir(kalit, x) {
  const v = ol()
  eslab()
  v.s = { ...v.s, [kalit]: x }
  if (kalit === 'material' || kalit === 'rang') qobiqla(v)
  else boshla(v)
  oynachaChiz()
}
const guruh = (nom, ...ichi) => yarat('div', { class: 'sz-guruh' }, yarat('span', { class: 'sz-nom' }, nom), ...ichi)
function tanlov(nom, v, joriy, tanla, sinf = 'tanlov', ichi) {
  const j = yarat('div', { class: sinf, role: 'radiogroup', 'aria-label': nom })
  radio(j, v, () => joriy, (k) => tanla(k), ichi)
  return j
}
function shaharMaydoni(t, s, tur) {
  const id = 'sz-shahar', hozir = new Date(), bosh = tur === 'soat' ? [{ nom: 'Shu yerdagi vaqt', zona: null }] : []
  const input = yarat('input', { type: 'text', role: 'combobox', 'aria-label': t.nom, 'aria-expanded': 'false', 'aria-controls': id, 'aria-autocomplete': 'list', placeholder: 'Shahar nomi', autocomplete: 'off', spellcheck: 'false', value: s.shahar?.nom ?? (tur === 'soat' ? 'Shu yerdagi vaqt' : 'Toshkent') })
  const royxati = yarat('ul', { id, role: 'listbox', 'aria-label': t.nom, class: 'sz-royxat', hidden: true })
  let topildi = [], faol = 0
  const tanla = (x) => ozgartir('shahar', x.zona || tur !== 'soat' ? { ...x } : null)
  const belgila = (i) => { faol = i; [...royxati.children].forEach((e, n) => e.setAttribute('aria-selected', String(n === i))); const e = royxati.children[i]; if (e) { input.setAttribute('aria-activedescendant', e.id); if (e.offsetTop < royxati.scrollTop) royxati.scrollTop = e.offsetTop; else if (e.offsetTop + e.offsetHeight > royxati.scrollTop + royxati.clientHeight) royxati.scrollTop = e.offsetTop + e.offsetHeight - royxati.clientHeight } }
  const och = (matn) => {
    const m = matn.trim().toLowerCase()
    topildi = [...bosh, ...SHAHARLAR].filter((x) => x.nom.toLowerCase().includes(m))
    royxati.replaceChildren(...(topildi.length ? topildi.map((x, i) => yarat('li', { id: `${id}-${i}`, role: 'option', onmousedown: (e) => { e.preventDefault(); tanla(x) }, onpointermove: () => faol !== i && belgila(i) }, yarat('b', {}, x.nom), yarat('span', {}, tur === 'soat' && x.zona ? farqMatni(zonaFarqi(x.zona, hozir)) : ''))) : [yarat('li', { class: 'sz-yoq' }, 'Topilmadi')]))
    royxati.hidden = false
    input.setAttribute('aria-expanded', 'true')
    if (topildi.length) belgila(0)
  }
  const yop = () => { royxati.hidden = true; input.setAttribute('aria-expanded', 'false') }
  input.addEventListener('focus', () => { input.select(); och('') })
  input.addEventListener('input', () => och(input.value))
  input.addEventListener('blur', yop)
  input.addEventListener('keydown', (e) => {
    if (royxati.hidden) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (topildi.length) belgila((faol + (e.key === 'ArrowDown' ? 1 : -1) + topildi.length) % topildi.length) }
    if (e.key === 'Enter' && topildi[faol]) { e.preventDefault(); tanla(topildi[faol]) }
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); yop() }
  })
  return yarat('div', { class: 'sz-shahar' }, input, chizgi('M8 10l4 4 4-4'), royxati)
}
function oynachaChiz() {
  const v = ol()
  if (!v) return
  const s = toliq(v.tur, v.s), turi = VIDJETLAR[v.tur]
  // Qayta chizishda klaviatura fokusi shu sozlamada qoladi.
  const f = document.activeElement, iz = oynacha.contains(f) ? [f.closest('[role=radiogroup]')?.ariaLabel, f.dataset.q, f.dataset.k] : null
  const korinish = () => [
    guruh('O‘lchami', tanlov('O‘lchami', Object.fromEntries(Object.keys(OLCHAM_NOMI).filter((o) => turi.olchamlar.includes(o)).map((o) => [o, OLCHAM_NOMI[o]])), v.olcham, (o) => { eslab(); v.olcham = o; siljit(qobiqlar, () => { boshla(v); qoy() }); oynachaChiz(); joyla() })),
    guruh('Material', tanlov('Material', MATERIALLAR, s.material, (k) => ozgartir('material', k), 'sz-materiallar', (nom, k) => [yarat('i', { 'data-m': k, style: `--r-ust:${RANGLAR[s.rang].r[2]};--r-past:${RANGLAR[s.rang].r[3]}` }), yarat('span', {}, nom)])),
    guruh('Rangi', (() => { const j = tanlov('Rangi', Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.nom])), s.rang, (k) => ozgartir('rang', k), 'sz-ranglar', () => []); for (const b of j.children) { const [a, , c] = RANGLAR[b.dataset.q].r; b.style.background = `linear-gradient(145deg,${a},${c})`; b.title = RANGLAR[b.dataset.q].nom } return j })()),
  ]
  const mazmun = () => TARIF[v.tur].filter((t) => !t.shart || t.shart(s, v.olcham)).map((t) => (
    t.tur === 'ochirgich' ? yarat('button', { class: 'ochirgich', type: 'button', role: 'switch', 'data-k': t.kalit, 'aria-checked': String(s[t.kalit]), onclick: () => ozgartir(t.kalit, !s[t.kalit]) }, t.nom, yarat('i'))
      : t.tur === 'shahar' ? guruh(t.nom, shaharMaydoni(t, s, v.tur)) : guruh(t.nom, tanlov(t.nom, t.v, s[t.kalit], (k) => ozgartir(t.kalit, k)))))
  const bolimlar = tanlov('Bo‘lim', { korinish: 'Ko‘rinishi', mazmun: 'Mazmuni' }, bolim, (k) => { bolim = k; oynachaChiz(); joyla() }, 'tanlov sz-bolim')
  const ozgargan = Object.keys(v.s).length > 0
  oynacha.replaceChildren(
    yarat('header', {}, yarat('h2', { id: 'sz-sarlavha' }, turi.nom), yarat('button', { type: 'button', class: 'sz-yop', 'aria-label': 'Yopish', onclick: () => yopish(true) }, chizgi('M7 7l10 10M17 7L7 17'))),
    bolimlar, yarat('div', { class: 'sz-ichi' }, ...(bolim === 'korinish' ? korinish() : mazmun())),
    yarat('footer', {}, yarat('button', { type: 'button', disabled: !ozgargan, onclick: () => { eslab(); v.s = {}; boshla(v); oynachaChiz() } }, 'Asliga qaytarish'),
      ...(bolim === 'korinish' ? [yarat('button', { type: 'button', onclick: () => { eslab(); for (const x of royxat) { x.s = { ...x.s, material: s.material, rang: s.rang }; qobiqla(x) } xabar('Hamma vidjetga qo‘llandi') } }, 'Hammasiga qo‘llash')] : [])))
  if (iz) {
    const j = iz[0] && [...oynacha.querySelectorAll('[role=radiogroup]')].find((x) => x.ariaLabel === iz[0])
    ;(j?.querySelector(`[data-q="${iz[1]}"]`) ?? (iz[2] && oynacha.querySelector(`[data-k="${iz[2]}"]`)) ?? oynacha).focus({ preventScroll: true })
  }
}
/** Vidjetning yonida, u bilan ustma-ust tushmaydi; joy bo‘lmasa ekran ichiga suriladi. */
function joyla() {
  const v = ol()
  if (!v) return
  const e = ishlayotgan.get(v.id).el, r = { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth }, w = oynacha.offsetWidth, h = oynacha.offsetHeight
  const x = r.x + r.w + 14 + w < innerWidth - 12 ? r.x + r.w + 14 : r.x - 14 - w
  oynacha.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, x))}px`
  oynacha.style.top = `${Math.max(12, Math.min(innerHeight - h - 12, r.y))}px`
}
function och(id) {
  const yangi = tanlangan !== id
  for (const [k, w] of ishlayotgan) w.el.toggleAttribute('data-tanlangan', k === id)
  tanlangan = id
  oynacha.hidden = false
  oynachaChiz(); joyla()
  if (yangi && !harakatsiz()) oynacha.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.23,1,.32,1)' })
}
function yopish(fokus) {
  const e = ishlayotgan.get(tanlangan)?.el
  e?.removeAttribute('data-tanlangan')
  tanlangan = null
  oynacha.hidden = true
  if (fokus) e?.focus({ preventScroll: true })
}
maydon.addEventListener('dblclick', (e) => { const el = e.target.closest('.vidjet-qobiq'); if (el && !e.target.closest('button,input,[role=slider]')) och(el.dataset.id) })
maydon.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.vidjet-qobiq')) { och(e.target.dataset.id); $('.sz-bolim button[tabindex="0"]').focus() }
  if (e.key === 'Delete' && e.target.matches('.vidjet-qobiq')) ochir(e.target.dataset.id)
})
addEventListener('pointerdown', (e) => { if (tanlangan && !oynacha.contains(e.target) && !e.target.closest('#maket-izoh,#mn,#oyna-katta,#tez,#sozla') && ishlayotgan.get(tanlangan)?.el !== e.target.closest('.vidjet-qobiq')) yopish() })
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && tanlangan) yopish(true)
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.code === 'KeyZ' && !e.target.closest('input')) { e.preventDefault(); orqaga() }
})
addEventListener('resize', () => { qoy(); joyla() })
let xabarVaqti = 0
function xabar(m, tugma, ish) { const x = $('#xabar'); x.replaceChildren(m, ...(tugma ? [yarat('button', { type: 'button', onclick: () => { delete x.dataset.ochiq; ish() } }, tugma)] : [])); x.dataset.ochiq = ''; clearTimeout(xabarVaqti); xabarVaqti = setTimeout(() => delete x.dataset.ochiq, tugma ? 6000 : 2200) }

/* ---------- Maketning o‘z paneli ---------- */
/** Sahifaning hamma sozlamasi; ikkala sozlama oynachasi shundan chiziladi. */
const holat = { mavzu: 'dark', fon: 'shafaq', rejim: 'toliq', menyu: uslubOl(), soat: true, dock: 'orta', kattalash: true, nomlar: true, cd: true, cdTana: 'tun', cdChiroq: 'oltin', cdSayr: true, til: 'uz', birlik: 'c', format: 'h24', hafta: 'du' }
const hammasi = (tur, k, x) => { eslab(); for (const v of royxat) if (v.tur === tur) { v.s = { ...v.s, [k]: x }; boshla(v) } }
const QOY = {
  mavzu: (x) => { ildiz.dataset.theme = x === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : x },
  fon: (x) => { ildiz.dataset.fon = x },
  rejim: (x) => { yopish(); document.body.dataset.rejim = x; if (x === 'toliq') qoy() },
  menyu: uslubQoy,
  soat: (x) => { document.body.dataset.soat = x ? 'bor' : 'yoq'; qoy() },
  dock: (x) => { $('#dock').style.setProperty('--d', { kichik: '44px', orta: '54px', katta: '64px' }[x]); qoy() },
  kattalash: (x) => $('#dock').toggleAttribute('data-kattalash', x),
  nomlar: (x) => $('#dock').toggleAttribute('data-nomlar', x),
  cd: (x) => { $('#cd').hidden = !x },
  cdTana: () => cdQoy(), cdChiroq: () => cdQoy(),
  til: (x) => { if (x !== 'uz') xabar('Maket faqat o‘zbekcha') },
  birlik: (x) => hammasi('ob-havo', 'birlik', x),
  format: (x) => { hammasi('soat', 'format', x); kattaSoat() },
  hafta: (x) => hammasi('kalendar', 'boshi', x),
}
const holatQoy = (k, x) => { holat[k] = x; QOY[k]?.(x) }
const nusxaSvg = (sel) => { const e = $(sel).cloneNode(true); e.removeAttribute('style'); return e }
let sanoq = 0
/** Bir sahifada bir xil id’li ikkita SVG bo‘lmasin: gradient va kesmalar birinchisiga bog‘lanib qoladi. */
function mustaqil(svg) { const n = ++sanoq; for (const e of [svg, ...svg.querySelectorAll('*')]) for (const a of [...e.attributes]) if (/sirli-/.test(a.value)) a.value = a.value.replaceAll('sirli-', `n${n}-sirli-`); return svg }
const sozlamalar = sozlamalarniYasa({
  holat, qoy: holatQoy, xabar, boshidan: () => { eslab(); qayta(yangiRoyxat()); xabar('Vidjetlar asl holatiga qaytdi', 'Bekor qilish', orqaga) },
  vidjetlar: () => royxat.map((v) => { const t = toliq(v.tur, v.s); return { id: v.id, nom: VIDJETLAR[v.tur].nom, olcham: v.olcham, rang: RANGLAR[t.rang].r[0], izoh: [OLCHAM_NOMI[v.olcham], MATERIALLAR[t.material], v.s.shahar?.nom, ishlayotgan.get(v.id).el.hidden ? 'joy yetmay, yashirin' : null].filter(Boolean).join(' · ') } }),
  vidjetSozla: (id) => och(id), vidjetOchir: ochir, vidjetQosh: () => qoshMenyusi(innerWidth / 2 - 136, innerHeight / 2 - 100),
  hammasiga: (material, rang) => { eslab(); for (const v of royxat) { v.s = { ...v.s, material, rang }; qobiqla(v) } xabar('Hamma vidjetga qo‘llandi', 'Bekor qilish', orqaga) },
  chiroqdumRasmi: () => { const e = mustaqil(nusxaSvg('#cd svg')); const [a, b, c] = TANALAR[holat.cdTana].rang, [d, f] = CHIROQLAR[holat.cdChiroq].rang; for (const [k, x] of Object.entries({ '--n1': a, '--n2': b, '--n3': c, '--ch': d, '--ch2': f })) e.style.setProperty(k, x); return e },
  logo: () => mustaqil(nusxaSvg('#logo-manba svg')),
})
$('#m-asl').onclick = () => { yopish(); eslab(); qayta(yangiRoyxat()) }

/* ---------- O‘ng tugma menyulari ---------- */
function ochir(id) {
  const v = royxat.find((x) => x.id === id)
  if (!v) return
  eslab()
  if (tanlangan === id) yopish()
  qayta(royxat.filter((x) => x !== v))
  xabar(`“${VIDJETLAR[v.tur].nom}” olib tashlandi`, 'Qaytarish', orqaga)
}
/** Yangi vidjetga eng yaqin bo‘sh joy topiladi va u o‘ziniki bo‘lib qoladi. Joy bo‘lmasa false. */
function qosh(v) {
  const j = joylashtir([...royxat, v], chegara()).get(v.id)
  if (!j) { xabar('Ish stolida joy qolmagan'); return false }
  eslab()
  Object.assign(v, bogla(j[0], j[1], hajm(v.olcham)[0], innerWidth))
  qayta([...royxat, v])
  ishlayotgan.get(v.id).el.focus({ preventScroll: true })
  return true
}
const yangiId = (tur) => { let n = 2; while (royxat.some((v) => v.id === `${tur}-${n}`)) n++; return `${tur}-${n}` }

function vidjetMenyusi(id, x, y) {
  const v = royxat.find((w) => w.id === id), { el } = ishlayotgan.get(id), turi = VIDJETLAR[v.tur], asl = structuredClone(royxat), s = toliq(v.tur, v.s)
  let tanlandi = false
  /** Oldindan ko‘rsatish: null — asl holatiga. Tanlanmasa menyu yopilganda ham asliga qaytadi. */
  const olcham = (o) => { const n = o ?? asl.find((w) => w.id === id).olcham; if (v.olcham === n) return; tanlangan = id; siljit(qobiqlar, () => { v.olcham = n; boshla(v); qoy() }); tanlangan = null }
  const rang = (r) => { v.s = { ...v.s, rang: r ?? asl.find((w) => w.id === id).s.rang }; if (v.s.rang === undefined) delete v.s.rang; qobiqla(v) }
  const tanla = (ish) => (k) => { ish(k); tanlandi = true; eslab(asl) }
  const bugun = $('.kalendar-qaytish:not([hidden])', el)
  yopish()
  el.dataset.menyuli = ''
  menyuOch([
    turi.olchamlar.length > 1 && { yorliq: 'O‘lchami', sinf: 'mn-olcham', joriy: v.olcham, kechikish: 130, korsat: olcham, tanla: tanla(olcham), variantlar: Object.keys(OLCHAM_NOMI).filter((o) => turi.olchamlar.includes(o)).map((o) => ({ k: o, nom: OLCHAM_NOMI[o], ik: `olcham-${o}` })) },
    { yorliq: 'Rangi', sinf: 'mn-rang', joriy: s.rang, korsat: rang, tanla: tanla(rang), variantlar: Object.entries(RANGLAR).map(([k, r]) => ({ k, nom: r.nom, rang: r.r[0] })) },
    '-',
    { ik: 'sozlash', nom: 'Sozlash…', tugma: 'Enter', fokussiz: true, ish: () => { och(id); $('.sz-bolim button[tabindex="0"]').focus({ preventScroll: true }) } },
    TARIF[v.tur].some((t) => t.tur === 'shahar') && { ik: 'shahar', nom: 'Shaharni almashtirish', fokussiz: true, ish: () => { bolim = 'mazmun'; och(id); $('.sz-shahar input').focus({ preventScroll: true }) } },
    bugun && { ik: 'bugun', nom: 'Bugunga qaytish', ish: () => bugun.click() },
    { ik: 'nusxalash', nom: 'Nusxalash', fokussiz: true, ish: () => qosh({ ...structuredClone(v), id: yangiId(v.tur) }) },
    '-',
    { ik: 'olib-tashlash', nom: 'Olib tashlash', tugma: 'Delete', xavfli: true, fokussiz: true, ish: () => ochir(id) },
  ], x, y, { ortga: el, langar: el, yop: () => { delete el.dataset.menyuli; if (!tanlandi) { olcham(null); rang(null) } } })
}

function boshMenyu(x, y) {
  const fon = (k) => { holatQoy('fon', k); sozlamalar.yangila() }, mavzu = (k) => { holatQoy('mavzu', k); sozlamalar.yangila() }
  const aslFon = holat.fon
  let tanlandi = false
  menyuOch([
    { yorliq: 'Fon', sinf: 'mn-fon', joriy: aslFon, kechikish: 90, ochiq: true, korsat: (k) => { if (k || !tanlandi) fon(k ?? aslFon) }, tanla: (k) => { tanlandi = true; fon(k) }, variantlar: Object.entries({ shafaq: 'Shafaq', okean: 'Okean', qum: 'Qum' }).map(([k, nom]) => ({ k, nom, rasm: true })) },
    { yorliq: 'Mavzu', sinf: 'mn-mavzu', joriy: ildiz.dataset.theme, ochiq: true, tanla: mavzu, variantlar: [['light', 'Yorug‘', 'yorug'], ['dark', 'Qorong‘i', 'qorongi']].map(([k, nom, ik]) => ({ k, nom, ik })) },
    '-',
    { ik: 'vidjet-qoshish', nom: 'Vidjet qo‘shish…', fokussiz: true, ish: () => qoshMenyusi(x, y) },
    { ik: 'tartib', nom: 'Tartibga solish', ish: tartibla },
    { ik: 'bekor', nom: 'Bekor qilish', tugma: 'Ctrl Z', ish: orqaga },
    { ik: 'sozlash', nom: 'Sozlamalar…', fokussiz: true, ish: () => sozlamalar.och() },
  ], x, y, { ortga: document.body, yop: () => { if (!tanlandi && holat.fon !== aslFon) fon(aslFon) } })
}
const qoshMenyusi = (x, y) => menyuOch(Object.values(VIDJETLAR).map((t) => ({ ik: 'vidjet-qoshish', nom: t.nom, fokussiz: true, ish: () => qosh({ id: yangiId(t.id), tur: t.id, olcham: t.olchamlar[0], chet: 'chap', u: 0, q: 0, s: {} }) })), x, y)

/** Keng vidjetlar chapga, kichiklari o‘ngga, yuqoridan pastga. */
function tartibla() {
  eslab()
  const yangi = [...royxat].sort((a, b) => hajm(b.olcham)[0] * hajm(b.olcham)[1] - hajm(a.olcham)[0] * hajm(a.olcham)[1]).map((v) => ({ ...v, chet: v.olcham === 'kichik' ? 'ong' : 'chap', u: 0, q: 0 }))
  const j = joylashtir(yangi, chegara())
  for (const v of yangi) { const n = j.get(v.id); if (n) Object.assign(v, bogla(n[0], n[1], hajm(v.olcham)[0], innerWidth)) }
  qayta(yangi)
}

/* Chiroqdum maketda qimirlamaydi: faqat menyusi va rangi ko‘rsatiladi. */
let cdUxlaydi = false
function cdQoy(k) {
  TANALAR[k ?? holat.cdTana].rang.forEach((c, i) => $('#cd').style.setProperty(`--n${i + 1}`, c))
  CHIROQLAR[holat.cdChiroq].rang.forEach((c, i) => $('#cd').style.setProperty(['--ch', '--ch2'][i], c))
}
function chiroqdumMenyusi(x, y) {
  menyuOch([
    { yorliq: 'Tana rangi', sinf: 'mn-rang', joriy: holat.cdTana, korsat: cdQoy, tanla: (k) => { holatQoy('cdTana', k); sozlamalar.yangila() }, variantlar: Object.entries(TANALAR).map(([k, r]) => ({ k, nom: r.nom, rang: r.rang[2] })) },
    { ik: 'gaplashish', nom: 'Gaplashish', ish: () => xabar('Kengaytmada suhbat ochiladi') },
    { ik: cdUxlaydi ? 'uygotish' : 'uxlatish', nom: cdUxlaydi ? 'Uyg‘otish' : 'Uxlatish', ish: () => { cdUxlaydi = !cdUxlaydi; xabar(cdUxlaydi ? 'Uxladi' : 'Uyg‘ondi') } },
    '-',
    { ik: 'yashirish', nom: 'Yashirish', ish: () => { holatQoy('cd', false); sozlamalar.yangila(); xabar('Chiroqdum yashirildi', 'Qaytarish', () => { holatQoy('cd', true); sozlamalar.yangila() }) } },
  ], x, y, { ortga: $('#cd'), langar: $('#cd'), yop: () => cdQoy() })
}

addEventListener('contextmenu', (e) => {
  if (e.target.closest('input,#sozlagich,#maket-izoh,#mn,#oyna-katta,#tez')) return
  e.preventDefault()
  const el = e.target.closest('.vidjet-qobiq'), sayt = e.target.closest('#dock b'), cd = e.target.closest('#cd')
  // Klaviaturadan (Shift+F10) chaqirilsa kursor joyi yo‘q: element burchagidan ochiladi.
  const r = (el ?? sayt ?? cd)?.getBoundingClientRect(), [x, y] = e.clientX || e.clientY || !r ? [e.clientX, e.clientY] : [r.x + 14, r.y + 14]
  if (el) vidjetMenyusi(el.dataset.id, x, y)
  else if (sayt) menyuOch([{ ik: 'ochish', nom: 'Yangi varaqda ochish', ish: () => xabar('Maketda sayt ochilmaydi') }, { ik: 'manzil', nom: 'Manzilini nusxalash', ish: () => xabar('Manzil nusxalandi') }, { ik: 'tahrir', nom: 'Tahrirlash…', ish: () => xabar('Bu oyna kengaytmada tayyor') }, '-', { ik: 'olib-tashlash', nom: 'O‘chirish', xavfli: true, ish: () => xabar(`“${sayt.textContent}” o‘chirildi`, 'Qaytarish', () => {}) }], x, y, { langar: sayt, tepada: true })
  else if (cd) chiroqdumMenyusi(x, y)
  else if (!e.target.closest('#dock')) boshMenyu(x, y)
})

function kattaSoat() { const d = new Date(), s = d.getHours(); $('#katta').textContent = `${holat.format === 'h12' ? s % 12 || 12 : String(s).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

/* ---------- Boshlash ---------- */
tarqat('yordamchi', 'bor'); tarqat('musiqa', musiqaHolati()); tik()
maydon.append(...royxat.map(boshla)); qoy()
kuzat('soniya', kattaSoat)
for (const k of ['kattalash', 'nomlar']) QOY[k](holat[k])
// Tekshiruv skriptlari uchun.
globalThis.maket = { holat, sozlamalar, holatQoy, uslubQoy, menyuOchiqmi, menyuYop, soni: () => royxat.length, bir: (id) => structuredClone(royxat.find((v) => v.id === id)), och, yopish, ozgartir, bolim: (b) => { bolim = b; oynachaChiz(); joyla() }, olcham: (id, o) => { const v = royxat.find((x) => x.id === id); v.olcham = o; boshla(v); qoy() }, qoy: (id, s) => { const v = royxat.find((x) => x.id === id); v.s = { ...v.s, ...s }; boshla(v) }, SHAHARLAR }
