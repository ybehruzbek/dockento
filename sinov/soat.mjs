import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2])
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map()
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } } })
const yubor = (method, params = {}, sessionId) => new Promise((a, b) => { kut.set(++id, [a, b]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0') })
const uxla = (ms) => new Promise((r) => setTimeout(r, ms))
setTimeout(() => { console.log('VAQT TUGADI'); c.kill(); process.exit(1) }, 30000)
await yubor('Extensions.loadUnpacked', { path: resolve(import.meta.dirname, '..') })
const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' })
const { sessionId: s } = await yubor('Target.attachToTarget', { targetId, flatten: true })
await yubor('Emulation.setDeviceMetricsOverride', { width: 1536, height: 696, deviceScaleFactor: 1.25, mobile: false }, s)
await yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] }, s)
await uxla(900)
const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
console.log('raqam eni (em):', await js("(()=>{const c=document.createElement('canvas').getContext('2d');return [600,500].map(w=>{c.font=w+' 200px \"DM Sans\"';return [...'0123456789'].map(d=>(c.measureText(d).width/200).toFixed(3)).join(' ')})})()"))
// Har kadrda hamma joyning o‘rnini 6 soniya kuzatadi: bitta ham o‘zgarmasligi kerak.
console.log('6 soniyada turli holatlar:', await js("new Promise(r=>{const t=new Set(),v=new Set(),b=performance.now();const f=()=>{const q=[...document.querySelectorAll('#soat .r,#soat i,#sana')];t.add(q.map(e=>e.getBoundingClientRect().x.toFixed(2)).join());v.add(q.map(e=>e.textContent).join(''));performance.now()-b<6000?requestAnimationFrame(f):r('joylashuv '+t.size+' ta, vaqt matni '+v.size+' ta')};f()})"))
console.log('har qanday raqamda:', await js("(()=>{const t=new Set(),j=[...document.querySelectorAll('#soat .r')];for(let d=0;d<10;d++){j.forEach(e=>{e.replaceChildren(Object.assign(document.createElement('b'),{textContent:d}))});t.add(j.map(e=>e.getBoundingClientRect().x.toFixed(2)).join())}return t.size})()"))
await uxla(1100)
writeFileSync(join(papka, 'soat.png'), Buffer.from((await yubor('Page.captureScreenshot', { format: 'png', clip: { x: 400, y: 120, width: 736, height: 300, scale: 1 } }, s)).data, 'base64'))
await yubor('Browser.close').catch(() => {}); process.exit(0)
