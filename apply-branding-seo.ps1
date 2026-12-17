# SevaSphere: fix the address spelling (SewaSphere -> SevaSphere) everywhere and refresh the logo cache.
# Run ONE time from the repo folder (the folder that has index.html):
#   powershell -ExecutionPolicy Bypass -File .\apply-branding-seo.ps1
# Safe to run again.
$utf8  = New-Object System.Text.UTF8Encoding($false)
$exts  = '.html', '.js', '.json', '.xml', '.txt', '.md', '.webmanifest', '.svg', '.css'
$today = (Get-Date).ToString('yyyy-MM-dd')
$changed = 0
Get-ChildItem -Path . -Recurse -File | Where-Object { $exts -contains $_.Extension.ToLower() -and $_.FullName -notmatch '\\(\.git|node_modules)\\' } | ForEach-Object {
    $t = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $n = $t.Replace('SewaSphere', 'SevaSphere')
    $e = $_.Extension.ToLower()
    if ($e -eq '.html' -or $e -eq '.js') {
        # new cache number for logo files so browsers and WhatsApp/Facebook pick up the new logo
        $n = [regex]::Replace($n, '(favicon\.ico|favicon\.svg|favicon-32\.png|apple-touch-icon\.png)\?v=\d+', '$1?v=50')
        $n = [regex]::Replace($n, '(favicon\.ico|favicon\.svg|favicon-32\.png|apple-touch-icon\.png|og-image\.png)(?![?\w])(?=")', '$1?v=50')
        $n = [regex]::Replace($n, '(og-image\.png)\?v=\d+', '$1?v=50')
    }
    if ($_.Name -eq 'sitemap.xml') { $n = [regex]::Replace($n, '<lastmod>[^<]*</lastmod>', "<lastmod>$today</lastmod>") }
    if ($n -ne $t) { [System.IO.File]::WriteAllText($_.FullName, $n, $utf8); $changed++ }
}
$left = (Get-ChildItem -Path . -Recurse -File | Where-Object { $exts -contains $_.Extension.ToLower() -and $_.FullName -notmatch '\\(\.git|node_modules)\\' } | Select-String -Pattern 'SewaSphere' -SimpleMatch | Measure-Object).Count
Write-Host "Done. Files changed: $changed. Lines still containing SewaSphere: $left (should be 0)."
