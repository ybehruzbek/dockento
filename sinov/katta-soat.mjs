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
  // Uch qism bir-biriga bog‘liq emas, parallel yursa bo‘ladi: node sinov/katta-soat.mjs <papka> korinish | panel | shisha
  const qism = process.argv[3], asl = await js("import('./soat-sozlama.js').then(m=>m.soatAsl())")
  const SOAT = () => js("JSON.parse(localStorage['yv-soat']??'null')")
  /** Ustidan yoziladi: q — hamma to‘rt qismga, qolgani umumiy. Boshqa varaqdagi o‘zgarish yo‘li bilan qo‘llanadi. */
  const yasa = (umumiy = {}, q = {}, alohida = {}) => { const y = structuredClone({ ...asl, ...umumiy }); for (const k of ['soat', 'nuqta', 'daqiqa', 'soniya']) Object.assign(y.q[k], q, alohida[k]); return y }
  const qoy = async (x) => { await js(`localStorage['yv-soat']=${JSON.stringify(JSON.stringify(x))};dispatchEvent(new StorageEvent('storage',{key:'yv-soat'}))`); await uxla(480) }
  /** Raqamlar 0–9 bo‘lganda joylar qimirlaydimi, raqamning chizilgan qismi joyiga sig‘adimi, soat Dock, vidjet va Chiroqdumga tegmaydimi. */
  const olcha = () => js(`(()=>{const j=[...document.querySelectorAll('#soat .r')].filter(e=>e.offsetWidth),k=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width].map(v=>v.toFixed(1)).join()},t=new Set(),asl=j.map(e=>e.lastChild),g=document.createElement('canvas').getContext('2d');let eng=0;
    for(let d=0;d<10;d++){j.forEach(e=>e.replaceChildren(Object.assign(document.createElement('b'),{textContent:d})));t.add(j.map(k).join('|'));for(const e of j){const c=getComputedStyle(e);g.font=c.fontWeight+' 1000px "DM Sans"';const o=g.measureText(d);eng=Math.max(eng,(o.actualBoundingBoxLeft+o.actualBoundingBoxRight)/1000*parseFloat(c.fontSize)/e.getBoundingClientRect().width)}}
    j.forEach((e,i)=>e.replaceChildren(asl[i])) // o‘lchov raqami ekranda qolib ketmasin
    const m=document.querySelector('main').getBoundingClientRect(),d=document.querySelector('#dock').getBoundingClientRect(),v=[...document.querySelectorAll('.vidjet-qobiq:not([hidden])')].map(e=>e.getBoundingClientRect());
    return {turli:t.size,sigadi:eng<=1.01,ichida:m.top>=0&&m.left>=0&&m.right<=innerWidth&&d.bottom<=innerHeight&&m.bottom<=(m.left<d.right&&d.left<m.right?d.top-95:innerHeight),ustma:v.filter(r=>r.x<m.right-1&&m.x<r.right-1&&r.y<m.bottom-1&&m.y<r.bottom-1).length}})()`)
  const YAXSHI = { turli: 1, sigadi: true, ichida: true, ustma: 0 }, joyi = (q) => js(`(()=>{const r=document.querySelector('main ${q}').getBoundingClientRect();return [r.x,r.y,r.right,r.bottom]})()`)

  if (!qism || qism === 'korinish') {
  teng('standart 0.8.0 dagidek', await js("(()=>{const c=getComputedStyle(document.querySelector('.juft')),r=document.querySelector('#soat .r'),s=getComputedStyle(document.querySelector('.soniya'));return [parseFloat(c.fontSize).toFixed(1),c.fontWeight,(r.getBoundingClientRect().width/parseFloat(c.fontSize)).toFixed(2),(parseFloat(s.fontSize)/parseFloat(c.fontSize)).toFixed(2),s.fontWeight]})()"), ['160.1', '600', '0.62', '0.36', '500'])
  const nuqtaBor = () => js("document.querySelector('.sn').offsetWidth>0"); teng('kichik soniya oldida “:” yo‘q', await nuqtaBor(), false)
  await rasm('0-standart')
  const TAYYOR = await js("import('./soat-sozlama.js').then(m=>Object.fromEntries(Object.keys(m.TAYYOR).map(k=>[k,m.TAYYOR[k].s()])))")
  for (const [k, x] of Object.entries(TAYYOR)) { await qoy(x); await uxla(1000 - Date.now() % 1000 + 450); await rasm(`t-${k}`); const o = await olcha(); teng(`uslub: ${k}`, x.eni === 'zich' ? { ...o, turli: 1, sigadi: true } : o, YAXSHI) }
  // Chekka holatlar: eng katta, eng zich, eng keng
  for (const [nom, x] of Object.entries({ 'eng katta': yasa({ olcham: 220 }), 'teng katta': yasa({ olcham: 160 }, { v: 1000, k: 100 }, { soniya: { k: 278 } }), 'ustma teng': yasa({ tuzilish: 'ustma', olcham: 180, qator: 40 }, {}, { soniya: { k: 278 } }), 'eng zich': yasa({ raqam: -30, bolak: -30, sanaOra: -40 }), 'eng keng': yasa({ raqam: 40, bolak: 60, sanaOra: 80 }), chap: yasa({ joy: 'chap', olcham: 130 }), 'erkin burchak': yasa({ joy: 'erkin', x: 100, y: 100, olcham: 60 }), 'erkin Dock ustida': yasa({ joy: 'erkin', x: 50, y: 100 }) })) { await qoy(x); await uxla(200); await rasm(`c-${nom.replaceAll(' ', '-')}`); teng(nom, await olcha(), YAXSHI) }
  await qoy(yasa({}, {}, { soniya: { k: 278 } })); teng('teng soniya oldida “:” bor', await nuqtaBor(), true)
  // Har oraliq o‘z joyini toraytiradi
  const ora = async (x) => { await qoy(yasa(x)); const [a, b] = [await joyi('.juft .r:first-child'), await joyi('.juft .r:last-child')], [n, d, s, k] = [await joyi('.juft'), await joyi('.daqiqa'), await joyi('#soat'), await joyi('#sana b')]; return { raqam: b[0] - a[2], bolak: d[0] - n[2], qator: d[1] - n[3], sana: s[1] - k[3] } }
  const u = { tuzilish: 'ustma' }, o0 = await ora({}), u0 = await ora(u)
  teng('oraliqlar torayadi', [(await ora({ raqam: -10 })).raqam < o0.raqam - 10, (await ora({ bolak: -10 })).bolak < o0.bolak - 20, (await ora({ ...u, qator: -10 })).qator < u0.qator - 10, (await ora({ sanaOra: -20 })).sana < o0.sana - 15], [true, true, true, true])
  await js("localStorage['yv-format']='h12'"); await uxla(1000); await qoy(yasa({ raqam: -20 })); await rasm('k-12'); await mavzu('light'); await olcham(1000, 560); await uxla(500); await rasm('k-kichik'); teng('kichik oynada', await olcha(), YAXSHI)
  }

  if (!qism || qism === 'panel') {
  await js("localStorage.removeItem('yv-format')"); await olcham(1536, 696); await mavzu('dark'); await qoy({ uslub: 'kontur', rang: 'shisha' }); teng('eski yozuv ko‘chdi', await js("document.querySelector('.juft').dataset.tur"), 'shisha')
  await qoy(asl); await ong('main'); await rasm('p-menyu'); await sichq('mouseMoved', await orta('.mn-rang [data-k=kok]')); await uxla(300); teng('menyuda oldindan', [await js("document.querySelector('.juft').style.getPropertyValue('--rang').startsWith('light-dark')"), (await SOAT()).q.soat.r], [true, 'oddiy']); await esc(); teng('menyu yopilsa qaytadi', await js("document.querySelector('.juft').style.getPropertyValue('--rang')"), 'var(--ink)')
  await ong('main'); await amal('Soatni sozlash'); await uxla(300); await rasm('p-1-uslublar'); await bos('[data-k=t-neon]'); teng('uslub saqlandi', (await SOAT()).q.soat.tur, 'kontur'); await bos('[data-k=t-klassik]')
  await bos('.sz-bolim [data-q=shakl]'); await rasm('p-2-shakl'); teng('panel siqilmaydi', await js("(()=>{const b=document.querySelector('.sz-bolim'),p=document.querySelector('#sozlagich').getBoundingClientRect();return [b.scrollHeight<=b.clientHeight,p.bottom<=innerHeight]})()"), [true, true])
  await js("document.querySelector('.sp-ichi').scrollTop=34"); await rasm('p-2-surilgan'); await js("document.querySelector('.sp-ichi').scrollTop=0")
  // Slayder: sudraganda jonli, qo‘yib yuborilganda bitta yozuv
  const sur = async (k, n) => { const r = await js(`(()=>{const e=document.querySelector('#sozlagich [data-k="${k}"]');e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.x+10,r.y+r.height/2,r.width-20]})()`), [x, y, w] = r; await sichq('mouseMoved', [x + w / 2, y]); await sichq('mousePressed', [x + w / 2, y], 'left', 1, 1); for (let i = 1; i <= 5; i++) await sichq('mouseMoved', [x + w / 2 + (n - 0.5) * w * i / 5, y], 'left', 1); const jonli = await SOAT(); await sichq('mouseReleased', [x + w * n, y], 'left', 0, 1); await uxla(250); return jonli }
  const oldin = await sur('raqam', 0.2); teng('surilayotganda yozilmaydi, keyin yoziladi', [oldin.raqam, (await SOAT()).raqam], [0, -16])
  await sur('v', 0.9); await sur('bolak', 0.1); await sur('sanaOra', 0.2); await rasm('p-3-zich'); teng('hammasi', [(await SOAT()).q.soat.v, (await SOAT()).bolak, (await SOAT()).sanaOra], [910, -21, -16])
  await orqaga(); await orqaga(); teng('Ctrl+Z butun harakatni qaytaradi', [(await SOAT()).sanaOra, (await SOAT()).bolak, (await SOAT()).raqam], [0, 0, -16])
  await js("document.querySelector('[data-k=raqam]').focus()"); for (let i = 0; i < 3; i++) await tugma('ArrowRight', 'ArrowRight', 39); await uxla(700); teng('strelka bilan, fokus joyida', [(await SOAT()).raqam, await js('document.activeElement.dataset.k')], [-13, 'raqam'])
  await bos('#sozlagich [data-k=raqam]', 2); teng('ikki bosish asliga', (await SOAT()).raqam, 0)
  // Soatning o‘zini bosib tanlash, o‘z rangi
  await bos('main .daqiqa'); teng('bosilgan qism tanlandi', await js("[document.querySelector('.sp-qismlar [aria-checked=true]').dataset.q,document.querySelector('.sz-bolim [aria-checked=true]').dataset.q]"), ['daqiqa', 'shakl']); await bos('.sz-bolim [data-q=rang]')
  await bos('.sp-ranglar [data-q=oz]'); teng('o‘z rangi hozirgisidan boshlanadi', (await SOAT()).q.daqiqa.r, '#ffffff'); await sur('r-tus', 0.5)
  const m = await js("(()=>{const r=document.querySelector('.sp-maydon').getBoundingClientRect();return [r.x+r.width*.8,r.y+r.height*.1]})()"); await bos(m); const h = (await SOAT()).q; teng('faqat daqiqa bo‘yaldi', [/^#[0-9a-f]{6}$/.test(h.daqiqa.r) && h.daqiqa.r !== '#ffffff', h.soat.r], [true, 'oddiy']); await rasm('p-4-rang')
  await js("(()=>{const i=document.querySelector('.sp-hex');i.focus();i.select()})()"); await yubor('Input.insertText', { text: '#12ab9F' }, s); await uxla(800); teng('rang kodi', (await SOAT()).q.daqiqa.r, '#12ab9f')
  await bos('#sozlagich [data-q=oqim]'); await rasm('p-5-oqim'); await bos('.sp-qismlar [data-q=hammasi]'); await bos('#sozlagich [data-q=shisha]'); await bos('.sz-bolim [data-q=effekt]'); await rasm('p-6-effekt'); teng('sana shisha bo‘lmaydi', [(await SOAT()).q.soniya.tur, (await SOAT()).q.sana.tur], ['shisha', 'tola'])
  // Joyi: xaritadan va soatning o‘zini sudrab
  await bos('.sz-bolim [data-q=joy]'); await rasm('p-7-joy'); const x = await js("(()=>{const r=document.querySelector('.sp-xarita').getBoundingClientRect();return [r.x+r.width*.25,r.y+r.height*.7]})()"); await bos(x); await uxla(400); teng('xaritadan', [(await SOAT()).joy, (await SOAT()).x, (await SOAT()).y, (await olcha()).ustma], ['erkin', 25, 70, 0]); await rasm('p-8-xarita')
  const p = await orta('main .juft'); await sichq('mouseMoved', p); await sichq('mousePressed', p, 'left', 1, 1); for (let i = 1; i <= 6; i++) await sichq('mouseMoved', [p[0] + i * 60, p[1] - i * 30], 'left', 1); await sichq('mouseReleased', [p[0] + 360, p[1] - 180], 'left', 0, 1); await uxla(500); teng('sudrab', [Math.abs((await SOAT()).x - 25 - 360 / 15.36) < 2, (await olcha()).ichida, (await olcha()).ustma], [true, true, 0]); await rasm('p-9-sudrash')
  await js("document.querySelector('.sp-asl').click()"); await uxla(400); teng('asliga', [await SOAT(), await js("document.querySelector('.sp-asl').disabled")], [asl, true]); await esc(); teng('yopildi, fokus soatda', await js("[document.querySelector('#sozlagich').hidden,document.activeElement.tagName]"), [true, 'MAIN'])
  const q0 = await joyi('.juft'); await sichq('mousePressed', [q0[0] + 20, q0[1] + 40], 'left', 1, 1); await sichq('mouseMoved', [q0[0] + 200, q0[1] + 40], 'left', 1); await sichq('mouseReleased', [q0[0] + 200, q0[1] + 40], 'left', 0, 1); teng('panel yopiqda sudralmaydi', (await SOAT()).joy, 'orta')
  await tugma('Enter', 'Enter', 13); teng('Enter ochadi', await js("document.querySelector('#sozlagich').hidden"), false); await mavzu('light'); await uxla(300); for (const b of ['tayyor', 'shakl', 'rang']) { await bos(`.sz-bolim [data-q=${b}]`); await rasm(`p-yorug-${b}`) } await esc(); await mavzu('dark')
  await tugma('Delete', 'Delete', 46); teng('yashirildi', await js("document.querySelector('main').hidden"), true); await bos('#xabar button'); teng('qaytdi', await js("document.querySelector('main').hidden"), false)
  await bos('#sozla'); await bos('#tez > p button'); await js("[...document.querySelectorAll('#oyna-katta .kt-tugma')].find(b=>b.textContent==='Sozlash').click()"); await uxla(400); teng('Sozlamalardan ochildi', await js("[document.querySelector('#oyna-katta').open,document.querySelector('#sozlagich').hidden]"), [false, false]); await esc()
  await bos('[data-tur=kalendar]', 2); teng('vidjet oynachasi avvalgidek', await js("[document.querySelectorAll('.sz-bolim button').length,!!document.querySelector('.sz-materiallar')]"), [3, true]); await esc()
  }

  if (!qism || qism === 'shisha') {
  await olcham(1536, 696); const niqob = () => js("[...document.querySelectorAll('#soat .juft b, #soat i b')].every(b=>{const c=getComputedStyle(b);return c.maskImage.startsWith('url(\"data:image/png')&&c.backdropFilter.includes('blur')})")
  for (const kt of ['dark', 'light']) { await mavzu(kt)
    for (const fon of ['shafaq', 'okean', 'qum']) { await js(`document.documentElement.dataset.fon='${fon}'`); await qoy(yasa({ olcham: 125, tuzilish: fon === 'qum' ? 'ustma' : 'qator' }, { tur: 'shisha', v: 800, sh: 100, r: fon === 'okean' ? 'pushti' : 'oddiy' })); await uxla(1000 - Date.now() % 1000 + 650); await rasm(`g-${kt}-${fon}`); teng(`shisha ${kt} ${fon}`, await niqob(), true) } }
  await qoy(yasa({}, {}, { daqiqa: { tur: 'shisha' } })); teng('faqat daqiqa', await js("[...document.querySelectorAll('#soat .juft')].map(j=>getComputedStyle(j.querySelector('b')).backdropFilter!=='none')"), [false, true])
  await qoy(asl); teng('iz qolmaydi', [await niqob(), await js("document.querySelectorAll('[data-niqob]').length")], [false, 0])
  }
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
