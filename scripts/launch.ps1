# LingoAI launcher - runs the local server hidden and opens the app window (Microsoft Edge app mode).
# NOTE: keep this file ASCII-only so Windows PowerShell 5.1 reads it correctly.
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$stateDir = Join-Path $root 'state'
if (-not (Test-Path $stateDir)) { New-Item -ItemType Directory -Path $stateDir | Out-Null }
$port = if ($env:PORT) { [int]$env:PORT } else { 5178 }

function Find-Node {
  $cmd = Get-Command node.exe -ErrorAction SilentlyContinue
  if ($cmd -and $cmd.Source) { return $cmd.Source }
  $candidates = @(
    (Join-Path $env:ProgramFiles 'nodejs\node.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'nodejs\node.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\nodejs\node.exe')
  )
  foreach ($c in $candidates) { if ($c -and (Test-Path $c)) { return $c } }
  return $null
}

function Test-Lingo([int]$p) {
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:$p/index.html" -UseBasicParsing -TimeoutSec 1
    return ($r.StatusCode -eq 200 -and $r.Content -match 'LingoAI')
  } catch { return $false }
}

function Start-AppWindow([string]$url) {
  $edge = @(
    (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
    (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
    (Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\Application\msedge.exe')
  ) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
  if ($edge) {
    Start-Process -FilePath $edge -ArgumentList @("--app=$url", '--window-size=1320,900', '--disable-features=Translate') | Out-Null
  } else {
    Start-Process $url | Out-Null
  }
}

function Show-Message([string]$text, [string]$title, [string]$kind = 'Info') {
  try {
    Add-Type -AssemblyName PresentationFramework
    [System.Windows.MessageBox]::Show($text, $title, 'OK', $kind) | Out-Null
  } catch {
    Write-Host $text
  }
}

# 1) Already running? Just open the app window.
if (Test-Lingo $port) {
  Start-AppWindow "http://localhost:$port"
  exit 0
}

# 2) Start the server hidden.
$node = Find-Node
if (-not $node) {
  Show-Message "Node.js was not found on this PC.`nInstall Node.js (LTS) from https://nodejs.org and run LingoAI again." 'LingoAI' 'Error'
  exit 1
}

$outLog = Join-Path $stateDir 'server.out.log'
$errLog = Join-Path $stateDir 'server.err.log'
$proc = Start-Process -FilePath $node -ArgumentList 'server.js' -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru
if ($proc) { try { Set-Content -Path (Join-Path $stateDir 'launcher.pid') -Value $proc.Id -Encoding ascii } catch {} }

# 3) Wait for the server to come up (the server opens the Edge app window itself).
$ok = $false
for ($i = 0; $i -lt 25; $i++) {
  Start-Sleep -Milliseconds 300
  if (Test-Lingo $port) { $ok = $true; break }
  if ($proc -and $proc.HasExited) { break }
}

if (-not $ok) {
  # Maybe the server fell back to the next port because $port was taken by another app.
  foreach ($p in @(($port + 1), ($port + 2))) {
    if (Test-Lingo $p) { $ok = $true; Start-AppWindow "http://localhost:$p"; break }
  }
}

if (-not $ok) {
  $detail = ''
  try { if (Test-Path $errLog) { $detail = (Get-Content $errLog -Raw) } } catch {}
  Show-Message ("Could not start the LingoAI server.`n`nRun Start LingoAI.bat from a command prompt to see the error.`n" + $detail) 'LingoAI' 'Error'
  exit 1
}
exit 0
