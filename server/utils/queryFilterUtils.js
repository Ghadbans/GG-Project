/**
 * Shared Backend DataGrid Filter & Date-Search Utility (Rule 256 / Rule 257)
 *
 * Unifies column FILTERS (`contains`, `equals`, `startsWith`, `endsWith`, `isAnyOf`, `isEmpty`,
 * `isNotEmpty`, `>`, `>=`, `<`, `<=`, `!=`) AND SEARCH bar date matching (`2027`, `01/2027`,
 * `2027-01`, `15/01/2027`, `2027-01-15`) across all server-paginated `-Information` routes.
 *
 * Rule 257 Safety Guarantees:
 * - NEVER emits `$regex` / `$options` directly on a Mongoose `Date` SchemaType path (avoids
 *   `Error: Can't use $options with Date.` HTTP 500 during `Query.prototype.cast()`).
 * - Always wraps `$dateToString` inside a strict `{ $eq: [{ $type: '$field' }, 'date'] }` `$cond`
 *   guard with `onNull: ''` so legacy strings, `""`, `null`, or malformed values never throw 500.
 * - Supports `isAnyOf` with both array and comma-separated `filterValue`.
 */

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parses a user-entered date string into a UTC [start, end) range when it represents:
 * - Full 4-digit year: "2027"
 * - Month/Year: "01/2027", "1/2027", "01-2027", "2027-01", "2027/01"
 * - Full calendar date: "15/01/2027", "15-01-2027", "2027-01-15", "2027/01/15"
 * Returns { start: Date, end: Date, kind: 'year'|'month'|'day' } or null.
 */
function parseDateRangeToken(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;

  // 1. Exact 4-digit year (1990..2099)
  const yearMatch = s.match(/^(19\d{2}|20\d{2})$/);
  if (yearMatch) {
    const y = Number(yearMatch[1]);
    return {
      start: new Date(Date.UTC(y, 0, 1, 0, 0, 0, 0)),
      end: new Date(Date.UTC(y + 1, 0, 1, 0, 0, 0, 0)),
      kind: 'year'
    };
  }

  // 2. YYYY-MM or YYYY/MM
  const ymMatch = s.match(/^(19\d{2}|20\d{2})[-/](0?[1-9]|1[0-2])$/);
  if (ymMatch) {
    const y = Number(ymMatch[1]);
    const m = Number(ymMatch[2]) - 1;
    return {
      start: new Date(Date.UTC(y, m, 1, 0, 0, 0, 0)),
      end: new Date(Date.UTC(y, m + 1, 1, 0, 0, 0, 0)),
      kind: 'month'
    };
  }

  // 3. MM/YYYY or MM-YYYY
  const myMatch = s.match(/^(0?[1-9]|1[0-2])[-/](19\d{2}|20\d{2})$/);
  if (myMatch) {
    const m = Number(myMatch[1]) - 1;
    const y = Number(myMatch[2]);
    return {
      start: new Date(Date.UTC(y, m, 1, 0, 0, 0, 0)),
      end: new Date(Date.UTC(y, m + 1, 1, 0, 0, 0, 0)),
      kind: 'month'
    };
  }

  // 4. YYYY-MM-DD or YYYY/MM/DD
  const ymdMatch = s.match(/^(19\d{2}|20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])$/);
  if (ymdMatch) {
    const y = Number(ymdMatch[1]);
    const m = Number(ymdMatch[2]) - 1;
    const d = Number(ymdMatch[3]);
    return {
      start: new Date(Date.UTC(y, m, d, 0, 0, 0, 0)),
      end: new Date(Date.UTC(y, m, d + 1, 0, 0, 0, 0)),
      kind: 'day'
    };
  }

  // 5. DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = s.match(/^(0?[1-9]|[12]\d|3[01])[-/](0?[1-9]|1[0-2])[-/](19\d{2}|20\d{2})$/);
  if (dmyMatch) {
    const d = Number(dmyMatch[1]);
    const m = Number(dmyMatch[2]) - 1;
    const y = Number(dmyMatch[3]);
    return {
      start: new Date(Date.UTC(y, m, d, 0, 0, 0, 0)),
      end: new Date(Date.UTC(y, m, d + 1, 0, 0, 0, 0)),
      kind: 'day'
    };
  }

  return null;
}

/**
 * Builds a Mongoose-cast-safe MongoDB condition matching a date field (BSON Date OR legacy string)
 * against a date-like query.
 * - Uses fast index-friendly `$gte`/`$lt` range for BSON Dates when `rawValue` is a Year, Month/Year, or Full Date,
 *   paired with an `$expr` string-only regex fallback (NEVER direct `$regex` on a Mongoose Date path).
 * - Uses strictly type-guarded `$expr` + `$dateToString` (`%d/%m/%Y` & `%Y-%m-%d`) for partial date substrings,
 *   safely handling `null`, `""`, legacy strings, and non-Date values without ever throwing HTTP 500.
 */
