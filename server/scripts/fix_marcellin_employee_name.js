/**
 * One-time safe database cleanup script (Rule 221):
 * Replaces any remaining occurrences of "MARCELLIN MUSANGANYA BASHIZI IT"
 * with "MARCELLIN BASHIZI IT" across ALL linked MongoDB collections.
 *
 * Usage:
 *   node server/scripts/fix_marcellin_employee_name.js --dry-run
 *   node server/scripts/fix_marcellin_employee_name.js --apply
 */
const path = require("path");
try {
  require("dotenv").config({ path: path.join(__dirname, "../../.env") });
  require("dotenv").config({ path: path.join(__dirname, "../.env") });
} catch (_) {}

const mongoose = require("mongoose");
const employeeSchema = require("../model/employeeSchema");
const { cascadeEmployeeRename, buildExactNameRegex } = require("../utils/employeeRenameCascade");

const OLD_NAME = "MARCELLIN MUSANGANYA BASHIZI IT";
const NEW_NAME = "MARCELLIN BASHIZI IT";

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const dryRun = !apply;

  const mongoUri =
    process.env.MONGO_PUBLIC_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL ||
    "mongodb://127.0.0.1:27017/globalgatedb";

  console.log(`[Marcellin Fix] Mode: ${dryRun ? "DRY-RUN (no writes)" : "APPLY (updating database)"}`);
  console.log(`[Marcellin Fix] Replacing "${OLD_NAME}" -> "${NEW_NAME}"`);

  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });

  try {
    const oldRegex = buildExactNameRegex(OLD_NAME);
    const empMatches = await employeeSchema.countDocuments({ employeeName: oldRegex });
    let empModified = 0;
    if (!dryRun && empMatches > 0) {
      const empRes = await employeeSchema.updateMany(
        { employeeName: oldRegex },
        { $set: { employeeName: NEW_NAME } }
      );
      empModified = empRes?.modifiedCount ?? empRes?.nModified ?? 0;
    }

    const result = await cascadeEmployeeRename({
      employeeId: "",
      oldName: OLD_NAME,
      newName: NEW_NAME,
      dryRun,
    });

    const rows = [
      { label: "employee.employeeName", matched: empMatches, modified: empModified },
      ...result.details,
    ];

    console.log("\n--- Per-Collection Results ---");
    for (const r of rows) {
      if (r.matched > 0 || r.modified > 0) {
        console.log(`  * ${r.label}: matched=${r.matched}${dryRun ? "" : `, modified=${r.modified}`}`);
      }
    }

    const totalMatched = empMatches + result.matchedTotal;
    const totalModified = empModified + result.updatedTotal;
    console.log(`\nTotal matched: ${totalMatched}${dryRun ? " (dry-run; 0 written)" : `, Total modified: ${totalModified}`}`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("[Marcellin Fix] Error:", err.message);
  process.exit(1);
});
