/**
 * Whish Pay API Billing Stub (Rule 227 / SaaS Phase 1E).
 *
 * Ready for Whish wallet online checkout & callback verification.
 * Configure `WHISH_API_KEY`, `WHISH_MERCHANT_ID`, and `WHISH_WEBHOOK_SECRET` in Railway when activating.
 */
const crypto = require('crypto');

function isWhishConfigured() {
  return Boolean(process.env.WHISH_API_KEY && process.env.WHISH_WEBHOOK_SECRET);
}

function verifyWhishWebhookSignature(rawBody, signatureHeader) {
  const secret = process.env.WHISH_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;
  const payload = typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody || {});
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(signatureHeader).trim()));
  } catch (_) {
    return false;
  }
}

async function createWhishCollectRequest({ tenantId, amount, currency = 'USD', callbackUrl }) {
  return {
    mode: isWhishConfigured() ? 'live_pending_sdk' : 'stub',
    configured: isWhishConfigured(),
    externalId: `whish_${tenantId}_${Date.now()}`,
    amount,
    currency,
    callbackUrl,
  };
}

module.exports = {
  isWhishConfigured,
  verifyWhishWebhookSignature,
  createWhishCollectRequest,
};
