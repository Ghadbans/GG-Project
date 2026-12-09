/**
 * Safe Customer Credit Reconciliation Script (Rule 144)
 *
 * Compares stored `customer.credit` against the canonical Rule 125 / Rule 144
 * payment-derived credit calculation (strictly matched by customerName._id).
 *
 * Usage:
 *   node scripts/reconcile_customer_credits.js               (dry-run, read-only)
 *   node scripts/reconcile_customer_credits.js --dry-run     (dry-run, read-only)
 *   node scripts/reconcile_customer_credits.js --apply       (updates customer.credit)
 *   node scripts/reconcile_customer_credits.js --customerId=<24-hex-id> [--apply]
 */
const mongoose = require('mongoose');

const applyMode = process.argv.includes('--apply');
const targetArg = process.argv.find(a => a.startsWith('--customerId='));
const targetCustomerId = targetArg ? targetArg.split('=')[1].trim() : null;

function computeContribution(row) {
  if (!row || row.status === 'Voided') return { delta: 0, note: 'Voided (skipped)' };
  if (row.transactionType === 'Refund') {
    if (row.reason === 'Customer Credit') {
      return { delta: -Number(row.amount || 0), note: 'Refund (Customer Credit)' };
    }
    return { delta: 0, note: `Refund (${row.reason || 'other'}, skipped)` };
  }
  if (row.modes === 'Credit') {
    const creditVal = (row.remaining !== undefined && row.remaining !== null) ? Number(row.remaining) : Number(row.amount || 0);
    return {
      delta: creditVal > 0 ? creditVal : 0,
      note: creditVal > 0 ? 'Credit Deposit (+remaining/amount)' : 'Legacy Credit Deposit (remaining=0, closed)'
    };
  }
  if (row.modes === 'Credit-Account') {
    return { delta: -Number(row.amount || 0), note: 'Credit-Account Applied (-amount)' };
  }
  if (row.excessAction === 'Return') {
    return { delta: 0, note: 'Excess Returned (skipped)' };
  }
  const rem = Number(row.remaining || 0);
  if (rem > 0) {
    return { delta: rem, note: `${row.modes || 'Payment'} Excess (+remaining)` };
  }
  return { delta: 0, note: `${row.modes || 'Payment'} (remaining=${rem})` };
}

(async () => {
  const uri = process.env.MONGO_URL || process.env.MONGODB_URI;
  if (!uri) {
    console.error('ERROR: MONGO_URL or MONGODB_URI environment variable is required.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const custQuery = targetCustomerId && mongoose.Types.ObjectId.isValid(targetCustomerId)
    ? { _id: new mongoose.Types.ObjectId(targetCustomerId) }
    : {};

  const customers = await db.collection('customer').find(custQuery, {
    projection: { Customer: 1, credit: 1, branchId: 1 }
  }).toArray();

  const payments = await db.collection('payment').find({}, {
    projection: {
      paymentNumber: 1,
      paymentDate: 1,
      customerName: 1,
      modes: 1,
      status: 1,
      transactionType: 1,
      reason: 1,
      excessAction: 1,
      amount: 1,
      remaining: 1,
      description: 1
    }
  }).sort({ paymentDate: 1, _id: 1 }).toArray();

  const payByCustId = new Map();
  for (const p of payments) {
    const cid = p.customerName && typeof p.customerName === 'object'
      ? String(p.customerName._id || p.customerName.id || '')
      : (typeof p.customerName === 'string' && p.customerName.length === 24 ? p.customerName : '');
    if (!cid) continue;
    if (!payByCustId.has(cid)) payByCustId.set(cid, []);
    payByCustId.get(cid).push(p);
  }

  console.log(`\n=== CUSTOMER CREDIT RECONCILIATION (${applyMode ? 'APPLY MODE' : 'DRY-RUN — READ-ONLY'}) ===`);
  let mismatchCount = 0;
  let updatedCount = 0;

  for (const c of customers) {
    const cid = String(c._id);
    const custPays = payByCustId.get(cid) || [];
    let running = 0;
    const creditEvents = [];

    for (const p of custPays) {
      const { delta, note } = computeContribution(p);
      running += delta;
      if (Math.abs(delta) >= 0.005 || p.modes === 'Credit' || p.modes === 'Credit-Account' || p.transactionType === 'Refund') {
        creditEvents.push({
          payNo: `PAY-${String(p.paymentNumber || 0).padStart(6, '0')}`,
          date: p.paymentDate ? new Date(p.paymentDate).toISOString().slice(0, 10) : 'N/A',
          mode: p.modes || '',
          type: p.transactionType || 'Payment',
          status: p.status || 'Cleared',
          amount: Number(p.amount || 0),
          remaining: Number(p.remaining || 0),
          delta: Math.round(delta * 100) / 100,
          running: Math.round(running * 100) / 100,
          note,
          desc: (p.description || '').slice(0, 50)
        });
      }
    }

    let computed = Math.max(0, Math.round(running * 100) / 100);
    if (computed < 0.01) computed = 0;
    const stored = Math.round(Number(c.credit || 0) * 100) / 100;

    if (Math.abs(stored - computed) >= 0.01) {
      mismatchCount++;
      console.log(`\n----------------------------------------------------------------`);
      console.log(`Customer: ${c.Customer} (_id: ${cid}, branch: ${c.branchId || 'HQ'})`);
      console.log(`  Stored credit  : $${stored.toFixed(2)}`);
      console.log(`  Computed credit: $${computed.toFixed(2)}  (Delta: ${(computed - stored >= 0 ? '+' : '')}${(computed - stored).toFixed(2)})`);
      console.log(`  Total payments : ${custPays.length} | Credit-affecting events: ${creditEvents.length}`);
      for (const ev of creditEvents) {
        console.log(`    ${ev.date} | ${ev.payNo} | ${ev.mode.padEnd(14)} | amt=$${ev.amount.toFixed(2)} | rem=$${ev.remaining.toFixed(2)} | delta=${(ev.delta >= 0 ? '+' : '')}${ev.delta.toFixed(2)} | run=$${ev.running.toFixed(2)} | ${ev.note}${ev.desc ? ' | ' + ev.desc : ''}`);
      }

      if (applyMode) {
        await db.collection('customer').updateOne({ _id: c._id }, { $set: { credit: computed } });
        updatedCount++;
        console.log(`  [APPLIED] Updated customer.credit -> $${computed.toFixed(2)}`);
      }
    }
  }

  console.log(`\n================================================================`);
  console.log(`Summary: ${mismatchCount} mismatched customer(s) found. ${applyMode ? `${updatedCount} updated.` : '0 modified (dry-run).'}`);
  await mongoose.disconnect();
})().catch(err => {
  console.error(err);
  process.exit(1);
});
