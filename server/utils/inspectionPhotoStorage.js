const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const InspectionReportPhoto = require('../model/inspectionReportPhotoSchema');

const UPLOAD_DIR = path.join(__dirname, '../public/uploads/inspection-reports');
const PUBLIC_URL_PREFIX = '/uploads/inspection-reports/';

// Strict raster image allowlist (explicitly excludes SVG/HTML/XML)
const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};

const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
};

const DATA_URL_REGEX = /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=\r\n]+)$/i;
const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+$/;
const MAX_SINGLE_PHOTO_BYTES = 12 * 1024 * 1024; // 12MB safety cap per single decoded image

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

/**
 * Normalize an absolute API upload URL (e.g. https://api.globalgate.sarl/uploads/inspection-reports/x.jpg)
 * back into its clean relative path (/uploads/inspection-reports/x.jpg) for portable DB storage.
 */
function normalizeExistingUploadUrl(value) {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  const idx = trimmed.indexOf(PUBLIC_URL_PREFIX);
  if (idx !== -1 && /^https?:\/\//i.test(trimmed)) {
    const rel = trimmed.slice(idx);
    const filename = rel.slice(PUBLIC_URL_PREFIX.length);
    if (SAFE_FILENAME_REGEX.test(filename)) {
      return rel;
    }
  }
  return value;
}

/**
 * Decode a single Base64 data:image/... string into a binary file on disk
 * and persist a durable copy in InspectionReportPhoto, returning its static URL.
 */
async function offloadSingleBase64Image(dataUrl, reportId = '') {
  if (typeof dataUrl !== 'string') return dataUrl;
  const trimmed = dataUrl.trim();
  if (!trimmed.startsWith('data:')) {
    return normalizeExistingUploadUrl(trimmed);
  }

  const match = DATA_URL_REGEX.exec(trimmed);
  if (!match) {
    // Reject non-raster data URLs (e.g. SVG) or malformed data URIs safely
    throw new Error('Unsupported inspection photo format. Please upload JPEG, PNG, WebP, or GIF images.');
  }

  const mime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const ext = MIME_TO_EXT[mime] || 'jpg';
  const base64Body = match[2].replace(/\s+/g, '');
  const buffer = Buffer.from(base64Body, 'base64');

  if (!buffer.length) {
    throw new Error('Empty image payload');
  }
  if (buffer.length > MAX_SINGLE_PHOTO_BYTES) {
    throw new Error('Single inspection photo exceeds maximum allowed size (12MB).');
  }

  const filename = `ir-${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const fullPath = path.join(UPLOAD_DIR, filename);

  // 1. Save to local disk cache
  try {
    ensureUploadDir();
    await fs.promises.writeFile(fullPath, buffer);
  } catch (diskErr) {
    console.warn('[InspectionPhotoStorage] Disk write warning:', diskErr.message);
  }

  // 2. Persist binary in standalone MongoDB collection so photos survive Railway redeploys
  if (mongoose.connection.readyState === 1) {
    await InspectionReportPhoto.create({
      filename,
      contentType: mime,
      data: buffer,
      size: buffer.length,
      reportId: reportId ? String(reportId) : ''
    });
  }

  return `${PUBLIC_URL_PREFIX}${filename}`;
}

/**
 * Recursively walk a photo array or section structure and offload any Base64 image strings.
 */
async function offloadPhotoCollection(list, reportId = '') {
  if (!Array.isArray(list)) return list;
  const result = [];
  for (const item of list) {
    if (typeof item === 'string') {
      result.push(await offloadSingleBase64Image(item, reportId));
    } else if (item && typeof item === 'object') {
      const copy = { ...item };
      if (typeof copy.url === 'string') {
        copy.url = await offloadSingleBase64Image(copy.url, reportId);
      }
      if (typeof copy.src === 'string') {
        copy.src = await offloadSingleBase64Image(copy.src, reportId);
      }
      if (typeof copy.image === 'string') {
        copy.image = await offloadSingleBase64Image(copy.image, reportId);
      }
      if (typeof copy.data === 'string' && copy.data.startsWith('data:image/')) {
        copy.data = await offloadSingleBase64Image(copy.data, reportId);
      }
      if (Array.isArray(copy.photos)) {
        copy.photos = await offloadPhotoCollection(copy.photos, reportId);
      }
      if (Array.isArray(copy.solutionPhotos)) {
        copy.solutionPhotos = await offloadPhotoCollection(copy.solutionPhotos, reportId);
      }
      result.push(copy);
    } else {
      result.push(item);
    }
  }
  return result;
}

/**
 * Intercept and offload any data:image/...;base64,... strings across all photo fields
 * in an InspectionReport request payload (photosSection1, photosSection2, photos,
 * solutionPhotos, sections).
 */
async function offloadInspectionReportPhotos(payload, reportId = '') {
  if (!payload || typeof payload !== 'object') return payload;
  const out = { ...payload };

  const photoArrayKeys = ['photosSection1', 'photosSection2', 'photos', 'solutionPhotos', 'sections'];
  for (const key of photoArrayKeys) {
    if (Array.isArray(out[key])) {
      out[key] = await offloadPhotoCollection(out[key], reportId);
    }
  }

  return out;
}

/**
 * Express GET handler for `/uploads/inspection-reports/:filename`.
 * Serves from local disk first; if missing (e.g. after a Railway container redeploy),
 * automatically re-hydrates from MongoDB InspectionReportPhoto and caches back to disk.
 */
async function serveInspectionPhoto(req, res) {
  try {
    const rawName = String(req.params.filename || '').trim();
    if (!rawName || !SAFE_FILENAME_REGEX.test(rawName) || rawName.includes('..')) {
      return res.status(400).send('Invalid filename');
    }

    const ext = path.extname(rawName).toLowerCase();
    const fallbackMime = EXT_TO_MIME[ext];
    if (!fallbackMime) {
      return res.status(400).send('Unsupported file extension');
    }

    const resolvedDir = path.resolve(UPLOAD_DIR);
    const fullPath = path.resolve(UPLOAD_DIR, rawName);
    if (!fullPath.startsWith(resolvedDir + path.sep)) {
      return res.status(400).send('Invalid file path');
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    // 1. Fast path: serve directly from disk cache if present
    if (fs.existsSync(fullPath)) {
      res.setHeader('Content-Type', fallbackMime);
      return res.sendFile(fullPath);
    }

    // 2. Durable fallback: re-hydrate from MongoDB (survives Railway redeploys)
    if (mongoose.connection.readyState === 1) {
      const photoDoc = await InspectionReportPhoto.findOne({ filename: rawName }).lean();
      if (photoDoc && photoDoc.data) {
        const buffer = Buffer.isBuffer(photoDoc.data)
          ? photoDoc.data
          : Buffer.from(photoDoc.data.buffer || photoDoc.data);
        const contentType = photoDoc.contentType || fallbackMime;

        // Re-populate local disk cache asynchronously for subsequent requests
        try {
          ensureUploadDir();
          fs.promises.writeFile(fullPath, buffer).catch(() => {});
        } catch (_) {}

        res.setHeader('Content-Type', contentType);
        return res.status(200).send(buffer);
      }
    }

    return res.status(404).send('Photo not found');
  } catch (err) {
    console.error('[InspectionPhotoStorage] Error serving photo:', err.message);
    return res.status(500).send('Error retrieving photo');
  }
}

module.exports = {
  UPLOAD_DIR,
  PUBLIC_URL_PREFIX,
  offloadSingleBase64Image,
  offloadInspectionReportPhotos,
  serveInspectionPhoto
};
