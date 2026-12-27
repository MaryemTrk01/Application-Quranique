Write-Host "🚀 Starting Quran App with Docker..." -ForegroundColor Green

# Check if Docker is running
try {
    docker info | Out-Null
} catch {
    Write-Host "❌ Docker is not running. Please start Docker first." -ForegroundColor Red
    exit 1
}

# Create necessary directories if they don't exist
Write-Host "📁 Creating necessary directories..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path "backend\data\pages" | Out-Null
New-Item -ItemType Directory -Force -Path "backend\data\quran_audio" | Out-Null

# Build and start the containers
Write-Host "🔨 Building and starting containers..." -ForegroundColor Yellow
docker-compose up --build -d

# Wait for services to be ready
Write-Host "⏳ Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check if services are running
$runningServices = docker-compose ps
if ($runningServices -match "Up") {
    Write-Host "✅ Services are running!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🌐 Your Quran API is now available at:" -ForegroundColor Cyan
    Write-Host "   - Backend API: http://localhost:3000" -ForegroundColor White
    Write-Host "   - Nginx (with audio caching): http://localhost:80" -ForegroundColor White
    Write-Host ""
    Write-Host "📱 Update your React Native app to use:" -ForegroundColor Cyan
    Write-Host "   - For API calls: http://YOUR_IP:3000" -ForegroundColor White
    Write-Host "   - For audio files: http://YOUR_IP:80/api/audio/" -ForegroundColor White
    Write-Host ""
    Write-Host "🔧 To stop the services, run: docker-compose down" -ForegroundColor Yellow
    Write-Host "📊 To view logs, run: docker-compose logs -f" -ForegroundColor Yellow
} else {
    Write-Host "❌ Failed to start services. Check logs with: docker-compose logs" -ForegroundColor Red
    exit 1
}
