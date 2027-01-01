const notificationSchema = require('../model/notificationSchema');

const AGENT_DESK_LABELS = Object.freeze({
  'zayn-chief': 'ZAYN (AI Agent)',
  'beirut-ops': 'BEIRUT (AI Agent)',
  'shanghai-supply': 'SHANGHAI (AI Agent)',
  'zurich-finance': 'ZURICH (AI Agent)',
  'geneva-legal': 'GENEVA (AI Agent)',
  'makati-comms': 'MAKATI (AI Agent)',
  'tokyo-hr': 'TOKYO (AI Agent)',
  'dubai-projects': 'DUBAI (AI Agent)',
  'cairo-security': 'CAIRO (AI Agent)',
  'nairobi-marketing': 'NAIROBI (AI Agent)',
});

/**
 * Formats an agent service account ID into a canonical audit label
 * (e.g. "beirut-ops" -> "BEIRUT (AI Agent)", "shanghai-supply" -> "SHANGHAI (AI Agent)").
 */
function formatAgentActorLabel(actorAgentId = '') {
  const clean = String(actorAgentId || '').trim().toLowerCase();
  if (!clean) return 'ZAYN (AI Agent)';
  if (AGENT_DESK_LABELS[clean]) return AGENT_DESK_LABELS[clean];
  const prefix = clean.split(/[-_\s]+/)[0].toUpperCase();
  return `${prefix || 'ZAYN'} (AI Agent)`;
}

/**
 * Resolves the human-readable actor name from an Express request.
 * Identifies per-desk AI Agents (Rule 261) and Zayn as "<DESK> (AI Agent)" / "ZAYN (AI Agent)".
 */
function resolveActorName(req, fallbackName = 'System') {
  const agentId = (req?.actorAgentId || req?.user?.actorAgentId || req?.body?.actorAgentId || '').toString().trim().toLowerCase();
  if (agentId && (req?.user?.isAgentServiceAccount || AGENT_DESK_LABELS[agentId])) {
    return formatAgentActorLabel(agentId);
  }
  const rawName = (req?.user?.employeeName || req?.user?.userName || '').toString().trim();
  if (rawName) {
    if (rawName.toUpperCase() === 'ZAYN' || rawName.toUpperCase().startsWith('ZAYN ')) {
      return 'ZAYN (AI Agent)';
    }
    return rawName;
  }
  if (req?.headers && (req.headers['x-gg-webhook-secret'] || req.headers['X-GG-Webhook-Secret'])) {
    return 'ZAYN (AI Agent)';
  }
  return fallbackName;
}

/**
 * Extracts a normalized actor token for deduplication matching
 * (e.g. "ZAYN (AI Agent)" -> "zayn", "GG Created PAYMENT" -> "gg").
 */
function extractActorKey(personStr) {
  const s = (personStr || '').toString().trim().toLowerCase();
  if (!s) return '';
  if (s.startsWith('zayn')) return 'zayn';
  const m = s.match(/^(.+?)\s+(created|modified|modify|updated|deleted|delete|status|converted|opened|closed|voided|refunded)\b/i);
  if (m && m[1]) return m[1].trim();
  return s.split(/\s+/)[0] || '';
}

/**
 * Shared audit-trail helper across all ERP modules (Rule 144).
 * Records a clean history entry in the `notification` collection with
 * idInfo, actor (including ZAYN (AI Agent)), action, details, timestamp, and branchId.
 * Safe & non-fatal: never throws or breaks the calling CRUD route.
 */
