# LingoAI "Share on Phone" - restarts the local server in LAN mode (listens on 0.0.0.0)
# so phones/tablets on the same Wi-Fi can open the app in their browser.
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

function Show-Message([string]$text, [string]$title, [string]$kind = 'Info') {
  try {
    Add-Type -AssemblyName PresentationFramework
    [System.Windows.MessageBox]::Show($text, $title, 'OK', $kind) | Out-Null
  } catch {
    Write-Host $text
  }
}

# 1) Stop the current LingoAI server (normal desktop server or a previous LAN server).
$stopped = $false
$pidFile = Join-Path $stateDir 'server.pid'
if (Test-Path $pidFile) {
  $serverPid = (Get-Content $pidFile -Raw).Trim()
  if ($serverPid -match '^\d+$') {
    $p = Get-Process -Id ([int]$serverPid) -ErrorAction SilentlyContinue
    if ($p -and $p.ProcessName -eq 'node') { Stop-Process -Id $p.Id -Force; $stopped = $true }
  }
  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}
$rootPattern = [regex]::Escape($root)
Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine -match 'server\.js' -and $_.CommandLine -match $rootPattern } | ForEach-Object {
  Stop-Process -Id $_.ProcessId -Force
  $stopped = $true
}
if ($stopped) { Start-Sleep -Milliseconds 700 }

# 2) Start the server in LAN mode (hidden). The server opens the desktop app window itself.
$node = Find-Node
if (-not $node) {
  Show-Message "Node.js was not found on this PC.`nInstall Node.js (LTS) from https://nodejs.org and run LingoAI again." 'LingoAI' 'Error'
  exit 1
}
$outLog = Join-Path $stateDir 'server.out.log'
$errLog = Join-Path $stateDir 'server.err.log'
$proc = Start-Process -FilePath $node -ArgumentList 'server.js', '--lan' -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru
if ($proc) { try { Set-Content -Path (Join-Path $stateDir 'launcher.pid') -Value $proc.Id -Encoding ascii } catch {} }

$ok = $false
for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Milliseconds 300
  if (Test-Lingo $port) { $ok = $true; break }
  if ($proc -and $proc.HasExited) { break }
}
if (-not $ok) {
  foreach ($p in @(($port + 1), ($port + 2))) { if (Test-Lingo $p) { $ok = $true; break } }
}
if (-not $ok) {
  $detail = ''
  try { if (Test-Path $errLog) { $detail = (Get-Content $errLog -Raw) } } catch {}
  Show-Message ("Could not start the LingoAI server in LAN mode.`n`n" + $detail) 'LingoAI' 'Error'
  exit 1
}

# 3) Collect the LAN URLs the server printed.
$urls = @()
try {
  $log = Get-Content $outLog -Raw
  $ms = [regex]::Matches($log, 'http://(?:\d{1,3}\.){3}\d{1,3}:\d+')
  foreach ($m in $ms) { if ($urls -notcontains $m.Value) { $urls += $m.Value } }
} catch {}
if ($urls.Count -eq 0) {
  # Fallback: ask Windows for a non-loopback IPv4 address.
  try {
    Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notmatch '^127\.' -and $_.IPAddress -notmatch '^169\.254\.' } | ForEach-Object {
      $u = "http://$($_.IPAddress):$port"
      if ($urls -notcontains $u) { $urls += $u }
    }
  } catch {}
}

if ($urls.Count -eq 0) {
  Show-Message "LingoAI is running in LAN mode, but no Wi-Fi/Ethernet address was found.`nConnect this PC to Wi-Fi (or a hotspot) and run Share on Phone again." 'LingoAI' 'Warning'
  exit 0
}

$lines = ($urls | ForEach-Object { "  $_" }) -join "`n"
$msg = @"
LingoAI is now available on your Wi-Fi.

Open this address on your phone or tablet (same Wi-Fi network):
$lines

Tips:
- Keep this PC on and LingoAI running while you use the phone.
- Progress is shared with the desktop app (same account).
- Android (Chrome/Edge): menu (3 dots) > "Install app" or "Add to Home screen".
- iPhone/iPad (Safari): Share button > "Add to Home Screen".
- Voice recognition (microphone) needs HTTPS, so on this LAN link use typing for speaking exercises.
- For a permanent online link (works anywhere, installs as a real app), publish the "public" folder - see README.
"@
Show-Message $msg 'LingoAI - Share on Phone'
exit 0
