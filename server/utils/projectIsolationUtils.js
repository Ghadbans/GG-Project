/**
 * Rule 180 — Strict 1-to-1 Project Isolation Helpers (`projectId` / `P-000XXX`)
 *
 * Guarantees:
 * 1. Never matches Purchase Orders by stripping `P-` and comparing bare numeric suffixes
 *    (e.g. `P-000159` NEVER matches `PUR-000159` or `purchaseNumber: 159`).
 * 2. Never matches across projects by `customerName` or partial `projectName` substrings.
 * 3. When a document already carries a valid 24-hex `projectId` (`projectName._id`,
 *    `accountNameInfo._id`, `reference._id`, `POID`), it MUST match the requested `projectId`
 *    (or its linked `purchaseIds`) — fallback name/`P-000XXX` matching applies ONLY to
 *    legacy documents that have no explicit project ObjectId.
 */

const { toSafeObjectId, cleanParamString } = require('./objectIdUtils');

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildMissingFieldCondition(fieldPath, isObjectIdField = false) {
  const clauses = [
    { [fieldPath]: { $exists: false } },
    { [fieldPath]: null }
  ];
  // Never emit `{ [fieldPath]: '' }` against a Mongoose Schema.Types.ObjectId path (causes CastError HTTP 500)
  if (!isObjectIdField) {
    clauses.push({ [fieldPath]: '' });
  }
  return { $or: clauses };
}

/**
 * Builds an anchored exact `P-000XXX` / `P-XXX` regex that ALWAYS requires the `P-` prefix
 * (never matches `PUR-000159`, `IP-000159`, or bare `159`).
 */
function buildExactProjectCodeRegex(projectNumber) {
  const pNum = Number(projectNumber);
  if (!Number.isFinite(pNum) || pNum <= 0) return null;
  return new RegExp(`(^|[^A-Za-z0-9])P-0*${pNum}(?![0-9])`, 'i');
}

/**
 * Rule 240: Extracts all normalized integer purchase numbers from any text containing
 * `PUR-00159`, `PUR-000159`, `PUR-159`, etc. (strips leading zeros).
 */
function extractNormalizedPurNumbers(text) {
  const str = String(text || '');
  if (!str) return [];
  const nums = new Set();
  const re = /(?:^|[^A-Za-z0-9])PUR-0*([1-9][0-9]*)(?![0-9])/gi;
  let m;
  while ((m = re.exec(str)) !== null) {
    const n = parseInt(m[1], 10);
    if (Number.isFinite(n) && n > 0) nums.add(n);
  }
  return [...nums];
}

/**
 * Strict filter for GET /endpoint/purchase when scoped to a project.
 */
function buildStrictPurchaseProjectFilter({ projectId, projectName, projectNumber, purchaseNumbers }) {
  const cleanProjectId = cleanParamString(projectId);
  const cleanProjectName = cleanParamString(projectName);
  const cleanProjectNumber = cleanParamString(projectNumber);

  const orConditions = [];
  if (cleanProjectId) {
    const objectId = toSafeObjectId(cleanProjectId);
    const pIds = objectId ? [cleanProjectId, objectId] : [cleanProjectId];
    if (objectId) {
      orConditions.push({ 'projectId': objectId });
    }
    orConditions.push(
      { 'projectName._id': { $in: pIds } },
      { 'ReferenceName2': { $in: pIds } },
      { 'projectName': { $in: pIds } }
    );
  }

  // Legacy fallback: ONLY for documents with no explicit conflicting `projectId` / `projectName._id`
  const legacyNoIdGuard = cleanProjectId
    ? { $and: [buildMissingFieldCondition('projectId', true), buildMissingFieldCondition('projectName._id')] }
    : null;

  // Rule 240: Normalized PUR-XXXXX purchaseNumber lookup (strips leading zeros: PUR-00159 == PUR-000159)
  const purNums = Array.isArray(purchaseNumbers)
    ? purchaseNumbers.map((v) => parseInt(v, 10)).filter((n) => Number.isFinite(n) && n > 0)
    : String(purchaseNumbers || '')
        .split(',')
        .map((v) => parseInt(String(v).replace(/^PUR-0*/i, ''), 10))
        .filter((n) => Number.isFinite(n) && n > 0);
  if (purNums.length > 0) {
    const purNumCond = { purchaseNumber: { $in: [...new Set(purNums)] } };
    orConditions.push(legacyNoIdGuard ? { $and: [legacyNoIdGuard, purNumCond] } : purNumCond);
  }

  if (cleanProjectNumber) {
    const pNum = Number(cleanProjectNumber);
    if (Number.isFinite(pNum) && pNum > 0) {
      const codeCond = {
        $or: [
          { 'ReferenceName': 'P-' + String(pNum).padStart(6, '0') },
          { 'ReferenceName': 'P-' + pNum }
        ]
      };
      orConditions.push(legacyNoIdGuard ? { $and: [legacyNoIdGuard, codeCond] } : codeCond);
    }
  }

  if (cleanProjectName) {
    const exactNameRe = new RegExp('^' + escapeRegex(cleanProjectName) + '$', 'i');
    const containsNameRe = new RegExp(`(^|[\\s,|;:-])${escapeRegex(cleanProjectName)}($|[\\s,|;:-])`, 'i');
    const nameCond = {
      $or: [
        { 'projectName.projectName': exactNameRe },
        { 'projectName.name': exactNameRe },
        { 'projectName': exactNameRe },
        { 'ReferenceName': exactNameRe },
        { 'ReferenceName': containsNameRe },
        { 'estimateSubject': exactNameRe },
        { 'estimateSubject': containsNameRe },
        { 'description': exactNameRe }
      ]
    };
    orConditions.push(legacyNoIdGuard ? { $and: [legacyNoIdGuard, nameCond] } : nameCond);
  }

  return orConditions.length > 0 ? { $or: orConditions } : null;
}

