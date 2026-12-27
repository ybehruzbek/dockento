// <head> da birinchi bo‘yashdan oldin ishlaydi: saqlangan fon, mavzu va til o‘rniga avval standarti ko‘rinib qolmasin.
// (Kengaytmada inline skript taqiqlangan, shuning uchun alohida fayl.)
try {
  const ildiz = document.documentElement
  const mavzu = localStorage.getItem('yv-mavzu')
  const fon = localStorage.getItem('yv-fon')
  let til = localStorage.getItem('yv-til')
  if (til !== 'uz' && til !== 'en') {
    // Chrome’ning o‘zida o‘zbekcha interfeys yo‘q, shuning uchun vaqt mintaqasi ham hisobga olinadi. Eski foydalanuvchida til o‘zgarmaydi.
    const uzbekmi = localStorage.getItem('yv-guruhlar') || navigator.languages.some((x) => /^uz\b/i.test(x)) || /^Asia\/(Tashkent|Samarkand)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)
    til = uzbekmi ? 'uz' : 'en'
    localStorage.setItem('yv-til', til)
  }
  ildiz.lang = til
  if (mavzu === 'light' || mavzu === 'dark') ildiz.dataset.theme = mavzu
  if (['shafaq', 'okean', 'qum'].includes(fon)) ildiz.dataset.fon = fon
  else if (fon) {
    // O‘z rasmi: asli IndexedDB’dan kelguncha kichik nusxasi turadi (fon.js).
    const r = JSON.parse(localStorage.getItem('yv-fonlar') ?? '[]').find((x) => x.id === fon)
    if (r && /^data:image\/[a-z]+;base64,[\w+/=]+$/.test(r.kichik)) {
      ildiz.dataset.fon = 'rasm'
      ildiz.dataset.rasm = fon
      for (const x of ['--kun', '--tun']) ildiz.style.setProperty(x, `url(${r.kichik})`)
    }
  }
  for (const n of ['loyqa', 'parda']) { const q = localStorage.getItem(`yv-fon-${n}`); if (q === 'yengil' || q === 'kuchli') ildiz.dataset[n] = q }
  // data-theme — tanlov (avtoda yo‘q), data-kt — hozir haqiqatan kun yoki tun: light-dark() ishlamaydigan qoidalar shunga qaraydi.
  ildiz.dataset.kt = ildiz.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  if (localStorage.getItem('yv-rejim') === 'sokin') ildiz.dataset.rejim = 'sokin'
} catch { /* standart ko‘rinish qoladi */ }
