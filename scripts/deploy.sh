#!/usr/bin/env bash
# ==============================================================================
# AWS EC2 Production Zero-Downtime Deployment Script
# ==============================================================================

set -e

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "🚀 Starting Production Deployment in ${APP_DIR}..."

cd "${APP_DIR}"

# 1. Pull Latest Code from Git
echo "📥 Pulling latest git repository updates..."
git pull origin main

# 2. Build Backend Dependencies
echo "📦 Installing backend dependencies..."
cd "${APP_DIR}/backend"
npm ci --production

# 3. Build Frontend Dependencies & Production Bundle
echo "🎨 Building Next.js frontend production bundle..."
cd "${APP_DIR}/frontend"
npm ci
npm run build

# 4. Restart Application Services via PM2
echo "⚡ Reloading PM2 process manager..."
cd "${APP_DIR}/backend"
pm2 startOrReload ecosystem.config.js --env production
pm2 save

echo "🎉 Deployment successfully completed!"
