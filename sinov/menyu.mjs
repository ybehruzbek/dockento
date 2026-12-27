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
  for (const uslub of ['sof', 'shisha', 'lift']) {
    await js(`localStorage['yv-menyu']='${uslub}'`); await yubor('Page.reload', {}, s); await uxla(1500)
    await ong(SOAT); teng(`${uslub}: menyu`, await js("[document.querySelector('#menyu').hidden,document.querySelector('#menyu').dataset.uslub,document.querySelectorAll('#menyu .mn-amal svg').length]"), [false, uslub, 4]); await rasm(`m-${uslub}`)
    await ustiga('.mn-olcham [data-k=katta]'); await uxla(600); teng('o‘lcham oldindan', await olch(), 'katta')
    await ustiga('.mn-rang [data-k=pushti]'); await uxla(500); teng('o‘lcham qaytdi, rang oldindan', [await olch(), await rang()], ['kichik', '#FF6FA8'])
    await esc(); teng('Esc: saqlanmadi', [await js("document.querySelector('#menyu').hidden"), await rang(), (await biri('soat'))?.sozlama ?? {}], [true, '#FF8A1E', {}])
    await ong(SOAT); await bos('.mn-rang [data-k=pushti]'); teng('rang saqlandi', (await biri('soat')).sozlama, { rang: 'pushti' })
    await orqaga(); teng('Ctrl+Z', (await biri('soat')).sozlama, {})
    const n = (await saqlangan()).length
    await ong(SOAT); await amal('Nusxalash'); teng('nusxa', (await saqlangan()).length, n + 1); await tugma('Delete', 'Delete', 46); teng('o‘chdi', (await saqlangan()).length, n); await bos('#xabar button'); teng('qaytdi', (await saqlangan()).length, n + 1); await orqaga(); await orqaga(); await orqaga(); teng('hammasi bekor', (await saqlangan()).length, n)
    await ong([770, 60]); await ustiga('.mn-fon [data-k=okean]'); await uxla(300); teng('fon oldindan', await js('document.documentElement.dataset.fon'), 'okean'); await rasm(`b-${uslub}`); await esc(); teng('fon qaytdi', await js('document.documentElement.dataset.fon'), 'shafaq')
    await ong('.ilova'); teng('Dock menyusi', await js("document.querySelectorAll('.mn-amal').length>=5"), true); await rasm(`d-${uslub}`); await esc()
  }
  await ong(SOAT); await tugma('ArrowDown', 'ArrowDown', 40); await tugma('ArrowDown', 'ArrowDown', 40); await tugma('ArrowRight', 'ArrowRight', 39); teng('klaviatura', await js('document.activeElement.dataset.k'), 'qizil'); await esc()
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
