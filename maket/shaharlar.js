// Maket uchun qisqa ro‘yxat. Realda soat uchun brauzerning o‘z mintaqalar ro‘yxati, ob-havo uchun hozirgi qidiruv ishlaydi.
export const SHAHARLAR = [
  ['Toshkent', 'Asia/Tashkent', 41.3, 69.24], ['Samarqand', 'Asia/Samarkand', 39.65, 66.96], ['London', 'Europe/London', 51.5, -0.12], ['Parij', 'Europe/Paris', 48.85, 2.35],
  ['Berlin', 'Europe/Berlin', 52.52, 13.4], ['Istanbul', 'Europe/Istanbul', 41, 28.97], ['Moskva', 'Europe/Moscow', 55.75, 37.61], ['Dubay', 'Asia/Dubai', 25.2, 55.27],
  ['Dehli', 'Asia/Kolkata', 28.61, 77.2], ['Singapur', 'Asia/Singapore', 1.35, 103.8], ['Seul', 'Asia/Seoul', 37.56, 126.97], ['Tokio', 'Asia/Tokyo', 35.68, 139.69],
  ['Sidney', 'Australia/Sydney', -33.86, 151.2], ['San-Fransisko', 'America/Los_Angeles', 37.77, -122.41], ['Chikago', 'America/Chicago', 41.87, -87.62], ['Nyu-York', 'America/New_York', 40.71, -74],
].map(([nom, zona, lat, lon]) => ({ nom, zona, lat, lon }))

const olchagich = new Map()
/** Shahar vaqti mahalliy vaqtdan necha daqiqa farq qiladi (yozgi vaqt ham hisobda). */
export function zonaFarqi(zona, d) {
  if (!olchagich.has(zona)) olchagich.set(zona, new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }))
  const q = Object.fromEntries(olchagich.get(zona).formatToParts(d).map((p) => [p.type, +p.value]))
  return Math.round((Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes())) / 60000)
}
export function farqMatni(daq) {
  if (!daq) return 'shu vaqt'
  const a = Math.abs(daq), s = Math.floor(a / 60), m = a % 60
  return `${daq > 0 ? '+' : '−'}${s}${m ? `:${String(m).padStart(2, '0')}` : ''} soat`
}
