const crypto = require('crypto');

const ATTENDANCE_TIMEZONE = 'Africa/Lubumbashi';
const LUBUMBASHI_OFFSET_MS = 2 * 60 * 60 * 1000; // Fixed UTC+2 (no DST in DRC)
const MAX_ACCEPTABLE_GPS_ACCURACY_METERS = 80;
const DEFAULT_GEO_RADIUS_METERS = 35;
const MIN_GEO_RADIUS_METERS = 5;
const DEFAULT_GPS_TOLERANCE_METERS = 20;
const ROTATING_QR_STEP_SECONDS = 60;

/**
 * Returns YYYY-MM-DD in Africa/Lubumbashi (UTC+2) for any Date or timestamp.
 */
function getLubumbashiDateKey(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  const shifted = new Date(d.getTime() + LUBUMBASHI_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Returns { dateKey, hours, minutes, seconds, formattedTime } in Africa/Lubumbashi (UTC+2).
 */
function getLubumbashiTimeParts(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const shifted = new Date(d.getTime() + LUBUMBASHI_OFFSET_MS);
  const hours = shifted.getUTCHours();
  const minutes = shifted.getUTCMinutes();
  const seconds = shifted.getUTCSeconds();
  return {
    dateKey: getLubumbashiDateKey(d),
    hours,
    minutes,
    seconds,
    formattedTime: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
  };
}

/**
 * Returns UTC start/end Date bounds for a Lubumbashi calendar day (YYYY-MM-DD or Date).
 */
function getLubumbashiDayBounds(dateOrKey = new Date()) {
  const dateKey =
    typeof dateOrKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOrKey.trim())
      ? dateOrKey.trim()
      : getLubumbashiDateKey(dateOrKey);
  const [y, m, d] = dateKey.split('-').map(Number);
  const startUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0, 0) - LUBUMBASHI_OFFSET_MS;
  const endUtcMs = startUtcMs + 24 * 60 * 60 * 1000;
  return {
    dateKey,
    startUtc: new Date(startUtcMs),
    endUtc: new Date(endUtcMs),
  };
}

/**
 * Authoritative daysWN calculation matching Payroll & Attendance Sheet contract:
 * P -> 1, H -> 0.5, all others (A, S, PH, Stopped, #) -> 0.
 */
function computeDaysWN(observation) {
  const obs = String(observation || '').trim().toUpperCase();
  if (obs === 'P') return 1;
  if (obs === 'H') return 0.5;
  return 0;
}

/**
 * Haversine distance between two WGS84 coordinates in meters.
 */
function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000; // Earth mean radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Validates employee GPS coordinates against branch geofence configuration.
 * - Rejects coarse/unreliable fixes with accuracy > 80m.
 * - Allows geoRadiusMeters down to 5m (default 35m) + gpsAccuracyToleranceMeters (default 20m, min 0m).
 */
function validateGeofence({ lat, lng, accuracy, branchGeo }) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  const numAcc = accuracy !== undefined && accuracy !== null && accuracy !== '' ? Number(accuracy) : null;

  if (!Number.isFinite(numLat) || !Number.isFinite(numLng) || Math.abs(numLat) > 90 || Math.abs(numLng) > 180) {
    return { ok: false, code: 'GPS_COORDINATES_MISSING', message: 'Valid GPS coordinates are required.' };
  }
  if (!branchGeo || !Number.isFinite(Number(branchGeo.geoLat)) || !Number.isFinite(Number(branchGeo.geoLng))) {
    return {
      ok: false,
      code: 'BRANCH_GEOFENCE_NOT_CONFIGURED',
      message: 'Branch GPS location is not configured yet. Ask Admin to set GPS coordinates in Company Profile -> Branches.',
    };
  }
  if (numAcc !== null && Number.isFinite(numAcc) && numAcc > MAX_ACCEPTABLE_GPS_ACCURACY_METERS) {
    return {
      ok: false,
      code: 'GPS_ACCURACY_TOO_LOW',
      accuracy: Math.round(numAcc),
      message: `GPS accuracy is too low (${Math.round(numAcc)}m > ${MAX_ACCEPTABLE_GPS_ACCURACY_METERS}m). Enable High-Accuracy GPS or move closer to the entrance/window and retry.`,
    };
  }

  const branchLat = Number(branchGeo.geoLat);
  const branchLng = Number(branchGeo.geoLng);
  const radius = Math.max(MIN_GEO_RADIUS_METERS, Number(branchGeo.geoRadiusMeters) || DEFAULT_GEO_RADIUS_METERS);
  const rawTolerance =
    branchGeo.gpsAccuracyToleranceMeters !== undefined && branchGeo.gpsAccuracyToleranceMeters !== null
      ? Number(branchGeo.gpsAccuracyToleranceMeters)
      : DEFAULT_GPS_TOLERANCE_METERS;
  const tolerance = Number.isFinite(rawTolerance) ? Math.max(0, rawTolerance) : DEFAULT_GPS_TOLERANCE_METERS;
  const effectiveCushion = numAcc !== null && Number.isFinite(numAcc) ? Math.min(Math.max(0, numAcc), tolerance) : 0;
  const effectiveRadius = Math.round((radius + effectiveCushion) * 10) / 10;
  const distanceMeters = haversineDistanceMeters(numLat, numLng, branchLat, branchLng);

  if (distanceMeters > effectiveRadius) {
    return {
      ok: false,
      code: 'OUTSIDE_GEOFENCE',
      distanceMeters,
      radius,
      tolerance,
      effectiveRadius,
      accuracy: numAcc,
      message: `You are ${Math.round(distanceMeters)}m away from the branch (allowed radius: ${radius}m${effectiveCushion > 0 ? ` + ${Math.round(effectiveCushion)}m GPS cushion` : ''}). Move inside the branch perimeter and retry.`,
    };
  }

  return {
    ok: true,
    code: 'OK',
    distanceMeters,
    radius,
    tolerance,
    effectiveRadius,
    accuracy: numAcc,
  };
}

