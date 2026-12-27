---
name: loyiha-boshlash
description: Shablondan ochilgan yangi loyihani boshlash — foydalanuvchi loyihani aytadi (matn yoki Excel/hujjat bilan), ko'nikma uni o'rganib CLAUDE.md "Loyiha" bo'limini, docs/ dagi tahlil va rejani, loyiha xotirasini yozadi, skelet va yadro (hisob + oltin sinov) dan boshlab bosqichma-bosqich quradi. "/loyiha-boshlash", "yangi loyiha", "shu bo'yicha platforma qilamiz", "loyihani boshlaymiz" deyilganda ishlatiladi.
---

# Yangi loyihani boshlash

Bu ko'nikma `loyiha-shablon` dan ochilgan papkada ishlaydi. Maqsad — foydalanuvchi loyihani aytgan zahoti, avvalgi
loyihalarda sinalgan tartib bilan to'g'ri boshlash. Foydalanuvchi bilan o'zbek lotin alifbosida, qisqa gaplashiladi.

## 0. Tayyorgarlik (savolsiz)
1. `CLAUDE.md` ni o'qi. Xotira indeksida saboqlar ko'rinmasa — `scripts/boshla.sh` ni yurgiz va `xotira/MEMORY.md` ni o'qi.
2. `git status` — papka toza va shablon holatidami (`CLAUDE.md` da `{{...}}` belgilar bor). Allaqachon boshlangan loyiha bo'lsa,
   bu ko'nikmani to'xtat va foydalanuvchiga ayt.

## 1. Loyihani tushunish
1. Foydalanuvchi bergan tavsif va fayllarni o'rgan. Fayl (Excel, Word, PDF, rasm) berilgan bo'lsa:
   - asl nusxani `manba/` ga ko'chir (gitignore'da — haqiqiy ma'lumot git'ga tushmaydi);
   - CHUQUR o'qi: har varaq/bo'lim, formulalar, varaqlar orasidagi bog'lanish, qo'lda kiritilgan joylar, yashirin qoidalar,
     huquqiy asoslar, nazoratlar; faylning o'zidagi xato va kamchiliklarni top (avvalgi loyihada aynan shunday tahlil
     bankka ketgan 2,7 mln so'mlik xatoni ko'rsatgan);
   - natijani `docs/<NOM>-TAHLIL-<YYYY-MM>.md` ga yoz (ism, JShShIR, karta raqami kabi PII YOZILMAYDI — T/r bilan):
     qisqa xulosa, tuzilma va bog'lanish, hisob qoidalari (formulalar), kamchiliklar, modullar, bosqichlar, ochiq savollar.
2. "Oltin sinov" ni aniqla: mavjud hujjatdagi haqiqiy natijalar (masalan, bir oylik jami summalar) — platforma ularni
   tiyinigacha qayta chiqarishi qabul mezoni bo'ladi.
3. Faqat qarorni o'zgartiradigan savollarni ber (AskUserQuestion, 1–4 ta): alohida tizimmi yoki mavjudiga qo'shiladimi,
   rollar, prod qayerda, tashqi integratsiya. Standart javobi bor narsani so'rama (stek, uslub, tekshiruv — CLAUDE.md da).
   Javob kutilayotgan savollar yadro ishini to'xtatmaydi.

## 2. Loyihani yozib qo'yish
1. `CLAUDE.md` dagi `{{...}}` belgilarni to'ldir (nom, maqsad, rollar, stek, spetsifikatsiya hujjati, oltin sinov, port va baza).
   Loyihaga tegishli bo'lmagan qoidalarni o'chirma — faqat zarur bo'lsa loyihaga xos qoida qo'sh.
2. Loyiha xotirasi: `loyiha-<nom>.md` (type: project — nima, nega, qaror, ochiq savollar, oltin sinov raqamlari) va
   `MEMORY.md` boshidagi izoh o'rniga bitta qator.
3. `.claude/launch.json` — dev server (bo'sh port tanla; boshqa loyihalar bilan to'qnashmasin).

## 3. Qurish (CLAUDE.md "Ish tartibi" bo'yicha)
1. **Skelet:** stek (standart Next.js 16 + TS + Prisma 7 + PG17). Kod yozishdan oldin `node_modules/next/dist/docs/` ni o'qi.
   Lokal baza — mavjud PG17 konteynerida alohida baza va foydalanuvchi; `.env` da YANGI tasodifiy kalitlar.
   Infratuzilmani CLAUDE.md "Texnik asos" dagi manbadan o'qib, moslab nusxa ol (noldan yozma). `.env.example` yoz.
2. **Yadro:** domen hisob mantiqi sof funksiyalar (Decimal) + oltin sinov fixture'i (PII'siz) + testlar. Raqamlar tiyinigacha mos
   kelmaguncha UI'ga o'tilmaydi.
3. **Sxema:** 1-bosqich Prisma modellari (savat, shifrlash xaritasi, ruxsat kalitlari bilan).
4. **Dizayn:** `apple-design` + `emil-design-eng` ni yukla; `/maket` da haqiqiy dvigatel bilan ishlaydigan maket ko'rsat,
   foydalanuvchi izohiga qarab takomillashtir. Statik variantlar emas.
5. **Modullar:** bosqichma-bosqich; har bosqichda 2–3 `ishchi` alohida worktree'da (vazifa to'liq matn + mezon + fayllar bilan),
   birlashtirish, brauzerda oqimni sinash, `tekshiruvchi`, tuzatish, versiya (0.1.0 skelet, keyin har bosqich +0.1.0) va commit.
6. Push — faqat foydalanuvchi aytganda.

## 4. Hisobot
Har bosqich oxirida qisqa: nima ishlaydi (oltin sinov raqamlari bilan), testlar soni, ochiq savollar va foydalanuvchi qarori
kerak bo'lgan narsalar. Umumiy yangi saboq chiqsa — `loyiha-shablon` ning `xotira/` papkasiga qo'shishni taklif qil.
