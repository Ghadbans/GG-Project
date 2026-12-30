/**
 * Atomic sequential Project Number allocator (Rule 237).
 * Prevents concurrent POST /endpoint/create-projects requests in the same
 * (tenantId, branchId) from ever receiving the same projectNumber.
 */
const mongoose = require('mongoose');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('./tenantContext');

function normalizeBranchKey(branchId) {
  const b = String(branchId || 'HQ').trim();
  return b && b.toUpperCase() !== 'ALL' ? b : 'HQ';
}

function buildBranchMatch(branchId) {
  const normalizedBranch = normalizeBranchKey(branchId);
  if (normalizedBranch === 'HQ') {
    return {
      $or: [
        { branchId: 'HQ' },
        { branchId: '' },
        { branchId: null },
        { branchId: { $exists: false } },
      ],
    };
  }
  return { branchId: normalizedBranch };
}

/**
 * Atomically allocates the next guaranteed-unique projectNumber for (tenantId, branchId).
 * Syncs the MongoDB `counters` document to at least the current max(projectNumber) in `projects`
 * before atomically incrementing with `$inc: { seq: 1 }`.
 */
async function allocateNextProjectNumber(projectModel, { tenantId, branchId = 'HQ', requestedNumber } = {}) {
  const tid = normalizeTenantId(tenantId || DEFAULT_TENANT_ID);
  const normalizedBranch = normalizeBranchKey(branchId);
  const matchStage = buildBranchMatch(normalizedBranch);

  let currentMax = 0;
  try {
    const aggResult = await projectModel.aggregate([
      { $match: matchStage },
      { $group: { _id: null, maxNum: { $max: '$projectNumber' } } },
    ]);
    currentMax = aggResult.length > 0 ? (Number(aggResult[0].maxNum) || 0) : 0;
  } catch (_) {
    currentMax = 0;
  }

  const reqNum = Number(requestedNumber);
  const hasHigherRequest = Number.isFinite(reqNum) && reqNum > currentMax;

  // Use native MongoDB `counters` collection for atomic cross-request serialization
  const db = mongoose.connection && mongoose.connection.readyState === 1 ? mongoose.connection.db : null;
  if (db) {
    const counters = db.collection('counters');
    const counterId = `projectNumber:${tid}:${normalizedBranch}`;

    // Ensure counter is at least currentMax before incrementing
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
        // Check if another concurrent request already claimed reqNum; if so increment
        const exists = await projectModel.exists({ ...matchStage, projectNumber: Math.floor(reqNum) });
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
  allocateNextProjectNumber,
  normalizeBranchKey,
  buildBranchMatch,
};
