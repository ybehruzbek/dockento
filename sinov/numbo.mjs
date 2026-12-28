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
  const teng = (nom, bor, kerak) => { const ha = kerak instanceof RegExp ? kerak.test(bor) : JSON.stringify(bor) === JSON.stringify(kerak); L(ha ? 'OK' : 'XATO', nom, ha ? '' : `${JSON.stringify(bor)} != ${kerak}`); if (!ha) xato.push(nom) }
  const gap = () => js("document.querySelector('.cd-gap').textContent"), holat = () => js("document.querySelector('#chiroqdum')?.dataset.holat")
  const ayt = async (m, ms = 250) => { await js(`(()=>{const f=document.querySelector('.cd-forma');if(f.hidden)document.querySelector('.cd-tugma').click();f.querySelector('input').value=${JSON.stringify(m)};f.requestSubmit()})()`); await uxla(ms); return gap() }
  await olcham(1536, 696); await mavzu('dark'); await uxla(1200); await js("document.querySelector('#oyna').close()"); await uxla(500); await rasm('c1-tinch')
  const joyi = () => js("(()=>{const a=document.querySelector('.cd-tugma').getBoundingClientRect(),d=document.querySelector('#dock').getBoundingClientRect(),m=document.querySelector('main').getBoundingClientRect();return [a.left>=d.left-20&&a.right<=d.right+20,Math.abs(a.bottom-d.top)<22,a.top>m.bottom-30]})()")
  teng('Dock ustida, soatga tegmaydi', await joyi(), [true, true, true])
  await js("document.querySelector('.cd-tugma').click()"); await uxla(500)
  teng('suhbat ochildi', await js("[document.activeElement.matches('.cd-qator input'),document.querySelector('.cd-tugma').ariaExpanded,document.querySelector('#chiroqdum').dataset.holat]"), [true, 'true', 'tingla']); await rasm('c2-suhbat')
  await ayt('ob-havoni ayt', 200); for (let i = 0; i < 120 && /^Qarayapman/.test(await gap()); i++) await uxla(100)
  teng('ob-havo', await ayt('ob-havoni ayt', 900), /^Toshkent: hozir −?\d+°, .+\./); await rasm('c3-havo')
  teng('ertaga', await ayt('ertaga havo qanaqa', 900), /^Ertaga Toshkent: .+ dan .+ gacha$/)
  teng('vaqt', await ayt('soat necha'), /^Soat \d\d:\d\d$/)
  teng('sana', await ayt('bugun qaysi kun'), /^\S+, \d+-[a-z]+$/)
  teng('musiqa javobi', await ayt('musiqani o‘tkaz'), /\S/); L('  javob:', await gap())
  teng('mavzu', [await ayt('yorug‘ qil'), await js("document.documentElement.dataset.theme+localStorage['yv-mavzu']")], ['Tayyor', 'lightlight']); await uxla(300); await rasm('c4-yorug'); await ayt('qorong‘i qil')
  teng('fon', [await ayt('okean foni'), await js('document.documentElement.dataset.fon')], ['Tayyor', 'okean'])
  teng('tushunmadi', await ayt('kecha nima yedim'), /^Tushunmadim/); teng('yo‘q sayt', await ayt('blabla och'), /^Bunday sayt/)
  await js("document.querySelector('.cd-qator input').focus()"); for (const type of ['keyDown', 'keyUp']) await yubor('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, s); await uxla(300)
  teng('Esc', await js("[document.querySelector('.cd-forma').hidden,document.activeElement.className]"), [true, 'cd-tugma'])
  const menyu = async (nom) => { await js("document.querySelector('.cd-tugma').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))"); await uxla(200); if (!nom) return; await js(`[...document.querySelectorAll('#menyu button')].find(b=>b.textContent===${JSON.stringify(nom)}).click()`); await uxla(400) }
  const koz = () => js("getComputedStyle(document.querySelectorAll('#nb-k stop')[1]).stopColor"), yuz = () => js("document.querySelector('#chiroqdum').dataset.yuz")
  teng('Numbo, Chiroqdum emas', await js("[document.querySelector('#chiroqdum').dataset.kim,!!document.querySelector('.nb-shakl svg'),!!document.querySelector('#chiroqdum canvas'),document.querySelector('.cd-tugma').ariaLabel]"), ['numbo', true, false, 'Numbo: gaplashish'])
  await menyu(); await js("document.querySelector('#menyu .mn-rang [data-k=yashil]').dispatchEvent(new PointerEvent('pointerenter'))"); await uxla(700); teng('rang oldindan ko‘rinadi', await koz(), 'rgb(88, 219, 166)')
  await js("document.querySelector('#menyu').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))"); await uxla(700); teng('tanlanmasa qaytadi', await koz(), 'rgb(154, 160, 255)')
  await menyu('Sozlash…'); await rasm('n1-sozlama'); await js("document.querySelector('#oyna-katta [aria-label=\"Ko‘z rangi\"] [data-q=oltin]').click()"); await uxla(700); await js("document.querySelector('#oyna-katta').close()"); teng('rang saqlandi', [await js("localStorage['yv-numbo-koz']"), await koz()], ['oltin', 'rgb(247, 174, 61)'])
  // Ushlash, otish, xafa bo‘lish, silash
  const sichq = (type, x, y, buttons = 0) => yubor('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 }, s)
  const orta = () => js("(()=>{const r=document.querySelector('.nb-shakl svg').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
  const ot = async (dx, dy, n, kut) => { const [x, y] = await orta(); await sichq('mouseMoved', x, y); await sichq('mousePressed', x, y, 1); for (let i = 1; i <= n; i++) { await sichq('mouseMoved', x + dx * i, y + dy * i, 1); await uxla(kut) } }
  const yopiq = () => js("document.querySelector('.cd-forma').hidden")
  await ot(-20, -25, 8, 30); await uxla(300); { const [x, y] = await orta(), d = await js("document.querySelector('#dock').getBoundingClientRect().top"); teng('ushlab yurildi', [y < d - 180, await yuz()], [true, 'hayrat']); await rasm('n2-ushlangan'); const i = await js('innerWidth'); await uxla(200); await sichq('mouseReleased', x, y); await uxla(2600); teng('uyiga qaytdi, suhbat ochilmadi', [(await joyi()).slice(0, 2), await yopiq(), i > 0], [[true, true], true, true]) }
  for (let k = 0; k < 3; k++) { await ot(k % 2 ? 55 : -55, -30, 6, 8); const [x, y] = await orta(); await sichq('mouseReleased', x, y); await uxla(k ? 1900 : 1700); if (!k) { teng('boshi aylandi', await yuz(), 'spiral'); await rasm('n3-spiral') } await uxla(1600) }
  await uxla(1200); teng('uch marta otilsa xafa', await yuz(), 'xafa'); await rasm('n4-xafa')
  { const [x, y] = await orta(); for (let i = 0; i < 40; i++) { await sichq('mouseMoved', x + (i % 2 ? 16 : -16), y); await uxla(12) } await uxla(200); teng('silansa yarashadi', [await yuz(), await gap()], ['xursand', 'Yarashdik!']); await rasm('n5-yarash'); await uxla(2200) }
  // Yuklama: asosiy oqim ulushi
  const yuk = async (ms) => { const o = async () => Object.fromEntries((await yubor('Performance.getMetrics', {}, s)).metrics.map((m) => [m.name, m.value])); const a = await o(); await uxla(ms); const b = await o(); return Math.round(((b.TaskDuration - a.TaskDuration) / (b.Timestamp - a.Timestamp)) * 1000) / 10 }
  await uxla(1500); const tinchYuk = await yuk(3000); await menyu('Uxlatish'); teng('uxladi', await holat(), 'uxla'); await uxla(900); await rasm('c6-uyqu'); const uyquYuk = await yuk(3000)
  await js("document.querySelector('.cd-tugma').click()"); await uxla(200); teng('uyg‘ondi', await holat(), 'salom')
  await menyu('Yashirish'); teng('yashirindi', await js("[!!document.querySelector('#chiroqdum'),localStorage['yv-numbo']]"), [false, '0']); await uxla(300); const yoqYuk = await yuk(3000)
  L('asosiy oqim yuki, %: tinch', tinchYuk, '| uyqu', uyquYuk, '| Numbosiz', yoqYuk)
  await js("document.querySelector('#tez').showPopover();document.querySelector('#tez > p button').click();document.querySelector('[data-b=chiroqdum]').click();document.querySelector('[data-kalit=cd]').click();document.querySelector('#oyna-katta').close()"); await uxla(600); teng('qaytdi', await js("!!document.querySelector('#chiroqdum:not([data-kutish]) .nb-shakl')"), true)
  await olcham(1100, 600); await uxla(500); await rasm('c7-tor'); teng('tor oynada ham', (await joyi()).slice(0, 2), [true, true])
  await olcham(1536, 696); await yubor('Page.reload', {}, s); L('ko‘ringuncha ms:', await js("new Promise(r=>{const f=()=>document.querySelector('#chiroqdum:not([data-kutish])')?r(Math.round(performance.now())):setTimeout(f,5);f()})"))
  await yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s); await uxla(600); const t1 = await js("document.querySelector('#chiroqdum').style.transform"); await uxla(900); teng('harakat kamaytirilganda joyida', await js("document.querySelector('#chiroqdum').style.transform"), t1)
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
