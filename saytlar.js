// Saytlar va guruhlar mantiqi: DOM’siz, Node testida ham ishlaydi.

const ENG_KOP_PAPKA = 5
const DOKON = ['chromewebstore.google.com', 'chrome.google.com'] // Chrome buni yangi profilga o‘zi qo‘shadi
const http = (u) => /^https?:/i.test(u ?? '')

/** Yozilgan manzilni to‘liq URL’ga aylantiradi; sayt manzili bo‘lmasa null (javascript: va shunga o‘xshashlar ham). */
export function saytManzili(matn) {
  const m = matn.trim()
  if (!m || /\s/.test(m)) return null
  const mahalliy = /^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#]|$)/i.test(m)
  const toliq = /^[a-z][a-z\d+.-]*:\/\//i.test(m) ? m : `${mahalliy ? 'http' : 'https'}://${m}`
  if (!http(toliq) || !URL.canParse(toliq)) return null
  const u = new URL(toliq)
  if (u.username || u.password) return null
  return u.hostname === 'localhost' || /^[^.]+(\.[^.]+)+$/.test(u.hostname) ? u.href : null
}

export const xost = (url) => new URL(url).hostname.replace(/^www\./, '')

/** Manzildan nom: dash.cloudflare.com → Cloudflare. */
export function saytNomi(url) {
  const q = xost(url).split('.').filter(Boolean)
  if (q.length < 2 || q.every((x) => /^\d+$/.test(x))) return xost(url)
  const n = q.length > 2 && q.at(-2).length <= 3 ? q.at(-3) : q.at(-2)
  return n[0].toUpperCase() + n.slice(1)
}

export const yangiId = () => crypto.randomUUID()

/* Quyidagi amallar faqat id bilan ishlaydi va yangi ro‘yxat qaytaradi: menyu yoki oyna ochiq turganda boshqa varaq ro‘yxatni
   o‘zgartirsa ham, eskirgan indeks yoki havola boshqa guruhga tegib ketmaydi. Topilmasa ro‘yxat o‘zgarmaydi. */

/** Saytni topadi: { sayt, guruhId, joy } yoki null. */
export function saytTop(guruhlar, id) {
  for (const g of guruhlar) {
    const joy = g.saytlar.findIndex((s) => s.id === id)
    if (joy >= 0) return { sayt: g.saytlar[joy], guruhId: g.id, joy }
  }
  return null
}

export const saytOchir = (guruhlar, id) => guruhlar.map((g) => ({ ...g, saytlar: g.saytlar.filter((s) => s.id !== id) }))

/** Saytni guruhning shu joyiga qo‘yadi (avvalgi joyidan olinadi, ikkilanmaydi). Guruh yo‘q bo‘lsa oxirgisiga. */
export function saytQoy(guruhlar, sayt, guruhId, joy = Infinity) {
  const toza = saytOchir(guruhlar, sayt.id)
  if (!toza.length) return [{ id: yangiId(), nom: 'Saytlarim', saytlar: [sayt] }]
  const i = Math.max(toza.findIndex((g) => g.id === guruhId), -1)
  const g = toza.at(i)
  return toza.with(i, { ...g, saytlar: g.saytlar.toSpliced(Math.min(joy, g.saytlar.length), 0, sayt) })
}

/** Bitta qadam oldinga yoki orqaga; guruh chetida qo‘shni guruhga o‘tadi. */
export function saytSur(guruhlar, id, s) {
  const t = saytTop(guruhlar, id)
  if (!t) return guruhlar
  const i = guruhlar.findIndex((g) => g.id === t.guruhId), yangi = t.joy + s
  if (yangi >= 0 && yangi < guruhlar[i].saytlar.length) return saytQoy(guruhlar, t.sayt, t.guruhId, yangi)
  const q = guruhlar[i + s]
  return q ? saytQoy(guruhlar, t.sayt, q.id, s < 0 ? Infinity : 0) : guruhlar
}

export function guruhSur(guruhlar, id, s) {
  const i = guruhlar.findIndex((g) => g.id === id)
  if (i < 0 || i + s < 0 || i + s >= guruhlar.length) return guruhlar
  return guruhlar.toSpliced(i, 1).toSpliced(i + s, 0, guruhlar[i])
}

/** Xotiradan o‘qilgan ro‘yxat: buzuq yoki takror yozuvlar tashlanadi, butunlay yaroqsiz bo‘lsa null. */
export function yaroqli(x) {
  if (!Array.isArray(x)) return null
  const bor = new Set()
  const yangimi = (id) => typeof id === 'string' && !bor.has(id) && bor.add(id)
  return x.filter((g) => typeof g?.nom === 'string' && Array.isArray(g.saytlar) && yangimi(g.id)).map((g) => ({
    id: g.id, nom: g.nom,
    saytlar: g.saytlar.filter((s) => typeof s?.nom === 'string' && http(s.url) && URL.canParse(s.url) && yangimi(s.id)).map((s) => ({ id: s.id, nom: s.nom, url: s.url })),
  }))
}

/** Birinchi ochilish: eng ko‘p kiriladigan saytlar, xatcho‘plar paneli va undagi papkalar alohida guruh bo‘ladi. */
export function boshlangich(panel, kop) {
  const guruhlar = [], bor = new Set()
  const qosh = (nom, saytlar, engKop) => {
    const s = []
    for (const { title, url } of saytlar) {
      if (s.length >= engKop) break
      if (!http(url) || bor.has(xost(url) + new URL(url).pathname)) continue
      bor.add(xost(url) + new URL(url).pathname)
      s.push({ id: yangiId(), nom: title?.trim() || saytNomi(url), url })
    }
    if (s.length) guruhlar.push({ id: yangiId(), nom, saytlar: s })
  }
  const yoy = (t) => (t.children ? t.children.flatMap(yoy) : [t])
  qosh('Xatcho‘plar', panel.filter((t) => t.url), 12)
  // Papkasi juda ko‘p odamda Dock ekranga sig‘may qolmasin; qolganini o‘zi qo‘shadi.
  for (const t of panel.filter((x) => x.children?.length).slice(0, ENG_KOP_PAPKA)) qosh(t.title || 'Papka', yoy(t), 10)
  // Panelda bor saytning bosh sahifasi ikkinchi marta chiqmasin.
  const xostlar = new Set(guruhlar.flatMap((g) => g.saytlar.map((s) => xost(s.url))))
  qosh('Ko‘p kiriladigan', kop.filter((t) => http(t.url) && !xostlar.has(xost(t.url)) && !DOKON.includes(xost(t.url))), 8)
  return guruhlar.length ? guruhlar : [{ id: yangiId(), nom: 'Saytlarim', saytlar: [] }]
}
