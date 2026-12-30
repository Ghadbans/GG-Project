#!/usr/bin/env node
/**
 * Rule 232: Safe CLI Backfill Script for Globally Unique `loginUsername`
 *
 * Usage:
 *   node scripts/backfill-login-usernames.js --dry-run
 *   node scripts/backfill-login-usernames.js --apply
 *
 * Guarantees:
 * - Never runs automatically on server boot.
 * - Preserves `employeeName` 100% untouched for all historical records, payroll, and expenses.
 * - For `global-gate-sarl` users, derives `loginUsername` from normalized `employeeName` first
 *   (so existing staff logins work identically without Company Code).
 */
require('dotenv').config({ path: require('path').join(__dirname, '../server/.env') });
const mongoose = require('mongoose');
const User = require('../server/model/employeeUserSchema');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('../server/utils/tenantContext');
const { normalizeLoginUsername, generateUniqueLoginUsername } = require('../server/utils/usernameUtils');

const isApply = process.argv.includes('--apply');
const mongoUri = process.env.MONGO_URL || process.env.MONGODB_URI || process.env.DATABASE_URL;

async function main() {
  if (!mongoUri) {
    console.error('Missing MONGO_URL / MONGODB_URI environment variable.');
    process.exit(1);
  }
  await mongoose.connect(mongoUri);
  console.log(`[Backfill loginUsername] Connected (${isApply ? 'APPLY' : 'DRY-RUN'})`);

  const users = await User.find({})
    .setOptions({ bypassTenant: true })
    .sort({ tenantId: 1, createdAt: 1 })
    .lean();

  // Process primary tenant first so global-gate-sarl keeps clean base usernames
  users.sort((a, b) => {
    const aPrim = normalizeTenantId(a.tenantId) === DEFAULT_TENANT_ID ? 0 : 1;
    const bPrim = normalizeTenantId(b.tenantId) === DEFAULT_TENANT_ID ? 0 : 1;
    return aPrim - bPrim;
  });

  const used = new Set();
  for (const u of users) {
    if (u.loginUsername && String(u.loginUsername).trim()) {
      used.add(normalizeLoginUsername(u.loginUsername));
    }
  }

  let updated = 0;
  let skipped = 0;

  for (const u of users) {
    if (u.loginUsername && String(u.loginUsername).trim()) {
      skipped += 1;
      continue;
    }
    const tid = normalizeTenantId(u.tenantId || DEFAULT_TENANT_ID);
    let candidate = normalizeLoginUsername(u.employeeName);
    if (!candidate || candidate.length < 2 || used.has(candidate)) {
      candidate = await generateUniqueLoginUsername({
        UserModel: User,
        employeeName: u.employeeName,
        tenantId: tid,
        excludeUserId: u._id,
      });
      while (used.has(candidate)) {
        candidate = `${candidate}${Math.floor(Math.random() * 90 + 10)}`;
      }
    }
    used.add(candidate);
    console.log(`  [${tid}] "${u.employeeName}" -> loginUsername: "${candidate}"`);
    if (isApply) {
      await User.updateOne(
        { _id: u._id },
        { $set: { loginUsername: candidate } }
      ).setOptions({ bypassTenant: true });
    }
    updated += 1;
  }

  console.log(`[Backfill loginUsername] Complete: ${updated} ${isApply ? 'updated' : 'would update'}, ${skipped} already set.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('[Backfill loginUsername] Error:', err);
  process.exit(1);
});
