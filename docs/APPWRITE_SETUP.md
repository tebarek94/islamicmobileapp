# Appwrite Setup Guide

Use this checklist to keep the ibnuabas mesjed studet jema mobile app aligned with the Appwrite backend. Adjust the names/IDs if you already use a different naming convention.

## 1. Project & API Keys

1. Create (or select) an Appwrite project.
2. Generate two API keys:
   - **Admin server key** – full access for uploads, re-encoding, deletions (never ship inside the app bundle).
   - **Client key** – read-only scope for public listing calls if you do not expose your endpoint publicly.
3. Add Expo dev URLs (`http://localhost`, `exp://...`) and production domains to the CORS allow-list.
4. Store the values inside `.env` (copy from `env.example`) and load them securely via EAS secrets when building.

## 2. Storage Buckets

Create buckets under *Storage*:

| Bucket ID        | Purpose            | Suggested Rules                                      |
| ---------------- | ------------------ | ---------------------------------------------------- |
| `music-files`    | Compressed audio   | Read: `any` (public) or token based, Write/Delete: admin key only. |
| `pdf-files`      | Optimised PDFs     | Same as above.                                       |

Enable antivirus scanning if available and set per-file size limits (e.g., 25 MB for audio, 15 MB for PDFs).

## 3. Database

Create a database (e.g., `media-db`) with collections:

### `tracks`

| Field            | Type      | Notes                              |
| ---------------- | --------- | ---------------------------------- |
| `title`          | string    | required                           |
| `artist`         | string    | optional / imam name               |
| `storageFileId`  | string    | reference to music bucket file     |
| `duration`       | integer   | seconds (set via Function/ffmpeg)  |
| `size`           | integer   | bytes                              |
| `bitrate`        | integer   | kbps                               |
| `tags`           | array     | e.g., `["lecture","ramadan"]`      |
| `uploadDate`     | datetime  | default now()                      |

### `pdfs`

| Field            | Type      | Notes                              |
| ---------------- | --------- | ---------------------------------- |
| `title`          | string    | required                           |
| `storageFileId`  | string    | reference to pdf bucket file       |
| `size`           | integer   | bytes                              |
| `pages`          | integer   | optional (set via compression task)|

Set collection rules so reads are public (or token gated) and writes require admin key.

## 4. Functions / Processing

Create Appwrite Functions (or an external worker) that:

- Accept storage file IDs and:
  - Run `ffmpeg` to re-encode audio to 96–128 kbps AAC/MP3.
  - Extract duration/bitrate metadata.
  - Compress PDF assets (images, fonts).
- Update the database documents with the processed metadata.
- Generate short-lived signed URLs for secure streaming/downloading if buckets are private.

## 5. Admin Workflow

1. Admin authenticates (email/password or API key) inside the Admin screen.
2. Choose files to upload (audio/PDF).
3. Client uploads to the relevant bucket via `uploadFileToBucket`.
4. On success, call `createDocument` in the corresponding collection with metadata.
5. Trigger the processing Function (via Appwrite `functions.createExecution` or webhook) to compress & enrich metadata.

## 6. Backups & Monitoring

- Schedule storage + database backups.
- Enable audit logs for write/delete operations.
- Create Appwrite Rules or Rate Limits to avoid abusive uploads/downloads.

## 7. Testing Checklist

- Upload > process > list > play > download flows for both simulators and physical devices.
- Slow/Offline network behavior (downloads should resume gracefully).
- Permissions for media library + storage (Android/iOS).
- Background playback controls for audio.

Document any future schema or rule updates here so the mobile code stays in sync.

