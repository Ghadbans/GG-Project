/**
 * Rule 173 — Safe Non-Destructive Re-Tagging of Historical `Receivables` Expenses
 * to Employee `AL GHADBAN` (Employee Code 637) under `ADVANCED PAYMENT` / `Employee`.
 *
 * CRITICAL GUARANTEES:
 * 1. Always exports a full JSON backup of all matched `expenseSchema` documents
 *    to `scratch/backups/receivables-to-alghadban-<timestamp>.json` BEFORE any write.
 * 2. Updates ONLY classification fields:
 *      - `accountName: "Employee"`
 *      - `expenseCategory: { _id, expensesCategory: "ADVANCED PAYMENT" }`
 *      - `employeeName: [{ idInfo, idRow, employee, employeeId, description, amount, rate, total }]`
 * 3. NEVER modifies, recalculates, or converts `amount`, `total`, `rate`, `expenseDate`,
 *    `description`, `paidFromAccountId`, `paidFromAccountName`, `bankFeeUSD`, `bankFeeFC`,
 *    `CheckTvA`, `tax`, `taxUSD`, `expenseNumber`, or `branchId`.
 * 4. Verifies pre-migration and post-migration FC & USD sums match 100% identically.
 *
 * Usage:
 *   node scripts/migrate-receivables-to-alghadban.js --dry-run
 *   node scripts/migrate-receivables-to-alghadban.js --apply
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Load mongoose from server/node_modules or root node_modules
let mongoose;
try {
  mongoose = require(path.join(__dirname, '..', 'server', 'node_modules', 'mongoose'));
} catch (_) {
  mongoose = require('mongoose');
}

function loadMongoUriFromEnv() {
  const direct =
    process.env.MONGO_PUBLIC_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL;
  if (direct && direct.trim()) {
    return direct.trim();
  }
  const envPaths = [
    path.join(__dirname, '..', 'server', '.env'),
    path.join(__dirname, '..', '.env'),
  ];
  for (const envPath of envPaths) {
    if (!fs.existsSync(envPath)) continue;
    const raw = fs.readFileSync(envPath, 'utf8');
    const lines = raw.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if ((key === 'MONGO_PUBLIC_URL' || key === 'MONGODB_URI' || key === 'MONGO_URL' || key === 'DATABASE_URL') && val) {
        return val;
      }
    }
  }
  return '';
}

function computeTotals(docs) {
  let totalFC = 0;
  let totalUSD = 0;
  let cashBoxFC = 0;
  let cashBoxUSD = 0;
  for (const d of docs) {
    const amt = Number(d.amount) || 0;
    const tot = Number(d.total) || 0;
    totalFC += amt;
    totalUSD += tot;
    if (amt > 0) cashBoxFC += amt;
    else cashBoxUSD += tot;
  }
  return {
    count: docs.length,
    totalFC: Math.round(totalFC * 100) / 100,
    totalUSD: Math.round(totalUSD * 100) / 100,
    cashBoxFC: Math.round(cashBoxFC * 100) / 100,
    cashBoxUSD: Math.round(cashBoxUSD * 100) / 100,
  };
}

async function runMigration({ apply = false } = {}) {
  const mongoUri = loadMongoUriFromEnv();
  if (!mongoUri) {
    throw new Error('MONGODB_URI not found in environment or server/.env');
  }

  const redactedHost = mongoUri.replace(/\/\/[^@]+@/, '//***:***@');
  console.log(`[migrate-receivables] Mode: ${apply ? 'APPLY (LIVE WRITE)' : 'DRY-RUN (READ ONLY)'}`);
  console.log(`[migrate-receivables] Connecting to MongoDB (${redactedHost})...`);

  await mongoose.connect(mongoUri, { dbName: 'globalgatedb', serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;

  try {
    // 1. Resolve Employee AL GHADBAN (Code 637)
    const alGhadban = await db.collection('employee').findOne({
      $or: [
        { employeeId: '637' },
        { employeeId: 637 },
        { employeeId: /^0*637$/ },
        { employeeId: /^EMP-?0*637$/i },
        { employeeName: /^AL\s+GHADBAN$/i },
      ],
    });

    if (!alGhadban) {
      throw new Error('Employee AL GHADBAN (code 637) not found in `employee` collection. Aborting safely.');
    }
    console.log(
      `[migrate-receivables] Resolved Employee: "${alGhadban.employeeName}" (employeeId=${alGhadban.employeeId}, _id=${alGhadban._id})`
    );

    // 2. Resolve ADVANCED PAYMENT category
    const advCat = await db.collection('expensesCategory').findOne({
      expensesCategory: /^ADVANCED\s+PAYMENT$/i,
    });
    const targetCategory = advCat
      ? { _id: advCat._id, expensesCategory: advCat.expensesCategory }
      : { expensesCategory: 'ADVANCED PAYMENT' };
    console.log(
      `[migrate-receivables] Resolved Category: "${targetCategory.expensesCategory}"${advCat ? ` (_id=${advCat._id})` : ' (inline fallback)'}`
    );

    // 3. Find all matched Receivables expenses in expenseSchema
    const query = {
      $or: [
        { accountName: /^receivables$/i },
        { 'expenseCategory.expensesCategory': /^receivables$/i },
        { expenseCategory: /^receivables$/i },
      ],
    };

    const matchedDocs = await db.collection('expenseSchema').find(query).toArray();
    const beforeTotals = computeTotals(matchedDocs);

    console.log(`[migrate-receivables] Matched documents in expenseSchema: ${beforeTotals.count}`);
    console.log(
      `[migrate-receivables] Pre-migration totals -> Raw FC: ${beforeTotals.totalFC}, Raw USD: ${beforeTotals.totalUSD} | Daily Cash FC: ${beforeTotals.cashBoxFC}, Daily Cash USD: ${beforeTotals.cashBoxUSD}`
    );

    if (matchedDocs.length === 0) {
      console.log('[migrate-receivables] No Receivables documents found. Nothing to migrate.');
      return { matched: 0, modified: 0, backupPath: null, beforeTotals, afterTotals: beforeTotals };
    }

    // Show up to 5 sample documents
    console.log('[migrate-receivables] Sample matched documents (up to 5):');
    matchedDocs.slice(0, 5).forEach((d) => {
      const catStr = typeof d.expenseCategory === 'object' ? d.expenseCategory?.expensesCategory : d.expenseCategory;
      console.log(
        `  - D-${String(d.expenseNumber || '').padStart(6, '0')} | date=${d.expenseDate ? new Date(d.expenseDate).toISOString().slice(0, 10) : 'N/A'} | acct="${d.accountName}" | cat="${catStr}" | FC=${d.amount || 0} | USD=${d.total || 0} | rate=${d.rate || 0}`
      );
    });

    if (!apply) {
      console.log('[migrate-receivables] DRY-RUN complete. No documents were modified. Pass --apply to execute.');
      return { matched: matchedDocs.length, modified: 0, backupPath: null, beforeTotals, afterTotals: beforeTotals };
    }

    // 4. Mandatory Pre-Write Full JSON Backup to scratch/backups/
    const backupDir = path.join(__dirname, '..', 'scratch', 'backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(backupDir, `receivables-to-alghadban-${stamp}.json`);
    fs.writeFileSync(
      backupPath,
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          targetEmployee: {
            _id: String(alGhadban._id),
            employeeId: alGhadban.employeeId,
            employeeName: alGhadban.employeeName,
          },
          targetCategory,
          beforeTotals,
          documents: matchedDocs,
        },
        null,
        2
      ),
      'utf8'
    );
    console.log(`[migrate-receivables] Full JSON backup saved to: ${backupPath}`);

    // 5. Perform strict non-destructive per-document classification update
    let modifiedCount = 0;
    const migratedIds = [];

    for (const doc of matchedDocs) {
      migratedIds.push(doc._id);
      const alreadyLinked =
        Array.isArray(doc.employeeName) &&
        doc.employeeName.length > 0 &&
        doc.employeeName.some((e) => String(e?.idRow) === String(alGhadban._id));

      const nextEmployeeName = alreadyLinked
        ? doc.employeeName
        : [
            {
              idInfo: crypto.randomUUID(),
              idRow: String(alGhadban._id),
              employee: alGhadban.employeeName,
              employeeId: String(alGhadban.employeeId || '637'),
              description: doc.description || '',
              amount: Number(doc.amount) || 0,
              rate: Number(doc.rate) || 0,
              total: Number(doc.total) || 0,
            },
          ];

      // ONLY classification fields are touched — zero monetary, rate, date, description, or paidFrom changes
      const res = await db.collection('expenseSchema').updateOne(
        { _id: doc._id },
        {
          $set: {
            accountName: 'Employee',
            expenseCategory: targetCategory,
            employeeName: nextEmployeeName,
          },
        }
      );
      if (res.modifiedCount > 0) modifiedCount += 1;
    }

    // 6. Post-migration integrity verification
    const verifyDocs = await db
      .collection('expenseSchema')
      .find({ _id: { $in: migratedIds } })
      .toArray();
    const afterTotals = computeTotals(verifyDocs);

    console.log(`[migrate-receivables] Modified documents: ${modifiedCount} / ${matchedDocs.length}`);
    console.log(
      `[migrate-receivables] Post-migration totals -> Raw FC: ${afterTotals.totalFC}, Raw USD: ${afterTotals.totalUSD} | Daily Cash FC: ${afterTotals.cashBoxFC}, Daily Cash USD: ${afterTotals.cashBoxUSD}`
    );

    if (
      beforeTotals.totalFC !== afterTotals.totalFC ||
      beforeTotals.totalUSD !== afterTotals.totalUSD ||
      beforeTotals.cashBoxFC !== afterTotals.cashBoxFC ||
      beforeTotals.cashBoxUSD !== afterTotals.cashBoxUSD
    ) {
      throw new Error('INTEGRITY MISMATCH DETECTED between pre- and post-migration totals! Inspect backup immediately.');
    }

    console.log('[migrate-receivables] VERIFIED: 100% identical FC & USD totals preserved across all migrated records.');
    return { matched: matchedDocs.length, modified: modifiedCount, backupPath, beforeTotals, afterTotals };
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  runMigration({ apply })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[migrate-receivables] FAILED:', err.message);
      process.exit(1);
    });
}

module.exports = { runMigration, computeTotals };
