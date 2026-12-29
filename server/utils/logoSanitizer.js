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

function sanitizeRegistrationFields(list) {
  if (!Array.isArray(list)) return [];
  return list
    .slice(0, 4)
    .map((item) => ({
      label: String(item?.label || '').trim().slice(0, 40),
      value: String(item?.value || '').trim().slice(0, 120),
    }))
    .filter((item) => item.label || item.value);
}

function sanitizeTaxConfig(raw) {
  if (!raw || typeof raw !== 'object') return undefined;
  const rateNum = Number(raw.defaultRate);
  const clampedRate = Number.isFinite(rateNum) ? Math.min(100, Math.max(0, rateNum)) : 16;
  const mode = String(raw.defaultMode || 'excluded').trim().toLowerCase() === 'included' ? 'included' : 'excluded';
  return {
    enabled: raw.enabled !== false,
    label: String(raw.label || 'TVA').trim().slice(0, 24) || 'TVA',
    defaultRate: clampedRate,
    defaultMode: mode,
  };
}

function sanitizeMobileMoneyDetails(list) {
  if (!Array.isArray(list)) return [];
  return list
    .slice(0, 6)
    .map((item) => ({
      provider: String(item?.provider || '').trim().slice(0, 60),
      accountName: String(item?.accountName || '').trim().slice(0, 100),
      accountNumber: String(item?.accountNumber || '').trim().slice(0, 80),
    }))
    .filter((item) => item.provider || item.accountNumber);
}

function sanitizeCurrencyEntry(entry, fallback) {
  const src = entry && typeof entry === 'object' ? entry : {};
  const code = String(src.code || fallback.code).trim().toUpperCase().slice(0, 8) || fallback.code;
  const symbol = String(src.symbol || fallback.symbol).trim().slice(0, 8) || fallback.symbol;
  const position = String(src.position || fallback.position).trim().toLowerCase() === 'after' ? 'after' : 'before';
  const decNum = Number(src.decimals);
  const decimals = Number.isFinite(decNum) ? Math.min(4, Math.max(0, Math.round(decNum))) : fallback.decimals;
  return { code, symbol, position, decimals };
}

function sanitizeCurrencyConfig(raw) {
  if (!raw || typeof raw !== 'object') return undefined;
  const primary = sanitizeCurrencyEntry(raw.primary, { code: 'USD', symbol: '$', position: 'before', decimals: 2 });
  const secondary = sanitizeCurrencyEntry(raw.secondary, { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 });
  const labels = raw.rateLabels && typeof raw.rateLabels === 'object' ? raw.rateLabels : {};
  return {
    enableDualCurrency: raw.enableDualCurrency !== false,
    primary,
    secondary,
    rateLabels: {
      dailyRateLabel: String(labels.dailyRateLabel || "Today's Rate").trim().slice(0, 40) || "Today's Rate",
      posRateLabel: String(labels.posRateLabel || 'POS Rate').trim().slice(0, 40) || 'POS Rate',
      paymentRateLabel: String(labels.paymentRateLabel || 'Paying Rate').trim().slice(0, 40) || 'Paying Rate',
    },
  };
}

function sanitizeCompanyProfilePayload(body = {}) {
  if (!body || typeof body !== 'object') return {};
  const cleaned = { ...body };

  if (Object.prototype.hasOwnProperty.call(cleaned, 'logo')) {
    cleaned.logo = sanitizeLogoValue(cleaned.logo);
  }

  if (Object.prototype.hasOwnProperty.call(cleaned, 'registrationFields')) {
    cleaned.registrationFields = sanitizeRegistrationFields(cleaned.registrationFields);
  }

  if (Object.prototype.hasOwnProperty.call(cleaned, 'taxConfig')) {
    const safeTax = sanitizeTaxConfig(cleaned.taxConfig);
    if (safeTax) cleaned.taxConfig = safeTax;
  }

  if (Object.prototype.hasOwnProperty.call(cleaned, 'mobileMoneyDetails')) {
    cleaned.mobileMoneyDetails = sanitizeMobileMoneyDetails(cleaned.mobileMoneyDetails);
  }

  if (Object.prototype.hasOwnProperty.call(cleaned, 'currencyConfig')) {
    const safeCurr = sanitizeCurrencyConfig(cleaned.currencyConfig);
    if (safeCurr) cleaned.currencyConfig = safeCurr;
  }

  if (Object.prototype.hasOwnProperty.call(cleaned, 'phones') && Array.isArray(cleaned.phones)) {
    cleaned.phones = cleaned.phones
      .map((p) => String(p || '').trim())
      .filter(Boolean)
      .slice(0, 6);
  }

  if (Array.isArray(cleaned.branches)) {
    cleaned.branches = cleaned.branches.map((branch) => {
      if (!branch || typeof branch !== 'object') return branch;
      const nextBranch = { ...branch };
      if (Object.prototype.hasOwnProperty.call(nextBranch, 'logo')) {
        nextBranch.logo = sanitizeLogoValue(nextBranch.logo);
      }
      if (Object.prototype.hasOwnProperty.call(nextBranch, 'registrationFields')) {
        nextBranch.registrationFields = sanitizeRegistrationFields(nextBranch.registrationFields);
      }
      return nextBranch;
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
  sanitizeRegistrationFields,
  sanitizeTaxConfig,
  sanitizeMobileMoneyDetails,
  sanitizeCurrencyConfig,
  sanitizeCompanyProfilePayload,
  sanitizeCompanyProfileDoc,
};
