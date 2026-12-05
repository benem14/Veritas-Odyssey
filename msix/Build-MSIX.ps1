$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$source = Join-Path $root 'Veritas Odyssey.exe'
if (!(Test-Path -LiteralPath $source)) { throw 'Place Veritas Odyssey.exe next to Build-MSIX.ps1 first.' }
$expected = '9560E0928990FD6AFF1CDD029EC3992CBCFAE37AB87A910174FF8964E4101234'
if ((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne $expected) { throw 'EXE differs from the supplied release. Verify the file and update the version/hash before building.' }
$kits = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'
$tool = Get-Command MakeAppx.exe -ErrorAction SilentlyContinue
if ($tool) { $makeappx = $tool.Source } else {
  $found = Get-ChildItem -Path "$kits\*\x64\makeappx.exe" -ErrorAction SilentlyContinue | Sort-Object { [version]$_.Directory.Parent.Name } -Descending | Select-Object -First 1
  if (!$found) { throw 'MakeAppx.exe not found. Install the Windows SDK (MSIX Packaging Tools), then retry.' }
  $makeappx = $found.FullName
}
$stage = Join-Path $root 'Package'
Copy-Item -LiteralPath $source -Destination (Join-Path $stage 'Veritas Odyssey.exe') -Force
$out = Join-Path $root 'VeritasOdyssey_1.6.0.0_x64.msix'
& $makeappx pack /d $stage /p $out /o
if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $out)) { throw 'MakeAppx failed. See its output above.' }
Write-Host "Created $out (unsigned Store submission package)." -ForegroundColor Green
