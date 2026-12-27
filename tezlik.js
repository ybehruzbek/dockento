import { til } from './til.js'

/** Bayt/s → [son, birlik]. Kichik oqim KB’da: “0,0 MB/s” hech narsa demaydi. */
export function tezlikMatni(b, bit = false) {
  const vergul = (n) => n.toFixed(n < 100 ? 1 : 0).replace('.', til === 'en' ? '.' : ',')
  // Provayderlar o‘nlik megabitda sotadi, fayllar esa ikkilik megabaytda o‘lchanadi.
  if (bit) { const k = (b * 8) / 1000; return k < 1000 ? [String(Math.round(k)), 'Kbit/s'] : [vergul(k / 1000), 'Mbit/s'] }
  const kb = b / 1024
  if (kb < 1000) return [String(Math.round(kb)), 'KB/s']
  return [vergul(kb / 1024), 'MB/s']
}

/** Nuqtalardan silliq chiziq (qo‘shni nuqtalar o‘rtasidan o‘tadi, shuning uchun oshib ketmaydi). */
export function silliqYol(q, eni, boyi, choqqi) {
  const p = q.map((v, i) => [(i / (q.length - 1)) * eni, boyi - 2 - (v / choqqi) * (boyi - 6)])
  let d = `M${p[0].map((n) => n.toFixed(1)).join(' ')}`
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]], m = (a[0] + b[0]) / 2
    d += `C${m.toFixed(1)} ${a[1].toFixed(1)} ${m.toFixed(1)} ${b[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`
  }
  return d
}

