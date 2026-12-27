import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { ruxsatliNusxa } from './nusxa.mjs'
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2]), t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', '--window-size=1536,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map(), xato = []
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } else if (m.method === 'Runtime.exceptionThrown') xato.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') xato.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) } })
const yubor = (method, params = {}, sessionId) => new Promise((a, b) => { kut.set(++id, [a, b]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0') })
const uxla = (ms) => new Promise((r) => setTimeout(r, ms))
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 55000)
try {
  L('id', (await yubor('Extensions.loadUnpacked', { path: ruxsatliNusxa() })).id)
  const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' })
  const { sessionId: s } = await yubor('Target.attachToTarget', { targetId, flatten: true })
  for (const m of ['Page', 'Runtime', 'Log']) await yubor(m + '.enable', {}, s)
  const olcham = (width, height, deviceScaleFactor = 1.25) => yubor('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }, s)
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const rasm = async (n) => writeFileSync(join(papka, n + '.png'), Buffer.from((await yubor('Page.captureScreenshot', { format: 'png' }, s)).data, 'base64'))
  const sich = (type, x, y, button = 'left', buttons = 0) => yubor('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : button, buttons, clickCount: type === 'mouseMoved' ? 0 : 1 }, s)
  const mavzu = (value) => yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }, s)
  const markaz = async (sel) => JSON.parse(await js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()`))
  const tartib = () => js("[...document.querySelectorAll('.guruh')].map(g=>g.querySelector('.nomi').textContent+': '+[...g.querySelectorAll('.ilova')].map(a=>a.ariaLabel).join(',')).join(' | ')")

  const V=()=>js('JSON.stringify([...document.querySelectorAll("#maydon .vidjet-qobiq")].map(e=>[e.ariaLabel.split(" ")[0],e.dataset.olcham,e.hidden?"yashirin":e.offsetLeft+","+e.offsetTop,e.innerText.replace(/\\s+/g," ").slice(0,60)]))')
  const ustma=()=>js('(()=>{const r=[...document.querySelectorAll("#maydon .vidjet-qobiq:not([hidden])")].map(e=>e.getBoundingClientRect());r.push(document.querySelector("#dock").getBoundingClientRect());if(!document.querySelector("main").hidden)r.push(document.querySelector("main").getBoundingClientRect());return r.some((a,i)=>r.some((b,k)=>k>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1))})()')
  await olcham(1536,696); await mavzu('dark'); await uxla(600)
  await js(`(async()=>{const q=(p,x)=>chrome.bookmarks.create({parentId:p,...x});for(const [n,r] of [['Server',['dokploy.com','dash.cloudflare.com','github.com']],['Ish',['upwork.com','eskiz.uz','play.google.com','behance.net']],['Dam olish',['music.yandex.com','pinterest.com']]]){const f=await q('1',{title:n});for(const u of r)await q(f.id,{title:'',url:'https://'+u+'/'})}localStorage.removeItem('yv-guruhlar')})()`)
  await yubor('Page.reload',{},s); await uxla(900); await js("document.querySelector('#oyna form').requestSubmit()"); await uxla(2500)
  L(await V()); L('ustma-ust:', await ustma(),'| ms', await js('Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd)')); await rasm('w1-tun')
  let [x,y]=JSON.parse(await js('(()=>{const e=[...document.querySelectorAll("#maydon .vidjet-qobiq")][2].getBoundingClientRect();return JSON.stringify([e.x+20,e.y+12])})()'))
  await sich('mousePressed',x,y,'left',1); for(let i=1;i<=14;i++){await sich('mouseMoved',x-1150*i/14,y+20,'left',1);await uxla(16)} await uxla(200); await rasm('w2-sudrash'); await sich('mouseReleased',x-1150,y+20); await uxla(700); L('sudralgach:', await V()); L('ustma-ust:', await ustma(), 'soya:', await js('document.querySelector(".joy-soyasi").hidden'))
  await js('document.querySelector("#maydon").dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:700,clientY:60}));[...document.querySelectorAll("#menyu .mn-amal")].find(b=>/^(Vidjet qo‘shish|Add widget)/.test(b.textContent)).click()'); await uxla(1800); await rasm('w3-galereya')
  L('namunalar', await js('document.querySelectorAll(".namuna").length')); await js('document.querySelector("#galereya [data-b=tezlik]").click();[...document.querySelectorAll(".namuna")].at(-1).click();document.querySelector(".gl-qosh").click()'); await uxla(700); L('qo‘shilgach:', (JSON.parse(await V())).length,'ustma-ust:', await ustma(),'|', await js('document.querySelector("#xabar").innerText'))
  await js('document.querySelector("#tez").showPopover();document.querySelector("#tez > p button").click();document.querySelector("[data-b=korinish]").click();document.querySelector("[data-kalit=soat]").click();document.querySelector("#oyna-katta").close()'); await uxla(600); L('soatsiz ustma-ust:', await ustma()); await js('document.querySelector("#galereya").open&&document.querySelector("#galereya").close()'); await rasm('w4-soatsiz'); await js('document.querySelector("#tez").showPopover();document.querySelector("#tez > p button").click();document.querySelector("[data-b=korinish]").click();document.querySelector("[data-kalit=soat]").click();document.querySelector("#oyna-katta").close()')
  await mavzu('light'); await uxla(700); await rasm('w5-kun'); await olcham(1100,600); await uxla(700); L('tor oyna:', await V(), await ustma()); await olcham(1536,696); await uxla(600); L('qaytgach yashirin:', (await V()).includes('yashirin'))
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato) }
await yubor('Browser.close').catch(() => {}); process.exit(0)
