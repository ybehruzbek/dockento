// Zaxira fayli: DOM’siz, Node testida ham ishlaydi. Ob-havo keshi va yordamchi yozuvlar kirmaydi.
import { CHIROQLAR, KOZLAR, TANALAR } from './chiroqdum/ranglar.js'
import { yaroqliVidjetlar } from './joylash.js'
import { yaroqli } from './saytlar.js'
import { soatTozala } from './soat-sozlama.js'
import { CHEGARA } from './sozlama.js'
import { hisoblarTozala } from './vidjetlar/pochta-manba.js'

const TANLOV = {
  'yv-fon': ['shafaq', 'okean', 'qum'], 'yv-mavzu': ['auto', 'light', 'dark'], 'yv-katta-soat': ['0', '1'],
  'yv-til': ['uz', 'en'], 'yv-birlik': ['c', 'f'],
  'yv-format': ['h24', 'h12'], 'yv-hafta': ['du', 'ya'], 'yv-rejim': ['toliq', 'sokin'], 'yv-menyu': ['sof', 'shisha', 'lift'],
  'yv-dock': ['kichik', 'orta', 'katta'], 'yv-dock-kattalash': ['0', '1'], 'yv-dock-nomlar': ['0', '1'], 'yv-cd-sayr': ['0', '1'],
  'yv-galereya': ['tokcha', 'sahna', 'devor', 'yon'], 'yv-belgi': ['sof', 'shisha', 'lift'], 'yv-fon-loyqa': ['yoq', 'yengil', 'kuchli'], 'yv-fon-parda': ['yoq', 'yengil', 'kuchli'],
  ...Object.fromEntries(CHEGARA.map((x) => [`yv-dock-${x.kalit}`, Object.keys(x.v)])),
  'yv-numbo': ['0', '1'], 'yv-numbo-koz': Object.keys(KOZLAR),
  'yv-cd': ['0', '1'], 'yv-cd-tana': Object.keys(TANALAR), 'yv-cd-chiroq': Object.keys(CHIROQLAR),
}

/** @param {(kalit: string) => string | null} ol */
export function zaxiraYasa(ol, sana) {
  const malumot = Object.fromEntries(['yv-guruhlar', 'yv-vidjetlar', 'yv-soat', 'yv-pochta', ...Object.keys(TANLOV)].map((k) => [k, ol(k)]).filter(([, q]) => q !== null))
  return JSON.stringify({ dastur: 'dockento', versiya: 1, sana: sana.toISOString(), malumot }, null, 2)
}

/**
 * Fayl matni → tozalangan yozuvlar va soni; Dockento zaxirasi bo‘lmasa null. Fayl begona bo‘lishi mumkin: faqat tanish kalitlar
 * va tekshirilgan qiymatlar o‘tadi (javascript: manzillar ham shu yerda tushib qoladi).
 */
export function zaxiraOqi(matn, turlar) {
  try {
    const x = JSON.parse(matn)
    const m = x?.dastur === 'dockento' ? x.malumot : x // eski nusxada yozuvlar o‘ramsiz turadi
    const guruhlar = yaroqli(JSON.parse(m['yv-guruhlar']))
    if (!guruhlar) return null
    /** @type {Record<string, string>} */
    const yozuvlar = { 'yv-guruhlar': JSON.stringify(guruhlar) }
    if (typeof m['yv-vidjetlar'] === 'string') {
      const v = yaroqliVidjetlar(JSON.parse(m['yv-vidjetlar']), turlar)
      if (v) yozuvlar['yv-vidjetlar'] = JSON.stringify(v)
    }
    if (typeof m['yv-soat'] === 'string') yozuvlar['yv-soat'] = JSON.stringify(soatTozala(JSON.parse(m['yv-soat'])))
    if (typeof m['yv-pochta'] === 'string') yozuvlar['yv-pochta'] = JSON.stringify(hisoblarTozala(JSON.parse(m['yv-pochta'])))
    for (const [k, mumkin] of Object.entries(TANLOV)) if (mumkin.includes(m[k])) yozuvlar[k] = m[k]
    return { yozuvlar, guruhSoni: guruhlar.length, saytSoni: guruhlar.reduce((n, g) => n + g.saytlar.length, 0) }
  } catch {
    return null
  }
}
