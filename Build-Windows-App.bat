@echo off
cd /d "%~dp0"

if not exist "node_modules\" (
  echo.
  echo First-time setup: installing tools. This can take a few minutes.
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo Setup failed. Make sure you are connected to the internet, then try again.
    pause
    exit /b 1
  )
)

echo.
echo Building the standalone Windows app...
echo.

call npm run pack
if errorlevel 1 (
  echo.
  echo Build failed. Scroll up to read the error message.
  pause
  exit /b 1
)

echo.
echo ============================================================
echo  DONE! Your app is in:  dist\win-unpacked
echo  Double-click "Asteroids Remastered.exe" in that folder,
echo  or just use your Desktop shortcut.
echo ============================================================
pause
