const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const router = express.Router();

const Tenant = require('../model/tenantSchema');
const { ALL_CANONICAL_MODULES } = require('../model/tenantSchema');
const User = require('../model/employeeUserSchema');
const CompanyProfile = require('../model/companyProfileSchema');
const GrantAccess = require('../model/grantAccessSchema');
const Rate = require('../model/rateSchema');
const PaymentRate = require('../model/paymentRateSchema');
const RateReturn = require('../model/rateReturnSchema');
const { invalidateTenantCache } = require('../Middleware/tenantGuard');
const { DEFAULT_TENANT_ID } = require('../utils/tenantContext');
const {
  checkLoginUsernameAvailability,
  generateUniqueLoginUsername,
  generateTempPassword,
} = require('../utils/usernameUtils');
const { sendPlatformSystemEmail } = require('../services/emailService');
const { computeScheduledDeleteAt } = require('../services/trialCleanupService');

const OTP_RESEND_COOLDOWN_SECONDS = 60;
const otpResendCooldownMap = new Map(); // tenantId -> lastSentMs

function getRemainingCooldownSeconds(tenantId, lastSentAtFromDb) {
  const nowMs = Date.now();
  const memMs = otpResendCooldownMap.get(tenantId) || 0;
  const dbMs = lastSentAtFromDb ? new Date(lastSentAtFromDb).getTime() : 0;
  const lastMs = Math.max(memMs, Number.isFinite(dbMs) ? dbMs : 0);
  if (!lastMs) return 0;
  const elapsedSec = Math.floor((nowMs - lastMs) / 1000);
  return Math.max(0, OTP_RESEND_COOLDOWN_SECONDS - elapsedSec);
}

const TRIAL_BUNDLES = [
  {
    id: 'sales_billing',
    name: 'Sales & Billing',
    tagline: 'CRM, Quotations, Invoices, Payments, POS & Delivery Notes',
    baseMonthlyPrice: 29,
    perUserMonthlyPrice: 8,
    modules: ['Dashboard', 'Customer', 'Estimate', 'Invoice', 'Payment', 'Delivery-Note', 'Point-Of-Sell', 'Marketing', 'Reports', 'Rate', 'Grant-Access', 'Layout-Print', 'User-Account', 'Company-Profile', 'Branch-Management'],
  },
  {
    id: 'operations_field',
    name: 'Operations & Field',
    tagline: 'Projects, Maintenance, Inspection Reports, Daily Tech Reports & Fleet',
    baseMonthlyPrice: 39,
    perUserMonthlyPrice: 10,
    modules: ['Dashboard', 'Customer', 'Project', 'Purchase-Order', 'Purchase', 'Maintenance', 'Maintenance-Order', 'Inspection-Report', 'Technician-Daily-Report', 'Fleet Management', 'Employee', 'Reports', 'Grant-Access', 'Layout-Print', 'User-Account', 'Company-Profile', 'Branch-Management'],
  },
  {
    id: 'inventory_production',
    name: 'Inventory & Production',
    tagline: 'Warehouse Items, Item Out/Return/Purchase, Suppliers & Factory Production',
    baseMonthlyPrice: 35,
    perUserMonthlyPrice: 9,
    modules: ['Dashboard', 'Item', 'Item-Out', 'Item-Return', 'Item-Purchase', 'Supplier', 'Block-Factory', 'Block-Mixer', 'Purchase-Order', 'Purchase', 'Reports', 'Grant-Access', 'Layout-Print', 'User-Account', 'Company-Profile', 'Branch-Management'],
  },
  {
    id: 'full_erp',
    name: 'Full ERP Suite',
    tagline: 'All 33 modules — Sales, Inventory, Field Ops, Finance, HR & Payroll',
    baseMonthlyPrice: 69,
    perUserMonthlyPrice: 12,
    modules: [...ALL_CANONICAL_MODULES],
  },
];

