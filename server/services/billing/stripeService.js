/**
 * Stripe Billing Service Stub (Rule 227 / SaaS Phase 1E).
 *
 * Ready for international card payments & card-required 7-day trial tokenization (SetupIntent).
 * Configure `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Railway when activating live billing.
 */
const crypto = require('crypto');

function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

async function createTrialCardSetupIntent({ tenantId, email }) {
  if (!isStripeConfigured()) {
    return {
      mode: 'stub',
      configured: false,
      setupIntentId: `seti_stub_${crypto.randomBytes(8).toString('hex')}`,
      clientSecret: null,
      message: 'Stripe not configured yet; using gateway stub token for development.',
      tenantId,
      email,
    };
  }
  // Future live integration: call Stripe SetupIntents API with STRIPE_SECRET_KEY
  return {
    mode: 'live_pending_sdk',
    configured: true,
    tenantId,
    email,
  };
}

function verifyStripeWebhookSignature(rawBody, signatureHeader) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;
  // Standard Stripe t=...,v1=... HMAC-SHA256 verification
  const parts = String(signatureHeader).split(',').reduce((acc, kv) => {
    const [k, v] = kv.split('=');
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});
  if (!parts.t || !parts.v1) return false;
  const signedPayload = `${parts.t}.${typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody || {})}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
  } catch (_) {
    return false;
  }
}

module.exports = {
  isStripeConfigured,
  createTrialCardSetupIntent,
  verifyStripeWebhookSignature,
};
