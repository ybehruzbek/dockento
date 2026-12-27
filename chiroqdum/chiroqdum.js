// Chiroqdum: Dock ustida yashaydigan yordamchi. Buyruqni o‘zi tushunadi (buyruq.js), hech narsa internetga yuborilmaydi;
// ob-havo vidjeti bilan bir xil manbadan olinadi. Tanasi va harakati: tana.js.
import { saytlarRoyxati } from '../dock.js'
import { harakatsiz } from '../harakat.js'
import { buyruq, kuzat } from '../manba.js'
import { menyuNuqtasi, menyuOch, oynaOch } from '../oynalar.js'
import { sanaMatni, t } from '../til.js'
import { $, chizgi, radio, yarat } from '../umumiy.js'
import { hozirgiHavo } from '../vidjetlar/ob-havo.js'
import { VIDJETLAR } from '../vidjetlar/royxat.js'
import { buyruqniTop } from './buyruq.js'
import { CHIROQLAR, TANALAR } from './ranglar.js'
import { ENI, HOLATLAR, MARKAZ, tanaYasa } from './tana.js'

const BOR = 'yv-cd', TANA = 'yv-cd-tana', CHIROQ = 'yv-cd-chiroq'
const UYQU = 3 * 60_000 // shuncha vaqt sahifaga tegilmasa uxlaydi
const TEZLIK = 70 // yurishi, px/s
// Kadrlar orasi, ms: jim turganda har kadrni chizish shart emas, batareyani tejaydi.
const SEKIN = 42, UYQUDA = 100

export const chiroqdumBormi = () => localStorage.getItem(BOR) !== '0'

let jonli = null // ishlab turgan nusxasi: { toxtat, rangQoy }

/** @param {{ mavzu: (m: string) => void, fon: (f: string) => void, vidjet: () => void, qaytaJoyla: () => void }} amallar */
export function chiroqdumniBoshla(amallar) {
  const yangila = () => {
    const kerak = chiroqdumBormi()
    if (kerak && !jonli) jonli = yasa(amallar)
    else if (!kerak && jonli) { jonli.toxtat(); jonli = null }
    $('#chiroqdum-bor').setAttribute('aria-checked', String(kerak))
  }
  const ozgartir = (ha) => { localStorage.setItem(BOR, ha ? '1' : '0'); yangila() }
  amallar.yashir = () => ozgartir(false)
  $('#chiroqdum-bor').addEventListener('click', () => ozgartir(!chiroqdumBormi()))
  addEventListener('storage', (e) => {
    if (e.key === BOR) yangila()
    if (e.key === TANA || e.key === CHIROQ) jonli?.rangQoy()
  })
  yangila()
}

