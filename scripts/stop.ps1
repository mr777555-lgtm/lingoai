# Stops the hidden LingoAI server started by launch.ps1
# NOTE: keep this file ASCII-only so Windows PowerShell 5.1 reads it correctly.
param([switch]$Quiet)
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$stateDir = Join-Path $root 'state'
$stopped = $false

$pidFile = Join-Path $stateDir 'server.pid'
if (Test-Path $pidFile) {
  $serverPid = (Get-Content $pidFile -Raw).Trim()
  if ($serverPid -match '^\d+$') {
    $p = Get-Process -Id ([int]$serverPid) -ErrorAction SilentlyContinue
    if ($p -and $p.ProcessName -eq 'node') {
      Stop-Process -Id $p.Id -Force
      $stopped = $true
    }
  }
  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}

# Fallback: any node.exe running a server.js from this folder
if (-not $stopped) {
  $rootPattern = [regex]::Escape($root)
  Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine -match 'server\.js' -and $_.CommandLine -match $rootPattern } | ForEach-Object {
    Stop-Process -Id $_.ProcessId -Force
    $stopped = $true
  }
}

if (-not $Quiet) {
  try {
    Add-Type -AssemblyName PresentationFramework
    if ($stopped) { [System.Windows.MessageBox]::Show('LingoAI server stopped.', 'LingoAI', 'OK', 'Information') | Out-Null }
    else { [System.Windows.MessageBox]::Show('LingoAI server is not running.', 'LingoAI', 'OK', 'Information') | Out-Null }
  } catch {}
}
