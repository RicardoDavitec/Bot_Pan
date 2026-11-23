#Requires -Version 5.1
<#
.SYNOPSIS
  Instala tarefa agendada do watchdog adb do SMS Gateway (inicio no logon).

.DESCRIPTION
  Cria a tarefa "BotPan-SMS-Gateway-AdbWatchdog" que roda o script
  sms-gateway-adb-watchdog.ps1 em background no logon do usuario atual.
  Execute no PowerShell do Windows (nao no WSL), preferencialmente como Admin
  se a politica de tarefas exigir.

.PARAMETER ScriptPath
  Caminho completo do watchdog. Padrao: este repositorio em WSL via \\wsl$\...
  ou copie o .ps1 para C:\Bot_Pan\scripts\ e passe esse caminho.
#>
[CmdletBinding()]
param(
  [string] $ScriptPath = '',
  [string] $AdbPath = 'C:\android-sdk\platform-tools\adb.exe',
  [string] $Serial = 'RX8W206PL5R',
  [int] $IntervalSeconds = 15
)

$ErrorActionPreference = 'Stop'
$taskName = 'BotPan-SMS-Gateway-AdbWatchdog'

if (-not $ScriptPath) {
  # Caminho WSL tipico desta estacao
  $ScriptPath = '\\wsl.localhost\Ubuntu\home\wsl\projetos\Bot_Pan\scripts\sms-gateway-adb-watchdog.ps1'
}

if (-not (Test-Path $ScriptPath)) {
  throw "Script do watchdog nao encontrado: $ScriptPath"
}

$arg = @(
  '-NoProfile'
  '-ExecutionPolicy', 'Bypass'
  '-WindowStyle', 'Hidden'
  '-File', ('"{0}"' -f $ScriptPath)
  '-AdbPath', ('"{0}"' -f $AdbPath)
  '-IntervalSeconds', $IntervalSeconds
)
if ($Serial) {
  $arg += @('-Serial', ('"{0}"' -f $Serial))
}

$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ($arg -join ' ')
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable `
  -RestartCount 3 `
  -RestartInterval (New-TimeSpan -Minutes 1) `
  -ExecutionTimeLimit ([TimeSpan]::Zero)

Register-ScheduledTask `
  -TaskName $taskName `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Description 'Recria adb forward tcp:8080 para o SMS Gateway (chip Algar) apos queda/reconexao USB.' `
  -Force | Out-Null

Start-ScheduledTask -TaskName $taskName
Write-Host "Tarefa '$taskName' instalada e iniciada."
Write-Host "Log: $env:LOCALAPPDATA\Bot_Pan\logs\sms-gateway-adb-watchdog.log"
Write-Host "Para remover: Unregister-ScheduledTask -TaskName '$taskName' -Confirm:`$false"
