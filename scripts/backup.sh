#!/usr/bin/env bash
# ==============================================================================
# Backup Script for Logs & Environment Configuration
# ==============================================================================

set -e

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${APP_DIR}/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

mkdir -p "${BACKUP_DIR}"

echo "📦 Creating backup package: backup_${TIMESTAMP}.tar.gz..."
tar -czf "${BACKUP_DIR}/backup_${TIMESTAMP}.tar.gz" \
    -C "${APP_DIR}" \
    backend/.env \
    frontend/.env.local \
    backend/storage/logs 2>/dev/null || true

echo "✅ Backup saved to ${BACKUP_DIR}/backup_${TIMESTAMP}.tar.gz"
