/**
 * Shared Image `src` Normalizer (Rule 184)
 *
 * Prevents raw Base64 image strings (especially JPEGs starting with `/9j/`,
 * PNGs starting with `iVBOR`, GIFs `R0lGOD`, WebP `UklGR`, SVG `PHN2Zy`)
 * from being treated as relative server paths (e.g. `GET /9j/4AAQ...` -> 404).
 */

const KNOWN_PATH_PREFIX_RE = /^(?:\/?(?:uploads|images|endpoint|api|static|assets|build|public|downloads)\/|\.{1,2}\/)/i;

export function detectRawBase64Mime(str) {
  if (!str || typeof str !== 'string') return null;
  const s = str.trim();
  if (!s || s.length < 16) return null;
  if (s.startsWith('data:') || s.startsWith('blob:') || /^https?:\/\//i.test(s)) return null;
  if (KNOWN_PATH_PREFIX_RE.test(s)) return null;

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

export default normalizeImageSrc;
