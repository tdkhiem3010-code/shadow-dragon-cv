@echo off
cd /d "%~dp0"

:: Stop any stale HTTP server listening on port 8765 silently
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8765" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)

:: Start No-Cache Python server completely hidden
where pythonw >nul 2>&1
if %errorlevel%==0 (
    start "" pythonw no_cache_server.py 8765
) else (
    powershell -NoProfile -WindowStyle Hidden -Command "Start-Process python -ArgumentList 'no_cache_server.py','8765' -WindowStyle Hidden"
)

ping 127.0.0.1 -n 2 >nul
set "APP_URL=http://localhost:8765/?v=%RANDOM%%RANDOM%"

:: Launch game maximized
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app=%APP_URL% --start-maximized --autoplay-policy=no-user-gesture-required
) else if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app=%APP_URL% --start-maximized --autoplay-policy=no-user-gesture-required
) else if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app=%APP_URL% --start-maximized --autoplay-policy=no-user-gesture-required
) else (
    start "" "%APP_URL%"
)

:: Automatically minimize the launching Explorer folder & bring SHADOW DRAGON game window to front
start "" /B powershell -NoProfile -WindowStyle Hidden -Command "Add-Type -Name W -Namespace N -MemberDefinition '[DllImport(\"user32.dll\")] public static extern bool ShowWindow(IntPtr h, int n);'; $dir = (Resolve-Path '%~dp0').Path.TrimEnd('\'); Start-Sleep -Milliseconds 900; $app = New-Object -ComObject Shell.Application; foreach($w in $app.Windows()){ try { if($w.Document.Folder.Self.Path.TrimEnd('\') -ieq $dir -or $w.LocationName -like '*shadow dragon*' -or $w.LocationName -like '*Game comvision*'){ [N.W]::ShowWindow([IntPtr]$w.HWND, 6) | Out-Null } } catch {} }; $sh = New-Object -ComObject WScript.Shell; $sh.AppActivate('SHADOW DRAGON') | Out-Null"
exit