async function appendHistoryEntry(docOrId, req, action, details = '', options = {}) {
  try {
    const idInfo =
      typeof docOrId === 'string'
        ? docOrId.trim()
        : docOrId && docOrId._id
          ? String(docOrId._id)
          : '';

    const resolvedAgentId = String(
      options.actorAgentId || req?.actorAgentId || req?.user?.actorAgentId || req?.body?.actorAgentId || ''
    ).trim().toLowerCase();
    const actor = options.actorAgentId
      ? formatAgentActorLabel(options.actorAgentId)
      : resolveActorName(req, options.actor || 'System');
    const moduleLabel = options.module ? ` ${options.module}` : '';
    const person = options.person || `${actor} ${action}${moduleLabel}`.trim();
    const reason = (details !== undefined && details !== null ? String(details) : '').trim();
    const branchId =
      options.branchId ||
      (docOrId && typeof docOrId === 'object' && docOrId.branchId) ||
      req?.body?.branchId ||
      req?.query?.branchId ||
      req?.user?.branchId ||
      'HQ';

    if (idInfo) {
      const recentWindow = new Date(Date.now() - 15000);
      const recent = await notificationSchema
        .findOne({ idInfo, dateNotification: { $gte: recentWindow } })
        .sort({ dateNotification: -1 })
        .lean();
      if (recent && extractActorKey(recent.person) === extractActorKey(person)) {
        return recent;
      }
    }

    const entry = new notificationSchema({
      idInfo,
      person,
      reason,
      dateNotification: new Date(),
      branchId: branchId === 'ALL' ? 'HQ' : String(branchId || 'HQ'),
      actorAgentId: resolvedAgentId,
      userName: actor,
    });
    const saved = await entry.save();
    if (typeof req?.emitToTenant === 'function') {
      req.emitToTenant('newNotification', saved);
    }
    return saved;
  } catch (err) {
    console.warn('appendHistoryEntry non-fatal error:', err.message);
    return null;
  }
}

/**
 * Used by POST /endpoint/create-notification to avoid duplicating a server-logged
 * entry from the preceding POST/PUT/DELETE within 15 seconds. If the frontend sends
 * a richer user-entered reason (e.g., an edit comment), it enriches the existing entry.
 */
async function upsertOrDedupeFrontendNotification(payload, req) {
  const idInfo = (payload?.idInfo || '').toString().trim();
  const person = (payload?.person || '').toString().trim();
  const reason = (payload?.reason || '').toString().trim();

  if (idInfo) {
    const recentWindow = new Date(Date.now() - 15000);
    const existing = await notificationSchema
      .findOne({ idInfo, dateNotification: { $gte: recentWindow } })
      .sort({ dateNotification: -1 });

    if (existing && extractActorKey(existing.person) === extractActorKey(person)) {
      const isImmutableAudit = String(existing.reason || '').startsWith('[AUDIT]');
      if (isImmutableAudit) {
        // Never overwrite an immutable financial audit snapshot; ignore redundant generic frontend echo
        return { deduped: true, notification: existing };
      }
      if (reason && reason.length > 0 && (!existing.reason || reason !== existing.reason)) {
        existing.reason =
          existing.reason && !reason.includes(existing.reason)
            ? `${existing.reason} — ${reason}`
            : reason;
        await existing.save();
      }
      return { deduped: true, notification: existing };
    }
  }

  const finalPayload = { ...payload };
  if (!finalPayload.dateNotification || isNaN(new Date(finalPayload.dateNotification).getTime())) {
    finalPayload.dateNotification = new Date();
  }
  const notification = new notificationSchema(finalPayload);
  await notification.save();
  if (typeof req?.emitToTenant === 'function') {
    req.emitToTenant('newNotification', notification);
  }
  return { deduped: false, notification };
}

const SKIP_AUDIT_PATH_REGEX = /^\/(create-notification|create-comment|create-payment|update-payment|delete-payment|reconcile-customer-credit|locks|translate|marketing|invoice-whatsapp|zayn-bridge|upload-image|attachments|grantAccess|create-grantAccess|update-grantAccess|delete-grantAccess|backup|delete-branch|message|hidden|rate|create-rate|update-rate|delete-rate)/i;

