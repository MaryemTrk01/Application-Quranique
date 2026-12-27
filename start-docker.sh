#!/bin/bash

echo "🚀 Starting Quran App with Docker..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Create necessary directories if they don't exist
echo "📁 Creating necessary directories..."
mkdir -p backend/data/pages
mkdir -p backend/data/quran_audio

# Build and start the containers
echo "🔨 Building and starting containers..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check if services are running
if docker-compose ps | grep -q "Up"; then
    echo "✅ Services are running!"
    echo ""
    echo "🌐 Your Quran API is now available at:"
    echo "   - Backend API: http://localhost:3000"
    echo "   - Nginx (with audio caching): http://localhost:80"
    echo ""
    echo "📱 Update your React Native app to use:"
    echo "   - For API calls: http://YOUR_IP:3000"
    echo "   - For audio files: http://YOUR_IP:80/api/audio/"
    echo ""
    echo "🔧 To stop the services, run: docker-compose down"
    echo "📊 To view logs, run: docker-compose logs -f"
else
    echo "❌ Failed to start services. Check logs with: docker-compose logs"
    exit 1
fi
