$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Port = 3000
$BaseUrl = "http://127.0.0.1:$Port"
$DataDir = Join-Path $ProjectRoot "data"
$BrowserCandidates = @(
  (Join-Path $env:LOCALAPPDATA "Google\Chrome\Application\chrome.exe"),
  (Join-Path $env:ProgramFiles "Google\Chrome\Application\chrome.exe"),
  (Join-Path ${env:ProgramFiles(x86)} "Google\Chrome\Application\chrome.exe"),
  (Join-Path ${env:ProgramFiles(x86)} "Microsoft\Edge\Application\msedge.exe"),
  (Join-Path $env:ProgramFiles "Microsoft\Edge\Application\msedge.exe")
)

function Show-LaunchError($Message) {
  Add-Type -AssemblyName PresentationFramework
  [System.Windows.MessageBox]::Show(
    $Message,
    "Pingheng launch failed",
    [System.Windows.MessageBoxButton]::OK,
    [System.Windows.MessageBoxImage]::Error
  ) | Out-Null
}

function Test-PinghengRunning {
  try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri "$BaseUrl/api/dashboard" -TimeoutSec 2
    return $response.StatusCode -eq 200
  } catch {
    return $false
  }
}

try {
  if (-not (Test-PinghengRunning)) {
    $node = (Get-Command node -ErrorAction Stop).Source
    New-Item -ItemType Directory -Path $DataDir -Force | Out-Null
    Start-Process `
      -FilePath $node `
      -ArgumentList "server.js" `
      -WorkingDirectory $ProjectRoot `
      -WindowStyle Hidden

    $started = $false
    for ($attempt = 0; $attempt -lt 40; $attempt += 1) {
      Start-Sleep -Milliseconds 250
      if (Test-PinghengRunning) {
        $started = $true
        break
      }
    }

    if (-not $started) {
      throw "The local server did not start in time. Check Node.js and port 3000."
    }
  }

  $browser = $BrowserCandidates |
    Where-Object { Test-Path -LiteralPath $_ } |
    Select-Object -First 1

  if ($browser) {
    Start-Process -FilePath $browser -ArgumentList @("--new-window", $BaseUrl)
  } else {
    Start-Process -FilePath $BaseUrl
  }
} catch {
  Show-LaunchError $_.Exception.Message
}
