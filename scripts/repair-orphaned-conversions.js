/**
 * Rule 187 (v3.7.91) — One-Time Repair for Q-001774 (CARAGE SAAD) & Orphaned Converted/Locked Records
 *
 * CRITICAL GUARANTEES:
 * 1. NEVER auto-run on server boot (Rule 92).
 * 2. Checks BOTH forward (parent.ReferenceName / convertedRef -> child._id) and reverse
 *    (child.ReferenceName / ReferenceName2 -> parent._id) links before classifying any record as orphaned.
 * 3. Always exports a full JSON backup to `scratch/backups/orphaned-conversions-<timestamp>.json`
 *    BEFORE applying any updates.
 *
 * Usage:
 *   node scripts/repair-orphaned-conversions.js --dry-run
 *   node scripts/repair-orphaned-conversions.js --apply
 */

const fs = require("fs");
const path = require("path");

let mongoose;
try {
  mongoose = require(path.join(__dirname, "..", "server", "node_modules", "mongoose"));
} catch (_) {
  mongoose = require("mongoose");
}

function loadMongoUriFromEnv() {
  const direct =
    process.env.MONGO_PUBLIC_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL;
  if (direct && direct.trim()) return direct.trim();

  const envPaths = [
    path.join(__dirname, "..", "server", ".env"),
    path.join(__dirname, "..", ".env")
  ];
  for (const envPath of envPaths) {
    if (!fs.existsSync(envPath)) continue;
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (["MONGO_PUBLIC_URL", "MONGODB_URI", "MONGO_URL", "DATABASE_URL"].includes(key) && val) {
        return val;
      }
    }
  }
  return "";
}

function isObjectIdHex(val) {
  return typeof val === "string" && /^[0-9a-fA-F]{24}$/.test(val.trim());
}

function toIdVariants(val) {
  if (!val) return [];
  const str = String(val).trim();
  if (!str || str === "null" || str === "undefined") return [];
  const out = [str];
  if (isObjectIdHex(str)) {
    out.push(new mongoose.Types.ObjectId(str));
  }
  return out;
}

function toObjectIdList(vals) {
  const seen = new Set();
  const out = [];
  for (const v of vals || []) {
    if (!v) continue;
    const str = String(v).trim();
    if (isObjectIdHex(str) && !seen.has(str)) {
      seen.add(str);
      out.push(new mongoose.Types.ObjectId(str));
    }
  }
  return out;
}

