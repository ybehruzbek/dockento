// Ikki bosqichli sozlamalar: burchakdagi kichik oynacha (eng ko‘p o‘zgaradigan uchta narsa) va batafsil oyna. O‘zgarish darhol qo‘llanadi,
// “Saqlash” tugmasi yo‘q. Ikkalasi bitta holatdan chiziladi.
import { numbomi, PET } from './chiroqdum/kim.js'
import { CHIROQLAR, KOZLAR, TANALAR } from './chiroqdum/ranglar.js'
import { harakatsiz } from './harakat.js'
import { BELGILAR, ikonka } from './belgilar/toplam.js'
import { DOCK_CHEGARA } from './dock.js'
import { GALEREYALAR } from './galereya.js'
import { fonBelgisi, fonlar, joyBormi, kichikUslub, TAYYOR } from './fon.js'
import { USLUBLAR } from './menyu.js'
import { CHEGARA, MATERIALLAR, RANGLAR } from './sozlama.js'
import { t } from './til.js'
import { $, chizgi, radio, yarat } from './umumiy.js'
import { materialNamunasi, rangTugmasi } from './vidjet-sozla.js'

const KUCH = { yoq: t('Yo‘q'), yengil: t('Yengil'), kuchli: t('Kuchli') }
const MAVZULAR = { auto: t('Avto'), light: t('Yorug‘'), dark: t('Qorong‘i') }
const REJIMLAR = { toliq: t('To‘liq'), sokin: t('Sokin') }
const BOLIMLAR = [['korinish', t('Ko‘rinish'), 'yorug'], ['vidjetlar', t('Vidjetlar'), 'vidjetlar'], ['dock', t('Dock'), 'dock'], ['chiroqdum', PET.nom, 'uygotish'], ['mintaqa', t('Til va mintaqa'), 'shahar'], ['malumot', t('Ma’lumotlar'), 'malumot'], ['klaviatura', t('Klaviatura'), 'klaviatura'], ['haqida', t('Dockento haqida'), 'haqida']]

/** Kichraytirilgan ish stoli. Avto: yarmi yorug‘, yarmi qorong‘i. */
function kichikStol({ mavzu, fon, rejim }) {
  const stol = (m) => yarat('div', { class: 'ks', 'data-fon': fonBelgisi(fon), style: kichikUslub(fon), 'data-m': m, 'data-r': rejim }, yarat('i', { class: 'ks-v ks-1' }), yarat('i', { class: 'ks-v ks-2' }), yarat('i', { class: 'ks-v ks-3' }), yarat('i', { class: 'ks-v ks-4' }), yarat('i', { class: 'ks-soat' }), yarat('i', { class: 'ks-dock' }))
  return mavzu === 'auto' ? yarat('div', { class: 'ks-ikki' }, stol('light'), stol('dark')) : stol(mavzu)
}
const kichikMenyu = (u) => yarat('div', { class: 'km', 'data-u': u }, yarat('i', { class: 'km-tepa' }), ...[1, 2, 3].map((n) => yarat('i', { class: `km-q km-${n}` })))

/**
 * @param {{ ol: (k: string) => any, qoy: (k: string, x: any, e: Event | null, yangila: () => void) => void, vidjetlar: () => any[], vidjetSozla: (id: string) => void, vidjetOchir: (id: string) => void,
 *   vidjetQosh: () => void, hammasiga: (ozgarish: Record<string, string>) => void, fonQosh: () => void, fonOchir: (id: string) => void, boshidan: () => void, zaxiraOl: () => void, tikla: () => void, xatchoplar: (() => void) | null, chiroqdumRasmi: () => Promise<string>, versiya: string }} api
 */
