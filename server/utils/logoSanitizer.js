/**
 * Logo & File Path Sanitizer (Rule 208)
 *
 * Ensures browser fake paths (e.g. `C:\fakepath\GG Logo1.png`, `/fakepath/...`,
 * `file://...`) are never persisted to MongoDB or returned to clients, avoiding
 * `net::ERR_FILE_NOT_FOUND` errors across Web, Electron, and Android.
 */

const FAKE_PATH_RE = /(?:^|[\\/])fakepath[\\/]|^[a-zA-Z]:[\\/]|^file:\/\//i;
const VALID_DATA_IMAGE_RE = /^data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+$/;
const VALID_URL_OR_PATH_RE = /^(?:https?:\/\/|\/?(?:uploads|images|static|assets)\/)/i;

function isInvalidFakePath(val) {
  if (!val || typeof val !== 'string') return false;
  return FAKE_PATH_RE.test(val.trim());
}

/**
 * Returns a clean logo string (data URL, http(s) URL, or relative upload path),
 * or '' if the value is empty, invalid, or a browser fakepath.
 */
function sanitizeLogoValue(val) {
  if (!val || typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return '';
  if (isInvalidFakePath(trimmed)) return '';

  if (VALID_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }
  if (VALID_URL_OR_PATH_RE.test(trimmed)) {
    return trimmed;
  }

  // Allow raw base64 payloads without prefix (Rule 184)
  if (trimmed.length >= 64 && /^[A-Za-z0-9+/=\s]+$/.test(trimmed)) {
    return trimmed;
  }

  return '';
}

function sanitizeCompanyProfilePayload(body = {}) {
  if (!body || typeof body !== 'object') return {};
  const cleaned = { ...body };

  if (Object.prototype.hasOwnProperty.call(cleaned, 'logo')) {
    cleaned.logo = sanitizeLogoValue(cleaned.logo);
  }

  if (Array.isArray(cleaned.branches)) {
    cleaned.branches = cleaned.branches.map((branch) => {
      if (!branch || typeof branch !== 'object') return branch;
      if (Object.prototype.hasOwnProperty.call(branch, 'logo')) {
        return { ...branch, logo: sanitizeLogoValue(branch.logo) };
      }
      return branch;
    });
  }

  return cleaned;
}

function sanitizeCompanyProfileDoc(doc) {
  if (!doc) return doc;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  plain.logo = sanitizeLogoValue(plain.logo);
  // Rule 211: Never leak raw branch qrSecret on public/general companyProfile reads
  delete plain.qrSecret;
  if (Array.isArray(plain.branches)) {
    plain.branches = plain.branches.map((b) => {
      if (!b || typeof b !== 'object') return b;
      const copy = { ...b, logo: sanitizeLogoValue(b.logo) };
      delete copy.qrSecret;
      return copy;
    });
  }
  return plain;
}

module.exports = {
  isInvalidFakePath,
  sanitizeLogoValue,
  sanitizeCompanyProfilePayload,
  sanitizeCompanyProfileDoc,
};
