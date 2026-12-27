export const $ = (s, joy = document) => joy.querySelector(s)

/** Haqiqiy kengaytma ichidamizmi (oddiy brauzerda ochilsa chrome API yo‘q). */
export const kengaytma = globalThis.chrome?.runtime?.id ? chrome : null

/** Element yaratadi: matn doim textContent orqali kiradi — sayt nomidagi HTML ishga tushmaydi. */
export function yarat(teg, xossa = {}, ...ichi) {
  const el = document.createElement(teg)
  for (const [k, v] of Object.entries(xossa)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
    else if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v)
  }
  el.append(...ichi.filter((x) => x !== null && x !== undefined))
  return el
}

export function chizgi(yol) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'chizgi')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const p = document.createElementNS(svg.namespaceURI, 'path')
  p.setAttribute('d', yol)
  svg.append(p)
  return svg
}

export const oqi = (kalit, standart) => {
  try { return JSON.parse(localStorage.getItem(kalit)) ?? standart } catch { return standart }
}
export const saqla = (kalit, qiymat) => localStorage.setItem(kalit, JSON.stringify(qiymat))

/** Ixtiyoriy ruxsatlar; berilmasa yoki oyna yopilsa false. Faqat bosish hodisasi ichida chaqiriladi. */
export async function ruxsatOl(...permissions) {
  if (kengaytma && permissions.every((r) => kengaytma[r])) return true // allaqachon berilgan
  try { return Boolean(await kengaytma?.permissions.request({ permissions })) } catch { return false }
}

let xabarVaqti = 0

/** Tepadagi qisqa xabar; tugma berilsa (masalan “Qaytarish”) bosilganda ishni bajaradi. */
export function xabarBer(matn, tugma, ish) {
  const xabar = $('#xabar')
  xabar.replaceChildren(matn, ...(tugma ? [yarat('button', { type: 'button', onclick: () => { xabarYop(); ish() } }, tugma)] : []))
  xabar.dataset.ochiq = ''
  clearTimeout(xabarVaqti)
  xabarVaqti = setTimeout(xabarYop, 6000)
}

export function xabarYop() {
  clearTimeout(xabarVaqti)
  delete $('#xabar').dataset.ochiq
}

/** Radio guruhi: strelkalar bilan yuriladi, Tab bilan bitta to‘xtash joyi. */
export function radio(joy, variantlar, joriy, tanla, ichi = (nom) => [nom]) {
  joy.replaceChildren(...Object.entries(variantlar).map(([k, nom]) => yarat('button', { type: 'button', role: 'radio', 'data-q': k, 'aria-label': nom }, ...ichi(nom, k))))
  const tugmalar = [...joy.children]
  const yangila = () => tugmalar.forEach((b) => {
    const ha = b.dataset.q === joriy()
    b.setAttribute('aria-checked', String(ha))
    b.tabIndex = ha ? 0 : -1
  })
  joy.onclick = (e) => {
    const b = e.target.closest('button')
    if (b && b.dataset.q !== joriy()) tanla(b.dataset.q, e, yangila)
  }
  joy.onkeydown = (e) => {
    const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!s) return
    e.preventDefault()
    const b = tugmalar[(tugmalar.indexOf(document.activeElement) + s + tugmalar.length) % tugmalar.length]
    b.focus()
    b.click()
  }
  yangila()
  return yangila
}
