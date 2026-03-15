@echo off
echo ========================================
echo  Smoking Cessation Platform - Quick Start
echo ========================================
echo.

echo [1/2] Starting Backend Server...
start "Backend API" cmd /k "python api_server_enhanced.py"
timeout /t 3 >nul

echo [2/2] Starting Frontend Server...
cd WebForSmokingPrevention
start "Frontend Dev Server" cmd /k "npm run dev"
cd ..

echo.
echo ========================================
echo  Servers Starting!
echo ========================================
echo.
echo Backend API: http://localhost:5000
echo Frontend: http://localhost:5173
echo Admin Panel: http://localhost:5173/admin
echo.
echo Press any key to close this window...
pause >nul
