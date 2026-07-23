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

## 🚀 AWS EC2 Deployment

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