function generateQrSecret() {
  return crypto.randomBytes(24).toString('hex');
}

function signHmac16(secret, payload) {
  return crypto.createHmac('sha256', String(secret)).update(String(payload)).digest('hex').slice(0, 16);
}

function safeEqualHex(a, b) {
  const strA = String(a || '');
  const strB = String(b || '');
  if (!strA || strA.length !== strB.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(strA, 'utf8'), Buffer.from(strB, 'utf8'));
  } catch {
    return false;
  }
}

function buildStaticQrToken(branchId, qrSecret) {
  const bId = String(branchId || 'HQ').trim().toUpperCase();
  const sig = signHmac16(qrSecret, `S|${bId}`);
  return `GG-ATT|S|${bId}|${sig}`;
}

function buildRotatingQrToken(branchId, qrSecret, nowMs = Date.now(), stepSeconds = ROTATING_QR_STEP_SECONDS) {
  const bId = String(branchId || 'HQ').trim().toUpperCase();
  const slot = Math.floor(nowMs / (stepSeconds * 1000));
  const sig = signHmac16(qrSecret, `R|${bId}|${slot}`);
  const elapsedInSlot = Math.floor((nowMs / 1000) % stepSeconds);
  const expiresInSeconds = Math.max(1, stepSeconds - elapsedInSlot);
  return {
    token: `GG-ATT|R|${bId}|${slot}|${sig}`,
    slot,
    expiresInSeconds,
    stepSeconds,
  };
}

/**
 * Verifies a scanned Branch Wall QR token against the branch's qrSecret & qrMode.
 * - Static mode accepts valid static OR rotating token for that branch.
 * - Rotating mode requires a valid rotating token within current or previous 60s slot (grace window).
 */
function verifyBranchQrToken(rawToken, branchConfig, nowMs = Date.now()) {
  const cleaned = String(rawToken || '').trim();
  if (!cleaned) {
    return { ok: false, code: 'QR_TOKEN_MISSING', message: 'Please scan the branch QR code.' };
  }
  if (!branchConfig || !branchConfig.qrSecret) {
    return {
      ok: false,
      code: 'BRANCH_QR_NOT_CONFIGURED',
      message: 'Branch QR code is not initialized yet. Ask Admin to generate it in Company Profile -> Branches.',
    };
  }

  const parts = cleaned.split('|');
  if (parts[0] !== 'GG-ATT' || (parts[1] !== 'S' && parts[1] !== 'R')) {
    return { ok: false, code: 'QR_INVALID_FORMAT', message: 'Invalid Global Gate attendance QR code.' };
  }

  const tokenType = parts[1];
  const tokenBranch = String(parts[2] || '').trim().toUpperCase();
  const expectedBranch = String(branchConfig.branchId || 'HQ').trim().toUpperCase();
  if (tokenBranch !== expectedBranch) {
    return {
      ok: false,
      code: 'QR_WRONG_BRANCH',
      message: `This QR code belongs to branch "${tokenBranch}", not your active branch "${expectedBranch}".`,
    };
  }

  const qrMode = String(branchConfig.qrMode || 'static').toLowerCase() === 'rotating' ? 'rotating' : 'static';

  if (tokenType === 'S') {
    if (qrMode === 'rotating') {
      return {
        ok: false,
        code: 'STATIC_QR_DISABLED',
        message: 'This branch requires the live rotating Kiosk QR code. Printed static QR codes are disabled.',
      };
    }
    const expectedSig = signHmac16(branchConfig.qrSecret, `S|${expectedBranch}`);
    if (!safeEqualHex(parts[3], expectedSig)) {
      return {
        ok: false,
        code: 'QR_SIGNATURE_INVALID',
        message: 'QR code is invalid or has been regenerated. Please scan the latest poster on the wall.',
      };
    }
    return { ok: true, tokenType: 'static', branchId: expectedBranch };
  }

  // Rotating token: GG-ATT|R|<branchId>|<slot>|<sig>
  const tokenSlot = Number(parts[3]);
  const tokenSig = parts[4];
  if (!Number.isInteger(tokenSlot) || !tokenSig) {
    return { ok: false, code: 'QR_INVALID_FORMAT', message: 'Malformed rotating QR code.' };
  }
  const currentSlot = Math.floor(nowMs / (ROTATING_QR_STEP_SECONDS * 1000));
  if (tokenSlot < currentSlot - 1 || tokenSlot > currentSlot + 1) {
    return {
      ok: false,
      code: 'QR_EXPIRED',
      message: 'This rotating QR code has expired. Please scan the live Kiosk screen.',
    };
  }
  const expectedSig = signHmac16(branchConfig.qrSecret, `R|${expectedBranch}|${tokenSlot}`);
  if (!safeEqualHex(tokenSig, expectedSig)) {
    return {
      ok: false,
      code: 'QR_SIGNATURE_INVALID',
      message: 'Rotating QR signature is invalid. Please rescan the live Kiosk screen.',
    };
  }
  return { ok: true, tokenType: 'rotating', branchId: expectedBranch, slot: tokenSlot };
}

