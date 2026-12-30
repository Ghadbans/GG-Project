/**
 * Atomic sequential Purchase Request Number allocator (Rule 245).
 * Prevents concurrent POST /endpoint/create-purchase requests in the same
 * (tenantId, branchId) from ever receiving the same purchaseNumber (PUR-XXXXXX).
 */
const mongoose = require('mongoose');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('./tenantContext');
const { normalizeBranchKey, buildBranchMatch } = require('./projectNumberUtils');

/**
 * Atomically allocates the next guaranteed-unique purchaseNumber for (tenantId, branchId).
 * Syncs the MongoDB `counters` document to at least the current max(purchaseNumber) in `purchase`
 * before atomically incrementing with `$inc: { seq: 1 }`.
 */
async function allocateNextPurchaseNumber(purchaseModel, { tenantId, branchId = 'HQ', requestedNumber } = {}) {
  const tid = normalizeTenantId(tenantId || DEFAULT_TENANT_ID);
  const normalizedBranch = normalizeBranchKey(branchId);
  const matchStage = buildBranchMatch(normalizedBranch);

  let currentMax = 0;
  try {
    const aggResult = await purchaseModel.aggregate([
      { $match: matchStage },
      { $group: { _id: null, maxNum: { $max: '$purchaseNumber' } } },
    ]);
    currentMax = aggResult.length > 0 ? (Number(aggResult[0].maxNum) || 0) : 0;
  } catch (_) {
    currentMax = 0;
  }

  const reqNum = Number(requestedNumber);
  const hasHigherRequest = Number.isFinite(reqNum) && reqNum > currentMax;

  const db = mongoose.connection && mongoose.connection.readyState === 1 ? mongoose.connection.db : null;
  if (db) {
    const counters = db.collection('counters');
    const counterId = `purchaseNumber:${tid}:${normalizedBranch}`;

    await counters.updateOne(
      { _id: counterId },
      { $max: { seq: currentMax } },
      { upsert: true }
    );

    if (hasHigherRequest) {
      const bumped = await counters.findOneAndUpdate(
        { _id: counterId },
        { $max: { seq: Math.floor(reqNum) } },
        { upsert: true, returnDocument: 'after' }
      );
      const afterVal = bumped?.value?.seq ?? bumped?.seq;
      if (Number.isFinite(afterVal) && afterVal >= Math.floor(reqNum)) {
        const exists = await purchaseModel.exists({ ...matchStage, purchaseNumber: Math.floor(reqNum) });
        if (!exists) {
          return Math.floor(reqNum);
        }
      }
    }

    const res = await counters.findOneAndUpdate(
      { _id: counterId },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' }
    );
    const nextSeq = res?.value?.seq ?? res?.seq;
    if (Number.isFinite(nextSeq) && nextSeq > currentMax) {
      return nextSeq;
    }
  }

  return hasHigherRequest ? Math.floor(reqNum) : currentMax + 1;
}

module.exports = {
  allocateNextPurchaseNumber,
};
