import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { join, resolve } from 'node:path'
import { ruxsatliNusxa } from './nusxa.mjs'
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2]), t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', '--window-size=1536,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map(), xato = []
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } else if (m.method === 'Fetch.requestPaused') gmail(m); else if (m.method === 'Network.requestWillBeSentExtraInfo') kukilar.push(...m.params.associatedCookies.filter((k) => !k.blockedReasons.length).map((k) => k.cookie.name)); else if (m.method === 'Runtime.exceptionThrown') xato.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') xato.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) } })
const yubor = (method, params = {}, sessionId) => new Promise((a, b) => { kut.set(++id, [a, b]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0') })
const uxla = (ms) => new Promise((r) => setTimeout(r, ms))
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 110000)
// Gmail o‘rnida soxta javob: haqiqiy hisob kerak emas. Korporativ pochta o‘rnida lokal sayt, soni varaq nomida.
let xatlar = { 0: ['ali@gmail.com', 2], 1: ['ali@kompaniya.uz', 1] }, nomi = '(4) Kiruvchi'
let eskilik = 0
const kukilar = [], vaqt = () => new Date(Date.now() - eskilik).toISOString()
function gmail({ params: { requestId, request }, sessionId }) {
  const n = /\/u\/(\d+)\//.exec(request.url)[1], x = xatlar[n]
  const xat = (i) => `<entry><title>${i} - mavzu &amp; uzun sarlavha, qatorga sig‘masa qirqiladi albatta</title><link rel="alternate" href="https://mail.google.com/mail?account_id=${x[0]}&amp;message_id=${i}" type="text/html"/><issued>${vaqt()}</issued><author><name>Yuboruvchi ${n}${i}</name><email>y@x.uz</email></author></entry>`
  const matn = x && `<feed version="0.3"><title>Gmail - Inbox for ${x[0]}</title><fullcount>${x[1]}</fullcount>${Array.from({ length: x[1] }, (_, i) => xat(i)).join('')}</feed>`
  void yubor('Fetch.fulfillRequest', { requestId, responseCode: x ? 200 : 401, body: Buffer.from(matn || '').toString('base64') }, sessionId)
}
const server = createServer((_, r) => r.end(`<title>${nomi}</title>`)).listen(0, '127.0.0.1'); await new Promise((r) => server.once('listening', r))
const SAYT = `http://127.0.0.1:${server.address().port}/`
try {
  const { id: kid } = await yubor('Extensions.loadUnpacked', { path: ruxsatliNusxa() })
  const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' }), { sessionId: s } = await yubor('Target.attachToTarget', { targetId, flatten: true })
  for (const m of ['Page', 'Runtime', 'Log']) await yubor(m + '.enable', {}, s)
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const rasm = async (n) => writeFileSync(join(papka, n + '.png'), Buffer.from((await yubor('Page.captureScreenshot', { format: 'png' }, s)).data, 'base64'))
  const mavzu = (value) => yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }, s)
  const teng = (nom, bor, kerak) => { const ha = JSON.stringify(bor) === JSON.stringify(kerak); L(ha ? 'OK' : 'XATO', nom, ha ? '' : `${JSON.stringify(bor)} != ${JSON.stringify(kerak)}`); if (!ha) xato.push(nom) }
  const kutib = async (nom, ifoda, kerak) => { let x; for (let i = 0; i < 60; i++) { x = await js(ifoda); if (JSON.stringify(x) === JSON.stringify(kerak)) break; await uxla(100) } teng(nom, x, kerak) }
  await yubor('Emulation.setDeviceMetricsOverride', { width: 1536, height: 696, deviceScaleFactor: 1.25, mobile: false }, s); await mavzu('dark'); await uxla(1200)
  await js("fetch('/xizmat.js').then(()=>chrome.runtime.sendMessage({tur:'boshqa'}).catch(()=>0))")
  const x = (await yubor('Target.getTargets')).targetInfos.find((y) => y.type === 'service_worker' && y.url.includes(kid)), { sessionId: f } = await yubor('Target.attachToTarget', { targetId: x.targetId, flatten: true })
  // Haqiqiy so‘rov: hisob kukisi (SameSite=Lax ham) ketadimi, kirilmaganda jim 401 keladimi.
  await yubor('Network.enable', {}, f); for (const sameSite of ['Lax', 'None']) await yubor('Network.setCookie', { name: `sinov${sameSite}`, value: '1', url: 'https://mail.google.com/', secure: true, sameSite }, s)
  teng('kirilmagan: jim 401', await js("chrome.runtime.sendMessage({tur:'gmail',n:0}).then(r=>r.kod)"), 401); await uxla(200); teng('hisob kukilari ketadi', ['sinovLax', 'sinovNone'].map((k) => kukilar.includes(k)), [true, true])
  await yubor('Fetch.enable', { patterns: [{ urlPattern: '*mail.google.com*' }] }, f)
  // Bo‘sh holat, uch o‘lcham
  await js("localStorage['yv-salom']='1';localStorage['yv-vidjetlar']=JSON.stringify([['kichik','chap',0,0],['orta','chap',0,2],['katta','ong',0,0]].map(([olcham,chet,u,q],i)=>({id:'p'+i,tur:'pochta',olcham,chet,u,q,sozlama:{}})))")
  const ochil = async () => { await yubor('Page.reload', {}, s); await uxla(1200); await js("document.querySelector('#oyna').close()") }
  await ochil(); teng('bo‘sh holat', await js("document.querySelectorAll('#maydon .pochta-bosh').length"), 3); await rasm('p1')
  // Gmail: ikkalasi birdan topiladi
  await js("document.querySelector('[data-id=p1] .pochta-bosh').click()"); await uxla(350); await rasm('p2'); await js("document.querySelector('#oyna .taklif button').click()")
  const soni = (id) => `[...document.querySelectorAll('[data-id=${id}] .pochta-hisob')].map(e=>e.ariaLabel)`
  await kutib('ikki Gmail', soni('p1'), ['ali@gmail.com, 2 ta yangi xat', 'ali@kompaniya.uz, 1 ta yangi xat'])
  // Korporativ sayt: avval varaqsiz, keyin varag‘i ochiq
  await js("document.querySelector('[data-id=p1] .pochta-qosh').click()"); await uxla(300)
  await js("(()=>{const q=document.querySelectorAll('#oyna input');q[0].value='salom';document.querySelector('#oyna form').requestSubmit()})()"); teng('noto‘g‘ri manzil', await js("[document.querySelector('#oyna').open,!!document.querySelector('#xato').textContent]"), [true, true])
  await js(`(()=>{const q=document.querySelectorAll('#oyna input');q[0].value='${SAYT}';q[1].value='Ish pochtasi';document.querySelector('#oyna form').requestSubmit()})()`); await uxla(700)
  teng('varag‘i yopiq: sonsiz', (await js(soni('p1')))[2], 'Ish pochtasi')
  const v = await yubor('Target.createTarget', { url: SAYT, background: true }); await yubor('Target.activateTarget', { targetId }); await js("document.dispatchEvent(new Event('visibilitychange'))")
  await kutib('varaq nomidan soni', `(${soni('p1')})[2]`, 'Ish pochtasi, 4 ta yangi xat'); await js("document.querySelector('#xabar').dataset.ochiq??0"); await uxla(300); await rasm('p3')
  teng('xatlar soni', await js("['p0','p1','p2'].map(i=>document.querySelectorAll(`[data-id=${i}] .pochta-xat`).length)"), [0, 2, 3])
  teng('havola va matn', await js("(()=>{const a=document.querySelector('[data-id=p2] .pochta-xat');return [a.href.startsWith('https://mail.google.com/mail?account_id='),a.querySelector('span').textContent.includes('mavzu & uzun')]})()"), [true, true])
  teng('sig‘adi', await js("[...document.querySelectorAll('#maydon .pochta-karta')].every(k=>[...k.querySelectorAll('.pochta-xat,.pochta-hisob')].every(e=>e.getBoundingClientRect().bottom<=k.getBoundingClientRect().bottom))"), true)
  teng('ikki Gmail ajraladi', await js("document.querySelectorAll('[data-id=p1] .pochta-harf').length"), 2)
  await mavzu('light'); await uxla(300); await rasm('p4'); await mavzu('dark')
  // Sayt varag‘ida son o‘zgarsa darhol, xat o‘qilib son yo‘qolsa nol
  const { sessionId: q } = await yubor('Target.attachToTarget', { targetId: v.targetId, flatten: true }); await yubor('Runtime.evaluate', { expression: "document.title='(5) Kiruvchi'" }, q); await kutib('yangi xat darhol', `(${soni('p1')})[2]`, 'Ish pochtasi, 5 ta yangi xat')
  await yubor('Runtime.evaluate', { expression: "document.title='Kiruvchi'" }, q); await kutib('o‘qildi', `(${soni('p1')})[2]`, 'Ish pochtasi')
  // Eski o‘qilmaganlar yangi emas; ochilgach son yo‘qoladi, keyin kelgani yana chiqadi
  xatlar = { 0: ['ali@gmail.com', 19], 1: ['ali@kompaniya.uz', 1] }; eskilik = 86400000; await js("localStorage['yv-pochta-kesh']='{}'"); await ochil(); await kutib('eski 19 tasi sanalmaydi', `(${soni('p1')}).slice(0,2)`, ['ali@gmail.com', 'ali@kompaniya.uz'])
  eskilik = 0; await js("localStorage['yv-pochta-kesh']='{}'"); await ochil(); await kutib('yangi kelgani chiqdi', `(${soni('p1')})[0]`, 'ali@gmail.com, 19 ta yangi xat')
  await js("(()=>{const a=document.querySelector('[data-id=p1] .pochta-hisob');a.addEventListener('click',e=>e.preventDefault());a.click()})()"); await kutib('ochilgach yo‘qoldi', `(${soni('p1')})[0]`, 'ali@gmail.com')
  xatlar = { 0: ['ali@gmail.com', 2], 1: ['ali@kompaniya.uz', 1] }; await js("localStorage['yv-pochta-kesh']='{}'"); await ochil()
  // Mini: kichraytirilsa har hisob alohida ikonka bo‘ladi, burchakda, fonsiz
  const eskiVidjetlar = await js("localStorage['yv-vidjetlar']"), eskiHisoblar = await js("localStorage['yv-pochta']"), sichq = (type, x, y, button = 'none', buttons = 0) => yubor('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount: button === 'none' ? 0 : 1 }, s)
  await js("localStorage['yv-vidjetlar']=JSON.stringify([{id:'m',tur:'pochta',olcham:'kichik',chet:'ong',u:0,q:0,sozlama:{}}])"); await ochil(); await uxla(300)
  await js("document.querySelector('[data-id=m]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:1450,clientY:80}))"); await uxla(500); await rasm('m0'); await js("document.querySelector('#menyu [data-k=mini]').click()"); await uxla(700)
  const mini = "[...document.querySelectorAll('#maydon .vidjet-qobiq')].map(e=>[e.offsetWidth,innerWidth-e.offsetLeft-e.offsetWidth,e.offsetTop,e.querySelectorAll('.pochta-hisob').length,getComputedStyle(e).backgroundColor])", yoq = 'rgba(0, 0, 0, 0)'
  teng('uch alohida ikonka burchakda', await js(mini), [0, 1, 2].map((i) => [52, 20 + i * 64, 20, 1, yoq])); await rasm('m1')
  const markazda = "[...document.querySelectorAll('#maydon .vidjet-qobiq')].every(e=>{const a=e.getBoundingClientRect(),b=e.querySelector('.pochta-hisob').getBoundingClientRect();return Math.abs(a.x+a.width/2-b.x-b.width/2)<1&&Math.abs(a.y+a.height/2-b.y-b.height/2)<1})"; teng('ikonka o‘z joyining markazida', await js(markazda), true)
  teng('har xil hisob', await js("new Set([...document.querySelectorAll('.pochta-hisob')].map(e=>e.dataset.id)).size"), 3)
  // Ikonkaning o‘zidan ushlab suriladi, havolasi ochilib ketmaydi
  await sichq('mouseMoved', 1478, 58); await sichq('mousePressed', 1478, 58, 'left', 1); for (let i = 1; i <= 8; i++) { await sichq('mouseMoved', 1478, 58 + i * 25, 'left', 1); await uxla(16) } await sichq('mouseReleased', 1478, 258, 'left', 0); await uxla(700)
  teng('ikonkadan surildi, ochilmadi', await js("[location.protocol,Math.max(...[...document.querySelectorAll('#maydon .vidjet-qobiq')].map(e=>e.offsetTop))]"), ['chrome-extension:', 212])
  // Fonini qaytarish
  await js("[...document.querySelectorAll('#maydon .vidjet-qobiq')].at(-1).dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))"); await uxla(300); await js("document.querySelector('.sz-bolim [data-q=mazmun]').click()"); await uxla(200); await js("document.querySelector('#sozlagich [data-k=fon]').click()"); await uxla(400); await rasm('m2')
  teng('fonli ham markazda', await js(markazda), true); teng('foni qaytdi', (await js(mini)).filter((x) => x[4] !== yoq).length, 1)
  await js("document.querySelectorAll('.sz-pochtalar .sz-yop')[2].click()"); await uxla(400); teng('hisobi o‘chirilsa ikonkasi ham', (await js(mini)).length, 2); await js("document.querySelector('#xabar button').click()"); await uxla(500); teng('qaytarilsa ikonkasi ham', (await js(mini)).length, 3)
  await js(`localStorage['yv-vidjetlar']=${JSON.stringify(eskiVidjetlar)};localStorage['yv-pochta']=${JSON.stringify(eskiHisoblar)}`)
  // Hisoblar tartibi almashdi: manzil bo‘yicha topiladi
  xatlar = { 0: ['ali@kompaniya.uz', 7], 1: ['ali@gmail.com', 0] }; await js("localStorage['yv-pochta-kesh']='{}'"); await ochil()
  await kutib('tartib almashsa ham o‘zi topiladi', `(${soni('p1')}).slice(0,2)`, ['ali@gmail.com', 'ali@kompaniya.uz, 7 ta yangi xat'])
  // Chiqib ketilgan va ruxsatsiz
  xatlar = {}; await js("localStorage['yv-pochta-kesh']='{}'"); await ochil(); await kutib('kirilmagan', "document.querySelector('[data-id=p1] .pochta-holat')?.textContent", 'ali@gmail.com: hisobga kiring')
  // Sozlamada ro‘yxat, olib tashlash va qaytarish
  await js("document.querySelector('[data-id=p1]').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))"); await uxla(300); await js("document.querySelector('.sz-bolim [data-q=mazmun]').click()"); await uxla(200); await rasm('p5')
  const royxat = "[...document.querySelectorAll('.sz-pochtalar>div span')].map(e=>e.textContent)"
  await js("document.querySelectorAll('.sz-pochtalar .sz-yop')[0].click()"); teng('olib tashlandi', [await js(royxat), await js("Object.keys(JSON.parse(localStorage['yv-pochta-kesh'])).length")], [['ali@kompaniya.uz', 'Ish pochtasi'], 2])
  await js("document.querySelector('#xabar button').click()"); teng('qaytdi', await js(royxat), ['ali@gmail.com', 'ali@kompaniya.uz', 'Ish pochtasi'])
  await js("document.querySelectorAll('.sz-pochtalar>div>button:first-child')[2].click()"); await uxla(300); await js("(()=>{document.querySelectorAll('#oyna input')[1].value='Bosh ofis';document.querySelector('#oyna form').requestSubmit()})()"); await uxla(300); teng('nomi o‘zgardi, oynacha ochiq', await js(`[(${royxat})[2],document.querySelector('#sozlagich').hidden]`), ['Bosh ofis', false])
  await js("chrome.permissions.contains=async()=>false;localStorage['yv-pochta-kesh']='{}';document.dispatchEvent(new Event('visibilitychange'))"); await kutib('ruxsatsiz: tugma', "document.querySelector('[data-id=p1] .pochta-ruxsat')?.textContent", 'Yangi xatlarni ko‘rsatish')
  // Galereya namunasi hisobsiz ham to‘la
  await js("localStorage.removeItem('yv-pochta')"); await ochil(); await js("document.querySelector('#maydon').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:700,clientY:60}));[...document.querySelectorAll('#menyu .mn-amal')].find(b=>/^Vidjet qo‘shish/.test(b.textContent)).click()"); await uxla(700); await js("document.querySelector('#galereya [data-b=pochta]').click()"); await uxla(900); teng('galereya namunasi', await js("document.querySelectorAll('#galereya .pochta-xat').length>0"), true); await rasm('p6')
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
