import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buyruqniTop } from '../chiroqdum/buyruq.js'

const SAYTLAR = [['GitHub', 'https://github.com/'], ['Google', 'https://www.google.com/'], ['Google Drive', 'https://drive.google.com/'], ['Pochta', 'https://mail.yandex.ru/'], ['X', 'https://x.com/']].map(([nom, url]) => ({ nom, url }))
const b = (m: string) => { const x = buyruqniTop(m, SAYTLAR); return x && [x.tur, x.amal ?? x.qiymat ?? x.nom ?? x.ertaga].filter((v) => v !== undefined).join(':') }

test('chiroqdum: sayt ochish', () => {
  for (const [m, k] of [
    ['GitHub’ni och', 'ochish:GitHub'], ['github ni och', 'ochish:GitHub'], ['open github', 'ochish:GitHub'], ['github', 'ochish:GitHub'],
    ['google drive ni och', 'ochish:Google Drive'], ['Open Google', 'ochish:Google'], ['yandexni och', 'ochish:Pochta'],
    ['numbo.uz ni och', 'ochish:numbo.uz'], ['go to news.ycombinator.com.', 'ochish:news.ycombinator.com'], ['blablani och', 'topilmadi'], ['javascript:alert(1) och', 'topilmadi'],
  ]) assert.equal(b(m), k, m)
})

test('chiroqdum: ob-havo, vaqt va sana', () => {
  for (const [m, k] of [
    ['ob-havoni ayt', 'havo:false'], ['Ertaga yomg‘ir yog‘adimi?', 'havo:true'], ['how’s the weather tomorrow', 'havo:true'], ['bugun sovuqmi', 'havo:false'], ['havo ochiqmi', 'havo:false'],
    ['soat necha', 'vaqt'], ['what time is it?', 'vaqt'], ['bugun qaysi kun', 'sana'], ['what’s the date', 'sana'],
  ]) assert.equal(b(m), k, m)
})

test('chiroqdum: musiqa', () => {
  for (const [m, k] of [
    ['musiqani o‘tkaz', 'musiqa:keyingi'], ["musiqani o'tkazib yubor", 'musiqa:keyingi'], ['next song', 'musiqa:keyingi'], ['oldingi qo‘shiq', 'musiqa:oldingi'],
    ['musiqani to‘xtat', 'musiqa:pauza'], ['musiqani o‘chir', 'musiqa:pauza'], ['pause', 'musiqa:pauza'], ['musiqa qo‘y', 'musiqa:ijro'], ['play', 'musiqa:ijro'], ['qanaqa qo‘shiq bu', 'musiqa:nima'],
  ]) assert.equal(b(m), k, m)
})

test('chiroqdum: ko‘rinish, o‘zi va tushunarsiz gap', () => {
  for (const [m, k] of [
    ['qorong‘i qil', 'mavzu:dark'], ['light mode', 'mavzu:light'], ['okean foni', 'fon:okean'], ['vidjet qo‘sh', 'vidjet'],
    ['uxla', 'ozi:uxla'], ['uyg‘on', 'ozi:uygon'], ['raqsga tush', 'ozi:raqs'], ['rangingni o‘zgartir', 'ozi:rang'], ['salom', 'ozi:salom'], ['yordam', 'ozi:yordam'],
    ['kecha nima yedim', 'tushunmadi'], ['...', null], ['', null],
  ] as const) assert.equal(b(m), k, m)
})
