# SevaSphere: adds the visitor counter script to every page.
# SevaSphere repo (run from the folder that has index.html):
#   powershell -ExecutionPolicy Bypass -File .\add-analytics.ps1
# Kids Corner repo (pages can be in sub folders):
#   powershell -ExecutionPolicy Bypass -File .\add-analytics.ps1 -Kids
# Safe to run again: pages that already have it are skipped.
param([switch]$Kids)
if ($Kids) { $Src = 'https://csc-vle-tools-desk.github.io/SevaSphere/assets/js/analytics.js?v=1' } else { $Src = 'assets/js/analytics.js?v=1' }
$tag  = '<script src="' + $Src + '" defer></script>'
$skip = @('upload-check.html', 'test-checklist.html')
$utf8 = New-Object System.Text.UTF8Encoding($false)
$added = 0; $had = 0; $nobody = 0
$files = if ($Kids) { Get-ChildItem -Path . -Filter *.html -File -Recurse } else { Get-ChildItem -Path . -Filter *.html -File }
$files | Where-Object { $skip -notcontains $_.Name -and $_.Name -notlike 'google*' -and $_.FullName -notmatch '\\(\.git|node_modules)\\' } | ForEach-Object {
    $t = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    if ($t.Contains('analytics.js')) { $had++; return }
    $i = $t.LastIndexOf('</body>', [System.StringComparison]::OrdinalIgnoreCase)
    if ($i -lt 0) { $nobody++; return }
    $t = $t.Insert($i, $tag + "`n")
    [System.IO.File]::WriteAllText($_.FullName, $t, $utf8)
    $added++
}
Write-Host "Done. Added to $added pages. Already had it: $had. No body tag (skipped): $nobody."
if (-not $Kids -and -not (Test-Path '.\assets\js\analytics.js')) { Write-Host "WARNING: assets\js\analytics.js is missing. Copy it into assets\js first." }