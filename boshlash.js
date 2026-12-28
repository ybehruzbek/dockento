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
      for (const x of ['--kun', '--tun', '--kichik']) ildiz.style.setProperty(x, `url(${r.kichik})`)
      // Asli modullarni kutmasdan ochila boshlaydi: { id, vada } ni fon.js olib ketadi.
      globalThis.erkaFon = { id: fon, vada: new Promise((ha, yoq) => {
        const s = indexedDB.open('dockento', 1)
        s.onupgradeneeded = () => s.result.createObjectStore('fonlar')
        s.onerror = yoq
        s.onsuccess = () => {
          const o = s.result.transaction('fonlar').objectStore('fonlar').get(fon)
          o.onerror = yoq
          o.onsuccess = () => { s.result.close(); if (!o.result) { yoq(new Error('rasm yo‘q')); return } const i = new Image(); i.src = URL.createObjectURL(o.result); i.decode().then(() => ha(i.src), yoq) }
        }
      }) }
      globalThis.erkaFon.vada.catch(() => {})
    }
  }
  for (const n of ['loyqa', 'parda']) { const q = localStorage.getItem(`yv-fon-${n}`); if (q === 'yengil' || q === 'kuchli') ildiz.dataset[n] = q }
  // data-theme — tanlov (avtoda yo‘q), data-kt — hozir haqiqatan kun yoki tun: light-dark() ishlamaydigan qoidalar shunga qaraydi.
  ildiz.dataset.kt = ildiz.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  if (localStorage.getItem('yv-rejim') === 'sokin') ildiz.dataset.rejim = 'sokin'
} catch { /* standart ko‘rinish qoladi */ }

// “Fon davomi” (panel.js): fon oynaning tepasidan boshlab chiziladi, Chrome panelidagi mavzu rasmi uning davomi bo‘ladi. Mavzu qaysi fon va
// oyna eni uchun yasalgan bo‘lsa, faqat shunda ulanadi; boshqa payt oddiy fon turadi.
globalThis.panelIzi = () => { const d = document.documentElement.dataset; return [d.rasm ?? d.fon, d.rasm ? '' : d.kt, d.loyqa ?? '', d.parda ? d.parda + d.kt : ''].join('|') }
// Sahifa tepasi oynaning qayerida: faqat sichqoncha hodisasidan aniq bilinadi. outerHeight - innerHeight yaramaydi: Chrome yangi varaqning
// pastiga ham o‘z qatorini qo‘shadi.
globalThis.panelBoyi = 0
globalThis.panelBogla = () => {
  const ildiz = document.documentElement
  let p = null
  try { p = JSON.parse(localStorage.getItem('yv-panel')) } catch { /* ulanmagan */ }
  const ha = p && innerWidth === p.eni && p.iz === globalThis.panelIzi() && Number.isFinite(p.panel) && Number.isFinite(p.boyi) && p.uslub === 'shisha'
  ildiz.toggleAttribute('data-panel', Boolean(ha))
  if (!ha) return
  ildiz.style.setProperty('--panel', `${globalThis.panelBoyi || p.panel}px`)
  ildiz.style.setProperty('--panel-boyi', `${p.boyi}px`)
}
globalThis.panelBogla()
addEventListener('resize', globalThis.panelBogla)
addEventListener('storage', (e) => { if (e.key === 'yv-panel') globalThis.panelBogla() })
for (const n of ['pointermove', 'pointerdown']) addEventListener(n, (e) => {
  const boyi = Math.round(e.screenY - e.clientY - screenY)
  // Yaxlitlash farqi emas, haqiqiy o‘zgarish: xatcho‘plar qatori yoki Chrome xabari ochilgan.
  if (!e.isTrusted || e.pointerType !== 'mouse' || boyi < 30 || boyi > 260 || Math.abs(boyi - globalThis.panelBoyi) < 3) return
  globalThis.panelBoyi = boyi
  globalThis.panelBogla()
}, { passive: true, capture: true })
new MutationObserver(globalThis.panelBogla).observe(document.documentElement, { attributeFilter: ['data-fon', 'data-rasm', 'data-kt', 'data-loyqa', 'data-parda'] })

// Ehtiyot chorasi: modullardan biri yiqilsa ham sahifa loyqa parda ostida qolib ketmasin (ochilish.js).
setTimeout(() => { const p = document.querySelector('#ochilish'); if (p && !p.getAnimations().length) p.remove() }, 2500)
