const mongoose = require('mongoose');
const customerSchema = require('../model/Model');

const GENERIC_PLACEHOLDER_NAMES = new Set([
  'na',
  'n/a',
  'none',
  'null',
  'undefined',
  'individual',
  'unknown',
  '-',
  '--',
  '.',
  '..',
]);

function isMeaningfulCustomerName(val) {
  const s = (val || '').toString().trim();
  if (s.length < 2) return false;
  return !GENERIC_PLACEHOLDER_NAMES.has(s.toLowerCase());
}

/**
 * Builds a strict MongoDB customer filter (Rule 144):
 * 1. Primary match: exact ObjectId / string ID on customerName._id, customerName.id,
 *    customerId, customerName, customer._id, customer.id.
 * 2. Legacy string-only fallback: ONLY matches documents that have NO customerName._id
 *    and NO customerId (preventing cross-customer bleed when two customers share a
 *    companyName like "NA" or similar first name).
 * 3. Never matches on companyName or generic placeholders ("NA", "N/A", "-", etc.).
 *
 * @param {string|mongoose.Types.ObjectId} customerId - The customer ID or name to filter by.
 * @returns {Promise<{ $or: Array<Object> }|null>}
 */
async function buildCustomerFilter(customerId) {
  if (!customerId) return null;
  const cIdStr = customerId.toString().trim();
  if (!cIdStr || cIdStr === 'null' || cIdStr === 'undefined') return null;

  let cIdObj = null;
  try {
    if (mongoose.Types.ObjectId.isValid(cIdStr)) {
      cIdObj = new mongoose.Types.ObjectId(cIdStr);
    }
  } catch (e) {}

  const possibleIds = [cIdStr];
  if (cIdObj) possibleIds.push(cIdObj);

  const orConditions = [
    { 'customerName._id': { $in: possibleIds } },
    { 'customerName.id': { $in: possibleIds } },
    { 'customerId': { $in: possibleIds } },
    { 'customerName': { $in: possibleIds } },
    { 'customer._id': { $in: possibleIds } },
    { 'customer.id': { $in: possibleIds } }
  ];

  try {
    let custDoc = null;
    if (cIdObj) {
      custDoc = await customerSchema.findById(cIdObj).select('Customer customerName customerFullName').lean();
    }
    if (!custDoc && !cIdObj && isMeaningfulCustomerName(cIdStr)) {
      custDoc = await customerSchema.findOne({
        $or: [
          { Customer: cIdStr },
          { customerName: cIdStr },
          { customerFullName: cIdStr }
        ]
      }).select('Customer customerName customerFullName').lean();
      if (custDoc && custDoc._id) {
        const resolvedIds = [String(custDoc._id), custDoc._id];
        orConditions.push(
          { 'customerName._id': { $in: resolvedIds } },
          { 'customerName.id': { $in: resolvedIds } },
          { 'customerId': { $in: resolvedIds } }
        );
      }
    }

    const nameList = [];
    if (custDoc) {
      if (isMeaningfulCustomerName(custDoc.Customer)) nameList.push(custDoc.Customer);
      if (isMeaningfulCustomerName(custDoc.customerName)) nameList.push(custDoc.customerName);
      if (isMeaningfulCustomerName(custDoc.customerFullName)) nameList.push(custDoc.customerFullName);
    } else if (!cIdObj && isMeaningfulCustomerName(cIdStr)) {
      nameList.push(cIdStr);
    }

    const uniqueNames = Array.from(new Set(nameList.map(n => n.toString().trim()).filter(isMeaningfulCustomerName)));

    // Legacy name fallback ONLY applies when the document has NO customerName._id and NO customerId
    if (uniqueNames.length > 0) {
      const noExplicitIdGuard = {
        $and: [
          { $or: [{ 'customerName._id': { $exists: false } }, { 'customerName._id': null }, { 'customerName._id': '' }] },
          { $or: [{ customerId: { $exists: false } }, { customerId: null }, { customerId: '' }] }
        ]
      };

      const legacyNameMatches = [];
      for (const name of uniqueNames) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const exactRegex = new RegExp(`^${escaped}$`, 'i');
        legacyNameMatches.push(
          { customerName: exactRegex },
          { 'customerName.Customer': exactRegex },
          { 'customerName.customerName': exactRegex },
          { 'customerName.customerFullName': exactRegex },
          { 'customer.Customer': exactRegex },
          { 'customer.customerName': exactRegex },
          { customer: exactRegex },
          { Customer: exactRegex }
        );
      }

      orConditions.push({
        $and: [noExplicitIdGuard, { $or: legacyNameMatches }]
      });
    }
  } catch (err) {
    console.error('Error in buildCustomerFilter:', err);
  }

  return { $or: orConditions };
}

/**
 * Safely attaches a customer filter to an existing MongoDB filter object.
 * Preserves branchId, status, and existing $or or $and clauses.
 *
 * @param {Object} filter - The query filter object to mutate.
 * @param {Object} customerFilter - The filter returned by buildCustomerFilter.
 * @returns {Object} The updated filter object.
 */
function applyCustomerFilter(filter, customerFilter) {
  if (!customerFilter || !customerFilter.$or || customerFilter.$or.length === 0) {
    return filter;
  }
  if (filter.$or) {
    const existingOr = filter.$or;
    delete filter.$or;
    if (filter.$and) {
      filter.$and.push({ $or: existingOr }, customerFilter);
    } else {
      filter.$and = [{ $or: existingOr }, customerFilter];
    }
  } else if (filter.$and) {
    filter.$and.push(customerFilter);
  } else {
    filter.$or = customerFilter.$or;
  }
  return filter;
}

module.exports = {
  buildCustomerFilter,
  applyCustomerFilter
};