function isFactoryEmployee(emp) {
  return String(emp?.department || '').trim().toUpperCase() === 'FACTORY';
}

function resolveBranchConfigFromProfile(profileDoc, branchId = 'HQ') {
  if (!profileDoc) return null;
  const target = String(branchId || 'HQ').trim().toUpperCase();
  if (!target || target === 'HQ' || target === 'ALL') {
    return {
      branchId: 'HQ',
      branchName: profileDoc.companyName || 'HQ',
      address: profileDoc.address || '',
      geoLat: profileDoc.geoLat ?? null,
      geoLng: profileDoc.geoLng ?? null,
      geoRadiusMeters: profileDoc.geoRadiusMeters ?? DEFAULT_GEO_RADIUS_METERS,
      gpsAccuracyToleranceMeters: profileDoc.gpsAccuracyToleranceMeters ?? DEFAULT_GPS_TOLERANCE_METERS,
      qrSecret: profileDoc.qrSecret || '',
      qrMode: profileDoc.qrMode || 'static',
      isRootHq: true,
    };
  }
  const list = Array.isArray(profileDoc.branches) ? profileDoc.branches : [];
  const found = list.find((b) => String(b?.branchId || '').trim().toUpperCase() === target);
  if (!found) return null;
  return {
    branchId: found.branchId,
    branchName: found.branchName || found.companyName || found.branchId,
    address: found.address || '',
    geoLat: found.geoLat ?? null,
    geoLng: found.geoLng ?? null,
    geoRadiusMeters: found.geoRadiusMeters ?? DEFAULT_GEO_RADIUS_METERS,
    gpsAccuracyToleranceMeters: found.gpsAccuracyToleranceMeters ?? DEFAULT_GPS_TOLERANCE_METERS,
    qrSecret: found.qrSecret || '',
    qrMode: found.qrMode || 'static',
    isRootHq: false,
  };
}

/**
 * Resolves the Employee document linked to a logged-in User account:
 * 1. Explicit employeeRecordId
 * 2. Case-insensitive exact employeeName
 * 3. Case-insensitive exact employeeEmail
 */
async function resolveEmployeeForUser(userDoc, EmployeeModel) {
  if (!userDoc || !EmployeeModel) return null;
  if (userDoc.employeeRecordId) {
    try {
      const byId = await EmployeeModel.findById(userDoc.employeeRecordId).lean();
      if (byId) return byId;
    } catch (_) {}
  }
  const cleanName = String(userDoc.employeeName || '').trim();
  if (cleanName) {
    const safeName = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const byName = await EmployeeModel.findOne({
      employeeName: { $regex: new RegExp('^' + safeName + '$', 'i') },
    }).lean();
    if (byName) return byName;
  }
  const cleanEmail = String(userDoc.employeeEmail || '').trim();
  if (cleanEmail) {
    const safeEmail = cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const byEmail = await EmployeeModel.findOne({
      employeeEmail: { $regex: new RegExp('^' + safeEmail + '$', 'i') },
    }).lean();
    if (byEmail) return byEmail;
  }
  return null;
}

module.exports = {
  ATTENDANCE_TIMEZONE,
  MAX_ACCEPTABLE_GPS_ACCURACY_METERS,
  DEFAULT_GEO_RADIUS_METERS,
  MIN_GEO_RADIUS_METERS,
  DEFAULT_GPS_TOLERANCE_METERS,
  ROTATING_QR_STEP_SECONDS,
  getLubumbashiDateKey,
  getLubumbashiTimeParts,
  getLubumbashiDayBounds,
  computeDaysWN,
  haversineDistanceMeters,
  validateGeofence,
  generateQrSecret,
  buildStaticQrToken,
  buildRotatingQrToken,
  verifyBranchQrToken,
  isFactoryEmployee,
  resolveBranchConfigFromProfile,
  resolveEmployeeForUser,
};
