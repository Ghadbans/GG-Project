/**
 * Rule 176 — Safe Non-Destructive Cleanup of Legacy Dummy Zero Cash Snapshot Rows (2002–2018)
 *
 * CRITICAL GUARANTEES:
 * 1. NEVER auto-run on server boot (Rule 92).
 * 2. Matches ONLY `cash` documents dated prior to 2019-01-01 (2002–2018) whose monetary fields
 *    and `amount[]` rows are 100% zero.
 * 3. Always exports a full JSON backup to `scratch/backups/dummy-cash-snapshots-<timestamp>.json`
 *    BEFORE deleting any document.
 *
 * Usage:
 *   node scripts/cleanup-dummy-cash-snapshots.js --dry-run
 *   node scripts/cleanup-dummy-cash-snapshots.js --apply
 */

const fs = require('fs');
const path = require('path');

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
  if (direct && direct.trim()) return direct.trim();

  const envPaths = [
    path.join(__dirname, '..', 'server', '.env'),
    path.join(__dirname, '..', '.env'),
  ];
  for (const envPath of envPaths) {
    if (!fs.existsSync(envPath)) continue;
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (
        (key === 'MONGO_PUBLIC_URL' || key === 'MONGODB_URI' || key === 'MONGO_URL' || key === 'DATABASE_URL') &&
        val
      ) {
        return val;
      }
    }
  }
  return '';
}

function isZeroCashSnapshot(doc) {
  const numericFields = [
    'totalCash',
    'totalCashUSD',
    'totalCashFC',
    'totalExpensesFC',
    'totalExpensesUSD',
    'totalPayrollUSD',
    'totalItemPurchaseUSD',
    'returnAmountFC',
    'returnAmountUSD',
    'RemainingAmountFC',
    'RemainingAmountUSD',
    'totalPaymentFC',
    'totalPaymentUSD',
    'totalPayRollDailyFC',
  ];
  for (const f of numericFields) {
    const v = Number(doc[f]);
    if (Number.isFinite(v) && Math.abs(v) > 0.0001) return false;
  }
  if (Array.isArray(doc.amount)) {
    for (const row of doc.amount) {
      if (!row) continue;
      const fc = Number(row.amountFC) || 0;
      const usd = Number(row.amountUsd) || 0;
      const tot = Number(row.total) || 0;
      if (Math.abs(fc) > 0.0001 || Math.abs(usd) > 0.0001 || Math.abs(tot) > 0.0001) {
        return false;
      }
    }
  }
  return true;
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const uri = loadMongoUriFromEnv();
  if (!uri) {
    console.error('❌ No MongoDB URI found in environment or server/.env.');
    process.exit(1);
  }

  console.log(`Mode: ${apply ? 'APPLY (backup + delete)' : 'DRY-RUN (read-only)'}`);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  const col = db.collection('cash');

  const totalBefore = await col.countDocuments({});
  const cutoff = new Date('2019-01-01T00:00:00.000Z');
  const pre2019 = await col.find({ cashDate: { $lt: cutoff } }).sort({ cashDate: 1 }).toArray();
  const candidates = pre2019.filter(isZeroCashSnapshot);
  const skippedNonZero = pre2019.filter((d) => !isZeroCashSnapshot(d));

  console.log(`Total cash docs in DB: ${totalBefore}`);
  console.log(`Pre-2019 cash docs found: ${pre2019.length} (all-zero dummy candidates: ${candidates.length}, non-zero skipped: ${skippedNonZero.length})`);
  for (const doc of candidates) {
    const dt = doc.cashDate ? new Date(doc.cashDate).toISOString().slice(0, 10) : 'N/A';
    console.log(
      `  - _id=${doc._id} | cashNumber=${doc.cashNumber ?? 'N/A'} | date=${dt} | status=${doc.status ?? 'N/A'} | branchId=${doc.branchId ?? 'HQ'} | amountRows=${Array.isArray(doc.amount) ? doc.amount.length : 0}`
    );
  }

  if (!apply) {
    console.log('Dry-run complete. No documents were modified.');
    await mongoose.disconnect();
    return;
  }

  if (candidates.length === 0) {
    console.log('Nothing to delete (0 matching all-zero pre-2019 cash snapshot rows).');
    await mongoose.disconnect();
    return;
  }

  const backupDir = path.join(__dirname, '..', 'scratch', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(backupDir, `dummy-cash-snapshots-${ts}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(candidates, null, 2), 'utf8');
  console.log(`✅ Backup saved: ${backupFile} (${candidates.length} document(s))`);

  const ids = candidates.map((d) => d._id);
  const delRes = await col.deleteMany({ _id: { $in: ids } });
  const totalAfter = await col.countDocuments({});
  console.log(`✅ Deleted ${delRes.deletedCount} dummy snapshot row(s). Cash docs remaining: ${totalAfter} (was ${totalBefore}).`);

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('❌ Cleanup failed:', err.message);
  try {
    await mongoose.disconnect();
  } catch (_) {}
  process.exit(1);
});