function yasa(amallar) {
  const tugma = yarat('button', { type: 'button', class: 'cd-tugma', 'aria-label': t('Chiroqdum: gaplashish'), 'aria-haspopup': 'dialog', 'aria-expanded': 'false' })
  const joy = yarat('div', { id: 'chiroqdum', hidden: true }, tugma)
  const gap = yarat('p', { class: 'cd-gap', role: 'status' })
  const maydoni = yarat('input', { type: 'text', 'aria-label': t('Buyruq yozing'), placeholder: t('masalan: GitHub’ni och'), autocomplete: 'off', spellcheck: 'false', maxlength: '120' })
  const takliflar = yarat('div', { class: 'cd-taklif' })
  const forma = yarat('form', { class: 'cd-forma', hidden: true }, yarat('div', { class: 'cd-qator' }, maydoni, yarat('button', { 'aria-label': t('Yuborish buyrug‘i') }, chizgi('M12 19V5M6 11l6-6 6 6'))), takliflar)
  const pufak = yarat('div', { id: 'cd-pufak', 'aria-label': t('Chiroqdum') }, gap, forma)
  document.body.append(joy, pufak)
  const dock = $('#dock')

  let holat = 'tinch', holatTugar = 0, gapSoati = 0, tana = null, kadr = 0, oldingi = 0, tirik = true
  let x = null, nishon = null, v = 0, sakrash = 0, kulish = 0, kursor = null, kursorVaqti = 0, faol = performance.now(), keyingiSayr = faol + 9000, silash = 0
  let musiqa = null, yordamchi = 'kutilmoqda'

  /* ---------- Ko‘rinishi ---------- */
  const tanlangan = (kalit, royxat) => royxat[localStorage.getItem(kalit)] ?? Object.values(royxat)[0]
  function rangQoy(tanaRangi = tanlangan(TANA, TANALAR).rang, chiroqRangi = tanlangan(CHIROQ, CHIROQLAR).rang) {
    tanaRangi.forEach((c, i) => joy.style.setProperty(`--n${i + 1}`, c))
    const [a, b] = HOLATLAR[holat].chiroq ?? chiroqRangi
    joy.style.setProperty('--ch', a)
    joy.style.setProperty('--ch2', b)
    const [n1, n2, n3] = tanaRangi
    return tana?.rangQoy({ n1, n2, n3, ch: a, ch2: b })
  }
  function qoy(h, ms = 0) {
    holat = h
    holatTugar = ms ? performance.now() + ms : 0
    joy.dataset.holat = h
    rangQoy()
    uygot()
  }
  const ochiqmi = () => !forma.hidden

  function ayt(matn, ms = 6000) {
    clearTimeout(gapSoati)
    gap.textContent = matn
    pufak.dataset.ochiq = ''
    if (ochiqmi()) return // suhbat ochiq turganda gap o‘zi yopilmaydi
    gapSoati = setTimeout(() => { delete pufak.dataset.ochiq }, ms)
  }

  /* ---------- Suhbat oynachasi ---------- */
  function och() {
    if (ochiqmi()) return
    forma.hidden = false
    pufak.setAttribute('role', 'dialog')
    tugma.setAttribute('aria-expanded', 'true')
    takliflar.replaceChildren(...[t('Ob-havo'), t('Soat necha?'), ...(VIDJETLAR.musiqa ? [t('Keyingi qo‘shiq')] : []), t('Yordam')].map((m) => yarat('button', { type: 'button', onclick: () => bajar(m) }, m)))
    ayt(t('Labbay?'))
    qoy('tingla')
    nishon = null
    maydoni.focus({ preventScroll: true })
  }
  function yop(fokus) {
    if (!ochiqmi()) return
    forma.hidden = true
    pufak.removeAttribute('role')
    tugma.setAttribute('aria-expanded', 'false')
    maydoni.value = ''
    delete pufak.dataset.ochiq
    if (holat === 'tingla') qoy('tinch')
    if (fokus) tugma.focus({ preventScroll: true })
  }
  forma.addEventListener('submit', (e) => { e.preventDefault(); bajar(maydoni.value) })
  pufak.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); yop(true) } })

  /* ---------- Buyruqlar ---------- */
  function musiqaJavobi(amal) {
    if (!VIDJETLAR.musiqa || yordamchi !== 'bor') return t('Musiqani bu yerda hali boshqara olmayman')
    if (!musiqa) return t('Hozir hech narsa ijro etilmayapti')
    if (amal === 'nima') return musiqa.ijrochi ? `${musiqa.nom} · ${musiqa.ijrochi}` : musiqa.nom || t('Nomsiz')
    if (amal === 'pauza' || amal === 'ijro') { buyruq('ijro', amal === 'ijro'); return amal === 'ijro' ? t('Qo‘ydim') : t('To‘xtatdim') }
    if (!musiqa.mumkin?.[amal]) return t('Bu pleyerda o‘tkazib bo‘lmaydi')
    buyruq(amal)
    return amal === 'keyingi' ? t('Keyingisiga o‘tdim') : t('Oldingisiga qaytdim')
  }

  async function havoJavobi(ertaga) {
    const h = await hozirgiHavo()
    if (h === 'shahar') return t('Avval ob-havo vidjetida shahringizni tanlang')
    if (!h) return t('Ob-havoni ololmadim. Internetni tekshiring')
    if (ertaga) return h.ertaga ? t('Ertaga {0}: {1}, {2} dan {3} gacha', h.shahar, h.ertaga.nom, h.ertaga.min, h.ertaga.maks) : t('Ob-havoni ololmadim. Internetni tekshiring')
    const maslahat = h.yomgir ? t('Soyabon oling.') : h.sovuq ? t('Issiq kiyining.') : ''
    return `${t('{0}: hozir {1}, {2}.', h.shahar, h.harorat, h.nom)} ${maslahat}`.trim()
  }

  const OZI = {
    salom: () => { qoy('salom', 2600); return t('Salom!') },
    rahmat: () => { kulish = 2; return t('Arzimaydi') },
    raqs: () => { qoy('musiqa', 7000); return t('Qarang!') },
    uygon: () => { qoy('salom', 1800); return t('Uyg‘ondim') },
    uxla: () => { yop(); qoy('uxla'); return null },
    yashir: () => { amallar.yashir(); return null },
    rang: () => { yop(); rangOynasi(); return null },
    yordam: () => t('Sayt ochaman, ob-havo va vaqtni aytaman, mavzu va fonni almashtiraman. Masalan: “qorong‘i qil”'),
  }

  async function bajar(matn) {
    const b = buyruqniTop(matn, saytlarRoyxati())
    if (!b) return
    faol = performance.now()
    maydoni.value = ''
    let javob
    if (b.tur === 'ozi') javob = OZI[b.amal]()
    else if (b.tur === 'ochish') {
      ayt(t('{0} ochilyapti', b.nom))
      location.href = b.url
      return
    } else if (b.tur === 'topilmadi') javob = t('Bunday sayt Dock’da yo‘q. To‘liq manzilini yozing')
    else if (b.tur === 'vaqt') javob = t('Soat {0}', new Date().toTimeString().slice(0, 5))
    else if (b.tur === 'sana') javob = sanaMatni(new Date())
    else if (b.tur === 'musiqa') javob = musiqaJavobi(b.amal)
    else if (b.tur === 'mavzu' || b.tur === 'fon') { amallar[b.tur](b.qiymat); javob = t('Tayyor') }
    else if (b.tur === 'vidjet') { yop(); amallar.vidjet(); return }
    else if (b.tur === 'havo') {
      ayt(t('Qarayapman…'))
      qoy('ayt')
      javob = await havoJavobi(b.ertaga)
      if (!tirik) return
    } else javob = t('Tushunmadim. “Yordam” deb yozing')
    if (javob === null) return
    if (b.tur !== 'ozi') qoy('ayt', 3200)
    ayt(javob)
  }

  /* ---------- Rang tanlash ---------- */
  function rangOynasi() {
    const tanlov = { [TANA]: localStorage.getItem(TANA) ?? 'tun', [CHIROQ]: localStorage.getItem(CHIROQ) ?? 'oltin' }
    const korsat = () => rangQoy(TANALAR[tanlov[TANA]]?.rang, CHIROQLAR[tanlov[CHIROQ]]?.rang)
    const qator = (sarlavha, kalit, royxat) => {
      const j = yarat('div', { class: 'cd-ranglar', role: 'radiogroup', 'aria-label': sarlavha })
      radio(j, Object.fromEntries(Object.entries(royxat).map(([k, r]) => [k, r.nom])), () => tanlov[kalit], (k, _e, yangila) => { tanlov[kalit] = k; yangila(); korsat() }, () => [])
      for (const b of j.children) { const r = royxat[b.dataset.q].rang; b.title = royxat[b.dataset.q].nom; b.style.background = `linear-gradient(135deg,${r[0]},${r.at(-1)})` }
      return yarat('div', { class: 'maydon' }, yarat('span', {}, sarlavha), j)
    }
    qoy('tinch')
    oynaOch(t('Chiroqdum rangi'), [qator(t('Tanasi'), TANA, TANALAR), qator(t('Chirog‘i'), CHIROQ, CHIROQLAR)], () => { for (const [k, q] of Object.entries(tanlov)) localStorage.setItem(k, q) })
    // Saqlanmasa eski rangi qaytadi; saqlangan bo‘lsa xuddi shu rang qayta o‘qiladi.
    $('#oyna').addEventListener('close', () => rangQoy(), { once: true })
  }

  /* ---------- Bosish, silash, menyu ---------- */
  tugma.addEventListener('click', () => {
    faol = performance.now()
    if (holat === 'uxla') { sakrash = 1; qoy('salom', 1800); return }
    kulish = 1
    if (ochiqmi()) yop(true)
    else { sakrash = 1; och() }
  })
  tugma.addEventListener('pointermove', (e) => {
    if (holat === 'uxla' || e.pointerType !== 'mouse') return
    silash += Math.hypot(e.movementX, e.movementY)
    if (silash > 260) { silash = 0; kulish = 1.8; uygot() }
  })
  tugma.addEventListener('pointerleave', () => { silash = 0 })
  tugma.addEventListener('contextmenu', (e) => {
    e.preventDefault()
    const uxlayapti = holat === 'uxla'
    menyuOch([
      { nom: t('Gaplashish'), ish: och },
      { nom: t('Rangini o‘zgartirish'), ish: rangOynasi },
      { nom: uxlayapti ? t('Uyg‘otish') : t('Uxlatish'), ish: () => { if (uxlayapti) { faol = performance.now(); qoy('tinch') } else { yop(); qoy('uxla') } } },
      '-',
      { nom: t('Yashirish'), ish: amallar.yashir },
    ], ...menyuNuqtasi(e, tugma), true)
  })

  /* ---------- Sahifa hodisalari ---------- */
  const uzgich = new AbortController(), kuzatuv = { signal: uzgich.signal, passive: true }
  addEventListener('pointermove', (e) => { kursor = [e.clientX, e.clientY]; faol = kursorVaqti = performance.now(); if (holat !== 'uxla') uygot() }, kuzatuv)
  addEventListener('pointerdown', (e) => { if (!pufak.contains(e.target) && !joy.contains(e.target)) yop(false) }, kuzatuv)
  addEventListener('keydown', () => { faol = performance.now() }, kuzatuv)
  document.addEventListener('visibilitychange', () => { faol = performance.now() }, kuzatuv)
  const obunalar = [
    kuzat('yordamchi', (y) => { yordamchi = y }),
    kuzat('musiqa', (m) => {
      const almashdi = m?.ijroda && m.nom && musiqa && m.nom !== musiqa.nom
      musiqa = m
      if (almashdi && holat === 'tinch') qoy('musiqa', 6000) // yangi qo‘shiqqa bir oz raqsga tushadi
    }),
  ]

  /* ---------- Harakat ---------- */
  // Kadrlar oralig‘i uzun bo‘lsa taymer kutadi: bo‘sh requestAnimationFrame ham brauzerni har kadrda uyg‘otadi.
  let kutish = 0
  function uygot() { clearTimeout(kutish); if (tana && !kadr && tirik) kadr = requestAnimationFrame(yur) }
  function yur(ms) {
    kadr = 0
    if (!tirik) return
    const kam = harakatsiz()
    const tinch = holat === 'tinch' && nishon === null && !sakrash && !kulish && ms - kursorVaqti > 1200
    const oraliq = holat === 'uxla' ? UYQUDA : tinch ? SEKIN : 0
    const dt = Math.min(0.1, (ms - oldingi) / 1000 || 0.016)
    oldingi = ms
    if (holatTugar && ms > holatTugar) qoy(ochiqmi() ? 'tingla' : 'tinch')
    if (holat === 'tinch' && ms - faol > UYQU && !ochiqmi()) qoy('uxla')

    // Dock kengligi o‘zgarsa ham uning ustida qoladi.
    const d = dock.getBoundingClientRect(), chap = Math.max(8, d.left + 6), ong = Math.max(chap, Math.min(innerWidth - ENI, d.right - ENI + 6))
    x ??= chap + (ong - chap) * 0.86
    if (!kam && holat === 'tinch' && !ochiqmi() && nishon === null && ms > keyingiSayr) nishon = chap + Math.random() * (ong - chap)
    v = 0
    if (nishon !== null && holat === 'tinch') {
      const farq = nishon - x, qadam = Math.min(Math.abs(farq), TEZLIK * dt)
      if (Math.abs(farq) < 1) { nishon = null; keyingiSayr = ms + 14_000 + Math.random() * 16_000 } else { v = Math.sign(farq) * TEZLIK * Math.min(1, Math.abs(farq) / 22 + 0.25); x += Math.sign(farq) * qadam * Math.min(1, Math.abs(farq) / 22 + 0.25) }
    } else if (nishon !== null) nishon = null
    x = Math.max(chap, Math.min(ong, x))
    sakrash = Math.max(0, sakrash - dt * 2.2)
    kulish = Math.max(0, kulish - dt)
    const kotarilish = kam ? 0 : Math.sin(sakrash * Math.PI) * 26
    tana.chiz({ t: ms / 1000, dt, holat, v, kul: kulish > 0 && holat !== 'uxla', x, y: d.top + 3 - kotarilish, kursor })

    // Pufakcha tanasi ustida, lekin ekrandan chiqmaydi.
    const w = pufak.offsetWidth, px = Math.max(12, Math.min(innerWidth - w - 12, x + MARKAZ - w / 2))
    pufak.style.transform = `translate(${px.toFixed(1)}px,${(d.top - 104).toFixed(1)}px) translateY(-100%)`
    pufak.style.setProperty('--dum', `${Math.max(20, Math.min(w - 20, x + MARKAZ - px)).toFixed(1)}px`)
    // Harakat kamaytirilgan bo‘lsa sekin: faqat joyi va holati yangilanib turadi.
    if (kam || oraliq) kutish = setTimeout(uygot, kam ? 250 : oraliq - 8)
    else kadr = requestAnimationFrame(yur)
  }

  tanaYasa(joy).then(async (yangi) => {
    tana = yangi
    await rangQoy()
    if (!tirik) return
    joy.hidden = false
    qoy('tinch')
    amallar.qaytaJoyla()
  }).catch((e) => console.error('chiroqdum', e))

  return {
    rangQoy: () => rangQoy(),
    toxtat() {
      tirik = false
      cancelAnimationFrame(kadr)
      clearTimeout(kutish)
      clearTimeout(gapSoati)
      uzgich.abort()
      obunalar.forEach((b) => b())
      joy.remove()
      pufak.remove()
      amallar.qaytaJoyla()
    },
  }
}