export function sozlamalarniYasa(api) {
  const kichik = $('#tez'), oyna = $('#oyna-katta'), tugma = $('#sozla')
  let bolim = 'korinish'
  const chizTugma = () => tugma.replaceChildren(ikonka('sozlash', { o: 21 }))
  let xato = ''
  chizTugma()
  const kt = () => document.documentElement.dataset.kt

  const yangila = () => { chizTugma(); chizKichik(); if (oyna.open) chizKatta(false) }
  /** O‘zgarishdan keyin ikkala oynacha ham qayta chiziladi; klaviatura fokusi va aylantirilgan joy o‘zida qoladi. */
  function ozgardi(kalit, x, e = null) {
    const f = document.activeElement, iz = [f.closest?.('[role=radiogroup]')?.ariaLabel, f.dataset?.q, f.dataset?.kalit], ota = [kichik, oyna].find((o) => o.contains(f))
    api.qoy(kalit, x, e, () => {
      const scroll = $('.kt-ichi', oyna)?.scrollTop
      yangila()
      if (scroll) $('.kt-ichi', oyna).scrollTop = scroll
      if (!ota) return
      const g = [...ota.querySelectorAll('[role=radiogroup]')].find((o) => o.ariaLabel === iz[0])
      ;(g?.querySelector(`[data-q="${iz[1]}"]`) ?? (iz[2] && ota.querySelector(`[data-kalit="${iz[2]}"]`)))?.focus({ preventScroll: true })
    })
  }
  const tanlov = (sinf, yorliq, kalit, variantlar, ichi) => { const j = yarat('div', { class: sinf, role: 'radiogroup', 'aria-label': yorliq }); radio(j, variantlar, () => api.ol(kalit), (k, e) => ozgardi(kalit, k, e), ichi); return j }
  const kartalar = (yorliq, kalit, v, rasm, sinf = '') => tanlov(`kr ${sinf}`, yorliq, kalit, v, (nom, k) => [yarat('span', { class: 'kr-rasm' }, rasm(k)), yarat('span', { class: 'kr-nom' }, nom)])
  const segment = (yorliq, kalit, v) => tanlov('tanlov', yorliq, kalit, v)
  const mavzuIk = { auto: 'avto', light: 'yorug', dark: 'qorongi' }

  /* ---------- Burchakdagi kichik oynacha ---------- */
  function chizKichik() {
    kichik.replaceChildren(
      yarat('h2', {}, t('Mavzu')), tanlov('tz-mavzu', t('Mavzu'), 'mavzu', MAVZULAR, (nom, k) => [ikonka(mavzuIk[k], { o: 20 }), yarat('span', {}, nom)]),
      yarat('h2', {}, t('Fon')), kartalar(t('Fon'), 'fon', fonlar(), (k) => kichikStol({ mavzu: kt(), fon: k, rejim: 'fon' }), 'kr-kop'),
      yarat('h2', {}, t('Ish stoli')), kartalar(t('Ish stoli'), 'rejim', REJIMLAR, (k) => kichikStol({ mavzu: kt(), fon: api.ol('fon'), rejim: k }), 'kr-keng'),
      yarat('p', {}, t('Vidjet, Dock, {0} va qolgan hammasi:', PET.nom), ' ', yarat('button', { type: 'button', onclick: () => { kichik.hidePopover(); och() } }, t('Sozlamalar'))))
  }

  /* ---------- Batafsil oyna ---------- */
  const qator = (nom, izoh, ...boshqaruv) => yarat('div', { class: 'kt-qator' }, yarat('div', { class: 'kt-nom' }, yarat('b', {}, nom), izoh ? yarat('span', {}, izoh) : null), yarat('div', { class: 'kt-bosh' }, ...boshqaruv))
  const ochirgich = (nom, izoh, kalit, ...oldida) => { const b = yarat('button', { class: 'ochirgich', type: 'button', role: 'switch', 'aria-label': nom, 'data-kalit': kalit, 'aria-checked': String(api.ol(kalit)), onclick: () => ozgardi(kalit, !api.ol(kalit)) }, yarat('i')); return qator(nom, izoh, ...oldida, b) }
  const tug = (nom, ish, sinf = '') => yarat('button', { type: 'button', class: `kt-tugma ${sinf}`, onclick: ish }, nom)
  const ranglar = (yorliq, kalit, royxat, k = 0) => { const j = tanlov('sz-ranglar kt-ranglar', yorliq, kalit, Object.fromEntries(Object.entries(royxat).map(([n, r]) => [n, r.nom])), () => []); for (const b of j.children) { const r = royxat[b.dataset.q]; b.title = r.nom; b.style.background = `linear-gradient(145deg,${r.rang[k]},${r.rang.at(-1)})` } return j }
  const logo = () => yarat('img', { src: 'ikonka/logo.svg', alt: '' })
  let umumiyMaterial = 'avto', umumiyRang = 'sariq'
  const umumiyChegara = Object.fromEntries(CHEGARA.map((x) => [x.kalit, Object.keys(x.v)[0]]))

  /** Rasm keyin keladi: joyi oldindan band, oyna sakramaydi. */
  const cdRasmi = () => { const i = yarat('img', { alt: '' }); api.chiroqdumRasmi().then((m) => { i.src = m }); return i }

  /** Chrome paneli fonning davomi bo‘lsin (panel.js). */
  function panelQatori() {
    const h = api.panel.holati(), izoh = { yoq: t('Chrome’ning tepa paneli ham shu rasmning davomi bo‘ladi. Chrome mavzusi sifatida yuklanadi.'), bor: t('Ulangan. Fonni almashtirsangiz, qayta yasang.'), eski: t('Fon yoki oyna o‘lchami o‘zgargan: qayta yasang.'), mavzu: t('Panel boshqa mavzu uchun yasalgan. Hozirgisiga moslash uchun qayta yasang.') }[h]
    return qator(t('Fon davomi'), izoh, h === 'yoq' ? null : tug(t('Uzish'), () => { api.panel.uzil(); chizKatta() }), tug(h === 'yoq' ? t('Mavzu yasash') : t('Qayta yasash'), () => api.panel.yasa(), 'asosiy'))
  }

  const ICHI = {
    korinish: () => [
      qator(t('Mavzu'), t('Avto kompyuteringiz mavzusiga ergashadi.'), kartalar(t('Mavzu'), 'mavzu', MAVZULAR, (k) => kichikStol({ mavzu: k, fon: api.ol('fon'), rejim: 'toliq' }))),
      qator(t('Fon'), t('O‘z rasmingizni ham qo‘ying: tanlang yoki sahifaga sudrab tashlang. Rasm shu kompyuterda qoladi.'), yarat('div', { class: 'kt-ustun kt-fon' },
        kartalar(t('Fon'), 'fon', fonlar(), (k) => kichikStol({ mavzu: kt(), fon: k, rejim: 'fon' }), 'kr-kop'),
        xato ? yarat('p', { class: 'kt-xato', role: 'alert' }, xato) : null,
        yarat('div', { class: 'kt-bosh' }, api.ol('fon') in TAYYOR ? null : tug(t('Shu rasmni o‘chirish'), () => { api.fonOchir(api.ol('fon')); $('.kr-kop [aria-checked=true]', oyna)?.focus({ preventScroll: true }) }, 'xavfli'), joyBormi() ? tug(t('Rasm qo‘shish'), () => { xato = ''; api.fonQosh() }, 'asosiy') : null))),
      qator(t('Fonni loyqalash'), t('Mayda tafsilotli rasmda vidjetlar aniqroq ajraladi.'), segment(t('Fonni loyqalash'), 'fonLoyqa', KUCH)),
      qator(t('Fonni xiralashtirish'), t('Soat va yozuvlar rasm ustida yaxshi o‘qiladi.'), segment(t('Fonni xiralashtirish'), 'fonParda', KUCH)),
      api.panel ? panelQatori() : null,
      qator(t('Ish stoli'), t('Sokinda faqat soat va Dock qoladi. Vidjetlar o‘chmaydi.'), kartalar(t('Ish stoli'), 'rejim', REJIMLAR, (k) => kichikStol({ mavzu: kt(), fon: api.ol('fon'), rejim: k }))),
      qator(t('Menyu uslubi'), t('O‘ng tugma bosilganda chiqadigan menyu.'), kartalar(t('Menyu uslubi'), 'menyu', USLUBLAR, kichikMenyu)),
      qator(t('Ikonkalar'), t('Menyu va Sozlamalardagi belgilar.'), kartalar(t('Ikonkalar'), 'belgi', BELGILAR, (k) => yarat('div', { class: 'kb' }, ...['shahar', 'sozlash', 'dock'].map((n) => ikonka(n, { o: 22, nishon: true, toplam: k }))))),
      ochirgich(t('Katta soat'), t('Vaqt va sana. Ustiga o‘ng tugma bosib ham sozlanadi.'), 'soat', api.ol('soat') ? tug(t('Sozlash'), () => { oyna.close(); api.soatSozla() }) : null),
    ],
    vidjetlar: () => {
      const v = api.vidjetlar()
      const material = yarat('div', { class: 'sz-materiallar', role: 'radiogroup', 'aria-label': t('Umumiy material') }), rang = yarat('div', { class: 'sz-ranglar kt-ranglar', role: 'radiogroup', 'aria-label': t('Umumiy rang') })
      radio(material, MATERIALLAR, () => umumiyMaterial, (k, _e, y) => { umumiyMaterial = k; y() }, materialNamunasi(umumiyRang))
      radio(rang, Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.nom])), () => umumiyRang, (k, _e, y) => { umumiyRang = k; y() }, () => [])
      for (const b of rang.children) rangTugmasi(b, RANGLAR[b.dataset.q])
      const chegara = CHEGARA.map((x) => { const j = yarat('div', { class: 'tanlov', role: 'radiogroup', 'aria-label': x.nom }); radio(j, x.v, () => umumiyChegara[x.kalit], (k, _e, y) => { umumiyChegara[x.kalit] = k; y() }); return yarat('div', { class: 'kt-juft' }, yarat('span', {}, x.nom), j) })
      return [
        yarat('div', { class: 'kt-sarlavha' }, yarat('b', {}, t('Ish stolida {0} ta', v.length)), tug(t('Vidjet qo‘shish'), () => { oyna.close(); api.vidjetQosh() }, 'asosiy')),
        yarat('ul', { class: 'kt-royxat' }, ...v.map((x) => yarat('li', {}, yarat('i', { class: 'kt-nishon', style: `--a:${x.rang}`, 'data-olcham': x.olcham }), yarat('div', {}, yarat('b', {}, x.nom), yarat('span', {}, x.izoh)), tug(t('Sozlash'), () => { oyna.close(); api.vidjetSozla(x.id) }), yarat('button', { type: 'button', class: 'kt-ochir', 'aria-label': t('{0}: olib tashlash', x.nom), title: t('Olib tashlash'), onclick: () => { api.vidjetOchir(x.id); chizKatta(false) } }, ikonka('olib-tashlash'))))),
        qator(t('Qo‘shish oynasi'), t('Vidjet qo‘shganda qanday ochilishi.'), kartalar(t('Qo‘shish oynasi'), 'galereya', GALEREYALAR, (k) => yarat('div', { class: 'kg', 'data-u': k }, yarat('i', { class: 'kg-p' }), ...[1, 2, 3, 4].map((n) => yarat('i', { class: `kg-v kg-${n}` }))), 'kr-tor')),
        qator(t('Hammasiga bir xil uslub'), t('Har birini keyin alohida o‘zgartirsa bo‘ladi.'), yarat('div', { class: 'kt-ustun' }, material, rang, tug(t('Hammasiga qo‘llash'), () => { api.hammasiga({ material: umumiyMaterial, rang: umumiyRang }); chizKatta(false) }))),
        qator(t('Hammasiga bir xil chegara'), t('Vidjetning atrofi: qobig‘i, burchagi va chizig‘i.'), yarat('div', { class: 'kt-ustun' }, ...chegara, tug(t('Chegarani qo‘llash'), () => { api.hammasiga({ ...umumiyChegara }); chizKatta(false) }))),
      ]
    },
    dock: () => [
      qator(t('Belgilar o‘lchami'), t('Saytlar ko‘payib ketsa, o‘zi kichrayadi.'), segment(t('Belgilar o‘lchami'), 'dock', { kichik: t('Kichik'), orta: t('O‘rta'), katta: t('Katta') })),
      ...DOCK_CHEGARA.map((x) => qator(x.nom, '', segment(x.nom, x.nomi, x.v))),
      ochirgich(t('Kattalashish'), t('Kursor yaqinlashganda belgilar kattalashadi.'), 'kattalash'),
      ochirgich(t('Sayt nomlari'), t('Ustiga borganda nomi chiqadi.'), 'nomlar'),
      api.xatchoplar && qator(t('Xatcho‘plar'), t('Chrome’dan faqat Dock’da yo‘q saytlar olinadi.'), tug(t('Xatcho‘plarni olish'), () => { oyna.close(); api.xatchoplar() })),
    ],
    chiroqdum: () => [
      yarat('div', { class: 'kt-cd' }, cdRasmi(), yarat('div', {}, yarat('b', {}, PET.nom), yarat('span', {}, t('Dock ustida yashaydi. Sayt ochadi, ob-havoni aytadi, musiqani almashtiradi. Yozganingiz hech qayerga yuborilmaydi.')))),
      ochirgich(t('Ish stolida ko‘rinsin'), '', 'cd'),
      ...(numbomi ? [qator(t('Ko‘z rangi'), t('Ushlab otsa bo‘ladi. Ko‘p otilsa xafa bo‘ladi, silasangiz yarashadi.'), ranglar(t('Ko‘z rangi'), 'numboKoz', KOZLAR, 0))]
        : [qator(t('Tana rangi'), '', ranglar(t('Tana rangi'), 'cdTana', TANALAR, 1)), qator(t('Chiroq rangi'), '', ranglar(t('Chiroq rangi'), 'cdChiroq', CHIROQLAR))]),
      ochirgich(t('Sayr qilsin'), t('O‘chirilsa, joyida turadi.'), 'cdSayr'),
    ],
    mintaqa: () => [
      qator(t('Til'), t('Sahifa yangi tilda qayta ochiladi.'), segment(t('Til'), 'til', { en: 'English', uz: 'O‘zbekcha' })),
      qator(t('Harorat'), t('Hamma ob-havo vidjetlariga tegishli.'), segment(t('Harorat'), 'birlik', { c: '°C', f: '°F' })),
      qator(t('Vaqt'), '', segment(t('Vaqt'), 'format', { h24: t('24 soat'), h12: t('12 soat') })),
      qator(t('Hafta boshi'), '', segment(t('Hafta boshi'), 'hafta', { du: t('Dushanba'), ya: t('Yakshanba') })),
    ],
    malumot: () => [
      yarat('div', { class: 'kt-eslatma' }, ikonka('malumot', { o: 22 }), yarat('p', {}, t('Guruhlar, vidjetlar va ko‘rinish faqat shu kompyuterda saqlanadi. Kengaytma o‘chirilsa ular ham o‘chadi, shuning uchun ora-sira zaxira oling.'))),
      qator(t('Zaxira nusxa'), t('Hammasi bitta faylga yoziladi. O‘zingiz qo‘shgan fon rasmlari kirmaydi.'), tug(t('Zaxira olish'), api.zaxiraOl, 'asosiy'), tug(t('Tiklash'), api.tikla)),
      qator(t('Boshidan boshlash'), t('Vidjetlar asl holatiga qaytadi. Ctrl+Z bilan bekor qilinadi.'), tug(t('Asliga qaytarish'), () => { oyna.close(); api.boshidan() }, 'xavfli')),
    ],
    klaviatura: () => [yarat('dl', { class: 'kt-tugmalar' }, ...[[t('Vidjetni surish'), ['Alt', '← ↑ → ↓']], [t('Vidjetni sozlash'), ['Enter']], [t('Vidjetni olib tashlash'), ['Delete']], [t('Menyuni ochish'), ['Shift', 'F10']], [t('Oxirgi o‘zgarishni bekor qilish'), ['Ctrl', 'Z']], [t('Oynani yopish'), ['Esc']]].map(([nom, t]) => yarat('div', {}, yarat('dt', {}, nom), yarat('dd', {}, ...t.map((x) => yarat('kbd', {}, x))))))],
    haqida: () => [
      yarat('div', { class: 'kt-haqida' }, logo(), yarat('b', {}, 'Dockento'), yarat('span', {}, t('Versiya {0}', api.versiya))),
      qator(t('Maxfiylik'), t('Kuzatuv ham, reklama ham yo‘q. Tashqariga faqat ob-havo uchun shahar va xaritaning ko‘rinadigan bo‘lagi raqami yuboriladi.')),
      qator(t('Ob-havo manbasi'), 'Open-Meteo'), qator(t('Xarita manbasi'), 'OpenFreeMap © OpenMapTiles, OpenStreetMap'), qator(t('Shrift'), 'DM Sans, SIL Open Font License'),
    ],
  }

  function chizKatta(jonli = true) {
    const [, nom] = BOLIMLAR.find(([k]) => k === bolim)
    const yon = yarat('nav', { class: 'kt-yon', role: 'tablist', 'aria-label': t('Sozlamalar bo‘limlari'), 'aria-orientation': 'vertical' }, yarat('div', { class: 'kt-brend', role: 'presentation' }, logo(), yarat('b', {}, 'Dockento')),
      ...BOLIMLAR.map(([k, n, i]) => yarat('button', { type: 'button', role: 'tab', id: `kt-t-${k}`, 'aria-controls': 'kt-panel', 'aria-selected': String(k === bolim), tabindex: k === bolim ? '0' : '-1', 'data-b': k, class: k === 'haqida' ? 'kt-pastda' : null, onclick: () => otish(k) }, ikonka(i, { o: 20, nishon: true }), yarat('span', {}, n))))
    const panel = yarat('section', { class: 'kt-panel', id: 'kt-panel', role: 'tabpanel', 'aria-labelledby': `kt-t-${bolim}` },
      yarat('header', {}, yarat('h2', {}, nom), yarat('button', { type: 'button', class: 'sz-yop', 'aria-label': t('Yopish'), onclick: () => oyna.close() }, chizgi('M7 7l10 10M17 7L7 17'))),
      yarat('div', { class: 'kt-ichi', tabindex: '-1' }, ...ICHI[bolim]().filter(Boolean)))
    oyna.replaceChildren(yon, panel)
    if (jonli && !harakatsiz()) $('.kt-ichi', panel).animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' })
  }
  function otish(k) { bolim = k; chizKatta(); $(`[data-b=${k}]`, oyna).focus({ preventScroll: true }) }
  function och(k) { xato = ''; if (k) bolim = k; chizKatta(false); oyna.showModal(); $('[aria-selected=true]', oyna).focus({ preventScroll: true }) }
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
  // Ochilmaguncha chizilmaydi: har yangi varaqda bekorga ish qilinmasin.
  kichik.addEventListener('beforetoggle', (e) => { if (e.newState === 'open') chizKichik() })
  return { och, fonXato: (x) => { xato = x; chizKatta(false) }, yangila: () => { chizTugma(); if (oyna.open || kichik.matches(':popover-open')) yangila() } }
}
