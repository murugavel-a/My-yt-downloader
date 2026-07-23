# Troubleshooting & Operational Guide

Common operational scenarios, error codes, and resolution steps for AWS EC2 deployment.

---

## 1. Common Error Codes

### `INSTAGRAM_UNAVAILABLE` (HTTP 503)
- **Cause:** Instagram cookies in `backend/instagram_cookies.txt` have expired or Instagram is blocking requests.
- **Fix:**
  1. Log into Instagram in your desktop browser.
  2. Export your cookies using a browser extension (e.g., *Get cookies.txt LOCALLY*).
  3. Replace the content of `/home/ubuntu/app/backend/instagram_cookies.txt`.
  4. Run `pm2 restart downloader-backend`.

### `RATE_LIMITED` (HTTP 429)
- **Cause:** YouTube or Instagram has temporarily rate-limited your EC2 instance IP address.
- **Fix:** Ensure Redis is running and verify rate limits in `backend/src/config/index.js`.

---

## 2. Server Management Commands

### Check PM2 Application Status
```bash
pm2 status
```

### View Live Logs
```bash
pm2 logs downloader-backend --lines 100
pm2 logs downloader-frontend --lines 100
```

### Update yt-dlp Binary
```bash
cd /home/ubuntu/app
./scripts/update.sh
```
