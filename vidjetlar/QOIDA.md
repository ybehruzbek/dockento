# Vidjet qoidasi

Har vidjet ikki fayl: `vidjetlar/<id>.js` va `vidjetlar/<id>.css`. Yig‘uvchi yo‘q: brauzer ES moduli, tashqi kutubxonasiz.

## Modul

```js
export default {
  id: 'musiqa',                       // fayl nomi bilan bir xil
  nom: 'Musiqa',                      // galereyada chiqadi
  olchamlar: ['orta', 'kichik'],      // birinchisi standart
  boshla(joy, muhit) {                // joy — bo‘sh <div class="vidjet-ichi">, to‘liq o‘lchamda
    // DOM’ni yaratadi va jonlantiradi
    return () => { /* hamma taymer, obuna va animatsiyani to‘xtatadi */ }
  },
}
```

`muhit`:

- `olcham`: `'kichik' | 'orta' | 'katta'`. O‘lcham o‘zgarsa vidjet to‘xtatilib, qaytadan boshlanadi.
- `sozlama`: shu nusxaning sozlamalari, yetishmagani asl qiymat bilan to‘ldirilgan (`../sozlama.js` dagi `toliq`); `sozlamaQoy(kalit, qiymat)`
  saqlaydi, qayta boshlamaydi.
- `kuzat(manba, fn)`: jonli ma’lumotga obuna, bekor qiluvchi funksiya qaytaradi. Oxirgi qiymat bo‘lsa darhol chaqiradi.
  - `'soniya'`: `Date`, har soniya boshida. Varaq yashirin bo‘lsa kelmaydi, qaytganda darhol keladi.
  - `'tezlik'`: `{ past, yuqori, ulangan }`, bayt/s, har soniya.
  - `'musiqa'`: `null` (hech narsa ijro etilmayapti) yoki `{ nom, ijrochi, albom, rasm, ijroda, joy, davomi, vaqt, tezlik, mumkin: { otish, keyingi, oldingi } }`.
    `joy`, `davomi` soniyada; `vaqt` — `joy` o‘lchangan payt (`Date.now()`); `rasm` — `data:` URL yoki `null`.
  - `'yordamchi'`: `'bor' | 'yoq' | 'kutilmoqda'`: Windows yordamchi dasturi holati.
- `buyruq(nom, qiymat)`: `'ijro'` (`true` — ijro, `false` — pauza), `'keyingi'`, `'oldingi'`, `'otish'` (soniya).

## Sozlama qo‘shish

`../sozlama.js` dagi `TARIF` ga bitta qator: kalit, nom, tur (`tanlov`, `ochirgich`, `shahar`), kerak bo‘lsa `shart`. Oynacha, saqlash, zaxira va
Ctrl+Z o‘zi ishlaydi. Qiymati qobiqda `data-s-<kalit>` atributi bo‘lib turadi: ish CSS bilan bitsa, kalit `../maydon.js` dagi `FAQAT_USLUB` ga
qo‘shiladi va vidjet qayta boshlanmaydi. Aks holda vidjet yangi sozlama bilan qayta boshlanadi.

Material va rang hammada bor (`asos.css`): rang faqat `--v-*` o‘zgaruvchilaridan olinsa, vidjet hamma materialda o‘zi to‘g‘ri chiqadi.

## O‘lcham

Katak 76px, oraliq 12px. `kichik` 164×164, `orta` 340×164, `katta` 340×340. `mini` 52×52 (faqat pochta): o‘z qadamida, oralig‘i ham 12px. Vidjet shu qutini to‘ldiradi, o‘zi kattalashmaydi.
Burchak: tashqi `--r` (standart 34px), qobiq `--q` (10px), ichki karta `calc(var(--r) - var(--q))`. Ikkalasini foydalanuvchi o‘zgartiradi:
karta `inset:var(--q)` va `border:calc(10px - var(--q)) solid transparent` bilan yoziladi, shunda ichidagi yozuv joyidan qimirlamaydi.

## Uslub

Umumiy o‘zgaruvchilar `vidjetlar/asos.css` da: `--v-tashqi`, `--v-ichki`, `--v-ink`, `--v-soft`, `--v-muted`, `--v-chiziq`, `--v-tugma`,
`--v-tugma-teskari`, `--v-teskari-ink`, `--v-aksent`, `--v-yashil`. Rang faqat shulardan; qattiq rang faqat rasmga o‘xshash bezakda.
Yorug‘ va qorong‘i ko‘rinish `light-dark()` bilan o‘zi almashadi. Hamma sinf vidjet id’si bilan boshlanadi: `.musiqa-nom`.

Referens uslubi: qalin qora yoki oq qobiq, ichida yumshoq gradientli karta, bosiladigandek bo‘rtgan yumaloq tugmalar, bitta
to‘q sariq aksent, yirik zich raqamlar.

## Animatsiya

- Faqat `transform`, `opacity`, `filter`. Prujina: `../harakat.js` dan `JONLI`, `SILLIQ` (WAAPI parametrlari), `qadam` (rAF uchun).
- Bosish javobi darhol (`:active`, 100-140ms). Chiqish kirishdan tez. `ease-in` ishlatilmaydi.
- Doimiy `requestAnimationFrame` faqat haqiqatan uzluksiz harakat bo‘lsa; varaq yashirin bo‘lsa to‘xtaydi.
- `prefers-reduced-motion` da harakat o‘rniga birdan yoki xiralashib almashadi (`harakatsiz()`).
- Raqam almashganda joylashuv siljimaydi: raqamlarga qat’iy en (DM Sans’da bir xil enli raqam yo‘q).

## Boshqa

- Matn faqat `textContent` orqali (`../umumiy.js` dagi `yarat`): qo‘shiq nomi begona ma’lumot.
- Brauzerning o‘z elementi ko‘rinmasin (select, range, scrollbar). Slayder: `role="slider"`, strelkalar bilan.
- Bo‘sh holat bo‘lsin: ma’lumot yo‘q, internet yo‘q, dastur o‘rnatilmagan.
- Yozuv o‘zbek lotinida, `‘` belgisi bilan. Izoh NEGA ekanini aytadi. Kirill yo‘q.
- Galereyadagi ko‘rinishlari `variantlar.js` ga yoziladi, ikonkasi `../belgilar/bolim.js` ga.
