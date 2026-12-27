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
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 110000)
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
  await yubor('Emulation.setGeolocationOverride', { latitude: 39.6542, longitude: 66.9597, accuracy: 50 }, s); await yubor('Browser.grantPermissions', { permissions: ['geolocation', 'clipboardReadWrite'] }).catch((e) => L('ruxsat', e.message))
  // Ochilish tezligi
  const olchov = (ish) => js(`(async()=>{const k=()=>new Promise(r=>requestAnimationFrame(r));await k();await k();const t0=performance.now();${ish};const sinx=performance.now()-t0;await k();await k();const birinchi=performance.now()-t0;let o=performance.now(),eng=0;while(performance.now()-t0<900){await k();const h=performance.now();eng=Math.max(eng,h-o);o=h}return {sinx:Math.round(sinx),birinchi:Math.round(birinchi),engUzunKadr:Math.round(eng)}})()`)
  const ochiq = () => js("document.querySelector('#galereya').open"), soni = () => js("document.querySelectorAll('#maydon .vidjet-qobiq').length")
  const joy = async () => { await bos('#sozla'); await bos('#tez > p button'); await bos('[data-b=vidjetlar]') }, och = "document.querySelector('.kt-sarlavha .kt-tugma').click()"
  await joy(); const tez = await olchov(och); L('ochilish', tez); teng('ochildi', await ochiq(), true); await rasm('g1')
  const n = await soni(), bir = '.namuna[data-i="1"]'
  await bos(bir); teng('bosish faqat tanlaydi', [await soni(), await js(`document.querySelector('${bir}').ariaChecked`), await ochiq()], [n, 'true', true])
  // Bosib turish
  await bos('#galereya [data-b=soat]'); await uxla(300); await rasm('g2'); const p = await orta('.namuna[data-i="4"]'); await sichq('mouseMoved', p); await sichq('mousePressed', p, 'left', 1, 1); await uxla(800); teng('bosib turganda katta', await js("!!document.querySelector('.gl-katta')"), true); await rasm('g3'); await sichq('mouseReleased', p, 'left', 0, 1); await uxla(400); teng('qo‘yvorganda yopildi', [await js("!!document.querySelector('.gl-katta')"), await soni(), await ochiq()], [false, n, true])
  // O‘ng tugma
  await ong('.namuna[data-i="1"]'); await uxla(700); teng('menyu oyna ichida', await js("[document.querySelector('#menyu').parentElement.id,!!document.querySelector('.gl-katta'),document.querySelectorAll('#menyu .mn-amal').length]"), ['galereya', true, 2]); await bos('#menyu .mn-rang [data-k=yashil]'); await rasm('g4')
  await esc(); await uxla(300); teng('Esc faqat menyuni yopdi', [await ochiq(), await js("document.querySelector('#menyu').hidden"), await js("!!document.querySelector('.gl-katta')")], [true, true, false])
  await ong('.namuna[data-i="1"]'); await uxla(200); await amal('Ish stoliga qo‘shish'); await uxla(400); teng('rangi bilan qo‘shildi', [await soni(), (await saqlangan()).at(-1).sozlama, await ochiq()], [n + 1, { turi: 'raqam', rang: 'yashil' }, false]); await orqaga()
  // Klaviatura
  await joy(); await js(och); await uxla(500); await js("document.querySelector('.namuna').focus()"); await tugma('ArrowRight', 'ArrowRight', 39); teng('strelka', await js('document.activeElement.dataset.i'), '1'); await yubor('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }, s); await uxla(300); teng('bo‘sh joy tugmasi', await js("!!document.querySelector('.gl-katta')"), true); await yubor('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }, s); await uxla(300); teng('yopildi', await js("!!document.querySelector('.gl-katta')"), false)
  // Xarita
  await bos('#galereya [data-b=xarita]'); await uxla(400); await js("document.querySelector('.gl-ichi').scrollLeft=9999"); for (let i = 0; i < 220 && await js("document.querySelectorAll('.namuna .xarita-karta[data-tayyor]').length") < 8; i++) await uxla(100); teng('xaritalar chizildi', await js("document.querySelectorAll('.namuna .xarita-karta[data-tayyor]').length"), 8); await uxla(300); await rasm('x1'); await js("document.querySelector('.gl-ichi').scrollLeft=0"); await uxla(200); await rasm('x2')
  await js("document.querySelector('.namuna[data-i=\"2\"]').click();document.querySelector('.gl-qosh').click()"); await uxla(1200); teng('xarita qo‘shildi', (await biri('xarita'))?.olcham, 'orta'); await rasm('x3')
  await bos('[data-tur=xarita]', 2); await bos('.sz-bolim [data-q=mazmun]'); await rasm('x4'); // Aniq nuqta qo‘lda: havola qo‘yiladi, nomi xaritadan olinadi
  await bos('.sz-shahar input'); await yubor('Input.insertText', { text: 'https://www.google.com/maps/place/X/@39.1,66.1,17z/data=!3d39.6547!4d66.9758' }, s); await uxla(200); await rasm('x4b'); await tugma('Enter', 'Enter', 13); for (let i = 0; i < 200 && !(await biri('xarita')).sozlama.shahar; i++) await uxla(100); teng('havoladan nuqta', await biri('xarita').then(({ sozlama: { shahar: j } }) => [j?.lat, j?.lon, j?.aniq, /^Samarqand/.test(j?.nom)]), [39.6547, 66.9758, true, true])
  for (let i = 0; i < 80 && !await js("!!document.querySelector('[data-tur=xarita] [data-tayyor]')"); i++) await uxla(100); await esc();
  { const o = await biri('ob-havo'); teng('ob-havo xaritaga ergashdi, aniq nuqtasiz', [o.sozlama.shahar?.lat, o.sozlama.shahar?.lon, 'aniq' in (o.sozlama.shahar ?? {}), await js("document.querySelector('#maydon .ob-havo-shahar span').textContent.startsWith('Samarqand')")], [39.65, 66.98, false, true]) }
  const korinadi = () => js("['ulash','topish'].map(k=>getComputedStyle(document.querySelector('#maydon .xarita-'+k)).opacity)")
  await js('document.activeElement.blur()'); await sichq('mouseMoved', [768, 4]); await uxla(400); teng('tugmalar yashirin', await korinadi(), ['0', '0']); await rasm('x5a')
  await ustiga('#maydon [data-tur=xarita]'); await uxla(400); teng('ustiga kelganda chiqdi', await korinadi(), ['1', '1']); await rasm('x5b')
  await sichq('mouseMoved', [768, 4]); await tugma('Tab', 'Tab', 9); await js("document.querySelector('#maydon .xarita-topish').focus()"); await uxla(400); teng('klaviatura fokusida chiqdi', await korinadi(), ['1', '1'])
  await orqaga(); await uxla(400); teng('Ctrl+Z ikkalasini qaytardi', [(await biri('ob-havo')).sozlama.shahar ?? null, (await biri('xarita')).sozlama.shahar ?? null], [null, null])
  await rasm('x5'); await js("localStorage['yv-vidjetlar']=JSON.stringify([['kichik','chap',0,0],['katta','chap',2,0],['orta','ong',0,0]].map(([olcham,chet,u,q],i)=>({id:'j'+i,tur:'xarita',olcham,chet,u,q,sozlama:{uslub:'yalpiz'}})))"); await yubor('Page.reload', {}, s); await uxla(3500); await rasm('x6'); await js("document.querySelector('[data-id=j1] .xarita-topish').click()"); await uxla(300); teng('kutish xabari', await js("[document.querySelector('[data-id=j1] .xarita-topish').ariaBusy,document.querySelector('#xabar').textContent.startsWith('Joyingiz aniqlanmoqda')]"), ['true', true]); for (let i = 0; i < 460 && await js("document.querySelector('[data-id=j1] .xarita-topish').ariaBusy") === 'true'; i++) await uxla(100); await uxla(1500); // Windows aniq joyni har doim ham bermaydi: yo topilib saqlanadi, yo sababi aytilib joy o‘zgarmaydi. Aniq qiymat dokon sinovida tekshiriladi.
  { const j = (await saqlangan())[1].sozlama.shahar, x = await js("document.querySelector('#xabar').textContent"); L('Windows javobi:', x); teng('vidjetdagi tugma', j ? j.aniq && /^Joyingiz topildi/.test(x) : /^Windows hozir|^Joyni aniqlab/.test(x), true) }; await rasm('x7')
  teng('tez ochildi', tez.engUzunKadr < 120, true)
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
