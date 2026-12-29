const mongoose = require('mongoose');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('../utils/tenantContext');
const { decryptSecret } = require('../utils/integrationCrypto');

/**
 * Per-Tenant Social, WhatsApp & SMTP Integration Configuration (Rule 229 / Phase 2A).
 * Tenant-scoped automatically by global mongooseTenantPlugin (`tenantId`).
 * All access tokens & SMTP passwords are encrypted at rest with AES-256-GCM.
 */
const socialIntegrationSchema = new mongoose.Schema(
  {
    facebook: {
      connected: { type: Boolean, default: false },
      pageId: { type: String, trim: true, default: '' },
      pageName: { type: String, trim: true, default: '' },
      accessTokenEncrypted: { type: String, default: '' },
      connectedAt: { type: Date, default: null },
    },
    instagram: {
      connected: { type: Boolean, default: false },
      igUserId: { type: String, trim: true, default: '' },
      username: { type: String, trim: true, default: '' },
      accessTokenEncrypted: { type: String, default: '' },
      connectedAt: { type: Date, default: null },
    },
    whatsapp: {
      connected: { type: Boolean, default: false },
      senderPhone: { type: String, trim: true, default: '' },
      sessionKey: { type: String, trim: true, default: '' },
      mode: {
        type: String,
        enum: ['cloud_baileys', 'wa_me_fallback'],
        default: 'wa_me_fallback',
      },
      connectedAt: { type: Date, default: null },
    },
    smtpConfig: {
      enabled: { type: Boolean, default: false },
      host: { type: String, trim: true, default: '' },
      port: { type: Number, default: 587 },
      secure: { type: Boolean, default: false },
      user: { type: String, trim: true, default: '' },
      passEncrypted: { type: String, default: '' },
      fromName: { type: String, trim: true, default: '' },
      fromEmail: { type: String, trim: true, default: '' },
      replyToEmail: { type: String, trim: true, default: '' },
    },
    updatedBy: { type: String, trim: true, default: '' },
  },
  {
    timestamps: true,
    collection: 'socialIntegrations',
  }
);

socialIntegrationSchema.index({ tenantId: 1 }, { unique: true });

const SocialIntegration =
  mongoose.models.SocialIntegration ||
  mongoose.model('SocialIntegration', socialIntegrationSchema);

/**
 * Resolves effective per-tenant integrations (with decrypted secrets for server-side dispatch ONLY).
 * - For `global-gate-sarl` (DEFAULT_TENANT_ID): falls back seamlessly to existing Railway env vars
 *   (`FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN`, `IG_ACCOUNT_ID`, Cloud WhatsApp `+243 827 722 222`) when
 *   not explicitly overridden in DB, guaranteeing zero disruption to live production.
 * - For ALL other client tenants: NEVER falls back to Global Gate SARL credentials.
 */
