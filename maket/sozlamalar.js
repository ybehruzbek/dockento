// Ikki bosqichli sozlamalar: burchakdagi kichik oynacha (eng ko‘p o‘zgaradigan uchta narsa) va batafsil oyna. O‘zgarish darhol qo‘llanadi,
// “Saqlash” tugmasi yo‘q. Ikkalasi bitta holatdan chiziladi.
import { CHIROQLAR, TANALAR } from '../chiroqdum/ranglar.js'
import { harakatsiz } from '../harakat.js'
import { $, chizgi, radio, yarat } from '../umumiy.js'
import { BOLIM_IKONKA } from './ikonka/bolim.js'
import { USLUBLAR } from './menyu.js'
import { MATERIALLAR, RANGLAR } from './sozlama.js'

const FONLAR = { shafaq: 'Shafaq', okean: 'Okean', qum: 'Qum' }
const MAVZULAR = { auto: 'Avto', light: 'Yorug‘', dark: 'Qorong‘i' }
const REJIMLAR = { toliq: 'To‘liq', sokin: 'Sokin' }
const BOLIMLAR = [['korinish', 'Ko‘rinish', 'yorug'], ['vidjetlar', 'Vidjetlar', 'tartib'], ['dock', 'Dock', 'dock'], ['chiroqdum', 'Chiroqdum', 'uygotish'], ['mintaqa', 'Til va mintaqa', 'shahar'], ['malumot', 'Ma’lumotlar', 'malumot'], ['klaviatura', 'Klaviatura', 'klaviatura'], ['haqida', 'Dockento haqida', 'haqida']]

const ikonka = (nom, o = 20) => { const s = document.createElement('template'); s.innerHTML = `<svg class="mn-ik" viewBox="0 0 24 24" width="${o}" height="${o}" aria-hidden="true">${BOLIM_IKONKA[nom] ?? ''}</svg>`; return s.content.firstChild }

/** Kichraytirilgan ish stoli. Avto: yarmi yorug‘, yarmi qorong‘i. */
function kichikStol({ mavzu, fon, rejim }) {
  const stol = (m) => yarat('div', { class: 'ks', 'data-fon': fon, 'data-m': m, 'data-r': rejim }, yarat('i', { class: 'ks-v ks-1' }), yarat('i', { class: 'ks-v ks-2' }), yarat('i', { class: 'ks-v ks-3' }), yarat('i', { class: 'ks-v ks-4' }), yarat('i', { class: 'ks-soat' }), yarat('i', { class: 'ks-dock' }))
  return mavzu === 'auto' ? yarat('div', { class: 'ks-ikki' }, stol('light'), stol('dark')) : stol(mavzu)
}
const kichikMenyu = (u) => yarat('div', { class: 'km', 'data-u': u }, yarat('i', { class: 'km-tepa' }), ...[1, 2, 3].map((n) => yarat('i', { class: `km-q km-${n}` })))

