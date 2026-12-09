const mongoose = require('mongoose');
const invoiceSchema = require('../model/invoiceSchema');
const paymentSchema = require('../model/paymentSchema');

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

const EXEMPT_INVOICE_STATUSES = new Set([
  'void',
  'voided',
  'free of charge',
  'decline',
  'declined'
]);

/**
 * Pure canonical calculation of an invoice's paid amount, balanceDue, and status
 * strictly from direct linked non-voided payments (TotalAmount[].id === invoice._id).
 * Never pulls project/purchase advance credit deposits (P-###) to prevent double-counting.
 */
function computeInvoiceBalanceFromPayments(invoice, payments) {
  const invIdStr = invoice && invoice._id ? String(invoice._id) : '';
  let totalPaid = 0;

  if (Array.isArray(payments) && invIdStr) {
    for (const p of payments) {
      if (!p) continue;
      const pStatus = String(p.status || '').trim().toLowerCase();
      if (pStatus === 'voided' || pStatus === 'void') continue;
      if (!Array.isArray(p.TotalAmount)) continue;

      for (const item of p.TotalAmount) {
        const itemIdStr = item && item.id ? String(item.id) : '';
        if (!itemIdStr || itemIdStr !== invIdStr) continue;
        const raw = item.total !== undefined
          ? item.total
          : (item.amount !== undefined ? item.amount : (item.amountPaidUSD || 0));
        const amt = parseFloat(raw);
        if (!isNaN(amt) && amt > 0) {
          if (p.transactionType === 'Refund') {
            totalPaid -= amt;
          } else {
            totalPaid += amt;
          }
        }
      }
    }
  }

  totalPaid = Math.max(0, round2(totalPaid));
  const totalInvoice = Math.max(0, round2(invoice?.totalInvoice || 0));
  const balanceDue = Math.max(0, round2(totalInvoice - totalPaid));

  const rawStatus = invoice?.status || 'Sent';
  const stLower = String(rawStatus).trim().toLowerCase();
  let newStatus = rawStatus;

  if (!EXEMPT_INVOICE_STATUSES.has(stLower)) {
    if (totalInvoice > 0 && totalPaid >= totalInvoice - 0.01) {
      newStatus = 'Paid';
    } else if (totalPaid > 0.01) {
      newStatus = 'Partially-Paid';
    } else if (stLower === 'paid' || stLower === 'partially-paid') {
      newStatus = 'Sent';
    }
  }

  return {
    total: totalPaid,
    balanceDue,
    status: newStatus
  };
}

/**
 * Pure canonical calculation of a supplier bill (itemPurchase) payment state
 * from its payments[] array and bill totalUSD.
 */
function computeItemPurchasePaymentState(doc) {
  const pays = Array.isArray(doc?.payments) ? doc.payments : [];
  const sumPaidUSD = round2(pays.reduce((s, p) => {
    if (!p) return s;
    if (p.totalUSD !== undefined && p.totalUSD !== null && p.totalUSD !== '' && !isNaN(Number(p.totalUSD))) {
      return s + Number(p.totalUSD);
    }
    const amtUSD = Number(p.amount || 0);
    const amtFC = Number(p.amountFC || 0);
    const rate = Number(p.rate || 0) > 0 ? Number(p.rate) : 2800;
    return s + amtUSD + (amtFC / rate);
  }, 0));

  let billUSD = Number(doc?.totalUSD || 0);
  if (!(billUSD > 0)) {
    const itemsUSD = round2((doc?.items || []).reduce((s, r) => s + (parseFloat(r?.totalAmountUSD) || 0), 0));
    if (itemsUSD > 0) billUSD = itemsUSD;
    else if (Number(doc?.total || 0) > 0) billUSD = Number(doc.total);
  }
  billUSD = Math.max(0, round2(billUSD));

  const amountPaid = Math.max(0, sumPaidUSD);
  const balanceDue = Math.max(0, round2(billUSD - amountPaid));
  const rawStatus = doc?.status || 'UnPaid';
  const stLower = String(rawStatus).trim().toLowerCase().replace(/\s+/g, '-');

  if (stLower === 'void' || stLower === 'cancelled' || stLower === 'draft') {
    return { billUSD, amountPaid, balanceDue, status: rawStatus, isPaid: false };
  }

  // Preserve legacy bulk-marked Paid bills that have no payments[] array
  if (stLower === 'paid' && pays.length === 0 && billUSD > 0) {
    return { billUSD, amountPaid: billUSD, balanceDue: 0, status: 'Paid', isPaid: true };
  }

  let status = 'UnPaid';
  let isPaid = false;
  if (billUSD > 0 && amountPaid >= billUSD - 0.05) {
    status = 'Paid';
    isPaid = true;
  } else if (amountPaid > 0.05) {
    status = 'Partially-Paid';
    isPaid = false;
  } else if (billUSD === 0 && stLower === 'paid') {
    status = 'Paid';
    isPaid = true;
  }

  return { billUSD, amountPaid, balanceDue, status, isPaid };
}

/**
 * Pure canonical clamping & status normalization for POS receipts.
 */
