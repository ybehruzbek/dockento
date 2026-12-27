# Dockento

Loyiha holati, qarorlar va tuzoqlar: `DAVOM.md`. Ishni shuni o‘qishdan boshla.

## Git (faqat shu loyiha uchun)

- Commit va push faqat **`behruzbuilds`** hisobidan. Kompyuterdagi umumiy git va `gh` sozlamasi boshqa hisoblarda turadi, shuning uchun
  to‘g‘ri hisob shu papkaning `.git/config` faylida belgilangan (`user.name`, `user.email`, `credential`). Uni o‘zgartirma.
- Papka qayta klon qilinsa, bu sozlama yo‘qoladi: push’dan oldin `git config user.name` `behruzbuilds` chiqishini tekshir.
- `gh auth` ro‘yxatida bu hisob eski `Behruzbek007` nomi bilan turadi.
- PR ochish kabi `gh` buyruqlari sozlamadagi faol hisobdan ketadi, shuning uchun oldiga shu hisob tokenini qo‘y:
  `GH_TOKEN=$(gh auth token -u Behruzbek007) gh pr create …`
- Push faqat egasi so‘raganda.