function buildSingleDateCondition(dateField, rawValue, operator = 'contains') {
  const s = String(rawValue || '').trim();
  if (!dateField || !s) return null;

  const op = String(operator || 'contains').trim().toLowerCase();
  const range = parseDateRangeToken(s);

  if (range) {
    if (op === '>' || op === 'after') {
      return { [dateField]: { $gte: range.end } };
    }
    if (op === '>=' || op === 'onafter') {
      return { [dateField]: { $gte: range.start } };
    }
    if (op === '<' || op === 'before') {
      return { [dateField]: { $lt: range.start } };
    }
    if (op === '<=' || op === 'onbefore') {
      return { [dateField]: { $lt: range.end } };
    }
    if (op === '!=' || op === 'not' || op === 'doesnotcontain') {
      return { $or: [{ [dateField]: { $lt: range.start } }, { [dateField]: { $gte: range.end } }] };
    }
    // contains / equals / is / isAnyOf / startsWith / endsWith:
    // Match BSON Date range AND legacy string-stored dates safely via $expr (avoids Mongoose "Can't use $options with Date.")
    const escaped = escapeRegex(s);
    return {
      $or: [
        { [dateField]: { $gte: range.start, $lt: range.end } },
        {
          $expr: {
            $and: [
              { $eq: [{ $type: `$${dateField}` }, 'string'] },
              {
                $regexMatch: {
                  input: `$${dateField}`,
                  regex: escaped,
                  options: 'i'
                }
              }
            ]
          }
        }
      ]
    };
  }

  // Partial date string (e.g. "31/12", "12/20", "202") — strictly type-guarded $expr + $dateToString
  const escaped = escapeRegex(s);
  const pattern =
    op === 'startswith' ? `^${escaped}` :
    op === 'endswith' ? `${escaped}$` :
    (op === 'equals' || op === '=' || op === 'is') ? `^${escaped}$` :
    escaped;

  const dateToStringMatch = (fmt) => ({
    $regexMatch: {
      input: {
        $cond: [
          { $eq: [{ $type: `$${dateField}` }, 'date'] },
          { $dateToString: { format: fmt, date: `$${dateField}`, onNull: '' } },
          {
            $cond: [
              { $eq: [{ $type: `$${dateField}` }, 'string'] },
              `$${dateField}`,
              ''
            ]
          }
        ]
      },
      regex: pattern,
      options: 'i'
    }
  });

  const exprCond = {
    $expr: {
      $or: [
        dateToStringMatch('%d/%m/%Y'),
        dateToStringMatch('%Y-%m-%d')
      ]
    }
  };

  if (op === '!=' || op === 'not' || op === 'doesnotcontain') {
    return { $nor: [exprCond] };
  }
  return exprCond;
}

/**
 * Builds an array of `$or` date conditions for the SEARCH bar when `search` is a date-like token
 * (e.g. "2027", "01/2027", "2027-01", "15/01/2027"). Returns [] for non-date text searches so
 * normal keyword searches stay fast and unaffected.
 */
function buildSearchDateConditions(dateFields, rawSearch) {
  const s = String(rawSearch || '').trim();
  if (!s) return [];
  const fields = Array.isArray(dateFields) ? dateFields : [dateFields];
  const range = parseDateRangeToken(s);
  if (!range) return [];

  const conds = [];
  for (const field of fields) {
    if (!field) continue;
    const c = buildSingleDateCondition(field, s, 'contains');
    if (c) conds.push(c);
  }
  return conds;
}

/**
 * Parses `isAnyOf` values from an array or comma-separated string into clean non-empty tokens.
 */