/**
 * Strict filter for GET /endpoint/expense when scoped to a project.
 */
function buildStrictExpenseProjectFilter({ projectId, projectName }) {
  const cleanProjectId = cleanParamString(projectId);
  const cleanProjectName = cleanParamString(projectName);

  const orConditions = [];
  if (cleanProjectId) {
    const objectId = toSafeObjectId(cleanProjectId);
    const pIds = objectId ? [cleanProjectId, objectId] : [cleanProjectId];
    orConditions.push(
      { 'accountNameInfo._id': { $in: pIds } },
      { 'accountNameInfo': { $in: pIds } }
    );
  }

  if (cleanProjectName) {
    const exactNameRe = new RegExp('^' + escapeRegex(cleanProjectName) + '$', 'i');
    const nameCond = {
      $or: [
        { 'accountNameInfo.name': exactNameRe },
        { 'accountName': exactNameRe }
      ]
    };
    if (cleanProjectId) {
      orConditions.push({ $and: [buildMissingFieldCondition('accountNameInfo._id'), nameCond] });
    } else {
      orConditions.push(nameCond);
    }
  }

  return orConditions.length > 0 ? { $or: orConditions } : null;
}

/**
 * Pure helper to verify whether a single Purchase document belongs to a target Project.
 * Used both in server-side verification and regression tests.
 */
function purchaseBelongsToProject(po, { projectId, projectName, projectNumber }) {
  if (!po) return false;
  const targetId = cleanParamString(projectId);
  const targetName = cleanParamString(projectName).toLowerCase();
  const targetNum = Number(projectNumber);

  const poProjId = cleanParamString(
    typeof po.projectName === 'object' && po.projectName !== null
      ? po.projectName._id
      : (typeof po.projectName === 'string' && /^[a-f0-9]{24}$/i.test(po.projectName.trim()) ? po.projectName : '')
  );

  // If PO carries an explicit project ObjectId, it MUST match targetId (never cross-match by name/number)
  if (poProjId && /^[a-f0-9]{24}$/i.test(poProjId) && targetId) {
    return poProjId === targetId;
  }

  const ref2 = cleanParamString(typeof po.ReferenceName2 === 'object' && po.ReferenceName2 !== null ? po.ReferenceName2._id : po.ReferenceName2);
  if (targetId && ref2 && ref2 === targetId) return true;

  // Legacy PO with no explicit project ObjectId: allow exact P-000XXX or exact projectName (NEVER bare purchaseNumber === projectNumber)
  const refName = cleanParamString(po.ReferenceName);
  if (Number.isFinite(targetNum) && targetNum > 0 && refName) {
    const padded = 'P-' + String(targetNum).padStart(6, '0');
    const unpadded = 'P-' + targetNum;
    if (refName.toUpperCase() === padded || refName.toUpperCase() === unpadded) return true;
  }

  const poProjName = cleanParamString(
    typeof po.projectName === 'object' && po.projectName !== null
      ? (po.projectName.projectName || po.projectName.name)
      : (typeof po.projectName === 'string' ? po.projectName : '')
  ).toLowerCase();
  if (targetName && poProjName && poProjName === targetName) return true;

  return false;
}

/**
 * Pure helper to verify whether a Daily Expense document belongs to a target Project.
 */
function expenseBelongsToProject(exp, { projectId, projectName }) {
  if (!exp) return false;
  const targetId = cleanParamString(projectId);
  const targetName = cleanParamString(projectName).toLowerCase();

  const expProjId = cleanParamString(
    typeof exp.accountNameInfo === 'object' && exp.accountNameInfo !== null
      ? exp.accountNameInfo._id
      : (typeof exp.accountNameInfo === 'string' && /^[a-f0-9]{24}$/i.test(exp.accountNameInfo.trim()) ? exp.accountNameInfo : '')
  );

  if (expProjId && /^[a-f0-9]{24}$/i.test(expProjId) && targetId) {
    return expProjId === targetId;
  }

  const expProjName = cleanParamString(
    typeof exp.accountNameInfo === 'object' && exp.accountNameInfo !== null
      ? exp.accountNameInfo.name
      : ''
  ).toLowerCase();
  if (targetName && expProjName && expProjName === targetName) return true;

  return false;
}

module.exports = {
  buildExactProjectCodeRegex,
  buildMissingFieldCondition,
  extractNormalizedPurNumbers,
  buildStrictPurchaseProjectFilter,
  buildStrictExpenseProjectFilter,
  purchaseBelongsToProject,
  expenseBelongsToProject
};
