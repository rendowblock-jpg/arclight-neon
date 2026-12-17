# Run explicitly from Windows with a preconfigured per-user Modal credential.
# All arguments are validated before accessing the encrypted token.
[CmdletBinding()]
param(
  [ValidateSet('07','03','04','09','12','check')]
  [string[]]$Craft = @('check'),
  [ValidateSet('none','front','rear','plan')]
  [string]$Render = 'rear'
)
$ErrorActionPreference = 'Stop'
$python = Join-Path $HOME '.venvs\arclight-forge\Scripts\python.exe'
$path = Join-Path $env:LOCALAPPDATA 'ArclightForge\modal.dpapi'
if (!(Test-Path -LiteralPath $python) -or !(Test-Path -LiteralPath $path)) {
  throw 'Local Modal environment missing. Use forge.py from your authenticated environment.'
}
Add-Type -AssemblyName System.Security
$blob = [IO.File]::ReadAllBytes($path)
$plain = [Security.Cryptography.ProtectedData]::Unprotect($blob,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
$oldId = $env:MODAL_TOKEN_ID
$oldSecret = $env:MODAL_TOKEN_SECRET
try {
  $auth = [Text.Encoding]::UTF8.GetString($plain) | ConvertFrom-Json
  $env:MODAL_TOKEN_ID = $auth.id
  $env:MODAL_TOKEN_SECRET = $auth.secret
  & $python "$PSScriptRoot\forge.py" @Craft --render $Render 2>&1 |
    ForEach-Object { $_.ToString().Replace($auth.id,'[redacted]').Replace($auth.secret,'[redacted]') }
  if ($LASTEXITCODE -ne 0) { throw 'Modal forge failed.' }
} finally {
  [Array]::Clear($plain,0,$plain.Length)
  $auth = $null
  $env:MODAL_TOKEN_ID = $oldId
  $env:MODAL_TOKEN_SECRET = $oldSecret
}
