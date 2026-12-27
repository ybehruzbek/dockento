# Davom ettirish uchun: loyiha holati (2026-12-27)

Yangi chatda shu faylni o‘qishdan boshlang. Keyin kerak bo‘lsa: `README.md` (o‘rnatish, ishlatish), `vidjetlar/QOIDA.md` (vidjet yozish qoidasi).

## Bu nima

Chrome’ning yangi varaq sahifasi o‘rniga ochiladigan kengaytma: jonli vidjetlar, sekundli katta soat, saytlarning guruhlangan ikki
qatorli Dock’i, orqa fon. Egasi: Behro‘z. Maqsad: **avval o‘zi uchun sozlash, keyin hammaga pulli mahsulot qilib chiqarish.**

- Nomi: **Dockento** (Dock + bento; Behro‘z 2026-12-27 da tanlagan). Oldingi ish nomi “Yangi varaq”: testlar, `yv-` kalitlari va
  `uz.numbo.tezlik` eski nomda qoldi, chunki kalit o‘zgarsa saqlangan guruhlar ko‘rinmay qoladi.
- `dockento.com` va `dockento.app` 2026-12-27 da ro‘yxatda yo‘q edi, hali olinmagan. Tovar belgisi tekshirilmagan (“Docker”ga o‘xshashligi ham).
- Joyi: `E:\dockento`, repo: `ybehruzbek/dockento` (yopiq). 2026-12-27 da portfolio papkasidan ko‘chirilgan.
- Testlari: `tests/`.
- Commit va push `behruzbuilds` hisobidan (shu papkaning git sozlamasida; gh’da u eski `Behruzbek007` nomi bilan turadi).

## Hozir ishlayotgani

