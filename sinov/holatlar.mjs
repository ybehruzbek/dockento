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
  for (const m of ['Page', 'Runtime', 'Log']) await yubor(m + '.enable', {}, s)
  const olcham = (width, height, deviceScaleFactor = 1.25) => yubor('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }, s)
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const rasm = async (n) => writeFileSync(join(papka, n + '.png'), Buffer.from((await yubor('Page.captureScreenshot', { format: 'png' }, s)).data, 'base64'))
  const sich = (type, x, y, button = 'left', buttons = 0) => yubor('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : button, buttons, clickCount: type === 'mouseMoved' ? 0 : 1 }, s)
  const mavzu = (value) => yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }, s)
  const markaz = async (sel) => JSON.parse(await js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()`))
  const tartib = () => js("[...document.querySelectorAll('.guruh')].map(g=>g.querySelector('.nomi').textContent+': '+[...g.querySelectorAll('.ilova')].map(a=>a.ariaLabel).join(',')).join(' | ')")

  const V=()=>js('JSON.stringify([...document.querySelectorAll("#maydon .vidjet-qobiq")].map(e=>[e.ariaLabel.split(" ")[0],e.dataset.olcham[0],e.hidden?"-":e.offsetLeft+","+e.offsetTop].join(" ")))')
  const kl=async(key,vk,modifiers=0)=>{await yubor('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode:vk,modifiers},s);await yubor('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,windowsVirtualKeyCode:vk,modifiers},s)}
  await olcham(1536,696); await mavzu('dark'); await uxla(3000); await js('document.querySelector("#oyna").close()'); await uxla(300); L(await V()); await rasm('v1')
  // Klaviatura: kalendarni chapga o‘tkazish
  await js('document.querySelector("[aria-label^=Kalendar]").focus()'); for(let i=0;i<9;i++){await kl('ArrowLeft',37,1);await uxla(60)} await uxla(500); L('klaviatura:', await V(), '| fokus', await js('document.activeElement.ariaLabel'))
  await kl('Delete',46); await uxla(300); L('Delete:', await V(), '| fokus', await js('document.activeElement.textContent')); await js('document.activeElement.click()'); await uxla(500); L('qaytdi:', await V(), '| fokus', await js('document.activeElement.ariaLabel'))
  // Sudrash paytida Delete, keyin Esc
  let [x,y]=JSON.parse(await js('(()=>{const r=document.querySelector("[aria-label^=Soat]").getBoundingClientRect();return JSON.stringify([r.x+80,r.y+150])})()'))
  await sich('mousePressed',x,y,'left',1); await sich('mouseMoved',x-60,y+30,'left',1); await kl('Delete',46); await sich('mouseMoved',x-90,y+40,'left',1); await kl('Escape',27); await sich('mouseReleased',x-90,y+40); await uxla(500); L('sudrab Delete+Esc:', (JSON.parse(await V())).length)
  // Menyu ochiq, boshqa varaq vidjetni o‘chiradi
  await js('document.querySelector("[aria-label^=Ob]").dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:200,clientY:300}))'); await uxla(150)
  const b=await yubor('Target.createTarget',{url:await js('location.origin')+'/sahifa.html',background:true}); const s2=(await yubor('Target.attachToTarget',{targetId:b.targetId,flatten:true})).sessionId; await uxla(900)
  await yubor('Runtime.evaluate',{expression:'localStorage["yv-vidjetlar"]=JSON.stringify(JSON.parse(localStorage["yv-vidjetlar"]).filter(v=>v.tur!=="ob-havo"))'},s2); await uxla(500); L('menyu yopildi:', !(await js('document.querySelector("#menyu").matches(":popover-open")')), await V())
  // To‘lib qolgan ish stoli
  await js('document.querySelector("#maydon").dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:700,clientY:60}));[...document.querySelectorAll("#menyu .mn-amal")].find(b=>/^(Vidjet qo‘shish|Add widget)/.test(b.textContent)).click()'); await uxla(900); for(let k=0;k<4;k++){ if(await js('document.querySelector("#galereya").open')){await js('document.querySelector(".namuna[data-olcham=katta]").click();document.querySelector(".gl-qosh").click()')} else {await js('document.querySelector("#maydon").dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:700,clientY:60}));[...document.querySelectorAll("#menyu .mn-amal")].find(b=>/^(Vidjet qo‘shish|Add widget)/.test(b.textContent)).click()')} await uxla(500)} L('joy yo‘q:', await js('document.querySelector(".galereya-xabar")?.textContent')); await rasm('v2')
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato) }
await yubor('Browser.close').catch(() => {}); process.exit(0)
