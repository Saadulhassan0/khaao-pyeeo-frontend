@echo off
setlocal
set "PS7=%ProgramFiles%\PowerShell\7"
if not exist "%PS7%\pwsh.exe" set "PS7=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\powershell"
if not exist "%PS7%\pwsh.exe" (
  echo PowerShell 7 is unavailable. Install PowerShell 7 and try again.
  exit /b 1
)
set "PATH=%PS7%;%ProgramFiles%\nodejs;%PATH%"
set "SUITE=%~1"
if not defined SUITE set "SUITE=browser"
"%PS7%\pwsh.exe" -NoLogo -NoProfile -File "%~dp0Run-KhaoPiyo-E.ps1" -Suite "%SUITE%"
exit /b %ERRORLEVEL%
