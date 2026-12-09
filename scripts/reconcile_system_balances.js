/**
 * Safe Standalone System-Wide Balance Reconciliation CLI (Rule 152)
 *
 * Manual CLI tool ONLY — NEVER imported or executed during `server/index.js` boot.
 * Audits and (with `--apply`) repairs:
 *   1. Commercial Invoices whose stored `total` (paid), `balanceDue`, or `status`
 *      drifted from direct non-voided payments (`TotalAmount[].id === invoice._id`).
 *   2. Supplier Bills (`itemPurchase`) whose stored `status` / `isPaid` drifted
 *      from their `payments[]` array vs resolved USD bill total.
 *
 * Leaves historical Maintenance (`M-002`) and legacy Paid POS receipts untouched.
 *
 * Usage:
 *   node scripts/reconcile_system_balances.js            (dry-run, read-only)
 *   node scripts/reconcile_system_balances.js --dry-run  (dry-run, read-only)
 *   node scripts/reconcile_system_balances.js --apply    (applies targeted repairs)
 */

const path = require('path');
let mongoose;
try {
  mongoose = require('mongoose');
} catch (_) {
  mongoose = require(path.join(__dirname, '../server/node_modules/mongoose'));
}

const applyMode = process.argv.includes('--apply');

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

const EXEMPT_INVOICE_STATUSES = new Set(['void', 'voided', 'free of charge', 'decline', 'declined']);

