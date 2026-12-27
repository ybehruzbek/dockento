import kalendar from './kalendar.js'
import musiqa from './musiqa.js'
import obHavo from './ob-havo.js'
import soat from './soat.js'
import tezlik from './tezlik.js'

/** Galereyada shu tartibda chiqadi. Yangi vidjet: shu yerga va sahifa.html dagi uslublar ro‘yxatiga qo‘shiladi. */
export const VIDJETLAR = Object.fromEntries([musiqa, obHavo, soat, kalendar, tezlik].map((v) => [v.id, v]))