function parseAnyOfValues(rawVal) {
  if (Array.isArray(rawVal)) {
    return rawVal.map((v) => String(v ?? '').trim()).filter(Boolean);
  }
  return String(rawVal ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

/**
 * Builds a MongoDB query condition for MUI DataGrid column FILTERS
 * (`filterField`, `filterOperator`, `filterValue`).
 *
 * @param {Object} opts
 * @param {string} opts.filterField - UI column field name from MUI DataGrid
 * @param {string} [opts.filterOperator='contains'] - MUI DataGrid operator
 * @param {string|string[]} opts.filterValue - User filter value (string or array for isAnyOf)
 * @param {Object} [opts.fieldMap={}] - Map of UI column field -> MongoDB path (string or string[])
 * @param {string[]} [opts.dateFields=[]] - UI field names OR MongoDB paths treated as dates
 * @param {string[]} [opts.numericFields=[]] - UI field names OR MongoDB paths treated as numbers
 */
function buildColumnFilterCondition({
  filterField,
  filterOperator = 'contains',
  filterValue,
  fieldMap = {},
  dateFields = [],
  numericFields = []
} = {}) {
  const field = String(filterField || '').trim();
  if (!field) return null;

  const op = String(filterOperator || 'contains').trim().toLowerCase();
  const mapped = fieldMap[field] || field;
  const targetPaths = Array.isArray(mapped) ? mapped : [mapped];

  const dateSet = new Set(dateFields);
  const numSet = new Set(numericFields);
  const isDate =
    dateSet.has(field) ||
    targetPaths.some((p) => dateSet.has(p)) ||
    /date/i.test(field);
  const isNumeric = !isDate && (numSet.has(field) || targetPaths.some((p) => numSet.has(p)));

  if (op === 'isempty') {
    const emptyOr = [];
    for (const p of targetPaths) {
      emptyOr.push({ [p]: null }, { [p]: { $exists: false } });
      if (!isDate && !isNumeric) {
        emptyOr.push({ [p]: '' });
      }
    }
    return { $or: emptyOr };
  }

  if (op === 'isnotempty') {
    return {
      $or: targetPaths.map((p) => (
        isDate || isNumeric
          ? { [p]: { $exists: true, $ne: null } }
          : { [p]: { $exists: true, $nin: [null, ''] } }
      ))
    };
  }

  // Handle `isAnyOf` (array or comma-separated list of values)
  if (op === 'isanyof') {
    const tokens = parseAnyOfValues(filterValue);
    if (tokens.length === 0) return null;
    const perTokenConds = tokens
      .map((tok) => buildColumnFilterCondition({
        filterField: field,
        filterOperator: isDate ? 'contains' : 'equals',
        filterValue: tok,
        fieldMap,
        dateFields,
        numericFields
      }))
      .filter(Boolean);
    if (perTokenConds.length === 0) return null;
    return perTokenConds.length === 1 ? perTokenConds[0] : { $or: perTokenConds };
  }

  const rawVal = Array.isArray(filterValue)
    ? filterValue.map((v) => String(v ?? '').trim()).filter(Boolean).join(',')
    : (filterValue !== undefined && filterValue !== null ? String(filterValue).trim() : '');
  if (!rawVal) return null;

  if (isDate) {
    const conds = targetPaths
      .map((p) => buildSingleDateCondition(p, rawVal, op))
      .filter(Boolean);
    if (conds.length === 0) return null;
    return conds.length === 1 ? conds[0] : { $or: conds };
  }

  const cleanedNumStr = rawVal.replace(/[$,\s]/g, '').replace(/^[A-Za-z]+-?0*(\d+)$/, '$1');
  const parsedNum = cleanedNumStr !== '' && !isNaN(Number(cleanedNumStr)) ? Number(cleanedNumStr) : null;

  if (isNumeric && parsedNum !== null) {
    const buildNumCond = (p) => {
      if (op === '>' || op === 'greaterthan') return { [p]: { $gt: parsedNum } };
      if (op === '>=' || op === 'greaterthanorequal') return { [p]: { $gte: parsedNum } };
      if (op === '<' || op === 'lessthan') return { [p]: { $lt: parsedNum } };
      if (op === '<=' || op === 'lessthanorequal') return { [p]: { $lte: parsedNum } };
      if (op === '!=' || op === 'not' || op === 'doesnotcontain') return { [p]: { $ne: parsedNum } };
      if (op === 'equals' || op === '=' || op === 'is') return { [p]: parsedNum };
      // contains / startsWith / endsWith on numeric column: match exact number OR stringified regex via $expr
      const escaped = escapeRegex(cleanedNumStr);
      const pat = op === 'startswith' ? `^${escaped}` : op === 'endswith' ? `${escaped}$` : escaped;
      return {
        $or: [
          { [p]: parsedNum },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: { $ifNull: [`$${p}`, ''] } },
                regex: pat,
                options: 'i'
              }
            }
          }
        ]
      };
    };
    const conds = targetPaths.map(buildNumCond);
    return conds.length === 1 ? conds[0] : { $or: conds };
  }

  // Standard string field matching
  const escaped = escapeRegex(rawVal);
  const pattern =
    op === 'equals' || op === '=' || op === 'is' ? `^${escaped}$` :
    op === 'startswith' ? `^${escaped}` :
    op === 'endswith' ? `${escaped}$` :
    escaped;

  const regexObj = new RegExp(pattern, 'i');

  if (op === '!=' || op === 'not' || op === 'doesnotcontain') {
    return {
      $and: targetPaths.map((p) => ({ [p]: { $not: regexObj } }))
    };
  }

  const orConds = targetPaths.map((p) => ({ [p]: regexObj }));
  return orConds.length === 1 ? orConds[0] : { $or: orConds };
}

/**
 * Safely merges an additional MongoDB condition into an existing query object using `$and`
 * so existing `branchId`, `status`, and `$or` search clauses are never overwritten.
 */
function mergeQueryCondition(query, condition) {
  if (!condition || Object.keys(condition).length === 0) return query;
  if (!query.$and) {
    query.$and = [condition];
  } else if (Array.isArray(query.$and)) {
    query.$and.push(condition);
  }
  return query;
}

module.exports = {
  escapeRegex,
  parseDateRangeToken,
  parseAnyOfValues,
  buildSingleDateCondition,
  buildSearchDateConditions,
  buildColumnFilterCondition,
  mergeQueryCondition
};