function slugifyTenantId(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

// 1. Public Pricing & Trial Bundles Config
router.get('/saas/pricing-config', (req, res) => {
  return res.json({
    success: true,
    currency: 'USD',
    trialDays: 7,
    trialMaxUsers: 3,
    annualDiscountPercent: 15,
    bundles: TRIAL_BUNDLES,
  });
});

// 2. Public Global Login Username Availability Check
router.get('/saas/check-username', async (req, res, next) => {
  try {
    const raw = String(req.query?.username || '').trim();
    const result = await checkLoginUsernameAvailability(User, raw);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

// 3. Public Auto-Generate Unique Login Username
router.get('/saas/suggest-username', async (req, res, next) => {
  try {
    const name = String(req.query?.name || '').trim();
    const company = String(req.query?.company || '').trim();
    const suggested = await generateUniqueLoginUsername({
      UserModel: User,
      employeeName: name || company || 'admin',
      tenantId: slugifyTenantId(company),
    });
    return res.json({ suggested, available: true });
  } catch (err) {
    return next(err);
  }
});

// 4. Public 7-Day Trial Signup (Triggers Email OTP Verification)
router.post('/saas/trial-signup', async (req, res, next) => {
  try {
    const {
      companyName,
      contactName,
      email,
      phone = '',
      country = '',
      loginUsername,
      password = '',
      bundleId = 'full_erp',
      plannedUsers = 3,
    } = req.body || {};

    if (!companyName || !String(companyName).trim()) {
      return res.status(400).json({ message: 'Company Name is required.' });
    }
    if (!contactName || !String(contactName).trim()) {
      return res.status(400).json({ message: 'Contact Name is required.' });
    }
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ message: 'A valid Email address is required.' });
    }
    const suppliedPassword = typeof password === 'string' ? password : '';
    if (suppliedPassword && suppliedPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    // Validate or auto-generate globally unique loginUsername
    let finalLoginUsername = '';
    if (loginUsername && String(loginUsername).trim()) {
      const avail = await checkLoginUsernameAvailability(User, loginUsername);
      if (!avail.available) {
        return res.status(409).json({
          code: 'LOGIN_USERNAME_TAKEN',
          message: avail.message || 'Login username is already taken — choose another.',
        });
      }
      finalLoginUsername = avail.normalized;
    } else {
      finalLoginUsername = await generateUniqueLoginUsername({
        UserModel: User,
        employeeName: contactName,
        tenantId: slugifyTenantId(companyName),
      });
    }

    // Build unique tenantId slug
    let baseSlug = slugifyTenantId(companyName) || `workspace-${crypto.randomBytes(2).toString('hex')}`;
    if (baseSlug === DEFAULT_TENANT_ID) baseSlug = `${baseSlug}-client`;
    let cleanSlug = baseSlug;
    let suffix = 2;
    while (await Tenant.findOne({ $or: [{ tenantId: cleanSlug }, { slug: cleanSlug }] }).lean()) {
      cleanSlug = `${baseSlug}-${suffix++}`;
    }

    const bundle = TRIAL_BUNDLES.find((b) => b.id === bundleId) || TRIAL_BUNDLES[TRIAL_BUNDLES.length - 1];
    const now = new Date();
    const resolvedExpiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const scheduledDeleteAt = computeScheduledDeleteAt(resolvedExpiry);
    const otpPlain = String(crypto.randomInt(100000, 999999));
    const emailOtpHash = crypto.createHash('sha256').update(otpPlain).digest('hex');
    const emailOtpExpiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const hasCustomPassword = suppliedPassword.length >= 8;
    const initialPasswordPlain = hasCustomPassword ? suppliedPassword : generateTempPassword(10);

    await Tenant.create({
      tenantId: cleanSlug,
      companyName: String(companyName).trim(),
      slug: cleanSlug,
      country: String(country || '').trim(),
      contactEmail: cleanEmail,
      contactPhone: String(phone || '').trim(),
      status: 'pending_verification',
      planName: `7-Day Trial (${bundle.name})`,
      maxActiveUsers: Math.min(3, Math.max(1, Number(plannedUsers) || 3)),
      enabledModules: bundle.modules,
      enabledSubModules: [],
      subscriptionExpiresAt: resolvedExpiry,
      gracePeriodDays: 3,
      emailVerified: false,
      emailOtpHash,
      emailOtpExpiresAt,
      isTrial: true,
      trialStartedAt: now,
      trialPaymentStatus: 'none',
      scheduledDeleteAt,
      notes: `Self-service trial signup (${bundle.name}, planned seats: ${plannedUsers})`,
    });

    await CompanyProfile.create({
      tenantId: cleanSlug,
      companyName: String(companyName).trim(),
      country: String(country || '').trim(),
      email: cleanEmail,
      phone: String(phone || '').trim(),
      branchId: 'HQ',
      branches: [{ branchId: 'HQ', branchName: 'HeadQuarters', companyName: String(companyName).trim() }],
    });

    await Rate.create({ tenantId: cleanSlug, rate: 1, branchId: 'HQ' }).catch(() => {});
    await PaymentRate.create({ tenantId: cleanSlug, paymentRate: 1, branchId: 'HQ' }).catch(() => {});
    await RateReturn.create({ tenantId: cleanSlug, rateR: 1, branchId: 'HQ' }).catch(() => {});

    const hashedPassword = await bcrypt.hash(initialPasswordPlain, 10);
    const createdUser = await User.create({
      tenantId: cleanSlug,
      employeeName: String(contactName).trim(),
      loginUsername: finalLoginUsername,
      employeeEmail: cleanEmail,
      password: hashedPassword,
      role: 'CEO',
      isSuperAdmin: false,
      superAdminRole: 'none',
      emailVerified: false,
      mustChangePassword: !hasCustomPassword,
      branchId: 'HQ',
      branches: ['HQ'],
    });

    await GrantAccess.create({
      tenantId: cleanSlug,
      employeeName: createdUser.employeeName,
      userID: String(createdUser._id),
      branches: ['HQ'],
      modules: bundle.modules.map((modName, idx) => ({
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

    // Dispatch Welcome + OTP Verification Email immediately
    let emailDispatch = { sent: false, skipped: true };
    const passwordEmailNote = hasCustomPassword
      ? '(The password you set during registration)'
      : initialPasswordPlain;
    try {
      emailDispatch = await sendPlatformSystemEmail({
        to: cleanEmail,
        subject: `Welcome to GG ERP — Verify Your 7-Day Free Trial (${companyName})`,
        text: `Welcome to GG ERP!\nCompany: ${companyName}\nBundle: ${bundle.name}\nLogin Username: ${finalLoginUsername}\nPassword: ${passwordEmailNote}\nVerification OTP Code: ${otpPlain} (valid 24 hours)\nPortal: https://portal.globalgate.sarl`,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;">
          <h2 style="color:#093170;">Welcome to GG ERP — 7-Day Free Trial</h2>
          <p>Hi ${String(contactName).trim()}, your <strong>${bundle.name}</strong> workspace for <strong>${String(companyName).trim()}</strong> is ready to verify!</p>
          <p><strong>Your 6-Digit Email Verification Code:</strong></p>
          <div style="font-size:28px;font-weight:800;letter-spacing:5px;color:#093170;padding:12px 20px;background:#eff6ff;border-radius:8px;display:inline-block;margin:8px 0 16px;">${otpPlain}</div>
          <table style="border-collapse:collapse;width:100%;margin:8px 0;">
            <tr><td style="padding:5px 0;color:#475569;"><strong>Portal:</strong></td><td><a href="https://portal.globalgate.sarl">https://portal.globalgate.sarl</a></td></tr>
            <tr><td style="padding:5px 0;color:#475569;"><strong>Login Username:</strong></td><td><code>${finalLoginUsername}</code></td></tr>
            <tr><td style="padding:5px 0;color:#475569;"><strong>Password:</strong></td><td>${hasCustomPassword ? '<em>Your chosen password</em>' : `<code>${initialPasswordPlain}</code>`}</td></tr>
          </table>
          ${hasCustomPassword ? '' : '<p style="font-size:12px;color:#b45309;">You will be prompted to create your own permanent password upon first login.</p>'}
        </div>`,
      });
    } catch (mailErr) {
      console.warn('[PublicSaaS] Trial signup email dispatch warning:', mailErr.message);
      emailDispatch = { sent: false, error: mailErr.message };
    }

    otpResendCooldownMap.set(cleanSlug, now.getTime());
    invalidateTenantCache(cleanSlug);
    return res.status(201).json({
      success: true,
      companyCode: cleanSlug,
      loginUsername: finalLoginUsername,
      email: cleanEmail,
      bundleName: bundle.name,
      emailSent: Boolean(emailDispatch?.sent),
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      message: emailDispatch?.sent
        ? `Verification code sent to ${cleanEmail}. Enter the 6-digit OTP to activate your 7-day trial.`
        : `Workspace registered! Please check your email or contact support to verify ${cleanEmail}.`,
    });
  } catch (err) {
    return next(err);
  }
});

// 5. Public Resend Email Verification OTP (Rule 239 — 60-second cooldown per tenant)
router.post(['/saas/resend-otp', '/public/resend-otp'], async (req, res, next) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    const cleanUsername = String(req.body?.loginUsername || '').trim().toLowerCase();
    const cleanCompanyCode = slugifyTenantId(req.body?.companyCode || '');

    if (!cleanEmail && !cleanUsername && !cleanCompanyCode) {
      return res.status(400).json({
        success: false,
        message: 'Email address or loginUsername is required to resend verification code.',
      });
    }

    let tenant = null;
    if (cleanCompanyCode) {
      tenant = await Tenant.findOne({ $or: [{ tenantId: cleanCompanyCode }, { slug: cleanCompanyCode }] });
    }
    if (!tenant && cleanUsername) {
      const userDoc = await User.findOne({ loginUsername: cleanUsername })
        .setOptions({ bypassTenant: true })
        .lean();
      if (userDoc?.tenantId) {
        tenant = await Tenant.findOne({ tenantId: userDoc.tenantId });
      }
    }
    if (!tenant && cleanEmail) {
      tenant = await Tenant.findOne({
        contactEmail: cleanEmail,
        status: 'pending_verification',
      }).sort({ createdAt: -1 });
      if (!tenant) {
        const userDoc = await User.findOne({ employeeEmail: cleanEmail })
          .setOptions({ bypassTenant: true })
          .sort({ createdAt: -1 })
          .lean();
        if (userDoc?.tenantId) {
          tenant = await Tenant.findOne({ tenantId: userDoc.tenantId });
        }
      }
    }

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'No pending workspace found for this email or username.',
      });
    }

    if (tenant.emailVerified === true && tenant.status !== 'pending_verification') {
      return res.status(409).json({
        success: false,
        code: 'ALREADY_VERIFIED',
        message: 'This workspace is already verified. You can sign in directly.',
      });
    }

    // Enforce 60-second cooldown per tenant
    const retryAfterSeconds = getRemainingCooldownSeconds(tenant.tenantId, tenant.emailOtpLastSentAt);
    if (retryAfterSeconds > 0) {
      return res.status(429).json({
        success: false,
        code: 'OTP_RESEND_COOLDOWN',
        retryAfterSeconds,
        message: `Please wait ${retryAfterSeconds}s before requesting a new verification code.`,
      });
    }

    const targetEmail = String(tenant.contactEmail || cleanEmail || '').trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'No valid email address is registered on this workspace.',
      });
    }

    const now = new Date();
    const otpPlain = String(crypto.randomInt(100000, 999999));
    const emailOtpHash = crypto.createHash('sha256').update(otpPlain).digest('hex');
    const emailOtpExpiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    tenant.emailOtpHash = emailOtpHash;
    tenant.emailOtpExpiresAt = emailOtpExpiresAt;
    tenant.set('emailOtpLastSentAt', now, { strict: false });
    await tenant.save();

    otpResendCooldownMap.set(tenant.tenantId, now.getTime());
    invalidateTenantCache(tenant.tenantId);

    const emailDispatch = await sendPlatformSystemEmail({
      to: targetEmail,
      subject: `GG ERP — New Email Verification Code (${tenant.companyName})`,
      text: `Your new 6-digit GG ERP verification code for ${tenant.companyName} is: ${otpPlain} (valid 24 hours).`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f172a;">
        <h2 style="color:#093170;">GG ERP — New Email Verification Code</h2>
        <p>Here is your fresh 6-digit verification code for <strong>${tenant.companyName}</strong>:</p>
        <div style="font-size:28px;font-weight:800;letter-spacing:5px;color:#093170;padding:12px 20px;background:#eff6ff;border-radius:8px;display:inline-block;margin:8px 0 16px;">${otpPlain}</div>
        <p style="font-size:12px;color:#64748b;">This code replaces any previous verification code and is valid for 24 hours.</p>
      </div>`,
    });

    if (!emailDispatch?.sent) {
      return res.status(500).json({
        success: false,
        message: emailDispatch?.reason || 'Unable to send verification email right now. Please try again shortly.',
      });
    }

    return res.json({
      success: true,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      email: targetEmail,
      message: `A new 6-digit code was sent to ${targetEmail}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || 'Unable to resend verification code right now.',
    });
  }
});

router.TRIAL_BUNDLES = TRIAL_BUNDLES;
router.OTP_RESEND_COOLDOWN_SECONDS = OTP_RESEND_COOLDOWN_SECONDS;
router.getRemainingCooldownSeconds = getRemainingCooldownSeconds;
module.exports = router;