function normalizePosBalances(doc) {
  const totalInvoice = Math.max(0, round2(doc?.totalInvoice || 0));
  const totalPaid = Math.max(0, round2(doc?.TotalAmountPaid || 0));
  const balanceDue = Math.max(0, round2(totalInvoice - totalPaid));
  const rawStatus = doc?.status || 'Draft';
  const stLower = String(rawStatus).trim().toLowerCase();

  if (['refunded', 'partially-refunded', 'void', 'free of charge', 'decline'].includes(stLower)) {
    return { balanceDue, status: rawStatus };
  }

  let status = rawStatus;
  if (totalInvoice > 0 && totalPaid >= totalInvoice - 0.01) {
    status = 'Paid';
  } else if (totalPaid > 0.01 && balanceDue > 0.01) {
    status = 'Partially-Paid';
  } else if (totalInvoice === 0 && stLower === 'paid') {
    status = 'Draft';
  }

  return { balanceDue, status };
}

/**
 * Recalculates and updates total paid, balanceDue, and status for given invoice IDs.
 * @param {Array<string|mongoose.Types.ObjectId>} invoiceIds - Array of invoice _id values to synchronize.
 */
async function syncInvoiceBalances(invoiceIds) {
  if (!invoiceIds || !Array.isArray(invoiceIds) || invoiceIds.length === 0) return { updatedCount: 0 };
  const uniqueIds = Array.from(new Set(invoiceIds.map(id => id ? id.toString() : null).filter(Boolean)));
  if (uniqueIds.length === 0) return { updatedCount: 0 };

  let updatedCount = 0;

  for (const invId of uniqueIds) {
    try {
      if (!mongoose.Types.ObjectId.isValid(invId)) continue;
      const invoice = await invoiceSchema.findById(invId);
      if (!invoice) continue;

      const invIdStr = invoice._id.toString();
      const idVariants = [invIdStr, invoice._id];

      // Strictly query direct non-voided payments referencing this invoice._id
      const payments = await paymentSchema.find({
        status: { $nin: ['Voided', 'Void'] },
        'TotalAmount.id': { $in: idVariants }
      }).lean();

      const computed = computeInvoiceBalanceFromPayments(invoice, payments);

      const currentTotal = parseFloat(invoice.total || 0);
      const currentBalance = parseFloat(invoice.balanceDue !== undefined ? invoice.balanceDue : (invoice.totalInvoice || 0));
      if (
        Math.abs(currentTotal - computed.total) > 0.001 ||
        Math.abs(currentBalance - computed.balanceDue) > 0.001 ||
        invoice.status !== computed.status
      ) {
        await invoiceSchema.findByIdAndUpdate(invId, {
          $set: {
            total: computed.total,
            balanceDue: computed.balanceDue,
            status: computed.status
          }
        });
        updatedCount++;
      }
    } catch (err) {
      console.error(`Error syncing invoice balance for ${invId}:`, err.message);
    }
  }

  return { updatedCount };
}

/**
 * Scans ALL invoices in the database and recalculates their paid amounts, balances, and statuses.
 */
async function reconcileAllInvoiceBalances() {
  try {
    const allInvoices = await invoiceSchema.find({}, '_id invoiceNumber totalInvoice total balanceDue status').lean();
    if (!allInvoices || allInvoices.length === 0) return { totalInvoices: 0, updatedCount: 0 };

    // Group all non-voided payments by direct invoice ID
    const allPayments = await paymentSchema.find({
      status: { $nin: ['Voided', 'Void'] }
    }, 'TotalAmount status transactionType').lean();

    const paymentsByInvId = new Map();
    for (const p of allPayments) {
      if (!Array.isArray(p.TotalAmount)) continue;
      for (const item of p.TotalAmount) {
        if (!item || !item.id) continue;
        const idStr = String(item.id);
        if (!paymentsByInvId.has(idStr)) paymentsByInvId.set(idStr, []);
        paymentsByInvId.get(idStr).push(p);
      }
    }

    const bulkOps = [];
    for (const inv of allInvoices) {
      const invIdStr = inv._id.toString();
      const invPayments = paymentsByInvId.get(invIdStr) || [];
      const computed = computeInvoiceBalanceFromPayments(inv, invPayments);

      const currentTotal = parseFloat(inv.total || 0);
      const currentBalance = parseFloat(inv.balanceDue !== undefined ? inv.balanceDue : (inv.totalInvoice || 0));

      if (
        Math.abs(currentTotal - computed.total) > 0.001 ||
        Math.abs(currentBalance - computed.balanceDue) > 0.001 ||
        inv.status !== computed.status
      ) {
        bulkOps.push({
          updateOne: {
            filter: { _id: inv._id },
            update: {
              $set: {
                total: computed.total,
                balanceDue: computed.balanceDue,
                status: computed.status
              }
            }
          }
        });
      }
    }

    if (bulkOps.length > 0) {
      await invoiceSchema.bulkWrite(bulkOps);
      console.log(`[Reconciliation] Successfully reconciled ${bulkOps.length} mismatched invoices with active payments!`);
    }

    return { totalInvoices: allInvoices.length, updatedCount: bulkOps.length };
  } catch (err) {
    console.error('[Reconciliation Error] Failed to reconcile invoices:', err.message);
    return { error: err.message };
  }
}

module.exports = {
  round2,
  computeInvoiceBalanceFromPayments,
  computeItemPurchasePaymentState,
  normalizePosBalances,
  syncInvoiceBalances,
  reconcileAllInvoiceBalances
};
