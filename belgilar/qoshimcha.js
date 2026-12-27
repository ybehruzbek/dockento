// To‘plamlarda yo‘q belgilar: surish strelkalari va guruh. Har biri o‘z to‘plamining qoidasida chizilgan.
const chiziq = (ichi) => `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" style="stroke-width:var(--ikonka-q,1.65)">${ichi}</g>`
const quyuq = (ichi) => `<g fill="currentColor" stroke="none" fill-rule="evenodd">${ichi}</g>`
const xira = (ichi) => `<g style="opacity:var(--shisha-ik2,.42)">${ichi}</g>`
const yoy = (d, q) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${q}" stroke-linecap="round" stroke-linejoin="round"/>`
const CHAPGA = 'M19 12H5.500M11 6.500 5.500 12l5.500 5.500', ONGGA = 'M5 12h13.500M13 6.500l5.500 5.500-5.500 5.500'
const KICHIK_CHAPGA = 'M15.800 12H8.700M11.600 8.700 8.300 12l3.300 3.300', KICHIK_ONGGA = 'M8.200 12h7.100M12.400 8.700l3.300 3.300-3.300 3.300'
const doira = '<circle cx="12" cy="12" r="9.200"/>', quti = 'M7.200 4.300h9.600a4 4 0 0 1 4 4v7.400a4 4 0 0 1-4 4H7.200a4 4 0 0 1-4-4V8.300a4 4 0 0 1 4-4Z'

export const QOSHIMCHA = {
  sof: { chapga: chiziq(`<path d="${CHAPGA}"/>`), ongga: chiziq(`<path d="${ONGGA}"/>`), guruh: chiziq(`<path d="${quti}"/><rect x="6.700" y="8" width="4" height="4" rx="1.300"/><rect x="13.300" y="8" width="4" height="4" rx="1.300"/><path d="M7 15.700h10"/>`) },
  shisha: { chapga: quyuq(xira(doira)) + yoy(KICHIK_CHAPGA, 2.4), ongga: quyuq(xira(doira)) + yoy(KICHIK_ONGGA, 2.4), guruh: quyuq(`${xira(`<path d="${quti}"/>`)}<rect x="6.300" y="8.200" width="5" height="7.600" rx="1.900"/><rect x="12.700" y="8.200" width="5" height="7.600" rx="1.900"/>`) },
  lift: { chapga: yoy(CHAPGA, 2.667), ongga: yoy(ONGGA, 2.667), guruh: quyuq(`<path d="${quti}M7.900 8.200a1.600 1.600 0 0 0-1.600 1.600v4.400a1.600 1.600 0 0 0 3.200 0V9.800a1.600 1.600 0 0 0-1.600-1.600Zm8.200 0a1.600 1.600 0 0 0-1.600 1.600v4.400a1.600 1.600 0 0 0 3.200 0V9.800a1.600 1.600 0 0 0-1.600-1.600Z"/>`) },
}
