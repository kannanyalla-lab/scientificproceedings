@echo off
setlocal
title KIMSHEALTH Scientific Proceedings
rem ------------------------------------------------------------------
rem  Runs the KIMSHEALTH Scientific Proceedings website on this PC,
rem  and updates it to the latest version from GitHub.
rem  Keep this file anywhere (for example on your Desktop) and double-click it.
rem  The website is kept in: %USERPROFILE%\KIMSHEALTH-Proceedings
rem ------------------------------------------------------------------
set "APP=%USERPROFILE%\KIMSHEALTH-Proceedings"
set "REPO=https://github.com/kannanyalla-lab/scientificproceedings"
set "BRANCH=claude/journal-site"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is not installed. Install the LTS version from https://nodejs.org
  echo  then double-click this file again.
  echo.
  pause
  exit /b 1
)

if not exist "%APP%\package.json" (
  echo.
  echo  First time setup: downloading the website...
  call :download || goto :fail
  goto :install
)

echo.
echo  ==============================================
echo    KIMSHEALTH Scientific Proceedings
echo  ==============================================
echo    1. Start the website
echo    2. Update to the latest version, then start
echo.
choice /c 12 /n /t 15 /d 1 /m "  Press 1 or 2 (starts automatically in 15 seconds): "
if errorlevel 2 (
  echo.
  echo  Checking for a new version...
  call :download || goto :fail
)
goto :install

:install
rem Packages are only reinstalled when the list of packages (package-lock.json)
rem has changed since the last install. Otherwise this step is skipped.
cd /d "%APP%"
if exist "node_modules\.ksp-installed-lock.json" (
  fc /b "package-lock.json" "node_modules\.ksp-installed-lock.json" >nul 2>nul && goto :start
)
echo.
echo  Installing packages. This takes a minute or two...
copy /y "package-lock.json" "%TEMP%\ksp-lock.json" >nul
call npm install --no-audit --no-fund --prefer-offline
if errorlevel 1 goto :fail
copy /y "%TEMP%\ksp-lock.json" "node_modules\.ksp-installed-lock.json" >nul

:start
cd /d "%APP%"
echo.
echo  Starting the website. Your browser will open at http://localhost:3000
echo  Editor panel: http://localhost:3000/admin  (editor@example.com / admin123)
echo  To stop the website, close this window.
echo.
start "" /min cmd /c "timeout /t 20 /nobreak >nul & start http://localhost:3000"
call npm run dev
echo.
pause
exit /b 0

:download
rem Asks GitHub which version is the latest. If this PC already has it, nothing
rem is downloaded. Otherwise it downloads the code and copies it into %APP%,
rem keeping your settings (.env), database (.data) and uploaded files (uploads).
rem PowerShell's progress bar is switched off because it makes downloading and
rem unzipping many times slower; curl.exe and tar.exe (built into Windows 10
rem and 11) do the work when they are there.
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';" ^
  "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12;" ^
  "$ver = Join-Path $env:APP '.ksp-version'; $sha = '';" ^
  "$api = ($env:REPO -replace 'https://github.com/', 'https://api.github.com/repos/') + '/commits/' + $env:BRANCH;" ^
  "try { $sha = [string](Invoke-RestMethod -UseBasicParsing -TimeoutSec 30 -Headers @{ 'User-Agent' = 'ksp-website-bat' } $api).sha } catch { $sha = '' };" ^
  "if ($sha -and (Test-Path $ver) -and ((Get-Content $ver -Raw).Trim() -eq $sha)) { Write-Host '  You already have the latest version.'; exit 0 };" ^
  "if ($sha) { $url = $env:REPO + '/archive/' + $sha + '.zip' } else { $url = $env:REPO + '/archive/refs/heads/' + $env:BRANCH + '.zip' };" ^
  "$tmp = Join-Path $env:TEMP 'ksp-download';" ^
  "if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force };" ^
  "$out = Join-Path $tmp 'files';" ^
  "New-Item -ItemType Directory $out | Out-Null;" ^
  "$zip = Join-Path $tmp 'site.zip';" ^
  "Write-Host '  Downloading the latest version (about 55 MB)...';" ^
  "if (Get-Command curl.exe -ErrorAction SilentlyContinue) {" ^
  "  $ErrorActionPreference = 'Continue'; & curl.exe -fL --progress-bar --retry 3 -o $zip $url; $code = $LASTEXITCODE; $ErrorActionPreference = 'Stop';" ^
  "  if ($code -ne 0) { throw 'Download failed.' }" ^
  "} else { Invoke-WebRequest -UseBasicParsing $url -OutFile $zip };" ^
  "Write-Host '  Unpacking...';" ^
  "$unzipped = $false;" ^
  "if (Get-Command tar.exe -ErrorAction SilentlyContinue) {" ^
  "  $ErrorActionPreference = 'Continue'; & tar.exe -xf $zip -C $out 2>$null; $unzipped = ($LASTEXITCODE -eq 0); $ErrorActionPreference = 'Stop'" ^
  "};" ^
  "if (-not $unzipped) { Remove-Item $out -Recurse -Force; New-Item -ItemType Directory $out | Out-Null; Expand-Archive $zip $out -Force };" ^
  "$src = Get-ChildItem $out -Directory | Select-Object -First 1;" ^
  "if (-not $src) { throw 'The download was empty.' };" ^
  "Write-Host '  Copying the new files...';" ^
  "New-Item -ItemType Directory -Force $env:APP | Out-Null;" ^
  "robocopy $src.FullName $env:APP /E /XD .data uploads node_modules .next /XF .env /NFL /NDL /NJH /NJS /NP | Out-Null;" ^
  "if ($LASTEXITCODE -ge 8) { throw 'Copying files failed.' };" ^
  "if ($sha) { Set-Content -Path $ver -Value $sha -Encoding Ascii };" ^
  "Remove-Item $tmp -Recurse -Force;" ^
  "Write-Host '  Updated.';" ^
  "exit 0"
if errorlevel 1 exit /b 1
exit /b 0

:fail
echo.
echo  Something went wrong. Check your internet connection and try again.
echo  If it keeps failing, send a screenshot of this window to Claude.
echo.
pause
exit /b 1
