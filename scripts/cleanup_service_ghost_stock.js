/**
 * Safe Standalone Services Ghost-Stock & Master Cost Cleanup Script (Rule 150)
 *
 * Manual CLI tool ONLY — NEVER imported or executed during `server/index.js` boot.
 *
 * Usage:
 *   node scripts/cleanup_service_ghost_stock.js --dry-run
 *   node scripts/cleanup_service_ghost_stock.js --dry-run --report-invoices
 *   node scripts/cleanup_service_ghost_stock.js --apply
 */

const path = require('path');
let mongoose;
try {
  mongoose = require('mongoose');
} catch (_) {
  mongoose = require(path.join(__dirname, '../server/node_modules/mongoose'));
}

const {
  buildServiceItemIdSet,
  classifyLineItem,
  computeLineCogsUSD,
  computeLineRevenueUSD
} = require('../server/utils/cogsUtils');

const applyMode = process.argv.includes('--apply');
const reportInvoices = process.argv.includes('--report-invoices') || !applyMode;

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

async function run() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URL || process.env.DATABASE_URL;
  if (!uri) {
    console.error('ERROR: MONGODB_URI or MONGO_URL environment variable is required.');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;

  console.log('====================================================================');
  console.log(`SERVICES GHOST-STOCK & MASTER COST AUDIT (${applyMode ? 'APPLY MODE' : 'DRY-RUN — READ ONLY'})`);
  console.log('====================================================================\n');

  // 1. Find all Services items
  const allServices = await db.collection('item').find({
    typeItem: { $regex: /^services?$/i }
  }, {
    projection: {
      itemName: 1, typeItem: 1, unit: 1, itemCategory: 1, itemUpc: 1,
      itemQuantity: 1, stockOnHand: 1, stockAvailable: 1,
      itemCostPrice: 1, itemSellingPrice: 1, branchId: 1
    }
  }).sort({ 'itemUpc.newCode': 1, 'itemUpc.itemNumber': 1 }).toArray();

  const affected = allServices.filter(it => {
    const qty = Number(it.itemQuantity || 0);
    const soh = Number(it.stockOnHand || 0);
    const sav = Number(it.stockAvailable || 0);
    const cost = Number(it.itemCostPrice || 0);
    return qty !== 0 || soh !== 0 || sav !== 0 || cost !== 0;
  });

  console.log(`Total Services items in catalog: ${allServices.length}`);
  console.log(`Services items with ghost stock or non-zero master itemCostPrice: ${affected.length}\n`);

  if (affected.length > 0) {
    console.log('Code         | Branch | Stock Qty   | Cost Price | Sell Price | Unit | Item Name');
    console.log('-------------+--------+-------------+------------+------------+------+----------------------------------------');
    for (const it of affected) {
      const code = it.itemUpc?.newCode
        ? `${it.itemUpc.newCode}-${String(it.itemUpc.itemNumber || 0).padStart(6, '0')}`
        : String(it._id).slice(-10);
      const branch = String(it.branchId || 'HQ').padEnd(6);
      const qtyStr = String(round2(it.itemQuantity || 0)).padStart(11);
      const costStr = ('$' + round2(it.itemCostPrice || 0).toFixed(2)).padStart(10);
      const sellStr = ('$' + round2(it.itemSellingPrice || 0).toFixed(2)).padStart(10);
      const unitStr = String(it.unit || '').padEnd(4);
      console.log(`${code.padEnd(12)} | ${branch} | ${qtyStr} | ${costStr} | ${sellStr} | ${unitStr} | ${it.itemName}`);
    }
  }

  if (applyMode && affected.length > 0) {
    const ops = affected.map(it => ({
      updateOne: {
        filter: { _id: it._id },
        update: {
          $set: {
            itemQuantity: 0,
            stockOnHand: 0,
            stockAvailable: 0,
            itemCostPrice: 0
          }
        }
      }
    }));
    const res = await db.collection('item').bulkWrite(ops);
    console.log(`\n[APPLIED] Reset ghost stock & master itemCostPrice to 0 on ${res.modifiedCount} Services item(s).`);
  } else if (!applyMode) {
    console.log('\n[DRY-RUN] No database records were modified. Pass --apply to reset the above Services items to 0 stock and $0.00 master cost.');
  }

  // 2. Optional invoice audit (--report-invoices)
  if (reportInvoices) {
    console.log('\n====================================================================');
    console.log('SERVICES & CUSTOM/MANUAL LINE INVOICE AUDIT (--report-invoices)');
    console.log('====================================================================\n');

    const serviceItemIds = buildServiceItemIdSet(allServices);
    const excludedStatuses = new Set(['draft', 'decline', 'void', 'voided', 'free of charge', 'cancelled', 'canceled']);

    const invoices = await db.collection('invoice').find({}, {
      projection: {
        invoiceName: 1, invoiceNumber: 1, invoiceDate: 1, status: 1,
        customerName: 1, totalInvoice: 1, items: 1, branchId: 1
      }
    }).sort({ invoiceDate: -1 }).toArray();

    let svcRev = 0, svcCostOld = 0, svcCostNew = 0, svcLines = 0;
    let blankRev = 0, blankCostOld = 0, blankCostNew = 0, blankLines = 0;
    const anomalies = [];

    for (const inv of invoices) {
      const st = String(inv.status || '').trim().toLowerCase();
      if (!st || excludedStatuses.has(st)) continue;

      const invRef = inv.invoiceName || ('INV-' + String(inv.invoiceNumber || '').padStart(6, '0'));
      const cust = typeof inv.customerName === 'string'
        ? inv.customerName
        : (inv.customerName?.customerName || inv.customerName?.Customer || 'Unknown');

      let invOldDelta = 0;
      let invNewDelta = 0;
      let invLineRev = 0;
      const flaggedLines = [];

      for (const it of (inv.items || [])) {
        const kind = classifyLineItem(it, serviceItemIds);
        if (kind !== 'service' && kind !== 'blank') continue;

        const rev = computeLineRevenueUSD(it);
        const oldQty = (it.itemOut !== undefined && it.itemOut !== null) ? Number(it.itemOut || 0) : Number(it.itemQty || 0);
        const oldCost = Math.max(0, oldQty) * Math.max(0, Number(it.itemCost || 0));
        const newCost = computeLineCogsUSD(it, serviceItemIds);

        if (kind === 'service') {
          svcRev += rev; svcCostOld += oldCost; svcCostNew += newCost; svcLines += 1;
        } else {
          blankRev += rev; blankCostOld += oldCost; blankCostNew += newCost; blankLines += 1;
        }

        if (Math.abs(oldCost - newCost) >= 0.01) {
          invOldDelta += oldCost;
          invNewDelta += newCost;
          invLineRev += rev;
          flaggedLines.push({
            kind,
            label: (it.itemName?.itemName && it.itemName.itemName !== 'empty' ? it.itemName.itemName : (it.itemDescription || it.newDescription || 'Manual Line')).slice(0, 35),
            oldCost: round2(oldCost),
            newCost: round2(newCost),
            rev: round2(rev)
          });
        }
      }

      if (flaggedLines.length > 0) {
        anomalies.push({
          invRef,
          date: inv.invoiceDate ? new Date(inv.invoiceDate).toISOString().slice(0, 10) : '',
          customer: cust,
          rev: round2(invLineRev),
          oldCost: round2(invOldDelta),
          newCost: round2(invNewDelta),
          diff: round2(invNewDelta - invOldDelta),
          lines: flaggedLines
        });
      }
    }

    const totalRev = round2(svcRev + blankRev);
    const totalNewCost = round2(svcCostNew + blankCostNew);
    const totalOldCost = round2(svcCostOld + blankCostOld);
    const gpNew = round2(totalRev - totalNewCost);
    const marginNew = totalRev > 0 ? round2((gpNew / totalRev) * 100) : 0;

    console.log('--- All-Time Active Invoices: Services & Custom Work Profitability ---');
    console.log(`Services Lines      : ${svcLines} lines | Billed: $${round2(svcRev).toFixed(2)} | Legacy COGS: $${round2(svcCostOld).toFixed(2)} | Canonical IP-Backed COGS: $${round2(svcCostNew).toFixed(2)}`);
    console.log(`Blank/Manual Lines  : ${blankLines} lines | Billed: $${round2(blankRev).toFixed(2)} | Legacy COGS: $${round2(blankCostOld).toFixed(2)} | Canonical IP-Backed COGS: $${round2(blankCostNew).toFixed(2)}`);
    console.log(`COMBINED TOTAL      : Billed: $${totalRev.toFixed(2)} | Legacy COGS: $${totalOldCost.toFixed(2)} | Canonical COGS: $${totalNewCost.toFixed(2)} | Gross Profit: $${gpNew.toFixed(2)} (${marginNew.toFixed(1)}%)`);
    console.log(`\nInvoices with COGS delta (Legacy itemOut*itemCost vs Canonical IP-Backed): ${anomalies.length}`);

    anomalies
      .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))
      .slice(0, 25)
      .forEach(a => {
        console.log(`  ${a.invRef} (${a.date}) | ${a.customer.slice(0, 26).padEnd(26)} | Billed: $${a.rev.toFixed(2).padStart(9)} | Old COGS: $${a.oldCost.toFixed(2).padStart(9)} -> New COGS: $${a.newCost.toFixed(2).padStart(9)} (Delta: ${a.diff >= 0 ? '+' : ''}$${a.diff.toFixed(2)})`);
      });
  }

  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Fatal cleanup error:', err);
  process.exit(1);
});
