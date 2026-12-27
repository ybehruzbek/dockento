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
  await olcham(1536, 696); await mavzu('dark'); await uxla(700)
  await js(`(async()=>{const q=(p,x)=>chrome.bookmarks.create({parentId:p,...x});await q('1',{title:'GitHub',url:'https://github.com/'});await q('1',{title:'Portfolio',url:'https://portfolio.numbo.uz/'});
   for(const [n,r] of [['Server',[['Dokploy','https://dokploy.com/'],['Cloudflare','https://dash.cloudflare.com/']]],['Ish',[['Upwork','https://upwork.com/'],['Eskiz','https://eskiz.uz/'],['Google Play','https://play.google.com/'],['JTTE','https://example.com/jtte'],['SIMPAT','https://example.org/simpat']]],['Dam olish',[['Yandex Music','https://music.yandex.com/'],['Pinterest','https://pinterest.com/'],['YouTube','https://youtube.com/']]]]){const f=await q('1',{title:n});for(const [title,url] of r)await q(f.id,{title,url})}
   localStorage.removeItem('yv-guruhlar')})()`)
  await yubor('Page.reload', {}, s); await uxla(900)
  L('salom oynasi:', await js("document.querySelector('#oyna').open+' '+document.querySelector('#oyna h2').textContent")); await js("document.querySelector('#oyna form').requestSubmit()"); await uxla(900)
  L('birinchi ochilish:', await tartib()); L('yuklanish ms', await js("Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)"), 'tezlik holati', await js("document.querySelector('.tezlik-karta').dataset.holat"))
  await rasm('d1-tun')
  // Sokin hover (standart): hech biri qimirlamaydi, faqat ustidagisining hoshiyasi chiqadi
  { const [x, y] = await markaz('.guruh:nth-child(3) .ilova:nth-child(4)'); await sich('mouseMoved', x - 60, y); await sich('mouseMoved', x, y); await uxla(450); await rasm('d1-hover')
    const h = await js("(()=>{const e=[...document.querySelectorAll('#dock .ilova')];return [e.filter(x=>x.firstElementChild.style.transform).length,e.filter(x=>getComputedStyle(x,'::before').opacity==='1').length]})()"); L('sokin hover', h, await js("(()=>{const y=document.querySelector('.ilova:hover .yorliq'),c=getComputedStyle(y),r=y.getBoundingClientRect(),d=document.querySelector('#dock').getBoundingClientRect();return [y.textContent,c.opacity,c.display,r.bottom<=d.top,document.elementsFromPoint(r.x+5,r.y+5).slice(0,3).map(e=>e.id||e.className)]})()")); if (h.join() !== '0,1') xato.push('sokin hover')
    await js("localStorage['yv-dock-kattalash']='1'"); await yubor('Page.reload', {}, s); await uxla(900) }
  // Kattalashish
  let [x, y] = await markaz('.guruh:nth-child(3) .ilova:nth-child(4)')
  for (let i = 0; i <= 8; i++) { await sich('mouseMoved', x - 200 + i * 25, y); await uxla(16) } await uxla(450); await rasm('d2-katta')
  L('kattalashish', await js("[...document.querySelectorAll('.plitka')].map(p=>p.style.transform.match(/scale\\(([\\d.]+)/)?.[1]??1).join(' ')"))
  // Sudrash: SIMPAT -> Server boshiga, o‘rtada surat
  ;[x, y] = await markaz('.ilova[aria-label=SIMPAT]'); const [hx, hy] = await markaz('.ilova[aria-label=Dokploy]')
  await sich('mousePressed', x, y, 'left', 1); for (let i = 1; i <= 12; i++) { await sich('mouseMoved', x + (hx - x) * i / 12, y + (hy - y) * i / 12 - Math.sin(i / 12 * 3.14) * 30, 'left', 1); await uxla(16) } await rasm('d3-sudrash')
  await uxla(500); await sich('mouseReleased', hx, hy, 'left', 0); await uxla(800)
  L('sudrashdan keyin:', await tartib(), '| sahifa joyida:', await js('location.pathname'), '| nusxa qoldimi:', await js("document.querySelectorAll('.sudralmoqda').length"))
  // Esc bilan bekor
  ;[x, y] = await markaz('.ilova[aria-label=GitHub]'); await sich('mousePressed', x, y, 'left', 1); await sich('mouseMoved', x + 300, y, 'left', 1); await sich('mouseMoved', x + 330, y, 'left', 1); await yubor('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, s); await sich('mouseReleased', x + 330, y); await uxla(700); L('Esc:', await tartib())
  // “+” ustiga tashlash: yangi guruh
  ;[x, y] = await markaz('.ilova[aria-label=Pinterest]'); const [qx, qy] = await markaz('.qoshish'); await sich('mousePressed', x, y, 'left', 1); for (let i = 1; i <= 10; i++) { await sich('mouseMoved', x + (qx - x) * i / 10, y + (qy - y) * i / 10, 'left', 1); await uxla(16) } await sich('mouseReleased', qx, qy); await uxla(900)
  L('yangi guruh oynasi:', await js("document.querySelector('#oyna').open+' '+document.querySelector('#oyna input')?.value")); await js("document.querySelector('#oyna input').value='Ilhom';document.querySelector('#oyna form').requestSubmit()"); await uxla(500); L(await tartib())
  // Menyu va oyna
  ;[x, y] = await markaz('.ilova[aria-label=Eskiz]'); await sich('mousePressed', x, y, 'right', 2); await sich('mouseReleased', x, y, 'right', 0); await uxla(350); await rasm('d4-menyu'); L('menyu:', await js("document.querySelector('#menyu').innerText.replace(/\\n+/g,' / ')"))
  await js("[...document.querySelectorAll('#menyu button')].at(-1).click()"); await uxla(500); L('o‘chirildi:', await tartib(), '|', await js("document.querySelector('#xabar').innerText.replace(/\\n/g,' ')")); await js("document.querySelector('#xabar button').click()"); await uxla(500); L('qaytdi:', await tartib())
  await js("document.querySelector('.qoshish').click()"); await uxla(350); await js("document.querySelectorAll('#oyna input')[0].value='javascript:alert(1)';document.querySelector('#oyna form').requestSubmit()"); L('noto‘g‘ri manzil:', await js("document.querySelector('#xato').textContent+' '+document.querySelector('#oyna').open")); await rasm('d5-oyna')
  await js("document.querySelectorAll('#oyna input')[0].value='numbo.uz';document.querySelector('#oyna form').requestSubmit()"); await uxla(500); L('qo‘shildi:', await tartib())
  await js("document.querySelector('#maydon').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:700,clientY:60}));[...document.querySelectorAll('#menyu .mn-amal')].find(b=>/^(Vidjet qo‘shish|Add widget)/.test(b.textContent)).click()"); await uxla(400); await js("document.querySelector('#galereya [data-b=kalendar]').click();document.querySelector('.namuna[data-olcham=katta]').click();document.querySelector('.gl-qosh').click()"); await uxla(500); const oy0 = await js("document.querySelector('.kalendar-boshi h2')?.textContent"); await js("document.querySelector('[aria-label=\"Keyingi oy\"]').click()"); await uxla(500); L('oy:', oy0, '->', await js("document.querySelector('.kalendar-boshi h2')?.textContent"))
  await yubor('Page.reload', {}, s); await uxla(800); L('saqlangan:', (await tartib()).length > 50)
  const v1 = await js("[...document.querySelectorAll('#soat .r')].map(r=>r.lastElementChild.textContent).join('')"); await uxla(1100 - Date.now() % 1000); await rasm('d6-raqam'); await uxla(1200); L('soat', v1, '->', await js("[...document.querySelectorAll('#soat .r')].map(r=>r.textContent).join('')"))
  await mavzu('light'); await uxla(300); await js("document.querySelector('#sozla').click()"); await uxla(400); await rasm('d7-kun')
  await olcham(1200, 560); await uxla(300); await rasm('d8-kichik'); L('sig‘ish', await js("JSON.stringify([innerWidth,Math.round(document.querySelector('#dock').getBoundingClientRect().left),Math.round(document.querySelector('#dock').getBoundingClientRect().right),document.querySelector('#dock').style.cssText])"))
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato) }
await yubor('Browser.close').catch(() => {}); process.exit(0)
