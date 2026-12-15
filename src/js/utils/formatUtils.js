import React from 'react';
import { API_BASE_URL } from '../apiConfig';
import { normalizeImageSrc } from './imageSrcUtils';

/**
 * Global Gate Enterprise Defensive Formatting & Extraction Utility
 * Provides null-safe numerical and entity formatting across Desktop, Web, and Mobile.
 */

export const safeNumber = (val, fallback = 0) => {
  if (val === null || val === undefined || val === '') return fallback;
  const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, ''));
  return isNaN(num) ? fallback : num;
};

export const formatUSD = (val, decimals = 2) => {
  const num = safeNumber(val);
  return '$ ' + num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const formatFC = (val, decimals = 2) => {
  const num = safeNumber(val);
  return 'FC ' + num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const formatDualCurrency = (fcVal, usdVal, rate = 1) => {
  const fc = safeNumber(fcVal);
  const usd = safeNumber(usdVal);
  const r = safeNumber(rate, 1);
  if (fc > 0 && usd > 0) {
    return `${formatFC(fc)} & ${formatUSD(usd)}`;
  } else if (fc > 0) {
    return `${formatFC(fc)} (${formatUSD(fc / r)})`;
  } else if (usd > 0) {
    return `${formatUSD(usd)} (${formatFC(usd * r)})`;
  }
  return '$ 0.00';
};

export const formatCustomerName = (c) => {
  if (!c) return '';
  if (typeof c === 'string') return c.trim().toUpperCase();
  const name = c.Customer || c.customerName || c.companyName || c.customerFullName || c.name || '';
  return String(name).trim().toUpperCase();
};

export const formatSupplierName = (s) => {
  if (!s) return '';
  if (typeof s === 'string') return s.trim().toUpperCase();
  const name = s.supplierName || s.storeName || s.StoreName || s.name || '';
  return String(name).trim().toUpperCase();
};

export const formatEmployeeName = (e) => {
  if (!e) return '';
  if (typeof e === 'string') return e.trim().toUpperCase();
  const name = e.employeeName || e.name || e.person || '';
  return String(name).trim().toUpperCase();
};

function getStoredAuthToken() {
  try {
    if (typeof localStorage === 'undefined') return '';
    let token = localStorage.getItem('token');
    if (!token) {
      const rawUser = localStorage.getItem('user');
      if (rawUser && rawUser.trim().startsWith('{')) {
        const parsed = JSON.parse(rawUser);
        token = parsed?.token || parsed?.data?.token || '';
      }
    }
    if (token && token !== 'null' && token !== 'undefined') {
      return String(token).trim();
    }
  } catch (_) {
    // Ignore storage read errors in non-browser contexts
  }
  return '';
}

function appendAuthTokenIfProtected(resolvedUrl) {
  if (!resolvedUrl || resolvedUrl.includes('token=')) return resolvedUrl;
  const needsToken =
    resolvedUrl.includes('/endpoint/item-image/') ||
    resolvedUrl.includes('/endpoint/attachment-file/') ||
    resolvedUrl.includes('/uploads/inspection-reports/');
  if (!needsToken) return resolvedUrl;
  const token = getStoredAuthToken();
  if (!token) return resolvedUrl;
  const sep = resolvedUrl.includes('?') ? '&' : '?';
  return `${resolvedUrl}${sep}token=${encodeURIComponent(token)}`;
}

/**
 * Canonical asset URL resolver for Web (portal.globalgate.sarl), Electron (file://),
 * and Capacitor Android (https://localhost):
 *  - Preserves valid data:image/... and blob: URLs
 *  - Upgrades http://api.globalgate.sarl to https://api.globalgate.sarl (prevents WebView mixed-content blocks)
 *  - Preserves external https:// URLs
 *  - Resolves relative paths (/uploads/..., uploads/..., /endpoint/..., /images/...) against API_BASE_URL
 *  - Attaches ?token=<jwt> for JWT-protected image endpoints rendered inside <img> tags
 */
export const resolveAssetUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null;
  const maybeDataUrl = normalizeImageSrc(trimmed);
  if (maybeDataUrl.startsWith('data:image/') || maybeDataUrl.startsWith('data:') || maybeDataUrl.startsWith('blob:')) {
    return maybeDataUrl;
  }
  if (/^http:\/\/api\.globalgate\.sarl/i.test(trimmed)) {
    const upgraded = trimmed.replace(/^http:\/\//i, 'https://');
    return appendAuthTokenIfProtected(upgraded);
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return appendAuthTokenIfProtected(trimmed);
  }
  const base = String(API_BASE_URL || 'https://api.globalgate.sarl').replace(/\/+$/, '');
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return appendAuthTokenIfProtected(`${base}${normalizedPath}`);
};

export const normalizeImageDataUrl = (raw, contentType) => {
  if (!raw) return null;
  const ct = contentType || 'image/jpeg';
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.length < 4 || trimmed === 'undefined' || trimmed === 'null') return null;
    const maybeDataUrl = normalizeImageSrc(trimmed, ct);
    if (maybeDataUrl.startsWith('data:') || maybeDataUrl.startsWith('blob:')) return maybeDataUrl;
    if (
      /^https?:\/\//i.test(trimmed) ||
      trimmed.startsWith('/uploads/') ||
      trimmed.startsWith('uploads/') ||
      trimmed.startsWith('/images/') ||
      trimmed.startsWith('images/') ||
      trimmed.startsWith('/endpoint/') ||
      trimmed.startsWith('endpoint/') ||
      trimmed.startsWith('/api/') ||
      trimmed.startsWith('/')
    ) {
      return resolveAssetUrl(trimmed);
    }
    if (trimmed.length < 10) return null;
    return `data:${ct};base64,${trimmed}`;
  }

  let bytes = null;
  if (Array.isArray(raw)) {
    bytes = new Uint8Array(raw);
  } else if (raw.data && (Array.isArray(raw.data) || raw.data instanceof Uint8Array)) {
    bytes = new Uint8Array(raw.data);
  } else if (raw instanceof Uint8Array) {
    bytes = raw;
  } else if (raw.buffer && raw.buffer instanceof ArrayBuffer) {
    bytes = new Uint8Array(raw.buffer);
  }

  if (!bytes || bytes.length === 0) return null;

  // Auto-detect MIME type from magic bytes if possible
  let detectedType = ct;
  if (bytes.length >= 4) {
    if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) {
      detectedType = 'image/jpeg';
    } else if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) {
      detectedType = 'image/png';
    } else if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
      detectedType = 'image/gif';
    } else if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
      detectedType = 'image/webp';
    }
  }

  // Quick ASCII header check (avoid full UTF-8 decoding on large binary buffers)
  let asciiHead = '';
  const headLen = Math.min(bytes.length, 32);
  for (let i = 0; i < headLen; i++) {
    asciiHead += String.fromCharCode(bytes[i]);
  }

  if (asciiHead.startsWith('data:')) {
    try {
      const fullStr = new TextDecoder('utf-8').decode(bytes);
      return fullStr.trim();
    } catch (e) {}
  } else if (
    asciiHead.startsWith('iVBOR') ||
    asciiHead.startsWith('/9j/') ||
    asciiHead.startsWith('R0lGOD') ||
    asciiHead.startsWith('UklGR')
  ) {
    try {
      const fullStr = new TextDecoder('utf-8').decode(bytes);
      return `data:${detectedType};base64,${fullStr.trim()}`;
    } catch (e) {}
  }

  // Robust, stack-safe binary to base64 conversion (1024 chunk size works on all Android WebViews)
  try {
    let binary = '';
    const len = bytes.byteLength || bytes.length;
    const chunkSize = 1024;
    for (let i = 0; i < len; i += chunkSize) {
      const sub = bytes.subarray ? bytes.subarray(i, Math.min(i + chunkSize, len)) : bytes.slice(i, Math.min(i + chunkSize, len));
      binary += String.fromCharCode.apply(null, sub);
    }
    const b64 = typeof window !== 'undefined' && window.btoa ? window.btoa(binary) : (typeof Buffer !== 'undefined' ? Buffer.from(bytes).toString('base64') : '');
    return b64 ? `data:${detectedType};base64,${b64}` : null;
  } catch (err) {
    console.error('Error converting image binary:', err);
    return null;
  }
};

