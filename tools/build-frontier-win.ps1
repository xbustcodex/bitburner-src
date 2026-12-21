# Original Relay Frontier standalone x64 build on Windows. Run with Node 24 and rustc on PATH.
param(
  [string]$ProfileDir = (Join-Path (Split-Path $PSScriptRoot -Parent) "UserData"),
  [switch]$DesktopShortcut
)
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
function Invoke-Checked {
  param([string]$Command, [string[]]$Arguments)
  & $Command @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Command returned $LASTEXITCODE" }
}
Invoke-Checked node @("--test", "src/PersonalExpansion/engine.test.mjs")
Invoke-Checked node @("tools/build-frontier-kernel.mjs")
Invoke-Checked node @("node_modules/typescript/bin/tsc", "--noEmit")
Invoke-Checked node @("node_modules/webpack/bin/webpack.js", "--mode", "production")
$app = Join-Path $root ".app"
if (Test-Path -LiteralPath $app) { Remove-Item -LiteralPath $app -Recurse -Force }
New-Item -ItemType Directory $app | Out-Null
Copy-Item index.html,export.html,favicon.ico -Destination $app
Copy-Item dist -Destination $app -Recurse
Invoke-Checked npm.cmd @("run", "electron-win")
$exe = Join-Path $root ".build\bitburner-extended-win32-x64\bitburner-extended.exe"
$asar = Join-Path (Split-Path $exe) "resources\app.asar"
if (!(Test-Path $exe) -or !(Test-Path $asar)) { throw "Package is incomplete" }
Get-FileHash $exe,$asar -Algorithm SHA256
New-Item -ItemType Directory -Force $ProfileDir | Out-Null
if ($DesktopShortcut) {
  $desktop = [Environment]::GetFolderPath("Desktop")
  $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $desktop "Bitburner Extended - Relay Frontier.lnk"))
  $shortcut.TargetPath = $exe
  $shortcut.Arguments = "--no-steam --profile-dir=`"$ProfileDir`""
  $shortcut.WorkingDirectory = Split-Path $exe
  $shortcut.Save()
}
Write-Output "Build finished: $exe"
