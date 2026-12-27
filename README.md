# Yangi varaq

Chrome’ning yangi varaq sahifasi o‘rniga ochiladigan shaxsiy kengaytma: katta soat, kalendar, internet tezligi va guruhlangan
saytlarning ikki qatorli Dock’i. Yig‘ish kerak emas: papka Chrome’ga to‘g‘ridan-to‘g‘ri yuklanadi.

## O‘rnatish

1. Chrome’da `chrome://extensions` ni oching.
2. O‘ng tepadagi ishlab chiquvchi rejimini (Developer mode) yoqing.
3. Chapda chiqqan birinchi tugmani (Load unpacked) bosib, shu `yangi-varaq` papkasini tanlang.
4. Yangi varaq ochilganda Chrome so‘rasa, o‘zgarishni saqlashni tanlang.
5. Internet tezligi uchun bir marta:

```powershell
powershell -ExecutionPolicy Bypass -File E:\yangi-varaq\yordamchi\ornat.ps1
```

ID `manifest.json` dagi `key` dan chiqadi: papka ko‘chsa ham guruhlar saqlanadi, faqat `ornat.ps1` ni qayta ishga tushiring. Olib tashlash: `olib-tashla.ps1`.

Fayl o‘zgarsa, yangi varaqni qayta ochish kifoya; `manifest.json` o‘zgarsa, kengaytmani qayta yuklang.

## Ishlatish

- Vidjetni sudrang: boshqalari chetlanadi. O‘ng tugma: o‘lchami yoki olib tashlash. Bo‘sh joyda o‘ng tugma: vidjet qo‘shish.
- Klaviatura: vidjet fokusda bo‘lsa Alt + strelkalar suradi, Delete olib tashlaydi.
- Musiqa vidjeti Windows’da ijro etilayotgan pleyerni (Spotify, YouTube va boshqalar) ko‘rsatadi va boshqaradi.
- Ob-havo: shahar nomini bosib almashtiriladi. Open-Meteo’ga faqat tanlangan shahar koordinatasi yuboriladi.
- Belgini sudrang: guruh ichida yoki guruhlar orasida ko‘chadi. “+” ustiga tashlansa, yangi guruh ochiladi. Esc bekor qiladi.
- Belgida o‘ng tugma: tahrirlash, o‘chirish. Guruh nomini bosing: nomini o‘zgartirish, surish, o‘chirish.
- Birinchi ochilishda guruhlar xatcho‘plar paneli (papkalar alohida guruh) va ko‘p kiriladigan saytlardan yig‘iladi. Keyin
  xatcho‘plarga bog‘liq emas.
- Fon va mavzu: o‘ng pastdagi tugma.

## Tuzilishi

- `harakat.js`: prujina hisobi va FLIP siljishi. `dock.js`: Dock. `soat.js`: katta soat.
- `maydon.js`: vidjetlar ish stoli, `joylash.js`: joylash hisobi, `manba.js`: jonli ma’lumot. Vidjet yozish qoidasi: `vidjetlar/QOIDA.md`.
- `saytlar.js`: manzil va guruh mantiqi (testlari `tests/yangi-varaq.test.ts`).
- `yordamchi/`: tarmoq hisoblagichi va ijro etilayotgan musiqani o‘qiydigan kichik Windows dasturi (kodi o‘zgarsa `yig.ps1`). Kengaytmaning o‘zi buni qila olmaydi. Faqat varaq
  ko‘rinib turganda ishlaydi, internetga so‘rov yubormaydi.
- `mavzu/`: Chrome panellari uchun ixtiyoriy yorug‘ mavzu, xuddi shunday yuklanadi.

Guruhlar va vidjetlar shu kompyuterda, kengaytmaning o‘z xotirasida turadi. Kengaytma o‘chirilsa, ular ham o‘chadi.
