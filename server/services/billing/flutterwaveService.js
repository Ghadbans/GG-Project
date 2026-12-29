/**
 * Flutterwave / Regional African Mobile Money Billing Stub (Rule 227 / SaaS Phase 1E).
 *
 * Ready for regional African card & Mobile Money (M-Pesa, Airtel Money, Orange Money) billing.
 * Configure `FLUTTERWAVE_SECRET_KEY` and `FLUTTERWAVE_WEBHOOK_HASH` in Railway when activating.
 */
const crypto = require('crypto');

function isFlutterwaveConfigured() {
  return Boolean(process.env.FLUTTERWAVE_SECRET_KEY && process.env.FLUTTERWAVE_WEBHOOK_HASH);
}

function verifyFlutterwaveWebhook(verifHashHeader) {
  const expected = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!expected || !verifHashHeader) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(String(expected)), Buffer.from(String(verifHashHeader)));
  } catch (_) {
    return false;
  }
}

async function createMobileMoneyPaymentLink({ tenantId, amount, currency = 'USD', phone, email }) {
  return {
    mode: isFlutterwaveConfigured() ? 'live_pending_sdk' : 'stub',
    configured: isFlutterwaveConfigured(),
    txRef: `flw_${tenantId}_${Date.now()}`,
    amount,
    currency,
    phone,
    email,
  };
}

module.exports = {
  isFlutterwaveConfigured,
  verifyFlutterwaveWebhook,
  createMobileMoneyPaymentLink,
};
