# Dockento

Chrome’ning yangi varaq sahifasi o‘rniga ochiladigan shaxsiy kengaytma: katta soat, kalendar, internet tezligi va guruhlangan
saytlarning ikki qatorli Dock’i. Yig‘ish kerak emas: papka Chrome’ga to‘g‘ridan-to‘g‘ri yuklanadi.

## O‘rnatish

1. Chrome’da `chrome://extensions` ni oching.
2. O‘ng tepadagi ishlab chiquvchi rejimini (Developer mode) yoqing.
3. Chapda chiqqan birinchi tugmani (Load unpacked) bosib, shu `dockento` papkasini tanlang.
4. Yangi varaq ochilganda Chrome so‘rasa, o‘zgarishni saqlashni tanlang.
5. Internet tezligi uchun bir marta:

```powershell
powershell -ExecutionPolicy Bypass -File E:\dockento\yordamchi\ornat.ps1
```

ID `manifest.json` dagi `key` dan chiqadi: papka ko‘chsa ham guruhlar saqlanadi, faqat `ornat.ps1` ni qayta ishga tushiring. Olib tashlash: `olib-tashla.ps1`.

Fayl o‘zgarsa, yangi varaqni qayta ochish kifoya; `manifest.json` o‘zgarsa, kengaytmani qayta yuklang.

## Ishlatish

- Vidjetni sudrang: boshqalari chetlanadi. O‘ng tugma: o‘lchami, rangi, nusxalash, olib tashlash (ustiga borilsa oldindan ko‘rinadi). Ikki marta
  bosish: sozlash oynachasi. Bo‘sh joyda o‘ng tugma: fon, mavzu, vidjet qo‘shish, tartibga solish.
- Klaviatura: vidjet fokusda bo‘lsa Alt + strelkalar suradi, Enter sozlaydi, Delete olib tashlaydi. Ctrl+Z oxirgi o‘zgarishni qaytaradi.
- Musiqa vidjeti Windows’da ijro etilayotgan pleyerni (Spotify, YouTube va boshqalar) ko‘rsatadi va boshqaradi.
- Ob-havo: shahar nomini bosib almashtiriladi. Open-Meteo’ga faqat shahar koordinatasi yoki qidirilgan nom yuboriladi. Shahar tanlanmagan bo‘lsa, vaqt mintaqasidagi shahar olinadi.
- **Chiroqdum** Dock ustida yashaydi. Bosing va yozing: “GitHub’ni och”, “ertaga havo qanaqa”, “musiqani o‘tkaz”, “qorong‘i qil”. O‘ng tugma:
  rangi, uxlatish, yashirish. Buyruqni o‘zi tushunadi: yozganingiz hech qayerga yuborilmaydi.
- Belgini sudrang: guruh ichida yoki guruhlar orasida ko‘chadi. “+” ustiga tashlansa, yangi guruh ochiladi. Esc bekor qiladi.
- Belgida o‘ng tugma: tahrirlash, o‘chirish. Guruh nomini bosing: nomini o‘zgartirish, surish, o‘chirish.
- Birinchi ochilishda tanlaysiz: tayyor saytlar yoki xatcho‘plar paneli (papkalar alohida guruh) va ko‘p kiriladigan saytlar. Chrome
  ruxsatni faqat ikkinchisida so‘raydi. Keyin ham sozlamadan olish mumkin: Dock’da bori takrorlanmaydi.
- O‘ng pastdagi tugma: mavzu, fon va To‘liq yoki Sokin ish stoli. Undan **Sozlamalar**: menyu uslubi, vidjetlar, Dock, Chiroqdum, til, °C/°F,
  12/24 soat, hafta boshi, zaxira.

## Tuzilishi

- `harakat.js`: prujina hisobi va FLIP siljishi. `dock.js`: Dock. `soat.js`: katta soat.
- `maydon.js`: vidjetlar ish stoli, `joylash.js`: joylash hisobi, `manba.js`: jonli ma’lumot. Vidjet yozish qoidasi: `vidjetlar/QOIDA.md`.
- `saytlar.js`: manzil va guruh mantiqi (testlari `tests/yangi-varaq.test.ts`).
- `yordamchi/`: tarmoq hisoblagichi va ijro etilayotgan musiqani o‘qiydigan kichik Windows dasturi (kodi o‘zgarsa `yig.ps1`). Kengaytmaning o‘zi buni qila olmaydi. Faqat varaq
  ko‘rinib turganda ishlaydi, internetga so‘rov yubormaydi.
- `sozlama.js`: vidjet sozlamalari ta’rifi, `vidjet-sozla.js`: undan oynacha chizadi. `sozlamalar.js`: kichik va batafsil Sozlamalar.
- `menyu.js`: o‘ng tugma menyusi, tuzilishi bitta, uslubi uchta (`menyu.css`); ikonkalari `belgilar/` da, o‘zimiz chizganmiz.
- `holat.css`: hover va fokus uslubi. Yangi elementga alohida hover rangi qo‘yilmaydi.
- `chiroqdum/`: `buyruq.js` gapdan buyruq topadi (testli), `tana.js` tanasi va harakati, `chiroqdum.js` xulqi va suhbat pufakchasi, `ranglar.js`.
- `til.js`: tarjimalar. Kodda o‘zbekcha matn kalit bo‘ladi: `t('Saqlash')`; inglizchasi `EN` ga qo‘shilmasa test yiqiladi.
- `zaxira.js`: zaxira faylini yasash va tekshirib o‘qish.
- `dokon.mjs`: `node dokon.mjs` do‘kon versiyasini `dokon/` ga yig‘adi (`key`, yordamchi, musiqa va tezliksiz).
- `mavzu/`: Chrome panellari uchun ixtiyoriy yorug‘ mavzu, xuddi shunday yuklanadi.
- Fon davomi: Sozlamalar → Ko‘rinish → “Mavzu yasash” hozirgi fondan Chrome mavzusini yasaydi, u ham shunday yuklanadi.

Guruhlar va vidjetlar shu kompyuterda, kengaytmaning o‘z xotirasida turadi. Kengaytma o‘chirilsa, ular ham o‘chadi: oldin sozlamadan zaxira oling.
