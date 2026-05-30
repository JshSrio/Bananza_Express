@echo off
REM FILLÉT Setup Script for Windows
REM This script helps you set up and run the FILLÉT delivery system

echo.
echo 🍽️  FILLÉT - Elevated. Delivered.
echo ==================================
echo.

REM Check for Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed.
    echo    Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found
node --version

REM Check for pnpm
where pnpm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  pnpm is not installed.
    echo    Installing pnpm globally...
    call npm install -g pnpm
)

echo ✅ pnpm found
pnpm --version

REM Install dependencies
echo.
echo 📦 Installing dependencies...
call pnpm install

if %ERRORLEVEL% EQU 0 (
    echo ✅ Dependencies installed successfully!
) else (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ==================================
echo ✅ Setup complete!
echo.
echo To start the development server:
echo   pnpm dev
echo.
echo To build for production:
echo   pnpm run build
echo.
echo To run the admin system:
echo   cd admin-system ^&^& python admin.py
echo.
echo 📖 For more details, read DEPLOYMENT.md
echo ==================================
echo.
pause
