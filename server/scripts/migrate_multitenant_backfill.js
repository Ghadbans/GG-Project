#!/usr/bin/env node
/**
 * One-time Idempotent Multi-Tenant Backfill & Unique-Index Migration Script (Rule 223 / Sub-Phase 1A)
 *
 * Usage:
 *   node server/scripts/migrate_multitenant_backfill.js --dry-run
 *   node server/scripts/migrate_multitenant_backfill.js --apply
 *
 * Safe to run via `railway ssh` against production `globalgatedb`:
 *  1. Seeds the perpetual primary Global Gate SARL tenant (`global-gate-sarl`, maxActiveUsers: 999, all modules).
 *  2. Promotes existing user `GG` to Platform Owner (`isSuperAdmin: true`, `superAdminRole: 'owner'`).
 *  3. Stamps `tenantId: 'global-gate-sarl'` on every document lacking `tenantId` across all tenant collections.
 *  4. Drops legacy non-tenant unique indexes that would collide across tenants and creates tenant-scoped compound indexes.
 *  5. Audits `companyProfile` fields so Sub-Phase 1B knows Global Gate SARL's DB record is 100% populated.
 *
 * Rule 92: This script is NEVER invoked from `server/index.js` on boot.
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const { DEFAULT_TENANT_ID } = require('../utils/tenantContext');
const Tenant = require('../model/tenantSchema');
const { ALL_CANONICAL_MODULES, ALL_SUB_MODULES } = require('../model/tenantSchema');

const PLATFORM_COLLECTIONS = new Set([
  'tenants',
  'subscriptionpayments',
  'subscriptionPayments',
  'system.indexes',
  'system.views',
]);

async function runMigration({ apply = false } = {}) {
  const mongoUri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL ||
    'mongodb://127.0.0.1:27017/globalgatedb';

  console.log(`\n=== GG ERP Multi-Tenant Migration (${apply ? 'APPLY' : 'DRY-RUN'}) ===`);
  console.log(`Target Primary Tenant ID: ${DEFAULT_TENANT_ID}`);

  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 15000,
  });

  const db = mongoose.connection.db;
  const summary = {
    mode: apply ? 'apply' : 'dry-run',
    tenantSeeded: false,
    ggPromoted: false,
    collectionsScanned: 0,
    documentsNeedingBackfill: 0,
    documentsUpdated: 0,
    legacyUniqueIndexesFound: [],
    legacyUniqueIndexesDropped: [],
    companyProfileAudit: null,
  };

  try {
    // 1. Seed perpetual primary Global Gate SARL tenant
    const existingTenant = await Tenant.findOne({ tenantId: DEFAULT_TENANT_ID }).lean();
    if (!existingTenant) {
      console.log(`[Tenant] Primary tenant '${DEFAULT_TENANT_ID}' does not exist yet.`);
      if (apply) {
        await Tenant.create({
          tenantId: DEFAULT_TENANT_ID,
          companyName: 'GLOBAL GATE SARL',
          slug: DEFAULT_TENANT_ID,
          country: 'DRC',
          contactEmail: 'contact@globalgate.sarl',
          contactPhone: '+243 827 722 222',
          status: 'active',
          planName: 'Enterprise (Primary Owner)',
          maxActiveUsers: 999,
          enabledModules: [...ALL_CANONICAL_MODULES],
          enabledSubModules: [...ALL_SUB_MODULES],
          subscriptionExpiresAt: null, // Perpetual
          gracePeriodDays: 7,
          emailVerified: true,
          isTrial: false,
          trialPaymentStatus: 'converted_paid',
        });
        summary.tenantSeeded = true;
        console.log(`[Tenant] Seeded perpetual primary tenant '${DEFAULT_TENANT_ID}'.`);
      }
    } else {
      console.log(`[Tenant] Primary tenant '${DEFAULT_TENANT_ID}' already exists (status: ${existingTenant.status}).`);
    }

    // 2. Promote user `GG` to Platform Owner
    const userCol = db.collection('employeeuserschemas');
    const ggUser = await userCol.findOne({ employeeName: 'GG' });
    if (ggUser) {
      const needsPromote = ggUser.isSuperAdmin !== true || ggUser.superAdminRole !== 'owner' || !ggUser.tenantId;
      if (needsPromote) {
        console.log(`[Owner] User 'GG' needs promotion (isSuperAdmin=true, superAdminRole='owner', tenantId='${DEFAULT_TENANT_ID}').`);
        if (apply) {
          await userCol.updateOne(
            { _id: ggUser._id },
            {
              $set: {
                tenantId: ggUser.tenantId || DEFAULT_TENANT_ID,
                isSuperAdmin: true,
                superAdminRole: 'owner',
                emailVerified: true,
              },
            }
          );
          summary.ggPromoted = true;
          console.log(`[Owner] Promoted 'GG' to Platform Owner.`);
        }
      } else {
        console.log(`[Owner] User 'GG' is already Platform Owner.`);
      }
    } else {
      console.log(`[Owner] User 'GG' not found in employeeuserschemas (skipped).`);
    }

    // 3. Scan all collections: count/backfill missing tenantId + detect legacy non-tenant unique indexes
    const collections = await db.listCollections().toArray();
    for (const collInfo of collections) {
      const name = collInfo.name;
      if (name.startsWith('system.') || PLATFORM_COLLECTIONS.has(name)) continue;

      summary.collectionsScanned += 1;
      const coll = db.collection(name);
      const missingFilter = {
        $or: [
          { tenantId: { $exists: false } },
          { tenantId: null },
          { tenantId: '' },
        ],
      };

      const missingCount = await coll.countDocuments(missingFilter);
      if (missingCount > 0) {
        summary.documentsNeedingBackfill += missingCount;
        console.log(`[Backfill] ${name}: ${missingCount} document(s) missing tenantId`);
        if (apply) {
          const res = await coll.updateMany(missingFilter, { $set: { tenantId: DEFAULT_TENANT_ID } });
          summary.documentsUpdated += res.modifiedCount || 0;
        }
      }

      // Inspect unique indexes that do NOT include `tenantId`
      try {
        const indexes = await coll.indexes();
        for (const idx of indexes) {
          if (!idx.unique || idx.name === '_id_') continue;
          const keys = Object.keys(idx.key || {});
          if (!keys.includes('tenantId')) {
            summary.legacyUniqueIndexesFound.push({ collection: name, index: idx.name, key: idx.key });
            if (apply) {
              try {
                await coll.dropIndex(idx.name);
                const newKey = { tenantId: 1, ...idx.key };
                await coll.createIndex(newKey, { unique: true, background: true });
                summary.legacyUniqueIndexesDropped.push({ collection: name, oldIndex: idx.name, newKey });
                console.log(`[Index] ${name}: replaced unique index '${idx.name}' -> ${JSON.stringify(newKey)}`);
              } catch (idxErr) {
                console.warn(`[Index] ${name}: failed to migrate '${idx.name}': ${idxErr.message}`);
              }
            }
          }
        }
      } catch (listIdxErr) {
        console.warn(`[Index] Could not inspect indexes for ${name}: ${listIdxErr.message}`);
      }
    }

    // 4. Audit Global Gate SARL companyProfile completeness (prep for Sub-Phase 1B)
    const cp = await db.collection('companyProfile').findOne({});
    if (cp) {
      const requiredFields = ['companyName', 'rccm', 'natId', 'address', 'province', 'country', 'phone', 'email', 'bankName', 'bankAccount', 'codeSwift'];
      const missingFields = requiredFields.filter((f) => !cp[f] || !String(cp[f]).trim());
      summary.companyProfileAudit = { exists: true, companyName: cp.companyName, missingFields };
      console.log(`[Audit] companyProfile '${cp.companyName}' — missing fields: ${missingFields.length ? missingFields.join(', ') : 'NONE'}`);
    } else {
      summary.companyProfileAudit = { exists: false };
      console.log('[Audit] WARNING: No companyProfile document found in DB.');
    }

    console.log('\n=== Migration Summary ===');
    console.log(JSON.stringify(summary, null, 2));
    return summary;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  runMigration({ apply })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}

module.exports = { runMigration };
