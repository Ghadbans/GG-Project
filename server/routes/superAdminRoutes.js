const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const mongoose = require('mongoose');
const router = express.Router();

const Tenant = require('../model/tenantSchema');
const { ALL_CANONICAL_MODULES, ALL_SUB_MODULES } = require('../model/tenantSchema');
const SubscriptionPayment = require('../model/subscriptionPaymentSchema');
const User = require('../model/employeeUserSchema');
const CompanyProfile = require('../model/companyProfileSchema');
const GrantAccess = require('../model/grantAccessSchema');
const Rate = require('../model/rateSchema');
const PaymentRate = require('../model/paymentRateSchema');
const RateReturn = require('../model/rateReturnSchema');

const {
  requireSuperAdmin,
  requireSuperAdminOwner,
  requireSuperAdminPermission,
  DELEGATABLE_STAFF_PERMISSIONS,
} = require('../Middleware/superAdmin');
const { invalidateTenantCache, resolveEffectiveTenantState } = require('../Middleware/tenantGuard');
const { invalidateUserAuthCache } = require('../Middleware/auth');
const { DEFAULT_TENANT_ID, normalizeTenantId, isLegacyFallbackEnabled } = require('../utils/tenantContext');
const { toSafeObjectId } = require('../utils/objectIdUtils');
const {
  recordPaymentAndRenew,
  generateSubscriptionReceiptPdfBuffer,
} = require('../services/billing/renewalService');
const { isStripeConfigured } = require('../services/billing/stripeService');
const { isFlutterwaveConfigured } = require('../services/billing/flutterwaveService');
const { isWhishConfigured } = require('../services/billing/whishPayService');
const {
  computeScheduledDeleteAt,
  markExpiredTrialsReadOnly,
  purgeDueUnpaidTrials,
} = require('../services/trialCleanupService');
const { sendPlatformSystemEmail } = require('../services/emailService');
const {
  normalizeLoginUsername,
  generateUniqueLoginUsername,
  generateTempPassword,
} = require('../utils/usernameUtils');

// Every route under /api/super-admin requires Platform Super Admin (Owner or delegated Staff)
router.use(requireSuperAdmin);

