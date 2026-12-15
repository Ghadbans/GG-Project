import { API_BASE_URL } from '../apiConfig';
import { normalizeImageSrc } from './imageSrcUtils';

const DEFAULT_MAX_DIMENSION = 1400;
const DEFAULT_QUALITY = 0.78;
const DEFAULT_RECOMPRESS_THRESHOLD = 350000; // ~260KB binary (~350KB base64 string)

/**
 * Load an image from a Data URL or Object URL into an HTMLImageElement.
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err || new Error('Failed to decode image'));
    img.src = src;
  });
}

/**
 * Resize an HTMLImageElement onto an HTML5 Canvas (max width/height = maxDimension,
 * preserving aspect ratio, never upscaling) and export as JPEG Data URL.
 */
function renderCompressedJpeg(img, maxDimension = DEFAULT_MAX_DIMENSION, quality = DEFAULT_QUALITY) {
  const naturalWidth = img.naturalWidth || img.width || 1;
  const naturalHeight = img.naturalHeight || img.height || 1;

  let targetWidth = naturalWidth;
  let targetHeight = naturalHeight;

  if (naturalWidth > maxDimension || naturalHeight > maxDimension) {
    if (naturalWidth >= naturalHeight) {
      targetWidth = maxDimension;
      targetHeight = Math.max(1, Math.round((naturalHeight * maxDimension) / naturalWidth));
    } else {
      targetHeight = maxDimension;
      targetWidth = Math.max(1, Math.round((naturalWidth * maxDimension) / naturalHeight));
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  // Fill white background so transparent PNGs/WebPs do not turn black in JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Read a File/Blob and compress it to JPEG (max 1400px, quality 0.78).
 * Keeps each photo around ~120KB-220KB instead of multi-MB raw camera files.
 */
export async function compressImageFile(file, options = {}) {
  const maxDimension = options.maxDimension || DEFAULT_MAX_DIMENSION;
  const quality = options.quality || DEFAULT_QUALITY;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    return renderCompressedJpeg(img, maxDimension, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * If an existing photo URL is an oversized raw Base64 data:image/... string
 * (e.g. from a legacy report), re-compress it via Canvas before submitting.
 * Leaves relative /uploads/... URLs and http(s):// URLs untouched.
 */
export async function compressDataUrlIfLarge(url, options = {}) {
  if (typeof url !== 'string' || !url.startsWith('data:image/')) {
    return url;
  }
  const maxLength = options.maxLength || DEFAULT_RECOMPRESS_THRESHOLD;
  if (url.length <= maxLength) {
    return url;
  }

  try {
    const img = await loadImage(url);
    const compressed = renderCompressedJpeg(
      img,
      options.maxDimension || DEFAULT_MAX_DIMENSION,
      options.quality || DEFAULT_QUALITY
    );
    return compressed.length < url.length ? compressed : url;
  } catch (err) {
    console.warn('[InspectionPhoto] Re-compression fallback to original data URL:', err?.message || err);
    return url;
  }
}

/**
 * Resolve any Inspection Report photo URL for <img> rendering across
 * Web (portal.globalgate.sarl), Electron (file://), and Capacitor Android.
 * Supports:
 *   - Relative server URLs: /uploads/inspection-reports/<file>.jpg -> https://api.globalgate.sarl/uploads/inspection-reports/<file>.jpg
 *   - Existing Base64 Data URLs: data:image/... -> returned as-is
 *   - Absolute http(s):// or blob: URLs -> returned as-is
 */
export function resolveInspectionPhotoUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  const maybeDataUrl = normalizeImageSrc(trimmed);
  if (
    maybeDataUrl.startsWith('data:') ||
    maybeDataUrl.startsWith('blob:') ||
    /^https?:\/\//i.test(maybeDataUrl)
  ) {
    return maybeDataUrl;
  }
  const base = String(API_BASE_URL || '').replace(/\/+$/, '');
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  let resolved = `${base}${normalizedPath}`;
  if (normalizedPath.startsWith('/uploads/inspection-reports/') && !resolved.includes('token=')) {
    try {
      let token = localStorage.getItem('token');
      if (!token) {
        const rawUser = localStorage.getItem('user');
        if (rawUser) {
          const parsed = JSON.parse(rawUser);
          token = parsed?.token || parsed?.data?.token || '';
        }
      }
      if (token && token !== 'null' && token !== 'undefined') {
        const sep = resolved.includes('?') ? '&' : '?';
        resolved = `${resolved}${sep}token=${encodeURIComponent(token)}`;
      }
    } catch (_) {
      // Ignore storage read errors in non-browser contexts
    }
  }
  return resolved;
}
