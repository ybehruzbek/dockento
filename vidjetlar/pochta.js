// Pochta vidjeti: hisoblar ikonkasi, yangi xatlar soni va oxirgi xatlar. Ma’lumoti pochta-manba.js da. Faqat o‘qiydi, xatga tegmaydi.
import { harakatsiz, JONLI } from '../harakat.js'
import { maydon, oynaOch, xatoQatori } from '../oynalar.js'
import { saytBelgisi } from '../sayt-belgisi.js'
import { saytManzili, saytNomi, yangiId } from '../saytlar.js'
import { umumiyQiymat } from '../sozlama.js'
import { t } from '../til.js'
import { chizgi, kengaytma, xabarBer, yarat } from '../umumiy.js'
import { gmailmi, gmailQosh, gmailURL, hammaXatlar, hisoblarOl, hisoblarQoy, keshOl, korildiOl, korildiQoy, NAMUNA, pochtagaRuxsat, pochtaniKuzat, xatVaqti, yangiSoni } from './pochta-manba.js'

const QOSHISH = 'M12 6v12M6 12h12'
const KONVERT = 'M7 5.500h10a3.500 3.500 0 0 1 3.500 3.500v6a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 15V9A3.500 3.500 0 0 1 7 5.500ZM4.500 8l5.700 4.300a3 3 0 0 0 3.600 0L19.500 8'

/* ---------- Hisob qo‘shish va tahrirlash ---------- */
async function gmaillarniQosh(ruxsat, nom) {
  const berildi = await ruxsat, n = await gmailQosh(nom)
  xabarBer(!berildi ? t('Ruxsat berilmadi. Pochta faqat havola bo‘lib turadi') : n ? t('{0} ta pochta qo‘shildi', n) : t('Yangi Gmail hisobi topilmadi. Avval Chrome’da o‘sha hisobga kiring'))
}

/** `keyin` — yozilgandan keyin chaqiriladi (sozlash oynachasidagi ro‘yxat yangilanishi uchun). */
export function pochtaOynasi(id = null, keyin = () => {}) {
  const h = hisoblarOl().find((x) => x.id === id), gmail = h && gmailmi(h.url)
  const [q1, manzil] = maydon(t('Pochta sayti'), { value: h?.url ?? '', placeholder: t('masalan, mail.kompaniya.uz'), inputmode: 'url', 'aria-describedby': 'xato' })
  const [q2, nom] = maydon(t('Nomi'), { value: h?.nom ?? '', maxlength: 40, placeholder: t('bo‘sh qolsa, manzildan olinadi') })
  const xato = xatoQatori()
  const gmailTugma = yarat('div', { class: 'taklif' }, yarat('button', { type: 'button', class: 'oddiy', onclick: () => {
    const ruxsat = pochtagaRuxsat(gmailURL(0))
    document.querySelector('#oyna').close()
    void gmaillarniQosh(ruxsat, '').then(keyin)
  } }, t('Gmail hisoblarimni qo‘shish')))
  const izoh = yarat('p', { class: 'izoh' }, gmail ? t('Gmail manzili o‘zgarmaydi, faqat nomi.') : t('Yangi xatlar soni sayt varag‘i Chrome’da ochiq turganda ko‘rinadi. Chrome shu saytga ruxsat so‘raydi.'))
  oynaOch(h ? t('Pochtani tahrirlash') : t('Pochta qo‘shish'), h ? [...(gmail ? [] : [q1, xato]), q2, izoh] : [gmailTugma, q1, xato, q2, izoh], () => {
    const url = gmail ? h.url : saytManzili(manzil.value), nomi = nom.value.trim()
    if (!url) { xato.textContent = t('Sayt manzili noto‘g‘ri. Masalan: mail.kompaniya.uz'); manzil.focus(); return false }
    if (!gmail && gmailmi(url)) { void gmaillarniQosh(pochtagaRuxsat(url), nomi).then(keyin); return true }
    const ruxsat = gmail ? null : pochtagaRuxsat(url)
    const yoz = () => {
      const yangi = { ...h, id: h?.id ?? yangiId(), url, nom: nomi || h?.gmail || saytNomi(url) }, bor = hisoblarOl()
      hisoblarQoy(bor.some((x) => x.id === yangi.id) ? bor.map((x) => (x.id === yangi.id ? yangi : x)) : [...bor, yangi])
      keyin()
    }
    yoz()
    // Ro‘yxat darhol ko‘rinadi; ruxsat berilgach son ham o‘qiladi.
    void ruxsat?.then((ha) => { if (ha) hisoblarQoy(hisoblarOl()) })
    return true
  })
}

