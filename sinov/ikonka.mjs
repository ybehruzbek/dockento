import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { join, resolve } from 'node:path'
import { deflateSync } from 'node:zlib'
import { ruxsatliNusxa } from './nusxa.mjs'
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2]), t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', '--window-size=1536,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map(), xato = []
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } else if (m.method === 'Runtime.exceptionThrown') xato.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') xato.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) } })
const yubor = (method, params = {}, sessionId) => new Promise((a, b) => { kut.set(++id, [a, b]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0') })
const uxla = (ms) => new Promise((r) => setTimeout(r, ms))
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 110000)
/* Soxta saytlar: har biri o‘z ikonkasi bilan. localhost ostidagi har nom alohida sayt hisoblanadi. */
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xEDB88320 : 0) } return ~c >>> 0 }
const bolak = (t, d) => { const x = Buffer.concat([Buffer.from(t), d]), n = Buffer.alloc(4), k = Buffer.alloc(4); n.writeUInt32BE(d.length); k.writeUInt32BE(crc(x)); return Buffer.concat([n, x, k]) }
function png(o, rang) {
  const q = Buffer.alloc((o * 4 + 1) * o), b = Buffer.alloc(13); b.writeUInt32BE(o); b.writeUInt32BE(o, 4); b[8] = 8; b[9] = 6
  for (let y = 0; y < o; y++) for (let x = 0; x < o; x++) q.set(rang((x + 0.5) / o - 0.5, (y + 0.5) / o - 0.5), y * (o * 4 + 1) + 1 + x * 4)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bolak('IHDR', b), bolak('IDAT', deflateSync(q)), bolak('IEND', Buffer.alloc(0))])
}
const YOQ = [0, 0, 0, 0], halqa = (rang) => (x, y) => { const r = Math.hypot(x, y); return r < 0.46 && r > 0.24 ? rang : YOQ }
const SAYTLAR = {
  oq: png(64, halqa([255, 255, 255, 255])), kulrang: png(64, halqa([236, 236, 240, 255])), ochsariq: png(64, halqa([255, 244, 150, 255])), qora: png(64, halqa([20, 20, 24, 255])), kok: png(64, halqa([30, 100, 240, 255])),
  oqfon: png(64, (x, y) => (Math.hypot(x, y) < 0.2 ? [20, 20, 24, 255] : [255, 255, 255, 255])), mayda: png(16, halqa([230, 20, 90, 255])), oqmayda: png(16, halqa([255, 255, 255, 255])),
}
const server = createServer((q, r) => { const n = q.headers.host.split('.')[0]; if (q.url.startsWith('/i')) { r.setHeader('content-type', 'image/png'); r.end(SAYTLAR[n]) } else { r.setHeader('content-type', 'text/html'); r.end(`<link rel="icon" href="/i.png"><title>${n}</title>`) } }).listen(0, '127.0.0.1'); await new Promise((r) => server.once('listening', r))
const url = (n) => `http://${n}.localhost:${server.address().port}/`
try {
  await yubor('Extensions.loadUnpacked', { path: ruxsatliNusxa() })
  for (const n of Object.keys(SAYTLAR)) await yubor('Target.createTarget', { url: url(n) })
  await uxla(1500)
  const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' }), { sessionId: s } = await yubor('Target.attachToTarget', { targetId, flatten: true })
  for (const m of ['Page', 'Runtime', 'Log']) await yubor(m + '.enable', {}, s)
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const rasm = async (n, clip) => writeFileSync(join(papka, n + '.png'), Buffer.from((await yubor('Page.captureScreenshot', { format: 'png', clip }, s)).data, 'base64'))
  const mavzu = (value) => yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }, s)
  const teng = (nom, bor, kerak) => { const ha = JSON.stringify(bor) === JSON.stringify(kerak); L(ha ? 'OK' : 'XATO', nom, ha ? '' : `${JSON.stringify(bor)} != ${JSON.stringify(kerak)}`); if (!ha) xato.push(nom) }
  await yubor('Emulation.setDeviceMetricsOverride', { width: 1536, height: 696, deviceScaleFactor: 1.25, mobile: false }, s); await mavzu('light'); await uxla(600); await js("document.querySelector('#oyna').close()"); await uxla(300)
  const nomlar = [...Object.keys(SAYTLAR), 'yoq']
  await js(`localStorage['yv-cd']='0';localStorage['yv-guruhlar']=${JSON.stringify(JSON.stringify([{ id: 'g', nom: 'Ikonkalar', saytlar: [...nomlar.map((n) => ({ id: n, nom: n, url: url(n) })), { id: 'kok2', nom: 'kok', url: url('kok') }] }]))}`)
  await yubor('Page.reload', {}, s); await uxla(1500)
  const belgilar = await js("Object.fromEntries([...document.querySelectorAll('.ilova')].map(e=>{const i=e.querySelector('img');return [e.dataset.id,i?[i.dataset.och??'',i.hasAttribute('data-mayda'),i.naturalWidth]:'harf']}))")
  teng('ikonkalar', belgilar, { oq: ['kulrang', false, 64], kulrang: ['kulrang', false, 64], ochsariq: ['rangli', false, 64], qora: ['', false, 64], kok: ['', false, 64], oqfon: ['', false, 64], mayda: ['', true, 64], oqmayda: ['kulrang', true, 64], yoq: 'harf', kok2: ['', false, 64] })
  // Ikkinchi ochilishda keshdan: kutmasdan, bir xil ko‘rinishda
  await yubor('Page.reload', {}, s); await uxla(1500); teng('keshdan ham shunday', await js(`[[...document.querySelectorAll('.ilova img')].filter(i=>i.src.startsWith('data:')&&i.complete).length,!!JSON.parse(localStorage['yv-ikonka'])['${url('kok')}']]`), [9, true])
  teng('parda olib tashlandi', await js("!document.querySelector('#ochilish')"), true)
  const joy = await js("(()=>{const r=document.querySelector('#dock').getBoundingClientRect();return {x:r.x-10,y:r.y-10,width:r.width+20,height:r.height+20,scale:2}})()")
  const [x, y] = await js("(()=>{const r=document.querySelector('[data-id=kulrang]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); await yubor('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }, s); await uxla(600)
  await rasm('d1', joy); await mavzu('dark'); await uxla(400); await rasm('d2', joy)
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
