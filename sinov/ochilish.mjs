import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { join, resolve } from 'node:path'
import { deflateSync } from 'node:zlib'
import { ruxsatliNusxa } from './nusxa.mjs'
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2]), t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', '--window-size=1536,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map(), xato = []
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } else if (m.method === 'Page.screencastFrame') kadr(m); else if (m.method === 'Runtime.exceptionThrown') xato.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') xato.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) } })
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
// Ochilish kadrlari: har o‘zgargan kadr vaqti bilan yoziladi
const kadrlar = []
function kadr({ params: p, sessionId }) { kadrlar.push([p.metadata.timestamp * 1000, p.data]); void yubor('Page.screencastFrameAck', { sessionId: p.sessionId }, sessionId).catch(() => {}) }
try {
  await yubor('Extensions.loadUnpacked', { path: ruxsatliNusxa() })
  for (const n of Object.keys(SAYTLAR)) await yubor('Target.createTarget', { url: url(n) })
  await uxla(1500)
  const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' }), { sessionId: s } = await yubor('Target.attachToTarget', { targetId, flatten: true })
  for (const m of ['Page', 'Runtime', 'Log']) await yubor(m + '.enable', {}, s)
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const mavzu = (value) => yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }, s)
  await yubor('Emulation.setDeviceMetricsOverride', { width: 1536, height: 729, deviceScaleFactor: 1.25, mobile: false }, s); await mavzu('light'); await uxla(900); await js("document.querySelector('#oyna').close()"); await uxla(500)
  // Haqiqiy holatga o‘xshash: o‘z rasmi, shisha soat, ob-havo, xarita, kalendar, ikonkali Dock
  const manba = process.argv[3], rasmi = manba && existsSync(manba) ? `data:image/png;base64,${readFileSync(manba).toString('base64')}` : null
  const fonId = await js(`(async()=>{const {rasmQosh}=await import('./fon.js');let b;if(${JSON.stringify(rasmi)})b=await(await fetch(${JSON.stringify(rasmi)})).blob();else{const c=new OffscreenCanvas(2560,1440),g=c.getContext('2d'),q=g.createLinearGradient(0,0,2560,1440);q.addColorStop(0,'#eef4f4');q.addColorStop(.5,'#0e6f86');q.addColorStop(1,'#4c9a1f');g.fillStyle=q;g.fillRect(0,0,2560,1440);for(let i=0;i<4000;i++){g.fillStyle='hsl('+(i*37%360)+' 40% 50%/.35)';g.fillRect(i*631%2560,i*977%1440,14,14)}b=await c.convertToBlob({type:'image/png'})}return (await rasmQosh(b)).id})()`)
  const nomlar = Object.keys(SAYTLAR), joy = { nom: 'Samarqand', lat: 39.65, lon: 66.96 }
  const vidjet = (tur, olcham, chet, u, q, sozlama = {}) => ({ id: tur, tur, olcham, chet, u, q, sozlama })
  const holat = {
    'yv-guruhlar': JSON.stringify([{ id: 'g', nom: 'Xatcho‘plar', saytlar: nomlar.map((n) => ({ id: n, nom: n, url: url(n) })) }]), 'yv-fon': fonId, 'yv-mavzu': 'light', 'yv-cd': '0',
    'yv-vidjetlar': JSON.stringify([vidjet('ob-havo', 'orta', 'chap', 0, 0, { shahar: joy }), vidjet('xarita', 'orta', 'chap', 0, 2, { shahar: joy }), vidjet('kalendar', 'katta', 'ong', 0, 1)]),
    'yv-soat': await js("import('./soat-sozlama.js').then(m=>JSON.stringify(m.soatTozala({uslub:'klassik',rang:'shisha'})))"),
  }
  if (process.argv.includes('standart')) Object.assign(holat, { 'yv-fon': 'okean', 'yv-cd': '1' }) // tayyor fon va Chiroqdum bilan
  const tun = process.argv.includes('tun'); if (tun) holat['yv-mavzu'] = 'dark'
  await js(`Object.entries(${JSON.stringify(holat)}).forEach(([k,v])=>localStorage.setItem(k,v))`); await yubor('Page.reload', {}, s); for (let i = 0; i < 200 && !await js("!!document.querySelector('.xarita-karta[data-tayyor]')&&!!document.querySelector('.ob-havo-kunlar li')"); i++) await uxla(100); await uxla(800) // keshlar to‘ladi
  const manzil = await js('location.href')
  async function ochil(nom) {
    const { targetId: t } = await yubor('Target.createTarget', { url: 'about:blank' }), { sessionId: v } = await yubor('Target.attachToTarget', { targetId: t, flatten: true })
    await yubor('Page.enable', {}, v); await yubor('Runtime.enable', {}, v); await yubor('Emulation.setDeviceMetricsOverride', { width: 1536, height: 729, deviceScaleFactor: 1.25, mobile: false }, v); await yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: tun ? 'dark' : 'light' }] }, v)
    await yubor('Page.addScriptToEvaluateOnNewDocument', { source: "window.__s=[];new PerformanceObserver(l=>{for(const e of l.getEntries())for(const x of e.sources)__s.push([Math.round(e.startTime),+e.value.toFixed(4),x.node?.id||x.node?.className||x.node?.nodeName,[x.previousRect.x,x.previousRect.y,x.previousRect.width].map(Math.round).join(),[x.currentRect.x,x.currentRect.y,x.currentRect.width].map(Math.round).join()])}).observe({type:'layout-shift',buffered:true})" }, v)
    await uxla(300); kadrlar.length = 0; await yubor('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 1536, maxHeight: 729, everyNthFrame: 1 }, v)
    const t0 = Date.now(); await yubor('Page.navigate', { url: manzil }, v); await uxla(1800); await yubor('Page.stopScreencast', {}, v)
    const x = (await yubor('Runtime.evaluate', { expression: "JSON.stringify({ochildi:Math.round(performance.getEntriesByName('ochildi')[0]?.startTime??-1),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime??-1),siljish:__s})", returnByValue: true }, v)).result.value
    L(nom, x.slice(0, 60), 'kadr:', kadrlar.map(([q]) => Math.round(q - t0)).join(' ')); kadrlar.forEach(([q, d], i) => { if (i < 45) writeFileSync(join(papka, `${nom}-${String(i).padStart(2, '0')}-${Math.round(q - t0)}.jpg`), Buffer.from(d, 'base64')) })
    await yubor('Target.closeTarget', { targetId: t }); return JSON.parse(x)
  }
  const tekshir = (nom, ha, izoh) => { L(ha ? 'OK' : 'XATO', nom, izoh); if (!ha) xato.push(nom) }
  await ochil('a'); const r = []; for (const n of ['b', 'c', 'd']) r.push(await ochil(n))
  const vaqt = r.map((x) => x.ochildi).sort((a, b) => a - b)[1]
  tekshir('tez ochiladi', vaqt > 0 && vaqt < 380, `o‘rtacha ${vaqt} ms`)
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