export function pochtaOchir(id, keyin = () => {}) {
  const oldin = hisoblarOl(), joy = oldin.findIndex((h) => h.id === id)
  if (joy < 0) return
  hisoblarQoy(oldin.toSpliced(joy, 1))
  keyin()
  xabarBer(t('“{0}” olib tashlandi', oldin[joy].nom), t('Qaytarish'), () => { hisoblarQoy(hisoblarOl().toSpliced(joy, 0, oldin[joy])); keyin() })
}

/* ---------- Vidjet ---------- */
const sonMatni = ({ n, kop }) => (n > 99 ? '99+' : `${n}${kop ? '+' : ''}`)

const pochtaVidjeti = {
  id: 'pochta',
  nom: t('Pochta'),
  olchamlar: ['mini', 'kichik', 'orta', 'katta'],
  boshla(joy, muhit) {
    const { olcham, sozlama: s } = muhit, mini = olcham === 'mini', kichik = mini || olcham === 'kichik', namunami = Boolean(joy.closest('[inert]'))
    const karta = yarat('div', { class: 'pochta-karta', 'data-olcham': olcham })
    joy.append(karta)
    let oldingi = '', sonlar = null

    const son = (h, k) => yangiSoni(k, korildiOl()[h.id], s.sanash === 'hamma')
    const belgi = (h, k, egizak) => {
      const x = son(h, k), soni = x.n && sonMatni(x), ochildi = () => { if (!namunami && gmailmi(h.url)) korildiQoy(h.id) }
      return yarat('a', { class: 'pochta-hisob', href: h.url, draggable: 'false', 'data-sudraladi': mini, title: h.nom, 'data-id': h.id, onclick: ochildi, onauxclick: (e) => { if (e.button === 1) ochildi() }, 'aria-label': soni ? t('{0}, {1} ta yangi xat', h.nom, soni) : h.nom },
        yarat('span', { class: 'pochta-plitka' }, saytBelgisi(h.url, h.nom)),
        // Ikkita Gmail bir xil ikonkada turadi: nomining bosh harfi ajratadi.
        egizak ? yarat('span', { class: 'pochta-harf', 'aria-hidden': 'true' }, [...h.nom][0]?.toUpperCase() ?? '') : null,
        soni ? yarat('span', { class: 'pochta-son', 'aria-hidden': 'true' }, soni) : null)
    }
    const qoshTugma = () => yarat('button', { type: 'button', class: 'pochta-qosh', 'aria-label': t('Pochta qo‘shish'), title: t('Pochta qo‘shish'), onclick: () => pochtaOynasi() }, chizgi(QOSHISH))
    const xat = (x, koplab) => yarat('li', {}, yarat('a', { class: 'pochta-xat', href: x.url, draggable: 'false', title: koplab ? x.hisob.nom : null },
      yarat('b', {}, x.kimdan || t('Noma’lum')), yarat('time', {}, xatVaqti(x.vaqt, Date.now(), umumiyQiymat('format') === 'h12')), yarat('span', {}, x.mavzu || t('(mavzusiz)'))))

    /** Xat ko‘rsatilmaganda bitta qator: nima bo‘lgani va nima qilish kerakligi. */
    function holat(hisoblar, kesh) {
      const turi = (n) => hisoblar.filter((h) => kesh[h.id]?.holat === n), jami = hisoblar.reduce((n, h) => n + (son(h, kesh[h.id]).n ?? 0), 0)
      const yopiq = turi('ruxsatsiz'), [kirilmagan] = turi('kirilmagan')
      if (jami) return yarat('p', { class: 'pochta-holat' }, t('{0} ta yangi xat', jami))
      if (yopiq.length) return yarat('button', { type: 'button', class: 'pochta-ruxsat', onclick: () => { void pochtagaRuxsat(...yopiq.map((h) => h.url)).then((ha) => { if (ha) hisoblarQoy(hisoblarOl()); else xabarBer(t('Ruxsat berilmadi')) }) } }, t('Yangi xatlarni ko‘rsatish'))
      if (kirilmagan) return yarat('p', { class: 'pochta-holat' }, t('{0}: hisobga kiring', kirilmagan.nom))
      if (turi('xato').length) return yarat('p', { class: 'pochta-holat' }, t('Pochtani tekshirib bo‘lmadi'))
      if (hisoblar.some((h) => typeof kesh[h.id]?.soni === 'number')) return yarat('p', { class: 'pochta-holat' }, t('Yangi xat yo‘q'))
      return yarat('p', { class: 'pochta-holat' }, turi('havola').length ? t('Yangi xatlar soni sayt varag‘i ochiq turganda ko‘rinadi') : '')
    }

    function chiz() {
      let hisoblar = hisoblarOl(), kesh = keshOl()
      if (namunami && !hisoblar.length) ({ hisoblar, kesh } = NAMUNA())
      // Har daqiqada kelgan bir xil javobda qayta chizilmaydi: fokus va hover joyida qoladi.
      const iz = JSON.stringify([new Date().toDateString(), hisoblar, hisoblar.map((h) => { const { vaqt: _, ...k } = kesh[h.id] ?? {}; return k }), korildiOl()])
      if (iz === oldingi) return
      oldingi = iz
      const f = document.activeElement, fokus = karta.contains(f) ? f.dataset.id ?? f.className : null
      if (!hisoblar.length) {
        karta.dataset.soni = '0'
        karta.replaceChildren(yarat('button', { type: 'button', class: 'pochta-bosh', 'aria-label': t('Pochta qo‘shish'), 'data-sudraladi': mini, onclick: () => pochtaOynasi() }, chizgi(KONVERT), mini ? null : yarat('b', {}, t('Pochta qo‘shish')), kichik ? null : yarat('span', {}, t('Gmail yoki ish pochtangiz'))))
        sonlar = null
        return
      }
      const belgilar = yarat('nav', { class: 'pochta-hisoblar', 'aria-label': t('Pochtalar') }, ...(mini ? [hisoblar.find((h) => h.id === s.hisob) ?? hisoblar[0]] : kichik ? hisoblar.slice(0, 9) : hisoblar).map((h) => belgi(h, kesh[h.id], hisoblar.some((x) => x !== h && new URL(x.url).hostname === new URL(h.url).hostname))), kichik ? null : qoshTugma())
      const xatlar = kichik || !s.xatlar ? [] : hammaXatlar(hisoblar, kesh).slice(0, olcham === 'katta' ? 5 : 2)
      karta.dataset.soni = String(kichik ? (hisoblar.length > 4 ? 9 : hisoblar.length > 1 ? 4 : 1) : hisoblar.length)
      karta.replaceChildren(belgilar, ...(kichik ? [] : [xatlar.length ? yarat('ul', { class: 'pochta-xatlar', 'aria-label': t('Yangi xatlar') }, ...xatlar.map((x) => xat(x, hisoblar.length > 1))) : holat(hisoblar, kesh)]))
      if (fokus) (karta.querySelector(`[data-id="${CSS.escape(fokus)}"]`) ?? karta.getElementsByClassName(fokus)[0])?.focus({ preventScroll: true })
      // Yangi xat kelgan hisobning soni bir marta “sakraydi”.
      const yangi = new Map(hisoblar.map((h) => [h.id, son(h, kesh[h.id]).n ?? 0]))
      if (sonlar && !harakatsiz()) for (const e of belgilar.querySelectorAll('.pochta-son')) { const { id } = e.parentElement.dataset; if (yangi.get(id) > (sonlar.get(id) ?? 0)) e.animate([{ transform: 'scale(.4)' }, { transform: 'none' }], JONLI) }
      sonlar = yangi
    }
    chiz()
    const bekor = namunami || !kengaytma ? () => {} : pochtaniKuzat(chiz)
    return () => { bekor(); joy.replaceChildren() }
  },
}

export default pochtaVidjeti
