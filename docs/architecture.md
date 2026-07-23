# System Architecture Overview

High-level architecture diagram and flow of the Free Video Downloader web application.

```
                  ┌───────────────────────────────┐
                  │    User Browser (Client)      │
                  └──────────────┬────────────────┘
                                 │
                        HTTP / HTTPS (Port 80/443)
                                 │
                  ┌──────────────▼────────────────┐
                  │         Nginx Proxy           │
                  └──────┬─────────────────┬──────┘
                         │                 │
            /api/*       │                 │ / (All static & app pages)
                         │                 │
    ┌────────────────────▼─────┐     ┌─────▼───────────────────┐
    │  Express.js Backend API  │     │   Next.js SSR Frontend  │
    │      (Port 4000)         │     │       (Port 3000)       │
    └─────────────┬────────────┘     └─────────────────────────┘
                  │
     ┌────────────┼───────────────────────────┐
     │            │                           │
┌────▼────┐  ┌────▼────┐              ┌───────▼────────┐
│  Redis  │  │ BullMQ  │              │  yt-dlp Engine │
│  Cache  │  │ Worker  │              │    & FFmpeg    │
└─────────┘  └─────────┘              └───────┬────────┘
                                              │
                                   ┌──────────▼───────────┐
                                   │ storage/temp Storage │
                                   └──────────────────────┘
```

## Key Architectural Principles

1. **Separation of Concerns:** Business logic (`services/`), HTTP routing (`routes/`), request handlers (`controllers/`), and extraction engines (`downloaders/`) are strictly isolated.
2. **Non-Blocking Execution:** Asynchronous video downloads are processed off the main HTTP thread using BullMQ worker queues backed by Redis.
3. **Automatic Cleanup:** Temporary files in `storage/temp/` are deleted immediately after download delivery or by an automated 15-minute background sweeper.
