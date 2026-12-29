const fs = require('fs');
const path = require('path');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('./tenantContext');

const PUBLIC_UPLOADS_ROOT = path.join(__dirname, '../public/uploads');
const PRIVATE_UPLOADS_ROOT = path.join(__dirname, '../uploads');

function sanitizeSegment(raw, fallback = 'misc') {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

function sanitizeTenantId(raw) {
  return sanitizeSegment(normalizeTenantId(raw), DEFAULT_TENANT_ID);
}

/**
 * Returns the canonical tenant-prefixed relative storage path (`tenants/<tenantId>/<category>[/<filename>]`).
 */
function getTenantRelativeUploadPath(tenantId, category = 'files', filename = '') {
  const tid = sanitizeTenantId(tenantId);
  const cat = sanitizeSegment(category, 'files');
  const cleanFile = String(filename || '').trim().replace(/^\/+/, '');
  return cleanFile
    ? path.posix.join('tenants', tid, cat, cleanFile)
    : path.posix.join('tenants', tid, cat);
}

/**
 * Resolves and ensures the local disk directory for tenant-scoped uploads:
 * `server/public/uploads/tenants/<tenantId>/<category>`.
 */
function ensureTenantUploadDir(tenantId, category = 'files', baseRootOrOpts = PUBLIC_UPLOADS_ROOT) {
  let baseRoot = PUBLIC_UPLOADS_ROOT;
  if (typeof baseRootOrOpts === 'string' && baseRootOrOpts.trim()) {
    baseRoot = baseRootOrOpts;
  } else if (baseRootOrOpts && typeof baseRootOrOpts === 'object') {
    baseRoot = baseRootOrOpts.publicRoot === false ? PRIVATE_UPLOADS_ROOT : PUBLIC_UPLOADS_ROOT;
  }
  const rel = getTenantRelativeUploadPath(tenantId, category);
  const fullDir = path.join(baseRoot, ...rel.split('/'));
  if (!fs.existsSync(fullDir)) {
    fs.mkdirSync(fullDir, { recursive: true });
  }
  return fullDir;
}

/**
 * Builds the public URL for a tenant-prefixed upload:
 * `/uploads/tenants/<tenantId>/<category>/<filename>`.
 */
function buildTenantUploadUrl(tenantId, category, filename) {
  const rel = getTenantRelativeUploadPath(tenantId, category);
  return `/uploads/${rel}/${filename}`;
}

/**
 * Permanently removes all local disk files under `tenants/<tenantId>/` when an expired
 * 30-day unpaid trial tenant is purged (Rule 229 / Phase 2A).
 * Strictly refuses to delete `DEFAULT_TENANT_ID` (`global-gate-sarl`).
 */
async function purgeTenantStorageFiles(tenantId) {
  const tid = normalizeTenantId(tenantId);
  if (!tid || tid === DEFAULT_TENANT_ID) {
    return { skipped: true, reason: 'Primary tenant storage is protected.' };
  }
  const safeTid = sanitizeSegment(tid, '');
  if (!safeTid || safeTid === DEFAULT_TENANT_ID) {
    return { skipped: true, reason: 'Invalid or protected tenantId.' };
  }

  const removedDirs = [];
  for (const root of [PUBLIC_UPLOADS_ROOT, PRIVATE_UPLOADS_ROOT]) {
    const targetDir = path.join(root, 'tenants', safeTid);
    try {
      if (fs.existsSync(targetDir)) {
        await fs.promises.rm(targetDir, { recursive: true, force: true });
        removedDirs.push(targetDir);
      }
    } catch (err) {
      console.warn(`[TenantStorage] Failed to purge ${targetDir}:`, err.message);
    }
  }
  return { skipped: false, tenantId: safeTid, removedDirs };
}

module.exports = {
  PUBLIC_UPLOADS_ROOT,
  PRIVATE_UPLOADS_ROOT,
  sanitizeTenantId,
  getTenantRelativeUploadPath,
  ensureTenantUploadDir,
  buildTenantUploadUrl,
  purgeTenantStorageFiles,
};
