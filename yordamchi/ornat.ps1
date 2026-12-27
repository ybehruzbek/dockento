# Yordamchini Chrome'ga tanitadi: host manifesti va HKCU kaliti (administrator huquqi kerak emas).
# -FaqatId: registrga tegmasdan ID hisobini tekshirish uchun.
param([switch]$FaqatId)
$ErrorActionPreference = 'Stop'

# ID manifestdagi ochiq kalitdan chiqadi (SHA-256 xeshining 16 bayti, hex raqamlari a-p harflariga).
# Kalit bo'lmasa Chrome ID'ni papka yo'lidan olardi va papka ko'chganda saqlangan guruhlar yo'qolardi.
function Kengaytma-Id([string]$kalit) {
    $sha = [Security.Cryptography.SHA256]::Create()
    $xesh = $sha.ComputeHash([Convert]::FromBase64String($kalit))
    $sha.Dispose()
    $id = New-Object Text.StringBuilder
    foreach ($bayt in $xesh[0..15]) {
        [void]$id.Append([char](97 + ($bayt -shr 4)))
        [void]$id.Append([char](97 + ($bayt -band 15)))
    }
    return $id.ToString()
}

function Json-Matn([string]$matn) {
    return '"' + $matn.Replace('\', '\\').Replace('"', '\"') + '"'
}

$manifestMatni = [IO.File]::ReadAllText((Join-Path (Split-Path -Parent $PSScriptRoot) 'manifest.json'))
$id = Kengaytma-Id ($manifestMatni | ConvertFrom-Json).key
if ($FaqatId) { $id; return }

$exe = Join-Path $PSScriptRoot 'dist\tezlik.exe'
if (-not (Test-Path -LiteralPath $exe)) {
    & (Join-Path $PSScriptRoot 'yig.ps1')
    if (-not (Test-Path -LiteralPath $exe)) { throw "tezlik.exe yig‘ilmadi." }
}

$manifestYoli = Join-Path $PSScriptRoot 'dist\uz.numbo.tezlik.json'
$manifest = @"
{
  "name": "uz.numbo.tezlik",
  "description": "Yangi varaq uchun tarmoq tezligi yordamchisi",
  "path": $(Json-Matn $exe),
  "type": "stdio",
  "allowed_origins": ["chrome-extension://$id/"]
}
"@
# Chrome BOM bilan boshlangan manifestni o'qiy olmaydi.
[IO.File]::WriteAllText($manifestYoli, $manifest, (New-Object Text.UTF8Encoding $false))

New-Item -Path 'HKCU:\Software\Google\Chrome\NativeMessagingHosts\uz.numbo.tezlik' -Value $manifestYoli -Force | Out-Null

Write-Host "Yordamchi Chrome’ga ulandi (kengaytma ID: $id)."
Write-Host "Manifest: $manifestYoli"
Write-Host "Kengaytmani chrome://extensions sahifasida qayta yuklang."
