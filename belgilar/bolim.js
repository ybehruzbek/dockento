// Sozlamalar bo‘limlari uchun qo‘shimcha belgilar: «shisha» to‘plami qoidasida (quyuq asosiy shakl va shaffof ikkinchi qavat).
import { IKONKA as SHISHA } from './shisha.js'

const Q = (ichi) => `<g fill="currentColor" stroke="none" fill-rule="evenodd">${ichi}</g>`
const xira = (ichi) => `<g style="opacity:var(--shisha-ik2,.42)">${ichi}</g>`

export const BOLIM_IKONKA = {
  ...SHISHA,
  avto: Q(xira('<circle cx="12" cy="12" r="9"/>') + '<path d="M12 3a9 9 0 0 1 0 18Z"/>'),
  dock: Q(xira('<path d="M6.2 3h11.600A3.200 3.200 0 0 1 21 6.200v3.600A3.200 3.200 0 0 1 17.800 13H6.200A3.200 3.200 0 0 1 3 9.800V6.200A3.200 3.200 0 0 1 6.200 3Z"/>') + '<path d="M6.200 14.600h11.600a3.200 3.200 0 0 1 0 6.400H6.200a3.200 3.200 0 0 1 0-6.400Zm.6 2.100a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200Zm5.200 0a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200Zm5.200 0a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200Z"/>'),
  malumot: Q(xira('<path d="M3.400 9.200h17.200v8.600A3.200 3.200 0 0 1 17.400 21H6.600a3.200 3.200 0 0 1-3.200-3.200Z"/>') + '<path d="M5.200 3h13.600A2.200 2.200 0 0 1 21 5.200v1.600A2.200 2.200 0 0 1 18.800 9H5.200A2.200 2.200 0 0 1 3 6.800V5.200A2.200 2.200 0 0 1 5.200 3ZM10 12h4a1.300 1.300 0 0 1 0 2.600h-4A1.300 1.300 0 0 1 10 12Z"/>'),
  klaviatura: Q(xira('<path d="M5.800 5h12.400A3.800 3.800 0 0 1 22 8.800v6.400a3.800 3.800 0 0 1-3.800 3.800H5.800A3.800 3.800 0 0 1 2 15.200V8.800A3.800 3.800 0 0 1 5.800 5Z"/>') + '<circle cx="6.700" cy="9.500" r="1.350"/><circle cx="12" cy="9.500" r="1.350"/><circle cx="17.300" cy="9.500" r="1.350"/><path d="M8.300 13.200h7.400a1.350 1.350 0 0 1 0 2.700H8.300a1.350 1.350 0 0 1 0-2.700Z"/>'),
  haqida: Q(xira('<circle cx="12" cy="12" r="9.200"/>') + '<circle cx="12" cy="7.700" r="1.500"/><path d="M12 10.600c.75 0 1.350.6 1.350 1.350v4.300a1.350 1.350 0 0 1-2.700 0v-4.300c0-.75.6-1.350 1.350-1.350Z"/>'),
}
