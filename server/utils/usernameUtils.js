const crypto = require('crypto');

/**
 * Normalize a login username: lowercase, trimmed, spaces -> '.', keeping only [a-z0-9._-].
 */
function normalizeLoginUsername(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 48);
}

/**
 * Validate normalized loginUsername format.
 */
function isValidLoginUsername(raw) {
  const norm = normalizeLoginUsername(raw);
  return norm.length >= 2 && norm.length <= 48 && /^[a-z0-9][a-z0-9._-]*[a-z0-9]$|^[a-z0-9]{2}$/.test(norm);
}

/**
 * Check whether a loginUsername is globally available across ALL tenants.
 * Also checks legacy users whose `loginUsername` hasn't been backfilled yet by matching `employeeName` case-insensitively.
 */
async function checkLoginUsernameAvailability(UserModel, rawUsername, excludeUserId = null) {
  const normalized = normalizeLoginUsername(rawUsername);
  if (!normalized || normalized.length < 2) {
    return {
      available: false,
      normalized,
      message: 'Login username must be at least 2 characters (letters, numbers, ".", "_", "-").',
    };
  }
  if (!isValidLoginUsername(normalized)) {
    return {
      available: false,
      normalized,
      message: 'Username may only contain letters, numbers, dots, underscores, or hyphens.',
    };
  }

  const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const query = {
    $or: [
      { loginUsername: normalized },
      {
        $and: [
          { $or: [{ loginUsername: { $exists: false } }, { loginUsername: null }, { loginUsername: '' }] },
          { employeeName: new RegExp(`^${escaped}$`, 'i') },
        ],
      },
    ],
  };
  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }

  const existing = await UserModel.findOne(query)
    .setOptions({ bypassTenant: true })
    .select('_id tenantId loginUsername employeeName')
    .lean();

  if (existing) {
    return {
      available: false,
      normalized,
      message: 'Already taken — choose another',
    };
  }
  return {
    available: true,
    normalized,
    message: 'Available',
  };
}

/**
 * Auto-generate a short, globally unique loginUsername from employeeName (and optional tenant slug).
 */
async function generateUniqueLoginUsername({ UserModel, employeeName, tenantId = '', excludeUserId = null }) {
  const parts = String(employeeName || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((p) => p.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);

  const first = parts[0] || 'user';
  const second = parts[1] || '';
  const tenantToken = String(tenantId || '')
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)[0] || '';

  const candidates = [];
  if (first && second) {
    candidates.push(normalizeLoginUsername(`${first}.${second}`));
  }
  if (first && tenantToken && tenantToken !== 'global') {
    candidates.push(normalizeLoginUsername(`${first}.${tenantToken}`));
  }
  candidates.push(normalizeLoginUsername(parts.join('.')) || 'user');
  if (first && second && tenantToken) {
    candidates.push(normalizeLoginUsername(`${first}.${second.slice(0, 3)}.${tenantToken.slice(0, 4)}`));
  }

  const uniqueCandidates = [...new Set(candidates.filter((c) => c && c.length >= 2))];

  for (const cand of uniqueCandidates) {
    const res = await checkLoginUsernameAvailability(UserModel, cand, excludeUserId);
    if (res.available) return cand;
  }

  const base = uniqueCandidates[0] || 'user';
  for (let i = 2; i <= 999; i++) {
    const suffixed = normalizeLoginUsername(`${base}${i}`);
    const res = await checkLoginUsernameAvailability(UserModel, suffixed, excludeUserId);
    if (res.available) return suffixed;
  }

  return normalizeLoginUsername(`${base}.${crypto.randomBytes(2).toString('hex')}`);
}

/**
 * Generate a readable, strong temporary password (e.g. Gg#7kP2mX9).
 */
function generateTempPassword(length = 10) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%&*';
  const all = upper + lower + digits + symbols;

  const chars = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    symbols[crypto.randomInt(symbols.length)],
  ];
  while (chars.length < Math.max(8, length)) {
    chars.push(all[crypto.randomInt(all.length)]);
  }
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

module.exports = {
  normalizeLoginUsername,
  isValidLoginUsername,
  checkLoginUsernameAvailability,
  generateUniqueLoginUsername,
  generateTempPassword,
};
