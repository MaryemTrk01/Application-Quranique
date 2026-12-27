# 🐳 Docker Installation & Setup Guide

## 📋 Prerequisites Installation

### 1. Install Docker Desktop

**Windows:**
1. Download Docker Desktop from: https://www.docker.com/products/docker-desktop/
2. Run the installer and follow the setup wizard
3. Restart your computer when prompted
4. Launch Docker Desktop and wait for it to start

**Alternative for Windows (using Chocolatey):**
```powershell
# Install Chocolatey first if not installed
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install Docker Desktop
choco install docker-desktop
```

### 2. Verify Installation

Open PowerShell or Command Prompt and run:
```bash
docker --version
docker compose version
```

You should see version information for both commands.

## 🚀 Quick Start (After Docker Installation)

### Option 1: Using Docker Compose (Recommended)

```bash
# Navigate to your project directory
cd "C:\Users\trkma\Desktop\project stage"

# Build and start containers
docker compose up --build -d

# Check if containers are running
docker compose ps

# View logs
docker compose logs -f
```

### Option 2: Manual Docker Commands

```bash
# Build the backend image
docker build -t quran-backend ./backend

# Run the backend container
docker run -d \
  --name quran-backend \
  -p 3000:3000 \
  -v "./backend/data:/app/data" \
  quran-backend

# Check if container is running
docker ps
```

## 🌐 Access Your Application

After successful deployment:

- **Backend API:** http://localhost:3000
- **Audio files:** http://localhost:3000/api/audio/1/1
- **Page data:** http://localhost:3000/api/page/1

## 📱 Update React Native App

Update your React Native app configuration:

```javascript
// In QuranPage.tsx and App.tsx
const LOCAL_HOST = 'localhost'; // or your Docker host IP
const API_URL = `http://${LOCAL_HOST}:3000/api`;
```

## 🛠️ Alternative: Run Without Docker

If you prefer not to use Docker, you can run the backend directly:

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start the server
npm start
```

The server will be available at http://localhost:3000

## 📊 Monitoring & Management

### Useful Docker Commands

```bash
# View running containers
docker ps

# View all containers (including stopped)
docker ps -a

# View container logs
docker logs quran-backend

# Stop containers
docker compose down

# Remove containers and images
docker compose down --rmi all

# Clean up unused Docker resources
docker system prune -a
```

### Container Management

```bash
# Enter container shell
docker exec -it quran-backend sh

# Copy files to/from container
docker cp ./audio_file.mp3 quran-backend:/app/data/quran_audio/
docker cp quran-backend:/app/data/pages ./backup/

# Restart container
docker restart quran-backend
```

## 🔧 Troubleshooting

### Common Issues

1. **Docker not found:**
   - Ensure Docker Desktop is installed and running
   - Restart your terminal after installation
   - Check if Docker is in your system PATH

2. **Port already in use:**
   ```bash
   # Find what's using port 3000
   netstat -ano | findstr :3000
   
   # Kill the process (replace PID with actual process ID)
   taskkill /PID <PID> /F
   ```

3. **Permission denied:**
   ```bash
   # On Windows, run PowerShell as Administrator
   # On Linux/Mac, use sudo
   sudo docker compose up --build -d
   ```

4. **Container won't start:**
   ```bash
   # Check logs for errors
   docker logs quran-backend
   
   # Check container status
   docker inspect quran-backend
   ```

### Performance Issues

1. **Slow audio loading:**
   - Ensure audio files are in the correct directory
   - Check file permissions
   - Monitor container resource usage: `docker stats`

2. **High memory usage:**
   - Limit container memory in docker-compose.yml:
   ```yaml
   deploy:
     resources:
       limits:
         memory: 512M
   ```

## 📞 Support

If you encounter issues:

1. Check Docker Desktop is running
2. Verify your project structure matches the expected layout
3. Ensure audio files are in `backend/data/quran_audio/`
4. Check container logs: `docker logs quran-backend`
5. Try restarting Docker Desktop

## 🎯 Next Steps

Once Docker is working:

1. Test the API endpoints
2. Update your React Native app configuration
3. Test audio playback from the containerized backend
4. Consider setting up nginx for better performance (included in docker-compose.yml)
