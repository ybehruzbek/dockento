// Chiroqdumning tanasi: qismlarini bo‘g‘inlarga yig‘adi va har kadrda holatiga qarab qo‘yadi. Nima qilishni chiroqdum.js hal qiladi.
import { harakatsiz } from '../harakat.js'

const P = 'sirli-tana-'
export const ENI = 128 // sahifadagi eni, px
const OLCHOV = ENI / 1024
/** Tanasining o‘rtasi (dumi hisobga olinmaydi). */
export const MARKAZ = 390 * OLCHOV

const chekla = (x, a, b) => Math.max(a, Math.min(b, x))

// ql, qr — quloqlar; oy — chiroq yonganmi; yassi — yotganda pasayishi; l — qo‘l silkitish; koz — ochiq, kul yoki uyqu.
export const HOLATLAR = {
  tinch: { ql: 0, qr: 0, dum: 0, nur: 1, oy: 1, koz: 'ochiq', yassi: 0, og: 0, l: 0 },
  tingla: { ql: 5, qr: -5, dum: -5, nur: 1.15, oy: 1, koz: 'ochiq', yassi: -0.035, og: -5, l: 0, chiroq: ['#2FC9E6', '#CFFAFF'] },
  musiqa: { ql: 0, qr: 0, dum: 0, nur: 1.1, oy: 1, koz: 'kul', yassi: 0, og: 0, l: 0 },
  uxla: { ql: -12, qr: 12, dum: 16, nur: 0.22, oy: 0, koz: 'uyqu', yassi: 0.24, og: 3, l: 0 },
  salom: { ql: 4, qr: -4, dum: -3, nur: 1.1, oy: 1, koz: 'kul', yassi: -0.02, og: 3, l: 1 },
  ayt: { ql: 3, qr: -3, dum: -8, nur: 1.25, oy: 1, koz: 'ochiq', yassi: -0.02, og: -3, l: 0 },
}

/** Sozlamalar oynasi uchun qimirlamaydigan rasmi, shu ranglarda. */
export async function rasmManzili(rang) {
  const matn = await (await fetch(new URL('./tana.svg', import.meta.url))).text()
  return `data:image/svg+xml,${encodeURIComponent(ranglab(matn, rang))}`
}
const ranglab = (svg, rang) => svg.replace(/var\(--(\w+),([^)]*)\)/g, (_, n, asl) => rang[n] ?? asl)

/** Qatlam: 128 px lik shaffof rasm yoki shunday qatlamlar to‘plami. Bo‘g‘ini (x, y) chizma koordinatasida. */
function qatlam(teg, x, y) {
  const e = document.createElement(teg)
  e.style.transformOrigin = `${(x * OLCHOV).toFixed(2)}px ${(y * OLCHOV).toFixed(2)}px`
  return e
}

/**
 * Har qism (quloq, qo‘l, dum…) SVG’dan bir marta rasmga chiziladi, keyin faqat suriladi va buriladi. SVG’ning o‘zi jonlantirilsa
 * soya va nur filtrlari har kadrda qayta hisoblanib, jim turgan sahifa ham protsessorni band qilardi (2026-12-27 da o‘lchangan).
 */
