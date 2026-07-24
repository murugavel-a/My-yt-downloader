#!/usr/bin/env bash
set -e

echo "Updating packages..."
apt-get update

echo "Installing FFmpeg..."
apt-get install -y ffmpeg python3 python3-pip curl

echo "Installing yt-dlp..."
pip3 install --upgrade yt-dlp

echo "Installing Node dependencies..."
npm install

echo "Build complete."
