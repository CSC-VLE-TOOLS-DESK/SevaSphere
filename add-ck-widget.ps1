# SevaSphere: adds the test bar script to every page in the repo folder.
# Run it ONE time from the repo folder:   powershell -ExecutionPolicy Bypass -File .\add-ck-widget.ps1
# It is safe to run again: pages that already have the script are skipped.
$tag  = '<script src="assets/js/ck-widget.js?v=420" defer></script>'
$skip = @('upload-check.html', 'test-checklist.html')
$utf8 = New-Object System.Text.UTF8Encoding($false)
$added = 0; $had = 0; $nobody = 0
Get-ChildItem -Path . -Filter *.html -File | Where-Object { $skip -notcontains $_.Name -and $_.Name -notlike 'google*' } | ForEach-Object {
    $t = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    if ($t.Contains('ck-widget.js')) { $had++; return }
    $i = $t.LastIndexOf('</body>', [System.StringComparison]::OrdinalIgnoreCase)
    if ($i -lt 0) { $nobody++; return }
    $t = $t.Insert($i, $tag + "`n")
    [System.IO.File]::WriteAllText($_.FullName, $t, $utf8)
    $added++
}
Write-Host "Done. Added to $added pages. Already had it: $had. No body tag (skipped): $nobody."
if (-not (Test-Path '.\assets\js\ck-widget.js')) { Write-Host "WARNING: assets\js\ck-widget.js is missing. Copy it into assets\js first." }
