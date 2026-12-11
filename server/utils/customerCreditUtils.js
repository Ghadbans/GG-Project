const mongoose = require('mongoose');
const paymentSchema = require('../model/paymentSchema');
const customerSchema = require('../model/Model');

/**
 * Safely extracts a valid 24-hex ObjectId string from any customer reference format.
 */
function extractCustomerId(customerRef) {
  if (!customerRef) return null;
  let raw = null;
  if (typeof customerRef === 'string') {
    raw = customerRef.trim();
  } else if (customerRef instanceof mongoose.Types.ObjectId) {
    raw = String(customerRef);
  } else if (typeof customerRef === 'object') {
    raw = customerRef._id || customerRef.id || customerRef.customerId || null;
    if (raw) raw = String(raw).trim();
  }
  if (!raw || !mongoose.Types.ObjectId.isValid(raw)) return null;
  return raw;
}

/**
 * Canonical Rule 125 / Rule 144 customer credit formula.
 * Computes unapplied credit balance strictly from a customer's payment records:
 * - Skips Voided payments
 * - Subtracts Refunds with reason === 'Customer Credit'
 * - Adds Credit deposits (modes === 'Credit')
 * - Subtracts Credit-Account applications (modes === 'Credit-Account')
 * - Adds remaining excess when excessAction !== 'Return'
 * - Rounds to 2 decimals and snaps IEEE-754 dust (< 0.01) to 0
 */
function computeCustomerCreditFromPayments(payments) {
  let calc = 0;
  for (const row of payments || []) {
    if (!row || row.status === 'Voided') continue;
    if (row.transactionType === 'Refund') {
      if (row.reason === 'Customer Credit') {
        calc -= Number(row.amount || 0);
      }
    } else if (row.modes === 'Credit') {
      const creditVal = (row.remaining !== undefined && row.remaining !== null) ? Number(row.remaining) : Number(row.amount || 0);
      if (creditVal > 0) calc += creditVal;
    } else if (row.modes === 'Credit-Account') {
      calc -= Number(row.amount || 0);
    } else if (Number(row.remaining || 0) > 0) {
      // Rule 160: `remaining` is already net of returnUSD/returnFC; credit any unreturned excess
      // even when excessAction === 'Return' (partial change return).
      calc += Number(row.remaining || 0);
    }
  }
  calc = Math.max(0, Math.round(calc * 100) / 100);
  return calc < 0.01 ? 0 : calc;
}

/**
 * Strictly queries payments belonging to `customerId` (by ObjectId/string ID only —
 * never loose name or companyName matching) and updates `customer.credit` atomically.
 */
async function recalculateAndSyncCustomerCredit(customerId) {
  const cIdStr = extractCustomerId(customerId);
  if (!cIdStr) return null;

  try {
    const cIdObj = new mongoose.Types.ObjectId(cIdStr);
    const possibleIds = [cIdStr, cIdObj];

    const payments = await paymentSchema
      .find({
        $or: [
          { 'customerName._id': { $in: possibleIds } },
          { 'customerName.id': { $in: possibleIds } },
          { customerId: { $in: possibleIds } },
          { customerName: { $in: possibleIds } },
        ],
      })
      .select('modes status transactionType reason excessAction amount remaining returnUSD returnFC')
      .lean();

    const credit = computeCustomerCreditFromPayments(payments);
    await customerSchema.updateOne({ _id: cIdObj }, { $set: { credit } });
    return { customerId: cIdStr, credit, paymentCount: payments.length };
  } catch (err) {
    console.warn('recalculateAndSyncCustomerCredit non-fatal error:', err.message);
    return null;
  }
}

module.exports = {
  extractCustomerId,
  computeCustomerCreditFromPayments,
  recalculateAndSyncCustomerCredit,
};