function slugifyTenantId(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

// 1. Dashboard Overview KPIs
router.get('/dashboard', requireSuperAdminPermission('viewTenants'), async (req, res, next) => {
  try {
    const tenants = await Tenant.find({}).lean();
    const now = new Date();
    const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const counts = { total: tenants.length, active: 0, trial: 0, grace: 0, read_only: 0, suspended: 0, pending_verification: 0, expiringSoon: 0 };
    for (const t of tenants) {
      const st = resolveEffectiveTenantState(t, now).effectiveStatus;
      if (counts[st] !== undefined) counts[st] += 1;
      if (t.isTrial) counts.trial += 1;
      if (t.subscriptionExpiresAt && new Date(t.subscriptionExpiresAt) <= in14Days && new Date(t.subscriptionExpiresAt) > now) {
        counts.expiringSoon += 1;
      }
    }

    let revenueByCurrency = {};
    let recentPayments = [];
    const canViewRev = req.user.superAdminRole === 'owner' || Boolean(req.user.superAdminPermissions?.viewRevenue);
    if (canViewRev) {
      const payments = await SubscriptionPayment.find({ status: { $ne: 'voided' } }).sort({ createdAt: -1 }).limit(500).lean();
      recentPayments = payments.slice(0, 10);
      for (const p of payments) {
        const cur = p.currency || 'USD';
        revenueByCurrency[cur] = Math.round(((revenueByCurrency[cur] || 0) + (Number(p.amount) || 0)) * 100) / 100;
      }
    }

    return res.json({
      data: {
        counts,
        revenueByCurrency,
        recentPayments,
        strictTenantIsolation: !isLegacyFallbackEnabled(),
        legacyFallbackEnabled: isLegacyFallbackEnabled(),
        canonicalModules: ALL_CANONICAL_MODULES,
        canonicalSubModules: ALL_SUB_MODULES,
        delegatableStaffPermissions: DELEGATABLE_STAFF_PERMISSIONS,
      },
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// 2. List All Client Tenants
router.get('/tenants', requireSuperAdminPermission('viewTenants'), async (req, res, next) => {
  try {
    const tenants = await Tenant.find({}).sort({ createdAt: -1 }).lean();
    const userCountsRaw = await User.aggregate([
      { $group: { _id: '$tenantId', count: { $sum: 1 } } },
    ]).option({ bypassTenant: true });
    const countMap = new Map(userCountsRaw.map((r) => [normalizeTenantId(r._id), r.count]));
    const now = new Date();

    const enriched = tenants.map((t) => {
      const state = resolveEffectiveTenantState(t, now);
      return {
        ...t,
        emailOtpHash: undefined,
        paymentMethodToken: t.paymentMethodToken ? '••••(tokenized)' : '',
        effectiveStatus: state.effectiveStatus,
        graceEndsAt: state.graceEndsAt,
        activeUsersCount: countMap.get(normalizeTenantId(t.tenantId)) || 0,
      };
    });

    return res.json({ data: enriched, status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 3. Provision / Onboard New Client Tenant
router.post('/tenants', requireSuperAdminPermission('onboardTenants'), async (req, res, next) => {
  try {
    const {
      companyName,
      slug,
      country = '',
      contactEmail = '',
      contactPhone = '',
      planName = 'Standard',
      maxActiveUsers = 10,
      enabledModules,
      enabledSubModules,
      subscriptionExpiresAt,
      gracePeriodDays = 7,
      isTrial = false,
      trialPaymentStatus = 'none',
      paymentMethodToken = '',
      requireEmailOtp = false,
      adminUsername = 'Admin',
      adminEmail = '',
      adminPassword = '',
      currencyConfig,
      taxConfig,
      registrationFields,
      notes = '',
    } = req.body || {};

    if (!companyName || !String(companyName).trim()) {
      return res.status(400).json({ message: 'Company Name is required.' });
    }
    const cleanSlug = slugifyTenantId(slug || companyName);
    if (!cleanSlug || cleanSlug === DEFAULT_TENANT_ID) {
      return res.status(400).json({ message: 'Please provide a valid unique company code / slug.' });
    }

    // Anti-spam rule: 7-day trial requires card verification token, paid trial fee, or explicit Super Admin override
    if (isTrial) {
      const validTrialProof =
        trialPaymentStatus === 'admin_override' ||
        trialPaymentStatus === 'fee_paid' ||
        (trialPaymentStatus === 'card_verified' && String(paymentMethodToken || '').trim().length >= 4);
      if (!validTrialProof) {
        return res.status(400).json({
          code: 'TRIAL_PAYMENT_OR_CARD_REQUIRED',
          message: 'Open free trials are disabled. Provide a card/payment reference, mark fee paid, or select Admin Override.',
        });
      }
    }

    const resolvedRecipientEmail = String(adminEmail || contactEmail || '').trim().toLowerCase();
    if (requireEmailOtp && (!resolvedRecipientEmail || !resolvedRecipientEmail.includes('@'))) {
      return res.status(400).json({ message: 'A valid CEO Email or Contact Email is required for OTP verification.' });
    }

    const existing = await Tenant.findOne({ $or: [{ tenantId: cleanSlug }, { slug: cleanSlug }] }).lean();
    if (existing) {
      return res.status(409).json({ message: `Tenant '${cleanSlug}' already exists.` });
    }

    const now = new Date();
    const resolvedMaxUsers = isTrial
      ? Math.min(3, Math.max(1, Number(maxActiveUsers) || 3))
      : Math.max(1, Number(maxActiveUsers) || 10);

    let resolvedExpiry = subscriptionExpiresAt ? new Date(subscriptionExpiresAt) : null;
    let scheduledDeleteAt = null;
    if (isTrial) {
      resolvedExpiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      scheduledDeleteAt = computeScheduledDeleteAt(resolvedExpiry);
    }

    let emailOtpPlain = null;
    let emailOtpHash = '';
    let emailOtpExpiresAt = null;
    if (requireEmailOtp) {
      emailOtpPlain = String(crypto.randomInt(100000, 999999));
      emailOtpHash = crypto.createHash('sha256').update(emailOtpPlain).digest('hex');
      emailOtpExpiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }

    const modulesList = Array.isArray(enabledModules) && enabledModules.length > 0
      ? enabledModules
      : [...ALL_CANONICAL_MODULES];
    const subModulesList = Array.isArray(enabledSubModules) ? enabledSubModules : [];

    const tenant = await Tenant.create({
      tenantId: cleanSlug,
      companyName: String(companyName).trim(),
      slug: cleanSlug,
      country: String(country || '').trim(),
      contactEmail: String(contactEmail || '').trim().toLowerCase(),
      contactPhone: String(contactPhone || '').trim(),
      status: requireEmailOtp ? 'pending_verification' : 'active',
      planName: isTrial ? '7-Day Trial' : String(planName || 'Standard').trim(),
      maxActiveUsers: resolvedMaxUsers,
      enabledModules: modulesList,
      enabledSubModules: subModulesList,
      subscriptionExpiresAt: resolvedExpiry,
      gracePeriodDays: Math.max(0, Number(gracePeriodDays) || 7),
      emailVerified: !requireEmailOtp,
      emailOtpHash,
      emailOtpExpiresAt,
      isTrial: Boolean(isTrial),
      trialStartedAt: isTrial ? now : null,
      trialPaymentStatus: isTrial ? trialPaymentStatus : 'converted_paid',
      paymentMethodToken: String(paymentMethodToken || '').trim(),
      scheduledDeleteAt,
      notes: String(notes || '').trim(),
    });

    // Bootstrap tenant's initial CompanyProfile, default Rates, and initial CEO Admin user
    await CompanyProfile.create({
      tenantId: cleanSlug,
      companyName: String(companyName).trim(),
      country: String(country || '').trim(),
      email: String(contactEmail || '').trim(),
      phone: String(contactPhone || '').trim(),
      branchId: 'HQ',
      branches: [{ branchId: 'HQ', branchName: 'HeadQuarters', companyName: String(companyName).trim() }],
      ...(currencyConfig ? { currencyConfig } : {}),
      ...(taxConfig ? { taxConfig } : {}),
      ...(Array.isArray(registrationFields) ? { registrationFields } : {}),
    });

    await Rate.create({ tenantId: cleanSlug, rate: 1, branchId: 'HQ' }).catch(() => {});
    await PaymentRate.create({ tenantId: cleanSlug, paymentRate: 1, branchId: 'HQ' }).catch(() => {});
    await RateReturn.create({ tenantId: cleanSlug, rateR: 1, branchId: 'HQ' }).catch(() => {});

    let initialAdmin = null;
    const effectiveAdminPassword = (adminPassword && String(adminPassword).trim().length >= 4)
      ? String(adminPassword).trim()
      : generateTempPassword(10);

    const ceoDisplayName = String(adminUsername || 'Admin').trim() || 'Admin';
    const ceoLoginUsername = await generateUniqueLoginUsername({
      UserModel: User,
      employeeName: ceoDisplayName,
      tenantId: cleanSlug,
    });
    const ceoEmailToSave = resolvedRecipientEmail || `admin@${cleanSlug}.local`;

    const hashedPassword = await bcrypt.hash(effectiveAdminPassword, 10);
    const createdUser = await User.create({
      tenantId: cleanSlug,
      employeeName: ceoDisplayName,
      loginUsername: ceoLoginUsername,
      employeeEmail: ceoEmailToSave,
      password: hashedPassword,
      role: 'CEO',
      isSuperAdmin: false,
      superAdminRole: 'none',
      emailVerified: !requireEmailOtp,
      mustChangePassword: true,
      branchId: 'HQ',
      branches: ['HQ'],
    });
    await GrantAccess.create({
      tenantId: cleanSlug,
      employeeName: createdUser.employeeName,
      userID: String(createdUser._id),
      branches: ['HQ'],
      modules: modulesList.map((modName, idx) => ({
        id: idx + 1,
        moduleName: modName,
        access: { readM: true, createM: true, viewM: true, editM: true, deleteM: true },
      })),
      costVisibility: true,
      notificationVisibility: true,
      messageVisibility: true,
      viewAllTechReports: true,
      branchId: 'HQ',
    });
    initialAdmin = {
      _id: createdUser._id,
      employeeName: createdUser.employeeName,
      loginUsername: createdUser.loginUsername,
      employeeEmail: createdUser.employeeEmail,
      mustChangePassword: true,
    };

    // Rule 232: Immediately dispatch Welcome + OTP verification email via sendPlatformSystemEmail
    // using CEO Email (falling back to Contact Email if CEO Email is empty).
    let emailDispatch = { sent: false, skipped: true, to: resolvedRecipientEmail || '' };
    if (resolvedRecipientEmail && resolvedRecipientEmail.includes('@')) {
      const otpBlockHtml = emailOtpPlain
        ? `<p style="margin:14px 0;"><strong>Email Verification Code (OTP):</strong></p>
           <div style="font-size:24px;font-weight:800;letter-spacing:4px;color:#093170;padding:10px 16px;background:#eff6ff;border-radius:6px;display:inline-block;">${emailOtpPlain}</div>
           <p style="font-size:12px;color:#64748b;">This code expires in 24 hours.</p>`
        : '';
      const subject = emailOtpPlain
        ? `Welcome to GG ERP — Verify Your Account (${companyName})`
        : `Welcome to GG ERP — Your Workspace Credentials (${companyName})`;
      const html = `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;">
          <h2 style="color:#093170;">Welcome to GG ERP, ${String(companyName).trim()}!</h2>
          <p>Your ERP workspace has been provisioned. You can sign in directly using your unique Login Username below (no Company Code required):</p>
          <table style="border-collapse:collapse;width:100%;margin:12px 0;">
            <tr><td style="padding:6px 0;color:#475569;"><strong>Portal URL:</strong></td><td><a href="https://portal.globalgate.sarl">https://portal.globalgate.sarl</a></td></tr>
            <tr><td style="padding:6px 0;color:#475569;"><strong>Login Username:</strong></td><td><code>${ceoLoginUsername}</code></td></tr>
            <tr><td style="padding:6px 0;color:#475569;"><strong>Temporary Password:</strong></td><td><code>${effectiveAdminPassword}</code></td></tr>
          </table>
          <p style="font-size:13px;color:#b45309;"><strong>Note:</strong> You will be asked to create your own permanent password upon your first login.</p>
          ${otpBlockHtml}
        </div>`;
      const text = `Welcome to GG ERP (${companyName})!\nPortal: https://portal.globalgate.sarl\nLogin Username: ${ceoLoginUsername}\nTemporary Password: ${effectiveAdminPassword}${emailOtpPlain ? `\nVerification OTP: ${emailOtpPlain}` : ''}\nYou will be prompted to set a permanent password on your first login.`;
      try {
        emailDispatch = {
          ...(await sendPlatformSystemEmail({ to: resolvedRecipientEmail, subject, text, html })),
          to: resolvedRecipientEmail,
        };
      } catch (mailErr) {
        console.warn('[SuperAdmin] Welcome/OTP email dispatch failed:', mailErr.message);
        emailDispatch = { sent: false, error: mailErr.message, to: resolvedRecipientEmail };
      }
    }

    invalidateTenantCache(cleanSlug);
    return res.status(201).json({
      data: tenant.toObject(),
      initialAdmin,
      tempPassword: effectiveAdminPassword,
      otpIssued: Boolean(emailOtpPlain),
      emailDispatch,
      message: `Tenant '${companyName}' provisioned successfully.`,
      status: 201,
    });
  } catch (err) {
    return next(err);
  }
});

// 4. Update Tenant Plan Limits, Modules & Expiry
router.put('/tenants/:tenantId', requireSuperAdminPermission('onboardTenants'), async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    const tenant = await Tenant.findOne({ tenantId: tid });
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    const {
      companyName,
      country,
      contactEmail,
      contactPhone,
      planName,
      maxActiveUsers,
      enabledModules,
      enabledSubModules,
      subscriptionExpiresAt,
      gracePeriodDays,
      trialLimits,
      notes,
    } = req.body || {};

    if (companyName !== undefined) tenant.companyName = String(companyName).trim();
    if (country !== undefined) tenant.country = String(country).trim();
    if (contactEmail !== undefined) tenant.contactEmail = String(contactEmail).trim().toLowerCase();
    if (contactPhone !== undefined) tenant.contactPhone = String(contactPhone).trim();
    if (planName !== undefined) tenant.planName = String(planName).trim();
    if (maxActiveUsers !== undefined) tenant.maxActiveUsers = Math.max(1, Number(maxActiveUsers) || 1);
    if (Array.isArray(enabledModules)) tenant.enabledModules = enabledModules;
    if (Array.isArray(enabledSubModules)) tenant.enabledSubModules = enabledSubModules;
    if (subscriptionExpiresAt !== undefined) {
      tenant.subscriptionExpiresAt = subscriptionExpiresAt ? new Date(subscriptionExpiresAt) : null;
    }
    if (gracePeriodDays !== undefined) tenant.gracePeriodDays = Math.max(0, Number(gracePeriodDays) || 0);
    if (trialLimits && typeof trialLimits === 'object') {
      tenant.trialLimits = {
        whatsappDispatches: Math.max(0, Number(trialLimits.whatsappDispatches) || 25),
        pdfExports: Math.max(0, Number(trialLimits.pdfExports) || 50),
      };
    }
    if (notes !== undefined) tenant.notes = String(notes).trim();

    await tenant.save();
    invalidateTenantCache(tid);
    return res.json({ data: tenant.toObject(), message: 'Tenant updated successfully.', status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 5. Activate / Suspend / Archive Tenant (Immediate Block)
router.patch('/tenants/:tenantId/status', requireSuperAdminPermission('suspendReactivateTenants'), async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    const nextStatus = String(req.body?.status || '').trim().toLowerCase();
    const allowed = ['active', 'suspended', 'archived', 'read_only'];
    if (!allowed.includes(nextStatus)) {
      return res.status(400).json({ message: `Invalid status. Allowed: ${allowed.join(', ')}` });
    }
    if (tid === DEFAULT_TENANT_ID && nextStatus !== 'active') {
      return res.status(400).json({ message: 'Primary Global Gate SARL tenant cannot be suspended or archived.' });
    }
    const tenant = await Tenant.findOneAndUpdate(
      { tenantId: tid },
      { $set: { status: nextStatus } },
      { new: true }
    );
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });
    invalidateTenantCache(tid);
    return res.json({ data: tenant.toObject(), message: `Tenant status updated to '${nextStatus}'.`, status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 5b. Resend Verification Email (OTP) for PENDING_VERIFICATION Tenant (Rule 232)
router.post('/tenants/:tenantId/resend-verification', requireSuperAdminPermission('onboardTenants'), async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    const tenant = await Tenant.findOne({ tenantId: tid });
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    const ceoUser = await User.findOne({ tenantId: tid, role: 'CEO' })
      .setOptions({ bypassTenant: true })
      .sort({ createdAt: 1 })
      .lean();
    const toEmail = String(ceoUser?.employeeEmail || tenant.contactEmail || '').trim().toLowerCase();
    if (!toEmail || !toEmail.includes('@') || toEmail.endsWith('.local')) {
      return res.status(400).json({ message: 'No valid CEO Email or Contact Email is configured for this tenant.' });
    }

    const otpPlain = String(crypto.randomInt(100000, 999999));
    tenant.emailOtpHash = crypto.createHash('sha256').update(otpPlain).digest('hex');
    tenant.emailOtpExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await tenant.save();

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;">
        <h2 style="color:#093170;">Verify Your GG ERP Workspace — ${tenant.companyName}</h2>
        <p>Please use the verification code below to activate your account:</p>
        <div style="font-size:26px;font-weight:800;letter-spacing:4px;color:#093170;padding:10px 18px;background:#eff6ff;border-radius:6px;display:inline-block;margin:10px 0;">${otpPlain}</div>
        ${ceoUser?.loginUsername ? `<p><strong>Login Username:</strong> <code>${ceoUser.loginUsername}</code></p>` : ''}
        <p style="font-size:12px;color:#64748b;">This code expires in 24 hours.</p>
      </div>`;
    const text = `GG ERP Verification Code for ${tenant.companyName}: ${otpPlain} (expires in 24 hours).`;
    const emailDispatch = await sendPlatformSystemEmail({
      to: toEmail,
      subject: `GG ERP Verification Code — ${tenant.companyName}`,
      text,
      html,
    });

    invalidateTenantCache(tid);
    return res.json({
      success: true,
      to: toEmail,
      emailDispatch,
      message: emailDispatch?.sent
        ? `Verification email sent to ${toEmail}.`
        : `OTP regenerated for ${toEmail} (${emailDispatch?.reason || 'SMTP skipped'}).`,
    });
  } catch (err) {
    return next(err);
  }
});

// 5c. Mark Verified Manually (Unblock PENDING_VERIFICATION immediately) (Rule 232)
router.post('/tenants/:tenantId/verify-manually', requireSuperAdminPermission('onboardTenants'), async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    const tenant = await Tenant.findOne({ tenantId: tid });
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    tenant.emailVerified = true;
    tenant.emailOtpHash = '';
    tenant.emailOtpExpiresAt = null;
    if (tenant.status === 'pending_verification') {
      tenant.status = 'active';
    }
    await tenant.save();

    await User.updateMany(
      { tenantId: tid, emailVerified: false },
      { $set: { emailVerified: true } }
    ).setOptions({ bypassTenant: true });

    invalidateTenantCache(tid);
    return res.json({
      success: true,
      data: tenant.toObject(),
      message: `${tenant.companyName} marked as verified and ACTIVE.`,
    });
  } catch (err) {
    return next(err);
  }
});

// 6. Extend Trial Window
router.post('/tenants/:tenantId/extend-trial', requireSuperAdminPermission('extendTrials'), async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    const days = Math.min(90, Math.max(1, Number(req.body?.days) || 7));
    const tenant = await Tenant.findOne({ tenantId: tid });
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    const now = new Date();
    const base = tenant.subscriptionExpiresAt && new Date(tenant.subscriptionExpiresAt) > now
      ? new Date(tenant.subscriptionExpiresAt)
      : now;
    const nextExpiry = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
    tenant.subscriptionExpiresAt = nextExpiry;
    tenant.status = 'active';
    if (tenant.isTrial) {
      tenant.scheduledDeleteAt = computeScheduledDeleteAt(nextExpiry);
    }
    await tenant.save();
    invalidateTenantCache(tid);
    return res.json({ data: tenant.toObject(), message: `Trial extended by ${days} day(s).`, status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 7. Record Manual Payment (+1 Month / +1 Year Renewal)
router.post('/tenants/:tenantId/payments', requireSuperAdminPermission('recordManualPayments'), async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    const { amount, currency = 'USD', paymentMethod = 'cash', reference = '', renewalDuration = '1m', customDays = 30, notes = '' } = req.body || {};
    const result = await recordPaymentAndRenew({
      tenantId: tid,
      amount,
      currency,
      paymentMethod,
      reference,
      renewalDuration,
      customDays,
      recordedBy: req.user?.employeeName || 'SuperAdmin',
      notes,
    });
    return res.status(201).json({ data: result, message: 'Manual payment recorded & subscription renewed.', status: 201 });
  } catch (err) {
    return next(err);
  }
});

// 8. List Tenant Payment History
router.get('/tenants/:tenantId/payments', requireSuperAdminPermission('viewTenants'), async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    const payments = await SubscriptionPayment.find({ tenantId: tid }).sort({ createdAt: -1 }).lean();
    return res.json({ data: payments, status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 8b. Global Payments & Revenue Ledger (All Receipts Including Orphaned / Deleted Tenants) (Rule 234)
router.get('/payments', requireSuperAdminPermission('viewRevenue'), async (req, res, next) => {
  try {
    const [payments, tenants] = await Promise.all([
      SubscriptionPayment.find({}).sort({ createdAt: -1 }).limit(500).lean(),
      Tenant.find({}).select('tenantId companyName status').lean(),
    ]);
    const tenantMap = new Map(tenants.map((t) => [normalizeTenantId(t.tenantId), t]));
    const revenueByCurrency = {};

    const enriched = payments.map((p) => {
      const tid = normalizeTenantId(p.tenantId);
      const tDoc = tenantMap.get(tid);
      const isVoided = p.status === 'voided';
      if (!isVoided) {
        const cur = p.currency || 'USD';
        revenueByCurrency[cur] = Math.round(((revenueByCurrency[cur] || 0) + (Number(p.amount) || 0)) * 100) / 100;
      }
      return {
        ...p,
        status: isVoided ? 'voided' : 'active',
        tenantDeleted: !tDoc,
        liveCompanyName: tDoc?.companyName || p.companyName || tid,
      };
    });

    return res.json({ data: enriched, revenueByCurrency, status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 8c. Edit Subscription Payment Receipt (Rule 234)
router.put('/payments/:paymentId', requireSuperAdminPermission('recordManualPayments'), async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.paymentId);
    if (!safeId) return res.status(400).json({ message: 'Invalid paymentId' });
    const payment = await SubscriptionPayment.findById(safeId);
    if (!payment) return res.status(404).json({ message: 'Payment receipt not found.' });

    const { amount, currency, paymentMethod, reference, notes } = req.body || {};
    if (amount !== undefined) payment.amount = Math.max(0, Number(amount) || 0);
    if (currency !== undefined && String(currency).trim()) payment.currency = String(currency).trim().toUpperCase();
    if (paymentMethod !== undefined && String(paymentMethod).trim()) payment.paymentMethod = String(paymentMethod).trim();
    if (reference !== undefined) payment.reference = String(reference).trim();
    if (notes !== undefined) payment.notes = String(notes).trim();

    await payment.save();
    return res.json({ data: payment.toObject(), message: 'Payment receipt updated.', status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 8d. Void / Restore Subscription Payment Receipt (Rule 234)
router.patch('/payments/:paymentId/void', requireSuperAdminPermission('recordManualPayments'), async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.paymentId);
    if (!safeId) return res.status(400).json({ message: 'Invalid paymentId' });
    const payment = await SubscriptionPayment.findById(safeId);
    if (!payment) return res.status(404).json({ message: 'Payment receipt not found.' });

    const nextVoid = req.body?.voided !== false;
    payment.status = nextVoid ? 'voided' : 'active';
    payment.voidedAt = nextVoid ? new Date() : null;
    payment.voidedBy = nextVoid ? (req.user?.employeeName || 'Owner') : '';
    payment.voidReason = nextVoid ? String(req.body?.reason || 'Voided by Super Admin').trim() : '';
    await payment.save();

    return res.json({
      data: payment.toObject(),
      message: nextVoid ? `Receipt ${payment.receiptNumber} voided.` : `Receipt ${payment.receiptNumber} restored.`,
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// 8e. OWNER-ONLY: Permanently Delete Test Subscription Payment Receipt (Rule 234)
router.delete('/payments/:paymentId', requireSuperAdminOwner, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.paymentId);
    if (!safeId) return res.status(400).json({ message: 'Invalid paymentId' });
    const deleted = await SubscriptionPayment.findByIdAndDelete(safeId).lean();
    if (!deleted) return res.status(404).json({ message: 'Payment receipt not found.' });
    return res.json({
      success: true,
      deletedId: String(safeId),
      receiptNumber: deleted.receiptNumber,
      message: `Receipt ${deleted.receiptNumber} permanently deleted.`,
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// 9. Download Renewal Receipt PDF
router.get('/tenants/:tenantId/payments/:paymentId/receipt', requireSuperAdminPermission('viewTenants'), async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.paymentId);
    if (!safeId) return res.status(400).json({ message: 'Invalid paymentId' });
    const payment = await SubscriptionPayment.findById(safeId).lean();
    if (!payment) return res.status(404).json({ message: 'Payment receipt not found' });
    const tenant = await Tenant.findOne({ tenantId: payment.tenantId }).lean();
    const pdfBuffer = await generateSubscriptionReceiptPdfBuffer(payment, tenant);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${payment.receiptNumber || 'receipt'}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return next(err);
  }
});

// 10. OWNER-ONLY: Permanently Delete a Tenant & All Its Data
router.delete('/tenants/:tenantId', requireSuperAdminOwner, async (req, res, next) => {
  try {
    const tid = normalizeTenantId(req.params.tenantId);
    if (tid === DEFAULT_TENANT_ID) {
      return res.status(400).json({ message: 'Primary Global Gate SARL tenant cannot be deleted.' });
    }
    const tenant = await Tenant.findOne({ tenantId: tid });
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    let deletedDocs = 0;
    for (const c of collections) {
      if (c.name.startsWith('system.') || c.name === 'tenants' || c.name === 'subscriptionPayments') continue;
      try {
        const delRes = await db.collection(c.name).deleteMany({ tenantId: tid });
        deletedDocs += delRes.deletedCount || 0;
      } catch (_) {}
    }
    await Tenant.deleteOne({ _id: tenant._id });
    invalidateTenantCache(tid);
    return res.json({ message: `Tenant '${tid}' permanently deleted (${deletedDocs} documents purged).`, deletedDocs, status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 11. OWNER-ONLY: Super Admin Staff Grant Access Management
router.get('/staff', requireSuperAdminOwner, async (req, res, next) => {
  try {
    const users = await User.find({
      $or: [{ tenantId: DEFAULT_TENANT_ID }, { isSuperAdmin: true }],
    })
      .setOptions({ bypassTenant: true })
      .select('employeeName employeeEmail role tenantId isSuperAdmin superAdminRole superAdminPermissions')
      .lean();
    return res.json({ data: users, delegatablePermissions: DELEGATABLE_STAFF_PERMISSIONS, status: 200 });
  } catch (err) {
    return next(err);
  }
});

router.put('/staff/:userId', requireSuperAdminOwner, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.userId);
    if (!safeId) return res.status(400).json({ message: 'Invalid userId' });
    const target = await User.findById(safeId).setOptions({ bypassTenant: true });
    if (!target) return res.status(404).json({ message: 'User not found.' });
    if (String(target.employeeName || '').toUpperCase() === 'GG' && req.body?.isSuperAdmin === false) {
      return res.status(400).json({ message: 'Cannot revoke Platform Owner status from primary GG account.' });
    }

    const enableStaff = Boolean(req.body?.isSuperAdmin);
    const incomingPerms = req.body?.superAdminPermissions || {};
    const cleanPerms = {};
    for (const key of DELEGATABLE_STAFF_PERMISSIONS) {
      cleanPerms[key] = Boolean(incomingPerms[key]);
    }

    target.isSuperAdmin = enableStaff;
    target.superAdminRole = enableStaff
      ? (target.superAdminRole === 'owner' ? 'owner' : 'staff')
      : 'none';
    target.superAdminPermissions = cleanPerms;
    await target.save();
    invalidateUserAuthCache(target._id);

    return res.json({
      data: {
        _id: target._id,
        employeeName: target.employeeName,
        isSuperAdmin: target.isSuperAdmin,
        superAdminRole: target.superAdminRole,
        superAdminPermissions: target.superAdminPermissions,
      },
      message: 'Super Admin Staff permissions updated.',
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// 12. OWNER-ONLY: Gateway Status & Trial Auto-Delete Maintenance Sweep
router.get('/gateways', requireSuperAdminOwner, (req, res) => {
  return res.json({
    data: {
      stripe: { configured: isStripeConfigured(), webhookPath: '/api/webhooks/stripe' },
      flutterwave: { configured: isFlutterwaveConfigured(), webhookPath: '/api/webhooks/flutterwave' },
      whish: { configured: isWhishConfigured(), webhookPath: '/api/webhooks/whish' },
    },
    status: 200,
  });
});

router.post('/maintenance/trial-cleanup', requireSuperAdminOwner, async (req, res, next) => {
  try {
    const dryRun = req.body?.dryRun !== false;
    const transitionRes = dryRun ? { transitioned: 0 } : await markExpiredTrialsReadOnly(new Date());
    const purgeRes = await purgeDueUnpaidTrials({ now: new Date(), dryRun });
    return res.json({ data: { ...transitionRes, ...purgeRes }, status: 200 });
  } catch (err) {
    return next(err);
  }
});

// 13. OWNER-ONLY: Platform SMTP / Email API Test (Rule 234 + Rule 235)
router.post('/maintenance/test-email', requireSuperAdminOwner, async (req, res) => {
  const to = String(req.body?.to || '').trim();
  if (!to || !to.includes('@')) {
    return res.status(400).json({ success: false, message: 'Please enter a valid recipient email address.' });
  }
  const hasHttpApi = Boolean(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY);
  const hasUser = Boolean(process.env.SMTP_USER || process.env.EMAIL_USER);
  const hasPass = Boolean(process.env.SMTP_PASS || process.env.EMAIL_PASS);
  const smtpHost = (process.env.SMTP_HOST || process.env.SMTP_SERVICE || 'gmail (default)').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpFrom = (process.env.SMTP_FROM || process.env.SMTP_USER || process.env.EMAIL_USER || 'no-reply@globalgate.sarl').trim();

  try {
    const result = await sendPlatformSystemEmail({
      to,
      subject: 'GG ERP — Platform Email Verification Test',
      text: `This is a test email from GG ERP Super Admin Console confirming that platform email delivery is working.\nTimestamp: ${new Date().toISOString()}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;color:#0f172a;">
        <h3 style="color:#093170;">GG ERP — Platform Email Test Successful</h3>
        <p>Your Railway backend email configuration is delivering platform welcome &amp; OTP verification emails properly.</p>
        <p style="font-size:12px;color:#64748b;">Transport: <strong>${hasHttpApi ? (process.env.RESEND_API_KEY ? 'Resend HTTPS API' : 'Brevo HTTPS API') : `${smtpHost}:${smtpPort}`}</strong> from <code>${smtpFrom}</code> at ${new Date().toISOString()}</p>
      </div>`,
    });

    if (result?.sent) {
      return res.json({
        success: true,
        sent: true,
        mode: result.mode,
        messageId: result.messageId || '',
        message: `Test email delivered to ${to} via ${result.mode} (Message ID: ${result.messageId || 'OK'}).`,
      });
    }

    const missingVars = [];
    if (!hasHttpApi && !hasUser) missingVars.push('SMTP_USER / EMAIL_USER');
    if (!hasHttpApi && !hasPass) missingVars.push('SMTP_PASS / EMAIL_PASS');
    return res.status(400).json({
      success: false,
      sent: false,
      skipped: true,
      message: missingVars.length > 0
        ? `Platform email not configured — missing Railway env var(s): ${missingVars.join(', ')} (or set RESEND_API_KEY / BREVO_API_KEY).`
        : (result?.reason || 'Platform email skipped sending.'),
    });
  } catch (err) {
    const errCode = err?.code || err?.response?.status || '';
    const errResponseCode = err?.responseCode || '';
    const errCommand = err?.command || '';
    const rawMsg = err?.response?.data?.message || err?.message || 'Unknown transport error';
    console.error(`[SuperAdmin SMTP Test] Delivery failed (${smtpHost}:${smtpPort}) code=${errCode} responseCode=${errResponseCode} command=${errCommand}:`, rawMsg);

    const isNetworkBlocked = ['ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'ECONNREFUSED', 'ENOTFOUND'].includes(String(errCode).toUpperCase())
      || /timeout/i.test(String(rawMsg));
    const hint = isNetworkBlocked
      ? ' Hint: Railway may block outbound SMTP ports 465/587 on this plan. For instant HTTPS delivery, set RESEND_API_KEY or BREVO_API_KEY in Railway Variables.'
      : '';

    return res.status(500).json({
      success: false,
      sent: false,
      code: errCode,
      responseCode: errResponseCode,
      command: errCommand,
      host: smtpHost,
      port: smtpPort,
      error: rawMsg,
      message: `Email delivery failed (${smtpHost}:${smtpPort}${errCode ? ` [${errCode}]` : ''}${errResponseCode ? ` SMTP ${errResponseCode}` : ''}): ${rawMsg}.${hint}`,
    });
  }
});

// 14. OWNER-ONLY: Safe Duplicate Project Number Repair (Rule 238 — Dry-Run & Apply + Linked Invoice/Purchase Diagnostics)
router.post('/maintenance/fix-duplicate-project-numbers', requireSuperAdminOwner, async (req, res) => {
  try {
    const dryRun = req.body?.dryRun !== false;
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database not connected.' });
    }
    const projectsColl = db.collection('projects');
    const countersColl = db.collection('counters');
    const invoicesColl = db.collection('invoice');
    const purchasesColl = db.collection('purchase');

    const statusPriority = (status) => {
      const s = String(status || '').trim().toLowerCase();
      if (s === 'completed') return 1;
      if (s === 'on-going' || s === 'ongoing') return 2;
      if (s === 'stopped') return 3;
      if (s === 'pending') return 4;
      return 5;
    };
    const getCust = (c) => {
      if (!c) return 'Unknown';
      if (typeof c === 'string') return c;
      return c.Customer || c.customerName || c.name || c.companyName || 'Unknown';
    };

    const allProjects = await projectsColl.find({}).toArray();
    const byScope = new Map();
    for (const doc of allProjects) {
      const tid = String(doc.tenantId || 'global-gate-sarl').trim().toLowerCase();
      const bid = String(doc.branchId || 'HQ').trim() || 'HQ';
      const key = `${tid}::${bid}`;
      if (!byScope.has(key)) byScope.set(key, []);
      byScope.get(key).push(doc);
    }

    const actions = [];
    const countersSynced = [];

    for (const [scopeKey, docs] of byScope.entries()) {
      const [tid, bid] = scopeKey.split('::');
      let maxNum = docs.reduce((acc, d) => {
        const n = Number(d.projectNumber);
        return Number.isFinite(n) && n > acc ? n : acc;
      }, 0);

      const byNum = new Map();
      for (const d of docs) {
        const num = Number(d.projectNumber);
        if (!Number.isFinite(num)) continue;
        if (!byNum.has(num)) byNum.set(num, []);
        byNum.get(num).push(d);
      }

      const dupEntries = [...byNum.entries()]
        .filter(([, list]) => list.length > 1)
        .sort((a, b) => a[0] - b[0]);

      if (dupEntries.length === 0) continue;

      for (const [dupNum, list] of dupEntries) {
        const sorted = list.slice().sort((a, b) => {
          const sp = statusPriority(a.status) - statusPriority(b.status);
          if (sp !== 0) return sp;
          return String(a._id).localeCompare(String(b._id));
        });
        const keeper = sorted[0];
        const toRenumber = sorted.slice(1);

        for (const dupDoc of toRenumber) {
          maxNum += 1;
          const newNum = maxNum;
          const idStr = String(dupDoc._id);
          const pNameEsc = String(dupDoc.projectName || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const linkedPurchasesCount = await purchasesColl.countDocuments({
            $or: [
              { 'projectName._id': dupDoc._id },
              { 'projectName._id': idStr },
              ...(pNameEsc ? [{ 'projectName.projectName': new RegExp('^' + pNameEsc + '$', 'i') }] : []),
            ],
          });
          const linkedInvoicesCount = await invoicesColl.countDocuments({
            $or: [
              { projectId: dupDoc._id },
              { projectId: idStr },
              { 'Ref._id': dupDoc._id },
              { 'Ref._id': idStr },
              ...(pNameEsc ? [{ invoiceSubject: new RegExp(pNameEsc, 'i') }, { ReferenceName: new RegExp(pNameEsc, 'i') }] : []),
            ],
          });

          if (!dryRun) {
            await projectsColl.updateOne(
              { _id: dupDoc._id },
              { $set: { projectNumber: newNum, previousDuplicateProjectNumber: dupNum } }
            );
          }

          actions.push({
            tenantId: tid,
            branchId: bid,
            duplicateNumber: `P-${String(dupNum).padStart(6, '0')}`,
            keptProject: {
              _id: String(keeper._id),
              customer: getCust(keeper.customerName),
              projectName: keeper.projectName,
              status: keeper.status,
            },
            renumberedProject: {
              _id: idStr,
              customer: getCust(dupDoc.customerName),
              projectName: dupDoc.projectName,
              status: dupDoc.status,
              newNumber: `P-${String(newNum).padStart(6, '0')}`,
              linkedPurchasesCount,
              linkedInvoicesCount,
            },
          });
        }
      }

      if (!dryRun) {
        const counterId = `projectNumber:${tid}:${bid}`;
        await countersColl.updateOne({ _id: counterId }, { $max: { seq: maxNum } }, { upsert: true });
        countersSynced.push({ counterId, seq: maxNum });
      }
    }

    return res.json({
      success: true,
      dryRun,
      scannedProjects: allProjects.length,
      duplicatesFound: actions.length,
      actions,
      countersSynced,
      message: actions.length === 0
        ? 'No duplicate project numbers found.'
        : dryRun
          ? `Dry-run found ${actions.length} duplicate project(s) ready for safe re-numbering.`
          : `Safely re-numbered ${actions.length} duplicate project(s) and synced atomic counter(s).`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 14b. OWNER-ONLY: Safe Duplicate Purchase Request Number Repair (Rule 245 — Dry-Run & Apply)
router.post('/maintenance/fix-duplicate-purchase-numbers', requireSuperAdminOwner, async (req, res) => {
  try {
    const dryRun = req.body?.dryRun !== false;
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database not connected.' });
    }
    const purchasesColl = db.collection('purchase');
    const countersColl = db.collection('counters');

    const statusPriority = (status) => {
      const s = String(status || '').trim().toLowerCase();
      if (s === 'completed' || s === 'invoiced') return 1;
      if (s === 'approved' || s === 'on-going' || s === 'ongoing') return 2;
      if (s === 'estimated') return 3;
      if (s === 'pending') return 4;
      if (s === 'draft') return 5;
      return 6;
    };
    const getCust = (c) => {
      if (!c) return 'Unknown';
      if (typeof c === 'string') return c;
      return c.Customer || c.customerName || c.name || c.companyName || 'Unknown';
    };
    const getProjLabel = (p) => {
      if (!p) return '';
      if (typeof p === 'string') return p;
      return p.projectName || p.name || '';
    };
    const getPurAmount = (doc) => {
      const a = Number(doc?.purchaseAmount2 ?? doc?.purchaseAmount1 ?? doc?.totalUSD ?? 0);
      return Number.isFinite(a) ? a : 0;
    };

    const allPurchases = await purchasesColl.find({}).toArray();
    const byScope = new Map();
    for (const doc of allPurchases) {
      const tid = String(doc.tenantId || 'global-gate-sarl').trim().toLowerCase();
      const bid = String(doc.branchId || 'HQ').trim() || 'HQ';
      const key = `${tid}::${bid}`;
      if (!byScope.has(key)) byScope.set(key, []);
      byScope.get(key).push(doc);
    }

    const actions = [];
    const countersSynced = [];

    for (const [scopeKey, docs] of byScope.entries()) {
      const [tid, bid] = scopeKey.split('::');
      let maxNum = docs.reduce((acc, d) => {
        const n = Number(d.purchaseNumber);
        return Number.isFinite(n) && n > acc ? n : acc;
      }, 0);

      const byNum = new Map();
      for (const d of docs) {
        const num = Number(d.purchaseNumber);
        if (!Number.isFinite(num)) continue;
        if (!byNum.has(num)) byNum.set(num, []);
        byNum.get(num).push(d);
      }

      const dupEntries = [...byNum.entries()]
        .filter(([, list]) => list.length > 1)
        .sort((a, b) => a[0] - b[0]);

      if (dupEntries.length === 0) continue;

      for (const [dupNum, list] of dupEntries) {
        const sorted = list.slice().sort((a, b) => {
          const sp = statusPriority(a.status) - statusPriority(b.status);
          if (sp !== 0) return sp;
          const amtDiff = getPurAmount(b) - getPurAmount(a);
          if (amtDiff !== 0) return amtDiff;
          return String(a._id).localeCompare(String(b._id));
        });
        const keeper = sorted[0];
        const toRenumber = sorted.slice(1);

        for (const dupDoc of toRenumber) {
          maxNum += 1;
          const newNum = maxNum;
          const newPurName = `PUR-${String(newNum).padStart(6, '0')}`;

          if (!dryRun) {
            await purchasesColl.updateOne(
              { _id: dupDoc._id },
              {
                $set: {
                  purchaseNumber: newNum,
                  purchaseName: newPurName,
                  previousDuplicatePurchaseNumber: dupNum,
                },
              }
            );
          }

          actions.push({
            tenantId: tid,
            branchId: bid,
            duplicateNumber: `PUR-${String(dupNum).padStart(6, '0')}`,
            keptPurchase: {
              _id: String(keeper._id),
              customer: getCust(keeper.customerName),
              projectName: getProjLabel(keeper.projectName),
              status: keeper.status || 'Unknown',
              amount: Number(getPurAmount(keeper).toFixed(2)),
            },
            renumberedPurchase: {
              _id: String(dupDoc._id),
              customer: getCust(dupDoc.customerName),
              projectName: getProjLabel(dupDoc.projectName),
              status: dupDoc.status || 'Unknown',
              amount: Number(getPurAmount(dupDoc).toFixed(2)),
              newNumber: newPurName,
            },
          });
        }
      }

      if (!dryRun) {
        const counterId = `purchaseNumber:${tid}:${bid}`;
        await countersColl.updateOne({ _id: counterId }, { $max: { seq: maxNum } }, { upsert: true });
        countersSynced.push({ counterId, seq: maxNum });
      }
    }

    return res.json({
      success: true,
      dryRun,
      scannedPurchases: allPurchases.length,
      duplicatesFound: actions.length,
      actions,
      countersSynced,
      message: actions.length === 0
        ? 'No duplicate purchase numbers found.'
        : dryRun
          ? `Dry-run found ${actions.length} duplicate purchase request(s) ready for safe re-numbering.`
          : `Safely re-numbered ${actions.length} duplicate purchase request(s) and synced atomic counter(s).`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 14c. OWNER-ONLY: Safe Cleanup of Approved Empty $0.00 Draft Duplicates (Rule 246 — Dry-Run & Apply)
router.post('/maintenance/cleanup-empty-drafts', requireSuperAdminOwner, async (req, res) => {
  try {
    const dryRun = req.body?.dryRun !== false;
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database not connected.' });
    }
    const { toSafeObjectId } = require('../utils/objectIdUtils');
    const { unlockQuotationIfOrphaned } = require('../utils/conversionUnlockUtils');
    const purchasesColl = db.collection('purchase');
    const projectsColl = db.collection('projects');
    const invoicesColl = db.collection('invoice');
    const itemPurchasesColl = db.collection('itemPurchase');
    const poColl = db.collection('PurchaseOrder');

    // Strictly whitelisted IDs approved after backup & cascade audit (NEVER touches Kream $7,622.54 PUR-00157 `6a4fcce5adf4aa8c0bd0c4f9` or CFAO PUR-00159)
    const APPROVED_EMPTY_PURCHASE_IDS = [
      '6a4def261049e044778abe3f', // CFAO ELETRICAL AREA RENOVATION ($0.00 Estimated)
      '6a4df1f41049e044778abffa', // CFAO TOILET RENOVATION ($0.00 Estimated)
      '6a4e6c666bea2fde3214c83c', // Kream $0.00 Draft duplicate
    ];
    const APPROVED_EMPTY_PROJECT_IDS = [
      '6a4def191049e044778abe3c', // CFAO ELETRICAL AREA RENOVATION (Pending)
      '6a4df1e81049e044778abff7', // CFAO TOILET RENOVATION (Pending)
    ];

    const purchaseResults = [];
    for (const pid of APPROVED_EMPTY_PURCHASE_IDS) {
      const objId = toSafeObjectId(pid);
      const doc = await purchasesColl.findOne({ _id: objId });
      if (!doc) {
        purchaseResults.push({ _id: pid, action: 'already_deleted' });
        continue;
      }
      const amt = Number(doc.purchaseAmount2 ?? doc.purchaseAmount1 ?? 0) || 0;
      const st = String(doc.status || '').trim();
      const idVariants = [pid, objId];
      const [invLink, ipLink, poLink] = await Promise.all([
        invoicesColl.findOne({ ReferenceName2: { $in: idVariants }, status: { $nin: ['Void', 'Voided'] } }),
        itemPurchasesColl.findOne({ ReferenceName: { $in: idVariants } }),
        poColl.findOne({ 'reference._id': { $in: idVariants } }),
      ]);
      if (amt !== 0 || !/^(draft|pending|estimated)$/i.test(st) || invLink || ipLink || poLink) {
        purchaseResults.push({
          _id: pid,
          purchaseNumber: doc.purchaseNumber,
          status: st,
          amount: amt,
          action: 'skipped_safety_guard',
          reason: amt !== 0 ? 'non-zero amount' : (invLink || ipLink || poLink ? 'has linked child doc' : `status=${st}`),
        });
        continue;
      }
      if (!dryRun) {
        await purchasesColl.deleteOne({ _id: objId });
        await unlockQuotationIfOrphaned([doc.ReferenceName], pid);
      }
      purchaseResults.push({
        _id: pid,
        purchaseNumber: doc.purchaseNumber,
        projectName: doc.projectName?.projectName || '',
        status: st,
        amount: amt,
        action: dryRun ? 'would_delete' : 'deleted',
      });
    }

    const projectResults = [];
    for (const projId of APPROVED_EMPTY_PROJECT_IDS) {
      const objId = toSafeObjectId(projId);
      const doc = await projectsColl.findOne({ _id: objId });
      if (!doc) {
        projectResults.push({ _id: projId, action: 'already_deleted' });
        continue;
      }
      const st = String(doc.status || '').trim();
      const idVariants = [projId, objId];
      const remainingPurchases = await purchasesColl.countDocuments({
        $or: [{ projectId: objId }, { 'projectName._id': { $in: idVariants } }],
        ...(dryRun ? { _id: { $nin: APPROVED_EMPTY_PURCHASE_IDS.map((x) => toSafeObjectId(x)).filter(Boolean) } } : {}),
      });
      const remainingInvoices = await invoicesColl.countDocuments({
        $or: [{ projectId: objId }, { 'Ref._id': { $in: idVariants } }],
        status: { $nin: ['Void', 'Voided'] },
      });
      if (!/^pending$/i.test(st) || remainingPurchases > 0 || remainingInvoices > 0) {
        projectResults.push({
          _id: projId,
          projectNumber: doc.projectNumber,
          projectName: doc.projectName,
          status: st,
          action: 'skipped_safety_guard',
          reason: remainingPurchases > 0 ? 'has remaining purchases' : (remainingInvoices > 0 ? 'has linked invoices' : `status=${st}`),
        });
        continue;
      }
      if (!dryRun) {
        await projectsColl.deleteOne({ _id: objId });
        await unlockQuotationIfOrphaned([doc.ReferenceName, doc.ReferenceName2], projId);
      }
      projectResults.push({
        _id: projId,
        projectNumber: doc.projectNumber,
        projectName: doc.projectName,
        status: st,
        action: dryRun ? 'would_delete' : 'deleted',
      });
    }

    const deletedPurCount = purchaseResults.filter((r) => r.action === 'deleted' || r.action === 'would_delete').length;
    const deletedProjCount = projectResults.filter((r) => r.action === 'deleted' || r.action === 'would_delete').length;
    return res.json({
      success: true,
      dryRun,
      purchaseResults,
      projectResults,
      message: dryRun
        ? `Dry-run verified ${deletedPurCount} empty $0.00 Purchase Request(s) and ${deletedProjCount} empty Pending Project(s) safe to delete.`
        : `Safely deleted ${deletedPurCount} empty $0.00 Purchase Request(s) and ${deletedProjCount} empty Pending Project(s) (Q-001676, Q-001686, Kream & PUR-00159 untouched).`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 15. OWNER-ONLY: Safe Legacy Project <-> Purchase Request / Invoice Link Backfill (Rule 240)
router.post('/maintenance/backfill-project-links', requireSuperAdminOwner, async (req, res) => {
  try {
    const dryRun = req.body?.dryRun !== false;
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({ success: false, message: 'Database not connected.' });
    }
    const { extractNormalizedPurNumbers } = require('../utils/projectIsolationUtils');
    const projectsColl = db.collection('projects');
    const purchasesColl = db.collection('purchase');
    const invoicesColl = db.collection('invoice');

    const normTenant = (d) => String(d?.tenantId || 'global-gate-sarl').trim().toLowerCase();
    const normBranch = (d) => String(d?.branchId || 'HQ').trim() || 'HQ';
    const normCust = (c) => {
      if (!c) return '';
      if (typeof c === 'string') return c.trim().toLowerCase();
      return String(c.Customer || c.customerName || c.companyName || c.name || '').trim().toLowerCase();
    };
    const isHexId = (v) => /^[a-f0-9]{24}$/i.test(String(v || '').trim());

    const [allProjects, allPurchases, allInvoices] = await Promise.all([
      projectsColl.find({}).toArray(),
      purchasesColl.find({}).toArray(),
      invoicesColl.find({}).toArray(),
    ]);

    const projectsById = new Map();
    const projectsByScopeAndName = new Map(); // `${tid}::${bid}::${pNameLower}` -> [proj, ...]
    for (const p of allProjects) {
      projectsById.set(String(p._id), p);
      const pName = String(p.projectName || '').trim().toLowerCase();
      if (pName) {
        const key = `${normTenant(p)}::${normBranch(p)}::${pName}`;
        if (!projectsByScopeAndName.has(key)) projectsByScopeAndName.set(key, []);
        projectsByScopeAndName.get(key).push(p);
      }
    }

    // Build reverse map from invoices referencing PUR-XXXXX + projectName (same tenant + branch + customer)
    const purNumToProjectFromInvoices = new Map(); // `${tid}::${bid}::${purNum}` -> proj
    for (const inv of allInvoices) {
      const tid = normTenant(inv);
      const bid = normBranch(inv);
      const invCust = normCust(inv.customerName);
      const purNums = extractNormalizedPurNumbers(
        [inv.ReferenceName, inv.ReferenceName2, inv.invoicePurchase, inv.invoiceSubject].filter(Boolean).join(' ')
      );
      if (purNums.length === 0) continue;

      let invProj = null;
      if (inv.projectId && projectsById.has(String(inv.projectId))) {
        invProj = projectsById.get(String(inv.projectId));
      } else {
        const hay = [inv.ReferenceName, inv.invoiceSubject, inv.Ref?.projectName].filter(Boolean).join(' ').toLowerCase();
        for (const p of allProjects) {
          if (normTenant(p) !== tid || normBranch(p) !== bid) continue;
          const pName = String(p.projectName || '').trim().toLowerCase();
          if (!pName || pName.length < 4) continue;
          if (invCust && normCust(p.customerName) && normCust(p.customerName) !== invCust) continue;
          if (hay.includes(pName)) {
            invProj = p;
            break;
          }
        }
      }
      if (invProj) {
        for (const pn of purNums) {
          const mapKey = `${tid}::${bid}::${pn}`;
          if (!purNumToProjectFromInvoices.has(mapKey)) {
            purNumToProjectFromInvoices.set(mapKey, invProj);
          }
        }
      }
    }

    // Step 1: Backfill Purchase Requests missing canonical `projectId`
    const matchedPurchases = [];
    const purchaseIdToProjectId = new Map();
    const purchaseNumToProjectId = new Map(); // `${tid}::${bid}::${purNum}` -> proj._id

    for (const po of allPurchases) {
      const tid = normTenant(po);
      const bid = normBranch(po);
      const poCust = normCust(po.customerName);
      const existingProjId = isHexId(po.projectId) ? String(po.projectId) : null;
      const existingNestedId = isHexId(po.projectName?._id) ? String(po.projectName._id) : null;

      let targetProj = null;
      let matchReason = '';

      if (existingProjId && projectsById.has(existingProjId)) {
        targetProj = projectsById.get(existingProjId);
      } else if (existingNestedId && projectsById.has(existingNestedId)) {
        targetProj = projectsById.get(existingNestedId);
        matchReason = 'projectName._id';
      } else {
        // Safe fallback: exact projectName within same tenant + branch + customer
        const candidates = [
          po.projectName?.projectName,
          po.projectName?.name,
          typeof po.projectName === 'string' ? po.projectName : '',
          po.estimateSubject,
          po.description,
          po.ReferenceName,
        ]
          .map((s) => String(s || '').trim().toLowerCase())
          .filter(Boolean);

        for (const cand of candidates) {
          const list = projectsByScopeAndName.get(`${tid}::${bid}::${cand}`) || [];
          const custFiltered = poCust ? list.filter((p) => !normCust(p.customerName) || normCust(p.customerName) === poCust) : list;
          if (custFiltered.length === 1) {
            targetProj = custFiltered[0];
            matchReason = 'projectName+customer';
            break;
          }
        }

        // Fallback via linked invoice PUR-XXXXX token
        if (!targetProj && Number.isFinite(Number(po.purchaseNumber))) {
          const invMatchedProj = purNumToProjectFromInvoices.get(`${tid}::${bid}::${Number(po.purchaseNumber)}`);
          if (invMatchedProj && (!poCust || !normCust(invMatchedProj.customerName) || normCust(invMatchedProj.customerName) === poCust)) {
            targetProj = invMatchedProj;
            matchReason = 'invoice-PUR-token+customer';
          }
        }
      }

      if (targetProj) {
        purchaseIdToProjectId.set(String(po._id), targetProj._id);
        if (Number.isFinite(Number(po.purchaseNumber))) {
          purchaseNumToProjectId.set(`${tid}::${bid}::${Number(po.purchaseNumber)}`, targetProj._id);
        }

        const needsUpdate = !existingProjId || !existingNestedId;
        if (needsUpdate && matchReason) {
          if (!dryRun) {
            const setFields = { projectId: targetProj._id };
            if (!existingNestedId) {
              setFields['projectName._id'] = String(targetProj._id);
              if (!po.projectName?.projectName) {
                setFields['projectName.projectName'] = targetProj.projectName;
              }
            }
            await purchasesColl.updateOne({ _id: po._id }, { $set: setFields });
          }
          matchedPurchases.push({
            purchaseId: String(po._id),
            purchaseName: po.purchaseName || `PUR-${String(po.purchaseNumber || '').padStart(6, '0')}`,
            projectId: String(targetProj._id),
            projectNumber: `P-${String(targetProj.projectNumber || '').padStart(6, '0')}`,
            projectName: targetProj.projectName,
            reason: matchReason,
          });
        }
      }
    }

    // Step 2: Backfill Invoices missing canonical `projectId`
    const matchedInvoices = [];
    for (const inv of allInvoices) {
      if (isHexId(inv.projectId) && projectsById.has(String(inv.projectId))) continue;
      const tid = normTenant(inv);
      const bid = normBranch(inv);
      const invCust = normCust(inv.customerName);

      let targetProj = null;
      let matchReason = '';

      // 1. Direct linked Purchase Request _id
      const ref2Id = String(inv.ReferenceName2 || '').trim();
      const ref1Id = String(inv.ReferenceName || '').trim();
      if (purchaseIdToProjectId.has(ref2Id)) {
        targetProj = projectsById.get(String(purchaseIdToProjectId.get(ref2Id)));
        matchReason = 'purchaseId(ReferenceName2)';
      } else if (purchaseIdToProjectId.has(ref1Id)) {
        targetProj = projectsById.get(String(purchaseIdToProjectId.get(ref1Id)));
        matchReason = 'purchaseId(ReferenceName)';
      } else if (isHexId(inv.Ref?._id) && projectsById.has(String(inv.Ref._id))) {
        targetProj = projectsById.get(String(inv.Ref._id));
        matchReason = 'Ref._id';
      }

      // 2. Normalized PUR-XXXXX token in ReferenceName / invoicePurchase
      if (!targetProj) {
        const purNums = extractNormalizedPurNumbers(
          [inv.ReferenceName, inv.ReferenceName2, inv.invoicePurchase].filter(Boolean).join(' ')
        );
        for (const pn of purNums) {
          const pId = purchaseNumToProjectId.get(`${tid}::${bid}::${pn}`);
          if (pId && projectsById.has(String(pId))) {
            const candProj = projectsById.get(String(pId));
            if (!invCust || !normCust(candProj.customerName) || normCust(candProj.customerName) === invCust) {
              targetProj = candProj;
              matchReason = `PUR-${pn}+customer`;
              break;
            }
          }
        }
      }

      // 3. Exact projectName match within same tenant + branch + customer
      if (!targetProj) {
        const nameCandidates = [inv.Ref?.projectName, inv.invoiceSubject]
          .map((s) => String(s || '').trim().toLowerCase())
          .filter(Boolean);
        for (const cand of nameCandidates) {
          const list = projectsByScopeAndName.get(`${tid}::${bid}::${cand}`) || [];
          const custFiltered = invCust ? list.filter((p) => !normCust(p.customerName) || normCust(p.customerName) === invCust) : list;
          if (custFiltered.length === 1) {
            targetProj = custFiltered[0];
            matchReason = 'projectName+customer';
            break;
          }
        }
      }

      if (targetProj) {
        if (!dryRun) {
          await invoicesColl.updateOne({ _id: inv._id }, { $set: { projectId: String(targetProj._id) } });
        }
        matchedInvoices.push({
          invoiceId: String(inv._id),
          invoiceName: inv.invoiceName || `INV-${String(inv.invoiceNumber || '').padStart(6, '0')}`,
          projectId: String(targetProj._id),
          projectNumber: `P-${String(targetProj.projectNumber || '').padStart(6, '0')}`,
          projectName: targetProj.projectName,
          reason: matchReason,
        });
      }
    }

    return res.json({
      success: true,
      dryRun,
      scannedPurchases: allPurchases.length,
      scannedInvoices: allInvoices.length,
      matchedPurchasesCount: matchedPurchases.length,
      matchedInvoicesCount: matchedInvoices.length,
      samplePurchases: matchedPurchases.slice(0, 25),
      sampleInvoices: matchedInvoices.slice(0, 25),
      message: dryRun
        ? `Dry-run matched ${matchedPurchases.length} Purchase Request(s) and ${matchedInvoices.length} Invoice(s) to their Projects.`
        : `Backfilled projectId on ${matchedPurchases.length} Purchase Request(s) and ${matchedInvoices.length} Invoice(s).`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
