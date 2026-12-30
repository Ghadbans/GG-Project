/**
 * Safe One-Time Duplicate Project Number Repair Script (Rule 237)
 *
 * Scans `projects` grouped by (tenantId, normalizedBranchId, projectNumber) for duplicates
 * (such as P-000166 and P-000167), keeps the Completed/oldest project on its original number,
 * and safely re-numbers the duplicate Pending/newer project(s) to the next free sequential
 * projectNumber(s) WITHOUT deleting or modifying any invoices, purchases, expenses, or advances.
 *
 * Usage:
 *   node server/scripts/fix_duplicate_project_numbers.js --dry-run
 *   node server/scripts/fix_duplicate_project_numbers.js --apply
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

// Load .env from repo root or server/ if present
for (const candidate of [path.join(__dirname, '../../.env'), path.join(__dirname, '../.env')]) {
  if (fs.existsSync(candidate)) {
    const lines = fs.readFileSync(candidate, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (key && process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  }
}

const APPLY = process.argv.includes('--apply');

function statusPriority(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'completed') return 1;
  if (s === 'on-going' || s === 'ongoing') return 2;
  if (s === 'stopped') return 3;
  if (s === 'pending') return 4;
  return 5;
}

function getCustomerDisplay(c) {
  if (!c) return 'Unknown';
  if (typeof c === 'string') return c;
  return c.Customer || c.customerName || c.name || c.companyName || 'Unknown';
}

async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL || process.env.DATABASE_URL;
  if (!mongoUri) {
    console.error('ERROR: MONGODB_URI / MONGO_URL / DATABASE_URL is not set.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  const projectsColl = db.collection('projects');
  const countersColl = db.collection('counters');

  console.log(`\n=== Duplicate Project Number Repair (${APPLY ? 'APPLY MODE' : 'DRY-RUN MODE'}) ===\n`);

  const allProjects = await projectsColl.find({}).toArray();
  console.log(`Scanned ${allProjects.length} total project documents.`);

  // Group by tenantId + normalized branchId
  const byScope = new Map();
  for (const doc of allProjects) {
    const tid = String(doc.tenantId || 'global-gate-sarl').trim().toLowerCase();
    const bid = String(doc.branchId || 'HQ').trim() || 'HQ';
    const scopeKey = `${tid}::${bid}`;
    if (!byScope.has(scopeKey)) byScope.set(scopeKey, []);
    byScope.get(scopeKey).push(doc);
  }

  let totalDuplicatesFixed = 0;

  for (const [scopeKey, docs] of byScope.entries()) {
    const [tid, bid] = scopeKey.split('::');
    let maxNum = docs.reduce((acc, d) => {
      const n = Number(d.projectNumber);
      return Number.isFinite(n) && n > acc ? n : acc;
    }, 0);

    const byNum = new Map();
    for (const d of docs) {
      const num = Number(d.projectNumber);
      if (!Number.isFinite(num)) continue;
      if (!byNum.has(num)) byNum.set(num, []);
      byNum.get(num).push(d);
    }

    const dupEntries = [...byNum.entries()]
      .filter(([, list]) => list.length > 1)
      .sort((a, b) => a[0] - b[0]);

    if (dupEntries.length === 0) continue;

    console.log(`\nScope [${tid} / ${bid}] — Max existing projectNumber: P-${String(maxNum).padStart(6, '0')}`);

    for (const [dupNum, list] of dupEntries) {
      // Keep highest-priority status (Completed > On-Going > Stopped > Pending), then oldest _id
      const sorted = list.slice().sort((a, b) => {
        const sp = statusPriority(a.status) - statusPriority(b.status);
        if (sp !== 0) return sp;
        return String(a._id).localeCompare(String(b._id));
      });

      const keeper = sorted[0];
      const toRenumber = sorted.slice(1);

      console.log(
        `  Duplicate P-${String(dupNum).padStart(6, '0')}:` +
          `\n    KEEP    _id=${keeper._id} | ${getCustomerDisplay(keeper.customerName)} | ${keeper.projectName} | status=${keeper.status}`
      );

      for (const dupDoc of toRenumber) {
        maxNum += 1;
        const newNum = maxNum;
        console.log(
          `    RENUMBER _id=${dupDoc._id} | ${getCustomerDisplay(dupDoc.customerName)} | ${dupDoc.projectName} | status=${dupDoc.status}` +
            `  ==>  P-${String(newNum).padStart(6, '0')}`
        );

        if (APPLY) {
          await projectsColl.updateOne(
            { _id: dupDoc._id },
            {
              $set: {
                projectNumber: newNum,
                previousDuplicateProjectNumber: dupNum,
              },
            }
          );
        }
        totalDuplicatesFixed += 1;
      }
    }

    if (APPLY) {
      const counterId = `projectNumber:${tid}:${bid}`;
      await countersColl.updateOne(
        { _id: counterId },
        { $max: { seq: maxNum } },
        { upsert: true }
      );
      console.log(`  Synced atomic counter "${counterId}" -> seq=${maxNum}`);
    }
  }

  console.log(`\nSummary: ${totalDuplicatesFixed} duplicate project(s) ${APPLY ? 're-numbered safely' : 'would be re-numbered (re-run with --apply to execute)'}.\n`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
