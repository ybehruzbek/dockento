// Vidjetni sozlash oynachasi. Qatorlari sozlama.js dagi ta’riflardan chiziladi, o‘zgarish vidjetning o‘zida darhol ko‘rinadi.
import { harakatsiz } from './harakat.js'
import { saytBelgisi } from './sayt-belgisi.js'
import { farqMatni, shaharQidir, zonaFarqi } from './shaharlar.js'
import { soatPanelYasa } from './soat-panel.js'
import { KATTA_SOAT } from './soat-sozlama.js'
import { aslSozlama, CHEGARA, MATERIALLAR, RANGLAR, TARIF, toliq } from './sozlama.js'
import { t } from './til.js'
import { $, chizgi, radio, xabarBer, yarat } from './umumiy.js'
import { mahalliyShahar } from './vidjetlar/ob-havo-manba.js'
import { shaharIzla } from './vidjetlar/ob-havo.js'
import { VIDJETLAR } from './vidjetlar/royxat.js'
import { aniqlikMatni, hozirgiJoy, NISHON, nuqtaJoyi } from './vidjetlar/xarita.js'
import { pochtaOchir, pochtaOynasi } from './vidjetlar/pochta.js'
import { hisoblarOl } from './vidjetlar/pochta-manba.js'
import { koordinata, nuqtaOqi } from './vidjetlar/xarita-manba.js'

const OLCHAM_NOMI = { mini: t('Mini'), kichik: t('Kichik'), orta: t('O‘rta'), katta: t('Katta') }

export const rangTugmasi = (b, r) => { b.style.background = `linear-gradient(145deg,${r.r[0]},${r.r[2]})`; b.title = r.nom }
export const materialNamunasi = (rang) => (nom, k) => [yarat('i', { 'data-m': k, style: `--r-ust:${RANGLAR[rang].r[2]};--r-past:${RANGLAR[rang].r[3]}` }), yarat('span', {}, nom)]

/**
 * @param {{ ol: (id: string) => any, el: (id: string) => HTMLElement, ozgartir: (id: string, kalit: string, x: any) => void,
 *   soat: { ol: () => any, jonli: (s: any) => void, yoz: (s: any) => void }, olcham: (id: string, o: string) => void, asl: (id: string) => void, hammasiga: (ozgarish: Record<string, string>) => void }} api
 */
