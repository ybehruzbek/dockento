# Chrome yordamchini endi ishga tushirmasligi uchun faqat ro'yxat kalitini o'chiradi; dist fayllari zararsiz qoladi.
$ErrorActionPreference = 'Stop'
$kalit = 'HKCU:\Software\Google\Chrome\NativeMessagingHosts\uz.numbo.tezlik'
if (Test-Path $kalit) {
    Remove-Item $kalit -Recurse
    Write-Host "Yordamchi Chrome ro‘yxatidan olib tashlandi."
} else {
    Write-Host "Yordamchi ro‘yxatda yo‘q edi."
}