const MODULE_PATH_MAP = [
  { regex: /payment/i, label: 'PAYMENT' },
  { regex: /invoice/i, label: 'INVOICE' },
  { regex: /estimation|quotation/i, label: 'QUOTATION' },
  { regex: /maintenance/i, label: 'MAINTENANCE' },
  { regex: /project/i, label: 'PROJECT' },
  { regex: /purchaseorder/i, label: 'PURCHASE ORDER' },
  { regex: /itempurchase/i, label: 'ITEM PURCHASE' },
  { regex: /itemout/i, label: 'ITEM OUT' },
  { regex: /itemreturn/i, label: 'ITEM RETURN' },
  { regex: /purchase/i, label: 'PURCHASE REQUEST' },
  { regex: /customer/i, label: 'CUSTOMER' },
  { regex: /supplier/i, label: 'SUPPLIER' },
  { regex: /item|transfer-item/i, label: 'ITEM' },
  { regex: /expense/i, label: 'EXPENSE' },
  { regex: /\bpos\b|shop-pos/i, label: 'POS' },
  { regex: /block|factory/i, label: 'FACTORY' },
  { regex: /payroll/i, label: 'PAYROLL' },
  { regex: /fleet/i, label: 'FLEET' },
  { regex: /inspection-report/i, label: 'INSPECTION REPORT' },
  { regex: /deliverynote/i, label: 'DELIVERY NOTE' },
  { regex: /employee/i, label: 'EMPLOYEE' },
];

function resolveModuleFromPath(pathStr) {
  for (const entry of MODULE_PATH_MAP) {
    if (entry.regex.test(pathStr)) return entry.label;
  }
  return null;
}

function buildAuditDetails(moduleLabel, doc, reqBody) {
  const src = doc && typeof doc === 'object' ? doc : reqBody || {};
  const parts = [];

  if (src.paymentNumber !== undefined) parts.push(`PAY-${String(src.paymentNumber).padStart(6, '0')}`);
  else if (src.invoiceName) parts.push(src.invoiceName);
  else if (src.invoiceNumber !== undefined) parts.push(`INV-${String(src.invoiceNumber).padStart(6, '0')}`);
  else if (src.estimateName) parts.push(src.estimateName);
  else if (src.estimateNumber !== undefined) parts.push(`QT-${String(src.estimateNumber).padStart(6, '0')}`);
  else if (src.serviceName) parts.push(src.serviceName);
  else if (src.serviceNumber !== undefined) parts.push(`M-${String(src.serviceNumber).padStart(6, '0')}`);
  else if (src.projectName) parts.push(typeof src.projectName === 'string' ? src.projectName : src.projectName?.projectName || '');
  else if (src.outNumber !== undefined) parts.push(`PO-${String(src.outNumber).padStart(6, '0')}`);
  else if (src.purchaseNumber !== undefined) parts.push(`PR-${String(src.purchaseNumber).padStart(6, '0')}`);
  else if (src.itemPurchaseNumber !== undefined) parts.push(`IP-${String(src.itemPurchaseNumber).padStart(6, '0')}`);
  else if (src.expenseNumber !== undefined) parts.push(`D-${String(src.expenseNumber).padStart(6, '0')}`);
  else if (src.factureNumber !== undefined) parts.push(`POS-${src.factureNumber}`);
  else if (src.payNumber !== undefined) parts.push(`PR-${String(src.payNumber).padStart(6, '0')}`);
  else if (src.reportNumber) parts.push(src.reportNumber);
  else if (src.deliveryNumber !== undefined) parts.push(`DN-${src.deliveryNumber}`);
  else if (src.Customer) parts.push(src.Customer);
  else if (src.supplierName) parts.push(src.supplierName);
  else if (src.itemName && typeof src.itemName === 'string') parts.push(src.itemName);
  else if (src.plateNumber) parts.push(src.plateNumber);
  else if (src.employeeName && typeof src.employeeName === 'string') parts.push(src.employeeName);

  const cust = src.customerName;
  const custStr =
    typeof cust === 'string'
      ? cust
      : cust && typeof cust === 'object'
        ? cust.customerName || cust.Customer || ''
        : '';
  if (custStr && !parts.includes(custStr)) {
    parts.push(`For ${custStr}`);
  }

  if (reqBody && reqBody.status && Object.keys(reqBody).length <= 3) {
    parts.push(`(Status: ${reqBody.status})`);
  } else if (reqBody && (reqBody.Converted === true || reqBody.Converted === 'true')) {
    parts.push('(Converted)');
  }

  return parts.filter(Boolean).join(' ') || moduleLabel;
}

