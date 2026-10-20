# imprimir.ps1 — imprime arquivo no Windows a partir do WSL
# PDF: via SumatraPDF (-print-to), sem depender de associacao de arquivos.
# Demais tipos: verbo Print do programa associado, com a impressora alvo
# definida como padrao temporaria (restaurada ao final).
param(
  [Parameter(Mandatory = $true)][string]$FilePath,
  [string]$PrinterName = "",
  [string]$PrinterMatch = "Xerox"
)
$ErrorActionPreference = 'Stop'

# --- resolve a impressora alvo ---
$printer = $null
if ($PrinterName -ne "") {
  $printer = Get-Printer -Name $PrinterName -ErrorAction SilentlyContinue
  if (-not $printer) {
    Write-Error "Impressora nao encontrada: '$PrinterName'. Liste com: imprimir --list"
    exit 1
  }
}
else {
  $printer = Get-Printer | Where-Object { $_.Name -match $PrinterMatch } | Select-Object -First 1
  if (-not $printer) {
    Write-Error ("Nenhuma impressora correspondendo a '$PrinterMatch'. " +
      "Adicione o compartilhamento no Windows (ex.: \\PC\\Xerox B210 em " +
      "Configuracoes > Bluetooth e dispositivos > Impressoras) ou use --printer NOME.")
    exit 1
  }
}
$name = $printer.Name

# --- verifica arquivo ---
if (-not (Test-Path -LiteralPath $FilePath)) {
  Write-Error "Arquivo nao encontrado no Windows: $FilePath"
  exit 1
}

Write-Output "Impressora alvo : $name"
$ext = [IO.Path]::GetExtension($FilePath).ToLowerInvariant()

# --- caminho 1: PDF via SumatraPDF (silencioso, direto na impressora) ---
if ($ext -eq '.pdf') {
  $sumatra = @(
    "$env:LOCALAPPDATA\SumatraPDF\SumatraPDF.exe",
    'C:\Program Files\SumatraPDF\SumatraPDF.exe',
    'C:\Program Files (x86)\SumatraPDF\SumatraPDF.exe'
  ) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
  if (-not $sumatra) {
    $cmd = Get-Command SumatraPDF.exe -ErrorAction SilentlyContinue
    if ($cmd) { $sumatra = $cmd.Source }
  }
  if ($sumatra) {
    # SumatraPDF e app GUI: usar Start-Process -Wait para capturar o ExitCode
    $proc = Start-Process -FilePath $sumatra -Wait -PassThru -WindowStyle Hidden `
      -ArgumentList @('-print-to', "`"$name`"", '-silent', '-exit-on-print', "`"$FilePath`"")
    if ($proc.ExitCode -ne 0) {
      Write-Error "SumatraPDF retornou codigo $($proc.ExitCode)"
      exit 1
    }
    Write-Output "OK: enviado para a fila de '$name'"
    exit 0
  }
  Write-Output "Aviso: SumatraPDF nao encontrado; tentando verbo Print do Windows..."
}

# --- caminho 2: verbo Print com impressora padrao temporaria ---
$prev = (Get-CimInstance Win32_Printer | Where-Object { $_.Default -eq $true } |
  Select-Object -First 1).Name
if ($prev) { Write-Output "Padrao anterior : $prev" }

try {
  if ($prev -ne $name) {
    & rundll32.exe printui.dll,PrintUIEntry /y /n "$name"
  }
  # o verbo Print usa o programa associado ao tipo de arquivo
  Start-Process -FilePath $FilePath -Verb Print
  # aguarda o spooler receber o trabalho antes de restaurar a padrao
  Start-Sleep -Seconds 8
}
finally {
  if ($prev -and $prev -ne $name) {
    & rundll32.exe printui.dll,PrintUIEntry /y /n "$prev"
  }
}
Write-Output "OK: enviado para a fila de '$name'"