/**
 * Defensive Purchase Reason / Project / Description formatter
 * Handles all permutations of projectName (string, object with name/projectName/_id, empty object {}, null, undefined)
 * and falls back cleanly to description and reason so item purchase reasons never disappear.
 */
export const formatPurchaseReasonDisplay = (purchase, projects = []) => {
  if (!purchase) return '';
  const proj = purchase.projectName;
  let projName = typeof proj === 'object' && proj !== null
    ? (proj.projectName || proj.name || '')
    : (proj || '');

  if (!projName && proj && typeof proj === 'object' && proj._id && Array.isArray(projects) && projects.length > 0) {
    const foundProj = projects.find(p => p._id === proj._id);
    if (foundProj) {
      const pNum = foundProj.projectNumber !== undefined ? `P-${String(foundProj.projectNumber).padStart(6, '0')}` : '';
      const client = foundProj.customerName?.customerName || '';
      const pTitle = foundProj.projectName || '';
      projName = pNum ? (client ? `${pNum} / ${client} - ${pTitle}` : `${pNum} / ${pTitle}`) : pTitle;
    }
  }

  if (projName && String(projName).trim() !== '') {
    return String(projName).trim();
  }
  if (purchase.description && String(purchase.description).trim() !== '') {
    return String(purchase.description).trim();
  }
  if (purchase.reason && String(purchase.reason).trim() !== '') {
    return String(purchase.reason).trim();
  }
  return '';
};

