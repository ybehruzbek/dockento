# Yordamchini Windows'ning o'zidagi kompilyator bilan yig'adi: SDK o'rnatishni talab qilmaslik uchun.
# -Chiqish: ishlab turgan dist ga tegmasdan sinov nusxasini yig'ish uchun.
param([string]$Chiqish = (Join-Path $PSScriptRoot 'dist'))
$ErrorActionPreference = 'Stop'
$net = "$env:windir\Microsoft.NET\Framework64\v4.0.30319"
New-Item -ItemType Directory -Force $Chiqish | Out-Null

# Qo'shiq ma'lumoti uchun Windows'ning o'z API ta'riflari.
$havolalar = @('Foundation', 'Media', 'Storage', 'Devices' | ForEach-Object { "/r:$env:windir\System32\WinMetadata\Windows.$_.winmd" })
foreach ($n in 'System.Runtime', 'System.Runtime.InteropServices.WindowsRuntime') {
    $havolalar += Get-ChildItem "$env:windir\Microsoft.NET\assembly\GAC_MSIL\$n\*\$n.dll" | Select-Object -First 1 | ForEach-Object { "/r:$($_.FullName)" }
}
$havolalar += "/r:$net\System.Web.Extensions.dll", "/r:$net\System.Drawing.dll"

# Chrome ochiq bo'lsa tezlik.exe band va ustidan yozib bo'lmaydi: avval boshqa nomga yig'iladi.
$exe = Join-Path $Chiqish 'tezlik.exe'
$yangi = Join-Path $Chiqish "tezlik.yangi-$PID.exe"
& "$net\csc.exe" /nologo /codepage:65001 /optimize /platform:x64 /target:exe "/out:$yangi" $havolalar `
    (Join-Path $PSScriptRoot 'Tezlik.cs') (Join-Path $PSScriptRoot 'Musiqa.cs') (Join-Path $PSScriptRoot 'Joy.cs')
if ($LASTEXITCODE -ne 0) { exit 1 }

# Windows ishlab turgan faylni o'chirtirmaydi, lekin nomini o'zgartirishga ruxsat beradi; jarayon to'xtatilmaydi.
$eski = Join-Path $Chiqish "tezlik.eski-$(Get-Date -Format 'yyyyMMdd-HHmmssfff').exe"
if (Test-Path -LiteralPath $exe) { Move-Item -LiteralPath $exe $eski }
try { Move-Item -LiteralPath $yangi $exe }
catch {
    if (Test-Path -LiteralPath $eski) { Move-Item -LiteralPath $eski $exe }
    throw
}
# Hali ishlayotgan eski nusxa o'chmaydi; u keyingi yig'ishda tozalanadi.
Get-ChildItem -LiteralPath $Chiqish -Filter 'tezlik.eski-*.exe' | ForEach-Object { Remove-Item -LiteralPath $_.FullName -ErrorAction SilentlyContinue }