/** @param {{ holat: object, qoy: (k: string, x: any) => void, vidjetlar: () => object[], vidjetSozla: Function, vidjetOchir: Function, vidjetQosh: Function, hammasiga: Function, xabar: Function, boshidan: Function }} api */
export function sozlamalarniYasa(api) {
  const { holat } = api, kichik = $('#tez'), oyna = $('#oyna-katta'), tugma = $('#sozla')
  let bolim = 'korinish'
  const aniqMavzu = () => (holat.mavzu === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : holat.mavzu)

  /** O‘zgarishdan keyin ikkala oynacha ham qayta chiziladi, klaviatura fokusi o‘sha tanlovda qoladi. */
  function ozgardi(kalit, x) {
    const f = document.activeElement, iz = [f.closest?.('[role=radiogroup]')?.ariaLabel, f.dataset?.q, f.dataset?.kalit], ota = [kichik, oyna].find((e) => e.contains(f)), scroll = $('.kt-ichi', oyna)?.scrollTop
    api.qoy(kalit, x)
    chizKichik(); if (oyna.open) chizKatta(false)
    if (scroll) $('.kt-ichi', oyna).scrollTop = scroll
    if (!ota) return
    const g = [...ota.querySelectorAll('[role=radiogroup]')].find((e) => e.ariaLabel === iz[0])
    ;(g?.querySelector(`[data-q="${iz[1]}"]`) ?? (iz[2] && ota.querySelector(`[data-kalit="${iz[2]}"]`)))?.focus({ preventScroll: true })
  }
  const tanlov = (sinf, yorliq, kalit, variantlar, ichi) => { const j = yarat('div', { class: sinf, role: 'radiogroup', 'aria-label': yorliq }); radio(j, variantlar, () => holat[kalit], (k) => ozgardi(kalit, k), ichi); return j }
  const kartalar = (yorliq, kalit, v, rasm, sinf = '') => tanlov(`kr ${sinf}`, yorliq, kalit, v, (nom, k) => [yarat('span', { class: 'kr-rasm' }, rasm(k)), yarat('span', { class: 'kr-nom' }, nom)])
  const segment = (yorliq, kalit, v) => tanlov('tanlov', yorliq, kalit, v)
  const mavzuIk = { auto: 'avto', light: 'yorug', dark: 'qorongi' }

  /* ---------- Burchakdagi kichik oynacha ---------- */
  function chizKichik() {
    kichik.replaceChildren(
      yarat('h2', {}, 'Mavzu'), tanlov('tz-mavzu', 'Mavzu', 'mavzu', MAVZULAR, (nom, k) => [ikonka(mavzuIk[k]), yarat('span', {}, nom)]),
      yarat('h2', {}, 'Fon'), kartalar('Fon', 'fon', FONLAR, (k) => kichikStol({ mavzu: aniqMavzu(), fon: k, rejim: 'fon' })),
      yarat('h2', {}, 'Ish stoli'), kartalar('Ish stoli', 'rejim', REJIMLAR, (k) => kichikStol({ mavzu: aniqMavzu(), fon: holat.fon, rejim: k }), 'kr-keng'),
      yarat('p', {}, 'Vidjet, Dock, Chiroqdum va qolgan hammasi ', yarat('button', { type: 'button', onclick: () => { kichik.hidePopover(); och() } }, 'Sozlamalar'), ' ichida.'))
  }

  /* ---------- Batafsil oyna ---------- */
  const qator = (nom, izoh, ...boshqaruv) => yarat('div', { class: 'kt-qator' }, yarat('div', { class: 'kt-nom' }, yarat('b', {}, nom), izoh ? yarat('span', {}, izoh) : null), yarat('div', { class: 'kt-bosh' }, ...boshqaruv))
  const ochirgich = (nom, izoh, kalit) => { const b = yarat('button', { class: 'ochirgich', type: 'button', role: 'switch', 'aria-label': nom, 'data-kalit': kalit, 'aria-checked': String(holat[kalit]), onclick: () => ozgardi(kalit, !holat[kalit]) }, yarat('i')); return qator(nom, izoh, b) }
  const tug = (nom, ish, sinf = '') => yarat('button', { type: 'button', class: `kt-tugma ${sinf}`, onclick: ish }, nom)
  const ranglar = (yorliq, kalit, royxat, k = 0) => { const j = tanlov('sz-ranglar kt-ranglar', yorliq, kalit, Object.fromEntries(Object.entries(royxat).map(([n, r]) => [n, r.nom])), () => []); for (const b of j.children) { const r = royxat[b.dataset.q]; b.title = r.nom; b.style.background = `linear-gradient(145deg,${r.rang[k]},${r.rang.at(-1)})` } return j }
  let umumiyMaterial = 'avto', umumiyRang = 'sariq'

  const ICHI = {
    korinish: () => [
      qator('Mavzu', 'Avto kompyuteringiz mavzusiga ergashadi.', kartalar('Mavzu', 'mavzu', MAVZULAR, (k) => kichikStol({ mavzu: k, fon: holat.fon, rejim: 'toliq' }))),
      qator('Fon', 'Har birining kunduzgi va tungi ko‘rinishi bor.', kartalar('Fon', 'fon', FONLAR, (k) => kichikStol({ mavzu: aniqMavzu(), fon: k, rejim: 'fon' }))),
      qator('Ish stoli', 'Sokinda faqat soat va Dock qoladi. Vidjetlar o‘chmaydi.', kartalar('Ish stoli', 'rejim', REJIMLAR, (k) => kichikStol({ mavzu: aniqMavzu(), fon: holat.fon, rejim: k }))),
      qator('Menyu uslubi', 'O‘ng tugma bosilganda chiqadigan menyu.', kartalar('Menyu uslubi', 'menyu', USLUBLAR, kichikMenyu)),
      ochirgich('Katta soat', 'Ekran o‘rtasidagi soat va sana.', 'soat'),
    ],
    vidjetlar: () => {
      const v = api.vidjetlar()
      const material = yarat('div', { class: 'sz-materiallar', role: 'radiogroup', 'aria-label': 'Umumiy material' }), rang = yarat('div', { class: 'sz-ranglar kt-ranglar', role: 'radiogroup', 'aria-label': 'Umumiy rang' })
      radio(material, MATERIALLAR, () => umumiyMaterial, (k, _e, y) => { umumiyMaterial = k; y() }, (nom, k) => [yarat('i', { 'data-m': k, style: `--r-ust:${RANGLAR[umumiyRang].r[2]};--r-past:${RANGLAR[umumiyRang].r[3]}` }), yarat('span', {}, nom)])
      radio(rang, Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.nom])), () => umumiyRang, (k, _e, y) => { umumiyRang = k; y() }, () => [])
      for (const b of rang.children) { const { r, nom } = RANGLAR[b.dataset.q]; b.title = nom; b.style.background = `linear-gradient(145deg,${r[0]},${r[2]})` }
      return [
        yarat('div', { class: 'kt-sarlavha' }, yarat('b', {}, `Ish stolida ${v.length} ta`), tug('Vidjet qo‘shish', () => { oyna.close(); api.vidjetQosh() }, 'asosiy')),
        yarat('ul', { class: 'kt-royxat' }, ...v.map((x) => yarat('li', {}, yarat('i', { class: 'kt-nishon', style: `--a:${x.rang}`, 'data-olcham': x.olcham }), yarat('div', {}, yarat('b', {}, x.nom), yarat('span', {}, x.izoh)), tug('Sozlash', () => { oyna.close(); api.vidjetSozla(x.id) }), yarat('button', { type: 'button', class: 'kt-ochir', 'aria-label': `${x.nom}: olib tashlash`, title: 'Olib tashlash', onclick: () => { api.vidjetOchir(x.id); chizKatta(false) } }, ikonka('olib-tashlash', 18))))),
        qator('Hammasiga bir xil uslub', 'Har birini keyin alohida o‘zgartirsa bo‘ladi.', yarat('div', { class: 'kt-ustun' }, material, rang, tug('Hammasiga qo‘llash', () => { api.hammasiga(umumiyMaterial, umumiyRang); chizKatta(false) }))),
      ]
    },
    dock: () => [
      qator('Belgilar o‘lchami', 'Saytlar ko‘payib ketsa, o‘zi kichrayadi.', segment('Belgilar o‘lchami', 'dock', { kichik: 'Kichik', orta: 'O‘rta', katta: 'Katta' })),
      ochirgich('Kattalashish', 'Kursor yaqinlashganda belgilar kattalashadi.', 'kattalash'),
      ochirgich('Sayt nomlari', 'Ustiga borganda nomi chiqadi.', 'nomlar'),
      qator('Xatcho‘plar', 'Chrome’dan faqat Dock’da yo‘q saytlar olinadi.', tug('Xatcho‘plarni olish', () => api.xabar('Kengaytmada Chrome ruxsat so‘raydi'))),
    ],
    chiroqdum: () => [
      yarat('div', { class: 'kt-cd' }, api.chiroqdumRasmi(), yarat('div', {}, yarat('b', {}, 'Chiroqdum'), yarat('span', {}, 'Dock ustida yashaydi. Sayt ochadi, ob-havoni aytadi, musiqani almashtiradi. Yozganingiz hech qayerga yuborilmaydi.'))),
      ochirgich('Ish stolida ko‘rinsin', '', 'cd'),
      qator('Tana rangi', '', ranglar('Tana rangi', 'cdTana', TANALAR, 1)),
      qator('Chiroq rangi', '', ranglar('Chiroq rangi', 'cdChiroq', CHIROQLAR)),
      ochirgich('Sayr qilsin', 'O‘chirilsa, joyida turadi.', 'cdSayr'),
    ],
    mintaqa: () => [
      qator('Til', 'Sahifa yangi tilda qayta ochiladi.', segment('Til', 'til', { en: 'English', uz: 'O‘zbekcha' })),
      qator('Harorat', 'Hamma ob-havo vidjetlariga tegishli.', segment('Harorat', 'birlik', { c: '°C', f: '°F' })),
      qator('Vaqt', '', segment('Vaqt', 'format', { h24: '24 soat', h12: '12 soat' })),
      qator('Hafta boshi', '', segment('Hafta boshi', 'hafta', { du: 'Dushanba', ya: 'Yakshanba' })),
    ],
    malumot: () => [
      yarat('div', { class: 'kt-eslatma' }, ikonka('malumot', 22), yarat('p', {}, 'Guruhlar, vidjetlar va ko‘rinish faqat shu kompyuterda saqlanadi. Kengaytma o‘chirilsa ular ham o‘chadi, shuning uchun ora-sira zaxira oling.')),
      qator('Zaxira nusxa', 'Hammasi bitta faylga yoziladi.', tug('Zaxira olish', () => api.xabar('Kengaytmada fayl yuklanadi'), 'asosiy'), tug('Tiklash', () => api.xabar('Kengaytmada fayl tanlanadi'))),
      qator('Boshidan boshlash', 'Vidjetlar asl holatiga qaytadi. Ctrl+Z bilan bekor qilinadi.', tug('Asliga qaytarish', () => { oyna.close(); api.boshidan() }, 'xavfli')),
    ],
    klaviatura: () => [yarat('dl', { class: 'kt-tugmalar' }, ...[['Vidjetni surish', ['Alt', '← ↑ → ↓']], ['Vidjetni sozlash', ['Enter']], ['Vidjetni olib tashlash', ['Delete']], ['Menyuni ochish', ['Shift', 'F10']], ['Oxirgi o‘zgarishni bekor qilish', ['Ctrl', 'Z']], ['Oynani yopish', ['Esc']]].map(([nom, t]) => yarat('div', {}, yarat('dt', {}, nom), yarat('dd', {}, ...t.map((x) => yarat('kbd', {}, x))))))],
    haqida: () => [
      yarat('div', { class: 'kt-haqida' }, api.logo(), yarat('b', {}, 'Dockento'), yarat('span', {}, 'Versiya 0.6.0')),
      qator('Maxfiylik', 'Kuzatuv ham, reklama ham yo‘q. Tashqariga faqat ob-havo uchun shahar yuboriladi.', tug('Batafsil', () => api.xabar('Maxfiylik sahifasi hali yozilmagan'))),
      qator('Ob-havo manbasi', 'Open-Meteo'), qator('Shrift', 'DM Sans, SIL Open Font License'),
    ],
  }

  function chizKatta(jonli = true) {
    const [, nom] = BOLIMLAR.find(([k]) => k === bolim)
    const yon = yarat('nav', { class: 'kt-yon', role: 'tablist', 'aria-label': 'Sozlamalar bo‘limlari', 'aria-orientation': 'vertical' }, yarat('div', { class: 'kt-brend', role: 'presentation' }, api.logo(), yarat('b', {}, 'Dockento')),
      ...BOLIMLAR.map(([k, n, i]) => yarat('button', { type: 'button', role: 'tab', id: `kt-t-${k}`, 'aria-controls': 'kt-panel', 'aria-selected': String(k === bolim), tabindex: k === bolim ? '0' : '-1', 'data-b': k, class: k === 'haqida' ? 'kt-pastda' : null, onclick: () => otish(k) }, ikonka(i), yarat('span', {}, n))))
    const panel = yarat('section', { class: 'kt-panel', id: 'kt-panel', role: 'tabpanel', 'aria-labelledby': `kt-t-${bolim}` },
      yarat('header', {}, yarat('h2', {}, nom), yarat('button', { type: 'button', class: 'sz-yop', 'aria-label': 'Yopish', onclick: () => oyna.close() }, chizgi('M7 7l10 10M17 7L7 17'))),
      yarat('div', { class: 'kt-ichi', tabindex: '-1' }, ...ICHI[bolim]()))
    oyna.replaceChildren(yon, panel)
    if (jonli && !harakatsiz()) $('.kt-ichi', panel).animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' })
  }
  function otish(k) { bolim = k; chizKatta(); $(`[data-b=${k}]`, oyna).focus({ preventScroll: true }) }
  function och(k) { if (k) bolim = k; chizKatta(false); oyna.showModal(); $('[aria-selected=true]', oyna).focus({ preventScroll: true }) }
  oyna.addEventListener('keydown', (e) => {
    const b = e.target.closest('[role=tab]')
    if (!b) return
    const i = BOLIMLAR.findIndex(([x]) => x === b.dataset.b), n = BOLIMLAR.length, y = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]
    if (y === undefined) return
    e.preventDefault()
    otish(BOLIMLAR[y][0])
  })
  oyna.addEventListener('click', (e) => { if (e.target === oyna) oyna.close() })
  oyna.addEventListener('close', () => tugma.focus({ preventScroll: true }))
  chizKichik()
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { api.qoy('mavzu', holat.mavzu); chizKichik(); if (oyna.open) chizKatta(false) })
  return { och, yangila: () => { chizKichik(); if (oyna.open) chizKatta(false) } }
}
