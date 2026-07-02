# One-time setup: creates a Desktop shortcut for MyMind To-Do that you can
# then pin to your taskbar. Run from PowerShell:
#   powershell -ExecutionPolicy Bypass -File scripts\windows\create-shortcut.ps1
$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$vbsPath = Join-Path $scriptDir 'MyMind To-Do.vbs'
$iconPath = (Resolve-Path (Join-Path $scriptDir '..\..\public\icon.ico')).Path
$desktop = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktop 'MyMind To-Do.lnk'

if (-not (Test-Path $vbsPath)) {
    throw "Could not find '$vbsPath'. Run this script from inside the mymind-to-do repo."
}

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $vbsPath
$shortcut.WorkingDirectory = $scriptDir
$shortcut.IconLocation = "$iconPath,0"
$shortcut.Description = 'MyMind To-Do'
$shortcut.Save()

Write-Host "Created shortcut: $shortcutPath"
Write-Host ""
Write-Host "Next: drag that shortcut from your Desktop onto the taskbar, or right-click"
Write-Host "it and choose 'Pin to taskbar' (on Windows 11: 'Show more options' first)."
Write-Host ""
Write-Host "The first launch may take a little while (it installs dependencies and"
Write-Host "builds the app); after that it opens in a couple of seconds."
