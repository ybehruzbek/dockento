// Prujinali harakat (Apple’ning “damping ratio” va “response” o‘lchovlarida). Vaqti emas, tabiati beriladi:
// sonish 1 — tebranmasdan to‘xtaydi, 1 dan kichik — ozgina oshib qaytadi; javob — necha soniyada yetib borishi.

/** Prujinaning bitta qadami; [holat, tezlik] qaytaradi. Uzilib, yangi maqsad berilsa tezlik saqlanadi. */
export function qadam(x, v, maqsad, dt, { sonish = 1, javob = 0.35 } = {}) {
  const w = (2 * Math.PI) / javob
  // Kadr uzilib qolsa ham portlab ketmasin: mayda bo‘laklarga bo‘linadi.
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n
  for (let i = 0; i < n; i++) {
    v += (w * w * (maqsad - x) - 2 * sonish * w * v) * h
    x += v * h
  }
  return [x, v]
}

/** Prujinani CSS linear() egri chizig‘iga aylantiradi: WAAPI uni kompozitorda, asosiy oqimsiz o‘ynatadi. */
export function egri(tur) {
  const nuqta = [0]
  let x = 0, v = 0, t = 0
  do {
    ;[x, v] = qadam(x, v, 1, 1 / 60, tur)
    t += 1 / 60
    nuqta.push(x)
  } while (t < 2 && (Math.abs(1 - x) > 0.002 || Math.abs(v) > 0.02))
  nuqta[nuqta.length - 1] = 1
  return { duration: Math.round(t * 1000), easing: `linear(${nuqta.map((n) => +n.toFixed(4)).join(',')})` }
}

export const SILLIQ = egri({ sonish: 1, javob: 0.38 })
export const JONLI = egri({ sonish: 0.78, javob: 0.4 })

export const harakatsiz = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tartib o‘zgarganda har element eski joyidan yangisiga siljib boradi (FLIP). Yarmida uzilsa, turgan joyidan davom etadi. */
export function siljit(elementlar, ozgartir, tur = SILLIQ) {
  const eski = new Map(elementlar().map((e) => [e, e.getBoundingClientRect()]))
  ozgartir()
  if (harakatsiz()) return
  const hozir = elementlar()
  for (const e of hozir) for (const a of e.getAnimations()) if (a.id === 'siljish') a.cancel()
  const yangi = hozir.map((e) => [e, e.getBoundingClientRect()])
  for (const [e, y] of yangi) {
    const o = eski.get(e)
    if (!o) {
      e.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { ...JONLI, id: 'siljish' })
      continue
    }
    const dx = o.x - y.x, dy = o.y - y.y, s = e.hasAttribute('data-chozilsin') && y.width ? o.width / y.width : 1
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(s - 1) < 0.002) continue
    e.animate([{ transform: `translate(${dx}px,${dy}px) scaleX(${s})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { ...tur, id: 'siljish' })
  }
}
