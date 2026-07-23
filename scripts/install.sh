#!/usr/bin/env bash
# ==============================================================================
# AWS EC2 Ubuntu System Dependencies Installation Script (Non-Docker)
# ==============================================================================

set -e

echo "🚀 Starting AWS EC2 System Installation..."

# 1. Update APT Package Index
sudo apt-get update && sudo apt-get upgrade -y

# 2. Install Core Tools (curl, git, ffmpeg, build-essential, python3)
echo "📦 Installing essential tools..."
sudo apt-get install -y curl git ffmpeg python3 python3-pip build-essential unzip nginx redis-server

# 3. Install Node.js 20 LTS
if ! command -v node &> /dev/null; then
    echo "🟢 Installing Node.js 20 LTS..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi
echo "Node.js version: $(node -v)"
echo "NPM version: $(npm -v)"

# 4. Install yt-dlp binary
echo "📹 Installing latest yt-dlp binary..."
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp
echo "yt-dlp version: $(yt-dlp --version)"

# 5. Install PM2 Globally
echo "⚡ Installing PM2 Process Manager..."
sudo npm install -g pm2

# 6. Enable and Start Redis & Nginx
echo "⚙️ Enabling system services..."
sudo systemctl enable redis-server
sudo systemctl start redis-server
sudo systemctl enable nginx
sudo systemctl start nginx

echo "✅ Server dependencies successfully installed!"
