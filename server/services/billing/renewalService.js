const PDFDocument = require('pdfkit');
const Tenant = require('../../model/tenantSchema');
const User = require('../../model/employeeUserSchema');
const SubscriptionPayment = require('../../model/subscriptionPaymentSchema');
const { invalidateTenantCache } = require('../../Middleware/tenantGuard');
const { normalizeTenantId } = require('../../utils/tenantContext');

/**
 * Computes the next subscription expiry date from either `currentExpiry` (if still in the future)
 * or `now` (if already expired / null).
 */
function computeNextExpiry(currentExpiry, renewalDuration = '1m', customDays = 30, now = new Date()) {
  const base = currentExpiry && new Date(currentExpiry) > now ? new Date(currentExpiry) : new Date(now);
  const next = new Date(base.getTime());
  if (renewalDuration === '1y') {
    next.setFullYear(next.getFullYear() + 1);
  } else if (renewalDuration === '7d_trial') {
    next.setDate(next.getDate() + 7);
  } else if (renewalDuration === 'custom') {
    const days = Math.max(1, Math.min(3650, Number(customDays) || 30));
    next.setDate(next.getDate() + days);
  } else {
    // Default: +1 Month
    next.setMonth(next.getMonth() + 1);
  }
  return next;
}

async function generateNextReceiptNumber() {
  const last = await SubscriptionPayment.findOne({}).sort({ createdAt: -1 }).select('receiptNumber').lean();
  let nextNum = 1;
  if (last?.receiptNumber) {
    const m = String(last.receiptNumber).match(/(\d+)$/);
    if (m) nextNum = Number(m[1]) + 1;
  }
  return `SUB-${String(nextNum).padStart(5, '0')}`;
}

/**
 * Atomically records a subscription payment (manual or webhook-driven),
 * extends `subscriptionExpiresAt`, activates the tenant, clears trial auto-delete,
 * and invalidates the live tenant cache.
 */
async function recordPaymentAndRenew({
  tenantId,
  amount,
  currency = 'USD',
  paymentMethod = 'cash',
  reference = '',
  renewalDuration = '1m',
  customDays = 30,
  recordedBy = 'Owner',
  notes = '',
}) {
  const tid = normalizeTenantId(tenantId);
  const tenant = await Tenant.findOne({ tenantId: tid });
  if (!tenant) {
    const err = new Error(`Tenant '${tid}' not found`);
    err.status = 404;
    throw err;
  }

  const now = new Date();
  const previousExpiry = tenant.subscriptionExpiresAt ? new Date(tenant.subscriptionExpiresAt) : null;
  const newExpiry = computeNextExpiry(previousExpiry, renewalDuration, customDays, now);
  const receiptNumber = await generateNextReceiptNumber();

  const payment = await SubscriptionPayment.create({
    tenantId: tid,
    companyName: tenant.companyName,
    receiptNumber,
    amount: Math.max(0, Number(amount) || 0),
    currency: String(currency || 'USD').trim().toUpperCase(),
    paymentMethod,
    reference: String(reference || '').trim(),
    renewalDuration,
    previousExpiry,
    newExpiry,
    recordedBy: String(recordedBy || 'Owner').trim(),
    notes: String(notes || '').trim(),
  });

  tenant.subscriptionExpiresAt = newExpiry;
  tenant.status = 'active';
  tenant.emailVerified = true;
  tenant.emailOtpHash = '';
  tenant.emailOtpExpiresAt = null;
  if (renewalDuration !== '7d_trial') {
    tenant.isTrial = false;
    tenant.trialPaymentStatus = 'converted_paid';
    tenant.scheduledDeleteAt = null;
  }
  await tenant.save();
  // Rule 232: Automatically unblock any pending_verification users when a manual payment is recorded
  await User.updateMany(
    { tenantId: tid, emailVerified: false },
    { $set: { emailVerified: true } }
  ).setOptions({ bypassTenant: true }).catch(() => {});
  invalidateTenantCache(tid);

  return { payment: payment.toObject(), tenant: tenant.toObject() };
}

/**
 * Generates a clean A4 PDF renewal receipt buffer for any subscription payment.
 */
function generateSubscriptionReceiptPdfBuffer(payment, tenant) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 48 });
      const chunks = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fillColor('#093170').fontSize(20).font('Helvetica-Bold').text('GG ERP — SUBSCRIPTION RECEIPT', 48, 48);
      doc.fillColor('#64748b').fontSize(9).font('Helvetica').text('Official SaaS Renewal & Payment Confirmation', 48, 72);
      doc.rect(48, 90, 499, 1.5).fill('#093170');

      const fmtDate = (d) => {
        if (!d) return 'Perpetual';
        const dt = new Date(d);
        return isNaN(dt.getTime()) ? String(d) : dt.toISOString().slice(0, 10);
      };

      let y = 112;
      const drawRow = (label, value, bold = false) => {
        doc.fillColor('#475569').fontSize(10).font('Helvetica-Bold').text(label, 48, y, { width: 170 });
        doc.fillColor('#0f172a').fontSize(10).font(bold ? 'Helvetica-Bold' : 'Helvetica').text(String(value || '—'), 225, y, { width: 320 });
        y += 22;
      };

      drawRow('Receipt Number:', payment.receiptNumber || 'SUB-00000', true);
      drawRow('Payment Date:', fmtDate(payment.createdAt || new Date()));
      drawRow('Client Company:', tenant?.companyName || payment.companyName || payment.tenantId, true);
      drawRow('Tenant Code:', payment.tenantId);
      drawRow('Plan:', tenant?.planName || 'Standard');
      drawRow('Payment Method:', String(payment.paymentMethod || '').replace(/_/g, ' ').toUpperCase());
      drawRow('Reference:', payment.reference || 'N/A');
      drawRow('Amount Paid:', `${Number(payment.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${payment.currency || 'USD'}`, true);
      drawRow('Renewal Period:', payment.renewalDuration === '1y' ? '+1 Year' : payment.renewalDuration === '1m' ? '+1 Month' : payment.renewalDuration);
      drawRow('Previous Expiry:', fmtDate(payment.previousExpiry));
      drawRow('New Expiry Date:', fmtDate(payment.newExpiry), true);
      drawRow('Recorded By:', payment.recordedBy || 'GG ERP Billing');
      if (payment.notes) {
        drawRow('Notes:', payment.notes);
      }

      y += 20;
      doc.rect(48, y, 499, 0.8).fill('#cbd5e1');
      doc.fillColor('#64748b').fontSize(8.5).font('Helvetica')
        .text('Thank you for choosing GG ERP. Keep this receipt for your accounting records.', 48, y + 14, { width: 499, align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = {
  computeNextExpiry,
  recordPaymentAndRenew,
  generateSubscriptionReceiptPdfBuffer,
};
