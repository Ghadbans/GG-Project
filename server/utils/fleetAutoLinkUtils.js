/**
 * Canonical Fleet <-> Maintenance Auto-Link Helper (Rule 255)
 *
 * Strict matching rules (zero false positives):
 * 1. Plate #: uppercase, strip all non-alphanumeric chars; valid only if length >= 4 and contains at least one digit.
 *    Matches against Maintenance Order's `serialNo`, `plateNumber`, `fleetPlateNumber`, or `itemDescriptionInfo`
 *    with alphanumeric boundaries so partial substrings never falsely match.
 * 2. Chassis # / VIN: uppercase, strip all non-alphanumeric chars; valid ONLY if length >= 6 AND contains at least
 *    one digit (so accidental words like "WHITE", "BLACK", "N/A" never match).
 *    Matches against Maintenance Order's `serialNo` or `itemDescriptionInfo`.
 * 3. Respects existing links (`fleetId` already set is never overwritten) and explicit manual unlinks
 *    (`fleetUnlinkedIds` containing `fleet._id` is never auto-relinked).
 */

function normalizeIdentifier(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function isValidPlateIdentifier(raw) {
  const clean = normalizeIdentifier(raw);
  return clean.length >= 4 && /\d/.test(clean);
}

function isValidChassisIdentifier(raw) {
  const clean = normalizeIdentifier(raw);
  return clean.length >= 6 && /\d/.test(clean);
}

function escapeRegexChar(ch) {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a case-insensitive boundary-safe regex that matches an identifier even when
 * separated by spaces, dashes, dots, underscores, or slashes (e.g., "1857AW05" matches "1857 AW 05" or "1857-AW-05"),
 * while refusing partial matches inside longer alphanumeric tokens.
 */
function buildBoundaryFlexibleRegex(cleanId) {
  if (!cleanId) return null;
  const flex = cleanId.split('').map(escapeRegexChar).join('[\\s\\-_./]*');
  return new RegExp(`(^|[^A-Za-z0-9])${flex}($|[^A-Za-z0-9])`, 'i');
}

/**
 * Builds the strict MongoDB query to find unlinked Maintenance Orders matching a Fleet vehicle.
 * Returns null if the vehicle has neither a valid Plate # nor a valid Chassis # / VIN.
 */
function buildVehicleAutoLinkMatchQuery(fleet, extraBranchFilter = null) {
  if (!fleet || !fleet._id) return null;

  const cleanPlate = normalizeIdentifier(fleet.plateNumber);
  const cleanChassis = normalizeIdentifier(fleet.chassisNumber);

  const plateValid = isValidPlateIdentifier(cleanPlate);
  const chassisValid = isValidChassisIdentifier(cleanChassis) && cleanChassis !== cleanPlate;

  if (!plateValid && !chassisValid) return null;

  const fieldOrConditions = [];

  if (plateValid) {
    const plateRegex = buildBoundaryFlexibleRegex(cleanPlate);
    fieldOrConditions.push(
      { serialNo: { $regex: plateRegex } },
      { plateNumber: { $regex: plateRegex } },
      { fleetPlateNumber: { $regex: plateRegex } },
      { itemDescriptionInfo: { $regex: plateRegex } }
    );
  }

  if (chassisValid) {
    const chassisRegex = buildBoundaryFlexibleRegex(cleanChassis);
    fieldOrConditions.push(
      { serialNo: { $regex: chassisRegex } },
      { itemDescriptionInfo: { $regex: chassisRegex } }
    );
  }

  const andClauses = [
    { $or: [{ fleetId: null }, { fleetId: { $exists: false } }] },
    { fleetUnlinkedIds: { $nin: [fleet._id] } },
    { $or: fieldOrConditions }
  ];

  // Scope to vehicle's branch when present (HQ includes legacy blank/null/missing branchId)
  if (extraBranchFilter && Object.keys(extraBranchFilter).length > 0) {
    andClauses.push(extraBranchFilter);
  } else if (fleet.branchId && fleet.branchId !== 'ALL') {
    if (fleet.branchId === 'HQ') {
      andClauses.push({
        $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }]
      });
    } else {
      andClauses.push({ branchId: fleet.branchId });
    }
  }

  return { $and: andClauses };
}

/**
 * Tests in-memory whether a Maintenance Order document matches a Fleet vehicle under the strict rules.
 */
