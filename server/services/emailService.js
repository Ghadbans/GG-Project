const nodemailer = require('nodemailer');
const { resolveTenantIntegrations } = require('../model/socialIntegrationSchema');
const Tenant = require('../model/tenantSchema');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('../utils/tenantContext');

/**
 * Builds the platform-level SMTP transporter strictly for SaaS system emails
 * (OTP verification, trial expiry notices, billing receipts) and fallback Relay.
 */
function createPlatformTransporter() {
  const host = process.env.SMTP_HOST || '';
  const user = process.env.SMTP_USER || process.env.EMAIL_USER || '';
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || '';
  if (!user || !pass) return null;

  if (host) {
    return nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
      auth: { user, pass },
    });
  }
  return nodemailer.createTransport({
    service: process.env.SMTP_SERVICE || 'gmail',
    auth: { user, pass },
  });
}

/**
 * Resolves the effective mailer configuration for a tenant's outbound business emails
 * (invoices, quotations, customer notifications) — pure helper for testing & dispatch.
 */
function buildTenantMailOptions({ resolvedIntegration, tenantDoc, to, subject, text, html, attachments = [] }) {
  const smtp = resolvedIntegration?.smtpConfig || {};
  const platformFrom = process.env.SMTP_FROM || process.env.EMAIL_USER || 'no-reply@globalgate.sarl';
  const companyLabel = smtp.fromName || tenantDoc?.companyName || 'ERP Workspace';
  const replyTo = smtp.replyToEmail || tenantDoc?.contactEmail || '';

  if (smtp.enabled && smtp.host && smtp.user && smtp.pass) {
    return {
      mode: 'tenant_smtp',
      transportConfig: {
        host: smtp.host,
        port: Number(smtp.port || 587),
        secure: Boolean(smtp.secure),
        auth: { user: smtp.user, pass: smtp.pass },
      },
      mailOptions: {
        from: smtp.fromEmail ? `"${companyLabel}" <${smtp.fromEmail}>` : `"${companyLabel}" <${smtp.user}>`,
        to,
        ...(replyTo ? { replyTo } : {}),
        subject,
        text,
        html,
        attachments,
      },
    };
  }

  return {
    mode: 'platform_reply_to',
    transportConfig: null,
    mailOptions: {
      from: `"${companyLabel}" <${platformFrom}>`,
      to,
      ...(replyTo ? { replyTo } : {}),
      subject,
      text,
      html,
      attachments,
    },
  };
}

/**
 * Platform-level SaaS system email sender (OTP, trial warnings, billing receipts).
 */
async function sendPlatformSystemEmail({ to, subject, text, html, attachments = [] }) {
  const transporter = createPlatformTransporter();
  if (!transporter) {
    return { sent: false, skipped: true, reason: 'Platform SMTP not configured' };
  }
  const from = process.env.SMTP_FROM || process.env.EMAIL_USER || 'no-reply@globalgate.sarl';
  const info = await transporter.sendMail({ from, to, subject, text, html, attachments });
  return { sent: true, mode: 'platform_system', messageId: info.messageId };
}

/**
 * Tenant-scoped business email sender (invoices/quotations):
 * Uses tenant's own `smtpConfig` when enabled, otherwise falls back to platform SMTP
 * with `Reply-To: tenant.contactEmail`.
 */
async function sendTenantDocumentEmail({ tenantId, to, subject, text, html, attachments = [] }) {
  const tid = normalizeTenantId(tenantId || DEFAULT_TENANT_ID);
  const resolvedIntegration = await resolveTenantIntegrations(tid);
  const tenantDoc = await Tenant.findOne({ tenantId: tid }).lean().catch(() => null);

  const built = buildTenantMailOptions({
    resolvedIntegration,
    tenantDoc,
    to,
    subject,
    text,
    html,
    attachments,
  });

  const transporter =
    built.mode === 'tenant_smtp'
      ? nodemailer.createTransport(built.transportConfig)
      : createPlatformTransporter();

  if (!transporter) {
    return { sent: false, skipped: true, mode: built.mode, reason: 'SMTP not configured' };
  }

  const info = await transporter.sendMail(built.mailOptions);
  return { sent: true, mode: built.mode, messageId: info.messageId };
}

module.exports = {
  createPlatformTransporter,
  buildTenantMailOptions,
  sendPlatformSystemEmail,
  sendTenantDocumentEmail,
};
