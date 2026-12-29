const crypto = require('crypto');

const ALGO = 'aes-256-gcm';
const PREFIX = 'enc:v1:';

function getEncryptionKey() {
  const rawSecret =
    process.env.INTEGRATION_ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    'gg-dev-integration-key-change-in-production';
  return crypto.createHash('sha256').update(String(rawSecret)).digest();
}

/**
 * Encrypts a sensitive token or password at rest using AES-256-GCM.
 * Returns empty string for blank inputs; idempotent if already prefixed with `enc:v1:`.
 */
function encryptSecret(plaintext) {
  if (plaintext === null || plaintext === undefined) return '';
  const str = String(plaintext).trim();
  if (!str) return '';
  if (str.startsWith(PREFIX)) return str;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(str, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts an AES-256-GCM encrypted secret. Returns '' on empty or corrupted input.
 */
function decryptSecret(ciphertext) {
  if (ciphertext === null || ciphertext === undefined) return '';
  const str = String(ciphertext).trim();
  if (!str) return '';
  if (!str.startsWith(PREFIX)) {
    // Legacy/plaintext fallback safety
    return str;
  }
  try {
    const parts = str.slice(PREFIX.length).split(':');
    if (parts.length !== 3) return '';
    const [ivHex, tagHex, dataHex] = parts;
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv(ALGO, key, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch (err) {
    console.warn('[IntegrationCrypto] Decryption failed:', err.message);
    return '';
  }
}

/**
 * Signs & verifies short-lived HMAC OAuth state payloads (prevents CSRF / tenant spoofing).
 */
function signOAuthState(payloadObj) {
  const json = JSON.stringify({ ...payloadObj, ts: Date.now() });
  const encoded = Buffer.from(json, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getEncryptionKey())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyOAuthState(stateStr, maxAgeMs = 15 * 60 * 1000) {
  if (!stateStr || typeof stateStr !== 'string') return null;
  const dotIdx = stateStr.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = stateStr.slice(0, dotIdx);
  const sig = stateStr.slice(dotIdx + 1);
  const expected = crypto
    .createHmac('sha256', getEncryptionKey())
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed.ts || Date.now() - Number(parsed.ts) > maxAgeMs) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

module.exports = {
  encryptSecret,
  decryptSecret,
  signOAuthState,
  verifyOAuthState,
};