function safeRevertStatus(prev, fallback, lockedRegex) {
  const s = String(prev || "").trim();
  return s && !lockedRegex.test(s) ? s : fallback;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const applyMode = args.has("--apply");
  const dryRun = !applyMode;

  const uri = loadMongoUriFromEnv();
  if (!uri) {
    console.error("[ERROR] No MongoDB connection URI found in env or server/.env.");
    process.exit(1);
  }

  console.log(`[INFO] Mode: ${dryRun ? "DRY-RUN (read-only)" : "APPLY (will write after backup)"}`);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  console.log(`[INFO] Connected to MongoDB database: ${db.databaseName}`);

  const estCol = db.collection("estimation");
  const invCol = db.collection("invoice");
  const purCol = db.collection("purchase");
  const projCol = db.collection("projects");
  const maintCol = db.collection("maintenance");
  const dnCol = db.collection("deliveryNote");

  const orphanedQuotations = [];
  const orphanedInvoices = [];
  const orphanedPurchases = [];

  // 1. Scan Quotations with status = Converted
  const convertedQuotes = await estCol.find({ status: /^converted$/i }).toArray();
  console.log(`[SCAN] Found ${convertedQuotes.length} Quotations with status='Converted'. Checking links...`);
  for (const est of convertedQuotes) {
    const qVariants = toIdVariants(est._id);
    const forwardIds = toObjectIdList([
      est.ReferenceName,
      est.convertedRef,
      est.Ref && est.Ref._id
    ]);

    const rawRefStr = String(est.ReferenceName || "").trim();
    const isNonOidRef = Boolean(rawRefStr && !isObjectIdHex(rawRefStr));

    const [hasInv, hasPur, hasProj, hasMaint] = await Promise.all([
      invCol.findOne({
        status: { $nin: ["Void", "Voided"] },
        $or: [
          { ReferenceName: { $in: qVariants } },
          ...(forwardIds.length ? [{ _id: { $in: forwardIds } }] : []),
          ...(isNonOidRef ? [{ invoiceName: rawRefStr }] : [])
        ]
      }, { projection: { _id: 1, invoiceName: 1 } }),
      purCol.findOne({
        $or: [
          { ReferenceName: { $in: qVariants } },
          ...(forwardIds.length ? [{ _id: { $in: forwardIds } }] : []),
          ...(isNonOidRef ? [{ purchaseName: rawRefStr }] : [])
        ]
      }, { projection: { _id: 1, purchaseName: 1 } }),
      projCol.findOne({
        $or: [
          { ReferenceName: { $in: qVariants } },
          { ReferenceName2: { $in: qVariants } },
          ...(forwardIds.length ? [{ _id: { $in: forwardIds } }] : []),
          ...(isNonOidRef ? [{ projectName: rawRefStr }] : [])
        ]
      }, { projection: { _id: 1, projectName: 1 } }),
      maintCol.findOne({
        $or: [
          { ReferenceName: { $in: qVariants } },
          ...(forwardIds.length ? [{ _id: { $in: forwardIds } }] : []),
          ...(isNonOidRef ? [{ serviceName: rawRefStr }] : [])
        ]
      }, { projection: { _id: 1, serviceName: 1 } })
    ]);

    if (!hasInv && !hasPur && !hasProj && !hasMaint) {
      orphanedQuotations.push(est);
    }
  }

  // 2. Scan Invoices locked via Invoice -> Purchase (must have non-empty ReferenceName2/convertedRef or status='Converted')
  const lockedInvoices = await invCol.find({
    $or: [
      { invoicePurchase: /^make$/i, ReferenceName2: { $exists: true, $nin: ["", null, "null", "undefined"] } },
      { convertedRef: { $exists: true, $nin: ["", null, "null", "undefined"] } },
      { status: /^converted$/i }
    ]
  }).toArray();
  console.log(`[SCAN] Found ${lockedInvoices.length} Invoices converted to Purchase. Checking links...`);
  for (const inv of lockedInvoices) {
    const invVariants = toIdVariants(inv._id);
    const forwardIds = toObjectIdList([inv.ReferenceName2, inv.convertedRef]);

    const hasPur = await purCol.findOne({
      $or: [
        { ReferenceName2: { $in: invVariants } },
        ...(forwardIds.length ? [{ _id: { $in: forwardIds } }] : [])
      ]
    }, { projection: { _id: 1, purchaseName: 1 } });

    if (!hasPur) {
      orphanedInvoices.push(inv);
    }
  }

  // 3. Scan Project Purchases locked as Invoiced / Make / Converted
  const lockedPurchases = await purCol.find({
    status: /^(invoiced|make|converted)$/i
  }).toArray();
  console.log(`[SCAN] Found ${lockedPurchases.length} Purchases with status Invoiced/Make/Converted. Checking links...`);
  for (const pur of lockedPurchases) {
    const purVariants = toIdVariants(pur._id);
    const forwardIds = toObjectIdList([pur.ReferenceName2, pur.convertedRef]);

    const [hasInv, hasDn] = await Promise.all([
      invCol.findOne({
        status: { $nin: ["Void", "Voided"] },
        $or: [
          { ReferenceName2: { $in: purVariants } },
          ...(forwardIds.length ? [{ _id: { $in: forwardIds } }] : [])
        ]
      }, { projection: { _id: 1, invoiceName: 1 } }),
      /^deliverynote$/i.test(String(pur.convertedTo || ""))
        ? dnCol.findOne({
            status: { $ne: "Cancelled" },
            $or: [
              { "reference._id": { $in: purVariants } },
              ...(forwardIds.length ? [{ _id: { $in: forwardIds } }] : [])
            ]
          }, { projection: { _id: 1, deliveryName: 1 } })
        : Promise.resolve(null)
    ]);

    if (!hasInv && !hasDn) {
      orphanedPurchases.push(pur);
    }
  }

  console.log("\n=== ORPHANED CONVERSION AUDIT SUMMARY ===");
  console.log(`Orphaned Quotations : ${orphanedQuotations.length}`);
  for (const q of orphanedQuotations) {
    const cust = typeof q.customerName === "string"
      ? q.customerName
      : (q.customerName?.customerName || q.customerName?.Customer || "");
    console.log(`  - [Quotation] ${q.estimateName || `Q-${String(q.estimateNumber || "").padStart(6, "0")}`} (_id=${q._id}, customer="${cust}", status="${q.status}", ref="${q.ReferenceName || ""}")`);
  }
  console.log(`Orphaned Invoices   : ${orphanedInvoices.length}`);
  for (const inv of orphanedInvoices) {
    const cust = typeof inv.customerName === "string"
      ? inv.customerName
      : (inv.customerName?.customerName || inv.customerName?.Customer || "");
    console.log(`  - [Invoice] ${inv.invoiceName || `INV-${String(inv.invoiceNumber || "").padStart(6, "0")}`} (_id=${inv._id}, customer="${cust}", status="${inv.status}", invoicePurchase="${inv.invoicePurchase || ""}", ref2="${inv.ReferenceName2 || ""}")`);
  }
  console.log(`Orphaned Purchases  : ${orphanedPurchases.length}`);
  for (const p of orphanedPurchases) {
    const cust = typeof p.customerName === "string"
      ? p.customerName
      : (p.customerName?.customerName || p.customerName?.Customer || "");
    console.log(`  - [Purchase] ${p.purchaseName || `PUR-${String(p.purchaseNumber || "").padStart(6, "0")}`} (_id=${p._id}, customer="${cust}", status="${p.status}", statusInfo="${p.statusInfo || ""}", ref2="${p.ReferenceName2 || ""}")`);
  }

  const totalOrphans = orphanedQuotations.length + orphanedInvoices.length + orphanedPurchases.length;
  if (totalOrphans === 0) {
    console.log("\n[OK] Zero orphaned converted/locked records found.");
    await mongoose.disconnect();
    return;
  }

  if (dryRun) {
    console.log(`\n[DRY-RUN] Would repair ${totalOrphans} orphaned record(s). Re-run with --apply to execute.`);
    await mongoose.disconnect();
    return;
  }

  // Backup before modifying
  const backupDir = path.join(__dirname, "..", "scratch", "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(backupDir, `orphaned-conversions-${stamp}.json`);
  fs.writeFileSync(
    backupPath,
    JSON.stringify(
      {
        timestamp: new Date().toISOString(),
        orphanedQuotations,
        orphanedInvoices,
        orphanedPurchases
      },
      null,
      2
    ),
    "utf8"
  );
  console.log(`\n[BACKUP] Saved full backup of ${totalOrphans} record(s) to: ${backupPath}`);

  // Apply repairs
  let updatedQuotes = 0;
  for (const est of orphanedQuotations) {
    const nextStatus = safeRevertStatus(est.previousStatus, "Sent", /^converted$/i);
    const setObj = {
      status: nextStatus,
      ReferenceName: "",
      convertedTo: "",
      convertedRef: "",
      previousStatus: ""
    };
    if (est.Ref && est.Ref._id) {
      setObj.Ref = { _id: "", projectName: "" };
    }
    const r = await estCol.updateOne({ _id: est._id }, { $set: setObj });
    if (r.modifiedCount > 0) updatedQuotes++;
  }

  let updatedInvoices = 0;
  for (const inv of orphanedInvoices) {
    const setObj = {
      invoicePurchase: "",
      ReferenceName2: "",
      convertedTo: "",
      convertedRef: "",
      previousStatus: ""
    };
    if (/^converted$/i.test(String(inv.status || ""))) {
      setObj.status = safeRevertStatus(inv.previousStatus, "Sent", /^converted$/i);
    }
    const r = await invCol.updateOne({ _id: inv._id }, { $set: setObj });
    if (r.modifiedCount > 0) updatedInvoices++;
  }

  let updatedPurchases = 0;
  for (const pur of orphanedPurchases) {
    const nextStatus = safeRevertStatus(pur.previousStatus, "Sent", /^(invoiced|make|converted)$/i);
    const nextStatusInfo = safeRevertStatus(pur.previousStatusInfo, "On-Going", /^completed$/i);
    const r = await purCol.updateOne(
      { _id: pur._id },
      {
        $set: {
          status: nextStatus,
          statusInfo: nextStatusInfo,
          ReferenceName2: "",
          convertedTo: "",
          convertedRef: "",
          previousStatus: "",
          previousStatusInfo: ""
        }
      }
    );
    if (r.modifiedCount > 0) updatedPurchases++;
  }

  console.log(`\n[APPLIED] Repaired: ${updatedQuotes} Quotation(s), ${updatedInvoices} Invoice(s), ${updatedPurchases} Purchase(s).`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("[FATAL]", err);
  try { await mongoose.disconnect(); } catch (_) {}
  process.exit(1);
});