export function sozlagichYasa(api) {
  const oynacha = yarat('div', { id: 'sozlagich', role: 'dialog', 'aria-labelledby': 'sz-sarlavha', tabindex: '-1', hidden: true })
  document.body.append(oynacha)
  let id = null, bolim = 'korinish', qidiruv = null

  const guruh = (nom, ...ichi) => yarat('div', { class: 'sz-guruh' }, yarat('span', { class: 'sz-nom' }, nom), ...ichi)
  const tanlov = (nom, v, joriy, tanla, sinf = 'tanlov', ichi) => { const j = yarat('div', { class: sinf, role: 'radiogroup', 'aria-label': nom }); radio(j, v, () => joriy, (k) => tanla(k), ichi); return j }

  const bosh = (nom) => yarat('header', {}, yarat('h2', { id: 'sz-sarlavha' }, nom), yarat('button', { type: 'button', class: 'sz-yop', 'aria-label': t('Yopish'), onclick: () => yop(true) }, chizgi('M7 7l10 10M17 7L7 17')))
  const soatPaneli = soatPanelYasa({ oynacha, bosh: () => bosh(t('Katta soat')), ol: api.soat.ol, jonli: api.soat.jonli, yoz: api.soat.yoz })

  /** Aniq joy faqat shu bosilganda so‘raladi. Oynacha yopilsa yoki boshqa vidjetga o‘tilsa ham javob o‘z vidjetiga tushadi. */
  function joyTugmasi() {
    const shuId = id, yozuv = yarat('span', {}, t('Joyimni aniqlash'))
    const b = yarat('button', { type: 'button', class: 'sz-joy', 'data-k': 'joy', onclick: async () => {
      if (b.ariaBusy === 'true') return
      b.ariaBusy = 'true'
      yozuv.textContent = t('Aniqlanmoqda, biroz kuting…')
      try { const { shahar, aniqlik } = await hozirgiJoy(); if (api.ol(shuId)) { api.ozgartir(shuId, 'shahar', shahar); xabarBer(aniqlikMatni(aniqlik)) } } catch (e) { b.ariaBusy = 'false'; yozuv.textContent = t('Joyimni aniqlash'); xabarBer(e.message) }
    } }, chizgi(NISHON), yozuv)
    return b
  }
  /** Shahar maydoni: soatda ro‘yxat brauzerning o‘zidan, ob-havoda Open-Meteo qidiruvidan keladi. */
  function shaharMaydoni(ta, s, tur) {
    const rid = 'sz-shaharlar', soatmi = tur === 'soat', hozir = new Date(), mahalliy = { nom: t('Shu yerdagi vaqt'), zona: null }
    const joriy = s.shahar ? t(s.shahar.nom) : soatmi ? mahalliy.nom : t((mahalliyShahar(Intl.DateTimeFormat().resolvedOptions().timeZone) ?? { nom: '' }).nom)
    const input = yarat('input', { type: 'text', role: 'combobox', 'aria-label': ta.nom, 'aria-expanded': 'false', 'aria-controls': rid, 'aria-autocomplete': 'list', placeholder: t('Shahar nomi'), autocomplete: 'off', spellcheck: 'false', maxlength: tur === 'xarita' ? '1000' : '60', value: joriy })
    const royxat = yarat('ul', { id: rid, role: 'listbox', 'aria-label': ta.nom, class: 'sz-royxat', hidden: true })
    let topildi = [], faol = 0, taymer = 0
    const shuId = id
    const tanla = (x) => x.nuqta ? nuqtaJoyi(x.nuqta).then((j) => { if (api.ol(shuId)) api.ozgartir(shuId, 'shahar', j) }) : api.ozgartir(id, 'shahar', soatmi ? (x.zona ? { nom: x.nom, zona: x.zona } : null) : { nom: x.nom, lat: x.lat, lon: x.lon })
    const belgila = (i) => {
      faol = i
      ;[...royxat.children].forEach((e, n) => e.setAttribute('aria-selected', String(n === i)))
      const e = royxat.children[i]
      if (!e) return
      input.setAttribute('aria-activedescendant', e.id)
      if (e.offsetTop < royxat.scrollTop) royxat.scrollTop = e.offsetTop
      else if (e.offsetTop + e.offsetHeight > royxat.scrollTop + royxat.clientHeight) royxat.scrollTop = e.offsetTop + e.offsetHeight - royxat.clientHeight
    }
    const korsat = (yangi, xabar = t('Topilmadi')) => {
      topildi = yangi
      royxat.replaceChildren(...(topildi.length ? topildi.map((x, i) => yarat('li', { id: `${rid}-${i}`, role: 'option', onmousedown: (e) => { e.preventDefault(); tanla(x) }, onpointermove: () => faol !== i && belgila(i) },
        yarat('b', {}, x.nom), yarat('span', {}, soatmi ? (x.zona ? farqMatni(zonaFarqi(x.zona, hozir)) : '') : x.izoh))) : [yarat('li', { class: 'sz-yoq', role: 'option', 'aria-disabled': 'true' }, xabar)]))
      royxat.hidden = false
      input.setAttribute('aria-expanded', 'true')
      if (topildi.length) belgila(0)
    }
    const izla = (matn) => {
      clearTimeout(taymer)
      qidiruv?.abort()
      if (soatmi) { korsat([...(matn.trim() ? [] : [mahalliy]), ...shaharQidir(matn)]); return }
      const nuqta = tur === 'xarita' && nuqtaOqi(matn)
      if (nuqta) { korsat([{ nuqta, nom: koordinata(nuqta), izoh: t('aniq nuqta') }]); return }
      if (matn.trim().length < 2 && tur === 'xarita') { korsat([], t('Shahar nomi, koordinata yoki Google Maps havolasi')); return }
      if (matn.trim().length < 2) { korsat([], t('Nomini yozing. Manba: Open-Meteo')); return }
      korsat([], t('Qidirilmoqda…'))
      const bu = (qidiruv = new AbortController())
      taymer = setTimeout(() => shaharIzla(matn, bu.signal).then((x) => { if (!bu.signal.aborted) korsat(x) }, () => { if (!bu.signal.aborted) korsat([], t('Qidirib bo‘lmadi')) }), 300)
    }
    const yopRoyxat = () => { clearTimeout(taymer); qidiruv?.abort(); royxat.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant') }
    input.addEventListener('focus', () => { input.select(); izla('') })
    input.addEventListener('input', () => izla(input.value))
    input.addEventListener('blur', () => { yopRoyxat(); input.value = joriy })
    input.addEventListener('keydown', (e) => {
      if (royxat.hidden) return
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && topildi.length) { e.preventDefault(); belgila((faol + (e.key === 'ArrowDown' ? 1 : -1) + topildi.length) % topildi.length) }
      if (e.key === 'Enter' && topildi[faol] && !e.isComposing) { e.preventDefault(); tanla(topildi[faol]) }
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); yopRoyxat() }
    })
    const maydon = yarat('div', { class: 'sz-shahar' }, input, chizgi('M8 10l4 4 4-4'), royxat)
    return tur === 'xarita' ? yarat('div', {}, maydon, joyTugmasi()) : maydon
  }

  /** Pochta hisoblari: hamma pochta vidjetida bitta ro‘yxat. */
  function pochtalar() {
    const qayta = () => { if (id && api.ol(id)?.tur === 'pochta') { chiz(); joyla() } }
    return yarat('div', { class: 'sz-pochtalar' }, ...hisoblarOl().map((h) => yarat('div', {},
      yarat('button', { type: 'button', 'data-k': h.id, title: h.nom, 'aria-label': t('{0}: tahrirlash', h.nom), onclick: () => pochtaOynasi(h.id, qayta) }, saytBelgisi(h.url, h.nom), yarat('span', {}, h.nom)),
      yarat('button', { type: 'button', class: 'sz-yop', 'aria-label': t('{0}: olib tashlash', h.nom), onclick: () => pochtaOchir(h.id, qayta) }, chizgi('M7 7l10 10M17 7L7 17')))),
    yarat('button', { type: 'button', class: 'sz-joy', 'data-k': 'qosh', onclick: () => pochtaOynasi(null, qayta) }, chizgi('M12 6v12M6 12h12'), t('Pochta qo‘shish')))
  }

  function chiz() {
    if (id === KATTA_SOAT) { soatPaneli.chiz(); return }
    const v = api.ol(id)
    if (!v) { yop(); return }
    const s = toliq(v.tur, v.sozlama), turi = VIDJETLAR[v.tur]
    // Qayta chizishda klaviatura fokusi shu sozlamada, aylantirilgan joyi ham o‘zida qoladi.
    const f = document.activeElement, iz = oynacha.contains(f) ? [f.closest('[role=radiogroup]')?.ariaLabel, f.dataset.q, f.dataset.k] : null, scroll = $('.sz-ichi', oynacha)?.scrollTop ?? 0
    const korinish = () => {
      const rang = tanlov(t('Rangi'), Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.nom])), s.rang, (k) => api.ozgartir(id, 'rang', k), 'sz-ranglar', () => [])
      for (const b of rang.children) rangTugmasi(b, RANGLAR[b.dataset.q])
      return [
        turi.olchamlar.length > 1 ? guruh(t('O‘lchami'), tanlov(t('O‘lchami'), Object.fromEntries(Object.keys(OLCHAM_NOMI).filter((o) => turi.olchamlar.includes(o)).map((o) => [o, OLCHAM_NOMI[o]])), v.olcham, (o) => api.olcham(id, o))) : null,
        guruh(t('Material'), tanlov(t('Material'), MATERIALLAR, s.material, (k) => api.ozgartir(id, 'material', k), 'sz-materiallar', materialNamunasi(s.rang))), guruh(t('Rangi'), rang),
      ]
    }
    const chegara = () => CHEGARA.map((x) => guruh(x.nom, tanlov(x.nom, x.v, s[x.kalit], (k) => api.ozgartir(id, x.kalit, k))))
    const hammaga = { korinish: { material: s.material, rang: s.rang }, chegara: Object.fromEntries(CHEGARA.map((x) => [x.kalit, s[x.kalit]])) }[bolim]
    const mazmun = () => TARIF[v.tur].filter((x) => !x.shart || x.shart(s, v.olcham)).map((x) => (
      x.tur === 'ochirgich' ? yarat('button', { class: 'ochirgich', type: 'button', role: 'switch', 'data-k': x.kalit, 'aria-checked': String(s[x.kalit]), onclick: () => api.ozgartir(id, x.kalit, !s[x.kalit]) }, x.nom, yarat('i'))
        : x.tur === 'pochta' ? guruh(x.nom, pochtalar())
        : guruh(x.nom, x.tur === 'shahar' ? shaharMaydoni(x, s, v.tur) : tanlov(x.nom, x.v, s[x.kalit], (k) => api.ozgartir(id, x.kalit, k)))))
    oynacha.replaceChildren(
      bosh(turi.nom),
      tanlov(t('Bo‘lim'), { korinish: t('Ko‘rinishi'), chegara: t('Chegara'), mazmun: t('Mazmuni') }, bolim, (k) => { bolim = k; chiz(); joyla(); $('.sz-ichi', oynacha).scrollTop = 0 }, 'tanlov sz-bolim'),
      yarat('div', { class: 'sz-ichi' }, ...{ korinish, chegara, mazmun }[bolim]().filter(Boolean)),
      yarat('footer', {}, yarat('button', { type: 'button', disabled: Object.entries(v.sozlama).every(([k, x]) => aslSozlama(v)[k] === x), onclick: () => api.asl(id) }, t('Asliga qaytarish')),
        hammaga ? yarat('button', { type: 'button', onclick: () => api.hammasiga(hammaga) }, t('Hammasiga qo‘llash')) : null))
    $('.sz-ichi', oynacha).scrollTop = scroll
    if (iz) {
      const j = iz[0] && [...oynacha.querySelectorAll('[role=radiogroup]')].find((x) => x.ariaLabel === iz[0])
      ;(j?.querySelector(`[data-q="${iz[1]}"]`) ?? (iz[2] && oynacha.querySelector(`[data-k="${iz[2]}"]`)) ?? oynacha).focus({ preventScroll: true })
    }
  }
  /** Vidjetning yonida, u bilan ustma-ust tushmaydi; joy bo‘lmasa ekran ichiga suriladi. */
  function joyla() {
    const e = id && api.el(id)
    if (!e) return
    oynacha.style.maxHeight = ''
    // offset*: siljish animatsiyasi ketayotganda ham oxirgi joyi.
    const w = oynacha.offsetWidth, h = oynacha.offsetHeight, x = e.offsetLeft + e.offsetWidth + 14 + w < innerWidth - 12 ? e.offsetLeft + e.offsetWidth + 14 : e.offsetLeft - 14 - w
    oynacha.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, x))}px`
    // Katta soat har bosishda o‘lchamini o‘zgartiradi: oynacha unga ergashib sakramasin, ekran chetida tursin.
    if (id === KATTA_SOAT) oynacha.style.left = `${e.offsetLeft + e.offsetWidth / 2 > innerWidth * 0.6 ? 24 : innerWidth - w - 24}px`
    const tepa = id === KATTA_SOAT ? 24 : Math.max(12, Math.min(innerHeight - h - 12, e.offsetTop))
    oynacha.style.top = `${tepa}px`
    // Shaharlar ro‘yxati ochilib bo‘yi o‘ssa, ekrandan chiqmay ichi aylanadi.
    oynacha.style.maxHeight = `${innerHeight - tepa - 12}px`
  }
  function yop(fokus) {
    if (!id) return
    const e = api.el(id)
    qidiruv?.abort()
    if (id === KATTA_SOAT) soatPaneli.tugat()
    e?.removeAttribute('data-tanlangan')
    id = null
    oynacha.hidden = true
    if (fokus) e?.focus({ preventScroll: true })
  }
  /** maydon — ochilganda fokus tushadigan joy: 'shahar' yoki bo‘lim tugmasi. */
  function och(yangi, maydon) {
    const almashdi = id !== yangi
    if (almashdi) yop()
    id = yangi
    if (maydon === 'shahar') bolim = 'mazmun'
    oynacha.hidden = false
    chiz(); joyla()
    api.el(id).setAttribute('data-tanlangan', '')
    if (almashdi && !harakatsiz()) oynacha.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.22,1,.36,1)' })
    $(maydon === 'shahar' ? '.sz-shahar input' : '.sz-bolim button[tabindex="0"]', oynacha).focus({ preventScroll: true })
  }
  addEventListener('pointerdown', (e) => { if (id && !oynacha.contains(e.target) && !e.target.closest('#menyu,#xabar,#oyna') && !api.el(id)?.contains(e.target)) yop() })
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && id && !e.defaultPrevented && !$('#oyna').open) yop(true) })
  addEventListener('resize', joyla)
  return { och, yop, yangila: () => { if (id) { chiz(); joyla() } }, idsi: () => id }
}
