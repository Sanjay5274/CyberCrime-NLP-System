@echo off
echo ==========================================
echo Starting Cybercrime Reporting Platform...
echo ==========================================

:: Start Flask Backend
echo [1/4] Starting Backend Server...
start "BACKEND" cmd /k "cd Cyberthon_Backend\backend && .\venv\Scripts\activate && python app.py"

:: Give backend a second to initialize
timeout /t 2 /nobreak > nul

:: Start User Frontend
echo [2/4] Starting User Frontend...
start "USER_FRONTEND" cmd /k "cd cyber-frontend\frontend && npm run dev"

:: Start Police Dashboard
echo [3/4] Starting Police Dashboard...
start "POLICE_DASHBOARD" cmd /k "cd police-dashboard && npm run dev"

:: Start Admin Dashboard
echo [4/4] Starting Admin Dashboard...
start "ADMIN_DASHBOARD" cmd /k "cd admin-dashboard && npm run dev"

echo ==========================================
echo All services are starting in separate windows.
echo Keep those windows open while working!
echo ==========================================
pause
