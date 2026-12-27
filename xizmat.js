// Fon xizmati: faqat Gmail’ning o‘qilmaganlar ro‘yxatini oladi. Sahifaning o‘zi so‘rasa, hisobga kirilmagan paytda Chrome parol oynasini
// ochib yuborardi (javobi 401 Basic); fon xizmatida oyna yo‘q, shuning uchun javob jimgina qaytadi.
chrome.runtime.onMessage.addListener((x, kim, javob) => {
  if (kim.id !== chrome.runtime.id || x?.tur !== 'gmail' || !Number.isInteger(x.n)) return false
  fetch(`https://mail.google.com/mail/u/${x.n}/feed/atom`, { credentials: 'include', cache: 'no-store', signal: AbortSignal.timeout(10_000) })
    .then(async (r) => javob({ kod: r.status, matn: r.ok ? await r.text() : '' }))
    .catch(() => javob({ kod: 0, matn: '' }))
  return true
})
