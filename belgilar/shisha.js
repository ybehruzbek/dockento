// Dockento belgilari, «shisha» to‘plami. 24×24, ikki qavat: quyuq asosiy shakl va shaffof ikkinchi qavat (--shisha-ik2, odatda .42).
// Har bir belgi o‘z fill/stroke qiymatini o‘zi beradi, shuning uchun sahifadagi umumiy svg uslubi unga ta’sir qilmaydi.
const Q = (ichi) => `<g fill="currentColor" stroke="none" fill-rule="evenodd">${ichi}</g>`
const S = (ichi) => `<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ichi}</g>`
const xira = (ichi) => `<g style="opacity:var(--shisha-ik2,.42)">${ichi}</g>`
const uch = (d) => `<path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`
// Chiroqdumning boshi: quloqlari bor, pastga og‘ir. Ko‘zlar teshik.
const BOSH = 'M2.6 14.6V8.7c0-1.7 1.9-2.5 3.1-1.4l1.7 1.5c.7-.2 1.4-.3 2.1-.3s1.4.1 2.1.3l1.7-1.5c1.2-1.1 3.1-.3 3.1 1.4v5.9c0 4-2.9 6.6-6.9 6.6s-6.9-2.6-6.9-6.6Z'

export const IKONKA = {
  'sozlash': Q(xira('<path d="M6.5 3.6h11a3.7 3.7 0 0 1 0 7.4h-11a3.7 3.7 0 0 1 0-7.4ZM6.5 13h11a3.7 3.7 0 0 1 0 7.4h-11a3.7 3.7 0 0 1 0-7.4Z"/>') + '<circle cx="17.3" cy="7.3" r="3.7"/><circle cx="6.7" cy="16.7" r="3.7"/>'),
  'shahar': Q(xira('<path d="M5.4 7.4h1.8c.5 0 .9.4.9.9 0 4.2 1.2 7.7 3.2 10.6.6.9 0 2.1-1.1 2.1H5.4A2.4 2.4 0 0 1 3 18.6V9.8a2.4 2.4 0 0 1 2.4-2.4Z"/>') + '<path d="M15.2 21.3c-.6 0-1.1-.2-1.5-.7-2.3-2.6-4.7-6-4.7-10.2a6.2 6.2 0 0 1 12.4 0c0 4.2-2.4 7.6-4.7 10.2-.4.5-.9.7-1.5.7Zm0-8.4a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z"/>'),
  'nusxalash': Q(xira('<path d="M7.4 3h5.2A4.4 4.4 0 0 1 17 7.4h-4.8a4.8 4.8 0 0 0-4.8 4.8V17A4.4 4.4 0 0 1 3 12.6V7.4A4.4 4.4 0 0 1 7.4 3Z"/>') + '<rect x="8.7" y="8.7" width="12.3" height="12.3" rx="4"/>'),
  'olib-tashlash': Q(xira('<path d="M9.7 2.6h4.6c1 0 1.7.7 1.7 1.7v.3h3.1a1.5 1.5 0 0 1 0 3H4.9a1.5 1.5 0 0 1 0-3H8v-.3c0-1 .7-1.7 1.7-1.7Z"/>') + '<path d="M5.5 9.1h13l-.8 9.2a3.3 3.3 0 0 1-3.3 3H9.6a3.3 3.3 0 0 1-3.3-3ZM9.9 11.8a1 1 0 0 0-1 1v4.4a1 1 0 0 0 2 0v-4.4a1 1 0 0 0-1-1Zm4.2 0a1 1 0 0 0-1 1v4.4a1 1 0 0 0 2 0v-4.4a1 1 0 0 0-1-1Z"/>'),
  'bugun': Q(xira('<path d="M3 10.9h18v5.5a4.6 4.6 0 0 1-4.6 4.6H7.6A4.6 4.6 0 0 1 3 16.4Z"/>') + '<path d="M8 2.2c.8 0 1.4.6 1.4 1.4v.6h5.2v-.6a1.4 1.4 0 0 1 2.8 0v.7A4.6 4.6 0 0 1 21 8.8v.7H3v-.7a4.6 4.6 0 0 1 3.6-4.5v-.7c0-.8.6-1.4 1.4-1.4Z"/><rect x="12.8" y="13.1" width="5.4" height="5.4" rx="1.8"/>'),
  'vidjet-qoshish': Q(xira('<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.8"/>') + '<path d="M12 6.2c.9 0 1.6.7 1.6 1.6v2.6h2.6a1.6 1.6 0 0 1 0 3.2h-2.6v2.6a1.6 1.6 0 0 1-3.2 0v-2.6H7.8a1.6 1.6 0 0 1 0-3.2h2.6V7.8c0-.9.7-1.6 1.6-1.6Z"/>'),
  'tartib': Q('<rect x="3" y="3" width="8.2" height="8.2" rx="2.7"/><rect x="3" y="12.8" width="8.2" height="8.2" rx="2.7"/><rect x="12.8" y="12.8" width="8.2" height="8.2" rx="2.7"/>' + xira('<rect x="13.3" y="2.5" width="8" height="8" rx="2.7" transform="rotate(16 17.3 6.5)"/>')),
  'bekor': xira(S('<path d="M19.7 13.6a5.4 5.4 0 0 1-5.4 5.4H9"/>')) + S('<path d="M9 8.2h5.3a5.4 5.4 0 0 1 5.4 5.4" stroke-linecap="butt"/>') + uch('M9.1 4.3v7.8L4 8.2Z'),
  'ochish': Q(xira('<path d="M7.4 6.4h3.4c.9 0 1.3 1.1.7 1.7-.6.6-.5 1.5.1 2.1l.4.4-3.2 3.2a2.7 2.7 0 0 0 3.8 3.8l2.7-2.7c.7-.7 1.9-.2 1.9.8v.9a4.4 4.4 0 0 1-4.4 4.4H7.4A4.4 4.4 0 0 1 3 16.6v-5.8a4.4 4.4 0 0 1 4.4-4.4Z"/>')) + S('<path d="M10.8 15.2l6-6"/>') + uch('M13.2 4h6.8v6.8Z'),
  'manzil': `<g transform="rotate(-45 12 12)">${xira(S('<rect x="10.4" y="8.4" width="11.3" height="7.2" rx="3.6"/>'))}${S('<rect x="2.3" y="8.4" width="11.3" height="7.2" rx="3.6"/>')}</g>`,
  'tahrir': Q(xira('<path d="M12.9 18.4h6.7a1.4 1.4 0 0 1 0 2.8h-6.7a1.4 1.4 0 0 1 0-2.8Z"/>') + '<g transform="rotate(45 12 12)"><path d="M11 .9h2a2 2 0 0 1 2 2v1.3H9V2.9a2 2 0 0 1 2-2ZM9 5.8h6v11.3l-2 4a1.1 1.1 0 0 1-2 0l-2-4Z"/></g>'),
  'gaplashish': Q(xira('<path d="M12.6 2.8h4.2a4.6 4.6 0 0 1 4.6 4.6v2.4c0 1.5-.7 2.8-1.8 3.6v-1.2a6.4 6.4 0 0 0-6.4-6.4H8.4a4.6 4.6 0 0 1 4.2-3Z"/>') + '<path d="M7.5 7.3h5.7a4.9 4.9 0 0 1 4.9 4.9v1.5a4.9 4.9 0 0 1-4.9 4.9H9.8l-3.3 2.5c-.8.6-1.9 0-1.9-1v-2.5a4.9 4.9 0 0 1-2-3.9v-1.5a4.9 4.9 0 0 1 4.9-4.9Zm.2 3.7c-.7 0-1.2.5-1.2 1.2v1.5a1.2 1.2 0 0 0 2.4 0v-1.5c0-.7-.5-1.2-1.2-1.2Zm5.2 0c-.7 0-1.2.5-1.2 1.2v1.5a1.2 1.2 0 0 0 2.4 0v-1.5c0-.7-.5-1.2-1.2-1.2Z"/>'),
  'uxlatish': Q(`<path d="${BOSH}M4.7 14.7a.95.95 0 0 1 1.6-1c.3.4.6.4.9 0a.95.95 0 0 1 1.6 1c-1 1.6-3.1 1.6-4.1 0ZM10.2 14.7a.95.95 0 0 1 1.6-1c.3.4.6.4.9 0a.95.95 0 0 1 1.6 1c-1 1.6-3.1 1.6-4.1 0Z"/>`) + xira('<path d="M17.2 3.2h4.2l-4.2 5.4h4.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  'uygotish': Q(`<path d="${BOSH}M6.9 12.6c-.7 0-1.2.5-1.2 1.2v1.6a1.2 1.2 0 0 0 2.4 0v-1.6c0-.7-.5-1.2-1.2-1.2Zm5.2 0c-.7 0-1.2.5-1.2 1.2v1.6a1.2 1.2 0 0 0 2.4 0v-1.6c0-.7-.5-1.2-1.2-1.2Z"/>` + xira('<circle cx="18.2" cy="5.8" r="4"/>') + '<circle cx="18.2" cy="5.8" r="1.9"/>'),
  'yashirish': Q(xira('<rect x="2.4" y="16.2" width="19.2" height="5.2" rx="2.6"/>') + '<path d="M4.2 14.6c-.2-1 .2-2.3.5-3.5V5.2c0-1.8 2-2.7 3.3-1.5l1.8 1.6c.7-.2 1.4-.3 2.2-.3s1.5.1 2.2.3L16 3.7c1.3-1.2 3.3-.3 3.3 1.5v5.9c.3 1.2.7 2.5.5 3.5ZM8.8 9.3c-.8 0-1.4.6-1.4 1.4v1.3a1.4 1.4 0 0 0 2.8 0v-1.3c0-.8-.6-1.4-1.4-1.4Zm6.4 0c-.8 0-1.4.6-1.4 1.4v1.3a1.4 1.4 0 0 0 2.8 0v-1.3c0-.8-.6-1.4-1.4-1.4Z"/>'),
  'yorug': Q('<circle cx="12" cy="12" r="5"/>') + xira(S('<path d="M12 3.2v.6M12 20.2v.6M3.2 12h.6M20.2 12h.6M5.8 5.8l.4.4M17.8 17.8l.4.4M5.8 18.2l.4-.4M17.8 6.2l.4-.4"/>')),
  'qorongi': Q(xira('<circle cx="12" cy="12" r="9"/>') + '<path d="M9.93 3.24A9 9 0 1 0 20.76 14.07 7.7 7.7 0 0 1 9.93 3.24Z"/>'),
  'olcham-mini': Q(xira('<rect x="2.2" y="2.2" width="19.6" height="19.6" rx="6"/>') + '<rect x="5" y="5" width="4.4" height="4.4" rx="1.7"/>'),
  'olcham-kichik': Q(xira('<rect x="2.2" y="2.2" width="19.6" height="19.6" rx="6"/>') + '<rect x="5" y="5" width="7" height="7" rx="2.8"/>'),
  'olcham-orta': Q(xira('<rect x="2.2" y="2.2" width="19.6" height="19.6" rx="6"/>') + '<rect x="5" y="5" width="14" height="7" rx="2.8"/>'),
  'olcham-katta': Q(xira('<rect x="2.2" y="2.2" width="19.6" height="19.6" rx="6"/>') + '<rect x="5" y="5" width="14" height="14" rx="3.4"/>'),
}
