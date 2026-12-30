const nodemailer = require('nodemailer');
const axios = require('axios');
const { resolveTenantIntegrations } = require('../model/socialIntegrationSchema');
const Tenant = require('../model/tenantSchema');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('../utils/tenantContext');

const SMTP_TIMEOUTS = {
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
};

/**
 * Resolves port & TLS flags cleanly:
 * - Port 465 => secure: true (implicit SSL/TLS)
 * - Port 587 => secure: false, requireTLS: true (STARTTLS)
 */
function resolveSmtpTransportOptions({ host, port, secure, user, pass }) {
  const numPort = Number(port || 587);
  const useSecure = numPort === 465 ? true : (numPort === 587 ? false : Boolean(secure));
  return {
    host,
    port: numPort,
    secure: useSecure,
    ...(numPort === 587 ? { requireTLS: true } : {}),
    ...SMTP_TIMEOUTS,
    auth: { user, pass },
  };
}

/**
 * Builds the platform-level SMTP transporter strictly for SaaS system emails
 * (OTP verification, trial expiry notices, billing receipts) and fallback Relay.
 * Always enforces short timeouts (10s connect / 10s greeting / 15s socket) so
 * blocked outbound SMTP ports fail fast with a clean JSON error instead of Railway 502.
 */
function createPlatformTransporter() {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || '';
  if (!user || !pass) return null;

  if (host) {
    const opts = resolveSmtpTransportOptions({
      host,
      port: process.env.SMTP_PORT || 587,
      secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
      user,
      pass,
    });
    return nodemailer.createTransport(opts);
  }
  return nodemailer.createTransport({
    service: process.env.SMTP_SERVICE || 'gmail',
    ...SMTP_TIMEOUTS,
    auth: { user, pass },
  });
}

/**
 * Optional HTTPS transactional email API sender (Resend or Brevo) — immune to
 * cloud hosting outbound SMTP port (25/465/587) firewall blocks on Railway.
 */
async function sendViaHttpEmailApi({ from, to, replyTo, subject, text, html }) {
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    const res = await axios.post(
      'https://api.resend.com/emails',
      {
        from,
        to: Array.isArray(to) ? to : [to],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        text,
        html,
      },
      {
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 12000,
      }
    );
    return { sent: true, mode: 'resend_http_api', messageId: res.data?.id || '' };
  }

  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  if (brevoKey) {
    const emailMatch = String(from || '').match(/<([^>]+)>/);
    const senderEmail = emailMatch ? emailMatch[1].trim() : String(from || '').trim();
    const senderName = emailMatch ? String(from || '').replace(/<[^>]+>/, '').replace(/"/g, '').trim() : 'GG ERP';
    const toList = (Array.isArray(to) ? to : [to]).map((addr) => ({ email: String(addr).trim() }));

    const res = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: { name: senderName || 'GG ERP', email: senderEmail },
        to: toList,
        ...(replyTo ? { replyTo: { email: String(replyTo).trim() } } : {}),
        subject,
        textContent: text,
        htmlContent: html,
      },
      {
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
        },
        timeout: 12000,
      }
    );
    return { sent: true, mode: 'brevo_http_api', messageId: res.data?.messageId || '' };
  }

  return null;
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
      transportConfig: resolveSmtpTransportOptions({
        host: smtp.host,
        port: smtp.port || 587,
        secure: Boolean(smtp.secure),
        user: smtp.user,
        pass: smtp.pass,
      }),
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
 * Priority:
 * 1. Optional HTTPS API (`RESEND_API_KEY` or `BREVO_API_KEY`) — bypasses any cloud SMTP port block.
 * 2. Platform SMTP (`SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS`) with strict 10s/15s timeouts.
 */
async function sendPlatformSystemEmail({ to, subject, text, html, attachments = [] }) {
  const from = (process.env.SMTP_FROM || process.env.SMTP_USER || process.env.EMAIL_USER || 'no-reply@globalgate.sarl').trim();

  // 1. Prefer HTTPS transactional API if configured (and no binary attachments)
  if (!attachments || attachments.length === 0) {
    const httpRes = await sendViaHttpEmailApi({ from, to, subject, text, html });
    if (httpRes) return httpRes;
  }

  // 2. Standard Nodemailer SMTP with explicit short timeouts
  const transporter = createPlatformTransporter();
  if (!transporter) {
    return { sent: false, skipped: true, reason: 'Platform SMTP not configured' };
  }
  const info = await transporter.sendMail({ from, to, subject, text, html, attachments });
  return { sent: true, mode: 'platform_system', messageId: info.messageId };
}

/**
 * Tenant-scoped business email sender (invoices/quotations):
 * Uses tenant's own `smtpConfig` when enabled, otherwise falls back to platform HTTP API / SMTP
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

  if (built.mode !== 'tenant_smtp' && (!attachments || attachments.length === 0)) {
    const httpRes = await sendViaHttpEmailApi(built.mailOptions);
    if (httpRes) return httpRes;
  }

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
  SMTP_TIMEOUTS,
  resolveSmtpTransportOptions,
  createPlatformTransporter,
  sendViaHttpEmailApi,
  buildTenantMailOptions,
  sendPlatformSystemEmail,
  sendTenantDocumentEmail,
};
