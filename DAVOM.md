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

- **Vidjetlar:** musiqa (Windows’dagi pleyer: Spotify, YouTube), ob-havo (Open-Meteo), soat, kalendar, internet tezligi, xarita, pochta. Har biri 2-3 o‘lchamda.
- **Ish stoli:** sudrash (boshqalari chetlanadi), o‘lcham almashtirish, olib tashlash va qaytarish, galereya, klaviatura (Alt + strelka, Delete).
- **Dock:** ikki qator, guruhlar, kattalashish, sudrash, “+” ustiga tashlab yangi guruh, tahrirlash. 60 saytgacha sinalgan.
- **Ko‘rinish:** 3 fon (Shafaq, Okean, Qum; kun va tun), yorug‘/qorong‘i/avto, katta soatni yashirish.
- **Yordamchi dastur** (`yordamchi/`, C#, 16 KB): tezlik va musiqani beradi. Behro‘zning kompyuterida o‘rnatilgan (HKCU yozuvi).
- **0.5.0, bepul versiyaning 1-bosqichi (2026-12-27):** inglizcha va o‘zbekcha til, °C/°F, shahar vaqt mintaqasidan, birinchi ochilish oynasi,
  zaxira olish va tiklash, xatcho‘p ruxsati faqat kerakda, `node dokon.mjs` bilan do‘kon versiyasi (musiqa va tezliksiz).
- **0.6.0 (2026-12-27):** Chiroqdum yangi varaqda: yuradi, uxlaydi, silansa kuladi, yozma buyruqlarni bajaradi (AI’siz, ikki tilda), rangi
  almashadi, sozlamadan yashiriladi. Ovoz va mikrofon hali yo‘q.
- **0.7.0 (2026-12-27):** vidjet sozlamalari (5 material, 8 rang, har birining o‘ziniki), yangi menyular, Ctrl+Z, nusxalash, tartibga solish, kichik
  va batafsil Sozlamalar, 12/24 soat, hafta boshi, Sokin ish stoli. Oldingi maketi `4c726ae` commitda.
- **0.8.0 (2026-12-27):** o‘z rasmini fon qilish (6 tagacha), fonni loyqalash va xiralashtirish, ikonka to‘plamini tanlash,
  vidjet va Dock chegarasi (qobiq, burchak, chet chizig‘i), xarita vidjeti, “Vidjet qo‘shish” oynasi, katta soat sozlamalari (5 uslub, o‘lcham, rang va shisha, soniya, sana, joyi).
- **0.9.0 (2026-12-27):** katta soat to‘liq sozlanadi: har qismi alohida (soat, ikki nuqta, daqiqa, soniya, sana), qalinlik, o‘lcham,
  oraliqlar, istalgan rang, oqim, kontur, shisha, nur, soya, ekranning istalgan joyi, 9 tayyor uslub.
  Ob-havo va xarita joyi bitta. **Pochta vidjeti:** hisoblar ikonkasi, yangi xatlar soni, kimdan va mavzusi. Gmail (Google’dagi ish pochtasi ham) o‘zi topiladi, parolsiz;
  boshqa saytlarda son faqat sayt varag‘i ochiq bo‘lsa, varaq nomidan (“(3) Kiruvchi”) o‘qiladi.
  **Mini** o‘lcham (52 px, o‘z qadamida, faqat pochtada): har hisob alohida ikonka, fonsiz; ikonkaning o‘zidan sudraladi. Hisob qo‘shilsa yoki o‘chirilsa ikonkasi ham (`joylash.js`, `miniMoslash`).
- **0.10.0 (2026-12-28):** fon davomi (Chrome paneli uchun xira shisha mavzu), yangi varaqning sokin ochilishi, sayt ikonkalari keshi, shaxsiy nusxada Numbo.
- Oxirgi tekshiruv: 58 test, tsc va eslint xatosiz (`sinov/` da ogohlantirishlar bor); Chrome’dagi sinovlar xatosiz.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `sahifa.html/.js`, `boshlash.js`, `uslub.css` | Sahifa, ko‘rinish sozlamasi, umumiy uslub |
| `maydon.js`, `joylash.js` | Vidjetlar ish stoli va joylash hisobi (DOM’siz, testli) |
| `manba.js` | Jonli ma’lumot: soniya, tezlik, musiqa, yordamchi holati; buyruqlar |
| `dock.js`, `saytlar.js` | Dock va guruhlar mantiqi (DOM’siz qismi testli) |
| `sozlama.js`, `vidjet-sozla.js`, `shaharlar.js` | Vidjet sozlamalari: ta’rifi, oynachasi, soat uchun shaharlar |
| `sozlamalar.js/.css` | Burchakdagi kichik oynacha va batafsil Sozlamalar |
| `fon.js` | Tayyor fonlar va o‘z rasmlari: asli IndexedDB’da, kichik nusxasi localStorage’da (`yv-fonlar`), `boshlash.js` avval shuni ko‘rsatadi |
| `galereya.js/.css`, `vidjetlar/variantlar.js` | Vidjet qo‘shish oynasi va har vidjetning tayyor variantlari. Faqat ochiq bo‘lim ishga tushadi: hammasi birdan qurilsa sekin |
| `vidjetlar/xarita*.js` | Xarita: OpenFreeMap vektor bo‘lagi o‘zimizda chiziladi (`xarita-manba.js` DOM’siz), tayyor surat Cache API’da (`xarita-3`; ko‘rinishi o‘zgarsa raqami oshirilsin) |
| `menyu.js/.css`, `belgilar/`, `holat.css` | Menyu va uch uslubi, ikonkalar, hover va fokus |
| `chiroqdum/` | Yordamchi: buyruq, xulq, ranglar. Kimligi `kim.js` da: shaxsiy nusxada **Numbo** (`numbo.js/.css`), do‘kon versiyasida Chiroqdum (`tana.js`) |
| `til.js`, `_locales/` | Tarjimalar (`t()`), do‘kondagi tavsif |
| `zaxira.js`, `dokon.mjs` | Zaxira fayli; do‘kon versiyasini yig‘ish |
| `soat-sozlama.js`, `soat-panel.js/.css` | Katta soat modeli (DOM’siz, 0.8.0 yozuvini ko‘chiradi, tayyor uslublari) va paneli. Qobig‘i va Ctrl+Z tarixi vidjetlarniki bilan umumiy. Joyga sig‘ishi: `soat.js`, `soatniSigdir` |
| `soat.js`, `tezlik.js`, `harakat.js`, `oynalar.js`, `umumiy.js` | Katta soat, tezlik matni, prujina va FLIP, menyu va oyna, yordamchilar |
| `vidjetlar/` | Har vidjet `.js` + `.css`; ro‘yxati `royxat.js`, ranglari `asos.css` |
| `vidjetlar/pochta*.js`, `xizmat.js`, `sayt-belgisi.js` | Pochta: ro‘yxat va kesh (`pochta-manba.js`), Gmail so‘rovini yuboradigan fon xizmati, sayt ikonkasi (Dock bilan umumiy) |
| `joylashuv.js` | “Joyimni aniqlash”: avval yordamchi (Windows), bo‘lmasa Chrome |
| `yordamchi/` | `Tezlik.cs`, `Musiqa.cs`, `Joy.cs`; `yig.ps1` yig‘adi, `ornat.ps1` Chrome’ga ulaydi |
| `ochilish.js` | Ochilish: hammasi joylashguncha fonning loyqa pardasi turadi, keyin bir marta so‘nadi. Kech qoladigan narsa `kutilsin(vada)` bilan qo‘shiladi (400 ms gacha) |
| `panel.js`, `panel-hisob.js` | “Fon davomi”: fonning tepasidan Chrome mavzusi yasaladi va tanlangan papkaga yoziladi; sahifa tomoni `boshlash.js` (`panelBogla`) |
| `mavzu/` | Chrome paneli uchun ixtiyoriy yorug‘ mavzu |
| `sinov/` | Haqiqiy Chrome’da sinov skriptlari |

Xotira kalitlari (localStorage): `yv-guruhlar`, `yv-vidjetlar`, `yv-fon`, `yv-mavzu`, `yv-katta-soat`, `yv-soat` (katta soat sozlamasi), `yv-pochta` (hisoblar), `yv-pochta-kesh` (xatlar, zaxiraga kirmaydi), `yv-pochta-korildi` (qachon ochilgani), `yv-til`, `yv-birlik`, `yv-standart-shahar`, `yv-salom`
`yv-cd`, `yv-cd-tana`, `yv-cd-chiroq`, `yv-cd-sayr` (Chiroqdum), `yv-numbo`, `yv-numbo-koz`, `yv-menyu`, `yv-rejim`, `yv-format`, `yv-hafta`, `yv-dock`, `yv-dock-kattalash`, `yv-dock-nomlar`, `yv-dock-qobiq`, `yv-dock-burchak`, `yv-dock-hoshiya`, `yv-belgi`, `yv-fonlar`, `yv-fon-loyqa`, `yv-fon-parda`, `yv-panel` (fon davomi), `yv-ikonka` (sayt ikonkalari keshi),
(birinchi oyna hali yopilmagan), `yv-ob-havo:<lat>,<lon>`.

## Sinash

```bash
cd /e/dockento
npm test && npx tsc && npx eslint .
node sinov/vidjetlar.mjs sinov/natija   # yana: dock, holatlar, soat, katta-soat, pochta, ikonka, numbo, menyu, sozlama, bezak, galereya, galereya-korinish
node dokon.mjs && node sinov/dokon.mjs sinov/natija/dokon && node sinov/chiroqdum.mjs sinov/natija/chiroqdum   # do‘kon versiyasi, AQSh foydalanuvchisi ko‘zi bilan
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
- Shisha raqam: `backdrop-filter` matnga ishlamaydi, har raqamga canvas’da niqob yasaladi (`soat.js`, `niqobla`). Yorug‘ mavzuda ataylab to‘qroq.
- `sinov/sozlama.mjs` (“osmon foni”) va `sinov/dokon.mjs` (“Chrome joyi”) tarmoq sekin bo‘lsa yiqiladi: qat’iy vaqt kutadi.
- Og‘ir WebGL sheyder bu mashinada 20 soniyagacha kompilyatsiya bo‘ladi: naqsh va fonlar tayyor rasm bo‘lsin.
- Kengaytma ID’si `manifest.json` dagi `key` dan chiqadi (`bhofglknnncpohiplciimganepbgcnod`), papka yo‘liga bog‘liq emas. **`key` o‘zgartirilmasin:**
  ID almashsa, guruh va vidjetlar ko‘rinmay qoladi. Papka ko‘chsa faqat `ornat.ps1` qayta yurgiziladi. Do‘konga birinchi yuklashda `key` olib
  tashlanishi kerak bo‘lishi mumkin (tekshirilmagan).
- .NET SDK yo‘q: C# faqat Windows ichidagi `csc.exe` bilan, C# 5 sintaksisida. Yordamchi kodi o‘zgarsa `yig.ps1` alohida yurgiziladi.
- `ornat.ps1` Claude ilovasining ichki qobig‘ida emas, Terminal panelida ishga tushirilsin: ichkarida registr va BLE virtual.
- Ochilish: kontentga `opacity` berilmasin, shisha soat va vidjetlar (`backdrop-filter`) shaffofligini yo‘qotadi; ustidagi parda so‘ndiriladi. Yangi modul qo‘shilsa,
  `sahifa.html` dagi `modulepreload` ro‘yxatiga ham yoziladi (test tekshiradi). O‘lchash: `node sinov/ochilish.mjs <papka> [fon.png] [standart] [tun]`, kadrlarini yozadi. Vaqti tarqoq:
  bitta yurgizish 200–650 ms berishi mumkin, xulosa uchun bir necha marta navbatma-navbat o‘lchansin. Og‘ir ish `ochilgach` dan keyin boshlansin (Chiroqdum shunday).
- Fon davomi: Chrome mavzu rasmini oyna tepasidan 16 px surib qo‘yadi (varaqlar ham, panel ham). Panel balandligi `outerHeight - innerHeight` emas: Chrome yangi varaq
  pastiga o‘z qatorini qo‘shadi, shuning uchun sichqoncha hodisasidan o‘lchanadi. Mavzu versiyasi har safar oshsin: Chrome papkada `Cached Theme.pak` saqlaydi.
  Chrome manzil qatorini `toolbar` rangidan ~1.3 kontrastda ushlaydi: qator och chiqishi uchun `toolbar` ham och bo‘lsin (`manzilRangi`).
  Yozuv o‘qilishi uchun rang har nuqtada alohida to‘g‘rilanadi (`tusla`): bir xil oq parda osmonni kulrang qilib qo‘ygan edi. O‘z rasmi bilan sinash: `node sinov/panel.mjs <papka> <rasm.png>`.
  `node sinov/panel.mjs sinov/natija/panel` haqiqiy Chrome oynasini ochadi (headless’da panel chizilmaydi).
- Sayt ikonkasi: Chrome qorong‘i mavzuda bo‘lsa, saytlar oq ikonka beradi (GitHub, ChatGPT) va oq plitkada yo‘qoladi; 16 px lisini esa Chrome kvadratchalab cho‘zadi. Ikkisini `sayt-belgisi.js` (`ikonkaTahlili`) tuzatadi.
- Gmail’ning `fullcount` soni butun kirish qutisidagi hamma o‘qilmagan (Behro‘zda 50 chiqqan). Ikonkada shuning uchun oxirgi ochilgandan keyin kelgani sanaladi (`yangiSoni`).
- Gmail’ning `feed/atom` manzili sahifadan so‘ralmasin: kirilmagan bo‘lsa Chrome parol oynasini ochadi. Fon xizmatidan (`xizmat.js`) so‘raladi.
- Chiroqdumning tanasi SVG emas, SVG’dan chizilgan rasm qatlamlari: SVG filtrlari har kadrda qayta hisoblanib, protsessorni band qilardi.
- Aniq joy: Chrome’ning `navigator.geolocation` usuli bu kompyuterda javobsiz qoladi. Windows goh 1 soniyada 300 m aniqlikda topadi, goh 40 soniyada ham faqat
  200 km xatoli taxmin beradi (atrofda ko‘pincha bitta Wi-Fi ko‘rinadi; `WlanScan` bilan majburlash foydasi isbotlanmadi). 20 km dan qo‘poli saqlanmaydi,
  zaxira yo‘l — Joy maydoniga koordinata yoki xarita havolasi.
- `document.hidden` da vidjet, soat va yordamchi dastur to‘xtaydi: fondagi varaqda sinab bo‘lmaydi.
- Open-Meteo shahar qidiruvi: “Farg‘ona” topiladi, tutuq belgisisiz yozilsa topilmaydi.

## Sinalmagan yoki chala

- Musiqa vidjetining pauza va o‘tkazish tugmalari Behro‘zning haqiqiy pleyerida bosib ko‘rilmagan (sinov pleyerida oldingi ko‘rinishi ishlagan;
  keyin pauza “almashtir”dan aniq “ijro/pauza” buyrug‘iga o‘zgartirildi).
- Chrome’ning xatcho‘p ruxsati oynasi haqiqiy bosish bilan sinalmagan: headless Chrome’da bosib bo‘lmaydi, sinovlar ruxsati bor nusxada yuradi.
- Pochta: Behro‘zning haqiqiy Gmail hisobida soni ko‘rindi (2026-12-27); korporativ saytlarida hali sinalmagan.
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
- **Tavsiya etilgan yo‘l:** **qaror (Behro‘z, 2026-12-27):** bir qismi bepul, keyin pulli qismi (Pro) ham bo‘ladi.
  Avval musiqa va tezliksiz bepul versiya; Pro’ga musiqa, tezlik, qo‘shimcha fonlar taklif qilingan, hali tasdiqlanmagan.

## Kelishilgan qarorlar (premium reja)

- 2026-12-27: asosiy xaridor chet elliklar: inglizcha, dollarda. O‘zbekcha til qo‘shimcha bo‘lib qoladi.
- 2026-12-27: Dockento ham chiroyli ish stoli, ham ichida yashaydigan jonli yordamchi (ikkalasi teng).
- 2026-12-27: qahramon va logo: **Chiroqdum**, “sirli” varianti (C). Dumidagi oy-chiroq holatini bildiradi. Fayllar: `logo/v6-sirli-*.svg`,
  jonli namuna: `logo/jonli.html`. Shakli tasdiqlangan. Logo: `logo/logo.svg` (48 px dan katta), `logo/logo-kichik.svg` (16 va 32 px),
  `logo/logo-dokon.svg` (atrofi bo‘sh, 128 px). Kengaytma ikonkalari `ikonka/` da shulardan chiqarilgan. Bulut, plitka va hayvon variantlari rad etilgan. Foydalanuvchi rangi va qismlarini o‘zgartira olsin.
- Yordamchi rejasi: avval yangi varaqda AI’siz buyruqlar (ob-havo, musiqa, sayt ochish), keyin ixtiyoriy ruxsat bilan hamma saytlarda, erkin
  suhbat Pro’da. Harakat, ovoz va buyruq mantig‘i `E:\portfolio` dagi Numbo’dan olinadi (`components/NumboPet.tsx`, `lib/numbo*.ts`).
- 2026-12-27: vidjetlar birma-bir sozlanadi; menyuning uchala uslubi (Sof, Shisha, Ko‘tarilgan) qoladi, foydalanuvchi tanlaydi. Ikonkalar o‘zimizniki.
- 2026-12-27: sozlamalar ikki bosqichli: burchakdagi tugma kichik oynacha ochadi (mavzu, fon, To‘liq yoki Sokin ish stoli), undan batafsil
  “Sozlamalar” oynasi (8 bo‘lim, chapda yon panel). O‘zgarish darhol qo‘llanadi, “Saqlash” yo‘q.
- 2026-12-27: menyu va Sozlamalar ikonkalari endi menyu uslubiga bog‘liq emas, `yv-belgi` bilan tanlanadi. Behro‘zga to‘ldirilgani yoqmagan: standart — chiziqli.
- 2026-12-27: `ybehruzbek/loyiha-shablon` dan `.claude/` ga agentlar va yoqilgan ko‘nikmalar olindi. Uning `CLAUDE.md`, xotira va ruxsatlari olinmagan (Next.js va Prisma uchun).
- 2026-12-27: yon panelli “Vidjet qo‘shish” oynasi (Sozlamalarga o‘xshash) **rad etildi**. O‘rniga to‘rt ko‘rinish: Tokcha
  (standart), Sahna, Devor, Yon panel. To‘rttasi ham yoqdi va qoladi: Sozlamalar → Vidjetlar → “Qo‘shish oynasi” (`yv-galereya`). Vidjet sudrab ham qo‘yiladi.
- 2026-12-27: vidjet qo‘shish: bir bosish faqat tanlaydi, bosib turish kattalashtiradi, o‘ng tugma kattasini rang va amallar menyusi bilan ochadi. Qo‘shish — tugma, Enter yoki ikki bosish.
- 2026-12-27: hover va fokus uslubi: **Sokin** (`holat.css`). Ko‘k hoshiya yo‘q, element faqat sal yorug‘lashadi, fokusda ingichka chiziq.
  Elementlar orasi keng bo‘lsin: Behro‘zga zich joylashuv yoqmaydi.
- 2026-12-27: katta soat uchun uch variantdan (boyitilgan panel, soatning o‘zida, pastki studiya) **boyitilgan panel** tanlandi. Oraliqlar manfiygacha torayadi.
- 2026-12-27: Dockento avval Behro‘zning o‘zi uchun to‘liq sozlanadi, sotuvga tayyorlash, sayt va sinxronlash keyin.
- 2026-12-27: ob-havo va xarita joyi bitta: biri o‘zgarsa ikkinchisi ergashadi (`joylash.js`, `joyTarqat`). Bir turdan bir nechta bo‘lsa, faqat avval shu joyda
  turganlari. Ob-havoga aniq nuqta emas, ~1 km ga yaxlitlangani beriladi. Xaritadagi ikki tugma faqat sichqoncha ustiga kelganda ko‘rinadi.
- 2026-12-27: pochta Behro‘zga kichik, burchakda va har biri alohida kerak; katta kartadagi bitta ikonka yoqmadi.
- 2026-12-27: Dock’dagi macOS’cha kattalashish yoqmadi: standart hover **Sokin** (`holat.css`), kattalashish sozlamada qoldi.
- 2026-12-27: Chrome’ning tepa paneli uchun faqat rang emas, **fon davomi** tanlandi, ko‘rinishi **xira shisha** (loyqa rasmga chizib qo‘yiladi, jonli emas). Qorong‘i mavzuda to‘q shisha, oq yozuv.
- Kengaytma o‘chirilsa, Chrome sozlamalarini ham o‘chiradi (2026-12-28 da bo‘ldi): tiklash faqat zaxira faylidan.
- 2026-12-28: yangi varaq ochilishi: bo‘laklar birma-bir sakramasin, bitta sokin “loyqadan tiniqqa” o‘tish (200 ms).
- 2026-12-27: do‘konga qo‘yish hozircha to‘xtatib turildi (taklif: avval pochtasiz bepul versiya).
- 2026-12-28: Behro‘zga Chiroqdum kerak emas, o‘z nusxasida **faqat Numbo** (portfoliodagi pet) yashaydi. Do‘kon versiyasida Chiroqdum qoldi (logotip unga qurilgan).
- Hali ochiq: Pro tarkibi, narx, nom (tovar belgisi), Chiroqdumning ismi.

## Keyingi qadamlar

1. **Ko‘chirishning oxiri:** eski papka va portfolio’dagi qoldiqlar 2026-12-27 da o‘chirildi. Behro‘z `sinov/natija/kochirish.html` dagi tugmani
   bosib, guruhlari qaytganini tasdiqlagach, `sinov/natija/` dagi zaxira va ko‘chirish sahifasi o‘chiriladi. Ungacha zaxira yagona nusxa.
2. Behro‘z ishlatib topgan kamchiliklar.
3. Bepul versiyaning 2-bosqichi: maxfiylik sahifasi, do‘kon tavsifi va rasmlari, ZIP, DM Sans litsenziya matni.
4. Behro‘zdan: domen, tovar belgisi, do‘kon hisobi.
5. Pro: to‘lov (Paddle yoki Polar), litsenziya kaliti, yordamchiga imzo, pullik ob-havo manbasi.

## Shu suhbatdagi boshqa loyiha

`E:\airpods-app`: AirPods uchun Windows trey ilovasi (zaryad, ulash/uzish, g‘ilof ochilganda oynacha, `Ctrl+Alt+A`, quloqdan olganda pauza).
Ishlaydi va avtomatik ochiladi, git yo‘q. Quloqdan olganda pauza AirPods bilan hali sinalmagan. Batafsil: o‘sha papkadagi `README.md`.
