import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
// DIQQAT: Chrome oynasi ekranda bir necha soniyaga ochiladi, chunki tepa panel headless rejimda chizilmaydi. Profili vaqtinchalik.
// Chrome’da haqiqiy sinov: node sinov/<nom>.mjs <suratlar uchun bo‘sh papka>
const papka = resolve(process.argv[2]), t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--remote-debugging-pipe', '--enable-unsafe-extension-debugging', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'yv-sinov-'))}`, '--no-first-run', '--start-maximized', '--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
let id = 0, buf = ''; const kut = new Map(), xato = []
c.stdio[4].on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const k = kut.get(m.id); if (k) { kut.delete(m.id); m.error ? k[1](new Error(JSON.stringify(m.error))) : k[0](m.result) } else if (m.method === 'Runtime.exceptionThrown') xato.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') xato.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) } })
const yubor = (method, params = {}, sessionId) => new Promise((a, b) => { kut.set(++id, [a, b]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0') })
const uxla = (ms) => new Promise((r) => setTimeout(r, ms))
setTimeout(() => { L('VAQT TUGADI', xato); c.kill(); process.exit(1) }, 110000)
try {
  await yubor('Extensions.loadUnpacked', { path: resolve(import.meta.dirname, '..') })
  let s
  const och = async () => { const { targetId } = await yubor('Target.createTarget', { url: 'chrome://newtab/' }); s = (await yubor('Target.attachToTarget', { targetId, flatten: true })).sessionId; for (const m of ['Page', 'Runtime', 'Log']) await yubor(m + '.enable', {}, s); await uxla(1500) }
  const js = async (expression) => { const r = await yubor('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const teng = (nom, bor, kerak) => { const ha = JSON.stringify(bor) === JSON.stringify(kerak); L(ha ? 'OK' : 'XATO', nom, ha ? '' : `${JSON.stringify(bor)} != ${JSON.stringify(kerak)}`); if (!ha) xato.push(nom) }
  await och(); for (let i = 0; i < 50 && !await js("document.querySelector('#oyna').open"); i++) await uxla(100); await js("document.querySelector('#oyna').close()"); await uxla(600)
  // O‘z rasmi: yarmi oq bulut, yarmi to‘q osmon — yozuv uchun eng noqulayi
  // Uchinchi argument — tekshiriladigan haqiqiy fon rasmi (ixtiyoriy)
  const ozi = process.argv[3] && `data:image/png;base64,${readFileSync(process.argv[3]).toString('base64')}`
  const rasmId = ozi ? await js(`(async()=>{const {rasmQosh}=await import('./fon.js');return (await rasmQosh(await (await fetch(${JSON.stringify(ozi)})).blob())).id})()`) : await js("(async()=>{const c=new OffscreenCanvas(1600,1000),g=c.getContext('2d');g.fillStyle='#0b4a5e';g.fillRect(0,0,1600,1000);for(let i=0;i<60;i++){g.fillStyle='rgba(250,252,252,.5)';g.beginPath();g.arc((i*137)%800,(i*71)%500,90+(i*13)%80,0,7);g.fill()}const {rasmQosh}=await import('./fon.js');return (await rasmQosh(await c.convertToBlob({type:'image/png'}))).id})()")
  for (const [nom, fon, mavzu, qoshimcha] of [['rasm', rasmId, 'light', ''], ['rasm-tun', rasmId, 'dark', ''], ['okean', 'okean', 'light', ''], ['shafaq', 'shafaq', 'dark', ''], ['loyqa', 'qum', 'light', "localStorage['yv-fon-loyqa']='yengil';localStorage['yv-fon-parda']='yengil';"]]) {
    // Xabar qatori yopilgan yangi varaq; papka o‘rnida brauzerning ichki ombori: oynasini skript bosa olmaydi.
    await js(`localStorage['yv-fon']='${fon}';localStorage['yv-mavzu']='${mavzu}';${qoshimcha}localStorage.removeItem('yv-panel')`); await yubor('Page.reload', {}, s); await yubor('Page.bringToFront', {}, s); await uxla(1500)
    await js("window.showDirectoryPicker=()=>navigator.storage.getDirectory()"); await js("document.querySelector('#sozla').click();document.querySelector('#tez > p button').click()"); await uxla(400)
    // Haqiqiy bosish: panel balandligi sichqoncha hodisasidan olinadi
    { const [x, y] = await js("(()=>{const b=[...document.querySelectorAll('#oyna-katta .kt-tugma')].find(b=>b.textContent==='Mavzu yasash');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); for (const [type, buttons] of [['mouseMoved', 0], ['mousePressed', 1], ['mouseReleased', 0]]) await yubor('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: 1 }, s) }
    { const t = Date.now(); while (Date.now() - t < 12000 && !await js("document.querySelector('#oyna').open")) await uxla(100); L('yasash ms', Date.now() - t, 'panel', await js('panelBoyi')); if (!await js("document.querySelector('#oyna').open")) L('to‘xtadi:', await js("JSON.stringify({xabar:document.querySelector('#xabar').textContent,ow:outerWidth,iw:innerWidth,oh:outerHeight,ih:innerHeight,aw:screen.availWidth,sozlama:document.querySelector('#oyna-katta').open,ko:document.visibilityState,fokus:document.hasFocus(),el:document.activeElement.outerHTML.slice(0,90)})"), xato) }
    teng(`${nom}: yasaldi`, await js("[document.querySelector('#oyna').open,document.documentElement.hasAttribute('data-panel')]"), [true, true])
    const fayllar = await js("(async()=>{const d=await(await navigator.storage.getDirectory()).getDirectoryHandle('dockento-panel'),o={};for await(const[n,f]of d.entries()){const b=new Uint8Array(await(await f.getFile()).arrayBuffer());let t='';for(let i=0;i<b.length;i+=9000)t+=String.fromCharCode(...b.subarray(i,i+9000));o[n]=btoa(t)}return o})()")
    const joy = join(papka, `mavzu-${nom}`); mkdirSync(joy, { recursive: true }); for (const [n, b] of Object.entries(fayllar)) writeFileSync(join(joy, n), Buffer.from(b, 'base64'))
    teng(`${nom}: fayllar`, Object.keys(fayllar).sort(), ['manifest.json', 'oyna.png', 'panel.png'])
    await yubor('Extensions.loadUnpacked', { path: joy }); await uxla(900); await och(); await js("localStorage['yv-rejim']='toliq'"); await uxla(1200)
    L(await js("JSON.stringify({ulangan:document.documentElement.hasAttribute('data-panel'),panel:getComputedStyle(document.documentElement).getPropertyValue('--panel'),iz:panelIzi()})"), execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(import.meta.dirname, 'oyna-rasmi.ps1'), '-qism', String(c.pid), '-fayl', join(papka, `${nom}.png`)]).toString().trim())
  }
  // Fon almashsa ulanish uziladi, qaytsa ulanadi
  teng('boshqa fonda uziladi', await js("(async()=>{const d=document.documentElement,k=()=>new Promise(r=>setTimeout(r,60)),o=[d.hasAttribute('data-panel')],f=d.dataset.fon;d.dataset.fon='okean';await k();o.push(d.hasAttribute('data-panel'));d.dataset.fon=f;await k();o.push(d.hasAttribute('data-panel'));return o})()"), [true, false, true])
  L('xatolar:', xato.length ? xato : 'yo‘q')
} catch (x) { L('XATO', x.message, xato); xato.push(x.message) }
await yubor('Browser.close').catch(() => {}); process.exit(xato.length ? 1 : 0)
