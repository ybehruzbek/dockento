// Do‘kon versiyasi: node dokon.mjs → dokon/ papkasi. Farqi: ID kaliti va Windows yordamchisi ruxsati yo‘q,
// shu sababli musiqa va tezlik vidjetlari ham ko‘rinmaydi (vidjetlar/royxat.js).
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const bu = import.meta.dirname, chiqish = join(bu, 'dokon')
rmSync(chiqish, { recursive: true, force: true })
mkdirSync(chiqish)
const fayllar = readdirSync(bu).filter((n) => /\.(js|css|html)$/.test(n))
for (const n of [...fayllar, '_locales', 'belgilar', 'chiroqdum', 'fon', 'ikonka', 'shrift', 'vidjetlar']) cpSync(join(bu, n), join(chiqish, n), { recursive: true, filter: (y) => !y.endsWith('.md') })
const m = JSON.parse(readFileSync(join(bu, 'manifest.json'), 'utf8'))
delete m.key
m.permissions = m.permissions.filter((r) => r !== 'nativeMessaging')
writeFileSync(join(chiqish, 'manifest.json'), JSON.stringify(m, null, 2) + '\n')
console.log(`dokon/ tayyor: ${m.name} ${m.version}, ruxsatlar: ${m.permissions.join(', ')}`)
