@echo off
echo 🚀 Starting Quran App with Docker...

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed or not in PATH.
    echo Please install Docker Desktop from: https://www.docker.com/products/docker-desktop/
    echo After installation, restart your terminal and try again.
    pause
    exit /b 1
)

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

echo ✅ Docker is available and running!

REM Create necessary directories
echo 📁 Creating necessary directories...
if not exist "backend\data\pages" mkdir "backend\data\pages"
if not exist "backend\data\quran_audio" mkdir "backend\data\quran_audio"

REM Build and start containers
echo 🔨 Building and starting containers...
docker compose up --build -d

if %errorlevel% neq 0 (
    echo ❌ Failed to start containers. Trying with docker-compose...
    docker-compose up --build -d
    if %errorlevel% neq 0 (
        echo ❌ Failed to start containers. Please check the logs.
        pause
        exit /b 1
    )
)

REM Wait for services to start
echo ⏳ Waiting for services to start...
timeout /t 10 /nobreak >nul

REM Check if containers are running
docker ps | findstr "quran-backend" >nul
if %errorlevel% equ 0 (
    echo ✅ Services are running!
    echo.
    echo 🌐 Your Quran API is now available at:
    echo    - Backend API: http://localhost:3000
    echo    - Test endpoint: http://localhost:3000/api/page/1
    echo.
    echo 📱 Update your React Native app to use:
    echo    - const LOCAL_HOST = 'localhost';
    echo    - const API_URL = `http://${LOCAL_HOST}:3000/api`;
    echo.
    echo 🔧 To stop the services, run: docker compose down
    echo 📊 To view logs, run: docker compose logs -f
) else (
    echo ❌ Failed to start services. Check logs with: docker compose logs
)

pause