/**
 * Express middleware that automatically logs Created / Modified / Status Changed /
 * Converted / Deleted audit entries to `notificationSchema` for every 2xx mutation
 * across all ERP modules (including Zayn AI Agent API calls).
 */
function auditTrailMiddleware(req, res, next) {
  const method = (req.method || '').toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return next();
  }

  const reqPath = req.path || '';
  if (SKIP_AUDIT_PATH_REGEX.test(reqPath)) {
    return next();
  }

  const moduleLabel = resolveModuleFromPath(reqPath);
  if (!moduleLabel) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = function interceptedJson(body) {
    const result = originalJson(body);
    try {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const doc =
          (body && body.data && typeof body.data === 'object' && !Array.isArray(body.data) && body.data) ||
          (body && body.report && typeof body.report === 'object' && body.report) ||
          (body && body._id && body) ||
          null;

        const pathIdMatch = reqPath.match(/([a-f0-9]{24})(?:\/|$)/i);
        const idInfo = (doc && doc._id ? String(doc._id) : '') || (pathIdMatch ? pathIdMatch[1] : '');

        if (idInfo) {
          let action = 'Modified';
          if (method === 'POST') {
            action = 'Created';
          } else if (method === 'DELETE') {
            action = 'Deleted';
          } else if (req.body && (req.body.Converted === true || req.body.Converted === 'true')) {
            action = 'Converted';
          } else if (req.body && req.body.status && Object.keys(req.body).length <= 3) {
            action = 'Updated Status of';
          }

          const details = buildAuditDetails(moduleLabel, doc, req.body);
          const branchId = (doc && doc.branchId) || req.body?.branchId || req.user?.branchId || 'HQ';

          setImmediate(() => {
            appendHistoryEntry(idInfo, req, action, details, {
              module: moduleLabel,
              branchId,
            });
          });
        }
      }
    } catch (e) {
      // Never affect response
    }
    return result;
  };

  return next();
}

/**
 * Builds a concise immutable snapshot of a payment document for financial audit trails.
 */
function summarizePaymentSnapshot(doc) {
  if (!doc || typeof doc !== 'object') return null;
  const payNo = `PAY-${String(doc.paymentNumber || 0).padStart(6, '0')}`;
  const custObj = doc.customerName;
  const customerId =
    custObj && typeof custObj === 'object'
      ? String(custObj._id || custObj.id || '')
      : typeof custObj === 'string' && custObj.length === 24
        ? custObj
        : '';
  const customerLabel =
    custObj && typeof custObj === 'object'
      ? custObj.customerName || custObj.Customer || 'Unknown'
      : typeof custObj === 'string'
        ? custObj
        : 'Unknown';

  const invRefs = Array.isArray(doc.TotalAmount)
    ? doc.TotalAmount.map((item) => {
        if (!item) return null;
        const prefix = item.prefix || 'INV-';
        const ref = item.Ref !== undefined ? String(item.Ref).padStart(6, '0') : '';
        return ref ? `${prefix}${ref}` : null;
      }).filter(Boolean)
    : [];

  return {
    paymentId: doc._id ? String(doc._id) : '',
    payNo,
    customerId,
    customerLabel,
    amount: Number(doc.amount || 0).toFixed(2),
    modes: doc.modes || 'N/A',
    remaining: Number(doc.remaining || 0).toFixed(2),
    status: doc.status || 'Cleared',
    transactionType: doc.transactionType || 'Payment',
    invoices: invRefs.length > 0 ? invRefs.join(', ') : 'None',
    branchId: doc.branchId || 'HQ',
  };
}

