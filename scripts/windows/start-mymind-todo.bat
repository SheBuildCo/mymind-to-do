@echo off
setlocal enableextensions

set "SCRIPT_DIR=%~dp0"
set "REPO_ROOT=%SCRIPT_DIR%..\.."
pushd "%REPO_ROOT%" || exit /b 1

if not exist "node_modules" (
    call npm install
    if errorlevel 1 goto :error
)

if not exist "dist" (
    call npm run build
    if errorlevel 1 goto :error
)

set "PORT=4173"
set "URL=http://localhost:%PORT%"

netstat -ano | findstr ":%PORT% " | findstr "LISTENING" >nul
if errorlevel 1 (
    start "MyMind To-Do server" /min cmd /c "npm run preview"

    set "TRIES=0"
    :waitloop
    timeout /t 1 /nobreak >nul
    netstat -ano | findstr ":%PORT% " | findstr "LISTENING" >nul
    if errorlevel 1 (
        set /a TRIES+=1
        if %TRIES% LSS 30 goto :waitloop
    )
)

set "CHROME1=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "CHROME2=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
set "EDGE1=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
set "EDGE2=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"

if exist "%CHROME1%" (
    start "" "%CHROME1%" --app=%URL%
    goto :done
)
if exist "%CHROME2%" (
    start "" "%CHROME2%" --app=%URL%
    goto :done
)
if exist "%EDGE1%" (
    start "" "%EDGE1%" --app=%URL%
    goto :done
)
if exist "%EDGE2%" (
    start "" "%EDGE2%" --app=%URL%
    goto :done
)
rem Neither Chrome nor Edge found at their default install paths - fall back
rem to the system default browser (no app-mode window, but still works).
start "" "%URL%"

:done
popd
exit /b 0

:error
rem This whole script normally runs hidden (launched via the .vbs wrapper),
rem so open a visible window to explain the failure instead of failing silently.
start "MyMind To-Do - failed to start" cmd /k "echo MyMind To-Do failed to start.&& echo Make sure Node.js and npm are installed and on your PATH, then try&& echo running this file directly from a terminal to see the full error:&& echo   %~f0&& echo.&& pause"
popd
exit /b 1
