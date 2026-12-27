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
  // Ikonka to‘plami
  const ich = (sel) => js(`document.querySelector(${JSON.stringify(sel)}).innerHTML`), chiziqli = await ich('#sozla')
  await bos('#sozla'); await bos('#tez > p button'); await rasm('i-sof'); await bos('#oyna-katta [aria-label=Ikonkalar] [data-q=lift]'); await rasm('i-lift'); teng('rangli nishon', await js("document.querySelectorAll('.kt-yon .mn-nishon').length"), 8)
  await bos('#oyna-katta [aria-label=Ikonkalar] [data-q=shisha]'); teng('tugma ikonkasi almashdi', await ich('#sozla') !== chiziqli, true); await rasm('i-shisha'); await bos('#oyna-katta [aria-label=Ikonkalar] [data-q=sof]'); teng('chiziqliga qaytdi', await ich('#sozla') === chiziqli, true)
  // O‘z rasmi
  const rasmBer = (nom, matn) => js(`(async()=>{const c=new OffscreenCanvas(3000,1500),g=c.getContext('2d'),x=g.createLinearGradient(0,0,3000,1500);x.addColorStop(0,'#0b7a4b');x.addColorStop(1,'#f3d36b');g.fillStyle=x;g.fillRect(0,0,3000,1500);for(let i=0;i<60;i++){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(i*50,700,20,120)}const b=${matn ? `new Blob(['x'])` : "await c.convertToBlob({type:'image/png'})"},d=new DataTransfer();d.items.add(new File([b],'${nom}',{type:'image/png'}));const f=document.querySelector('#fon-fayl');f.files=d.files;f.dispatchEvent(new Event('change'))})()`)
  const fon = () => js("[document.documentElement.dataset.fon,localStorage['yv-fon']===document.documentElement.dataset.rasm,JSON.parse(localStorage['yv-fonlar']??'[]').length,getComputedStyle(document.body).backgroundImage.slice(0,10)]")
  await rasmBer('a.png'); await uxla(2500); teng('rasm fon bo‘ldi', await fon(), ['rasm', true, 1, 'url("blob:']); await rasm('f1')
  await rasmBer('b.png', true); await uxla(500); teng('buzuq fayl', await js("[!!document.querySelector('.kt-xato')?.textContent,JSON.parse(localStorage['yv-fonlar']).length]"), [true, 1])
  await bos('#oyna-katta [aria-label="Fonni loyqalash"] [data-q=kuchli]'); await bos('#oyna-katta [aria-label="Fonni xiralashtirish"] [data-q=yengil]'); await esc(); await uxla(300); await rasm('f2')
  await yubor('Page.reload', {}, s); await uxla(1800); teng('qayta ochilganda', [...await fon(), await js('document.documentElement.dataset.loyqa')], ['rasm', true, 1, 'url("blob:', 'kuchli'])
  await ong([770, 60]); await rasm('f3'); await ustiga('.mn-fon [data-k=qum]'); await uxla(300); teng('oldindan', await js('document.documentElement.dataset.fon'), 'qum'); await esc(); teng('rasm qaytdi', (await fon())[0], 'rasm')
  await bos('#sozla'); await rasm('f4'); await bos('#tez > p button'); await bos('#oyna-katta .kt-fon .xavfli'); await uxla(400); teng('rasm o‘chdi', [await js('document.documentElement.dataset.fon'), await js("localStorage['yv-fonlar']"), await js("getComputedStyle(document.body).backgroundImage.includes('shafaq')")], ['shafaq', '[]', true])
  await bos('#oyna-katta [aria-label="Fonni loyqalash"] [data-q=yoq]'); await bos('#oyna-katta [aria-label="Fonni xiralashtirish"] [data-q=yoq]')
  // Dock chegarasi
  await bos('[data-b=dock]'); await bos('#oyna-katta [aria-label=Qobiq] [data-q=yoq]'); await bos('#oyna-katta [aria-label=Burchaklar] [data-q=otkir]'); await rasm('d1'); await esc(); await uxla(300)
  // Vidjet chegarasi: ichidagi yozuv joyidan qimirlamaydi
  const joy = () => js("['.soat-lupa','.kalendar-bugungi strong','.tezlik-halqa','.musiqa-nom'].map(q=>document.querySelector(q)).filter(Boolean).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y)]}).flat()")
  const asl = await joy(); await bos('[data-tur=kalendar]', 2); await bos('.sz-bolim [data-q=chegara]'); await rasm('c0')
  await bos('#sozlagich [data-q=ingichka]'); await bos('#sozlagich [data-q=rangli]'); teng('saqlandi', (await biri('kalendar')).sozlama, { qobiq: 'ingichka', hoshiya: 'rangli' })
  await js("[...document.querySelectorAll('#sozlagich footer button')].at(-1).click()"); await uxla(500); teng('hammasiga', (await saqlangan()).every((v) => v.sozlama.qobiq === 'ingichka' && v.sozlama.hoshiya === 'rangli'), true); await esc(); await uxla(300); await rasm('c1')
  teng('yozuvlar joyida', (await joy()).slice(0, 6), asl.slice(0, 6))
  await bos('[data-tur=soat]', 2); for (const q of ['yoq', 'otkir', 'aniq']) await bos(`#sozlagich [data-q=${q}]`); await js("[...document.querySelectorAll('#sozlagich footer button')].at(-1).click()"); await uxla(400); await esc(); await rasm('c2')
  await js("localStorage['yv-vidjetlar']=JSON.stringify(['soat','kalendar','ob-havo','musiqa'].map((tur,i)=>({id:'k'+i,tur,olcham:'katta',chet:i%2?'ong':'chap',u:i>1?4:0,q:0,sozlama:{qobiq:'yoq',burchak:'orta'}})));localStorage['yv-katta-soat']='0'"); await yubor('Page.reload', {}, s); await olcham(1700, 696); await uxla(2500); await rasm('c3'); await mavzu('light'); await uxla(500); await rasm('c4')
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
