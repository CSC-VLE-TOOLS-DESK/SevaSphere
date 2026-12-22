# Adds the Running Subtitle Maker to the SevaSphere tool list (assets\js\site.js) and to sitemap.xml.
# Run it once from the SevaSphere folder:  .\add-subtitle-tool.ps1     Safe to run again. Delete this file after git push.
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Edit-File($path, [scriptblock]$change) {
  $full = (Resolve-Path $path).Path
  $text = [System.IO.File]::ReadAllText($full, $utf8)
  $new = & $change $text
  if ($new -ne $text) { [System.IO.File]::WriteAllText($full, $new, $utf8); Write-Host "Updated $path" }
  else { Write-Host "No change needed in $path (already added)" }
}

Edit-File 'assets\js\site.js' {
  param($t)
  if ($t.Contains('tools_subtitle_scroller')) { return $t }
  $anchor = "['tools_stopwatch', 'Stop Watch', 'Online stop watch with laps, keyboard keys and CSV download.', 'util', 'fa-stopwatch'],"
  $i = $t.IndexOf($anchor)
  if ($i -lt 0) { throw "Could not find the Stop Watch line in assets\js\site.js. Add this line by hand under it: ['tools_subtitle_scroller', 'Running Subtitle Maker', 'Subtitles that scroll right to left on your video. Hindi or English, ready scripts, speed control and WebM download.', 'promo', 'fa-closed-captioning']," }
  $nl = if ($t.Contains("`r`n")) { "`r`n" } else { "`n" }
  $entry = "['tools_subtitle_scroller', 'Running Subtitle Maker', 'Subtitles that scroll right to left on your video. Hindi or English, ready scripts, speed control and WebM download.', 'promo', 'fa-closed-captioning'],"
  return $t.Insert($i + $anchor.Length, $nl + '    ' + $entry)
}

Edit-File 'sitemap.xml' {
  param($t)
  if ($t.Contains('tools_subtitle_scroller.html')) { return $t }
  $j = $t.LastIndexOf('</urlset>')
  if ($j -lt 0) { throw 'Could not find </urlset> in sitemap.xml' }
  $nl = if ($t.Contains("`r`n")) { "`r`n" } else { "`n" }
  $line = '  <url><loc>https://csc-vle-tools-desk.github.io/SevaSphere/tools_subtitle_scroller.html</loc><lastmod>2026-12-20</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>'
  return $t.Insert($j, $line + $nl)
}
Write-Host 'Done. Now run: git add . ; git commit -m "Add Running Subtitle Maker" ; git push'
