#Requires -Version 5.1
<#
.SYNOPSIS
  Mantem adb forward tcp:8080 -> tcp:8080 para o SMS Gateway (chip Algar).

.DESCRIPTION
  O encaminhamento USB some quando o celular desconecta/reconecta. Este loop
  recria o forward enquanto houver aparelho autorizado no adb.
  Nao sobe o Local Server no Android — o app precisa estar com Start service.

.PARAMETER AdbPath
  Caminho do adb.exe (padrao desta estacao: C:\android-sdk\platform-tools\adb.exe).

.PARAMETER Serial
  Serial adb opcional (ex.: RX8W206PL5R). Vazio = primeiro device "device".

.PARAMETER IntervalSeconds
  Intervalo entre checagens (padrao 15).

.PARAMETER HealthUrl
  URL local apos o forward (padrao http://127.0.0.1:8080/health).

.PARAMETER LogPath
  Arquivo de log. Padrao: %LOCALAPPDATA%\Bot_Pan\logs\sms-gateway-adb-watchdog.log
#>
[CmdletBinding()]
param(
  [string] $AdbPath = 'C:\android-sdk\platform-tools\adb.exe',
  [string] $Serial = '',
  [int] $IntervalSeconds = 15,
  [string] $HealthUrl = 'http://127.0.0.1:8080/health',
  [string] $LogPath = ''
)

$ErrorActionPreference = 'Continue'

if (-not $LogPath) {
  $logDir = Join-Path $env:LOCALAPPDATA 'Bot_Pan\logs'
  if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
  }
  $LogPath = Join-Path $logDir 'sms-gateway-adb-watchdog.log'
}

function Write-WatchLog {
  param([string] $Message, [string] $Level = 'INFO')
  $line = '{0} [{1}] {2}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Level, $Message
  Add-Content -Path $LogPath -Value $line -Encoding UTF8
  Write-Host $line
}

function Invoke-Adb {
  # Nao usar nome $Args — conflita com a variavel automatica $args (case-insensitive)
  # e o watchdog passa a ver "nenhum aparelho" mesmo com USB ok.
  param([Parameter(Mandatory = $true)][string[]] $AdbArguments)
  if (-not (Test-Path $AdbPath)) {
    throw "adb nao encontrado: $AdbPath"
  }
  & $AdbPath @AdbArguments 2>&1 | ForEach-Object { "$_" }
}

function Get-OnlineSerial {
  $lines = Invoke-Adb @('devices', '-l')
  foreach ($line in $lines) {
    if ($line -match '^\s*$' -or $line -match '^List of devices') { continue }
    if ($line -match '^(\S+)\s+device\b') {
      $found = $Matches[1]
      if (-not $Serial -or $found -eq $Serial) {
        return $found
      }
    }
  }
  return $null
}

function Test-ForwardExists {
  param([string] $DeviceSerial)
  $list = Invoke-Adb @('-s', $DeviceSerial, 'forward', '--list')
  foreach ($line in $list) {
    if ($line -match 'tcp:8080\s+tcp:8080') {
      return $true
    }
  }
  return $false
}

function Ensure-Forward {
  param([string] $DeviceSerial)
  Invoke-Adb @('-s', $DeviceSerial, 'forward', '--remove', 'tcp:8080') | Out-Null
  $out = Invoke-Adb @('-s', $DeviceSerial, 'forward', 'tcp:8080', 'tcp:8080')
  return ($out -join ' ').Trim()
}

function Test-LocalHealth {
  try {
    $resp = Invoke-WebRequest -Uri $HealthUrl -UseBasicParsing -TimeoutSec 3
    return [int]$resp.StatusCode
  } catch {
    $ex = $_.Exception
    if ($ex.Response -and $ex.Response.StatusCode) {
      return [int]$ex.Response.StatusCode.value__
    }
    return 0
  }
}

Write-WatchLog "Watchdog iniciado. adb=$AdbPath interval=${IntervalSeconds}s serial=$Serial health=$HealthUrl"
$lastState = ''

while ($true) {
  try {
    $dev = Get-OnlineSerial
    if (-not $dev) {
      $state = 'NO_DEVICE'
      if ($state -ne $lastState) {
        Write-WatchLog 'Nenhum aparelho adb em estado device (cabo, autorizacao USB ou USB debugging).' 'WARN'
        $lastState = $state
      }
    } else {
      $hasForward = Test-ForwardExists -DeviceSerial $dev
      if (-not $hasForward) {
        $fwd = Ensure-Forward -DeviceSerial $dev
        Write-WatchLog "Forward recriado para $dev ($fwd)." 'WARN'
      }

      $code = Test-LocalHealth
      if ($code -eq 200 -or $code -eq 500) {
        $state = "OK:$dev:health=$code"
        if ($state -ne $lastState) {
          Write-WatchLog "Caminho ok ($dev). /health=$code (500 sem internet validada no aparelho ainda e aceitavel)."
          $lastState = $state
        }
      } else {
        # Forward pode existir mas o Local Server no app esta parado
        $fwd2 = Ensure-Forward -DeviceSerial $dev
        $code2 = Test-LocalHealth
        $state = "DEGRADED:$dev:health=$code2"
        if ($state -ne $lastState) {
          Write-WatchLog "Aparelho $dev presente; /health=$code2 apos reforcar forward ($fwd2). Confira Local Server Start service no SMS Gateway." 'WARN'
          $lastState = $state
        }
      }
    }
  } catch {
    $err = $_.Exception.Message
    if ($err -ne $lastState) {
      Write-WatchLog $err 'ERROR'
      $lastState = $err
    }
  }

  Start-Sleep -Seconds $IntervalSeconds
}
