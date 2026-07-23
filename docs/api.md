# REST API Documentation

Base URL: `http://localhost:4000/api` (Development) | `https://freevideodownloader.com/api` (Production)

---

## 1. System Health Status

### `GET /api/status`
Returns the status of all supported extraction platforms.

**Response `200 OK`**:
```json
{
  "status": "ok",
  "platforms": {
    "youtube": { "available": true, "message": "Operational" },
    "pinterest": { "available": true, "message": "Operational" },
    "instagram": {
      "available": true,
      "lastCheckTime": "2026-07-23T20:00:00.000Z",
      "lastCheckStatus": "PASSED",
      "message": "Operational"
    }
  }
}
```

---

## 2. Extract Metadata

### `POST /api/metadata`
Parses media information from a YouTube, Instagram, or Pinterest URL.

**Request Body**:
```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
}
```

**Response `200 OK`**:
```json
{
  "platform": "youtube",
  "title": "Rick Astley - Never Gonna Give You Up",
  "thumbnail": "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  "duration": 213,
  "formats": [
    {
      "format_id": "137",
      "ext": "mp4",
      "resolution": "1080p",
      "filesize": 45200100,
      "vcodec": "avc1.640028",
      "acodec": "none",
      "fps": 30,
      "isAudioOnly": false
    }
  ]
}
```

---

## 3. Create Download Job

### `POST /api/download`
Creates an asynchronous download job in the BullMQ queue.

**Request Body**:
```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "format_id": "137",
  "isAudioOnly": false,
  "title": "Rick Astley - Never Gonna Give You Up"
}
```

**Response `200 OK`**:
```json
{
  "jobId": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6"
}
```

---

## 4. Real-Time Progress SSE Stream

### `GET /api/progress/:jobId`
Server-Sent Events (SSE) stream emitting real-time download progress.

**Data Stream Format**:
```data
data: {"state":"downloading","percent":45.2,"speed":"3.2MB/s","downloaded":"15.4 MB / 34.0 MB","eta":"00:05"}

data: {"state":"completed","percent":100,"downloadUrl":"/api/file/f81d4fae-7dec-11d0-a765-00a0c91e6bf6"}
```

---

## 5. File Download Endpoint

### `GET /api/file/:jobId`
Streams the completed media file to the user's browser with sanitized content-disposition header.
