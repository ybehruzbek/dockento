// Maketni bitta mustaqil faylga yig‘adi: node maket/yig.mjs → maket/vidjetlar.html
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { BOLIM_IKONKA } from './ikonka/bolim.js'
const bu = import.meta.dirname, ildiz = join(bu, '..'), o = (f) => readFileSync(join(ildiz, f), 'utf8')
const js = (await build({ entryPoints: [join(bu, 'ishga.js')], bundle: true, format: 'iife', write: false, charset: 'utf8', target: 'chrome123' })).outputFiles[0].text
const b64 = (f, tur) => `url(data:${tur};base64,${readFileSync(join(ildiz, f)).toString('base64')})`
const css = ['uslub.css', ...['asos', 'musiqa', 'ob-havo', 'soat', 'kalendar', 'tezlik'].map((n) => `vidjetlar/${n}.css`), 'maket/maket.css', 'maket/menyu.css', 'maket/sozlamalar.css', 'maket/holat.css'].map(o).join('\n')
  .replace(/url\(shrift\/dm-sans\.woff2\)/, b64('shrift/dm-sans.woff2', 'font/woff2')).replace(/url\((fon\/[\w-]+\.webp)\)/g, (_, f) => b64(f, 'image/webp'))
writeFileSync(join(bu, 'vidjetlar.html'), `<!doctype html>
<html lang="uz" data-fon="shafaq" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vidjet sozlamalari: maket</title><style>${css}</style></head><body>
<div id="maydon"><div id="parda"></div></div><div id="vaqt-joyi"><div id="katta"></div></div><div id="dock" aria-hidden="true">${[...'GYSMCRW'].map((x, i) => `<b data-nom="${['Gmail', 'YouTube', 'Spotify', 'Maps', 'Calendar', 'Reddit', 'Wikipedia'][i]}">${x}</b>`).join('')}</div>
<div id="maket-izoh">Maket. O‘ng tugma: menyu. Ikki marta bosish: sozlash.<button id="m-asl" type="button">Boshidan</button></div>
<button id="sozla" type="button" popovertarget="tez" aria-label="Sozlamalar"><svg class="mn-ik" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${BOLIM_IKONKA.sozlash}</svg></button>
<div id="tez" popover role="dialog" aria-label="Tez sozlamalar"></div><dialog id="oyna-katta" aria-label="Sozlamalar"></dialog><div id="logo-manba" hidden>${o('logo/logo.svg')}</div>
<div id="sozlagich" role="dialog" aria-labelledby="sz-sarlavha" tabindex="-1" hidden></div><button id="cd" type="button" aria-label="Chiroqdum">${o('chiroqdum/tana.svg')}</button><div id="mn" role="menu" tabindex="-1" hidden></div><div id="xabar" role="status"></div>
<script>{const x=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>x.get(k)??null,setItem:(k,v)=>x.set(k,String(v)),removeItem:k=>x.delete(k)}})}</script>
<script>${js.replaceAll('</script', '<\\/script')}</script></body></html>`)