- **Vidjetlar:** musiqa (Windows’dagi pleyer: Spotify, YouTube), ob-havo (Open-Meteo), soat, kalendar, internet tezligi. Har biri 2-3 o‘lchamda.
- **Ish stoli:** sudrash (boshqalari chetlanadi), o‘lcham almashtirish, olib tashlash va qaytarish, galereya, klaviatura (Alt + strelka, Delete).
- **Dock:** ikki qator, guruhlar, kattalashish, sudrash, “+” ustiga tashlab yangi guruh, tahrirlash. 60 saytgacha sinalgan.
- **Ko‘rinish:** 3 fon (Shafaq, Okean, Qum; kun va tun), yorug‘/qorong‘i/avto, katta soatni yashirish.
- **Yordamchi dastur** (`yordamchi/`, C#, 16 KB): tezlik va musiqani beradi. Behro‘zning kompyuterida o‘rnatilgan (HKCU yozuvi).
- Oxirgi tekshiruv: 68 test, tsc va eslint xatosiz (`sinov/` da 8 ta ogohlantirish); Chrome’dagi sinovlar xatosiz; mustaqil ko‘rikdagi 12 topilma tuzatilgan.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `sahifa.html/.js`, `boshlash.js`, `uslub.css` | Sahifa, ko‘rinish sozlamasi, umumiy uslub |
| `maydon.js`, `joylash.js` | Vidjetlar ish stoli va joylash hisobi (DOM’siz, testli) |
| `manba.js` | Jonli ma’lumot: soniya, tezlik, musiqa, yordamchi holati; buyruqlar |
| `dock.js`, `saytlar.js` | Dock va guruhlar mantiqi (DOM’siz qismi testli) |
| `soat.js`, `tezlik.js`, `harakat.js`, `oynalar.js`, `umumiy.js` | Katta soat, tezlik matni, prujina va FLIP, menyu va oyna, yordamchilar |
| `vidjetlar/` | Har vidjet `.js` + `.css`; ro‘yxati `royxat.js`, ranglari `asos.css` |
| `yordamchi/` | `Tezlik.cs`, `Musiqa.cs`; `yig.ps1` yig‘adi, `ornat.ps1` Chrome’ga ulaydi |
| `mavzu/` | Chrome paneli uchun ixtiyoriy yorug‘ mavzu |
| `sinov/` | Haqiqiy Chrome’da sinov skriptlari |

Xotira kalitlari (localStorage): `yv-guruhlar`, `yv-vidjetlar`, `yv-fon`, `yv-mavzu`, `yv-katta-soat`, `yv-ob-havo:<lat>,<lon>`.

## Sinash

```bash
cd /e/dockento
npm test && npx tsc && npx eslint .
node sinov/vidjetlar.mjs sinov/natija   # yana: dock, holatlar, soat
```

Sinov skriptlari vaqtinchalik Chrome profilida ishlaydi va suratlarni ko‘rsatilgan papkaga yozadi. Behro‘zning Chrome profiliga tegilmaydi.
Behro‘zning ekrani: 1536×696 (125% masshtab), Chrome qorong‘i mavzuda.

## Behro‘zning didi

- Yoqdi: qalin qora yoki oq qobiqli vidjetlar, bo‘rtgan tugmalar, bitta to‘q sariq aksent, macOS’dagidek silliq harakat, abstrakt fon.
- Yoqmadi: moybo‘yoq va manzara rasmlar, faqat ko‘rish uchun maket. “Real ishlatib ko‘ra olay” deydi.
- Shart: soat raqami almashganda soat joyidan qimirlamasin.
- O‘zi so‘ragan narsalar: ko‘p ishlatadigan saytlar guruhlab, internet tezligi doim ko‘rinib tursin, sekundli soat, kalendar, orqa fon.
- Katta ishda maxsus agentlarni parallel ishga tushirishni o‘zi so‘raydi.

## Tuzoqlar

- DM Sans’da bir xil enli raqam yo‘q (`tabular-nums` ta’sir qilmaydi): har raqamga qat’iy en beriladi.
- Og‘ir WebGL sheyder bu mashinada 20 soniyagacha kompilyatsiya bo‘ladi: naqsh va fonlar tayyor rasm bo‘lsin.
- Kengaytma ID’si `manifest.json` dagi `key` dan chiqadi (`bhofglknnncpohiplciimganepbgcnod`), papka yo‘liga bog‘liq emas. **`key` o‘zgartirilmasin:**
  ID almashsa, guruh va vidjetlar ko‘rinmay qoladi. Papka ko‘chsa faqat `ornat.ps1` qayta yurgiziladi. Do‘konga birinchi yuklashda `key` olib
  tashlanishi kerak bo‘lishi mumkin (tekshirilmagan).
- .NET SDK yo‘q: C# faqat Windows ichidagi `csc.exe` bilan, C# 5 sintaksisida. Yordamchi kodi o‘zgarsa `yig.ps1` alohida yurgiziladi.
- `ornat.ps1` Claude ilovasining ichki qobig‘ida emas, Terminal panelida ishga tushirilsin: ichkarida registr va BLE virtual.
- `document.hidden` da vidjet, soat va yordamchi dastur to‘xtaydi: fondagi varaqda sinab bo‘lmaydi.
- Open-Meteo shahar qidiruvi: “Farg‘ona” topiladi, tutuq belgisisiz yozilsa topilmaydi.

## Sinalmagan yoki chala

- Musiqa vidjetining pauza va o‘tkazish tugmalari Behro‘zning haqiqiy pleyerida bosib ko‘rilmagan (sinov pleyerida oldingi ko‘rinishi ishlagan;
  keyin pauza “almashtir”dan aniq “ijro/pauza” buyrug‘iga o‘zgartirildi).
- `sinov/dock.mjs` yarmida yiqiladi: vidjetga aylantirilgan `#tezlik` elementini qidiradi (ko‘chirishdan oldin ham shunday edi).
- Sensorli ekran va ekran o‘quvchi bilan sinalmagan.
- Dock surilib ketadigan darajada to‘lsa, sayt nomi ustida chiqmaydi.
- Hyper-V tashqi kommutatori yoki PPPoE’da yordamchi “Internet yo‘q” deyishi mumkin.

## Pulli chiqarish: tadqiqot xulosasi (2026-12-27)

- **Raqobat:** Momentum (2 mln foydalanuvchi, yiliga $39.95), Bonjourr (bepul, 4.9), Toby, Infinity, start.me. Musiqa, tezlik va Dock’ni birga
  beradigani topilmadi; bu talab borligini isbotlamaydi.
- **Do‘kon:** ro‘yxatdan o‘tish taxminan $5, O‘zbekiston ro‘yxatda bor. Chrome do‘konining o‘z to‘lov tizimi yo‘q. Maxfiylik siyosati kerak.
- **To‘lov:** Stripe O‘zbekistonda yo‘q. Paddle yoki Polar mos (5% + $0.50). Lemon Squeezy yopilyapti.
- **Yordamchi dastur eng katta to‘siq:** imzosiz bo‘lsa Windows ogohlantiradi; OV sertifikat yiliga taxminan $130-300. Azure imzolash
  xizmati O‘zbekistondan mumkin emas. MSIX yo‘li tekshirilmagan.
- **Litsenziya:** Open-Meteo’ning bepul tarifi pulli mahsulotda mumkin emas (muqobil: WeatherAPI yoki pullik tarif). DM Sans mumkin, litsenziya
  matni ilova qilinadi. Nom va reklamada “macOS”, “Apple” ishlatilmaydi.
- **Tavsiya etilgan yo‘l:** 1) Behro‘z bir hafta o‘zi ishlatadi; 2) tezlik va musiqasiz bepul versiya; 3) talab bo‘lsa pullisi.

## Keyingi qadamlar

1. **Ko‘chirishning oxiri:** eski papka va portfolio’dagi qoldiqlar 2026-12-27 da o‘chirildi. Behro‘z `sinov/natija/kochirish.html` dagi tugmani
   bosib, guruhlari qaytganini tasdiqlagach, `sinov/natija/` dagi zaxira va ko‘chirish sahifasi o‘chiriladi. Ungacha zaxira yagona nusxa.
2. Behro‘z ishlatib topgan kamchiliklar.
3. Chiqarishdan oldin: domen va tovar belgisi, inglizcha tarjima, maxfiylik sahifasi, yordamchisiz rejim (tezlik va musiqa bo‘lmasa ham chiroyli ko‘rinishi).

## Shu suhbatdagi boshqa loyiha

`E:\airpods-app`: AirPods uchun Windows trey ilovasi (zaryad, ulash/uzish, g‘ilof ochilganda oynacha, `Ctrl+Alt+A`, quloqdan olganda pauza).
Ishlaydi va avtomatik ochiladi, git yo‘q. Quloqdan olganda pauza AirPods bilan hali sinalmagan. Batafsil: o‘sha papkadagi `README.md`.
