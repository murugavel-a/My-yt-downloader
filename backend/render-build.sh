#!/usr/bin/env bash
set -e

echo "=== Render Build Process Started ==="

echo "1. Installing Node dependencies..."
npm install

echo "2. Installing latest standalone yt-dlp binary..."
mkdir -p ./bin
curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o ./bin/yt-dlp
chmod +x ./bin/yt-dlp

echo "3. Verifying yt-dlp binary..."
./bin/yt-dlp --version || echo "Warning: ./bin/yt-dlp version check failed"

# Fallback: try python pip install if available
if command -v pip3 >/dev/null 2>&1; then
  echo "Installing yt-dlp via pip3 (user mode)..."
  pip3 install --upgrade yt-dlp --user || true
elif command -v pip >/dev/null 2>&1; then
  echo "Installing yt-dlp via pip (user mode)..."
  pip install --upgrade yt-dlp --user || true
fi

echo "=== Build Complete. yt-dlp binary ready at ./bin/yt-dlp ==="
