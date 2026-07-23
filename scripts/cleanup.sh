#!/usr/bin/env bash
# ==============================================================================
# Storage Cleanup Script (Deletes files older than 15 mins)
# ==============================================================================

set -e

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMP_DIR="${APP_DIR}/backend/storage/temp"

if [ -d "${TEMP_DIR}" ]; then
    echo "🧹 Cleaning temporary storage directory: ${TEMP_DIR}..."
    find "${TEMP_DIR}" -type f -mmin +15 -delete
    echo "✅ Temp directory cleanup complete!"
else
    echo "⚠️ Temp directory does not exist: ${TEMP_DIR}"
fi
