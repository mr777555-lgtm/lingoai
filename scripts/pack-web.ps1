# LingoAI - builds a ready-to-publish static web/PWA zip from the "public" folder.
# Output: dist\LingoAI-Web-v<version>.zip  (index.html is at the zip root, forward-slash entries)
# NOTE: keep this file ASCII-only so Windows PowerShell 5.1 reads it correctly.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$public = (Join-Path $root 'public').TrimEnd('\')
$dist = Join-Path $root 'dist'
if (-not (Test-Path $dist)) { New-Item -ItemType Directory -Path $dist | Out-Null }

$version = '1.0.0'
try {
  $pkg = Get-Content (Join-Path $root 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($pkg.version) { $version = [string]$pkg.version }
} catch {}

$zip = Join-Path $dist ("LingoAI-Web-v" + $version + ".zip")
if (Test-Path $zip) { Remove-Item $zip -Force }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::Open($zip, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  $files = Get-ChildItem -Path $public -Recurse -File | Sort-Object FullName
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($public.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally {
  $archive.Dispose()
}

$size = [math]::Round((Get-Item $zip).Length / 1KB, 1)
Write-Host ("Built: " + $zip + "  (" + $size + " KB, " + $files.Count + " files)")
Write-Host "Upload/extract it to any static host (Netlify Drop, Cloudflare Pages, GitHub Pages...)."
