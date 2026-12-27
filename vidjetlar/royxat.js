import kalendar from './kalendar.js'
import musiqa from './musiqa.js'
import obHavo from './ob-havo.js'
import pochta from './pochta.js'
import soat from './soat.js'
import tezlik from './tezlik.js'
import xarita from './xarita.js'
import { kengaytma } from '../umumiy.js'

// Musiqa va tezlik Windows yordamchisisiz ishlamaydi. Do‘kon versiyasida (dokon.mjs) uning ruxsati yo‘q, vidjetlar ham ko‘rsatilmaydi.
const yordamchili = !kengaytma || kengaytma.runtime.getManifest().permissions.includes('nativeMessaging')

/** Galereyada shu tartibda chiqadi. Yangi vidjet: shu yerga va sahifa.html dagi uslublar ro‘yxatiga qo‘shiladi. */
export const VIDJETLAR = Object.fromEntries([yordamchili && musiqa, obHavo, soat, kalendar, xarita, pochta, yordamchili && tezlik].filter(Boolean).map((v) => [v.id, v]))