async function resolveTenantIntegrations(tenantId, existingDoc = undefined) {
  const tid = normalizeTenantId(tenantId);
  const isPrimaryGG = tid === DEFAULT_TENANT_ID;

  let doc = existingDoc;
  if (doc === undefined && mongoose.connection.readyState === 1) {
    doc = await SocialIntegration.findOne({ tenantId: tid }).lean();
  }

  const envFbPageId = isPrimaryGG ? (process.env.FB_PAGE_ID || '') : '';
  const envFbToken = isPrimaryGG ? (process.env.FB_PAGE_ACCESS_TOKEN || '') : '';
  const envIgId = isPrimaryGG ? (process.env.IG_ACCOUNT_ID || '17841454469800173') : '';

  const dbFbToken = decryptSecret(doc?.facebook?.accessTokenEncrypted);
  const dbIgToken = decryptSecret(doc?.instagram?.accessTokenEncrypted);
  const dbSmtpPass = decryptSecret(doc?.smtpConfig?.passEncrypted);

  const fbPageId = doc?.facebook?.pageId || envFbPageId;
  const fbToken = dbFbToken || envFbToken;
  const fbConnected = doc?.facebook?.connected !== undefined && doc?.facebook?.pageId
    ? Boolean(doc.facebook.connected && fbPageId && fbToken)
    : Boolean(isPrimaryGG && fbPageId && fbToken);
  const fbPageName = doc?.facebook?.pageName || (isPrimaryGG && fbConnected ? 'GG SARL' : '');

  const igUserId = doc?.instagram?.igUserId || (isPrimaryGG && fbToken ? envIgId : '');
  const igToken = dbIgToken || (doc?.instagram?.connected ? fbToken : '') || (isPrimaryGG ? envFbToken : '');
  const igConnected = doc?.instagram?.connected !== undefined && doc?.instagram?.igUserId
    ? Boolean(doc.instagram.connected && igUserId && igToken)
    : Boolean(isPrimaryGG && igUserId && igToken);
  const igUsername = doc?.instagram?.username || (isPrimaryGG && igConnected ? 'globalgate.sarl' : '');

  const waSenderPhone = doc?.whatsapp?.senderPhone || (isPrimaryGG ? '+243 827 722 222' : '');
  const waSessionKey = doc?.whatsapp?.sessionKey || (isPrimaryGG ? DEFAULT_TENANT_ID : tid);
  const waMode = doc?.whatsapp?.mode || (isPrimaryGG ? 'cloud_baileys' : 'wa_me_fallback');
  const waConnected = doc?.whatsapp?.connected !== undefined && doc?.whatsapp?.senderPhone
    ? Boolean(doc.whatsapp.connected)
    : Boolean(isPrimaryGG);

  const smtp = doc?.smtpConfig || {};

  return {
    tenantId: tid,
    isPrimaryGG,
    facebook: {
      connected: fbConnected,
      pageId: fbPageId,
      pageName: fbPageName,
      accessToken: fbToken,
    },
    instagram: {
      connected: igConnected,
      igUserId,
      username: igUsername,
      accessToken: igToken,
    },
    whatsapp: {
      connected: waConnected,
      senderPhone: waSenderPhone,
      sessionKey: waSessionKey,
      mode: waMode,
    },
    smtpConfig: {
      enabled: Boolean(smtp.enabled && smtp.host && smtp.user && dbSmtpPass),
      host: smtp.host || '',
      port: Number(smtp.port || 587),
      secure: Boolean(smtp.secure),
      user: smtp.user || '',
      pass: dbSmtpPass,
      fromName: smtp.fromName || '',
      fromEmail: smtp.fromEmail || '',
      replyToEmail: smtp.replyToEmail || '',
    },
  };
}

/**
 * Strips all secrets/tokens before returning integration status to the frontend.
 */
function toPublicIntegrationSummary(resolved) {
  if (!resolved) return null;
  const smtpSummary = {
    enabled: Boolean(resolved.smtpConfig?.enabled),
    host: resolved.smtpConfig?.host || '',
    port: Number(resolved.smtpConfig?.port || 587),
    secure: Boolean(resolved.smtpConfig?.secure),
    user: resolved.smtpConfig?.user || '',
    hasPass: Boolean(resolved.smtpConfig?.pass),
    hasPassword: Boolean(resolved.smtpConfig?.pass),
    fromName: resolved.smtpConfig?.fromName || '',
    fromEmail: resolved.smtpConfig?.fromEmail || '',
    replyToEmail: resolved.smtpConfig?.replyToEmail || '',
  };
  return {
    tenantId: resolved.tenantId,
    isPrimaryGG: Boolean(resolved.isPrimaryGG),
    isDefaultTenant: Boolean(resolved.isPrimaryGG),
    oauthConfigured: Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET),
    facebook: {
      connected: Boolean(resolved.facebook?.connected),
      pageId: resolved.facebook?.pageId || '',
      pageName: resolved.facebook?.pageName || '',
      hasToken: Boolean(resolved.facebook?.accessToken),
    },
    instagram: {
      connected: Boolean(resolved.instagram?.connected),
      igUserId: resolved.instagram?.igUserId || '',
      username: resolved.instagram?.username || '',
      hasToken: Boolean(resolved.instagram?.accessToken),
    },
    whatsapp: {
      connected: Boolean(resolved.whatsapp?.connected),
      senderPhone: resolved.whatsapp?.senderPhone || '',
      sessionKey: resolved.whatsapp?.sessionKey || '',
      mode: resolved.whatsapp?.mode || 'wa_me_fallback',
    },
    smtpConfig: smtpSummary,
    smtp: smtpSummary,
  };
}

module.exports = SocialIntegration;
module.exports.resolveTenantIntegrations = resolveTenantIntegrations;
module.exports.toPublicIntegrationSummary = toPublicIntegrationSummary;
