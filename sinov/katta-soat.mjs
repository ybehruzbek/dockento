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
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 90000)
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
  const bos = async (sel, n = 1) => { const p = typeof sel === 'string' ? await orta(sel) : sel; await sichq('mouseMoved', p); for (let i = 1; i <= n; i++) { await sichq('mousePressed', p, 'left', 1, i); await sichq('mouseReleased', p, 'left', 0, i) } await uxla(260) }
  const ong = async (sel) => { const p = typeof sel === 'string' ? await orta(sel) : sel; await sichq('mouseMoved', p); await sichq('mousePressed', p, 'right', 2, 1); await sichq('mouseReleased', p, 'right', 0, 1); await uxla(460) }
  const tugma = async (key, code, windowsVirtualKeyCode, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await yubor('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode, modifiers }, s); await uxla(160) }
  const esc = () => tugma('Escape', 'Escape', 27), orqaga = () => tugma('z', 'KeyZ', 90, 2)
  const amal = async (nom) => bos(await js(`(()=>{const b=[...document.querySelectorAll('.mn-amal')].find(e=>e.textContent.startsWith(${JSON.stringify(nom)}));if(!b)throw new Error('amal yo‘q: '+${JSON.stringify(nom)});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`))
  await olcham(1536, 696); await mavzu('dark'); await uxla(1500); await js("document.querySelector('#oyna').close()"); await uxla(400)
  // Har uslubda eng keng raqamning chizilgan qismi (yon bo‘shlig‘isiz) o‘z joyiga sig‘adimi: sig‘masa qo‘shni raqamga tegadi.
  // Ikki qism bir-biriga bog‘liq emas, parallel yursa bo‘ladi: node sinov/katta-soat.mjs <papka> korinish | amal | shisha
  const qism = process.argv[3]
  const SOAT = () => js("JSON.parse(localStorage['yv-soat']??'{}')"), qoy = async (q) => { await js(`localStorage['yv-soat']=${JSON.stringify(JSON.stringify(q))}`); await js("dispatchEvent(new StorageEvent('storage',{key:'yv-soat'}))"); await uxla(450) }
  const olcha = () => js(`(()=>{const j=[...document.querySelectorAll('#soat .r')].filter(e=>e.offsetWidth),k=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width].map(v=>v.toFixed(1)).join()},t=new Set(),asl=j.map(e=>e.lastChild),g=document.createElement('canvas').getContext('2d');let eng=0;
    for(let d=0;d<10;d++){j.forEach(e=>e.replaceChildren(Object.assign(document.createElement('b'),{textContent:d})));t.add(j.map(k).join('|'));for(const e of j){const c=getComputedStyle(e);g.font=c.fontWeight+' '+c.fontSize+' "DM Sans"';const o=g.measureText(d);eng=Math.max(eng,(o.actualBoundingBoxLeft+o.actualBoundingBoxRight+parseFloat(c.webkitTextStrokeWidth))/e.offsetWidth)}}
    const m=document.querySelector('main').getBoundingClientRect(),d=document.querySelector('#dock').getBoundingClientRect(),v=[...document.querySelectorAll('.vidjet-qobiq:not([hidden])')].map(e=>e.getBoundingClientRect());
    j.forEach((e,i)=>e.replaceChildren(asl[i])) // o‘lchov raqami ekranda qolib ketmasin
    return {turli:t.size,eng:+eng.toFixed(3),ichida:m.top>=0&&m.left>=0&&m.right<=innerWidth&&d.bottom<=innerHeight&&m.bottom<=d.top-(m.left<d.right&&d.left<m.right?95:0),ustma:v.filter(r=>r.x<m.right&&m.x<r.right&&r.y<m.bottom&&m.y<r.bottom).length,vidjet:v.length}})()`)
  /** Tuzilishi: [juftlar ustma-ustmi, soniyaning raqamlarga nisbatan o‘lchami]. */
  const tuzilish = () => js("(()=>{const [a,b]=[...document.querySelectorAll('#soat .juft')].map(e=>[...e.children].map(c=>c.getBoundingClientRect())),o=q=>parseFloat(getComputedStyle(document.querySelector(q)).fontSize),s=document.querySelector('.soniya');return [a[0].y===a[1].y&&b[0].y===b[1].y&&Math.abs(a[0].x-b[0].x)<1&&b[0].y>a[0].y+20,s.offsetWidth?+(o('.soniya')/o('#soat')).toFixed(2):0]})()")
  if (!qism || qism === 'korinish') {
  teng('standart o‘lchami', await js("(()=>{const c=getComputedStyle(document.querySelector('#soat')),r=document.querySelector('#soat .r');return [parseFloat(c.fontSize).toFixed(1),c.fontWeight,(r.getBoundingClientRect().width/parseFloat(c.fontSize)).toFixed(2)]})()"), ['160.1', '600', '0.62'])
  await rasm('0-standart')
  for (const uslub of ['klassik', 'ingichka', 'qalin', 'kontur', 'ustma']) for (const [olcham, soniya, joy] of [['orta', 'kichik', 'orta'], ['katta', 'teng', 'orta'], ['katta', 'kichik', 'chap'], ['kichik', 'yoq', 'tepa'], ['orta', 'kichik', 'ong']]) {
    await qoy({ uslub, olcham, soniya, joy, sana: soniya === 'yoq' ? 'pastda' : 'tepada', rang: soniya === 'teng' ? 'kok' : 'oddiy', rangJoyi: 'daqiqa' }); await rasm(`${uslub}-${olcham}-${soniya}-${joy}`)
    const o = await olcha(); L(uslub, olcham, soniya, joy, JSON.stringify(o)); teng('qimirlamaydi, sig‘adi, ustma-ust emas', [o.turli, o.eng <= 1, o.ichida, o.ustma], [1, true, true, 0])
    teng('tuzilishi', await tuzilish(), [uslub === 'ustma', { kichik: 0.36, teng: 1, yoq: 0 }[soniya]])
  }
  }
  if (!qism || qism === 'amal') {
  // Menyu, oynacha, Ctrl+Z
  await qoy({}); await ong('main'); await rasm('m-menyu'); await sichq('mouseMoved', await orta('.mn-rang [data-k=kok]')); await uxla(300); teng('oldindan ko‘rinadi, saqlanmaydi', [await js("document.querySelector('main').dataset.rangJoyi"), await SOAT()], ['hamma', {}])
  await esc(); teng('menyu yopilsa qaytadi', await js("document.querySelector('main').dataset.rangJoyi"), 'yoq')
  await ong('main'); await amal('Soatni sozlash'); await rasm('o-1')
  const chap0 = await js("document.querySelector('#sozlagich').offsetLeft")
  await bos('#sozlagich [data-q=kontur]'); await bos('#sozlagich .sz-ranglar [data-q=pushti]'); await bos('#sozlagich [data-q=daqiqa]'); await bos('#sozlagich [data-q=katta]'); await rasm('o-2')
  teng('saqlandi', await SOAT(), { uslub: 'kontur', rang: 'pushti', rangJoyi: 'daqiqa', olcham: 'katta' }); teng('oynacha sakramaydi', await js("document.querySelector('#sozlagich').offsetLeft"), chap0)
  await bos('.sz-bolim [data-q=mazmun]'); await rasm('o-3'); await bos('#sozlagich [aria-label=Joyi] [data-q=chap]'); await uxla(400); await rasm('o-4'); teng('joyi', [(await SOAT()).joy, (await olcha()).ustma], ['chap', 0])
  await tugma('ArrowRight', 'ArrowRight', 39); await uxla(400); teng('strelka bilan', [(await SOAT()).joy, await js('document.activeElement.dataset.q'), (await olcha()).ustma], ['ong', 'ong', 0]); await rasm('o-5')
  await js("[...document.querySelectorAll('#sozlagich footer button')][0].click()"); await uxla(400); teng('asliga', await SOAT(), {}); await esc(); teng('fokus soatda', await js('document.activeElement.tagName'), 'MAIN')
  await orqaga(); teng('Ctrl+Z', (await SOAT()).joy, 'ong'); await orqaga(); teng('yana Ctrl+Z', (await SOAT()).joy, 'chap')
  // Klaviatura, yashirish va Sozlamalar
  await js("document.querySelector('main').focus()"); await tugma('Enter', 'Enter', 13); teng('Enter ochadi', await js("document.querySelector('#sozlagich').hidden"), false); await esc()
  await tugma('Delete', 'Delete', 46); teng('yashirildi', await js("document.querySelector('main').hidden"), true); await rasm('y-1'); await bos('#xabar button'); teng('qaytdi', await js("document.querySelector('main').hidden"), false)
  await bos('#sozla'); await bos('#tez > p button'); await js("document.querySelector('[data-kalit=soat]').scrollIntoView({block:'center'})"); await rasm('s-1'); await js("[...document.querySelectorAll('#oyna-katta .kt-tugma')].find(b=>b.textContent==='Sozlash').click()"); await uxla(400); teng('Sozlamalardan ochildi', await js("[document.querySelector('#oyna-katta').open,document.querySelector('#sozlagich').hidden]"), [false, false]); await esc()
  await bos('[data-tur=kalendar]', 2); teng('vidjet oynachasi avvalgidek', await js("document.querySelectorAll('.sz-bolim button').length"), 3); await esc()
  // 12 soatlik, yorug‘ mavzu va kichik oyna
  await js("localStorage['yv-format']='h12'"); await uxla(1000); await qoy({ uslub: 'ustma', rang: 'sariq' }); await mavzu('light'); await uxla(300); await rasm('k-12'); await olcham(1000, 560); await uxla(400); await rasm('k-kichik'); teng('kichik oynada', [(await olcha()).ichida, (await olcha()).ustma], [true, 0])
  }
  if (qism !== 'korinish' && qism !== 'amal') {
  // Shisha: niqob har raqamda bor, eni va bo‘yi raqamnikiga teng, tanlov bekor qilinsa iz qolmaydi
  const niqob = () => js("[...document.querySelectorAll('#soat .juft b')].every(b=>{const c=getComputedStyle(b);return c.maskImage.startsWith('url(\"data:image/png')&&c.backdropFilter.includes('blur')})")
  for (const kt of ['dark', 'light']) { await mavzu(kt)
    for (const fon of ['shafaq', 'okean', 'qum']) { await js(`document.documentElement.dataset.fon='${fon}'`); await qoy({ rang: 'shisha', uslub: fon === 'qum' ? 'ustma' : 'qalin', olcham: 'katta', soniya: fon === 'okean' ? 'teng' : 'kichik' }); await uxla(1000 - Date.now() % 1000 + 650); await rasm(`g-${kt}-${fon}`); teng(`shisha ${kt} ${fon}`, await niqob(), true) } }
  await qoy({ rang: 'shisha', rangJoyi: 'daqiqa' }); teng('faqat daqiqa', await js("[...document.querySelectorAll('#soat .juft')].map(j=>getComputedStyle(j.querySelector('b')).backdropFilter!=='none')"), [false, true])
  await ong('main'); await rasm('g-menyu'); await esc(); await tugma('Enter', 'Enter', 13); await js("document.querySelector('main').focus()"); await tugma('Enter', 'Enter', 13); await rasm('g-oynacha'); await esc()
  await qoy({ rang: 'kok' }); teng('iz qolmaydi', [await niqob(), await js("document.querySelector('main').hasAttribute('data-shisha')")], [false, false])
  }
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
