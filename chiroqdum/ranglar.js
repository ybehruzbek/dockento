// Chiroqdumning tana va chiroq ranglari: DOM’siz, zaxira tekshiruvi ham shu ro‘yxatdan foydalanadi.
import { t } from '../til.js'

/** Tana: yorug‘, o‘rta va soya rangi. */
export const TANALAR = {
  tun: { nom: t('Tun'), rang: ['#FFF8E6', '#B9DDEF', '#7C82DC'] },
  shaftoli: { nom: t('Shaftoli'), rang: ['#FFF6EA', '#FFD0B8', '#E8718C'] },
  yalpiz: { nom: t('Yalpiz'), rang: ['#F6FFF0', '#B4EBD2', '#3FA79A'] },
  binafsha: { nom: t('Binafsha'), rang: ['#FFF5FF', '#D9C6FF', '#8257DB'] },
  kumush: { nom: t('Kumush'), rang: ['#FFFFFF', '#CDD3DE', '#6C7488'] },
}

/** Numbo’ning ko‘zi: yuqori va pastki rangi. Birinchisi logotipdagi. */
export const KOZLAR = {
  binafsha: { nom: t('Binafsha'), rang: ['#D5D8FF', '#9AA0FF'] },
  yashil: { nom: t('Yashil'), rang: ['#A9F7CF', '#58DBA6'] },
  oltin: { nom: t('Oltin'), rang: ['#FFE0A3', '#F7AE3D'] },
  pushti: { nom: t('Pushti'), rang: ['#FFD0E2', '#FF7FB0'] },
  moviy: { nom: t('Moviy'), rang: ['#CFE9FF', '#5FB6FF'] },
}

/** Chiroq: asosiy rang va nuri. */
export const CHIROQLAR = {
  oltin: { nom: t('Oltin'), rang: ['#FFB02E', '#FFE7A3'] },
  pushti: { nom: t('Pushti'), rang: ['#FF5E9A', '#FFD0E2'] },
  yashil: { nom: t('Yashil'), rang: ['#3ED87C', '#CFFFDD'] },
  moviy: { nom: t('Moviy'), rang: ['#3FA8FF', '#CFE9FF'] },
  olov: { nom: t('Olov'), rang: ['#FF5A3C', '#FFD2BF'] },
}
