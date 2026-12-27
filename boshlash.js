// <head> da birinchi bo‘yashdan oldin ishlaydi: saqlangan fon va mavzu o‘rniga avval standarti ko‘rinib qolmasin.
// (Kengaytmada inline skript taqiqlangan, shuning uchun alohida fayl.)
try {
  const ildiz = document.documentElement
  const mavzu = localStorage.getItem('yv-mavzu')
  const fon = localStorage.getItem('yv-fon')
  if (mavzu === 'light' || mavzu === 'dark') ildiz.dataset.theme = mavzu
  if (['shafaq', 'okean', 'qum'].includes(fon)) ildiz.dataset.fon = fon
} catch { /* standart ko‘rinish qoladi */ }
