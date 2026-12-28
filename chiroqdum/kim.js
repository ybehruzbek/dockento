// Dock ustida kim yashaydi. Behro‘zning o‘z nusxasida Numbo (portfoliodagi pet), do‘kon versiyasida Chiroqdum: logotip va brend unga qurilgan.
// Farqi bitta joydan bilinadi: do‘kon versiyasida Windows yordamchisining ruxsati yo‘q (dokon.mjs).
import { t } from '../til.js'
import { kengaytma } from '../umumiy.js'

export const numbomi = !kengaytma || kengaytma.runtime.getManifest().permissions.includes('nativeMessaging')
/** kalit — ko‘rinsinmi; eni, markaz — tanasi, px; baland — pufakcha Dock’dan qancha balandda. */
export const PET = numbomi
  ? { nom: 'Numbo', kalit: 'yv-numbo', eni: 84, markaz: 40, baland: 88 }
  : { nom: t('Chiroqdum'), kalit: 'yv-cd', eni: 128, markaz: 48.75, baland: 104 }
