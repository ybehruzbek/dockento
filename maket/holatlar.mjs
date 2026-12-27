// Hover va fokus uslublarini taqqoslash sahifasi: node maket/holatlar.mjs → maket/holatlar.html
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { BOLIM_IKONKA as I } from './ikonka/bolim.js'

const ildiz = join(import.meta.dirname, '..')
const b64 = (f, tur) => `url(data:${tur};base64,${readFileSync(join(ildiz, f)).toString('base64')})`
const css = `@font-face{font-family:"DM Sans";src:${b64('shrift/dm-sans.woff2', 'font/woff2')} format("woff2");font-weight:100 1000}` + readFileSync(join(import.meta.dirname, 'holatlar.css'), 'utf8').replace(/url\((fon\/[\w-]+\.webp)\)/g, (_, f) => b64(f, 'image/webp'))
const USLUB = [
  ['Sokin', 'Rang yo‘q, faqat sal yorug‘roq bo‘ladi. Fokusda ingichka chiziq.', 'Eng xotirjam, uzoq ishlatishga qulay.'],
  ['Ko‘tarilish', 'Element o‘rnidan sal ko‘tariladi va soya tashlaydi.', 'Vidjetlardagi bo‘rtgan tugmalarga mos, tirik his beradi.'],
  ['Nur', 'Iliq nur kursor ortidan yuradi, xuddi Chiroqdumning chirog‘idek.', 'Faqat bizniki. Rangi ko‘p, me’yorida ishlatish kerak.'],
  ['Aniq', 'Keskin: tanlangani to‘liq bo‘yaladi, fokus halqasi ajralib turadi.', 'Eng tez ko‘zga tashlanadi, lekin qattiqroq.'],
  ['Linza', 'Bitta shisha parcha qatordan qatorga sirg‘alib yuradi.', 'Shisha menyu bilan bir xil til, eng silliq harakat.'],
]
const ik = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`
const ustun = ([nom, izoh, xulosa], i) => `<section class="u s${i + 1}"><h2><i>${i + 1}</i>${nom}</h2><p>${izoh}</p>
<div class="yon" role="radiogroup" aria-label="${nom}: ro‘yxat"><div class="linza"></div>${[['yorug', 'Ko‘rinish', 'tanlangan', ''], ['tartib', 'Vidjetlar', 'ustida', 'h'], ['dock', 'Dock', 'fokus', 'f'], ['klaviatura', 'Klaviatura', '', '']].map(([k, n, h, c], j) => `<button type="button" role="radio" aria-checked="${!j}" class="${c}">${ik(k)}${n}<small>${h}</small></button>`).join('')}</div>
<div class="kr" role="radiogroup" aria-label="${nom}: kartochkalar">${[['tanlangan', ''], ['ustida', 'h'], ['fokus', 'f']].map(([n, c], j) => `<button type="button" role="radio" aria-checked="${!j}" aria-label="${n}" class="${c}"><i></i><small>${n}</small></button>`).join('')}</div>
<div class="tg">${[['Oddiy', ''], ['Ustida', 'h'], ['Fokus', 'f']].map(([n, c]) => `<button type="button" class="${c}">${n}</button>`).join('')}</div>
<div class="dk">${[['G', ''], ['Y', 'h'], ['S', 'f'], ['M', '']].map(([n, c]) => `<button type="button" class="${c}">${n}</button>`).join('')}</div>
<input class="mt f" type="text" placeholder="Matn maydoni, fokusda" aria-label="${nom}: matn maydoni" autocomplete="off" spellcheck="false">
<p class="izoh">${xulosa}</p></section>`
writeFileSync(join(import.meta.dirname, 'holatlar.html'), `<!doctype html><html lang="uz" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hover va fokus uslublari</title><style>${css}</style></head><body>
<header><h1>Hover va fokus: 5 uslub</h1><p>Kursorni yuriting, bosing. Fokusni klaviaturada <kbd>Tab</kbd> bilan sinang. Yozilgan holatlar taqqoslash uchun muzlatilgan.</p><button id="holat" type="button">Haqiqiy holatda sinash</button><button id="mavzu" type="button">Yorug‘ mavzu</button></header>
<main>${USLUB.map(ustun).join('')}</main>
<script>
const $=(s)=>document.querySelector(s),$$=(s,j=document)=>[...j.querySelectorAll(s)]
$('#mavzu').onclick=(e)=>{const y=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=y?'light':'dark';e.target.textContent=y?'Qorong‘i mavzu':'Yorug‘ mavzu'}
// Muzlatilgan holatlarni olib tashlab, faqat haqiqiy hover va fokusni qoldiradi.
const muz=$$('.h,.f').map((e)=>[e,e.classList.contains('h')?'h':'f']);let bor=true
$('#holat').onclick=(e)=>{bor=!bor;for(const [x,c] of muz)x.classList.toggle(c,bor);for(const s of $$('main small'))s.style.visibility=bor?'':'hidden';e.target.textContent=bor?'Haqiqiy holatda sinash':'Holatlarni ko‘rsatish'}
for(const g of $$('[role=radiogroup]'))g.addEventListener('click',(e)=>{const b=e.target.closest('[role=radio]');if(b)for(const x of g.children)if(x.matches('[role=radio]'))x.ariaChecked=String(x===b)})
for(const b of $$('.s3 :is(.yon button,.tg button,.mt)'))b.addEventListener('pointermove',(e)=>{const r=b.getBoundingClientRect();b.style.setProperty('--x',e.clientX-r.x+'px');b.style.setProperty('--y',e.clientY-r.y+'px')})
const y=$('.s5 .yon'),l=$('.s5 .linza');for(const b of $$('button',y))b.addEventListener('pointerenter',()=>{l.style.transform='translateY('+b.offsetTop+'px)';l.dataset.bor=''})
y.addEventListener('pointerleave',()=>{delete l.dataset.bor})
</script></body></html>`)