export async function tanaYasa(joy) {
  const matn = await (await fetch(new URL('./tana.svg', import.meta.url))).text()
  const svg = new DOMParser().parseFromString(matn, 'image/svg+xml').documentElement
  const yoz = (e) => new XMLSerializer().serializeToString(e)
  const defs = yoz(svg.querySelector('defs')), ol = (n) => svg.querySelector(`#${P}${n}`)
  const [nurE, oyE, ...chiroqE] = ol('chiroq').children
  const sonlar = (n) => ol(n).getAttribute('d').match(/-?[\d.]+/g).map(Number)
  const pol = Math.max(...['p5', 'p6'].flatMap((n) => sonlar(n).filter((_, i) => i % 2)))
  // Tushirilgan chap qo‘l: o‘ng qo‘lning ko‘zgudagi shakli. Nuqtalari ag‘dariladi, chunki transform yorug‘lik tomonini ham ag‘darardi.
  let i = 0
  const tushganYoli = ol('p8').getAttribute('d').replace(/-?[\d.]+/g, (n) => (i++ % 2 ? +n + 12 : (808 - n).toFixed(1)))
  const yoy = (d) => `<path d="${d}" fill="none" stroke="#0D1640" stroke-width="15" stroke-linecap="round"/>`

  const rasmlar = [] // [canvas, SVG matni]
  const rasm = (ichi, x = 512, y = 512) => {
    const e = qatlam('canvas', x, y)
    e.width = e.height = Math.round(ENI * Math.max(2, devicePixelRatio))
    rasmlar.push([e, ichi])
    return e
  }
  const toplam = (x, y, ...ichi) => { const e = qatlam('div', x, y); e.append(...ichi); return e }

  const nur = rasm(yoz(nurE)), oy = rasm(yoz(oyE))
  const halqa = () => { const e = document.createElement('i'); e.className = 'cd-halqa'; return e }
  const dum = toplam(530, 770, nur, oy, rasm(chiroqE.map(yoz).join('')), rasm(yoz(ol('dum'))), halqa(), halqa())
  const oyoqChap = rasm(yoz(ol('oyoq-chap')), 312, 782), oyoqOng = rasm(yoz(ol('oyoq-ong')))
  const quloqChap = rasm(yoz(ol('quloq-chap')), 289, 394), quloqOng = rasm(yoz(ol('quloq-ong')))
  const qolChap = rasm(yoz(ol('qol-chap')), 215, 627), qolOng = rasm(yoz(ol('qol-ong')), 596, 640), tushgan = rasm(`<path d="${tushganYoli}" fill="url(#${P}g)"/>`)
  const kozlar = [['koz-chap', 334, 542], ['koz-ong', 522, 555]].map(([n, x, y]) => {
    const ochiq = rasm(yoz(ol(n)), x, y), kul = rasm(yoy(`M${x - 36} ${y + 14}Q${x} ${y - 30} ${x + 36} ${y + 14}`)), uyqu = rasm(yoy(`M${x - 36} ${y}Q${x} ${y + 32} ${x + 36} ${y}`))
    return { e: toplam(x, y, ochiq, kul, uyqu), ochiq, kul, uyqu }
  })
  const boshi = toplam(390, pol - 70, quloqChap, quloqOng, tushgan, qolChap, qolOng, rasm(yoz(ol('tana'))), ...kozlar.map((k) => k.e))

  /* ---------- Ranglar ---------- */
  const tayyor = new Map() // rang kaliti → har qatlamning rasmi
  let navbat = 0, hozirgi = null
  async function chizRang(rang) {
    const kalit = JSON.stringify(rang)
    if (!tayyor.has(kalit)) tayyor.set(kalit, Promise.all(rasmlar.map(async ([c, ichi]) => {
      const r = new Image()
      const toliq = ranglab(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="0 0 1024 1024">${defs}${ichi}</svg>`, rang)
      r.src = `data:image/svg+xml,${encodeURIComponent(toliq)}`
      await r.decode()
      return createImageBitmap(r)
    })))
    return tayyor.get(kalit)
  }
  /** Ranglarni almashtiradi: { n1, n2, n3, ch, ch2 }. Birinchisidan keyin eskisi yangisiga erib o‘tadi. */
  async function rangQoy(rang) {
    const n = ++navbat, yangi = await chizRang(rang)
    if (n !== navbat || yangi === hozirgi) return
    const eski = hozirgi, boshi = performance.now(), muddat = eski && !harakatsiz() ? 320 : 0
    hozirgi = yangi
    const qadam = (t) => {
      if (n !== navbat && hozirgi !== yangi) return
      const u = muddat ? chekla((t - boshi) / muddat, 0, 1) : 1
      rasmlar.forEach(([c], j) => {
        const x = c.getContext('2d')
        x.globalAlpha = 1
        x.clearRect(0, 0, c.width, c.height)
        if (u < 1) x.drawImage(eski[j], 0, 0)
        x.globalAlpha = u
        x.drawImage(yangi[j], 0, 0)
      })
      if (u < 1) requestAnimationFrame(qadam)
    }
    qadam(boshi)
  }

  const s = { ql: 0, qr: 0, dum: 0, nur: 1, oy: 1, yassi: 0, og: 0, l: 0, ex: 0, ey: 0 }
  let yurish = 0, pir = 2
  const bur = (e, a) => { e.style.transform = `rotate(${a.toFixed(2)}deg)` }

  /**
   * Bitta kadr. t — soniya, dt — oldingi kadrdan beri, v — yurish tezligi (px/s), kursor — oynadagi nuqta yoki null.
   * Harakat kamaytirilgan bo‘lsa tebranish yo‘q va qiymatlar birdan o‘rnashadi.
   */
  function chiz({ t, dt, holat, v, kul, x, y, kursor }) {
    const h = HOLATLAR[holat], kam = harakatsiz(), k = kam ? 0 : 1
    const sil = (n, nishon, tez = 7) => { s[n] += (nishon - s[n]) * (kam ? 1 : 1 - Math.exp(-tez * dt)) }
    for (const n of ['ql', 'qr', 'dum', 'nur', 'oy', 'yassi', 'og', 'l']) sil(n, h[n])
    yurish += v * dt * 0.1
    const uyqu = holat === 'uxla', m = holat === 'musiqa' ? k : 0, to = (tez, kuch) => Math.sin(t * tez) * kuch * k
    const nafas = uyqu ? to(1.5, 0.022) : to(2.3, 0.013), zarb = Math.abs(Math.sin(t * 4.2)) * m
    joy.style.transform = `translate3d(${x.toFixed(2)}px,${(y - pol * OLCHOV - zarb * 4).toFixed(2)}px,0)`

    const boy = 1 - s.yassi + nafas - (m ? (1 - zarb) * 0.03 : 0), en = 1 + s.yassi * 0.45 - nafas * 0.6
    const egil = s.og + Math.sin(t * 4.2) * 5 * m + chekla(v * 0.05, -9, 9)
    boshi.style.transform = `rotate(${egil.toFixed(2)}deg) scale(${en.toFixed(4)},${boy.toFixed(4)})`
    bur(dum, s.dum + (uyqu ? to(0.8, 1.2) : to(1.5, 3.2)) + Math.sin(t * 4.2 - 0.6) * 4 * m - chekla(v * 0.06, -12, 12))
    // Ora-sira qulog‘ini qimirlatib qo‘yadi.
    const silkin = !uyqu && Math.sin(t * 0.9) > 0.985 ? to(40, 5) : 0
    bur(quloqChap, s.ql + silkin)
    bur(quloqOng, s.qr - Math.sin(t * 8.4) * 4 * m)
    // Ko‘tarilgan va tushgan qo‘l ikki alohida chizma: yarim yo‘lda almashadi.
    const kotarilgan = s.l > 0.3
    qolChap.style.opacity = kotarilgan ? 1 : 0
    tushgan.style.opacity = kotarilgan ? 0 : 1
    bur(qolChap, (1 - s.l) * -40 + s.l * to(11, 11))
    bur(tushgan, -to(2.3, 2) + Math.sin(t * 8.4) * 8 * m)
    bur(qolOng, to(2.3, 2) - Math.sin(t * 8.4) * 8 * m)
    const qadam = Math.min(1, Math.abs(v) / 45) * 20 * k
    bur(oyoqChap, Math.sin(yurish) * qadam)
    bur(oyoqOng, -Math.sin(yurish) * qadam)

    pir -= dt
    const yum = !kam && pir < 0.13 && pir > 0 ? Math.abs(pir - 0.065) / 0.065 : 1
    if (pir <= 0) pir = 2 + Math.random() * 3.5
    let nx = 0, ny = 0
    if (holat === 'ayt') { nx = 17; ny = -13 } // gapirayotganda chirog‘iga qaraydi
    else if (kursor) {
      const dx = kursor[0] - x - ENI * 0.42, dy = kursor[1] - (y - pol * OLCHOV) - ENI * 0.53, d = Math.hypot(dx, dy) || 1, u = Math.min(1, d / 120)
      nx = (dx / d) * 19 * u; ny = (dy / d) * 13 * u
    }
    sil('ex', nx, 9); sil('ey', ny, 9)
    const koz = kul ? 'kul' : h.koz
    for (const z of kozlar) {
      z.e.style.transform = `translate(${(s.ex * OLCHOV).toFixed(2)}px,${(s.ey * OLCHOV).toFixed(2)}px)`
      for (const n of ['ochiq', 'kul', 'uyqu']) z[n].style.opacity = koz === n ? 1 : 0
      z.ochiq.style.transform = `scale(1,${Math.max(0.08, yum).toFixed(3)})`
    }
    nur.style.opacity = (s.nur * (0.9 + to(2.1, 0.08) + zarb * 0.2)).toFixed(3)
    oy.style.opacity = s.oy.toFixed(3)
  }
  joy.prepend(dum, oyoqChap, oyoqOng, boshi)
  return { chiz, rangQoy }
}