function doesMaintenanceMatchVehicle(maintDoc, fleet) {
  if (!maintDoc || !fleet) return false;

  // Respect explicit manual unlinks
  if (Array.isArray(maintDoc.fleetUnlinkedIds) && fleet._id) {
    const targetId = String(fleet._id);
    if (maintDoc.fleetUnlinkedIds.some((uid) => String(uid) === targetId)) {
      return false;
    }
  }

  const candidateTexts = [
    maintDoc.serialNo,
    maintDoc.plateNumber,
    maintDoc.fleetPlateNumber,
    maintDoc.itemDescriptionInfo
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);

  if (candidateTexts.length === 0) return false;

  const cleanPlate = normalizeIdentifier(fleet.plateNumber);
  if (isValidPlateIdentifier(cleanPlate)) {
    const plateRegex = buildBoundaryFlexibleRegex(cleanPlate);
    if (candidateTexts.some((txt) => plateRegex.test(txt))) {
      return true;
    }
  }

  const cleanChassis = normalizeIdentifier(fleet.chassisNumber);
  if (isValidChassisIdentifier(cleanChassis) && cleanChassis !== cleanPlate) {
    const chassisRegex = buildBoundaryFlexibleRegex(cleanChassis);
    const chassisCandidates = [maintDoc.serialNo, maintDoc.itemDescriptionInfo]
      .map((v) => String(v || '').trim())
      .filter(Boolean);
    if (chassisCandidates.some((txt) => chassisRegex.test(txt))) {
      return true;
    }
  }

  return false;
}

/**
 * Finds a single unambiguous Fleet vehicle for a Maintenance Order (used on create/update).
 * Returns the matched Fleet doc or null (never guesses if 0 or >1 vehicles match).
 */
async function findMatchingFleetForMaintenance(FleetModel, maintDoc, branchId) {
  if (!FleetModel || !maintDoc) return null;
  if (maintDoc.fleetId) return null; // Never overwrite existing link

  const hasSearchableText = Boolean(
    String(maintDoc.serialNo || '').trim() ||
    String(maintDoc.plateNumber || '').trim() ||
    String(maintDoc.fleetPlateNumber || '').trim() ||
    String(maintDoc.itemDescriptionInfo || '').trim()
  );
  if (!hasSearchableText) return null;

  const resolvedBranch = branchId || maintDoc.branchId || 'HQ';
  const branchQuery = resolvedBranch === 'HQ'
    ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
    : (resolvedBranch !== 'ALL' ? { branchId: resolvedBranch } : {});

  const fleets = await FleetModel.find(branchQuery)
    .select('_id carMake carModel plateNumber chassisNumber branchId')
    .lean();

  const matches = fleets.filter((f) => doesMaintenanceMatchVehicle(maintDoc, f));
  if (matches.length !== 1) return null; // Strict: only auto-link when unambiguous

  return matches[0];
}

/**
 * Normalizes accidental O/o typo in numeric strings (e.g., "O.4" -> 0.4) for maintenance items.
 */
function parseCanonicalNumericBackend(raw, fallback = 0) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : fallback;
  const trimmed = String(raw).trim();
  if (!trimmed) return fallback;
  const normalized = /^[+-]?[0-9Oo]*[.,]?[0-9Oo]+$/.test(trimmed)
    ? trimmed.replace(/[Oo]/g, '0').replace(/,/g, '.')
    : trimmed;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Sanitizes maintenance line items on save so accidental "O.4" typos are normalized to numeric 0.4
 * and never silently zero out itemAmount.
 */
function sanitizeMaintenanceItemsNumeric(items) {
  if (!Array.isArray(items)) return items;
  return items.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const rawQty = item.itemQty;
    const hadQtyTypo = typeof rawQty === 'string' && /[Oo]/.test(rawQty) && /^[+-]?[0-9Oo]*[.,]?[0-9Oo]+$/.test(rawQty.trim());
    if (!hadQtyTypo) return item;

    const qty = Math.max(0, parseCanonicalNumericBackend(rawQty, 0));
    const rate = parseCanonicalNumericBackend(item.itemRate, 0);
    const cost = parseCanonicalNumericBackend(item.itemCost, 0);
    const discPct = parseCanonicalNumericBackend(item.itemDiscount, 0);
    const totalAmount = Math.round(qty * rate * 100) / 100;
    const totalCost = Math.round(qty * cost * 100) / 100;
    const discount = totalAmount * discPct;
    const percentage = discount / 100;
    const itemAmount = Math.round((totalAmount - percentage) * 100) / 100;
    return {
      ...item,
      itemQty: qty,
      totalAmount,
      totalCost,
      discount,
      percentage,
      itemAmount
    };
  });
}

module.exports = {
  normalizeIdentifier,
  isValidPlateIdentifier,
  isValidChassisIdentifier,
  buildBoundaryFlexibleRegex,
  buildVehicleAutoLinkMatchQuery,
  doesMaintenanceMatchVehicle,
  findMatchingFleetForMaintenance,
  parseCanonicalNumericBackend,
  sanitizeMaintenanceItemsNumeric
};