export const getPurchaseReasonDisplay = formatPurchaseReasonDisplay;

/**
 * Universal Defensive String Coercion
 * Safely converts any value (strings, numbers, null, undefined, or nested objects) into a renderable React string.
 */
export const safeString = (val, fallback = '') => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'object') {
    return val.projectName || val.name || val.Customer || val.customerName || val.employeeName || val.storeName || fallback;
  }
  return String(val);
};

/**
 * Universal Status Badge Styling Matching Payment Received
 */
export const getStatusBadgeStyle = (status) => {
  const s = String(status || '').trim().toUpperCase();
  // Green: Paid, Cleared, Completed, Close, Closed, Running, Success, Approved
  if (['PAID', 'CLEARED', 'COMPLETED', 'CLOSE', 'CLOSED', 'RUNNING', 'SUCCESS', 'APPROVED'].includes(s)) {
    return { bg: '#dcfce7', color: '#166534' };
  }
  // Blue: Sent, On-Going, Ongoing, Open, Employed, Active, In-Progress
  if (['SENT', 'ON-GOING', 'ONGOING', 'OPEN', 'EMPLOYED', 'ACTIVE', 'IN-PROGRESS'].includes(s)) {
    return { bg: '#dbeafe', color: '#1e40af' };
  }
  // Amber/Orange: Pending, Partially-Paid, Partially_Paid, Suspended
  if (['PENDING', 'PARTIALLY-PAID', 'PARTIALLY_PAID', 'SUSPENDED'].includes(s)) {
    return { bg: '#fef3c7', color: '#92400e' };
  }
  // Red: Decline, Declined, Cancel, Cancelled, Stopped, Fired, Damaged, Void, Voided, Refund
  if (['DECLINE', 'DECLINED', 'CANCEL', 'CANCELLED', 'STOPPED', 'FIRED', 'DAMAGED', 'VOID', 'VOIDED', 'REFUND'].includes(s)) {
    return { bg: '#fee2e2', color: '#b91c1c' };
  }
  // Purple/Teal: Converted, Invoiced, Reschedule, Free of Charge
  if (['CONVERTED', 'CONVERTE', 'INVOICED', 'RESCHEDULE', 'FREE OF CHARGE'].includes(s)) {
    return { bg: '#f3e8ff', color: '#7e22ce' };
  }
  // Default Gray: Draft, Resign, Sold, Idle, None
  return { bg: '#f1f5f9', color: '#475569' };
};

export const renderStatusBadge = (status, customLabel) => {
  const displayLabel = String(customLabel || status || '').trim().toUpperCase();
  const { bg, color } = getStatusBadgeStyle(status || customLabel);
  const isVoid = displayLabel === 'VOID' || displayLabel === 'VOIDED';
  return React.createElement(
    'span',
    {
      style: {
        backgroundColor: bg,
        color: color,
        textDecoration: isVoid ? 'line-through' : 'none',
        padding: '3px 8px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 'bold',
        display: 'inline-block',
        whiteSpace: 'nowrap',
        letterSpacing: '0.3px',
        lineHeight: '1.2'
      }
    },
    displayLabel
  );
};

export const normalizeAndValidatePhone = (raw, label = 'Phone Number', required = false) => {
  let cleaned = (raw || '').toString().replace(/[^0-9]/g, '');
  if (cleaned.startsWith('00') && cleaned.length > 10) {
    cleaned = cleaned.slice(2);
  }
  if (required && !cleaned) {
    return {
      ok: false,
      value: '',
      error: `${label} is required (include country code, e.g. 243XXXXXXXXX or 32478205830).`
    };
  }
  if (cleaned && (cleaned.length < 8 || cleaned.length > 15)) {
    return {
      ok: false,
      value: cleaned,
      error: `${label} must be 8 to 15 digits with country code (e.g. 243XXXXXXXXX or 32478205830). You entered ${cleaned.length} digits.`
    };
  }
  return { ok: true, value: cleaned, error: null };
};

export default {
  safeNumber,
  formatUSD,
  formatFC,
  formatDualCurrency,
  formatCustomerName,
  formatSupplierName,
  formatEmployeeName,
  normalizeImageDataUrl,
  formatPurchaseReasonDisplay,
  getPurchaseReasonDisplay,
  safeString,
  getStatusBadgeStyle,
  renderStatusBadge,
  normalizeAndValidatePhone
};

