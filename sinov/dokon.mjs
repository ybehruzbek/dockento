import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
// Do‘kon versiyasi, chet ellik yangi foydalanuvchi ko‘zi bilan. Avval: node dokon.mjs
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2]), t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', '--window-size=1536,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map(), xato = []
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } else if (m.method === 'Runtime.exceptionThrown') xato.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') xato.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) } })
const yubor = (method, params = {}, sessionId) => new Promise((a, b) => { kut.set(++id, [a, b]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0') })
const uxla = (ms) => new Promise((r) => setTimeout(r, ms))
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 55000)
try {
  L('id', (await yubor('Extensions.loadUnpacked', { path: resolve(import.meta.dirname, '../dokon') })).id)
  const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' })
  const { sessionId: s } = await yubor('Target.attachToTarget', { targetId, flatten: true })
  for (const m of ['Page', 'Runtime', 'Log']) await yubor(m + '.enable', {}, s)
  const olcham = (width, height, deviceScaleFactor = 1.25) => yubor('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }, s)
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const rasm = async (n) => writeFileSync(join(papka, n + '.png'), Buffer.from((await yubor('Page.captureScreenshot', { format: 'png' }, s)).data, 'base64'))
  const mavzu = (value) => yubor('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }, s)
  const kut2 = async (ifoda, ms = 8000) => { for (let i = 0; i < ms / 100; i++) { if (await js(ifoda)) return true; await uxla(100) } return false }
  const teng = (nom, bor, kerak) => { const ha = JSON.stringify(bor) === JSON.stringify(kerak); L(ha ? 'OK' : 'XATO', nom, ha ? '' : `${JSON.stringify(bor)} != ${JSON.stringify(kerak)}`); if (!ha) xato.push(nom) }
  await olcham(1536, 696); await mavzu('dark')
  await yubor('Emulation.setTimezoneOverride', { timezoneId: 'America/New_York' }, s); await yubor('Emulation.setLocaleOverride', { locale: 'en-US' }, s)
  await kut2("document.querySelector('#chiroqdum:not([data-kutish])')") // sahifa yozib bo‘lgach tozalanadi, aks holda guruhlar qayta paydo bo‘ladi
  await js('localStorage.clear()'); await yubor('Page.reload', {}, s); await uxla(1200)
  teng('til', await js('document.documentElement.lang'), 'en')
  teng('salom', await js("document.querySelector('#oyna').open+document.querySelector('#oyna h2').textContent"), 'trueWelcome to Dockento')
  await kut2("document.querySelector('.ob-havo-harorat')"); await rasm('k1-salom')
  teng('vidjetlar', await js("[...document.querySelectorAll('#maydon .vidjet-qobiq')].map(e=>e.ariaLabel)"), ['Weather widget', 'Calendar widget', 'Clock widget'])
  teng('shahar', await js("document.querySelector('.ob-havo-shahar span').textContent"), 'New York')
  // Til almashsa oyna qayta chiqadi va tayyor guruhlar tarjima bo‘ladi
  await js("document.querySelector('#oyna [data-q=uz]').click()"); await uxla(1200)
  teng('o‘zbekcha', await js("document.querySelector('#oyna').open+' '+document.querySelector('.nomi').textContent"), 'true Kundalik')
  await js("document.querySelector('#oyna [data-q=en]').click()"); await uxla(1200); await js("document.querySelector('#oyna .tugmalar button').click()"); await uxla(400)
  teng('guruhlar', await js("[...document.querySelectorAll('.nomi')].map(e=>e.textContent)"), ['Everyday', 'Leisure'])
  await yubor('Page.reload', {}, s); await uxla(1200); teng('oyna qayta chiqmaydi', await js("document.querySelector('#oyna').open"), false); await rasm('k2-bosh')
  // Birlik
  const h = () => js("parseInt(document.querySelector('.ob-havo-harorat').textContent.replace('−','-'))")
  await kut2("document.querySelector('.ob-havo-harorat')"); await js("document.querySelector('#tez').showPopover();document.querySelector('#tez > p button').click();document.querySelector('[data-b=mintaqa]').click()"); await uxla(300); teng('birlik F', await js("document.querySelector('#oyna-katta [aria-label=Temperature] [aria-checked=true]').dataset.q"), 'f'); teng('AQSh: 12 soat, yakshanba', await js("['Time','Week starts on'].map(n=>[...document.querySelectorAll('#oyna-katta [role=radiogroup]')].find(e=>e.ariaLabel===n).querySelector('[aria-checked=true]').dataset.q)"), ['h12', 'ya'])
  const f = await h(); await rasm('k3-sozlama'); await js("document.querySelector('#oyna-katta [aria-label=Temperature] [data-q=c]').click()"); await uxla(200); const c1 = await h(); teng(`F ${f} -> C ${c1}`, Math.abs(f - (c1 * 1.8 + 32)) < 2, true)
  // Uch xonali harorat (Arizona yozi) sig‘adi
  await js("(()=>{const k=Object.keys(localStorage).find(x=>x.startsWith('yv-ob-havo:')),z=JSON.parse(localStorage[k]);z.javob.current.temperature_2m=43;for(const a of ['temperature_2m_max','temperature_2m_min'])z.javob.daily[a]=z.javob.daily[a].map(()=>43);localStorage[k]=JSON.stringify(z);localStorage['yv-birlik']='f'})()")
  await yubor('Page.reload', {}, s); await uxla(1200); L('o‘ngi:', await js("JSON.stringify({karta:document.querySelector('#maydon .ob-havo-karta').getBoundingClientRect().right,belgi:document.querySelector('#maydon .ob-havo-qator .ob-havo-belgi').getBoundingClientRect().right,kunlar:document.querySelector('#maydon .ob-havo-kunlar li').getBoundingClientRect().left})")); teng('109° sig‘adi', await js("(()=>{const q=(x)=>document.querySelector('#maydon '+x).getBoundingClientRect(),k=q('.ob-havo-karta'),kunlar=[...document.querySelectorAll('#maydon .ob-havo-kunlar li')].map(e=>e.getBoundingClientRect()),matn=[...document.querySelectorAll('#maydon .ob-havo-karta :is(p,b,.ob-havo-min,.ob-havo-kun)')].map(e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect()}).filter(r=>r.width);return document.querySelector('#maydon .ob-havo-harorat').textContent+(matn.length>8&&matn.every(r=>r.left>=k.left&&r.right<=k.right)&&q('.ob-havo-qator .ob-havo-belgi').right<=Math.min(...kunlar.map(r=>r.left)))})()"), '109°true'); await rasm('k6-issiq')
  // Zaxira: olish, buzish, tiklash
  await js("window.__blob=null;URL.createObjectURL=(b)=>{window.__blob=b;return '#'};HTMLAnchorElement.prototype.click=()=>{};document.querySelector('#tez').showPopover();document.querySelector('#tez > p button').click();document.querySelector('[data-b=malumot]').click();[...document.querySelectorAll('.kt-tugma')].find(b=>b.textContent==='Back up').click()")
  const matn = await js('window.__blob.text()'); teng('zaxira', Object.keys(JSON.parse(matn).malumot).includes('yv-guruhlar'), true)
  const ber = (m) => js(`(()=>{const d=new DataTransfer();d.items.add(new File([${JSON.stringify(m)}],'z.json'));const i=document.querySelector('#zaxira-fayl');i.files=d.files;i.dispatchEvent(new Event('change'))})()`)
  await ber('{"a":1}'); await uxla(300); teng('begona fayl', await js("document.querySelector('#xabar').textContent"), 'This file is not a Dockento backup')
  await js("localStorage.setItem('yv-guruhlar','[]')"); await yubor('Page.reload', {}, s); await uxla(900); teng('bo‘shatildi', await js("document.querySelectorAll('.ilova').length"), 0)
  await ber(matn); await uxla(400); await rasm('k4-tiklash'); await js("document.querySelector('#oyna form').requestSubmit()"); await uxla(1200); teng('tiklandi', await js("document.querySelectorAll('.ilova').length"), 8)
  await js("document.querySelector('#maydon').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:700,clientY:60}));[...document.querySelectorAll('#menyu .mn-amal')].find(b=>/^(Vidjet qo‘shish|Add widget)/.test(b.textContent)).click()"); await uxla(1500); teng('galereya', await js("[...document.querySelectorAll('#galereya [role=tab] span')].map(e=>e.textContent)"), ['Weather', 'Clock', 'Calendar', 'Map', 'Mail']); await rasm('k5-galereya')
  // Yordamchisiz joy Chrome’dan olinadi
  await yubor('Emulation.setGeolocationOverride', { latitude: 39.6542, longitude: 66.9597, accuracy: 40 }, s); await yubor('Browser.grantPermissions', { permissions: ['geolocation'] })
  await js("document.querySelector('#galereya [data-b=xarita]').click();document.querySelector('.namuna[data-olcham=orta]').click();document.querySelector('.gl-qosh').click()"); await uxla(600); await js("document.querySelector('#maydon .xarita-topish').click()")
  const xj = () => js("JSON.parse(localStorage['yv-vidjetlar']).find(v=>v.tur==='xarita')?.sozlama.shahar"); for (let i = 0; i < 150 && !await xj(); i++) await uxla(100); await uxla(500); { const j = await xj(); teng('Chrome joyi', [j?.lat, j?.lon, j?.aniq, /^Samar/.test(j?.nom), await js("document.querySelector('#xabar').textContent")], [39.6542, 66.9597, true, true, 'Found you, within about 40 m']) } await uxla(1500); await rasm('k6-joy')
  teng('o‘zbekcha qoldiq', await js("(document.body.innerText.match(/[^\\n]*(‘|qo|sh lar|Yangi)[^\\n]*/g)??[]).filter(x=>!x.includes('O‘zbekcha'))"), [])
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
