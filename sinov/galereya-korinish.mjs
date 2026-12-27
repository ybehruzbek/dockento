import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2]), t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', '--window-size=1536,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map(), xato = []
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } else if (m.method === 'Runtime.exceptionThrown') xato.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') xato.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) } })
const yubor = (method, params = {}, sessionId) => new Promise((a, b) => { kut.set(++id, [a, b]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0') })
const uxla = (ms) => new Promise((r) => setTimeout(r, ms))
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 55000)
try {
  L('id', (await yubor('Extensions.loadUnpacked', { path: resolve(import.meta.dirname, '..') })).id)
  const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' })
  const { sessionId: s } = await yubor('Target.attachToTarget', { targetId, flatten: true })
  for (const m of ['Page', 'Runtime', 'Log', 'Performance']) await yubor(m + '.enable', {}, s)
  const olcham = (width, height, deviceScaleFactor = 1.25) => yubor('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }, s)
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const rasm = async (n) => writeFileSync(join(papka, n + '.png'), Buffer.from((await yubor('Page.captureScreenshot', { format: 'png' }, s)).data, 'base64'))
  const mavzu = (value) => yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }, s)
  const teng = (nom, bor, kerak) => { const ha = JSON.stringify(bor) === JSON.stringify(kerak); L(ha ? 'OK' : 'XATO', nom, ha ? '' : `${JSON.stringify(bor)} != ${JSON.stringify(kerak)}`); if (!ha) xato.push(nom) }
  const sichq = (type, [x, y], button = 'none', buttons = 0, clickCount = 0) => yubor('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount }, s)
  const orta = async (sel) => js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)throw new Error('yo‘q: '+${JSON.stringify(sel)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
  const ustiga = async (sel) => { await sichq('mouseMoved', await orta(sel)); await uxla(60) }
  const bos = async (sel, n = 1) => { const p = typeof sel === 'string' ? await orta(sel) : sel; await sichq('mouseMoved', p); for (let i = 1; i <= n; i++) { await sichq('mousePressed', p, 'left', 1, i); await sichq('mouseReleased', p, 'left', 0, i) } await uxla(260) }
  const ong = async (sel) => { const p = typeof sel === 'string' ? await orta(sel) : sel; await sichq('mouseMoved', p); await sichq('mousePressed', p, 'right', 2, 1); await sichq('mouseReleased', p, 'right', 0, 1); await uxla(460) }
  const tugma = async (key, code, windowsVirtualKeyCode, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await yubor('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode, modifiers }, s); await uxla(160) }
  const esc = () => tugma('Escape', 'Escape', 27), orqaga = () => tugma('z', 'KeyZ', 90, 2)
  const saqlangan = () => js("JSON.parse(localStorage['yv-vidjetlar']??'[]')"), biri = async (tur) => (await saqlangan()).find((v) => v.tur === tur)
  const amal = async (nom) => bos(await js(`(()=>{const b=[...document.querySelectorAll('.mn-amal')].find(e=>e.textContent.startsWith(${JSON.stringify(nom)}));if(!b)throw new Error('amal yo‘q: '+${JSON.stringify(nom)});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`))
  const SOAT = '[data-tur=soat]', olch = () => js(`document.querySelector('${SOAT}').dataset.olcham`), rang = () => js(`document.querySelector('${SOAT}').style.getPropertyValue('--r-tun')`)
  await olcham(1536, 696); await mavzu('dark'); await uxla(1500); await js("document.querySelector('#oyna').close()"); await uxla(400)
  // To‘rt ko‘rinishda: ochilishi, bo‘lim almashishi, sudrab qo‘yish
  const soni = () => js("document.querySelectorAll('#maydon .vidjet-qobiq').length")
  const och = () => js("document.querySelector('#maydon').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:700,clientY:60}));[...document.querySelectorAll('#menyu .mn-amal')].find(b=>b.textContent.startsWith('Vidjet qo‘shish')).click()")
  for (const u of ['tokcha', 'sahna', 'devor', 'yon']) {
    await js(`localStorage['yv-galereya']='${u}';delete localStorage['yv-vidjetlar']`); await yubor('Page.reload', {}, s); await uxla(1500)
    await och(); await uxla(900); teng(`${u}: ochildi`, await js("[document.querySelector('#galereya').open,document.querySelector('#galereya').dataset.uslub]"), [true, u]); await rasm(`${u}-1`)
    await bos('#galereya [data-b=soat]'); await uxla(900); await rasm(`${u}-2`)
    teng(`${u}: chetga chiqmagan`, await js("[...document.querySelectorAll('.gl-qosh,#galereya .sz-yop,.gl-turlar')].every(e=>{const r=e.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight})"), true)
    const n = await soni(), p = await orta('.namuna[aria-checked=true]'); await sichq('mouseMoved', p); await sichq('mousePressed', p, 'left', 1, 1)
    for (const k of [0.3, 0.6, 1]) { await sichq('mouseMoved', [p[0] + (260 - p[0]) * k, p[1] + (560 - p[1]) * k], 'left', 1); await uxla(40) }
    await uxla(350); teng(`${u}: soya`, await js("document.querySelector('.joy-soyasi').hidden"), false); if (u === 'tokcha') await rasm('sudrash'); await sichq('mouseReleased', [260, 560], 'left', 0, 1); await uxla(700)
    teng(`${u}: sudrab qo‘yildi, oyna ochiq`, [await soni(), await js("document.querySelector('#galereya').open"), await js("!!document.querySelector('.gl-arvoh')")], [n + 1, true, false])
    await esc(); await uxla(300); teng(`${u}: Esc yopdi`, await js("document.querySelector('#galereya').open"), false)
  }
  // Tanlov Sozlamalarda; yangi varaqda ham saqlanadi
  await bos('#sozla'); await bos('#tez > p button'); await bos('[data-b=vidjetlar]'); await bos('#oyna-katta [data-q=sahna]'); await uxla(200); await rasm('sozlama'); await bos('.kt-sarlavha .kt-tugma'); await uxla(600); teng('sozlamadan', await js("[document.querySelector('#galereya').dataset.uslub,localStorage['yv-galereya']]"), ['sahna', 'sahna']); await rasm('sahna-3'); await esc()
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