async function run() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URL || process.env.DATABASE_URL;
  if (!uri) {
    console.error('ERROR: MONGODB_URI or MONGO_URL environment variable is required.');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;

  console.log(`\n=== GLOBAL GATE SYSTEM BALANCE RECONCILIATION (${applyMode ? 'APPLY MODE' : 'DRY-RUN — READ-ONLY'}) ===`);

  // 1. Invoices vs direct non-voided payments
  const [invoices, activePayments, itemPurchases] = await Promise.all([
    db.collection('invoice').find({}, { projection: { invoiceName: 1, invoiceNumber: 1, customerName: 1, totalInvoice: 1, total: 1, balanceDue: 1, status: 1 } }).toArray(),
    db.collection('payment').find({ status: { $nin: ['Voided', 'Void'] } }, { projection: { TotalAmount: 1, transactionType: 1 } }).toArray(),
    db.collection('itemPurchase').find({}, { projection: { itemPurchaseNumber: 1, manufacturer: 1, totalUSD: 1, total: 1, items: 1, payments: 1, status: 1, isPaid: 1 } }).toArray()
  ]);

  const paidByInvId = new Map();
  for (const p of activePayments) {
    if (!Array.isArray(p.TotalAmount)) continue;
    for (const item of p.TotalAmount) {
      if (!item || !item.id) continue;
      const invIdStr = String(item.id);
      const raw = item.total !== undefined ? item.total : (item.amount !== undefined ? item.amount : (item.amountPaidUSD || 0));
      const amt = parseFloat(raw);
      if (isNaN(amt) || amt <= 0) continue;
      const signed = p.transactionType === 'Refund' ? -amt : amt;
      paidByInvId.set(invIdStr, round2((paidByInvId.get(invIdStr) || 0) + signed));
    }
  }

  const invRepairs = [];
  for (const inv of invoices) {
    const invIdStr = String(inv._id);
    const totalPaid = Math.max(0, round2(paidByInvId.get(invIdStr) || 0));
    const totalInvoice = Math.max(0, round2(inv.totalInvoice || 0));
    const balanceDue = Math.max(0, round2(totalInvoice - totalPaid));
    const stLower = String(inv.status || '').trim().toLowerCase();

    let newStatus = inv.status;
    if (!EXEMPT_INVOICE_STATUSES.has(stLower)) {
      if (totalInvoice > 0 && totalPaid >= totalInvoice - 0.01) newStatus = 'Paid';
      else if (totalPaid > 0.01) newStatus = 'Partially-Paid';
      else if (stLower === 'paid' || stLower === 'partially-paid') newStatus = 'Sent';
    }

    const storedTotal = round2(inv.total || 0);
    const storedBal = inv.balanceDue !== undefined && inv.balanceDue !== null ? round2(inv.balanceDue) : totalInvoice;

    if (
      Math.abs(storedTotal - totalPaid) > 0.01 ||
      (!EXEMPT_INVOICE_STATUSES.has(stLower) && (Math.abs(storedBal - balanceDue) > 0.01 || inv.status !== newStatus))
    ) {
      invRepairs.push({
        _id: inv._id,
        invoiceName: inv.invoiceName || `INV-${String(inv.invoiceNumber || '').padStart(6, '0')}`,
        before: { total: storedTotal, balanceDue: storedBal, status: inv.status },
        after: { total: totalPaid, balanceDue, status: newStatus }
      });
    }
  }

  console.log(`\n[1] Invoices mismatched: ${invRepairs.length} / ${invoices.length}`);
  for (const r of invRepairs) {
    console.log(`  - ${r.invoiceName} (${r._id}): total ${r.before.total} -> ${r.after.total}, balanceDue ${r.before.balanceDue} -> ${r.after.balanceDue}, status ${r.before.status} -> ${r.after.status}`);
    if (applyMode) {
      await db.collection('invoice').updateOne({ _id: r._id }, { $set: r.after });
    }
  }

  // 2. Supplier Bills (itemPurchase) vs payments[]
  const ipRepairs = [];
  for (const ip of itemPurchases) {
    const stLower = String(ip.status || '').trim().toLowerCase().replace(/\s+/g, '-');
    if (['void', 'cancelled', 'draft'].includes(stLower)) continue;

    const pays = Array.isArray(ip.payments) ? ip.payments : [];
    const sumPaidUSD = round2(pays.reduce((s, p) => {
      if (p.totalUSD !== undefined && p.totalUSD !== null && p.totalUSD !== '' && !isNaN(Number(p.totalUSD))) return s + Number(p.totalUSD);
      const amtUSD = Number(p.amount || 0);
      const amtFC = Number(p.amountFC || 0);
      const rate = Number(p.rate || 0) > 0 ? Number(p.rate) : 2800;
      return s + amtUSD + (amtFC / rate);
    }, 0));

    let billUSD = Number(ip.totalUSD || 0);
    if (!(billUSD > 0)) {
      const itemsUSD = round2((ip.items || []).reduce((s, r) => s + (parseFloat(r?.totalAmountUSD) || 0), 0));
      if (itemsUSD > 0) billUSD = itemsUSD;
      else if (Number(ip.total || 0) > 0) billUSD = Number(ip.total);
    }
    billUSD = Math.max(0, round2(billUSD));

    // Preserve legacy bulk-marked Paid bills with empty payments[]
    if (stLower === 'paid' && pays.length === 0 && billUSD > 0) continue;

    let expectedStatus = 'UnPaid';
    let expectedIsPaid = false;
    if (billUSD > 0 && sumPaidUSD >= billUSD - 0.05) {
      expectedStatus = 'Paid';
      expectedIsPaid = true;
    } else if (sumPaidUSD > 0.05) {
      expectedStatus = 'Partially-Paid';
      expectedIsPaid = false;
    } else if (billUSD === 0 && stLower === 'paid') {
      expectedStatus = 'Paid';
      expectedIsPaid = true;
    }

    if (stLower !== expectedStatus.toLowerCase()) {
      ipRepairs.push({
        _id: ip._id,
        ipNum: `IP-${String(ip.itemPurchaseNumber || '').padStart(6, '0')}`,
        manufacturer: ip.manufacturer,
        billUSD,
        sumPaidUSD,
        before: { status: ip.status, isPaid: ip.isPaid },
        after: { status: expectedStatus, isPaid: expectedIsPaid }
      });
    }
  }

  console.log(`\n[2] Supplier Bills (itemPurchase) status mismatched: ${ipRepairs.length} / ${itemPurchases.length}`);
  for (const r of ipRepairs) {
    console.log(`  - ${r.ipNum} (${r.manufacturer}, bill=$${r.billUSD}, paid=$${r.sumPaidUSD}): status ${r.before.status} -> ${r.after.status}, isPaid -> ${r.after.isPaid}`);
    if (applyMode) {
      await db.collection('itemPurchase').updateOne({ _id: r._id }, { $set: r.after });
    }
  }

  console.log(`\nDONE (${applyMode ? 'APPLIED' : 'DRY-RUN'}).`);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('RECONCILE_ERROR:', err.message);
  process.exit(1);
});
