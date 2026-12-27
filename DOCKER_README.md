# 🐳 Quran App - Docker Deployment

This guide will help you deploy your Quran application using Docker for better performance and easier management of audio files.

## 📋 Prerequisites

- Docker installed on your system
- Docker Compose installed
- Your Quran audio files in `backend/data/quran_audio/` directory

## 🚀 Quick Start

### Option 1: Using Scripts (Recommended)

**Windows:**
```powershell
.\start-docker.ps1
```

**Linux/Mac:**
```bash
chmod +x start-docker.sh
./start-docker.sh
```

### Option 2: Manual Commands

```bash
# Build and start containers
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

## 📁 Directory Structure

```
project/
├── backend/
│   ├── data/
│   │   ├── pages/           # Quran page JSON files
│   │   ├── quran_audio/     # Audio files (1_1.mp3, 1_2.mp3, etc.)
│   │   └── surah-info.json  # Surah information
│   ├── Dockerfile
│   ├── index.js
│   └── package.json
├── docker-compose.yml
├── nginx.conf
└── start-docker.sh/ps1
```

## 🌐 Services

### Backend API (Port 3000)
- **URL:** `http://localhost:3000`
- **Endpoints:**
  - `GET /api/page/:number` - Get Quran page data
  - `GET /api/audio/:surahNum/:ayahNum` - Get audio file
  - `GET /api/surah-info` - Get surah information

### Nginx Proxy (Port 80)
- **URL:** `http://localhost:80`
- **Features:**
  - Caches audio files for better performance
  - Handles CORS automatically
  - Serves static audio files directly
  - Proxies API requests to backend

## 📱 React Native Configuration

Update your React Native app to use the Docker services:

```javascript
// In your React Native app
const LOCAL_HOST = 'YOUR_DOCKER_HOST_IP'; // e.g., '192.168.1.100'
const API_URL = `http://${LOCAL_HOST}:3000/api`;

// For better performance, use Nginx for audio files:
const AUDIO_URL = `http://${LOCAL_HOST}/api/audio`;
```

## 🔧 Configuration Options

### Environment Variables

You can customize the deployment by setting environment variables in `docker-compose.yml`:

```yaml
environment:
  - NODE_ENV=production
  - PORT=3000
  - AUDIO_CACHE_DURATION=31536000  # 1 year in seconds
```

### Volume Mounting

Audio files are mounted as volumes for persistence:

```yaml
volumes:
  - ./backend/data:/app/data  # Persistent data storage
```

## 📊 Monitoring & Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f nginx

# Check container status
docker-compose ps

# Check resource usage
docker stats
```

## 🛠️ Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   # Change ports in docker-compose.yml
   ports:
     - "3001:3000"  # Use different host port
   ```

2. **Audio files not found:**
   ```bash
   # Ensure audio files are in the correct directory
   ls backend/data/quran_audio/
   # Should show files like: 1_1.mp3, 1_2.mp3, etc.
   ```

3. **Permission issues:**
   ```bash
   # Fix file permissions
   chmod -R 755 backend/data/
   ```

### Performance Optimization

1. **Enable audio caching:** Nginx automatically caches audio files for 1 year
2. **Use SSD storage:** Mount audio files on SSD for faster access
3. **Increase worker connections:** Modify `nginx.conf` for higher concurrency

## 🔄 Updates & Maintenance

```bash
# Update containers
docker-compose pull
docker-compose up --build -d

# Clean up unused images
docker system prune -a

# Backup audio files
tar -czf quran_audio_backup.tar.gz backend/data/quran_audio/
```

## 🌍 Production Deployment

For production deployment:

1. Use a reverse proxy (nginx/traefik)
2. Enable HTTPS with SSL certificates
3. Set up monitoring (Prometheus/Grafana)
4. Configure log rotation
5. Set up automated backups

## 📞 Support

If you encounter any issues:

1. Check the logs: `docker-compose logs -f`
2. Verify file permissions and directory structure
3. Ensure Docker has enough resources allocated
4. Check network connectivity between containers
