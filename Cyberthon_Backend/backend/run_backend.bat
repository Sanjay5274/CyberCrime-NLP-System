@echo off
echo Starting CyberCrime Backend...
set VENV_PATH=.\venv\Scripts\python.exe

if not exist %VENV_PATH% (
    echo [ERROR] Virtual environment not found at .\venv
    echo Please ensure you are in the backend directory and venv is created.
    pause
    exit /b 1
)

echo [INFO] Using Virtual Environment Python...
%VENV_PATH% app.py
pause
