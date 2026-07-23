#!/usr/bin/env bash
# ==============================================================================
# Automatic yt-dlp & System Package Update Script
# ==============================================================================

set -e

echo "🔄 Updating yt-dlp binary..."
sudo yt-dlp -U || sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp

echo "Current yt-dlp version: $(yt-dlp --version)"

echo "✅ Update complete!"
