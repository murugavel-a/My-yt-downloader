# Free Video Downloader (AWS EC2 Architecture)

A production-ready, high-performance online media downloader built with Next.js, Express.js, BullMQ, Redis, yt-dlp, and FFmpeg. Optimized for non-Docker deployment on AWS EC2 with Nginx and PM2.

---

## 📁 Repository Structure

```
.
├── frontend/             # Next.js App Router Frontend
├── backend/              # Express.js API & BullMQ Workers
│   ├── src/
│   │   ├── config/       # App & environment configuration
│   │   ├── controllers/  # HTTP request controllers
│   │   ├── downloaders/  # Isolated yt-dlp extractors
│   │   ├── helpers/      # Platform detectors
│   │   ├── middleware/   # Rate limiters & error handlers
│   │   ├── routes/       # API endpoints
│   │   ├── services/     # Business logic layer
│   │   ├── utils/        # Sanitizers & logger
│   │   └── validators/   # Request input validation
│   └── storage/          # Local runtime storage (temp, logs, downloads)
├── nginx/                # Nginx reverse proxy configuration
├── scripts/              # EC2 automation scripts (install, deploy, update, cleanup, backup)
└── docs/                 # Documentation (deployment, API, architecture, troubleshooting)
```

---

## ⚡ Quick Start (Local Development)

### 1. Start Redis
```bash
redis-server
```

### 2. Start Backend API
```bash
cd backend
npm install
npm run dev
```

### 3. Start Next.js Frontend
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 Deployment

### Render Deployment (Recommended for Quick Cloud Hosting)

1. Create a **Web Service** on [Render](https://render.com).
2. Connect your GitHub repository.
3. Configure service settings:
   - **Root Directory**: `backend`
   - **Build Command**: `./render-build.sh`
   - **Start Command**: `npm start`
4. Set Environment Variables in Render Dashboard:
   - `NODE_ENV`: `production`
   - `FRONTEND_URL`: `https://your-frontend-domain.com`
   - `REDIS_URL`: `redis://red-xxx:6379` (Internal or external Redis connection string)
   - `YT_DLP_PATH`: (Optional; auto-detects `/usr/local/bin/yt-dlp`)
   - `FFMPEG_PATH`: (Optional; auto-detects `/usr/bin/ffmpeg`)

#### Common Render Deployment Issues:
- **Permission Denied (`./render-build.sh`)**: Ensure the build script is executable in Git (`git update-index --chmod=+x backend/render-build.sh`).
- **Redis Connection Error**: Ensure a Redis instance (e.g. Render Redis service) is running and `REDIS_URL` or `REDIS_HOST` is configured in your web service settings.
- **Memory Limit / OOM**: Large video multiplexing requires adequate RAM; configure worker concurrency in `queue.js` if deploying on free/low-tier instances.

---

### AWS EC2 Deployment

Refer to [`docs/deployment.md`](./docs/deployment.md) for full step-by-step instructions.

```bash
# Automated EC2 Installation
chmod +x scripts/*.sh
./scripts/install.sh

# Deployment
./scripts/deploy.sh
```

---

## 📄 Documentation

- [Deployment Guide](./docs/deployment.md)
- [API Reference](./docs/api.md)
- [Architecture Diagram](./docs/architecture.md)
- [Troubleshooting](./docs/troubleshooting.md)

---

## 📜 License

MIT License
