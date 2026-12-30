const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const router = express.Router();

const Tenant = require('../model/tenantSchema');
const User = require('../model/employeeUserSchema');
const { invalidateTenantCache } = require('../Middleware/tenantGuard');
const { normalizeTenantId } = require('../utils/tenantContext');
const { recordPaymentAndRenew } = require('../services/billing/renewalService');
const { verifyStripeWebhookSignature, isStripeConfigured } = require('../services/billing/stripeService');
const { verifyFlutterwaveWebhook, isFlutterwaveConfigured } = require('../services/billing/flutterwaveService');
const { verifyWhishWebhookSignature, isWhishConfigured } = require('../services/billing/whishPayService');

// 1. Public Email OTP Verification Endpoint (pre-login activation gate + optional password setup, Rule 241)
router.post('/saas/verify-email-otp', async (req, res, next) => {
  try {
    const { companyCode, email, loginUsername, otp, newPassword } = req.body || {};
    const cleanCode = companyCode ? normalizeTenantId(companyCode) : '';
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanUsername = String(loginUsername || '').trim().toLowerCase();
    const cleanOtp = String(otp || '').trim();

    if ((!cleanCode && !cleanEmail && !cleanUsername) || !cleanOtp) {
      return res.status(400).json({ message: 'Email or Login Username and 6-digit OTP code are required.' });
    }
    if (typeof newPassword === 'string' && newPassword.length > 0 && newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    let tenant = null;
    if (cleanCode) {
      tenant = await Tenant.findOne({ $or: [{ tenantId: cleanCode }, { slug: cleanCode }] });
    }
    if (!tenant && cleanUsername) {
      const userByLogin = await User.findOne({ loginUsername: cleanUsername }).setOptions({ bypassTenant: true }).lean();
      if (userByLogin?.tenantId) {
        tenant = await Tenant.findOne({ tenantId: userByLogin.tenantId });
      }
    }
    if (!tenant && cleanEmail) {
      tenant = await Tenant.findOne({ contactEmail: cleanEmail, status: 'pending_verification' }).sort({ createdAt: -1 });
      if (!tenant) {
        const userByEmail = await User.findOne({ employeeEmail: cleanEmail }).setOptions({ bypassTenant: true }).sort({ createdAt: -1 }).lean();
        if (userByEmail?.tenantId) {
          tenant = await Tenant.findOne({ tenantId: userByEmail.tenantId });
        }
      }
    }

    if (!tenant) {
      return res.status(404).json({ message: 'Workspace not found.' });
    }
    if (tenant.emailVerified) {
      return res.json({ message: 'Email already verified.', verified: true });
    }
    if (cleanEmail && tenant.contactEmail && cleanEmail !== String(tenant.contactEmail).trim().toLowerCase()) {
      return res.status(400).json({ message: 'Email does not match workspace registration.' });
    }
    if (!tenant.emailOtpHash || !tenant.emailOtpExpiresAt || new Date() > new Date(tenant.emailOtpExpiresAt)) {
      return res.status(400).json({ code: 'OTP_EXPIRED', message: 'Verification code expired. Please request a new code.' });
    }

    const submittedHash = crypto.createHash('sha256').update(cleanOtp).digest('hex');
    if (submittedHash !== tenant.emailOtpHash) {
      return res.status(400).json({ code: 'OTP_INVALID', message: 'Invalid verification code.' });
    }

    tenant.emailVerified = true;
    tenant.emailOtpHash = '';
    tenant.emailOtpExpiresAt = null;
    if (tenant.status === 'pending_verification') {
      tenant.status = 'active';
    }
    await tenant.save();

    const userUpdate = { emailVerified: true };
    if (typeof newPassword === 'string' && newPassword.length >= 8) {
      userUpdate.password = await bcrypt.hash(newPassword, 10);
      userUpdate.mustChangePassword = false;
    }

    await User.updateMany(
      { tenantId: tenant.tenantId },
      { $set: userUpdate }
    ).setOptions({ bypassTenant: true });
    invalidateTenantCache(tenant.tenantId);

    return res.json({
      verified: true,
      passwordSet: Boolean(userUpdate.password),
      message: 'Email verified successfully. Your workspace is now active.',
    });
  } catch (err) {
    return next(err);
  }
});

// 2. Stripe Webhook Stub (International Cards)
router.post('/webhooks/stripe', async (req, res) => {
  if (!isStripeConfigured()) {
    return res.status(501).json({ received: false, provider: 'stripe', message: 'Stripe webhook not configured yet.' });
  }
  const sig = req.headers['stripe-signature'];
  if (!verifyStripeWebhookSignature(req.body, sig)) {
    return res.status(400).json({ message: 'Invalid Stripe webhook signature.' });
  }
  const event = req.body || {};
  if (event.type === 'checkout.session.completed' || event.type === 'invoice.paid') {
    const meta = event.data?.object?.metadata || {};
    if (meta.tenantId) {
      await recordPaymentAndRenew({
        tenantId: meta.tenantId,
        amount: Number(event.data?.object?.amount_paid || event.data?.object?.amount_total || 0) / 100,
        currency: String(event.data?.object?.currency || 'USD').toUpperCase(),
        paymentMethod: 'stripe',
        reference: event.data?.object?.id || event.id || '',
        renewalDuration: meta.renewalDuration || '1m',
        recordedBy: 'Stripe Webhook',
      }).catch((e) => console.error('[Stripe Webhook] Renewal error:', e.message));
    }
  }
  return res.json({ received: true });
});

// 3. Flutterwave Webhook Stub (Regional African Mobile Money & Cards)
router.post('/webhooks/flutterwave', async (req, res) => {
  if (!isFlutterwaveConfigured()) {
    return res.status(501).json({ received: false, provider: 'flutterwave', message: 'Flutterwave webhook not configured yet.' });
  }
  const verifHash = req.headers['verif-hash'];
  if (!verifyFlutterwaveWebhook(verifHash)) {
    return res.status(401).json({ message: 'Invalid Flutterwave webhook hash.' });
  }
  const payload = req.body || {};
  if (payload.event === 'charge.completed' && payload.data?.status === 'successful') {
    const meta = payload.meta_data || payload.data?.meta || {};
    if (meta.tenantId) {
      await recordPaymentAndRenew({
        tenantId: meta.tenantId,
        amount: Number(payload.data?.amount || 0),
        currency: String(payload.data?.currency || 'USD').toUpperCase(),
        paymentMethod: 'flutterwave',
        reference: String(payload.data?.flw_ref || payload.data?.tx_ref || ''),
        renewalDuration: meta.renewalDuration || '1m',
        recordedBy: 'Flutterwave Webhook',
      }).catch((e) => console.error('[Flutterwave Webhook] Renewal error:', e.message));
    }
  }
  return res.json({ received: true });
});

// 4. Whish Pay API Webhook Stub (Whish Wallet)
router.post('/webhooks/whish', async (req, res) => {
  if (!isWhishConfigured()) {
    return res.status(501).json({ received: false, provider: 'whish', message: 'Whish Pay webhook not configured yet.' });
  }
  const sig = req.headers['x-whish-signature'];
  if (!verifyWhishWebhookSignature(req.body, sig)) {
    return res.status(401).json({ message: 'Invalid Whish webhook signature.' });
  }
  const payload = req.body || {};
  if (payload.status === 'paid' && payload.tenantId) {
    await recordPaymentAndRenew({
      tenantId: payload.tenantId,
      amount: Number(payload.amount || 0),
      currency: String(payload.currency || 'USD').toUpperCase(),
      paymentMethod: 'whish_api',
      reference: String(payload.transactionId || payload.externalId || ''),
      renewalDuration: payload.renewalDuration || '1m',
      recordedBy: 'Whish Pay Webhook',
    }).catch((e) => console.error('[Whish Webhook] Renewal error:', e.message));
  }
  return res.json({ received: true });
});

module.exports = router;
