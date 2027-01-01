const crypto = require('crypto');
const mongoose = require('mongoose');
const WebhookDeliveryLog = require('../model/webhookDeliveryLogSchema');
const { DEFAULT_TENANT_ID, normalizeTenantId, getCurrentTenantId } = require('./tenantContext');

/**
 * Signed Outbound ERP Webhook Dispatcher (Rule 259 / 2027 Phase 1)
 *
 * - Strictly locked to primary tenant `global-gate-sarl`.
 * - Gated by `ZAYN_WEBHOOK_URL` and signed with HMAC-SHA256 (`ZAYN_WEBHOOK_SECRET`).
 * - Fire-and-forget non-blocking delivery with 3-attempt exponential retry and 5s timeout.
 * - Logs compact delivery results to TTL-bounded `webhookDeliveryLog`.
 */

const ALLOWED_ERP_WEBHOOK_EVENTS = Object.freeze([
  'invoice.created',
  'payment.received',
  'maintenance.assigned',
  'maintenance.closed',
  'expense.created',
  'purchase.approved',
  'project.created',
]);

const DEFAULT_TIMEOUT_MS = 5000;
const DEFAULT_MAX_ATTEMPTS = 3;
const RETRY_BACKOFF_MS = [0, 500, 1500];

function computeWebhookSignature(secret, timestamp, rawBody) {
  const sec = String(secret || '');
  const ts = String(timestamp || '');
  const payload = `${ts}.${String(rawBody || '')}`;
  const hex = crypto.createHmac('sha256', sec).update(payload, 'utf8').digest('hex');
  return `sha256=${hex}`;
}

