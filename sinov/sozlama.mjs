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
  // Vidjetni sozlash
  await bos(SOAT); teng('bir bosish ochmaydi', await js("document.querySelector('#sozlagich').hidden"), true)
  await bos(SOAT, 2); teng('ikki bosish ochadi', await js("[document.querySelector('#sozlagich').hidden,document.querySelector('#sz-sarlavha').textContent]"), [false, 'Soat']); await rasm('v1')
  await bos('.sz-materiallar [data-q=rangli]'); await bos('.sz-ranglar [data-q=binafsha]'); teng('material va rang', [(await biri('soat')).sozlama, await js(`document.querySelector('${SOAT}').dataset.material`)], [{ material: 'rangli', rang: 'binafsha' }, 'rangli'])
  await bos('.sz-bolim [data-q=mazmun]'); await bos('.sz-shahar input'); await yubor('Input.insertText', { text: 'tok' }, s); await uxla(200); await rasm('v2'); await tugma('Enter', 'Enter', 13)
  teng('shahar', (await biri('soat')).sozlama.shahar, { nom: 'Tokio', zona: 'Asia/Tokyo' }); teng('Tokio vaqti', await js(`(()=>{const x=document.querySelector('${SOAT} [role=img]').ariaLabel.match(/\\d+/)[0],t=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'numeric',hourCycle:'h23'}).format(new Date());return +x===+t})()`), true)
  await bos('#sozlagich [aria-label=Turi] [data-q=raqam]'); teng('raqamli', await js(`!!document.querySelector('${SOAT} .soat-raqamli')`), true); await rasm('v3'); await esc(); teng('Esc yopdi, fokus vidjetda', await js("[document.querySelector('#sozlagich').hidden,document.activeElement.dataset.tur]"), [true, 'soat'])
  await bos('[data-tur=kalendar]', 2); await bos('.sz-bolim [data-q=mazmun]'); await bos('#sozlagich [data-q=hafta]'); teng('hafta qatori', await js("document.querySelectorAll('.kalendar-qator span').length"), 7); await esc()
  await ong('[data-tur=ob-havo]'); await amal('Shaharni almashtirish'); await yubor('Input.insertText', { text: 'London' }, s); for (let i = 0; i < 100 && !await js("!!document.querySelector('.sz-royxat b')"); i++) await uxla(100); await tugma('Enter', 'Enter', 13); teng('ob-havo shahri', (await biri('ob-havo')).sozlama.shahar?.nom, 'London'); await bos('#sozlagich [aria-label=Foni] [data-q=osmon]'); await uxla(1500); teng('ro‘yxat ochiq turganda ham ekranda', await js("(()=>{const i=document.querySelector('.sz-shahar input');i.focus();const r=document.querySelector('#sozlagich').getBoundingClientRect();i.blur();return r.bottom<=innerHeight})()"), true); teng('osmon foni', await js("!!document.querySelector('[data-s-fon=osmon] [data-osmon]')"), true); await rasm('v4'); await esc()
  if (await js("!!document.querySelector('[data-tur=tezlik]')")) { await bos('[data-tur=tezlik]', 2); await bos('.sz-bolim [data-q=mazmun]'); await bos('#sozlagich [data-q=bit]'); await uxla(1300); teng('Mbit', await js("/bit\\/s/.test(document.querySelector('[data-tur=tezlik]').textContent)||document.querySelector('.tezlik-karta').dataset.holat!=='bor'"), true); await esc() }
  // Kichik oynacha
  await bos('#sozla'); teng('kichik', await js("document.querySelector('#tez').matches(':popover-open')"), true); await rasm('t1')
  await bos('#tez [data-q=light]'); await uxla(700); teng('yorug‘', await js("[document.documentElement.dataset.theme,document.documentElement.dataset.kt,localStorage['yv-mavzu']]"), ['light', 'light', 'light']); await rasm('t2')
  await bos('#tez [data-q=okean]'); await uxla(1100); teng('fon', await js("[document.documentElement.dataset.fon,localStorage['yv-fon']]"), ['okean', 'okean'])
  await bos('#tez [data-q=sokin]'); teng('sokin', await js("getComputedStyle(document.querySelector('.vidjet-qobiq')).display"), 'none'); await bos('#tez [data-q=toliq]'); await bos('#tez .tz-mavzu [data-q=dark]'); await uxla(700)
  // Batafsil oyna
  await bos('#tez > p button'); teng('batafsil', await js("[document.querySelector('#oyna-katta').open,document.activeElement.dataset.b]"), [true, 'korinish'])
  for (const [n, b] of ['korinish', 'vidjetlar', 'dock', 'chiroqdum', 'mintaqa', 'malumot', 'klaviatura', 'haqida'].entries()) { if (n) await tugma('ArrowDown', 'ArrowDown', 40); await uxla(160); teng(b, await js("[document.activeElement.dataset.b,(e=>e.scrollWidth<=e.clientWidth)(document.querySelector('.kt-ichi'))]"), [b, true]); await rasm(`k${n}`) }
  await bos('[data-b=dock]'); const eni = () => js("document.querySelector('.ilova').offsetWidth"); await bos('#oyna-katta [data-q=katta]'); teng('Dock katta', await eni(), 64); await bos('#oyna-katta [data-q=orta]'); teng('Dock o‘rta', await eni(), 54)
  await bos('[data-b=mintaqa]'); await bos('#oyna-katta [data-q=h12]'); teng('12 soat', await js("localStorage['yv-format']"), 'h12'); await uxla(1100); teng('AM/PM', await js("/[AP]M$/.test(document.querySelector('#vaqt').textContent)"), true)
  await bos('[data-b=vidjetlar]'); const n = (await saqlangan()).length; teng('ro‘yxat', await js("document.querySelectorAll('.kt-royxat li').length"), n); await bos('#oyna-katta .sz-materiallar [data-q=oq]'); await js("[...document.querySelectorAll('.kt-tugma')].find((b) => b.textContent === 'Hammasiga qo‘llash').click()"); await uxla(200); teng('hammasiga', (await saqlangan()).every((v) => v.sozlama.material === 'oq'), true)
  await bos('.kt-royxat li:last-child .kt-ochir'); teng('ro‘yxatdan o‘chirish', [(await saqlangan()).length, await js("document.querySelectorAll('.kt-royxat li').length")], [n - 1, n - 1]); await esc()
  await yubor('Page.reload', {}, s); await uxla(1500); teng('qayta ochilganda saqlangan', [(await saqlangan()).length, await js("document.querySelector('[data-tur=soat]').dataset.material")], [n - 1, 'oq']); await rasm('s-oxiri')
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
