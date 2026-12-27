// Sayt ikonkasi: Chrome’dagi saqlangan belgisi, u bo‘lmasa nomining bosh harfi. Dock va pochta vidjeti uchun umumiy.
import { saytNomi } from './saytlar.js'
import { kengaytma, yarat } from './umumiy.js'

export function saytBelgisi(url, nom = saytNomi(url)) {
  const harf = () => yarat('b', {}, [...nom][0].toUpperCase())
  if (!kengaytma) return harf()
  const m = new URL(kengaytma.runtime.getURL('/_favicon/'))
  m.searchParams.set('pageUrl', url)
  m.searchParams.set('size', '64')
  const img = yarat('img', { src: m.href, alt: '', draggable: 'false' })
  // Hali kirilmagan saytda Chrome bir xil kulrang globus beradi: o‘rniga nomining bosh harfi.
  globusmi(m).then((ha) => { if (ha) img.replaceWith(harf()) })
  return img
}

const rasmMatni = async (m) => { const r = await fetch(m); return new Uint8Array(await r.arrayBuffer()).join() }
let globus = null
async function globusmi(m) {
  try {
    const yoq = new URL(m)
    yoq.searchParams.set('pageUrl', 'https://yoq.invalid/')
    return (await rasmMatni(m)) === (await (globus ??= rasmMatni(yoq)))
  } catch { return false }
}
