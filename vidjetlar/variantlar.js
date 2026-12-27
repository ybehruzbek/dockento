// Galereyada har vidjetning tayyor ko‘rinishlari: [o‘lcham, nomi, sozlama]. Qo‘shilgach hammasi baribir sozlanadi (sozlama.js).
import { t } from '../til.js'

export const VARIANTLAR = {
  musiqa: [['kichik', t('Muqova'), {}], ['orta', t('To‘lqin'), {}], ['orta', t('Oddiy chiziq'), { chiziq: 'oddiy' }], ['orta', t('Shisha'), { material: 'shisha' }], ['katta', t('Katta muqova'), {}], ['katta', t('Muqova rangida'), { muqova: true, chiziq: 'oddiy' }]],
  'ob-havo': [['kichik', t('Oddiy'), {}], ['kichik', t('Osmon'), { fon: 'osmon' }], ['orta', t('Oddiy'), {}], ['orta', t('Osmon'), { fon: 'osmon' }], ['katta', t('To‘liq prognoz'), {}], ['katta', t('Osmon'), { fon: 'osmon' }], ['katta', t('Kunlik'), { prognoz: 'kunlik' }]],
  soat: [['kichik', t('Milli'), {}], ['kichik', t('Raqamli'), { turi: 'raqam' }], ['kichik', t('Rangli'), { turi: 'raqam', material: 'rangli', rang: 'binafsha' }], ['katta', t('Klassik'), {}], ['katta', t('Rim raqamli'), { sonlar: 'rim', shula: 'oq' }], ['katta', t('Raqamsiz'), { sonlar: 'yoq', shula: 'aksent' }], ['katta', t('Raqamli'), { turi: 'raqam' }]],
  kalendar: [['kichik', t('Sana'), { tarkib: 'sana' }], ['kichik', t('Hafta bilan'), { tarkib: 'hafta' }], ['kichik', t('Rangli'), { tarkib: 'sana', material: 'rangli', rang: 'qizil' }], ['katta', t('Oylik'), {}], ['katta', t('Hafta raqamli'), { raqam: true, shakl: 'kvadrat' }], ['katta', t('Halqali'), { shakl: 'halqa', rang: 'kok' }]],
  tezlik: [['kichik', t('Halqa'), {}], ['kichik', t('Faqat yuklash'), { yuborish: false, rang: 'kok' }], ['orta', t('Grafik'), {}], ['orta', 'Mbit/s', { birlik: 'bit', rang: 'moviy' }]],
  pochta: [['mini', t('Alohida ikonka'), { fon: false }], ['mini', t('Fonli ikonka'), { fon: true }], ['kichik', t('Ikonkalar'), {}], ['orta', t('Xatlar bilan'), {}], ['orta', t('Faqat soni'), { xatlar: false }], ['orta', t('Shisha'), { material: 'shisha' }], ['katta', t('Katta ro‘yxat'), {}]],
  xarita: [['kichik', t('Yalpiz'), { uslub: 'yalpiz' }], ['kichik', t('Tun'), { uslub: 'tun' }], ['orta', t('Yalpiz'), { uslub: 'yalpiz' }], ['orta', t('Qumrang'), { uslub: 'qumrang', rang: 'sariq' }], ['katta', t('Yalpiz'), { uslub: 'yalpiz' }], ['katta', t('Tun'), { uslub: 'tun' }], ['katta', t('Kulrang'), { uslub: 'kulrang', rang: 'qizil' }], ['katta', t('Ko‘chalar'), { uslub: 'qumrang', yaqinlik: 'yaqin', rang: 'sariq' }]],
}
