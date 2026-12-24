/**
 * Shared Image `src` Normalizer & Logo Compression Utility (Rule 184 & Rule 208)
 *
 * 1. Prevents raw Base64 image strings (especially JPEGs starting with `/9j/`,
 *    PNGs starting with `iVBOR`, GIFs `R0lGOD`, WebP `UklGR`, SVG `PHN2Zy`)
 *    from being treated as relative server paths.
 * 2. Rejects browser fake paths (`C:\fakepath\...`, `/fakepath/...`, `file://...`)
 *    so `<img>` never triggers `net::ERR_FILE_NOT_FOUND` on Web, Electron, or Android.
 * 3. Provides `compressLogoFile(file)` to convert uploaded logos into compact
 *    base64 data URLs suitable for MongoDB storage and cross-device rendering.
 */

const KNOWN_PATH_PREFIX_RE = /^(?:\/?(?:uploads|images|endpoint|api|static|assets|build|public|downloads)\/|\.{1,2}\/)/i;
const FAKE_PATH_RE = /(?:^|[\\/])fakepath[\\/]|^[a-zA-Z]:[\\/]|^file:\/\//i;

export function isInvalidFakePath(str) {
  if (!str || typeof str !== 'string') return false;
  return FAKE_PATH_RE.test(str.trim());
}

export function detectRawBase64Mime(str) {
  if (!str || typeof str !== 'string') return null;
  const s = str.trim();
  if (!s || s.length < 16) return null;
  if (s.startsWith('data:') || s.startsWith('blob:') || /^https?:\/\//i.test(s)) return null;
  if (KNOWN_PATH_PREFIX_RE.test(s) || isInvalidFakePath(s)) return null;

  if (s.startsWith('/9j/')) return 'image/jpeg';
  if (s.startsWith('iVBOR')) return 'image/png';
  if (s.startsWith('R0lGOD')) return 'image/gif';
  if (s.startsWith('UklGR')) return 'image/webp';
  if (s.startsWith('PHN2Zy') || s.startsWith('PD94bW')) return 'image/svg+xml';

  // Generic long raw base64 payload without whitespace/path segments
  const compact = s.replace(/\s+/g, '');
  if (compact.length >= 64 && !s.startsWith('/') && /^[A-Za-z0-9+/]+=*$/.test(compact)) {
    return 'image/jpeg';
  }
  return null;
}

export function normalizeImageSrc(val, fallbackMime = 'image/jpeg') {
  if (!val || typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return '';

  // Reject Windows/browser fakepaths and local file:// URLs
  if (isInvalidFakePath(trimmed)) return '';

  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }

  const detectedMime = detectRawBase64Mime(trimmed);
  if (detectedMime) {
    const cleanPayload = trimmed.replace(/\s+/g, '');
    const mime =
      detectedMime === 'image/jpeg' && !trimmed.startsWith('/9j/') && fallbackMime
        ? fallbackMime
        : detectedMime;
    return `data:${mime};base64,${cleanPayload}`;
  }

  return trimmed;
}

/**
 * Compresses an uploaded logo File into a compact base64 data URL.
 * Preserves PNG transparency for PNG/WebP/SVG files; uses JPEG for photos.
 */
export function compressLogoFile(file, { maxWidth = 600, maxHeight = 240, quality = 0.85 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Invalid file data'));
        return;
      }

      // Keep small SVGs directly
      if (file.type === 'image/svg+xml' && dataUrl.length < 120000) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        try {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;

          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          const isTransparentCapable =
            file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/gif';
          let compressed = isTransparentCapable
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', quality);

          // If PNG is still large (> 250KB), fall back to compressed WebP/JPEG
          if (compressed.length > 260000 && isTransparentCapable) {
            const webp = canvas.toDataURL('image/webp', 0.85);
            if (webp.startsWith('data:image/webp') && webp.length < compressed.length) {
              compressed = webp;
            } else {
              compressed = canvas.toDataURL('image/jpeg', 0.85);
            }
          }

          resolve(compressed);
        } catch (err) {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default normalizeImageSrc;