function verifyWebhookSignature({ secret, timestamp, rawBody, signature }) {
  if (!secret || !timestamp || !signature) return false;
  const expected = computeWebhookSignature(secret, timestamp, rawBody);
  const a = Buffer.from(String(signature), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function generateEventId(event) {
  const slug = String(event || 'evt').replace(/[^a-z0-9]+/gi, '_').toLowerCase();
  return `evt_${slug}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function buildWebhookPayload({ event, data = {}, tenantId = null, branchId = 'HQ', eventId = null, nowMs = Date.now() }) {
  const resolvedTenant = normalizeTenantId(tenantId || getCurrentTenantId() || DEFAULT_TENANT_ID);
  const eid = eventId || generateEventId(event);
  const timestamp = String(Math.floor(nowMs / 1000));
  const envelope = {
    eventId: eid,
    event: String(event || ''),
    tenantId: resolvedTenant,
    branchId: String(branchId || data?.branchId || 'HQ').trim() || 'HQ',
    timestamp,
    data: data && typeof data === 'object' ? data : {},
  };
  return {
    eventId: eid,
    tenantId: resolvedTenant,
    branchId: envelope.branchId,
    timestamp,
    envelope,
    rawBody: JSON.stringify(envelope),
  };
}

function buildSignedWebhookRequest({ event, data = {}, tenantId = null, branchId = 'HQ', secret, eventId = null, nowMs = Date.now() }) {
  const built = buildWebhookPayload({ event, data, tenantId, branchId, eventId, nowMs });
  if (built.tenantId !== DEFAULT_TENANT_ID) {
    return {
      skipped: true,
      reason: 'NON_PRIMARY_TENANT',
      tenantId: built.tenantId,
    };
  }
  const signature = computeWebhookSignature(secret, built.timestamp, built.rawBody);
  return {
    skipped: false,
    eventId: built.eventId,
    tenantId: built.tenantId,
    branchId: built.branchId,
    timestamp: built.timestamp,
    envelope: built.envelope,
    rawBody: built.rawBody,
    headers: {
      'Content-Type': 'application/json',
      'X-GG-Signature': signature,
      'X-GG-Timestamp': built.timestamp,
      'X-GG-Event': String(event || ''),
      'X-GG-Tenant': DEFAULT_TENANT_ID,
      'X-GG-Event-Id': built.eventId,
    },
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function recordDeliveryLog(entry) {
  if (mongoose.connection.readyState !== 1) return;
  try {
    await WebhookDeliveryLog.create(entry);
  } catch (err) {
    console.warn('[WebhookDispatcher] Log write warning:', err.message);
  }
}

async function deliverSignedWebhook({
  event,
  data = {},
  tenantId = null,
  branchId = 'HQ',
  webhookUrl = process.env.ZAYN_WEBHOOK_URL,
  webhookSecret = process.env.ZAYN_WEBHOOK_SECRET,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  fetchFn = typeof fetch === 'function' ? fetch : null,
  eventId = null,
}) {
  const resolvedTenant = normalizeTenantId(tenantId || getCurrentTenantId() || DEFAULT_TENANT_ID);
  if (resolvedTenant !== DEFAULT_TENANT_ID) {
    return { ok: false, skipped: true, reason: 'NON_PRIMARY_TENANT', tenantId: resolvedTenant };
  }

  const targetUrl = String(webhookUrl || '').trim();
  const secret = String(webhookSecret || '').trim();
  if (!targetUrl || !secret) {
    return { ok: false, skipped: true, reason: !targetUrl ? 'ZAYN_WEBHOOK_URL_NOT_SET' : 'ZAYN_WEBHOOK_SECRET_NOT_SET' };
  }
  if (!fetchFn) {
    return { ok: false, skipped: true, reason: 'FETCH_UNAVAILABLE' };
  }

  const built = buildSignedWebhookRequest({
    event,
    data,
    tenantId: resolvedTenant,
    branchId,
    secret,
    eventId,
  });
  if (built.skipped) {
    return { ok: false, skipped: true, reason: built.reason };
  }

  const startedAt = Date.now();
  let lastStatus = 0;
  let lastError = '';
  const attemptsCap = Math.max(1, Math.min(Number(maxAttempts) || DEFAULT_MAX_ATTEMPTS, 5));

  for (let attempt = 1; attempt <= attemptsCap; attempt++) {
    const delay = RETRY_BACKOFF_MS[attempt - 1] || (attempt - 1) * 1000;
    if (delay > 0) await sleep(delay);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetchFn(targetUrl, {
        method: 'POST',
        headers: built.headers,
        body: built.rawBody,
        signal: controller.signal,
      });
      clearTimeout(timer);
      lastStatus = Number(resp?.status || 0);
      if (resp && resp.ok) {
        const durationMs = Date.now() - startedAt;
        await recordDeliveryLog({
          eventId: built.eventId,
          event,
          tenantId: DEFAULT_TENANT_ID,
          branchId: built.branchId,
          targetUrl,
          status: 'DELIVERED',
          attempts: attempt,
          httpStatus: lastStatus,
          durationMs,
        });
        return { ok: true, eventId: built.eventId, attempts: attempt, httpStatus: lastStatus, durationMs };
      }
      lastError = `HTTP ${lastStatus}`;
    } catch (err) {
      clearTimeout(timer);
      lastError = err?.name === 'AbortError' ? `Timeout (${timeoutMs}ms)` : (err?.message || String(err));
    }
  }

  const durationMs = Date.now() - startedAt;
  await recordDeliveryLog({
    eventId: built.eventId,
    event,
    tenantId: DEFAULT_TENANT_ID,
    branchId: built.branchId,
    targetUrl,
    status: 'FAILED',
    attempts: attemptsCap,
    httpStatus: lastStatus,
    error: lastError,
    durationMs,
  });
  console.warn(`[WebhookDispatcher] Failed ${event} (${built.eventId}) after ${attemptsCap} attempts: ${lastError}`);
  return { ok: false, eventId: built.eventId, attempts: attemptsCap, httpStatus: lastStatus, error: lastError, durationMs };
}

/**
 * Non-blocking, fire-and-forget ERP event emitter.
 * Never throws and never delays the ERP HTTP response.
 */
function dispatchErpWebhook(event, data = {}, opts = {}) {
  const tenantId = normalizeTenantId(opts.tenantId || getCurrentTenantId() || DEFAULT_TENANT_ID);
  if (tenantId !== DEFAULT_TENANT_ID) return;
  if (!process.env.ZAYN_WEBHOOK_URL || !process.env.ZAYN_WEBHOOK_SECRET) return;

  setImmediate(() => {
    deliverSignedWebhook({
      event,
      data,
      tenantId,
      branchId: opts.branchId || data?.branchId || 'HQ',
    }).catch((err) => {
      console.warn(`[WebhookDispatcher] Unhandled async error on ${event}:`, err.message);
    });
  });
}

function isEmployeePayrollAdvanceExpense(doc) {
  if (!doc || typeof doc !== 'object') return false;
  const cat = typeof doc.expenseCategory === 'string'
    ? doc.expenseCategory
    : (doc.expenseCategory?.expensesCategory || doc.expenseCategory?.name || '');
  const acct = String(doc.accountName || '').trim();
  const reason = String(doc.reason || doc.description || '').trim();
  const combined = `${cat} ${acct} ${reason}`.toLowerCase();
  return (
    acct.toLowerCase() === 'employee' ||
    /\b(salary\s*advance|advance\s*salary|avance|bonus|prime|payroll\s*advance)\b/i.test(combined)
  );
}

module.exports = {
  ALLOWED_ERP_WEBHOOK_EVENTS,
  computeWebhookSignature,
  verifyWebhookSignature,
  generateEventId,
  buildWebhookPayload,
  buildSignedWebhookRequest,
  deliverSignedWebhook,
  dispatchErpWebhook,
  isEmployeePayrollAdvanceExpense,
};