/**
 * Immutable Financial Audit Trail for Payment Create / Edit / Mode-Change / Delete (Rule 146).
 * Always writes a before/after snapshot to BOTH the Payment's HISTORY (idInfo = payment._id)
 * and every affected Customer's HISTORY (idInfo = customerId).
 */
async function logPaymentAuditSnapshot({ action, req, before = null, after = null, creditMap = {} }) {
  try {
    const actor = resolveActorName(req, 'System');
    const b = summarizePaymentSnapshot(before);
    const a = summarizePaymentSnapshot(after);
    const primary = a || b;
    if (!primary) return [];

    const now = new Date();
    const branchId = primary.branchId || req?.body?.branchId || req?.user?.branchId || 'HQ';
    const paymentId = primary.paymentId;

    const affectedCustomerIds = Array.from(
      new Set([b?.customerId, a?.customerId].filter((x) => x && x.length === 24))
    );

    const creditSummary = affectedCustomerIds
      .map((cid) =>
        creditMap[cid] !== undefined ? `$${Number(creditMap[cid]).toFixed(2)}` : null
      )
      .filter(Boolean)
      .join(' / ');

    let person = `${actor} ${action} PAYMENT`;
    let reason = '';

    if (action === 'Created' && a) {
      reason = `[AUDIT] ${a.payNo} Created | Customer: ${a.customerLabel} | Mode: ${a.modes} | Amt: $${a.amount} | Rem: $${a.remaining} | Status: ${a.status} | Invoices: ${a.invoices}${creditSummary ? ` | Credit After: ${creditSummary}` : ''}`;
    } else if (action === 'Deleted' && b) {
      person = `${actor} DELETED PAYMENT`;
      reason = `[AUDIT] ${b.payNo} DELETED | Snapshot [Customer: ${b.customerLabel}, Mode: ${b.modes}, Amt: $${b.amount}, Rem: $${b.remaining}, Status: ${b.status}, Invoices: ${b.invoices}]${creditSummary ? ` | Credit After: ${creditSummary}` : ''}`;
    } else if (b && a) {
      const modeChanged = b.modes !== a.modes;
      person = modeChanged ? `${actor} Changed Mode on PAYMENT` : `${actor} Modified PAYMENT`;
      reason = `[AUDIT] ${a.payNo} Modified | BEFORE [Customer: ${b.customerLabel}, Mode: ${b.modes}, Amt: $${b.amount}, Rem: $${b.remaining}, Status: ${b.status}, Inv: ${b.invoices}] -> AFTER [Customer: ${a.customerLabel}, Mode: ${a.modes}, Amt: $${a.amount}, Rem: $${a.remaining}, Status: ${a.status}, Inv: ${a.invoices}]${creditSummary ? ` | Credit After: ${creditSummary}` : ''}`;
    } else {
      reason = `[AUDIT] ${primary.payNo} ${action} | Customer: ${primary.customerLabel} | Mode: ${primary.modes} | Amt: $${primary.amount}`;
    }

    const targetIds = Array.from(new Set([paymentId, ...affectedCustomerIds].filter(Boolean)));
    const savedEntries = [];
    for (const targetId of targetIds) {
      const entry = new notificationSchema({
        idInfo: targetId,
        person,
        reason,
        dateNotification: now,
        branchId: branchId === 'ALL' ? 'HQ' : String(branchId || 'HQ'),
      });
      const saved = await entry.save();
      savedEntries.push(saved);
      if (typeof req?.emitToTenant === 'function') {
        req.emitToTenant('newNotification', saved);
      }
    }
    return savedEntries;
  } catch (err) {
    console.warn('logPaymentAuditSnapshot non-fatal error:', err.message);
    return [];
  }
}

module.exports = {
  AGENT_DESK_LABELS,
  formatAgentActorLabel,
  resolveActorName,
  appendHistoryEntry,
  upsertOrDedupeFrontendNotification,
  auditTrailMiddleware,
  summarizePaymentSnapshot,
  logPaymentAuditSnapshot,
};
