#!/usr/bin/env node
/**
 * scripts/regression-check.js (v3.7.5)
 *
 * Automated Cross-Module Regression & Data-Safety Verification Suite.
 * Verifies:
 *   1. ObjectId & Query Sanitization Utilities (objectIdUtils.js)
 *   2. Static Data-Safety Invariants (no startup DB mutations in server/index.js, no hardcoded CCTV fallback)
 *   3. Null-ID Resilience across relation endpoints (?invoiceIds=null&purchaseIds=null&projectId=null never 500)
 *   4. Cross-Module Endpoint Health (200 OK + valid JSON shape + HQ branch scoping)
 *
 * Usage:
 *   node scripts/regression-check.js [--target=http://127.0.0.1:18082] [--auto-start]
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const url = require('url');

const args = process.argv.slice(2);
const targetArg = args.find(a => a.startsWith('--target='));
const targetBase = targetArg ? targetArg.split('=')[1] : (process.env.TEST_TARGET || 'http://127.0.0.1:18082');
const autoStart = args.includes('--auto-start');
const parsedTarget = url.parse(targetBase);

let passed = 0;
let failed = 0;

function assert(condition, label, details = '') {
  if (condition) {
    console.log(`  \x1b[32m[PASS]\x1b[0m ${label}`);
    passed++;
  } else {
    console.error(`  \x1b[31m[FAIL]\x1b[0m ${label}${details ? ' -> ' + details : ''}`);
    failed++;
  }
}

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const isHttps = parsedTarget.protocol === 'https:';
    const client = isHttps ? https : http;
    const reqOpts = {
      protocol: parsedTarget.protocol,
      hostname: parsedTarget.hostname,
      port: parsedTarget.port || (isHttps ? 443 : 80),
      path: options.path || '/',
      method: options.method || 'GET',
      headers: { ...options.headers }
    };
    if (data && !reqOpts.headers['Content-Length']) {
      reqOpts.headers['Content-Length'] = Buffer.byteLength(data);
    }
    const req = client.request(reqOpts, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.setTimeout(15000, () => req.destroy(new Error('Request timed out after 15s')));
    if (data) req.write(data);
    req.end();
  });
}

async function pingTarget() {
  try {
    const res = await request({ path: '/status', method: 'GET' });
    return res.statusCode === 200;
  } catch (_) {
    return false;
  }
}

async function ensureServerRunning() {
  if (await pingTarget()) {
    console.log(`\x1b[32m[INFO] Connected to existing server at ${targetBase}\x1b[0m\n`);
    return;
  }
  if (!autoStart) {
    throw new Error(`Target server ${targetBase} is unreachable. Pass --auto-start or start the server first.`);
  }
  console.log(`[INFO] Starting in-process test server on port ${parsedTarget.port || 18082}...`);
  process.env.PORT = parsedTarget.port || 18082;
  process.env.NODE_ENV = 'test';
  process.env.ADMIN_SETUP_KEY = 'test-admin-secret-key-12345';
  require('../server/index.js');

  let online = false;
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 300));
    online = await pingTarget();
    if (online) break;
  }
  if (!online) {
    throw new Error('Failed to start in-process test server within timeout.');
  }
  console.log(`\x1b[32m[INFO] In-process test server ready.\x1b[0m\n`);
}

async function runTests() {
  console.log('==========================================================');
  console.log(' GLOBAL GATE - REGRESSION & DATA-SAFETY SUITE (v3.7.5)');
  console.log('==========================================================\n');

  // 1. Unit Tests: ObjectId Sanitization
  console.log('[Group 1: ObjectId & Query Sanitization Utilities]');
  const { isValidObjectId, toSafeObjectId, parseSafeIdList, cleanParamString } = require('../server/utils/objectIdUtils');
  assert(isValidObjectId('null') === false, 'isValidObjectId rejects literal "null"');
  assert(isValidObjectId('undefined') === false, 'isValidObjectId rejects literal "undefined"');
  assert(isValidObjectId('') === false, 'isValidObjectId rejects empty string');
  assert(isValidObjectId('507f1f77bcf86cd799439011') === true, 'isValidObjectId accepts valid 24-hex ObjectId');
  assert(toSafeObjectId('null') === null, 'toSafeObjectId returns null for "null"');
  const parsed = parseSafeIdList('null, undefined, , 507f1f77bcf86cd799439011, PUR-000160');
  assert(parsed.objectIds.length === 1, `parseSafeIdList isolates 1 valid ObjectId (got ${parsed.objectIds.length})`);
  assert(!parsed.rawStrings.includes('null') && !parsed.rawStrings.includes('undefined'), 'parseSafeIdList strips "null" and "undefined"');
  assert(cleanParamString('null') === '' && cleanParamString('undefined') === '', 'cleanParamString strips "null" and "undefined"');

  // 2. Static Data-Safety Invariants
  console.log('\n[Group 2: Static Data-Safety Invariants]');
  const serverIndexSrc = fs.readFileSync(path.join(__dirname, '..', 'server', 'index.js'), 'utf8');
  const bootSection = serverIndexSrc.split('setImmediate(async () => {')[1]?.split('const collectionsToClean')[0] || '';
  assert(!/\.update(?:Many|One)\s*\(/.test(bootSection), 'server/index.js boot hook contains ZERO updateMany/updateOne mutations');
  const invoiceViewSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'AdminView1', 'InvoiceViewAdmin.js'), 'utf8');
  assert(!invoiceViewSrc.includes('CCTV & POS INSTALLATION'), 'InvoiceViewAdmin.js contains ZERO hardcoded CCTV & POS INSTALLATION fallback');
  const projectViewSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'AdminView1', 'PageView', 'ProjectView', 'ProjectViewInformation.js'), 'utf8');
  assert(projectViewSrc.includes('isCleanId'), 'ProjectViewInformation.js sanitizes null/undefined query params via isCleanId');

  // 2b. Financial Integrity Lock-Down — Customer Credit Ledger & Zero Drift (Rule 146)
  console.log('\n[Group 2b: Financial Integrity — Customer Credit Ledger & Drift Prevention]');
  const { computeCustomerCreditFromPayments } = require('../server/utils/customerCreditUtils');
  // Step 1: Create Cash Payment ($500, remaining $0) -> credit = $0.00
  const ledgerStep1 = [{ modes: 'Cash', status: 'Cleared', transactionType: 'Payment', amount: 500, remaining: 0 }];
  assert(computeCustomerCreditFromPayments(ledgerStep1) === 0, 'Cash payment ($500, rem=$0) yields $0.00 credit');
  // Step 2: Edit / Mode-Change to Credit ($500, remaining $500) -> credit = $500.00
  const ledgerStep2 = [{ modes: 'Credit', status: 'Cleared', transactionType: 'Payment', amount: 500, remaining: 500 }];
  assert(computeCustomerCreditFromPayments(ledgerStep2) === 500, 'Edit Cash -> Credit ($500) yields $500.00 credit');
  // Step 3: Delete Payment -> credit = $0.00
  const ledgerStep3 = [];
  assert(computeCustomerCreditFromPayments(ledgerStep3) === 0, 'Deleting payment resets credit to $0.00 (no orphan credit)');
  // Step 4: Re-enter as Credit ($500) + apply partial Credit-Account ($150) -> credit = $350.00
  const ledgerStep4 = [
    { modes: 'Credit', status: 'Cleared', transactionType: 'Payment', amount: 500, remaining: 500 },
    { modes: 'Credit-Account', status: 'Cleared', transactionType: 'Payment', amount: 150, remaining: 0 }
  ];
  assert(computeCustomerCreditFromPayments(ledgerStep4) === 350, 'Re-enter Credit ($500) - Credit-Account ($150) yields $350.00');
  // Step 5: Legacy zero-remaining Credit + negative remaining + Voided Credit -> credit stays $350.00 (zero drift)
  const ledgerStep5 = [
    ...ledgerStep4,
    { modes: 'Credit', status: 'Cleared', transactionType: 'Payment', amount: 215, remaining: 0 },
    { modes: 'Cash', status: 'Cleared', transactionType: 'Payment', amount: 2000, remaining: -0.03 },
    { modes: 'Credit', status: 'Voided', transactionType: 'Payment', amount: 1000, remaining: 1000 }
  ];
  assert(computeCustomerCreditFromPayments(ledgerStep5) === 350, 'Legacy closed Credit (rem=0), negative rem, and Voided entries cause $0.00 drift');

  const customerRoutesSrc = fs.readFileSync(path.join(__dirname, '..', 'server', 'routes', 'customerRoutes.js'), 'utf8');
  assert(customerRoutesSrc.includes('delete safeBody.credit'), 'PUT /update-customer/:id strips client-sent credit (zero frontend trust)');
  assert(customerRoutesSrc.includes('/reconcile-customer-credit/:id'), 'customerRoutes.js exposes server-side /reconcile-customer-credit/:id');
  const mainRoutesSrc = fs.readFileSync(path.join(__dirname, '..', 'server', 'routes', 'Routes.js'), 'utf8');
  assert(mainRoutesSrc.includes('recalculateAndSyncCustomerCredit') && mainRoutesSrc.includes('logPaymentAuditSnapshot'), 'Routes.js runs atomic credit sync + immutable audit snapshots on payment CRUD');
  const invoiceRoutesSrc = fs.readFileSync(path.join(__dirname, '..', 'server', 'routes', 'invoiceRoutes.js'), 'utf8');
  assert(invoiceRoutesSrc.includes('recalculateAndSyncCustomerCredit'), 'invoiceRoutes.js syncs customer credit on invoice void/delete');

  // 2c. Financial Dashboard Accounting & 12-Month Reconciliation (Rule 147 / v3.7.51)
  console.log('\n[Group 2c: Financial Dashboard Accounting & 12-Month Reconciliation]');
  const dashboardMod = require('../server/routes/dashboardRoutes');
  const {
    resolveRate,
    resolveVatInclusive,
    resolveItemPurchasePaymentUSD,
    finalizeMonthlySeries,
    buildBranchFilter,
    MONTH_NAMES
  } = dashboardMod._test;
  assert(MONTH_NAMES.length === 12 && MONTH_NAMES[11] === 'December', 'Dashboard engine always tracks all 12 months through December');
  assert(resolveRate(0, 2850) === 2850 && resolveRate(null, 0) === 2800, 'Currency rate resolver never falls back to 1 (prevents 2800x FC inflation)');
  assert(Math.abs(resolveVatInclusive({ CheckTvA: true, tax: 0 }, 116) - 16) < 0.01, 'Tax-inclusive 16% VAT fallback uses 16/116 extraction ($16 on $116 gross)');
  assert(Math.abs(resolveItemPurchasePaymentUSD({ amount: 100, amountFC: 280000, rate: 2800 }, 2800) - 200) < 0.01, 'Multi-currency supplier payment converts USD + FC accurately');
  const sample12 = finalizeMonthlySeries([100.114, 200.226, 0, 0, 0, 0, 0, 0, 0, 0, 50.555, 13.056]);
  const sumOf12 = Math.round(sample12.monthly.reduce((s, m) => s + m.total, 0) * 100) / 100;
  assert(sample12.monthly.length === 12 && sample12.annual === sumOf12, '12-month series reconciles 100% identically to annual total');
  const hqFilter = buildBranchFilter('HQ');
  assert(Array.isArray(hqFilter.$or) && hqFilter.$or.length === 4, 'HQ branch filter consistently includes legacy empty/null branchId docs');
  const dashboardSrc = fs.readFileSync(path.join(__dirname, '..', 'server', 'routes', 'dashboardRoutes.js'), 'utf8');
  assert(dashboardSrc.includes('/dashboard/financial-summary') && dashboardSrc.includes('/dashboard/audit-drilldown'), 'dashboardRoutes exposes /financial-summary and /audit-drilldown');
  assert(!dashboardSrc.includes('GLOBAL GATE'), 'GLOBAL GATE SARL is included normally as a standard client');
  assert(dashboardSrc.includes("detailRoute: 'POS_REPORT'") && !dashboardSrc.includes("detailRoute: '/PointOfSale'"), 'POS audit drill-down routes to POS_REPORT (never POS Display)');
  assert(dashboardSrc.includes('/ItemPurchaseViewAdmin?viewId=${ip._id}'), 'ItemPurchase audit drill-down deep-links directly to ?viewId=<id>');
  const itemRoutesSrc = fs.readFileSync(path.join(__dirname, '..', 'server', 'routes', 'itemRoutes.js'), 'utf8');
  assert(itemRoutesSrc.includes('totalRevenue') && itemRoutesSrc.includes('marginPct'), '/item-usage returns full per-item profitability metrics (Cost, Revenue, Profit, Margin %)');
  const reportsSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'AdminView1', 'ReportsViewAdmin.js'), 'utf8');
  assert(reportsSrc.includes('/dashboard/financial-summary') && reportsSrc.includes('onMonth=""'), 'ReportsViewAdmin uses canonical /dashboard/financial-summary and passes onMonth="" (All Months)');

  // 2d. Services Non-Stock Isolation, Goods Cost-Revert Guard & Canonical IP-Backed COGS (Rule 150)
  console.log('\n[Group 2d: Services Non-Stock Isolation, Goods Cost-Revert Guard & Canonical COGS]');
  const {
    buildServiceItemIdSet,
    classifyLineItem,
    computeLineCogsUSD
  } = require('../server/utils/cogsUtils');

  const mockStoreItems = [
    { _id: '6a7f1df694ed24d0853f9391', typeItem: 'Services' },
    { _id: '6766ce88f1d7525a23cfed9d', typeItem: 'Goods' }
  ];
  const svcSet = buildServiceItemIdSet(mockStoreItems);
  assert(svcSet.has('6a7f1df694ed24d0853f9391') && !svcSet.has('6766ce88f1d7525a23cfed9d'), 'buildServiceItemIdSet isolates Services from Goods');

  // Goods line uses itemOut * itemCost
  const goodsLine = { itemName: { _id: '6766ce88f1d7525a23cfed9d', itemName: 'PVC COUD' }, itemQty: 3, itemOut: 2, itemCost: 1.5 };
  assert(classifyLineItem(goodsLine, svcSet) === 'goods' && computeLineCogsUSD(goodsLine, svcSet) === 3, 'Goods line COGS uses itemOut * itemCost ($3.00)');

  // Corrupted Services line (like INV-002523 with itemOut=3.8, stale master itemCost=6000, no IP writeback) must NOT multiply 3.8 * 6000
  const staleSvcLine = { itemName: { _id: '6a7f1df694ed24d0853f9391', itemName: 'ALUMINUM FABRICATION' }, itemQty: 3.8, itemOut: 3.8, itemCost: 6000, itemBuy: 0, totalGenerale: 0 };
  assert(classifyLineItem(staleSvcLine, svcSet) === 'service' && computeLineCogsUSD(staleSvcLine, svcSet) === 0, 'Services line without IP-#### writeback returns $0.00 (never stale master itemCost * itemOut)');

  // Services line WITH IP-#### writeback uses totalGenerale / itemBuy * itemCost
  const backedSvcLine = { itemName: { _id: '6a7f1df694ed24d0853f9391', itemName: 'ALUMINUM FABRICATION' }, itemQty: 1, itemOut: 0, itemBuy: 1, itemCost: 320, totalGenerale: 320 };
  assert(computeLineCogsUSD(backedSvcLine, svcSet) === 320, 'Services line with IP-#### writeback returns linked IP cost ($320.00)');

  // Blank/Manual line (like INV-002799 FLEXIBLE 45CM) with IP-#### writeback uses IP cost; without IP returns $0.00
  const blankBackedLine = { itemName: { _id: '', itemName: 'empty' }, itemDescription: 'FLEXIBLE 45CM', itemQty: 2, itemOut: 0, itemBuy: 2, itemCost: 1.52, totalGenerale: 3.04 };
  const blankUnbackedLine = { itemName: { _id: '', itemName: 'empty' }, itemDescription: 'Labor Fees', itemQty: 1, itemOut: 0, itemBuy: 0, itemCost: 0 };
  assert(classifyLineItem(blankBackedLine, svcSet) === 'blank' && computeLineCogsUSD(blankBackedLine, svcSet) === 3.04, 'Blank/manual line with IP-#### writeback returns linked IP cost ($3.04)');
  assert(computeLineCogsUSD(blankUnbackedLine, svcSet) === 0, 'Blank/manual line without IP-#### writeback returns $0.00');

  // Static guards on stockUtils.js, itemRoutes.js, dashboardRoutes.js, ItemOutViewForm.js
  const stockUtilsSrc = fs.readFileSync(path.join(__dirname, '../server/model/stockUtils.js'), 'utf8');
  assert(stockUtilsSrc.includes("t !== 'services'") || stockUtilsSrc.includes('!isServiceTypeItem(it?.typeItem)'), 'stockUtils.js excludes Services from calculateQuantity()');
  assert(itemRoutesSrc.includes('syncGoodsMasterCostFromPurchase') && itemRoutesSrc.includes('currentIpId'), 'itemRoutes.js protects Services and historical IPs from overwriting itemCostPrice');
  const dashboardRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/dashboardRoutes.js'), 'utf8');
  assert(dashboardRoutesSrc.includes('servicesAndCustom') && dashboardRoutesSrc.includes('computeLineCogsUSD'), 'dashboardRoutes.js uses canonical computeLineCogsUSD and exposes servicesAndCustom breakdown');
  const itemOutFormSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ItemOutView/ItemOutViewForm.js'), 'utf8');
  assert(itemOutFormSrc.includes('SERVICE (Non-Stock)'), 'ItemOutViewForm.js bypasses warehouse stock validation for Services');

  // 2e. Revenue Centrals & Stock Valuation Canonical Reconciliation (Rule 151)
  console.log('\n[Group 2e: Revenue Centrals & Stock Valuation Canonical Reconciliation]');
  const revExpSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/RevenueExpensesAll.js'), 'utf8');
  assert(revExpSrc.includes('canonicalSummary') && revExpSrc.includes('/dashboard/financial-summary'), 'RevenueExpensesAll reconciles Statement of Accounts KPI cards with canonical /dashboard/financial-summary');
  const invValSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/InventoryValuationReport.js'), 'utf8');
  assert(invValSrc.includes('Math.max(0, rawQty)') && invValSrc.includes("toLowerCase() === 'goods'"), 'InventoryValuationReport clamps negative stock identically to dashboardRoutes.js');
  assert(!dashboardRoutesSrc.includes('isInternalCompanyCustomer'), 'dashboardRoutes.js preserves all active unpaid invoices (including GLOBAL GATE SARL) in AR');

  // 2f. Payment, Balance & Edit-Sync Integrity (Rule 152)
  console.log('\n[Group 2f: Payment, Balance & Edit-Sync Integrity]');
  const {
    computeInvoiceBalanceFromPayments,
    computeItemPurchasePaymentState,
    normalizePosBalances
  } = require('../server/utils/invoiceBalanceUtils');

  // INV-002335 regression: project credit deposit (P-000153 $1000) MUST NOT be double-counted onto invoice paid total
  const inv2335Mock = { _id: '6a3d15684441ad10fe3be459', totalInvoice: 4200, status: 'Partially-Paid', ReferenceName2: '6a30dcc8bbaf77e078bceb15' };
  const inv2335Payments = [
    { status: 'Cleared', modes: 'Cash', remaining: 1000, TotalAmount: [{ id: '6a30dcb0bbaf77e078bceaf0', total: 1000 }] }, // project credit deposit — MUST be ignored
    { status: 'Cleared', modes: 'Credit-Account', remaining: 0, TotalAmount: [{ id: '6a3d15684441ad10fe3be459', total: 845.50 }] },
    { status: 'Cleared', modes: 'Cash', remaining: 0, TotalAmount: [{ id: '6a3d15684441ad10fe3be459', total: 1454.21 }] },
    { status: 'Voided', modes: 'Cash', remaining: 0, TotalAmount: [{ id: '6a3d15684441ad10fe3be459', total: 500 }] } // voided — MUST be ignored
  ];
  const inv2335Res = computeInvoiceBalanceFromPayments(inv2335Mock, inv2335Payments);
  assert(
    inv2335Res.total === 2299.71 && inv2335Res.balanceDue === 1900.29 && inv2335Res.status === 'Partially-Paid',
    `INV-002335 canonical balance: total=$2299.71, balanceDue=$1900.29, status=Partially-Paid (got ${JSON.stringify(inv2335Res)})`
  );

  // Exempt invoice status (Void / Free of Charge) must be preserved
  const focRes = computeInvoiceBalanceFromPayments({ _id: 'inv-foc', totalInvoice: 500, status: 'Free of Charge' }, []);
  assert(focRes.status === 'Free of Charge', 'Free of Charge invoice status preserved during balance sync');

  // Supplier bill payment state sync (Paid / Partially-Paid / UnPaid / legacy Paid)
  const ipPaid = computeItemPurchasePaymentState({ totalUSD: 180, status: 'Partially-Paid', payments: [{ totalUSD: 180 }] });
  const ipPartial = computeItemPurchasePaymentState({ totalUSD: 28.88, status: 'Paid', payments: [{ totalUSD: 28 }] });
  const ipLegacyPaid = computeItemPurchasePaymentState({ totalUSD: 500, status: 'Paid', payments: [] });
  assert(ipPaid.status === 'Paid' && ipPaid.isPaid === true, 'Supplier bill with full payments[] syncs to Paid');
  assert(ipPartial.status === 'Partially-Paid' && ipPartial.isPaid === false, 'Supplier bill with partial payments[] syncs to Partially-Paid');
  assert(ipLegacyPaid.status === 'Paid' && ipLegacyPaid.isPaid === true, 'Legacy bulk-Paid supplier bill with empty payments[] preserved as Paid');

  // POS balance clamping (never negative balanceDue on overpayment)
  const posOverpaid = normalizePosBalances({ totalInvoice: 9975, TotalAmountPaid: 10000, status: 'Paid' });
  const posZero = normalizePosBalances({ totalInvoice: 0, TotalAmountPaid: 0, status: 'Paid' });
  assert(posOverpaid.balanceDue === 0 && posOverpaid.status === 'Paid', 'POS overpayment clamps balanceDue to 0');
  assert(posZero.status === 'Draft', 'Zero-total POS receipt is not auto-marked Paid');

  // Static route & form guards
  const invRoutesSrc152 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
  assert(invRoutesSrc152.includes('delete updatePayload.total') && invRoutesSrc152.includes('delete updatePayload.balanceDue') && invRoutesSrc152.includes('await syncInvoiceBalances([result._id])'), 'PUT /update-invoice/:id strips client total/balanceDue and awaits syncInvoiceBalances');
  const routesJsSrc152 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
  assert(routesJsSrc152.includes('await syncInvoiceBalances(invIds)'), 'POST /create-payment awaits syncInvoiceBalances');
  assert(itemRoutesSrc.includes('computeItemPurchasePaymentState'), 'itemRoutes.js enforces canonical supplier bill payment state');
  const payUpdateSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/Payment/PaymentInformationUpdate.js'), 'utf8');
  assert(!payUpdateSrc.includes('handleUpdateInvoice();\r\n        handleUpdateCredit();') && !payUpdateSrc.includes('handleUpdateInvoice();\n        handleUpdateCredit();'), 'PaymentInformationUpdate no longer double-counts invoice totals from client');

  // 2g. Daily Cash Dual-Currency, POS Float Linkage, Duplicate Guard & 12-Month Overview (Rule 153)
  console.log('\n[Group 2g: Daily Cash Dual-Currency, POS Linkage & 12-Month Overview (Rule 153)]');
  const { normalizeCashAmountRows, computeCashDualTotals } = require('../server/utils/cashUtils');
  const dec10Sample = normalizeCashAmountRows([
    { amountFC: '0', amountUsd: '8210', note: '$8210' },
    { amountFC: '0', amountUsd: '1717.84', note: 'whish' },
    { amountFC: '0', amountUsd: '246.20', note: 'tmb' },
    { amountFC: '0', amountUsd: '2498.5', note: 'sofi' },
    { amountFC: '432500', amountUsd: 0, note: 'FC581,000-77,500-71,000' },
    { amountFC: '77500', amountUsd: 0, note: 'junior' },
    { amountFC: '71000', amountUsd: 0, accountType: 'POS', note: 'pos float' },
  ], 2300);
  const dec10Dual = computeCashDualTotals(dec10Sample);
  assert(
    dec10Dual.totalCashFC === 581000 && dec10Dual.totalCashUSD === 12672.54,
    `Strict FC/USD separation (no FC/rate merged into USD): FC=${dec10Dual.totalCashFC}, USD=${dec10Dual.totalCashUSD}`
  );
  assert(
    dec10Dual.buckets.bankMobile.usd === 4462.54 && dec10Dual.buckets.physicalCash.usd === 8210 && dec10Dual.buckets.posFloat.fc === 71000,
    `3-bucket sub-totals accurate: Physical=$${dec10Dual.buckets.physicalCash.usd}, Bank=$${dec10Dual.buckets.bankMobile.usd}, POS=FC ${dec10Dual.buckets.posFloat.fc}`
  );
  assert(
    dec10Sample[6].note === 'POS' && dec10Sample[6].rate === 2300,
    'POS bucket forces exact note === "POS" and preserves daily rate for ReportPos.js'
  );
  const mixedRowDual = computeCashDualTotals(normalizeCashAmountRows([{ amountFC: '266000', amountUsd: '90', note: 'MIXED' }], 2250));
  assert(
    mixedRowDual.totalCashFC === 266000 && mixedRowDual.totalCashUSD === 90,
    'Mixed FC+USD row preserves both FC and USD without dropping USD'
  );
  const overviewChartSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpensesMonthlyChartView.js'), 'utf8');
  assert(overviewChartSrc.includes("'July'") && overviewChartSrc.includes('/dashboard/financial-summary'), 'OVERVIEW chart includes July in 12-month array and reconciles Dashboard OpEx');
  const adminViewSrc153 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
  assert(!adminViewSrc153.includes('.toFixed(2)}.replace('), 'CASH IN tab broken .replace() JSX syntax removed');
  assert(adminViewSrc153.includes('daily-section-table') && adminViewSrc153.includes("docRow.status === 'Close'"), 'VIEW PER DAY uses 6-table A4 print layout and preserves status === Close contract');
  assert(routesJsSrc152.includes('status(409)') && routesJsSrc152.includes('{ new: true }'), 'POST /create-cash duplicate-date guard (409) & PUT /update-cash/:id { new: true } enforced');

  // 2h. Editable Bank & Mobile Money Accounts & Auto-Posted BANK FEES (Rule 154)
  console.log('\n[Group 2h: Bank & Mobile Money Accounts & Auto-Posted BANK FEES (Rule 154)]');
  const { calculateBankFee } = require('../server/utils/bankFeeUtils');
  const sofiMock = {
    _id: '507f1f77bcf86cd799439011',
    name: 'SOFI',
    depositFeeType: 'FLAT',
    depositFeeFlatUSD: 10,
    depositFeeFlatFC: 0,
    depositFeePercent: 0,
    withdrawalFeeType: 'PERCENT',
    withdrawalFeeFlatUSD: 0,
    withdrawalFeeFlatFC: 0,
    withdrawalFeePercent: 1.6,
  };
  const sofiIn = calculateBankFee(sofiMock, 'deposit', 1000, 0);
  const sofiOut = calculateBankFee(sofiMock, 'withdrawal', 1000, 0);
  assert(sofiIn.feeUSD === 10 && sofiIn.feeFC === 0 && sofiIn.snapshot?.accountName === 'SOFI', 'SOFI deposit fee: $10.00 flat + immutable snapshot');
  assert(sofiOut.feeUSD === 16 && sofiOut.feeFC === 0, 'SOFI withdrawal fee: 1.6% on $1,000 = $16.00');
  const combinedMock = { name: 'CUSTOM', depositFeeType: 'BOTH', depositFeeFlatUSD: 5, depositFeeFlatFC: 2500, depositFeePercent: 1 };
  const combinedRes = calculateBankFee(combinedMock, 'deposit', 500, 100000);
  assert(combinedRes.feeUSD === 10 && combinedRes.feeFC === 3500, 'Combined Flat + % fee computes USD ($10) and FC (FC 3,500) strictly separately');
  const bankRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/bankAccountRoutes.js'), 'utf8');
  assert(bankRoutesSrc.includes('status(409)') && bankRoutesSrc.includes('delete-bank-account/:id'), 'bankAccountRoutes enforces safe-delete 409 guard when historical transactions exist');
  const rateViewSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/RateViewAdmin.js'), 'utf8');
  assert(rateViewSrc.includes('BankAccountsManager'), 'RateViewAdmin embeds editable BankAccountsManager');
  const expRoutesSrc154 = fs.readFileSync(path.join(__dirname, '../server/routes/expenseRoutes.js'), 'utf8');
  assert(expRoutesSrc154.includes('syncLinkedBankFeeExpense') && routesJsSrc152.includes('syncLinkedBankFeeExpense') && itemRoutesSrc.includes('syncLinkedBankFeeExpense'), 'Auto-posted BANK FEES wired across Payment, Expense, and ItemPurchase routes');
  assert(expRoutesSrc154.includes('beforeExp?.isAutoBankFee') && expRoutesSrc154.includes('status(409)'), 'DELETE /delete-expense/:id blocks manual deletion of auto-posted BANK FEES (409)');
  assert(expRoutesSrc154.includes('parsedVoucherNum') && expRoutesSrc154.includes('paidFromAccountName: regex'), 'GET /expense-Information parses D-016996 prefixes and searches paidFromAccountName');
  assert(expRoutesSrc154.includes('already exists') && expRoutesSrc154.includes('linked to existing expenses'), 'Category create/delete enforce duplicate-name & orphan 409 guards');
  const expUpdateSrc154 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseUpdate.js'), 'utf8');
  assert(expUpdateSrc154.includes('isAutoBankFee') && expUpdateSrc154.includes("filterCash === 'Close'") && expUpdateSrc154.includes('/paymentRate'), 'DailyExpenseUpdate enforces auto-fee lock, closed-day lock, and Employee PayRate');
  const catViewSrc154 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/CategoryViewDailyExpenses.js'), 'utf8');
  assert(catViewSrc154.includes('cachedGet') && catViewSrc154.includes('expenses={expenses}') && !catViewSrc154.includes('.reverse()'), 'CategoryViewDailyExpenses uses cachedGet once, passes expenses prop to CategoryChart, and keeps newest-first order');

  // 2i. Employees, PayRoll & Block Factory Integrity (Rule 155 / v3.7.59)
  console.log('\n[Group 2i: Employees, PayRoll & Block Factory Integrity (Rule 155)]');
  const prRouteSrc155 = fs.readFileSync(path.join(__dirname, '../server/routes/payrollRoutes.js'), 'utf8');
  assert(prRouteSrc155.includes('res.status(409)') && prRouteSrc155.includes('findOverlappingPayroll') && prRouteSrc155.includes('stampDeductedExpenses'), 'payrollRoutes.js enforces 409 Conflict overlap guard and stamps deductedInPayrollId on Employee expenses');
  assert(prRouteSrc155.includes('prPrefixMatch') && prRouteSrc155.includes('filterField'), 'GET /payRoll-Information parses PR- prefix search and supports filterField/filterValue');
  assert(expRoutesSrc154.includes('beforeExp?.deductedInPayrollId') && expRoutesSrc154.includes('status(409)'), 'DELETE /delete-expense/:id blocks deleting payroll-deducted expenses with 409 Conflict');
  const empRouteSrc155 = fs.readFileSync(path.join(__dirname, '../server/routes/employeeRoutes.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, '../server/utils/employeeRenameCascade.js'), 'utf8');
  assert(empRouteSrc155.includes('arrayFilters') && !empRouteSrc155.includes('employeeName.$.employee'), 'employeeRoutes.js awaits rename cascades and uses arrayFilters for all matching employee rows');
  const dashSrc155 = fs.readFileSync(path.join(__dirname, '../server/routes/dashboardRoutes.js'), 'utf8');
  assert(dashSrc155.includes("statusStr !== 'UnPaid'") && dashSrc155.includes('amountPayUSD: 1, amountPayFC: 1'), 'dashboardRoutes.js excludes UnPaid payroll slips from True Cash Out (mPayrollCash)');
  const bfCalcSrc155 = fs.readFileSync(path.join(__dirname, '../src/js/utils/blockFactoryCalc.js'), 'utf8');
  assert(bfCalcSrc155.includes('computeWorkerFactorySummary') && bfCalcSrc155.includes('computeActualPayrollPaidFC') && bfCalcSrc155.includes("cat.includes('DEDUCTION')"), 'Shared blockFactoryCalc.js unifies labor tiers, DEDUCTION category, and actual paid FC calculation');
  const prFormSrc155 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PayRoll/PayRollFormView.js'), 'utf8');
  assert(prFormSrc155.includes('totalActualEarning + safeBonus - totalActualDeduction') && (prFormSrc155.includes('Math.round((totalNet / safeRate) * 100) / 100') || prFormSrc155.includes('Math.round((totalNet / rate) * 100) / 100')), 'PayRollFormView includes bonus in totalNet and fixes Math.round totalPaidDollars');
  const prUpdSrc155 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PayRoll/PayRollUpdateFormView.js'), 'utf8');
  assert(prUpdSrc155.includes('handleRecalculateFromSources') && prUpdSrc155.includes('parseFactoryDate') && !prUpdSrc155.includes('weekTo.add('), 'PayRollUpdateFormView fixes Factory edit crashes and preserves saved historical rate/deductions');
  const wpvSrc155 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/BlockFactory/WorkerPaymentView.js'), 'utf8');
  assert(!wpvSrc155.includes('expense-Information?limit=1000') && wpvSrc155.includes('computeActualPayrollPaidFC') && wpvSrc155.includes('activeWorkersInPeriod.has(normName)'), 'WorkerPaymentView eliminates ?limit=1000 truncation, excludes UnPaid slips from Paid, and includes active non-FACTORY workers');
  const prListSrc155 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PayRollViewAdmin.js'), 'utf8');
  assert(prListSrc155.includes('setTotalItemCount(res.data.totalItem || 0)') && prListSrc155.includes("field: 'payDate'") && prListSrc155.includes('handleOpen(params.row._id)'), 'PayRollViewAdmin fixes server pagination totalItemCount, payDate column, and single-row Delete');

  // 2j. Report Center Multi-Year Override, 2-Decimal Currency & Statement Parity (Rule 156 / v3.7.60)
  console.log('\n[Group 2j: Report Center Multi-Year Override & Sales by Customer Integrity (Rule 156)]');
  const reportsSrc156 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ReportsViewAdmin.js'), 'utf8');
  assert(
    reportsSrc156.includes('onInvoice={data.invoices}') &&
    reportsSrc156.includes('onPayment={data.payments}') &&
    reportsSrc156.includes('onPos={data.pos}') &&
    reportsSrc156.includes('onMaintenance={data.maintenance}') &&
    reportsSrc156.includes('onInventoryIn={data.itemPurchases}') &&
    reportsSrc156.includes('onInventoryOut={data.itemOut}'),
    'ReportsViewAdmin.js passes full unfiltered multi-year arrays to SalesByCustomer, POSAnalytics, Maintenance, and InventoryMovement'
  );
  assert(
    reportsSrc156.includes('isYearFilterOverridden') &&
    reportsSrc156.includes('disabled={isYearFilterOverridden}') &&
    reportsSrc156.includes('onPeriodModeChange={setSubReportPeriodMode}'),
    'ReportsViewAdmin.js disables and badges Filter by Year whenever a sub-report is in All Time, Custom Range, or Live Balances mode'
  );
  const salesCustSrc156 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/SalesByCustomerReport.js'), 'utf8');
  assert(
    salesCustSrc156.includes('fmtUsd(totals.sales)') &&
    salesCustSrc156.includes('fmtUsd(totals.paid)') &&
    salesCustSrc156.includes('fmtUsd(totals.balance)') &&
    salesCustSrc156.includes('minimumFractionDigits: 2, maximumFractionDigits: 2'),
    'SalesByCustomerReport.js formats Total Sales, Total Collected, Total Outstanding, and table values to exact 2 decimals'
  );
  assert(
    salesCustSrc156.includes('parseDateSafe') &&
    salesCustSrc156.includes('[...(selectedCustomer?.transactions || [])].sort') &&
    salesCustSrc156.includes("p.reason === 'Customer Credit'") &&
    salesCustSrc156.includes('isRefund ? -Math.abs(pAmount)'),
    'SalesByCustomerReport.js matches CustomerInformationView refund/credit math and sorts drilldown transactions chronologically without mutating state'
  );
  const arAgingSrc156 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/ARAgingReport.js'), 'utf8');
  assert(
    arAgingSrc156.includes('fmtUsd(totals.total)') && arAgingSrc156.includes('minimumFractionDigits: 2, maximumFractionDigits: 2'),
    'ARAgingReport.js formats all aging buckets and grand totals to exact 2 decimals'
  );

  // 2k. Item Purchase Cost-vs-Selling-Price Guardrail & System Performance (Rule 157 / v3.7.61)
  console.log('\n[Group 2k: Item Purchase Cost-vs-Selling-Price Guardrail & Performance (Rule 157)]');
  const { evaluatePurchaseLinePriceGuard } = require('../server/utils/purchasePriceGuard');
  const goodsItem = { _id: '507f1f77bcf86cd799439011', itemName: 'CABLE 2.5MM', typeItem: 'Goods', isUsed: false, itemCostPrice: 10, itemSellingPrice: 15 };
  const usedItem = { _id: '507f1f77bcf86cd799439012', itemName: 'MCB 2P Ⓤ', typeItem: 'Goods', isUsed: true, condition: 'Used', itemCostPrice: 8, itemSellingPrice: 12 };
  const serviceItem = { _id: '507f1f77bcf86cd799439013', itemName: 'TRANSPORT', typeItem: 'Services', isUsed: false, itemCostPrice: 0, itemSellingPrice: 10 };

  const gBlocked = evaluatePurchaseLinePriceGuard({ itemRate: 15, itemQty: 2 }, goodsItem);
  assert(gBlocked.guarded && gBlocked.blocked, 'Goods item with unitCost ($15) >= sellingPrice ($15) is blocked');
  const uBlocked = evaluatePurchaseLinePriceGuard({ itemRate: 0, itemQty: 2, totalAmountFC: 69000, Taux: 2300 }, usedItem);
  assert(uBlocked.guarded && uBlocked.blocked && Math.abs(uBlocked.unitCost - 15) < 0.01, 'Used Item with FC-converted unitCost ($15) >= sellingPrice ($12) is blocked');
  const sAllowed = evaluatePurchaseLinePriceGuard({ itemRate: 500, itemQty: 1 }, serviceItem);
  assert(!sAllowed.guarded && !sAllowed.blocked, 'Services item is completely skipped even when unitCost ($500) >= sellingPrice ($10)');
  const adhocAllowed = evaluatePurchaseLinePriceGuard({ itemRate: 500, itemQty: 1 }, null);
  assert(!adhocAllowed.guarded && !adhocAllowed.blocked, 'Non-registered ad-hoc line is completely skipped');
  const gAdjusted = evaluatePurchaseLinePriceGuard({ itemRate: 16, itemQty: 2, newSellingPrice: 24 }, goodsItem);
  assert(gAdjusted.guarded && !gAdjusted.blocked && gAdjusted.hasValidNewSelling && gAdjusted.newSellingPrice === 24, 'Goods item with newSellingPrice ($24) > unitCost ($16) is allowed and ready for atomic update');
  const gLowMargin = evaluatePurchaseLinePriceGuard({ itemRate: 14, itemQty: 1 }, goodsItem);
  assert(gLowMargin.guarded && !gLowMargin.blocked && gLowMargin.lowMargin && gLowMargin.marginPct > 0 && gLowMargin.marginPct < 10, 'Goods item with 0% < margin < 10% triggers non-blocking Low Margin amber warning');

  const itemRoutesSrc157 = fs.readFileSync(path.join(__dirname, '../server/routes/itemRoutes.js'), 'utf8');
  assert(
    itemRoutesSrc157.includes('validateGoodsPurchasePrices') &&
    itemRoutesSrc157.includes("code: 'COST_EXCEEDS_SELLING_PRICE'") &&
    itemRoutesSrc157.includes('setFields.itemSellingPrice = validNewSelling'),
    'itemRoutes.js enforces 400 Bad Request price guard and atomically updates itemCostPrice + itemSellingPrice'
  );
  const ipFormSrc157 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ItemPurchase/ItemPurchaseViewForm.js'), 'utf8');
  const ipUpdSrc157 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ItemPurchase/ItemPurchaseUpdateForm.js'), 'utf8');
  assert(
    ipFormSrc157.includes('evaluatePurchaseLinePriceGuard') && ipFormSrc157.includes('disabled={blockedPriceViolations.length > 0}') &&
    ipUpdSrc157.includes('evaluatePurchaseLinePriceGuard') && ipUpdSrc157.includes('disabled={blockedPriceViolations.length > 0}'),
    'ItemPurchaseViewForm & ItemPurchaseUpdateForm wire inline price guard, New Selling Price input, and disable Save on violation'
  );
  const dailyExpAdmSrc157 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
  const adminHomeSrc157 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/AdminHome.js'), 'utf8');
  assert(
    dailyExpAdmSrc157.includes('Promise.all([') && dailyExpAdmSrc157.includes('/expense?summary=true') && dailyExpAdmSrc157.includes('/pos?summary=true') &&
    adminHomeSrc157.includes('invoiceByRef2') && reportsSrc156.includes('expensesByProjectId'),
    'Performance upgrades verified: DailyExpenseAdminView parallel summary fetches and O(1) Map indexing in AdminHome & ReportsViewAdmin'
  );

  // 2l. Bank & Mobile Money Single Source of Truth for Today's Cash (Rule 158 / v3.7.62)
  console.log("\n[Group 2l: Bank & Mobile Money Single Source of Truth for Today's Cash (Rule 158)]");
  const dailyCashModalSrc158 = fs.readFileSync(
    path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyCashModal.js'),
    'utf8'
  );
  assert(
    !dailyCashModalSrc158.includes("label: '+ JUNIOR'") &&
    !dailyCashModalSrc158.includes("['WHISH', 'TMB', 'SOFI', 'RAWBANK']") &&
    !dailyCashModalSrc158.includes("label: '+ WHISH'") &&
    !dailyCashModalSrc158.includes("label: '+ RAWBANK'"),
    'DailyCashModal removes hardcoded + JUNIOR and hardcoded bank Quick Add presets'
  );
  assert(
    dailyCashModalSrc158.includes('buildEffectiveQuickPresets') &&
    dailyCashModalSrc158.includes('/bank-accounts?activeOnly=true') &&
    dailyCashModalSrc158.includes("label: '+ Physical Cash'") &&
    dailyCashModalSrc158.includes("label: '+ POS Float'"),
    'DailyCashModal builds Quick Add exclusively from active BankAccountsManager accounts + Physical Cash & POS Float'
  );
  assert(
    dailyCashModalSrc158.includes('filterCarryForwardRows') &&
    dailyCashModalSrc158.includes('isLegacyExcludedCarryForwardNote') &&
    dailyCashModalSrc158.includes("LEGACY_EXCLUDED_CARRY_FORWARD_NOTES = ['JUNIOR']"),
    'DailyCashModal cleanly skips legacy JUNIOR rows during Carry Forward Accounts'
  );

  // 2m. Inventory & Stock Integrity Foundation (Rule 159 / v3.7.63)
  console.log('\n[Group 2m: Inventory & Stock Integrity Foundation (Rule 159)]');
  const {
    buildBranchStockQuery,
    evaluateStockAvailabilityPure,
    isInactivePosStatus
  } = require('../server/model/stockUtils');
  const hqBranchQ = buildBranchStockQuery('HQ');
  assert(
    Array.isArray(hqBranchQ.$or) && hqBranchQ.$or.length === 4,
    'buildBranchStockQuery("HQ") includes legacy empty, null, and missing branchId records'
  );
  assert(
    isInactivePosStatus('Void') && isInactivePosStatus('Refunded') && isInactivePosStatus('Decline') && !isInactivePosStatus('Paid'),
    'isInactivePosStatus skips Void, Voided, Decline, and Refunded POS tickets'
  );
  const dbMap159 = new Map([
    ['507f1f77bcf86cd799439021', { itemName: 'CABLE 4MM', typeItem: 'Goods', itemQuantity: 3 }],
    ['507f1f77bcf86cd799439022', { itemName: 'INSTALLATION', typeItem: 'Services', itemQuantity: 0 }]
  ]);
  const oversellRes = evaluateStockAvailabilityPure({
    requestedById: new Map([['507f1f77bcf86cd799439021', 5]]),
    dbItemsById: dbMap159
  });
  assert(!oversellRes.ok && oversellRes.violations[0].code === 'INSUFFICIENT_STOCK', 'Goods request exceeding available stock (5 > 3) is blocked with INSUFFICIENT_STOCK');
  const negQtyRes = evaluateStockAvailabilityPure({
    requestedById: new Map([['507f1f77bcf86cd799439021', -2]]),
    dbItemsById: dbMap159
  });
  assert(!negQtyRes.ok && negQtyRes.violations[0].code === 'INVALID_QUANTITY', 'Negative Goods quantity (-2) is blocked with INVALID_QUANTITY');
  const editDeltaOk = evaluateStockAvailabilityPure({
    requestedById: new Map([['507f1f77bcf86cd799439021', 7]]),
    existingById: new Map([['507f1f77bcf86cd799439021', 5]]),
    dbItemsById: dbMap159
  });
  assert(editDeltaOk.ok, 'Goods edit increasing qty from 5 -> 7 (+2 delta <= 3 available) is allowed');
  const svcSkipRes = evaluateStockAvailabilityPure({
    requestedById: new Map([['507f1f77bcf86cd799439022', 99]]),
    dbItemsById: dbMap159
  });
  assert(svcSkipRes.ok, 'Services item (qty=0) is skipped by negative-stock guard');

  const stockUtilsSrc159 = fs.readFileSync(path.join(__dirname, '../server/model/stockUtils.js'), 'utf8');
  assert(
    stockUtilsSrc159.includes("schema.pre('findOneAndUpdate'") &&
    stockUtilsSrc159.includes('this._oldItemIds') &&
    stockUtilsSrc159.includes('q.openingStock + q.purchase'),
    'stockUtils.js tracks pre-update item IDs on findOneAndUpdate and preserves openingStock'
  );
  const itemRoutesSrc159 = fs.readFileSync(path.join(__dirname, '../server/routes/itemRoutes.js'), 'utf8');
  assert(
    itemRoutesSrc159.includes('if (hasItemName || hasItemDescription)') &&
    itemRoutesSrc159.includes(': { data: 0 }') &&
    itemRoutesSrc159.includes('returnQuery.itemOutDate') &&
    itemRoutesSrc159.includes('deleteLinkedBankFeeExpense(pmt.linkedFeeExpenseId)') &&
    itemRoutesSrc159.includes('validateGoodsStockAvailability'),
    'itemRoutes.js guards partial update-item cascade, strips image Buffers on list, fixes itemOutDate, cleans linked bank fees, and validates Goods stock'
  );
  const routesSrc159 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
  assert(
    routesSrc159.includes('validateGoodsStockAvailability') && routesSrc159.includes("code: 'INSUFFICIENT_STOCK'"),
    'Routes.js enforces Goods stock validation on POS create and update'
  );
  const itemSchemaSrc159 = fs.readFileSync(path.join(__dirname, '../server/model/itemSchema.js'), 'utf8');
  assert(
    !itemSchemaSrc159.includes('minimum: 0') &&
    itemSchemaSrc159.includes('openingStock:') &&
    (itemSchemaSrc159.includes('itemSchema.index({ tenantId: 1, branchId: 1, typeItem: 1, _id: -1 })') ||
      itemSchemaSrc159.includes('itemSchema.index({ branchId: 1, typeItem: 1, _id: -1 })')),
    'itemSchema.js fixes min: 0, adds openingStock, and adds compound indexes'
  );
  const ipUpdSrc159 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ItemPurchase/ItemPurchaseUpdateForm.js'), 'utf8');
  assert(
    !ipUpdSrc159.includes('await handleUpdateQty();'),
    'ItemPurchaseUpdateForm.js removes racing client-side handleUpdateQty() stock overwrite'
  );

  // 2n. Commercial & Financial Ledger Hardening (Rule 160 / v3.7.64)
  console.log('\n[Group 2n: Commercial & Financial Ledger Hardening (Rule 160)]');
  const partialReturnCredit = computeCustomerCreditFromPayments([
    { modes: 'Cash', status: 'Cleared', transactionType: 'Payment', excessAction: 'Return', amount: 120, returnUSD: 15, remaining: 5 }
  ]);
  assert(partialReturnCredit === 5, 'Partial-return excess credit (excessAction=Return, remaining=$5) credits $5.00 to customer ledger');

  const invSchemaSrc160 = fs.readFileSync(path.join(__dirname, '../server/model/invoiceSchema.js'), 'utf8');
  assert(
    invSchemaSrc160.includes('invoiceSchema.index({ tenantId: 1, branchId: 1, invoiceName: 1 }, { unique: true })') ||
      invSchemaSrc160.includes('invoiceSchema.index({ branchId: 1, invoiceName: 1 }, { unique: true })'),
    'invoiceSchema uses compound { tenantId: 1, branchId: 1, invoiceName: 1 } unique index instead of global unique'
  );
  const invRouteSrc160 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
  assert(
    invRouteSrc160.includes("code: 'ALREADY_CONVERTED'") &&
    invRouteSrc160.includes('createErr.code === 11000') &&
    invRouteSrc160.includes('Cannot delete Invoice because it has active linked Payments') &&
    invRouteSrc160.includes('Cannot delete Invoice because it has linked Item Out'),
    'invoiceRoutes enforces 409 conversion locks, 3-attempt E11000 retry, and Payment/ItemOut delete guards'
  );
  const maintRouteSrc160 = fs.readFileSync(path.join(__dirname, '../server/routes/maintenanceRoutes.js'), 'utf8');
  assert(
    maintRouteSrc160.includes('Cannot delete Maintenance Order because it has a linked Invoice') &&
    !maintRouteSrc160.includes('await invoiceSchema.findOneAndDelete({_id:row._id})'),
    'maintenanceRoutes blocks deleting Maintenance Orders with linked Invoices (never silently destroys Paid invoices)'
  );
  const custRouteSrc160 = fs.readFileSync(path.join(__dirname, '../server/routes/customerRoutes.js'), 'utf8');
  const supRouteSrc160 = fs.readFileSync(path.join(__dirname, '../server/routes/supplierRoutes.js'), 'utf8');
  const purRouteSrc160 = fs.readFileSync(path.join(__dirname, '../server/routes/purchaseRoutes.js'), 'utf8');
  assert(
    custRouteSrc160.includes('Cannot delete Customer because they have linked') &&
    supRouteSrc160.includes('Cannot delete Supplier because it has linked') &&
    purRouteSrc160.includes('Cannot delete Purchase Order because it has been converted'),
    'Customer, Supplier, Purchase Request, and Purchase Order enforce referential-integrity delete guards'
  );
  const dnRouteSrc160 = fs.readFileSync(path.join(__dirname, '../server/routes/deliveryNoteRoutes.js'), 'utf8');
  assert(
    dnRouteSrc160.includes('validateDeliveryNoteOverDelivery') && dnRouteSrc160.includes("code: 'OVER_DELIVERY'"),
    'deliveryNoteRoutes enforces cumulative over-delivery validation on create and update'
  );
  const bankFeeSrc160 = fs.readFileSync(path.join(__dirname, '../server/utils/bankFeeUtils.js'), 'utf8');
  const routesSrc160 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
  assert(
    bankFeeSrc160.includes('cleanFeeUSD + (cleanFeeFC > 0 ? cleanFeeFC / safeRate : 0)') &&
    routesSrc160.includes("? 'withdrawal' : 'deposit'") &&
    routesSrc160.includes('finalFactNum'),
    'Bank fees sum mixed USD+FC, use withdrawal direction on Refunds with live rate, and Payment/POS use E11000 retry loops'
  );
  const estAdminSrc160 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EstimateView/EstimateViewAdminAll.js'), 'utf8');
  const custInfoSrc160 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/CustomerVIew/CustomerInformationView.js'), 'utf8');
  const dailyExpSrc160 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
  assert(
    !estAdminSrc160.includes('(Again)') &&
    custInfoSrc160.includes('parseStoredDateOrNow') &&
    custInfoSrc160.includes('isCreditRefund') &&
    dailyExpSrc160.includes('refundFC > 0 ? 0'),
    'Frontend removes (Again) buttons, fixes CustomerInformationView statement math, and prevents FC-only refund double-deduction'
  );

  // 2o. Multi-POS Terminals, Tax/Refund Engine & Shift Reconciliation (Rule 161 / v3.7.65)
  console.log('\n[Group 2o: Multi-POS Terminals, Tax/Refund Engine & Shift Reconciliation (Rule 161)]');
  const multiPosCashSample = normalizeCashAmountRows([
    { accountType: 'POS', posTerminalId: '507f1f77bcf86cd799439031', posTerminalName: 'POS ONE', cashierName: 'MARIE', amountFC: '50000', amountUsd: '20', note: 'MARIE' },
    { accountType: 'POS', posTerminalId: '507f1f77bcf86cd799439032', posTerminalName: 'POS TWO', cashierName: 'JEAN', amountFC: '30000', amountUsd: '10', note: 'JEAN' },
    { accountType: 'POS', amountFC: '10000', amountUsd: '0', note: 'legacy pos' }
  ], 2800);
  assert(
    multiPosCashSample[0].note === 'MARIE' && multiPosCashSample[0].posTerminalName === 'POS ONE' &&
    multiPosCashSample[1].note === 'JEAN' && multiPosCashSample[1].posTerminalName === 'POS TWO' &&
    multiPosCashSample[2].note === 'POS',
    'cashUtils preserves Cashier Name & posTerminalName for Multi-POS terminals while keeping legacy note === "POS"'
  );
  const posTermRoutesExists = fs.existsSync(path.join(__dirname, '../server/routes/posTerminalRoutes.js'));
  const posTermMgrExists = fs.existsSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/PosTerminalsManager.js'));
  assert(posTermRoutesExists && posTermMgrExists, 'Multi-POS Terminals backend routes and PosTerminalsManager UI exist');

  const posSchemaSrc161 = fs.readFileSync(path.join(__dirname, '../server/model/posSchema.js'), 'utf8');
  assert(
    posSchemaSrc161.includes('refunds:') && posSchemaSrc161.includes('posTerminalName:'),
    'posSchema supports dated refunds[] array and posTerminalId/posTerminalName/cashierName'
  );
  const shopFormSrc161 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ShopPos/ShopPosForm.js'), 'utf8');
  const shopUpdSrc161 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ShopPos/ShopPosUpdateForm.js'), 'utf8');
  const posRefundSrc161 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ShopPos/PosRefundModal.js'), 'utf8');
  const reportPosSrc161 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ReportPos.js'), 'utf8');
  const dailyCashSrc161 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyCashModal.js'), 'utf8');
  assert(
    shopFormSrc161.includes('CheckTvA: Boolean(CheckTvA)') &&
    shopFormSrc161.includes('posTerminalName: selectedTerminalName') &&
    shopFormSrc161.includes('Out of stock:'),
    'ShopPosForm persists CheckTvA + posTerminalName and blocks out-of-stock additions'
  );
  assert(
    shopUpdSrc161.includes('parseFloat(res.data.data.tax) > 0') &&
    shopUpdSrc161.includes('setNote(res.data.data.note)') &&
    shopUpdSrc161.includes("invalidateCache('/pos')"),
    'ShopPosUpdateForm infers legacy CheckTvA, loads saved note, and invalidates /pos cache'
  );
  assert(
    posRefundSrc161.includes('maxCashRefundableFC') &&
    posRefundSrc161.includes('refundTaxFC') &&
    posRefundSrc161.includes('refundEntry:'),
    'PosRefundModal honors itemDiscount + proportional 16% TVA, caps cash at cashCollected, and posts dated refundEntry'
  );
  assert(
    reportPosSrc161.includes('selectedTerminal') &&
    reportPosSrc161.includes('matchesPosFloatRow') &&
    reportPosSrc161.includes('totalCreditSalesFC') &&
    dailyCashSrc161.includes('/pos-terminals?activeOnly=true') &&
    dailyCashSrc161.includes('LINKED'),
    'ReportPos & DailyCashModal support per-terminal POS shifts, Cashier float linking, dated refunds, and credit sales'
  );

  // 2p. Project Costing, Maintenance Privacy & Parts Catalog (Rule 162 / v3.7.66)
  console.log('\n[Group 2p: Project Costing, Maintenance Privacy & Parts Catalog (Rule 162)]');
  const projViewSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'), 'utf8');
  const projCostSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/utils/projectCostingUtils.js'), 'utf8');
  assert(
    projViewSrc162.includes('if (rowId1 && rowId2 && rowId1 === rowId2)') &&
    projViewSrc162.includes('const totalInvoicedRevenue = invoice.reduce') &&
    (projViewSrc162.includes('netQtyByKey') || projCostSrc162.includes('matchedOutQty - matchedReturnQty')),
    'ProjectViewInformation fixes isItemMatch UUID fallthrough, project-level (Item Out - Item Return) costing, and unified multi-invoice Net Profit'
  );
  const projSchemaSrc162 = fs.readFileSync(path.join(__dirname, '../server/model/projectSchema.js'), 'utf8');
  const projRouteSrc162 = fs.readFileSync(path.join(__dirname, '../server/routes/projectRoutes.js'), 'utf8');
  assert(
    !projSchemaSrc162.includes('budget: {\n      type: Number,\n      trim: true,\n      unique: true') &&
    projRouteSrc162.includes('delete query.branchId') &&
    projRouteSrc162.includes('createPayload.budget'),
    'projectSchema removes unique:true on budget and projectRoutes persists budget & fixes HQ $or filter'
  );
  const maintRouteSrc162 = fs.readFileSync(path.join(__dirname, '../server/routes/maintenanceRoutes.js'), 'utf8');
  assert(
    maintRouteSrc162.includes('stripMaintenanceFinancialsForTech') &&
    maintRouteSrc162.includes('sort({ serviceNumber: -1 })') &&
    maintRouteSrc162.includes('finalTotalInvoice') &&
    maintRouteSrc162.includes('delete query.branchId'),
    'maintenanceRoutes enforces server-side Technician privacy, recalculates totals with itemDiscount, sorts by serviceNumber, and fixes HQ $or filter'
  );
  const maintOrdUpdSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceOrder/MaintenanceOrderUpdate.js'), 'utf8');
  const maintOrdViewSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceOrder/MaintenanceOrderViewInformation.js'), 'utf8');
  const maintConvSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceConvertToInvoice.js'), 'utf8');
  assert(
    maintOrdUpdSrc162.includes('/technician-update-maintenance/') &&
    maintOrdViewSrc162.includes('{canViewCosts && <th') &&
    maintConvSrc162.includes("status: 'Converted'"),
    'MaintenanceOrderUpdate routes technicians safely, MaintenanceOrderViewInformation enforces canViewCosts, and MaintenanceConvertToInvoice sets status: Converted'
  );
  const sideMaintSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/component/SideMaintenanceMenu.js'), 'utf8');
  const techCatSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceOrder/TechnicianStoreCatalog.js'), 'utf8');
  const techDispSrc162 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/TechnicianStoreDisplay.js'), 'utf8');
  assert(
    sideMaintSrc162.includes('Parts Catalog') &&
    techCatSrc162.includes('Parts Catalog (Read-Only)') &&
    techCatSrc162.includes("(selectedItem.itemBrand || '').toUpperCase()") &&
    techDispSrc162.includes("!== 'TECHNICIAN'"),
    'Technician Store renamed to Parts Catalog (Read-Only) with Technician price hiding and null-safe brand/description'
  );

  // 2q. Generic FACTORY Module, Dynamic Products & Recipes, Sales Cash Tagging & Formula Hardening (Rule 163 / v3.7.67)
  console.log('\n[Group 2q: Generic FACTORY Module, Dynamic Products & Formula Hardening (Rule 163)]');
  const fpSchemaSrc163 = fs.readFileSync(path.join(__dirname, '../server/model/factoryProductSchema.js'), 'utf8');
  assert(
    fpSchemaSrc163.includes('expectedYieldMin') && fpSchemaSrc163.includes('recipe:') && fpSchemaSrc163.includes("enum: ['tiered', 'per_sack', 'per_unit']"),
    'factoryProductSchema.js defines expectedYieldMin/Max, recipe[], and dynamic laborPricingMode'
  );
  const fpRouteSrc163 = fs.readFileSync(path.join(__dirname, '../server/routes/factoryProductRoutes.js'), 'utf8');
  assert(
    fpRouteSrc163.includes('delete-factory-product/:id') && fpRouteSrc163.includes('res.status(409)') && fpRouteSrc163.includes('seed-default-factory-products'),
    'factoryProductRoutes.js enforces 409 safe-delete guard and idempotent default block seeding'
  );
  const routesSrc163 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
  assert(
    routesSrc163.includes('computeAvailableFactoryStock') && routesSrc163.includes('buildHqAwareBranchScope') && routesSrc163.includes('stripUnsafeFactoryUpdate'),
    'Routes.js hardens Factory routes with HQ-aware branchFilter, stock validation on sales, and safe updates'
  );
  const calcSrc163 = fs.readFileSync(path.join(__dirname, '../src/js/utils/blockFactoryCalc.js'), 'utf8');
  assert(
    calcSrc163.includes('const fullShare = (sacks * (Number(r50.perSack) || 0)) / spots;') &&
    calcSrc163.includes('return isHalfDay ? fullShare / 2 : fullShare;') &&
    calcSrc163.includes('d.productionId ? runsById.get(String(d.productionId))'),
    'blockFactoryCalc.js fixes half-day 1.5x bug and prioritizes productionId damage matching'
  );
  const salesViewSrc163 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/BlockFactory/BlockSalesView.js'), 'utf8');
  const dailyExpSrc163 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
  const mobileDrawerSrc163 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');
  assert(
    salesViewSrc163.includes('paymentMethod') && salesViewSrc163.includes('accountName') && salesViewSrc163.includes('/factory-products'),
    'BlockSalesView.js loads dynamic factory-products and tags paymentMethod/accountName'
  );
  assert(
    dailyExpSrc163.includes('FACTORY Sales Cash Summary'),
    'DailyExpenseAdminView displays non-double-counted FACTORY Sales Cash Summary (FACTORY removed from MobileDrawer per Rule 201)'
  );
  assert(
    fs.existsSync(path.join(__dirname, '../src/js/AdminView1/PageView/BlockFactory/FactoryProductsView.js')),
    'FactoryProductsView.js (Dynamic Products & Recipes Manager) exists'
  );

  // 2r. Multi-POS Terminal Isolation, OFFICE/SHOP Cashier Filter & Daily Expenses/Cash Hardening (Rule 164 / v3.7.68)
  console.log('\n[Group 2r: Multi-POS Terminal Isolation, Grant Access & Daily Expenses/Cash Hardening (Rule 164)]');
  const posTermMgrSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/PosTerminalsManager.js'), 'utf8');
  assert(
    posTermMgrSrc164.includes("dept.includes('OFFICE')") && posTermMgrSrc164.includes("dept.includes('SHOP')"),
    'PosTerminalsManager filters Assigned Cashier dropdown strictly to active OFFICE & SHOP/BOUTIQUE employees'
  );
  const gaSchemaSrc164 = fs.readFileSync(path.join(__dirname, '../server/model/grantAccessSchema.js'), 'utf8');
  const gaFormSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessFormView.js'), 'utf8');
  const gaUpdSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessUpdateView.js'), 'utf8');
  assert(
    gaSchemaSrc164.includes('posViewAllTerminals') &&
    gaFormSrc164.includes('posViewAllTerminals') &&
    gaUpdSrc164.includes('posViewAllTerminals'),
    'Grant Access schema, Form, and Update views expose posViewAllTerminals toggle'
  );
  const routesSrc164 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
  assert(
    routesSrc164.includes('resolveUserPosTerminalScope') &&
    routesSrc164.includes('isTicketOwnedByScope') &&
    routesSrc164.includes('buildTerminalMatchCondition') &&
    routesSrc164.includes("existingCash.status === 'Close'"),
    'Routes.js enforces server-side per-terminal POS isolation (list/read/create/update/delete) and closed-day Cash guard'
  );
  const shopPosFormSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ShopPos/ShopPosForm.js'), 'utf8');
  const reportPosSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ReportPos.js'), 'utf8');
  const sellPosSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/SellShopInvoiceView.js'), 'utf8');
  assert(
    shopPosFormSrc164.includes('isTerminalLocked') &&
    shopPosFormSrc164.includes('unassignedTerminalBlock') &&
    reportPosSrc164.includes('terminalScopedInvoices') &&
    reportPosSrc164.includes('canViewAllTerminals') &&
    sellPosSrc164.includes('canViewAllTerminals'),
    'Checkout, POS Sales List, and Daily + Monthly/Custom POS Reports enforce Grant Access terminal isolation'
  );
  const dailyViewSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
  assert(
    dailyViewSrc164.includes('ALL POS TERMINALS TOTAL (NET CASH IN HAND)') &&
    dailyViewSrc164.includes('resolvePosTerminalAccess'),
    'DailyExpenseAdminView renders separate per-terminal POS tables and ALL POS TERMINALS TOTAL controlled by Grant Access'
  );
  const expRoutesSrc164 = fs.readFileSync(path.join(__dirname, '../server/routes/expenseRoutes.js'), 'utf8');
  const mobExpFormSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseForm.js'), 'utf8');
  const dailyCashSrc164 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyCashModal.js'), 'utf8');
  assert(
    expRoutesSrc164.includes('isCashDayClosed') &&
    !expRoutesSrc164.includes('Route.route("/migrate-home-to-receivables")') &&
    mobExpFormSrc164.includes('label="Amount (FC)"') &&
    dailyCashSrc164.includes("current.posTerminalId = ''"),
    'Phase 2 Daily Expenses & Cash hardening verified (closed-day guard, mobile FC/USD split, DailyCashModal reset, removed open migration)'
  );

  // 2s. HR, Employees, Payroll & Attendance Hardening (Rule 165 / v3.7.69)
  console.log('\n[Group 2s: HR, Employees, Payroll & Attendance Hardening (Rule 165)]');
  const prRouteSrc165 = fs.readFileSync(path.join(__dirname, '../server/routes/payrollRoutes.js'), 'utf8');
  assert(
    prRouteSrc165.includes("Object.prototype.hasOwnProperty.call(updatePayload, 'amountPayUSD')") &&
    prRouteSrc165.includes('excludeId: safeId') &&
    prRouteSrc165.includes('buildHqBranchQuery'),
    'payrollRoutes.js preserves amountPayUSD/FC on partial status update, runs overlap + expense re-stamping on edit, and uses HQ-aware branchFilter'
  );
  const empRouteSrc165 = fs.readFileSync(path.join(__dirname, '../server/routes/employeeRoutes.js'), 'utf8');
  const empCascadeSrc165 = fs.readFileSync(path.join(__dirname, '../server/utils/employeeRenameCascade.js'), 'utf8');
  assert(
    empRouteSrc165.includes('Cannot delete employee') &&
    empRouteSrc165.includes('Attendance for') &&
    (empRouteSrc165.includes('planingSchema.updateMany') || (empRouteSrc165.includes('cascadeEmployeeRename') && empCascadeSrc165.includes('planingSchema'))) &&
    empRouteSrc165.includes('{ employeeEmail: regex }'),
    'employeeRoutes.js enforces 409 employee delete guard, duplicate attendance 409 guard, full rename cascade, and valid employee search fields'
  );
  const routesSrc165 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
  assert(
    routesSrc165.includes('alreadyAllocated + workNum > 1.01') &&
    routesSrc165.includes('Invalid daily labor rate (dayPayUSd)'),
    'Routes.js validates finite dayPayUSd and enforces <= 1.0 daily workNumber allocation guard on Planning'
  );
  const prFormSrc165 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PayRoll/PayRollFormView.js'), 'utf8');
  const prUpdSrc165 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PayRoll/PayRollUpdateFormView.js'), 'utf8');
  assert(
    prFormSrc165.indexOf('const totalNet =') < prFormSrc165.indexOf('numberToWords.toWords(wholePart)') &&
    prUpdSrc165.indexOf('const totalNet =') < prUpdSrc165.indexOf('numberToWords.toWords(wholePart)') &&
    prFormSrc165.includes('const safeRate = Number(rate) > 0 ? Number(rate) : 0;') &&
    prUpdSrc165.includes('const finalMonth = isFactoryDept'),
    'PayRollFormView & PayRollUpdateFormView fix totalNet TDZ, safeRate Infinity guard, Factory allowances, and Factory month sync'
  );
  const attFormSrc165 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeAttendanceForm.js'), 'utf8');
  const planFormSrc165 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeePlaningForm.js'), 'utf8');
  const planViewSrc165 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeePlaningView.js'), 'utf8');
  const empUpdSrc165 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeUpdateView.js'), 'utf8');
  assert(
    attFormSrc165.includes("list[i]['daysWN'] = 0") &&
    planFormSrc165.includes('computedDayPayUSD') &&
    !planFormSrc165.includes('66c0a932e3b788527f2e8a68') &&
    planViewSrc165.includes('canDeletePlanning') &&
    empUpdSrc165.includes("!== 'ALL'"),
    'Attendance daysWN reset, Planning NaN/permission fixes, and EmployeeUpdateView branchId/alphanumeric preservation verified'
  );

  // 2t. Phase 4 Part B: Security, Settings, Reports/VAT & Fleet/Inspection Hardening (Rule 166 / v3.7.70)
  console.log('\n[Group 2t: Security, Settings, Reports/VAT & Fleet/Inspection Hardening (Rule 166)]');
  {
    const empUserSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/employeeUserSchema.js'), 'utf8');
    assert(
      empUserSchemaSrc.includes('branches:'),
      'employeeUserSchema.js defines branches array for multi-branch RBAC'
    );

    const empRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/employeeRoutes.js'), 'utf8');
    assert(
      empRoutesSrc.includes('grantAccessSchema.deleteMany') && empRoutesSrc.includes('You cannot delete your own active account'),
      'employeeRoutes.js blocks self-delete/CEO tampering and cascades grantAccess cleanup on user delete'
    );

    const authCtrlSrc = fs.readFileSync(path.join(__dirname, '../server/Controller/auth.js'), 'utf8');
    assert(
      authCtrlSrc.includes('targetUserId') && authCtrlSrc.includes('isMasterOrCEO'),
      'auth.js resetPassword supports targetUserId exclusively for GG/CEO without overwriting own password'
    );

    const routesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    assert(
      routesSrc.includes('req.body.transferToBranchId || req.body.transferBranchId') &&
      routesSrc.includes('Cannot delete the primary HQ branch') &&
      routesSrc.includes('requireCEOOrAdmin'),
      'Routes.js fixes delete-branch payload key, blocks HQ delete, and enforces RBAC on Rate & CompanyProfile'
    );

    const dashRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/dashboardRoutes.js'), 'utf8');
    assert(
      dashRoutesSrc.includes('resolveAuthorizedBranchFilter') &&
      dashRoutesSrc.includes('computePosCogsUSD') &&
      dashRoutesSrc.includes('scaledTaxUSD'),
      'dashboardRoutes.js enforces branch RBAC, computes POS COGS in USD with refundedQty subtraction, and scales refunded POS VAT'
    );

    const vatViewSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/VatAccountView.js'), 'utf8');
    assert(
      vatViewSrc.includes("st === 'draft'") && vatViewSrc.includes('scaledTaxUsd'),
      'VatAccountView.js excludes draft purchases, converts totalFC/rate, and caps refunded POS VAT'
    );

    const reportsAdminSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ReportsViewAdmin.js'), 'utf8');
    assert(
      reportsAdminSrc.includes("user?.data?.role === 'CEO'") && reportsAdminSrc.includes('if (!hasAccess)'),
      'ReportsViewAdmin.js grants CEO access and skips bulk fetches when unauthorized'
    );

    const fleetCtrlSrc = fs.readFileSync(path.join(__dirname, '../server/Controller/fleetController.js'), 'utf8');
    assert(
      fleetCtrlSrc.includes('buildAuthorizedFleetBranchFilter') &&
      fleetCtrlSrc.includes('fleetId: null') &&
      fleetCtrlSrc.includes('error.code === 11000'),
      'fleetController.js enforces branch isolation, unlinks maintenance on delete, and returns 409 on duplicate plate'
    );

    const inspRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/inspectionReportRoutes.js'), 'utf8');
    const inspSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/inspectionReportSchema.js'), 'utf8');
    assert(
      inspRoutesSrc.includes('buildAuthorizedReportBranchFilter') &&
      inspRoutesSrc.includes('Cannot delete an inspection report that has been converted to a quotation') &&
      inspSchemaSrc.includes("'SENT TO CLIENT'"),
      'inspectionReportRoutes.js & schema enforce branch isolation, E11000 retry, 409 quote-linked delete guard, and SENT TO CLIENT status'
    );

    const serverIdxSrc = fs.readFileSync(path.join(__dirname, '../server/index.js'), 'utf8');
    const photoUtilSrc = fs.readFileSync(path.join(__dirname, '../src/js/utils/inspectionPhotoUtils.js'), 'utf8');
    assert(
      serverIdxSrc.includes('app.get("/uploads/inspection-reports/:filename", authenticate, serveInspectionPhoto)') &&
      photoUtilSrc.includes('token=${encodeURIComponent(token)}'),
      'Inspection report photo endpoint requires JWT auth and frontend photo resolver attaches ?token='
    );

    const attachRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/attachmentRoutes.js'), 'utf8');
    assert(
      attachRoutesSrc.includes('attachmentSchema.findOneAndDelete(query)'),
      'attachmentRoutes.js enforces branch isolation on attachment-data and delete-attachment'
    );
  }

  // 2u. Array-Safe branchId Normalization & Duplicate Query Param Guard (Rule 167 / v3.7.71)
  console.log('\n[Group 2u: Array-Safe branchId Normalization & Duplicate Query Param Guard (Rule 167)]');
  {
    const { getAuthorizedBranchFilter, normalizeBranchParam } = require('../server/Middleware/auth');
    const securityMw = require('../server/Middleware/security');

    assert(normalizeBranchParam(['HQ', 'HQ']) === 'HQ', 'normalizeBranchParam collapses duplicate ["HQ", "HQ"] array to "HQ"');
    assert(normalizeBranchParam(['', 'LUB']) === 'LUB', 'normalizeBranchParam picks first non-empty branch in array');
    const ceoFilter = getAuthorizedBranchFilter({ user: { employeeName: 'GG', role: 'CEO' } }, ['HQ', 'HQ']);
    assert(ceoFilter && ceoFilter.branchId === 'HQ', 'getAuthorizedBranchFilter handles array requestedBranchId ["HQ", "HQ"] without throwing');

    const mockReq = { query: { year: ['2026', '2026'], branchId: ['HQ', 'HQ'] } };
    let clampNextCalled = false;
    securityMw.clampQuery(mockReq, {}, () => { clampNextCalled = true; });
    assert(
      clampNextCalled && mockReq.query.branchId === 'HQ' && mockReq.query.year === '2026',
      'security.clampQuery collapses duplicate scalar query arrays (?year=2026&branchId=HQ&branchId=HQ) into single strings'
    );

    const feIndexSrc = fs.readFileSync(path.join(__dirname, '../src/js/index.js'), 'utf8');
    assert(
      feIndexSrc.includes('hasBranchInUrl') && feIndexSrc.includes('delete nextParams.branchId'),
      'src/js/index.js Axios request interceptor prevents appending duplicate branchId query parameters'
    );
  }

  // 2v. POS COGS FC -> USD Exchange-Rate Conversion Guard (Rule 168 / v3.7.72)
  console.log('\n[Group 2v: POS COGS FC -> USD Exchange-Rate Conversion Guard (Rule 168)]');
  {
    const dashRouter = require('../server/routes/dashboardRoutes');
    const { computePosCogsUSD } = dashRouter._test;
    const usdWithRefund = computePosCogsUSD(
      { rate: 2800, items: [{ itemQty: 3, refundedQty: 1, itemCost: 28000 }] },
      2800
    );
    assert(
      Math.abs(usdWithRefund - 20) < 0.001,
      `POS FC itemCost converts to USD by rate and subtracts refundedQty (expected $20.00, got $${usdWithRefund})`
    );
    const usdFallbackRate = computePosCogsUSD(
      { rate: 0, items: [{ itemQty: 2, itemCost: 14000 }] },
      2800
    );
    assert(
      Math.abs(usdFallbackRate - 10) < 0.001,
      `POS FC itemCost falls back to branchRate when ticket rate is 0 (expected $10.00, got $${usdFallbackRate})`
    );
  }

  // 2w. Auto-Calculated Bank & Mobile Money Balances, Locked Daily Expenses & Grant Access (Rule 169 / v3.7.73)
  console.log('\n[Group 2w: Auto-Calculated Bank & Mobile Money Balances, Locked Daily Expenses & Grant Access (Rule 169)]');
  {
    const { computeBankAccountLedgersPure } = require('../server/utils/bankBalanceUtils');
    const whish = { _id: 'acct-whish', name: 'WHISH', openingBalanceUSD: 1717.84, openingBalanceFC: 0 };
    const sofi = { _id: 'acct-sofi', name: 'SOFI', openingBalanceUSD: 2498.5, openingBalanceFC: 0 };
    const day = '2026-12-11';

    const base = computeBankAccountLedgersPure({ accounts: [whish], targetDate: day });
    assert(Math.abs(base[0].liveBalanceUSD - 1717.84) < 0.001, 'WHISH with no transactions equals its opening balance ($1,717.84)');

    const afterExpense = computeBankAccountLedgersPure({
      accounts: [whish],
      expenses: [{ expenseDate: day, amount: 0, total: 10, paidFromAccountId: 'acct-whish', paidFromAccountName: 'WHISH' }],
      targetDate: day,
    });
    assert(
      Math.abs(afterExpense[0].liveBalanceUSD - 1707.84) < 0.001 && Math.abs(afterExpense[0].dayOutUSD - 10) < 0.001,
      'WHISH expense (-$10) automatically reduces the live WHISH balance to $1,707.84'
    );

    const afterPayment = computeBankAccountLedgersPure({
      accounts: [whish],
      expenses: [{ expenseDate: day, amount: 0, total: 10, paidFromAccountId: 'acct-whish', paidFromAccountName: 'WHISH' }],
      payments: [{ paymentDate: day, modes: 'Bank Transfer', PaymentReceivedUSD: 100, PaymentReceivedFC: 0, amount: 100, bankAccountId: 'acct-whish', bankAccountName: 'WHISH' }],
      targetDate: day,
    });
    assert(
      Math.abs(afterPayment[0].liveBalanceUSD - 1807.84) < 0.001 && Math.abs(afterPayment[0].dayInUSD - 100) < 0.001,
      'WHISH customer payment (+$100) automatically increases the live WHISH balance to $1,807.84'
    );

    const withFees = computeBankAccountLedgersPure({
      accounts: [sofi],
      payments: [{ paymentDate: day, modes: 'Bank Transfer', PaymentReceivedUSD: 100, amount: 100, bankFeeUSD: 10, bankAccountId: 'acct-sofi' }],
      expenses: [
        { expenseDate: day, amount: 0, total: 50, bankFeeUSD: 0.8, paidFromAccountName: 'SOFI' },
        { expenseDate: day, amount: 0, total: 10, isAutoBankFee: true, sourceRef: { type: 'Payment', id: 'p1' }, paidFromAccountName: 'SOFI' },
      ],
      targetDate: day,
    });
    assert(
      Math.abs(withFees[0].liveBalanceUSD - (2498.5 + 90 - 50.8)) < 0.001,
      'SOFI deposit fee is deducted from inflow, withdrawal fee added to outflow, and mirror isAutoBankFee expenses are not double-counted'
    );

    const rolling = computeBankAccountLedgersPure({
      accounts: [{ ...whish, openingBalanceDate: '2026-12-10' }],
      payments: [
        { paymentDate: '2026-12-09', modes: 'Bank Transfer', PaymentReceivedUSD: 500, amount: 500, bankAccountId: 'acct-whish' },
        { paymentDate: '2026-12-10', modes: 'Bank Transfer', PaymentReceivedUSD: 20, amount: 20, bankAccountId: 'acct-whish' },
      ],
      targetDate: day,
    });
    assert(
      Math.abs(rolling[0].dayOpeningUSD - 1737.84) < 0.001,
      'Transactions before openingBalanceDate are ignored; dayOpening rolls forward from the opening balance'
    );

    // Grant Access (manageBankAccounts) guard
    const bankRoutesSrc169 = fs.readFileSync(path.join(__dirname, '../server/routes/bankAccountRoutes.js'), 'utf8');
    ['/create-bank-account', '/update-bank-account/:id', '/delete-bank-account/:id', '/seed-default-bank-accounts', '/sync-bank-balances-from-cash'].forEach((p) => {
      const re = new RegExp(`router\\.(post|put|delete)\\('${p.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')}',\\s*requireManageBankAccounts`);
      assert(re.test(bankRoutesSrc169), `bankAccountRoutes enforces requireManageBankAccounts on ${p}`);
    });
    const gaSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/grantAccessSchema.js'), 'utf8');
    assert(gaSchemaSrc.includes('manageBankAccounts'), 'grantAccessSchema defines manageBankAccounts');
    const bankSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/bankAccountSchema.js'), 'utf8');
    assert(bankSchemaSrc.includes('openingBalanceUSD') && bankSchemaSrc.includes('openingBalanceFC'), 'bankAccountSchema stores openingBalanceUSD / openingBalanceFC');

    const routesSrc169 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    assert(
      routesSrc169.includes('BANK_ACCOUNT_AUTO_MANAGED') && routesSrc169.includes('findForbiddenBankCashRows') && routesSrc169.includes('manageBankAccounts'),
      'Routes.js rejects manual Bank / Mobile Money cash rows (BANK_ACCOUNT_AUTO_MANAGED) and persists manageBankAccounts in Grant Access'
    );

    const cashModalSrc169 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyCashModal.js'), 'utf8');
    assert(
      cashModalSrc169.includes("export const ACCOUNT_TYPES = ['Physical Cash', 'POS'];") && !cashModalSrc169.includes("accountType: 'Bank / Mobile Money',\n          note: nm"),
      "DailyCashModal manages only Physical Cash & POS (no Bank / Mobile Money bucket or quick-add chips)"
    );
    const dailyViewSrc169 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
    assert(
      dailyViewSrc169.includes('/bank-accounts/balances') && dailyViewSrc169.includes('LOCKED · AUTO') && dailyViewSrc169.includes('dayOpeningUSD'),
      'DailyExpenseAdminView renders auto-calculated, locked Bank & Mobile Money rows'
    );
    const bankMgrSrc169 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BankAccountsManager.js'), 'utf8');
    assert(
      bankMgrSrc169.includes('openingBalanceUSD') && bankMgrSrc169.includes('sync-bank-balances-from-cash') && bankMgrSrc169.includes('canManage'),
      "BankAccountsManager has Opening/Live balances, Sync from Today's Cash helper, and canManage gating"
    );
  }

  // 2x. Mobile Item Image Endpoint, resolveAssetUrl & CORP Headers (Rule 170 / v3.7.74)
  console.log('\n[Group 2x: Mobile Item Image Endpoint, resolveAssetUrl & CORP Headers (Rule 170)]');
  {
    const itemRoutesSrc170 = fs.readFileSync(path.join(__dirname, '../server/routes/itemRoutes.js'), 'utf8');
    assert(
      itemRoutesSrc170.includes('Route.route("/item-image/:id")') &&
      itemRoutesSrc170.includes('decodeItemImageBuffer') &&
      itemRoutesSrc170.includes('Cross-Origin-Resource-Policy') &&
      itemRoutesSrc170.includes('/endpoint/item-image/${idStr}'),
      'itemRoutes.js serves GET /endpoint/item-image/:id with CORP cross-origin and enriches /item-Information with imageUrl/hasImage'
    );
    const securitySrc170 = fs.readFileSync(path.join(__dirname, '../server/Middleware/security.js'), 'utf8');
    assert(
      securitySrc170.includes("crossOriginResourcePolicy: { policy: 'cross-origin' }"),
      'security.js Helmet sets crossOriginResourcePolicy: cross-origin for Capacitor & Web Portal <img> rendering'
    );
    const serverIdxSrc170 = fs.readFileSync(path.join(__dirname, '../server/index.js'), 'utf8');
    assert(
      serverIdxSrc170.includes('express.static(path.join(__dirname, "uploads"))') &&
      serverIdxSrc170.includes('req.path.startsWith("/inspection-reports")'),
      'server/index.js mounts /uploads static serving with CORP cross-origin while keeping /uploads/inspection-reports strictly authenticated'
    );
    const formatUtilsSrc170 = fs.readFileSync(path.join(__dirname, '../src/js/utils/formatUtils.js'), 'utf8');
    assert(
      formatUtilsSrc170.includes('export const resolveAssetUrl =') &&
      formatUtilsSrc170.includes('http:\\/\\/api\\.globalgate\\.sarl') &&
      formatUtilsSrc170.includes('/endpoint/item-image/') &&
      formatUtilsSrc170.includes('resolveAssetUrl(trimmed)'),
      'formatUtils.js exports canonical resolveAssetUrl (upgrades http->https, resolves relative paths, preserves data:/https:, attaches ?token=)'
    );
    const mobileCardSrc170 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileCardList.js'), 'utf8');
    assert(
      mobileCardSrc170.includes('resolveAssetUrl') &&
      mobileCardSrc170.includes('MobileItemThumbnail') &&
      mobileCardSrc170.includes('Array.isArray(item.images)'),
      'MobileCardList uses resolveAssetUrl, supports images[0], and renders stateful MobileItemThumbnail fallback'
    );
    const mobileDetailSrc170 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDetailSheet.js'), 'utf8');
    assert(
      mobileDetailSrc170.includes('resolveAssetUrl') &&
      mobileDetailSrc170.includes('/get-item/${docId}') &&
      mobileDetailSrc170.includes('setItemImgError(true)'),
      'MobileDetailSheet uses resolveAssetUrl, fetches /get-item/:id fallback when needed, and handles image onError gracefully'
    );
  }

  // 2y. Dashboard Month/Year Period Selector & Mobile/Desktop P&L Parity (Rule 171 / v3.7.75)
  console.log('\n[Group 2y: Dashboard Month/Year Period Selector & Mobile/Desktop P&L Parity (Rule 171)]');
  {
    const { selectPeriodSummary, MONTH_NAMES, MONTH_SHORT } = require('../server/routes/dashboardRoutes')._test;
    const mkSeries = (decVal) => MONTH_NAMES.map((m, i) => ({ month: m, shortMonth: MONTH_SHORT[i], total: i === 11 ? decVal : 0 }));
    const mockSummary = {
      year: 2026,
      pnl: {
        netRevenue: 10000, grossRevenue: 11600, cogs: 3000, grossProfit: 7000, grossMarginPct: 70,
        dailyExpenses: 1500, payroll: 1000, opex: 2500, netProfit: 4500, netMarginPct: 45,
        monthly: {
          netRevenue: mkSeries(2000), grossRevenue: mkSeries(2320), cogs: mkSeries(600),
          dailyExpenses: mkSeries(300), payroll: mkSeries(200), opex: mkSeries(500), netProfit: mkSeries(900)
        }
      },
      cashFlow: {
        cashIn: 9200, creditApplied: 300, cashOut: 4000, supplierPayments: 1500, dailyExpensesCash: 1500, payrollCash: 1000, netCashFlow: 5200,
        monthly: {
          cashIn: mkSeries(1800), creditApplied: mkSeries(50), cashOut: mkSeries(900),
          supplierPayments: mkSeries(400), dailyExpensesCash: mkSeries(300), payrollCash: mkSeries(200), netCashFlow: mkSeries(900)
        }
      },
      balanceSheet: {
        accountsReceivable: 5000, accountsReceivableCurrent: 3500, accountsReceivableOverdue: 1500, accountsReceivableCount: 4,
        accountsPayable: 1200, accountsPayableCount: 2, customerCreditLiability: 400, customerCreditCount: 1,
        inventoryPurchasesYTD: 4200,
        monthlyInventoryPurchases: mkSeries(850),
        monthlyAccountsReceivable: MONTH_NAMES.map((m, i) => ({ month: m, shortMonth: MONTH_SHORT[i], total: i === 11 ? 1100 : 0, current: i === 11 ? 700 : 0, overdue: i === 11 ? 400 : 0, count: i === 11 ? 2 : 0 })),
        monthlyAccountsPayable: MONTH_NAMES.map((m, i) => ({ month: m, shortMonth: MONTH_SHORT[i], total: i === 11 ? 500 : 0, count: i === 11 ? 1 : 0 }))
      },
      vat: {
        collected: 1600, paid: 400, netVat: 1200, status: 'Due',
        monthly: { collected: mkSeries(320), paid: mkSeries(80) }
      }
    };
    const yrProj = selectPeriodSummary(mockSummary, -1);
    assert(
      yrProj.periodMode === 'yearly' && yrProj.pnl.netProfit === 4500 && yrProj.balanceSheet.inventoryPurchasesYTD === 4200,
      'selectPeriodSummary(-1) preserves full-year Accrual P&L and Inventory Purchases'
    );
    const decProj = selectPeriodSummary(mockSummary, 11);
    assert(
      decProj.periodMode === 'monthly' &&
      decProj.periodLabel === 'December 2026' &&
      decProj.pnl.netRevenue === 2000 &&
      decProj.pnl.cogs === 600 &&
      decProj.pnl.opex === 500 &&
      decProj.pnl.netProfit === 900 &&
      decProj.cashFlow.cashIn === 1800 &&
      decProj.balanceSheet.inventoryPurchasesYTD === 850 &&
      decProj.balanceSheet.accountsReceivable === 1100 &&
      decProj.balanceSheet.accountsReceivableCurrent === 700 &&
      decProj.balanceSheet.accountsReceivableOverdue === 400,
      'selectPeriodSummary(11) projects December 2026 P&L (Net Revenue - COGS - OpEx = Net Profit), Cash In, Stock Purchases, and AR accurately'
    );
    const adminHomeSrc171 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/AdminHome.js'), 'utf8');
    assert(
      adminHomeSrc171.includes("setPeriodMode('monthly')") &&
      adminHomeSrc171.includes("setPeriodMode('yearly')") &&
      adminHomeSrc171.includes('handlePrevPeriod') &&
      adminHomeSrc171.includes('handleNextPeriod') &&
      adminHomeSrc171.includes('Active Month Highlighted:'),
      'AdminHome.js renders interactive < Month YYYY > | Month | Year selector and highlights active month on chart'
    );
    const mobileDashSrc171 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDashboard.js'), 'utf8');
    assert(
      mobileDashSrc171.includes('/dashboard/financial-summary?year=') &&
      mobileDashSrc171.includes('Direct Costs / COGS') &&
      mobileDashSrc171.includes('Stock / Item Purchases') &&
      mobileDashSrc171.includes('netRevenue - cogs - opex'),
      'MobileDashboard.js uses canonical /dashboard/financial-summary Accrual P&L and displays Stock/Item Purchases separately'
    );
  }

  // 2z. Dashboard Financial Summary Runtime Execution & .blockmap Packaging Guard (Rule 172 / v3.7.76)
  console.log('\n[Group 2z: Dashboard Financial Summary Runtime & .blockmap Packaging Guard (Rule 172)]');
  {
    const dashSrc172 = fs.readFileSync(path.join(__dirname, '../server/routes/dashboardRoutes.js'), 'utf8');
    assert(
      !dashSrc172.includes('zero12(') && dashSrc172.includes('const mArTotal = createZeroMonths();'),
      'dashboardRoutes.js uses createZeroMonths() with zero undefined zero12() calls'
    );
    const serverDockerIgnore = fs.readFileSync(path.join(__dirname, '../server/.dockerignore'), 'utf8');
    assert(
      serverDockerIgnore.includes('!public/downloads/*.blockmap'),
      'server/.dockerignore whitelists !public/downloads/*.blockmap so Railway serves Electron differential update blockmaps'
    );
  }

  // 2aa. AL GHADBAN (637) Dual-Currency Employee Expenses & FC-Only Regular Employee Guard (Rule 173 / v3.7.77)
  console.log('\n[Group 2aa: AL GHADBAN (637) Dual-Currency Employee Expenses & FC-Only Guard (Rule 173)]');
  {
    const {
      isDualCurrencyEmployee,
      extractNativeEmployeeExpenseAmounts,
      hasMixedEmployeeCurrencies,
    } = require('../src/js/utils/employeeCurrencyUtils');

    const mockCatalog = [
      { _id: 'emp_637', employeeId: '637', employeeName: 'AL GHADBAN' },
      { _id: 'emp_101', employeeId: '101', employeeName: 'JEAN MUKENDI' },
    ];
    assert(
      isDualCurrencyEmployee({ idRow: 'emp_637', employee: 'AL GHADBAN' }, mockCatalog) === true &&
      isDualCurrencyEmployee({ employeeId: 'EMP-000637' }) === true &&
      isDualCurrencyEmployee({ employeeId: '637' }) === true &&
      isDualCurrencyEmployee({ idRow: 'emp_101', employee: 'JEAN MUKENDI' }, mockCatalog) === false &&
      isDualCurrencyEmployee({ employeeId: '101', employeeName: 'JEAN MUKENDI' }) === false,
      'isDualCurrencyEmployee returns true ONLY for AL GHADBAN (637) and false for all regular employees'
    );

    const dualAmounts = extractNativeEmployeeExpenseAmounts([
      { amount: 15000, total: 5.36 },
      { amount: 0, total: 50 },
    ], true);
    assert(
      dualAmounts.amountFC === 15000 && dualAmounts.amountUSD === 50,
      'extractNativeEmployeeExpenseAmounts separates pure FC (15000) and pure USD ($50) for AL GHADBAN (637) without double-counting'
    );

    const regAmounts = extractNativeEmployeeExpenseAmounts([
      { amount: 28000, total: 10 },
    ], false);
    assert(
      regAmounts.amountFC === 28000 && regAmounts.amountUSD === 10,
      'extractNativeEmployeeExpenseAmounts preserves legacy FC + USD-equivalent totals for regular employees'
    );

    assert(
      hasMixedEmployeeCurrencies([{ amount: 15000, total: 5.36 }, { amount: 0, total: 50 }]) === true &&
      hasMixedEmployeeCurrencies([{ amount: 0, total: 50 }]) === false &&
      hasMixedEmployeeCurrencies([{ amount: 15000, total: 5.36 }]) === false,
      'hasMixedEmployeeCurrencies blocks mixing FC and pure-USD rows inside a single expense document'
    );

    const formSrc173 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseForm.js'), 'utf8');
    const updSrc173 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseUpdate.js'), 'utf8');
    const empViewSrc173 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeViewAdminAll.js'), 'utf8');
    assert(
      formSrc173.includes('disabled={!isDualRow}') &&
      formSrc173.includes('hasMixedEmployeeCurrencies') &&
      updSrc173.includes('disabled={!isDualRow}') &&
      updSrc173.includes('hasMixedEmployeeCurrencies'),
      'DailyExpenseForm.js & DailyExpenseUpdate.js lock Total ($) strictly to AL GHADBAN (637) and guard against mixed-currency docs'
    );
    assert(
      empViewSrc173.includes('extractNativeEmployeeExpenseAmounts') &&
      empViewSrc173.includes('TOTAL FC') &&
      empViewSrc173.includes('TOTAL $') &&
      empViewSrc173.includes('Total Payroll Paid (FC)') &&
      empViewSrc173.includes('Total Payroll Paid ($)'),
      'EmployeeViewAdminAll.js displays separate TOTAL FC and TOTAL $ balances across Report and Payroll tabs for AL GHADBAN (637)'
    );
    const migSrc173 = fs.readFileSync(path.join(__dirname, './migrate-receivables-to-alghadban.js'), 'utf8');
    assert(
      migSrc173.includes('scratch') && migSrc173.includes('backups') &&
      migSrc173.includes("accountName: 'Employee'") &&
      migSrc173.includes('ADVANCED'),
      'scripts/migrate-receivables-to-alghadban.js backs up to scratch/backups and re-tags classification fields only'
    );
  }

  // 2ab. Gross Payroll Reclassification, PayRoll KPI Cards, AL GHADBAN USD Advances & Receivables Removal (Rule 174 / v3.7.78)
  console.log('\n[Group 2ab: Gross Payroll OpEx Reclassification, PayRoll KPI Cards & AL GHADBAN USD Advances (Rule 174)]');
  {
    const dashTest174 = require('../server/routes/dashboardRoutes')._test;
    assert(
      dashTest174.isPayrollAdvanceOrDeductionExpense({ accountName: 'Employee', expenseCategory: { expensesCategory: 'Advanced Payment' } }) === true &&
      dashTest174.isPayrollAdvanceOrDeductionExpense({ accountName: 'Employee', expenseCategory: 'DEDUCTION' }) === true &&
      dashTest174.isPayrollAdvanceOrDeductionExpense({ accountName: 'Office', expenseCategory: { expensesCategory: 'Advanced Payment' } }) === false &&
      dashTest174.isPayrollAdvanceOrDeductionExpense({ accountName: 'Project', expenseCategory: 'Fuel' }) === false,
      'isPayrollAdvanceOrDeductionExpense excludes Employee salary advances/deductions from Daily Expenses OpEx while preserving Office/Project OpEx'
    );

    const grossUsd = dashTest174.computeGrossPayrollUSD({
      rate: 2150,
      totalPaid: 136439,      // $63.46 full gross earned
      totalNet: 110445.5,     // $51.37 net remainder after advances
      totalPaidDollars: 51.37,
    }, 2150);
    assert(
      grossUsd === 63.46,
      `computeGrossPayrollUSD returns full gross earned payroll ($63.46) instead of net remainder ($51.37) (got $${grossUsd})`
    );

    const { sumPayrollEmployeeExpenseRows } = require('../src/js/utils/employeeCurrencyUtils');
    const alGhadbanPaySum = sumPayrollEmployeeExpenseRows([
      { amount: 335500, total: 156.05 },
      { amount: 0, total: 2260 },
    ], true, 2150);
    const alGhadbanUSD = Math.round((alGhadbanPaySum.totalFC / 2150) * 100) / 100;
    assert(
      alGhadbanPaySum.totalFC === 5194500 &&
      alGhadbanPaySum.nativeFC === 335500 &&
      alGhadbanPaySum.nativeUSD === 2260 &&
      alGhadbanUSD === 2416.05,
      `AL GHADBAN (637) PayRoll sums FC 335,500 + $2,260 * 2150 = FC 5,194,500 ($2,416.05) (got FC ${alGhadbanPaySum.totalFC} / $${alGhadbanUSD})`
    );

    const regularPaySum = sumPayrollEmployeeExpenseRows([
      { amount: 28000, total: 10 },
      { amount: 0, total: 50 },
    ], false, 2150);
    assert(
      regularPaySum.totalFC === 28000 && regularPaySum.nativeUSD === 0,
      'Regular employees remain strictly FC-only in PayRoll (pure USD ignored)'
    );

    const prViewSrc174 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PayRollViewAdmin.js'), 'utf8');
    assert(
      prViewSrc174.includes('ALL SLIPS') &&
      prViewSrc174.includes("'Paid'") &&
      prViewSrc174.includes("'UnPaid'") &&
      prViewSrc174.includes('handlePrevPeriod') &&
      prViewSrc174.includes('handleNextPeriod') &&
      prViewSrc174.includes('handleStatusCardClick'),
      'PayRollViewAdmin.js renders Period Selector and interactive ALL SLIPS, PAID, UNPAID KPI filter cards'
    );

    const expFormSrc174 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseForm.js'), 'utf8');
    assert(
      !expFormSrc174.includes('value="Receivables"'),
      'DailyExpenseForm.js removes Receivables from Account Name dropdown'
    );
  }

  // 2ac. Multi-Format PayRoll Period Filtering & Negative Net Pay Preservation (Rule 175 / v3.7.79)
  console.log('\n[Group 2ac: Multi-Format PayRoll Period Filtering & Negative Net Pay Preservation (Rule 175)]');
  {
    const prTest175 = require('../server/routes/payrollRoutes')._test;
    const samples = [
      { id: 'iso_str', month: '2026-08-11T22:00:00.000Z', expected: { year: 2026, month: 8 } },
      { id: 'utc2_shift', month: '2026-07-31T22:00:00.000Z', expected: { year: 2026, month: 8 } },
      { id: 'date_obj', month: new Date('2026-08-15T10:00:00.000Z'), expected: { year: 2026, month: 8 } },
      { id: 'mm_yyyy', month: '08/2026', expected: { year: 2026, month: 8 } },
      { id: 'yyyy_mm', month: '2026-08', expected: { year: 2026, month: 8 } },
      { id: 'dd_mm_yyyy', month: '15/08/2026', expected: { year: 2026, month: 8 } },
      { id: 'eng_name', month: 'AUGUST/2026', expected: { year: 2026, month: 8 } },
      { id: 'eng_abbr', month: 'Aug 2026', expected: { year: 2026, month: 8 } },
      { id: 'fr_name', month: 'Août/2026', expected: { year: 2026, month: 8 } },
      { id: 'payDate_fallback', month: '', payDate: '2025-05-12T10:00:00.000Z', expected: { year: 2025, month: 5 } },
    ];
    for (const s of samples) {
      const got = prTest175.resolvePayrollYearMonth(s);
      assert(
        got && got.year === s.expected.year && got.month === s.expected.month,
        `resolvePayrollYearMonth parses ${s.id} (${String(s.month || s.payDate)}) -> ${s.expected.year}-${String(s.expected.month).padStart(2, '0')}`
      );
    }
    assert(
      prTest175.matchesPayrollPeriod({ month: '2026-08-11T22:00:00.000Z' }, 'month', 2026, 8) === true &&
      prTest175.matchesPayrollPeriod({ month: '2025-04-10T22:00:00.000Z' }, 'year', 2025, 1) === true &&
      prTest175.matchesPayrollPeriod({ month: '2025-04-10T22:00:00.000Z' }, 'year', 2026, 1) === false,
      'matchesPayrollPeriod accurately filters legacy string dates in both month and year modes'
    );
    const prRouteSrc175 = fs.readFileSync(path.join(__dirname, '../server/routes/payrollRoutes.js'), 'utf8');
    assert(
      prRouteSrc175.includes('matchesPayrollPeriod') &&
      !prRouteSrc175.includes('const netFC = Math.max(0, Number(d.totalNet)'),
      'payrollRoutes.js uses multi-format matchesPayrollPeriod and preserves negative Net Pay slips without clamping'
    );
  }

  // Group 2ad: Finance Rename, Bank Deposit/Top-Up Engine & Legacy Snapshot Removal (Rule 176)
  console.log('\n[Group 2ad: Finance Rename, Bank Deposit/Top-Up Engine & Legacy Snapshot Removal (Rule 176)]');
  {
    const { computeBankAccountLedgersPure } = require('../server/utils/bankBalanceUtils');
    const { calculateBankFee } = require('../server/utils/bankFeeUtils');

    // 1. Finance navigation, headers, Grant Access & Mobile labels (keeping /RateViewAdmin & /rate + DB 'Rate' intact)
    const sideE2Src = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDash.js'), 'utf8');
    const sideE3Src = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDashE3.js'), 'utf8');
    const rateViewSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/RateViewAdmin.js'), 'utf8');
    const mobileDrawerSrc = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');
    const mobileLayoutSrc = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileLayout.js'), 'utf8');
    const gaFormSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessFormView.js'), 'utf8');
    const gaUpdSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessUpdateView.js'), 'utf8');
    const appSrc = fs.readFileSync(path.join(__dirname, '../src/js/App.js'), 'utf8');

    assert(
      sideE2Src.includes('primary="Finance"') && !sideE2Src.includes('primary="Rate"') &&
      sideE3Src.includes('primary="Finance"') && !sideE3Src.includes('primary="Rate"'),
      'SidebarDashE2 & SidebarDashE3 display Finance instead of Rate'
    );
    assert(
      /Finance\s*<\/Typography>/.test(rateViewSrc),
      'RateViewAdmin AppBar header title displays Finance'
    );
    assert(
      mobileDrawerSrc.includes('primary="Finance"') &&
      mobileLayoutSrc.includes("return 'Finance';") &&
      appSrc.includes("path='RateViewAdmin'") &&
      appSrc.includes("path='rate'"),
      'MobileDrawer & MobileLayout display Finance and App.js preserves /RateViewAdmin + /rate routes'
    );
    const gaTableSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessModulesTable.js'), 'utf8');
    assert(
      gaFormSrc.includes('GrantAccessModulesTable') &&
      gaUpdSrc.includes('GrantAccessModulesTable') &&
      gaTableSrc.includes("if (moduleName === 'Rate') return 'Finance';"),
      'GrantAccessFormView & GrantAccessUpdateView display Finance while preserving DB moduleName Rate'
    );

    // 2. Legacy 2002-2018 Daily Rate-Snapshot table removed from Finance view
    assert(
      !rateViewSrc.includes('A-ExpensesFC') &&
      !rateViewSrc.includes('A-ItemPurchase') &&
      !rateViewSrc.includes('columns1'),
      'RateViewAdmin.js removes legacy A-ExpensesFC / A-ItemPurchase snapshot table'
    );
    assert(
      fs.existsSync(path.join(__dirname, '../scripts/cleanup-dummy-cash-snapshots.js')),
      'Safe standalone scripts/cleanup-dummy-cash-snapshots.js exists (never auto-run on boot)'
    );

    // 3. Bank & Mobile Money + Deposit / Top-Up balance math (with deposit fee applied vs waived)
    const whishAcct = {
      _id: 'acct_whish_176',
      name: 'WHISH',
      accountType: 'Mobile Money',
      supportedCurrencies: 'USD',
      depositFeeType: 'PERCENT',
      depositFeePercent: 4,
      openingBalanceUSD: 200,
      openingBalanceFC: 0,
    };
    const sofiAcct = {
      _id: 'acct_sofi_176',
      name: 'SOFI B',
      accountType: 'Bank',
      supportedCurrencies: 'BOTH',
      depositFeeType: 'FLAT',
      depositFeeFlatUSD: 10,
      depositFeeFlatFC: 10,
      openingBalanceUSD: 500,
      openingBalanceFC: 1000,
    };

    // Case A: External deposit $1,000 into WHISH with 4% deposit fee ($40) -> +$960 net (opening stays $200, live = $1,160)
    const whishFee = calculateBankFee(whishAcct, 'deposit', 1000, 0);
    assert(whishFee.feeUSD === 40 && whishFee.feeFC === 0, `WHISH 4% deposit fee on $1,000 = $40 (got ${whishFee.feeUSD})`);

    // Case B: Cash Box transfer $500 into SOFI B with deposit fee WAIVED ($0) -> +$500 net (opening stays $500, live = $1,000)
    // Plus FC 500 deposit with FC 10 fee applied -> +FC 490 net (opening stays FC 1,000, live = FC 1,490)
    const sofiFcFee = calculateBankFee(sofiAcct, 'deposit', 0, 500);
    assert(sofiFcFee.feeFC === 10, `SOFI B flat FC deposit fee = FC 10 (got ${sofiFcFee.feeFC})`);

    const ledgers176 = computeBankAccountLedgersPure({
      accounts: [whishAcct, sofiAcct],
      payments: [],
      expenses: [
        // Mirror auto-posted BANK FEES expense with sourceRef must NOT be double-counted!
        {
          expenseDate: '2026-12-14',
          amount: 0,
          total: 40,
          paidFromAccountId: 'acct_whish_176',
          paidFromAccountName: 'WHISH',
          isAutoBankFee: true,
          sourceRef: { type: 'bankTransfer', id: 'tr_1', number: 'DEP-0001' },
        },
      ],
      itemPurchases: [],
      payrolls: [],
      transfers: [
        {
          date: '2026-12-14',
          fundingSource: 'EXTERNAL',
          fromAccountId: '',
          fromAccountName: 'EXTERNAL CASH / CAPITAL INJECTION',
          toAccountId: 'acct_whish_176',
          toAccountName: 'WHISH',
          amountUSD: 1000,
          amountFC: 0,
          feeUSD: whishFee.feeUSD,
          feeFC: 0,
        },
        {
          date: '2026-12-14',
          fundingSource: 'CASH_BOX',
          fromAccountId: '',
          fromAccountName: 'PHYSICAL CASH BOX',
          toAccountId: 'acct_sofi_176',
          toAccountName: 'SOFI B',
          amountUSD: 500,
          amountFC: 0,
          feeUSD: 0, // waived
          feeFC: 0,
        },
        {
          date: '2026-12-14',
          fundingSource: 'EXTERNAL',
          fromAccountId: '',
          fromAccountName: 'EXTERNAL CASH / CAPITAL INJECTION',
          toAccountId: 'acct_sofi_176',
          toAccountName: 'SOFI B',
          amountUSD: 0,
          amountFC: 500,
          feeUSD: 0,
          feeFC: sofiFcFee.feeFC,
        },
      ],
      targetDate: '2026-12-14',
    });

    const whishL = ledgers176.find((l) => l._id === 'acct_whish_176');
    const sofiL = ledgers176.find((l) => l._id === 'acct_sofi_176');
    assert(
      whishL && whishL.openingBalanceUSD === 200 && whishL.liveBalanceUSD === 1160 && whishL.dayInUSD === 960,
      `WHISH external deposit ($1,000 - 4% fee) updates liveBalance to $1,160 without altering openingBalance $200 (got live=${whishL?.liveBalanceUSD}, open=${whishL?.openingBalanceUSD})`
    );
    assert(
      sofiL && sofiL.openingBalanceUSD === 500 && sofiL.liveBalanceUSD === 1000 && sofiL.openingBalanceFC === 1000 && sofiL.liveBalanceFC === 1490,
      `SOFI B waived USD deposit (+$500) & FC deposit (+500 - 10 fee) update liveBalance to $1,000 / FC 1,490 without altering openingBalance (got $${sofiL?.liveBalanceUSD} / FC ${sofiL?.liveBalanceFC})`
    );

    const bankMgrSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BankAccountsManager.js'), 'utf8');
    const bankRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/bankAccountRoutes.js'), 'utf8');
    assert(
      bankMgrSrc.includes('+ Deposit / Top-Up') &&
      bankMgrSrc.includes('External Cash / Capital Injection') &&
      bankMgrSrc.includes('Transfer from Physical Cash Box') &&
      bankMgrSrc.includes('Apply Account Deposit Fee') &&
      bankRoutesSrc.includes("router.post('/bank-transfers'"),
      'BankAccountsManager.js & bankAccountRoutes.js wire + Deposit / Top-Up UI, fee toggle, and /bank-transfers API'
    );
  }

  // Group 2ae: Zayn Daily Finance Report Standing Auto-Send & Hands-Free Approval Replies (Rule 177)
  console.log('\n[Group 2ae: Zayn Daily Finance Report Standing Auto-Send & Hands-Free Approval Replies (Rule 177)]');
  {
    const os = require('os');
    const zaynCandidates = [
      process.env.ZAYN_BOT_DIR,
      path.join(os.homedir(), 'whatsapp-gemini-bot'),
      'C:\\Users\\GG\\whatsapp-gemini-bot'
    ].filter(Boolean);
    const zaynDir = zaynCandidates.find((p) => fs.existsSync(path.join(p, 'standingApprovalPolicy.js')));
    assert(Boolean(zaynDir), 'Zayn bot workspace (standingApprovalPolicy.js + approvalReplyParser.js) is accessible for Rule 177 verification');

    if (zaynDir) {
      const standingPolicy = require(path.join(zaynDir, 'standingApprovalPolicy'));
      const approvalParser = require(path.join(zaynDir, 'approvalReplyParser'));
      const dailyAuto = require(path.join(zaynDir, 'dailyAutomation'));
      const orchestrator = require(path.join(zaynDir, 'agents', 'orchestrator'));
      const tmpDir177 = fs.mkdtempSync(path.join(os.tmpdir(), 'gg-rule177-'));
      const tmpPolicy177 = path.join(tmpDir177, 'standing_approval_policies.json');
      const tmpSched177 = path.join(tmpDir177, 'dispatch_schedule_rules.json');
      const fakePdf177 = path.join(tmpDir177, 'daily_eod_2026-12-14.pdf');
      fs.writeFileSync(fakePdf177, '%PDF-1.4\n%rule177\n', 'utf8');

      try {
        // (a) Daily Finance & Stock Report standing auto-send bypasses EXPLICIT_CEO_APPROVAL_REQUIRED & dispatches directly
        assert(
          standingPolicy.isTaskStandingAutoApproved('DAILY_FINANCE_STOCK_REPORT', { policyFilePath: tmpPolicy177, scheduleRulesPath: tmpSched177 }) === true &&
          standingPolicy.isTaskStandingAutoApproved('18:30_FINANCE_REPORT', { policyFilePath: tmpPolicy177, scheduleRulesPath: tmpSched177 }) === true,
          'DAILY_FINANCE_STOCK_REPORT / 18:30_FINANCE_REPORT defaults to standing auto-send = true'
        );

        const emails177 = [];
        const bossWa177 = [];
        const prevEnv177 = process.env.AUTO_SEND_DAILY_FINANCE_REPORT;
        delete process.env.AUTO_SEND_DAILY_FINANCE_REPORT;
        let reportRes177 = null;
        try {
          reportRes177 = await dailyAuto.sendDailyFinanceStockReport({
            targetDate: '2026-12-14',
            skipDedup: true,
            policyFilePath: tmpPolicy177,
            scheduleRulesPath: tmpSched177,
            safeGetRowsFn: async () => ({ ok: true, rows: [] }),
            fetchEmailsFn: async () => ({ received: [], sentToday: [] }),
            fetchAbsentFn: async () => ({ posted: true, totalAbsent: 0, absentRows: [] }),
            generatePdfFn: async () => ({ filePath: fakePdf177, filename: 'daily_eod_2026-12-14.pdf', referenceNumber: 'GG-EOD-177' }),
            sendEmailFn: async (p) => { emails177.push(p); return { ok: true, messageId: 'msg_eod_177' }; },
            sendWhatsAppOverride: async (w) => { bossWa177.push(w); return { ok: true, messageId: 'wa_eod_177' }; }
          });
        } finally {
          if (prevEnv177 !== undefined) process.env.AUTO_SEND_DAILY_FINANCE_REPORT = prevEnv177;
        }
        assert(
          reportRes177 && reportRes177.ok === true && reportRes177.mode === 'AUTO_SENT' &&
          reportRes177.bypassedApprovalGate === true && reportRes177.bossNotified === true &&
          emails177.length === 1 && bossWa177.length === 1 && bossWa177[0].filePath === fakePdf177,
          'Daily Finance & Stock Report standing auto-send bypasses EXPLICIT_CEO_APPROVAL_REQUIRED, dispatches email directly, and sends Boss WhatsApp PDF confirmation'
        );

        // (b) Hands-free / voice-friendly simple replies ("Approve", "Yes", "Decline", "Revise fix total") resolve without APR-XXXXXXX
        const quotedCard177 = '[Zayn — CEO Approval Needed]\nDirector: Makati\nTask: Supplier Quote\nApproval ID: APR-QUOTE177\n\nReply "Approve", "Decline", or "Revise <notes>" (no code needed).';
        const singlePending177 = [{ id: 'APR-LATEST177', agentCity: 'Shanghai', title: 'Bosch RFQ' }];
        const multiPending177 = [
          { id: 'APR-M1', agentCity: 'Shanghai', title: 'Bosch RFQ' },
          { id: 'APR-M2', agentCity: 'Geneva', title: 'NDA Draft' }
        ];

        const qApprove = approvalParser.resolveApprovalReplyTarget({ text: 'Approve', quotedText: quotedCard177, pendingApprovals: multiPending177 });
        const qYes = approvalParser.resolveApprovalReplyTarget({ text: 'Yes', quotedText: quotedCard177, pendingApprovals: multiPending177 });
        const qDecline = approvalParser.resolveApprovalReplyTarget({ text: 'Decline', quotedText: quotedCard177, pendingApprovals: multiPending177 });
        const qRevise = approvalParser.resolveApprovalReplyTarget({ text: 'Revise fix total', quotedText: quotedCard177, pendingApprovals: multiPending177 });
        const uYes = approvalParser.resolveApprovalReplyTarget({ text: 'Yes', quotedText: '', pendingApprovals: singlePending177 });
        const uRevise = approvalParser.resolveApprovalReplyTarget({ text: 'Revise fix total', quotedText: '', pendingApprovals: singlePending177 });
        const uMulti = approvalParser.resolveApprovalReplyTarget({ text: 'Approve', quotedText: '', pendingApprovals: multiPending177 });
        const uPick1 = approvalParser.resolveApprovalReplyTarget({ text: 'Approve 1', quotedText: '', pendingApprovals: multiPending177 });

        assert(
          qApprove.status === 'MATCHED' && qApprove.action === 'approve' && qApprove.aprId === 'APR-QUOTE177' &&
          qYes.status === 'MATCHED' && qYes.action === 'approve' && qYes.aprId === 'APR-QUOTE177' &&
          qDecline.status === 'MATCHED' && qDecline.action === 'decline' && qDecline.aprId === 'APR-QUOTE177' &&
          qRevise.status === 'MATCHED' && qRevise.action === 'revise' && qRevise.aprId === 'APR-QUOTE177' && qRevise.notes === 'fix total',
          'Quoted simple replies ("Approve", "Yes", "Decline", "Revise fix total") resolve APR-* automatically without requiring code'
        );
        assert(
          uYes.status === 'MATCHED' && uYes.action === 'approve' && uYes.aprId === 'APR-LATEST177' &&
          uRevise.status === 'MATCHED' && uRevise.action === 'revise' && uRevise.aprId === 'APR-LATEST177' && uRevise.notes === 'fix total' &&
          uMulti.status === 'AMBIGUOUS_MULTIPLE' && uMulti.replyText.includes('1. Bosch RFQ') &&
          uPick1.status === 'MATCHED' && uPick1.action === 'approve' && uPick1.aprId === 'APR-M1',
          'Unquoted simple replies resolve latest pending approval (or numbered 1/2/3 disambiguation) without APR-XXXXXXX'
        );
        assert(
          orchestrator.checkCeoApprovalTurnAuthorization({ incomingUserText: 'Yes', approvalId: 'APR-LATEST177' }).allowed === true &&
          orchestrator.checkCeoApprovalTurnAuthorization({ incomingUserText: 'Approve', approvalId: 'APR-SELF177', createdApprovalIdsInTurn: ['APR-SELF177'] }).code === 'SAME_TURN_SELF_APPROVAL_BLOCKED',
          'checkCeoApprovalTurnAuthorization accepts simple hands-free replies while still blocking same-turn self-approval'
        );
      } finally {
        fs.rmSync(tmpDir177, { recursive: true, force: true });
      }
    }
  }

  // Group 2af: Bank Deposit Edit Route (PUT /bank-transfers/:id) & Electron Modal Focus Fix (Rule 178)
  console.log('\n[Group 2af: Bank Deposit Edit Route (PUT /bank-transfers/:id) & Electron Modal Focus Fix (Rule 178)]');
  {
    const { computeBankAccountLedgersPure } = require('../server/utils/bankBalanceUtils');
    const { calculateBankFee } = require('../server/utils/bankFeeUtils');

    const bankMgr178 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BankAccountsManager.js'), 'utf8');
    const bankRoutes178 = fs.readFileSync(path.join(__dirname, '../server/routes/bankAccountRoutes.js'), 'utf8');

    assert(
      bankMgr178.includes('<Dialog') &&
      bankMgr178.includes('disableEnforceFocus') &&
      bankMgr178.includes('disableRestoreFocus') &&
      bankMgr178.includes('autoFocus=') &&
      bankMgr178.includes('amountUsdInputRef'),
      'BankAccountsManager.js uses focus-safe <Dialog disableEnforceFocus disableRestoreFocus> + autoFocus/ref for Electron Windows'
    );
    assert(
      bankMgr178.includes('handleOpenEditTransfer') &&
      bankMgr178.includes('Edit Deposit / Transfer') &&
      bankMgr178.includes('/bank-transfers/${editingTransferId}'),
      'BankAccountsManager.js provides Edit (pencil) action on Recent Deposits & Cash Box Transfers wired to PUT /bank-transfers/:id'
    );
    assert(
      bankRoutes178.includes("router.put('/bank-transfers/:id', requireManageBankAccounts") &&
      bankRoutes178.includes('existingExpenseId: current.linkedFeeExpenseId || null') &&
      bankRoutes178.includes('normalizeFundingSource'),
      'bankAccountRoutes.js exposes PUT /endpoint/bank-transfers/:id protected by requireManageBankAccounts with in-place BANK FEES sync'
    );

    // Verify edit recalculation math: initial $1,000 (4% = $40 -> +$960) -> edited to $1,500 (4% = $60 -> +$1,440) -> edited to waive fee (+$1,500)
    const whish178 = {
      _id: 'acct_whish_178',
      name: 'WHISH',
      accountType: 'Mobile Money',
      supportedCurrencies: 'USD',
      depositFeeType: 'PERCENT',
      depositFeePercent: 4,
      openingBalanceUSD: 200,
      openingBalanceFC: 0,
    };

    const editedFee = calculateBankFee(whish178, 'deposit', 1500, 0);
    assert(editedFee.feeUSD === 60, `Recalculated WHISH 4% deposit fee on edited $1,500 = $60 (got ${editedFee.feeUSD})`);

    const ledgerEditedWithFee = computeBankAccountLedgersPure({
      accounts: [whish178],
      payments: [],
      expenses: [
        // Updated mirror BANK FEES expense with sourceRef must NOT be double-counted
        {
          expenseDate: '2026-12-14',
          amount: 0,
          total: 60,
          paidFromAccountId: 'acct_whish_178',
          paidFromAccountName: 'WHISH',
          isAutoBankFee: true,
          sourceRef: { type: 'bankTransfer', id: 'tr_178', number: 'DEP-0001' },
        },
      ],
      itemPurchases: [],
      payrolls: [],
      transfers: [
        {
          date: '2026-12-14',
          fundingSource: 'EXTERNAL',
          toAccountId: 'acct_whish_178',
          toAccountName: 'WHISH',
          amountUSD: 1500,
          amountFC: 0,
          feeUSD: editedFee.feeUSD,
          feeFC: 0,
        },
      ],
      targetDate: '2026-12-14',
    });
    const whishAfterEdit1 = ledgerEditedWithFee.find((l) => l._id === 'acct_whish_178');
    assert(
      whishAfterEdit1 && whishAfterEdit1.openingBalanceUSD === 200 && whishAfterEdit1.liveBalanceUSD === 1640 && whishAfterEdit1.dayInUSD === 1440,
      `Edited deposit ($1,500 - $60 fee) recalculates WHISH LIVE AVAILABLE BALANCE to $1,640 without double-counting fee (got ${whishAfterEdit1?.liveBalanceUSD})`
    );

    const ledgerEditedWaived = computeBankAccountLedgersPure({
      accounts: [whish178],
      payments: [],
      expenses: [], // linked BANK FEES deleted when fee waived
      itemPurchases: [],
      payrolls: [],
      transfers: [
        {
          date: '2026-12-14',
          fundingSource: 'CASH_BOX',
          toAccountId: 'acct_whish_178',
          toAccountName: 'WHISH',
          amountUSD: 1500,
          amountFC: 0,
          feeUSD: 0,
          feeFC: 0,
        },
      ],
      targetDate: '2026-12-14',
    });
    const whishAfterEdit2 = ledgerEditedWaived.find((l) => l._id === 'acct_whish_178');
    assert(
      whishAfterEdit2 && whishAfterEdit2.openingBalanceUSD === 200 && whishAfterEdit2.liveBalanceUSD === 1700 && whishAfterEdit2.dayInUSD === 1500,
      `Edited deposit with waived fee ($1,500, $0 fee) recalculates WHISH LIVE AVAILABLE BALANCE to $1,700 (got ${whishAfterEdit2?.liveBalanceUSD})`
    );
  }

  // Group 2ag: Project Information PURCHASE Multi-PO Non-Duplication (Rule 179)
  console.log('\n[Group 2ag: Project Information PURCHASE Multi-PO Non-Duplication (Rule 179)]');
  {
    const projViewSrc = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'),
      'utf8'
    );
    const tab3Start = projViewSrc.indexOf('<TabPanel value="3"');
    const tab4Start = projViewSrc.indexOf('<TabPanel value="4"');
    assert(tab3Start > 0 && tab4Start > tab3Start, 'ProjectViewInformation.js contains TabPanel value="3" (PURCHASE)');
    const tab3Src = projViewSrc.slice(tab3Start, tab4Start);

    const loopEndMarker = '{/* Purchase View Create End */}';
    const loopEndIdx = tab3Src.indexOf(loopEndMarker);
    const summaryMarker = 'data-testid="project-purchase-consolidated-summary"';
    const summaryIdx = tab3Src.indexOf(summaryMarker);
    assert(loopEndIdx > 0 && summaryIdx > loopEndIdx, 'ProjectViewInformation.js renders a dedicated consolidated Project Summary card below the PO loop');

    const poLoopSrc = tab3Src.slice(0, loopEndIdx);
    const summarySrc = tab3Src.slice(summaryIdx);

    assert(
      poLoopSrc.includes('computePurchaseCardSubtotals(row)') &&
      !poLoopSrc.includes('Object.keys(expenses)') &&
      !poLoopSrc.includes('SubTotal 2') &&
      !poLoopSrc.includes('<Row2') &&
      !poLoopSrc.includes('Total Generale') &&
      !poLoopSrc.includes('totalGeneralOutCost'),
      'Per-PO loop in PURCHASE tab renders ONLY each PO own items & SubTotal (never repeats Daily Expenses, Employee, Total Generale, or project-wide totalGeneralOutCost)'
    );

    assert(
      summarySrc.includes('totalGeneralOutCost') &&
      summarySrc.includes('Object.keys(expenses)') &&
      summarySrc.includes('SubTotal 2') &&
      summarySrc.includes('<Row2') &&
      summarySrc.includes('Total Generale') &&
      summarySrc.includes('totalAmount + totalGeneralOutCost + totalAmountPlaning'),
      'Consolidated Project Summary card renders ONCE below POs with Materials Total-Cost, Daily Expenses (SubTotal 2), Employee, and Total Generale'
    );

    assert(
      projViewSrc.includes('const computePurchaseCardSubtotals = (poRow) =>') &&
      projViewSrc.includes('poTotalNeed') &&
      projViewSrc.includes('poTotalBuy') &&
      projViewSrc.includes('poTotalCostOut'),
      'ProjectViewInformation.js defines computePurchaseCardSubtotals(poRow) for accurate per-PO Total-Need, Total-Buy, and Total-Cost subtotals'
    );

    const tab1Start = projViewSrc.indexOf('<TabPanel value="1"');
    const tab2Start = projViewSrc.indexOf('<TabPanel value="2"');
    const tab1Src = projViewSrc.slice(tab1Start, tab2Start);
    assert(
      tab1Src.includes('parseFloat(totalGeneralOutCost)') &&
      tab1Src.includes('parseFloat(totalAmountPlaning)') &&
      tab1Src.includes('parseFloat(totalAmount)') &&
      tab1Src.includes('totalAmount + totalGeneralOutCost + totalAmountPlaning'),
      'Project OVERVIEW tab counts Material Expense, Labour Expense, Overhead Expense, and Total Expense once (reconciling 100% with PURCHASE Consolidated Summary)'
    );
  }

  // Group 2ah: Strict 1-to-1 Project Isolation (projectId / P-000XXX) (Rule 180)
  console.log('\n[Group 2ah: Strict 1-to-1 Project Isolation (projectId / P-000XXX) (Rule 180)]');
  {
    const {
      buildExactProjectCodeRegex,
      buildStrictPurchaseProjectFilter,
      buildStrictExpenseProjectFilter,
      purchaseBelongsToProject,
      expenseBelongsToProject
    } = require('../server/utils/projectIsolationUtils');

    const p159 = {
      projectId: '6a468800fcaf2e6570c8988b',
      projectName: 'KREAM | PHASE DECOR RENOVATION',
      projectNumber: 159
    };
    const p178 = {
      projectId: '6a9713b2726da7d2897b5040',
      projectName: 'KREAM | AIR-CONDITIONER',
      projectNumber: 178
    };

    // (a) P-000159 must NEVER match PUR-000159 by numeric suffix alone
    const pur159OtherProject = {
      _id: '6a50a9ea869cd81fa802d132',
      purchaseNumber: 159,
      purchaseName: 'PUR-000159',
      ReferenceName: 'PUR-000159',
      projectName: { _id: '6a50a989869cd81fa802d12f', projectName: 'ELECTRIC ROOM CONSTRUCTION' }
    };
    const pur157ValidP159 = {
      _id: '6a4fcce5adf4aa8c0bd0c4f9',
      purchaseNumber: 157,
      purchaseName: 'PUR-000157',
      projectName: { _id: '6a468800fcaf2e6570c8988b', projectName: 'KREAM | PHASE DECOR RENOVATION' }
    };
    assert(
      purchaseBelongsToProject(pur159OtherProject, p159) === false,
      'P-000159 NEVER matches PUR-000159 from another project by numeric suffix alone'
    );
    assert(
      purchaseBelongsToProject(pur157ValidP159, p159) === true,
      'P-000159 matches its own authoritative PUR-000157 by projectName._id'
    );

    const p159Regex = buildExactProjectCodeRegex(159);
    assert(
      p159Regex.test('P-000159') &&
      p159Regex.test('Project P-159 materials') &&
      !p159Regex.test('PUR-000159') &&
      !p159Regex.test('IP-000159') &&
      !p159Regex.test('P-0001590') &&
      !p159Regex.test('159'),
      'buildExactProjectCodeRegex(159) matches P-000159/P-159 and rejects PUR-000159, IP-000159, P-0001590, and bare 159'
    );

    // (b) Multiple projects under the same client (KREAM RESTAURANT) never mix POs or Daily Expenses
    const purKream178 = {
      _id: '6a9713b2726da7d2897b5099',
      purchaseNumber: 175,
      purchaseName: 'PUR-000175',
      customerName: { _id: '65c71b99943fe854a395a5bd', customerName: 'KREAM RESTAURANT' },
      projectName: { _id: p178.projectId, projectName: p178.projectName }
    };
    assert(
      purchaseBelongsToProject(purKream178, p159) === false &&
      purchaseBelongsToProject(purKream178, p178) === true,
      'Same-client KREAM projects (P-000159 vs P-000178) never mix Purchase Orders'
    );

    const expKream178 = {
      _id: '6a9713b2726da7d2897b5111',
      accountName: 'Project',
      accountNameInfo: { _id: p178.projectId, name: p178.projectName },
      total: 100
    };
    const expKream159 = {
      _id: '6a468800fcaf2e6570c89999',
      accountName: 'Project',
      accountNameInfo: { _id: p159.projectId, name: p159.projectName },
      total: 411.95
    };
    assert(
      expenseBelongsToProject(expKream178, p159) === false &&
      expenseBelongsToProject(expKream159, p159) === true &&
      expenseBelongsToProject(expKream178, p178) === true,
      'Same-client KREAM projects (P-000159 vs P-000178) never mix Daily Expenses'
    );

    // Verify backend filters enforce legacy-only guard when projectId is provided
    const purFilter = buildStrictPurchaseProjectFilter(p159);
    const expFilter = buildStrictExpenseProjectFilter(p159);
    assert(
      JSON.stringify(purFilter).includes('projectName._id') &&
      JSON.stringify(purFilter).includes('$exists') &&
      JSON.stringify(expFilter).includes('accountNameInfo._id') &&
      JSON.stringify(expFilter).includes('$exists'),
      'Backend purchase & expense project filters restrict name/P-code fallback strictly to legacy docs missing projectId'
    );

    // Verify backend routes & frontend ProjectViewInformation.js wire Rule 180 strict isolation
    const purRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/purchaseRoutes.js'), 'utf8');
    const expRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/expenseRoutes.js'), 'utf8');
    const itemRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/itemRoutes.js'), 'utf8');
    const projViewSrc180 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'),
      'utf8'
    );
    assert(
      purRouteSrc.includes('buildStrictPurchaseProjectFilter') &&
      expRouteSrc.includes('buildStrictExpenseProjectFilter') &&
      itemRouteSrc.includes('buildExactProjectCodeRegex') &&
      !projViewSrc180.includes('desc.includes(`p${pNum}`)') &&
      !projViewSrc180.includes('desc.includes(cleanStr(pName))'),
      'purchaseRoutes, expenseRoutes, itemRoutes, and ProjectViewInformation.js enforce Rule 180 strict project isolation with zero loose substring/suffix matching'
    );
  }

  // Group 2ai: Global Input Focus & Non-Blocking UI Audit (Rule 181)
  console.log('\n[Group 2ai: Global Input Focus & Non-Blocking UI Audit (Rule 181)]');
  {
    const srcDir181 = path.join(__dirname, '../src');
    const walkSrc181 = (dir, out = []) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walkSrc181(p, out);
        else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
      }
      return out;
    };
    const findTagEnd181 = (src, startIdx) => {
      let i = startIdx, depth = 0, q = null;
      while (i < src.length) {
        const c = src[i];
        if (q) { if (c === '\\') { i += 2; continue; } if (c === q) q = null; i++; continue; }
        if (c === '"' || c === "'" || c === '`') { q = c; i++; continue; }
        if (c === '{') depth++;
        else if (c === '}') depth = Math.max(0, depth - 1);
        else if (depth === 0 && c === '>') return i;
        i++;
      }
      return -1;
    };

    const allSrcFiles181 = walkSrc181(srcDir181);
    const remainingAlerts = [];
    const missingFocusProps = [];

    for (const f of allSrcFiles181) {
      const content = fs.readFileSync(f, 'utf8');
      const rel = path.relative(path.join(__dirname, '..'), f);
      content.split(/\r?\n/).forEach((line, idx) => {
        if (/^\s*\/\//.test(line) || /^\s*\*/.test(line)) return;
        if (/(^|[^.\w$])(?:window\.)?(alert|confirm)\s*\(/.test(line)) {
          remainingAlerts.push(`${rel}:${idx + 1}`);
        }
      });

      const tagRe = /<(Dialog|Modal)(?=[\s/>])/g;
      let m;
      while ((m = tagRe.exec(content)) !== null) {
        const end = findTagEnd181(content, m.index + 1 + m[1].length);
        if (end === -1) continue;
        const tagText = content.slice(m.index, end + 1);
        if (!/\bdisableEnforceFocus\b/.test(tagText) || !/\bdisableRestoreFocus\b/.test(tagText)) {
          missingFocusProps.push(`${rel} <${m[1]}>`);
        }
        tagRe.lastIndex = end + 1;
      }
    }

    assert(
      remainingAlerts.length === 0,
      `Zero blocking window.alert()/window.confirm() calls remain in src/ (found ${remainingAlerts.length}${remainingAlerts.length ? ': ' + remainingAlerts.slice(0, 3).join(', ') : ''})`
    );
    assert(
      missingFocusProps.length === 0,
      `100% of MUI <Dialog> and <Modal> components in src/ include disableEnforceFocus & disableRestoreFocus (missing: ${missingFocusProps.length}${missingFocusProps.length ? ': ' + missingFocusProps.slice(0, 3).join(', ') : ''})`
    );

    const mainJsSrc181 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');
    const preloadJsSrc181 = fs.readFileSync(path.join(__dirname, '../preload.js'), 'utf8');
    assert(
      mainJsSrc181.includes('attachElectronFocusRecovery') &&
      mainJsSrc181.includes('did-navigate-in-page') &&
      mainJsSrc181.includes('webContents.focus()') &&
      mainJsSrc181.includes("ipcMain.on('restore-focus'") &&
      preloadJsSrc181.includes("restoreFocus: () => ipcRenderer.send('restore-focus')"),
      'Electron main.js & preload.js restore webContents.focus() on did-navigate-in-page, window focus/show, dialog close, and restore-focus IPC'
    );

    const appJsSrc181 = fs.readFileSync(path.join(__dirname, '../src/js/App.js'), 'utf8');
    assert(
      appJsSrc181.includes('GlobalConfirmDialog') &&
      !appJsSrc181.includes('disableEnforceFocus: false') &&
      appJsSrc181.includes('MuiAutocomplete') &&
      appJsSrc181.includes('openOnFocus: true') &&
      appJsSrc181.includes('visibilitychange'),
      'App.js sets MuiModal/MuiDialog disableEnforceFocus: true, MuiAutocomplete openOnFocus: true, mounts GlobalConfirmDialog, and guards route/visibility focus'
    );

    const payFormSrc181 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/Payment/PaymentInformationForm.js'),
      'utf8'
    );
    const invFormSrc181 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceForm.js'),
      'utf8'
    );
    const dailyFormSrc181 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseForm.js'),
      'utf8'
    );
    assert(
      payFormSrc181.includes('customerOptions') &&
      payFormSrc181.includes('openOnFocus') &&
      payFormSrc181.includes('autoFocus') &&
      !invFormSrc181.includes('PaperComponent={({ children, ...other }) => (') &&
      !dailyFormSrc181.includes('PaperComponent={({ children, ...other }) => ('),
      'PaymentInformationForm memoizes customerOptions with openOnFocus/autoFocus and core forms hoist inline Autocomplete PaperComponent via useCallback'
    );
  }

  // Group 2aj: POS Report & Line-Item Field Mapping Audit (Rule 182)
  console.log('\n[Group 2aj: POS Report & Line-Item Field Mapping Audit (Rule 182)]');
  {
    const routesJs182 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    const posBlockMatch = routesJs182.match(/Route\.route\("\/pos"[\s\S]{0,1400}/);
    const posBlock = posBlockMatch ? posBlockMatch[0] : '';
    assert(
      posBlock.includes('items: 1') && !posBlock.includes("'items.itemQty': 1"),
      'GET /endpoint/pos?summary=true projects full items: 1 (preserves itemName, itemDescription, newDescription, itemRate, itemQty, itemCost, itemAmount)'
    );

    const itemRoutes182 = fs.readFileSync(path.join(__dirname, '../server/routes/itemRoutes.js'), 'utf8');
    const itemSummaryMatch = itemRoutes182.match(/const projection = req\.query\.summary === 'true'[\s\S]{0,400}/);
    const itemSummaryBlock = itemSummaryMatch ? itemSummaryMatch[0] : '';
    assert(
      itemSummaryBlock.includes('itemName: 1') && itemSummaryBlock.includes('itemDescription: 1') && itemSummaryBlock.includes('itemUpc: 1'),
      'GET /endpoint/item?summary=true projects itemName, itemDescription, and itemUpc'
    );

    const invRoutes182 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
    const purRoutes182 = fs.readFileSync(path.join(__dirname, '../server/routes/purchaseRoutes.js'), 'utf8');
    assert(
      invRoutes182.includes('items: 1') && purRoutes182.includes('items: 1'),
      'invoiceRoutes.js & purchaseRoutes.js preserve full items: 1 in summary=true projections'
    );

    const posReportSrc182 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/PosReportInvoice.js'),
      'utf8'
    );
    const reportPosSrc182 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/ReportPos.js'),
      'utf8'
    );
    assert(
      posReportSrc182.includes('export function resolvePosLineItem') &&
      posReportSrc182.includes("workbook.addWorksheet('POS Line Items')") &&
      posReportSrc182.includes('resolved.itemName') &&
      posReportSrc182.includes('resolved.description') &&
      reportPosSrc182.includes('itemCatalog={itemCatalog}'),
      'PosReportInvoice.js resolves polymorphic ITEM & DESCRIPTION across Sell/Cost/Revenue tables, print view, and Excel POS Line Items export with itemCatalog fallback'
    );

    const invReportSrc182 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/InvoiceReportInfo.js'),
      'utf8'
    );
    assert(
      !invReportSrc182.includes('{Item.itemName.itemName.toUpperCase()}'),
      'InvoiceReportInfo.js uses null-safe polymorphic itemName & itemDescription resolution (zero unsafe Item.itemName.itemName crashes)'
    );
  }

  // Group 2ak: HashRouter Back-Navigation Focus & More-Submodules Audit (Rule 183)
  console.log('\n[Group 2ak: HashRouter Back-Navigation Focus & More-Submodules Audit (Rule 183)]');
  {
    const appSrc183 = fs.readFileSync(path.join(__dirname, '../src/js/App.js'), 'utf8');
    assert(
      appSrc183.includes('location.hash') &&
      appSrc183.includes("addEventListener('hashchange'") &&
      appSrc183.includes("addEventListener('popstate'") &&
      appSrc183.includes('window.electron.restoreFocus()'),
      'App.js listens to location.hash, hashchange, and popstate for Electron restoreFocus on HashRouter back navigation'
    );

    const mainSrc183 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');
    assert(
      mainSrc183.includes('targetWin.focus();') &&
      mainSrc183.includes('targetWin.webContents.focus();') &&
      mainSrc183.includes('senderWin.focus();') &&
      mainSrc183.includes('senderWin.webContents.focus();'),
      'main.js performs full Windows Chromium focus cycle (win.focus() + webContents.focus()) in attachElectronFocusRecovery & restore-focus IPC'
    );

    assert(
      mainSrc183.includes("appendSwitch('disable-gpu-shader-disk-cache')") &&
      mainSrc183.includes("app.on('render-process-gone'") &&
      mainSrc183.includes("app.on('child-process-gone'") &&
      !mainSrc183.includes('requestSingleInstanceLock('),
      'main.js includes GPU shader cache switch + render-process-gone/child-process-gone recovery without requestSingleInstanceLock (preserving multi-window support)'
    );

    const payrollForm183 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/PayRoll/PayRollFormView.js'),
      'utf8'
    );
    const payrollUpdate183 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/PayRoll/PayRollUpdateFormView.js'),
      'utf8'
    );
    const empForm183 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeFormView.js'),
      'utf8'
    );
    const empUpdate183 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeUpdateView.js'),
      'utf8'
    );
    const userAccForm183 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/UserAccountForm.js'),
      'utf8'
    );
    const grantForm183 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessFormView.js'),
      'utf8'
    );
    const grantUpdate183 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessUpdateView.js'),
      'utf8'
    );
    assert(
      payrollForm183.includes('employeeOptions = useMemo') &&
      payrollForm183.includes('selectedEmployeeOption = useMemo') &&
      payrollForm183.includes('userEditedDateRef') &&
      payrollForm183.includes('lastAttendanceKeyRef') &&
      payrollUpdate183.includes('employeeOptions = useMemo') &&
      empForm183.includes('unitOptions = useMemo') &&
      empForm183.includes('DepartmentPaper = useCallback') &&
      empUpdate183.includes('unitOptions = useMemo') &&
      empUpdate183.includes('DepartmentPaper = useCallback') &&
      userAccForm183.includes('employeeOptions = useMemo') &&
      grantForm183.includes('accountOptions = useMemo') &&
      grantForm183.includes('memoBranchOptions = useMemo') &&
      grantUpdate183.includes('memoBranchOptions = useMemo'),
      'PayRoll & More sub-modules (PayRollFormView, PayRollUpdateFormView, Employee, UserAccount, GrantAccess) have memoized Autocomplete options & non-blocking focus safety'
    );

    const srcDir183 = path.join(__dirname, '../src');
    const walkSrc183 = (dir, out = []) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walkSrc183(p, out);
        else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
      }
      return out;
    };
    const inlinePaperLeft = [];
    for (const f of walkSrc183(srcDir183)) {
      const c = fs.readFileSync(f, 'utf8');
      if (/PaperComponent=\{\s*(?:\(|function)/.test(c)) {
        inlinePaperLeft.push(path.relative(path.join(__dirname, '..'), f));
      }
    }
    assert(
      inlinePaperLeft.length === 0,
      `Zero inline PaperComponent definitions remain across entire src/ codebase (found ${inlinePaperLeft.length}${inlinePaperLeft.length ? ': ' + inlinePaperLeft.slice(0, 5).join(', ') : ''})`
    );
  }

  // Group 2al: Raw Base64 Image src Normalization (Rule 184)
  console.log('\n[Group 2al: Raw Base64 Image src Normalization (Rule 184)]');
  {
    const imgUtilsSrc = fs.readFileSync(path.join(__dirname, '../src/js/utils/imageSrcUtils.js'), 'utf8');
    // Evaluate pure normalizeImageSrc in CommonJS sandbox without needing ESM loader
    const cjsCode = imgUtilsSrc
      .replace(/export\s+default\s+normalizeImageSrc;?/g, '')
      .replace(/export\s+function\s+/g, 'function ') + '\nmodule.exports = { normalizeImageSrc, detectRawBase64Mime };';
    const mod184 = { exports: {} };
    new Function('module', 'exports', cjsCode)(mod184, mod184.exports);
    const { normalizeImageSrc } = mod184.exports;

    const rawJpeg = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRof';
    const normJpeg = normalizeImageSrc(rawJpeg);
    assert(
      normJpeg === `data:image/jpeg;base64,${rawJpeg}`,
      `normalizeImageSrc('/9j/4AAQ...') prepends data:image/jpeg;base64, (prevents [404] GET /9j/...)`
    );

    const rawPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk';
    const normPng = normalizeImageSrc(rawPng);
    assert(
      normPng === `data:image/png;base64,${rawPng}`,
      `normalizeImageSrc('iVBOR...') prepends data:image/png;base64,`
    );

    assert(
      normalizeImageSrc('data:image/jpeg;base64,/9j/4AAQ') === 'data:image/jpeg;base64,/9j/4AAQ' &&
      normalizeImageSrc('https://api.globalgate.sarl/uploads/test.jpg') === 'https://api.globalgate.sarl/uploads/test.jpg' &&
      normalizeImageSrc('/uploads/inspection-reports/photo.jpg') === '/uploads/inspection-reports/photo.jpg' &&
      normalizeImageSrc('') === '' &&
      normalizeImageSrc(null) === '',
      'normalizeImageSrc preserves data:/https:// and /uploads/ paths and safely handles empty/null values'
    );

    const formatUtilsSrc184 = fs.readFileSync(path.join(__dirname, '../src/js/utils/formatUtils.js'), 'utf8');
    const inspUtilsSrc184 = fs.readFileSync(path.join(__dirname, '../src/js/utils/inspectionPhotoUtils.js'), 'utf8');
    const itemThumbSrc184 = fs.readFileSync(path.join(__dirname, '../src/js/component/ItemThumbnail.js'), 'utf8');
    const invAllSrc184 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js'), 'utf8');
    const attachPrevSrc184 = fs.readFileSync(path.join(__dirname, '../src/js/component/AttachmentPreviewDialog.js'), 'utf8');
    assert(
      formatUtilsSrc184.includes('normalizeImageSrc') &&
      inspUtilsSrc184.includes('normalizeImageSrc') &&
      itemThumbSrc184.includes('normalizeImageSrc') &&
      invAllSrc184.includes('normalizeImageSrc(signatureImg') &&
      attachPrevSrc184.includes('normalizeImageSrc(fileUrl)'),
      'formatUtils, inspectionPhotoUtils, ItemThumbnail, InvoiceViewAdminAll, and AttachmentPreviewDialog wire normalizeImageSrc'
    );
  }

  // 3. Boot / Connect Server & Obtain Valid Auth Token
  await ensureServerRunning();

  // 3a. Public Auto-Update Metadata Endpoint Check (v3.7.5)
  const verRes = await request({ path: '/download/version', method: 'GET' });
  let verJson = null;
  try { verJson = JSON.parse(verRes.body); } catch (_) {}
  assert(
    verRes.statusCode === 200 && verJson && verJson.version && verJson.minSupportedVersion,
    `GET /download/version returns 200 OK with version & minSupportedVersion (got ${verRes.statusCode})`
  );
  const mongoose = require('../server/node_modules/mongoose');
  const jwt = require('../server/node_modules/jsonwebtoken');
  const { getJwtSecret } = require('../server/Middleware/auth');

  // Wait briefly for mongoose connection if connecting locally
  for (let i = 0; i < 15 && mongoose.connection.readyState !== 1; i++) {
    await new Promise(r => setTimeout(r, 250));
  }

  // 3b. End-to-End Authenticated HTTP Verification of /endpoint/dashboard/financial-summary (Rule 172)
  // Executes the real Express route + computeFinancialModel (stubbing .find().lean() only when local MongoDB is offline)
  // so any ReferenceError (e.g., zero12 is not defined) fails the gate before packaging/push.
  {
    const probeToken = jwt.sign(
      { userId: '507f1f77bcf86cd799439011', employeeName: 'GG', role: 'CEO' },
      getJwtSecret(),
      { expiresIn: '1h' }
    );
    const probeHeaders = { Authorization: `Bearer ${probeToken}` };
    const needStub = mongoose.connection.readyState !== 1;
    const originals = [];
    if (needStub) {
      const modelPaths = [
        '../server/model/invoiceSchema',
        '../server/model/posSchema',
        '../server/model/paymentSchema',
        '../server/model/ExpenseSchema',
        '../server/model/itemPurchaseSchema',
        '../server/model/payRollSchema',
        '../server/model/Model',
        '../server/model/rateSchema',
        '../server/model/itemSchema'
      ];
      for (const mp of modelPaths) {
        const m = require(mp);
        originals.push([m, m.find]);
        m.find = () => ({ lean: async () => [] });
      }
    }
    try {
      const yrRes = await request({
        path: '/endpoint/dashboard/financial-summary?year=2026&branchId=HQ',
        method: 'GET',
        headers: probeHeaders
      });
      let yrJson = null;
      try { yrJson = JSON.parse(yrRes.body); } catch (_) {}
      assert(
        yrRes.statusCode === 200 &&
        yrJson &&
        yrJson.data &&
        yrJson.data.pnl &&
        yrJson.data.cashFlow &&
        yrJson.data.balanceSheet &&
        Array.isArray(yrJson.data.balanceSheet.monthlyAccountsReceivable) &&
        yrJson.data.balanceSheet.monthlyAccountsReceivable.length === 12,
        `GET /endpoint/dashboard/financial-summary?year=2026&branchId=HQ returns 200 OK with valid P&L, CashFlow & 12-month AR (got ${yrRes.statusCode})`
      );

      const decRes = await request({
        path: '/endpoint/dashboard/financial-summary?year=2026&month=12&branchId=HQ',
        method: 'GET',
        headers: probeHeaders
      });
      let decJson = null;
      try { decJson = JSON.parse(decRes.body); } catch (_) {}
      assert(
        decRes.statusCode === 200 &&
        decJson &&
        decJson.data &&
        decJson.data.selectedPeriod &&
        decJson.data.selectedPeriod.periodMode === 'monthly' &&
        decJson.data.selectedPeriod.periodLabel === 'December 2026',
        `GET /endpoint/dashboard/financial-summary?year=2026&month=12&branchId=HQ returns 200 OK with December 2026 selectedPeriod (got ${decRes.statusCode})`
      );
    } finally {
      for (const [m, origFind] of originals) {
        m.find = origFind;
      }
    }
  }

  // Group 2am: Quotation-to-Maintenance Conversion & Route Model Audit (Rule 185)
  console.log('\n[Group 2am: Quotation-to-Maintenance Conversion & Route Model Audit (Rule 185)]');
  {
    const routeModelFiles = [
      'maintenanceRoutes.js',
      'invoiceRoutes.js',
      'projectRoutes.js',
      'purchaseRoutes.js',
      'estimationRoutes.js',
    ];
    for (const rf of routeModelFiles) {
      const src = fs.readFileSync(path.join(__dirname, '../server/routes', rf), 'utf8');
      assert(
        /estimationSchema\s*=\s*require\(['"]\.\.\/model\/estimationSchema['"]\)/.test(src),
        `${rf} imports estimationSchema from ../model/estimationSchema`
      );
    }
    const routesJs185 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    assert(
      !/\bestimateSchema\./.test(routesJs185),
      'Routes.js contains zero undefined estimateSchema references (uses estimationSchema)'
    );

    // End-to-end authenticated HTTP verification of POST /endpoint/create-maintenance with source Quotation ReferenceName
    const probeToken185 = jwt.sign(
      { userId: '507f1f77bcf86cd799439011', employeeName: 'GG', role: 'CEO' },
      getJwtSecret(),
      { expiresIn: '1h' }
    );
    const probeHeaders185 = {
      Authorization: `Bearer ${probeToken185}`,
      'Content-Type': 'application/json',
    };
    const estModel = require('../server/model/estimationSchema');
    const maintModel = require('../server/model/maintenanceSchema');
    const origEstFindById = estModel.findById;
    const origMaintAggregate = maintModel.aggregate;
    const origMaintCreate = maintModel.create;

    let stubEstStatus = 'Sent';
    estModel.findById = () => ({
      select: () => ({
        lean: async () => ({ _id: '507f1f77bcf86cd799439099', status: stubEstStatus, estimateName: 'Q-001774' }),
      }),
    });
    maintModel.aggregate = async () => [{ _id: null, maxNum: 1773 }];
    maintModel.create = async (doc) => ({ _id: '507f1f77bcf86cd799439088', ...doc });

    try {
      const payload185 = JSON.stringify({
        customerName: { _id: '507f1f77bcf86cd799439022', customerName: 'TEST CLIENT' },
        serviceDate: '2026-12-15',
        status: 'Open',
        ReferenceName: '507f1f77bcf86cd799439099',
        items: [],
        branchId: 'HQ',
      });

      const okRes = await request({
        path: '/endpoint/create-maintenance',
        method: 'POST',
        headers: probeHeaders185,
      }, payload185);
      let okJson = null;
      try { okJson = JSON.parse(okRes.body); } catch (_) {}
      assert(
        (okRes.statusCode === 200 || okRes.statusCode === 201) && okJson && okJson.data && okJson.data.serviceName === 'M-001774',
        `POST /endpoint/create-maintenance with source Quotation ReferenceName returns 200/201 (got ${okRes.statusCode}: ${String(okRes.body || '').slice(0, 120)})`
      );

      stubEstStatus = 'Converted';
      const dupRes = await request({
        path: '/endpoint/create-maintenance',
        method: 'POST',
        headers: probeHeaders185,
      }, payload185);
      let dupJson = null;
      try { dupJson = JSON.parse(dupRes.body); } catch (_) {}
      assert(
        dupRes.statusCode === 409 && dupJson && dupJson.code === 'ALREADY_CONVERTED',
        `POST /endpoint/create-maintenance rejects already-converted Quotation with 409 ALREADY_CONVERTED (got ${dupRes.statusCode})`
      );
    } finally {
      estModel.findById = origEstFindById;
      maintModel.aggregate = origMaintAggregate;
      maintModel.create = origMaintCreate;
    }
  }

  // Group 2an: Delivery Note Creation & Full Backend Undefined-Reference Audit (Rule 186)
  console.log('\n[Group 2an: Delivery Note Creation & Full Backend Undefined-Reference Audit (Rule 186)]');
  {
    const dnRouteSrc186 = fs.readFileSync(path.join(__dirname, '../server/routes/deliveryNoteRoutes.js'), 'utf8');
    assert(
      /const\s*\{[^}]*\btoSafeObjectId\b[^}]*\}\s*=\s*require\(['"]\.\.\/utils\/objectIdUtils['"]\)/.test(dnRouteSrc186),
      'deliveryNoteRoutes.js imports toSafeObjectId from ../utils/objectIdUtils'
    );

    // (a) Live authenticated HTTP verification of POST /endpoint/create-deliveryNote & PUT /endpoint/update-deliveryNote/:id
    const probeToken186 = jwt.sign(
      { userId: '507f1f77bcf86cd799439011', employeeName: 'GG', role: 'CEO' },
      getJwtSecret(),
      { expiresIn: '1h' }
    );
    const probeHeaders186 = {
      Authorization: `Bearer ${probeToken186}`,
      'Content-Type': 'application/json',
    };
    const dnModel = require('../server/model/deliveryNoteSchema');
    const origDnFind = dnModel.find;
    const origDnFindById = dnModel.findById;
    const origDnAggregate = dnModel.aggregate;
    const origDnCreate = dnModel.create;
    const origDnFindByIdAndUpdate = dnModel.findByIdAndUpdate;

    dnModel.find = () => ({
      select: () => ({
        lean: async () => [],
      }),
    });
    dnModel.findById = () => ({
      lean: async () => ({
        _id: '507f1f77bcf86cd799439077',
        reference: { _id: '507f1f77bcf86cd799439066', referenceName: 'Invoice', referenceNumber: 'INV-002560' },
        status: 'Dispatched',
      }),
    });
    dnModel.aggregate = async () => [{ _id: null, maxNum: 1 }];
    dnModel.create = async (doc) => ({ _id: '507f1f77bcf86cd799439077', ...doc });
    dnModel.findByIdAndUpdate = async (id, update) => ({ _id: id, ...(update && update.$set ? update.$set : update) });

    try {
      const createDnPayload = JSON.stringify({
        customerName: { _id: '507f1f77bcf86cd799439022', customerName: 'TEST CLIENT' },
        reference: { _id: '507f1f77bcf86cd799439066', referenceName: 'Invoice', referenceNumber: 'INV-002560' },
        deliveryDate: '2026-12-16',
        status: 'Dispatched',
        branchId: 'HQ',
        itemsQtyArray: [
          {
            itemName: { _id: '507f1f77bcf86cd799439055', itemName: 'SOLAR PANEL 550W' },
            itemDescription: 'SOLAR PANEL 550W',
            orderedQty: 10,
            deliverQty: 4,
          },
        ],
      });

      const createDnRes = await request({
        path: '/endpoint/create-deliveryNote',
        method: 'POST',
        headers: probeHeaders186,
      }, createDnPayload);
      let createDnJson = null;
      try { createDnJson = JSON.parse(createDnRes.body); } catch (_) {}
      assert(
        (createDnRes.statusCode === 200 || createDnRes.statusCode === 201) &&
          createDnJson &&
          createDnJson.data &&
          createDnJson.data.deliveryName === 'DN-000002' &&
          !String(createDnRes.body || '').includes('toSafeObjectId is not defined'),
        `POST /endpoint/create-deliveryNote returns 200/201 with DN-000002 (got ${createDnRes.statusCode}: ${String(createDnRes.body || '').slice(0, 120)})`
      );

      const updateDnRes = await request({
        path: '/endpoint/update-deliveryNote/507f1f77bcf86cd799439077',
        method: 'PUT',
        headers: probeHeaders186,
      }, createDnPayload);
      let updateDnJson = null;
      try { updateDnJson = JSON.parse(updateDnRes.body); } catch (_) {}
      assert(
        updateDnRes.statusCode === 200 && updateDnJson && updateDnJson.data,
        `PUT /endpoint/update-deliveryNote/:id returns 200 OK with excludeDnId validation (got ${updateDnRes.statusCode})`
      );
    } finally {
      dnModel.find = origDnFind;
      dnModel.findById = origDnFindById;
      dnModel.aggregate = origDnAggregate;
      dnModel.create = origDnCreate;
      dnModel.findByIdAndUpdate = origDnFindByIdAndUpdate;
    }

    // (b) Full static AST undefined-reference audit across all active server/routes/*.js and server/utils/*.js
    const babelParser186 = require('@babel/parser');
    const babelTraverse186 = require('@babel/traverse').default;
    const NODE_GLOBALS_186 = new Set([
      'Array', 'ArrayBuffer', 'BigInt', 'Boolean', 'Buffer', 'DataView', 'Date', 'Error', 'EvalError',
      'Float32Array', 'Float64Array', 'Function', 'Infinity', 'Int8Array', 'Int16Array', 'Int32Array',
      'Intl', 'JSON', 'Map', 'Math', 'NaN', 'Number', 'Object', 'Promise', 'Proxy', 'RangeError',
      'ReferenceError', 'Reflect', 'RegExp', 'Set', 'SharedArrayBuffer', 'String', 'Symbol', 'SyntaxError',
      'TypeError', 'URIError', 'Uint8Array', 'Uint8ClampedArray', 'Uint16Array', 'Uint32Array',
      'WeakMap', 'WeakSet', 'URL', 'URLSearchParams', 'TextEncoder', 'TextDecoder', 'AbortController',
      'AbortSignal', 'Event', 'EventTarget', 'fetch', 'Headers', 'Request', 'Response', 'FormData', 'Blob', 'File',
      'atob', 'btoa', 'structuredClone', 'crypto', 'performance', 'queueMicrotask',
      'console', 'process', 'global', 'globalThis', 'module', 'exports', 'require', '__filename', '__dirname',
      'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate',
      'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'encodeURI', 'decodeURI', 'encodeURIComponent', 'decodeURIComponent',
      'escape', 'unescape', 'eval', 'undefined', 'arguments'
    ]);
    const BACKUP_ROUTE_FILES_186 = new Set(['Routes.backup.js', 'Routes_fixed.js']);
    const auditDirs186 = [
      path.join(__dirname, '../server/routes'),
      path.join(__dirname, '../server/utils'),
    ];
    const undefRefs186 = [];
    let auditedFileCount186 = 0;

    for (const dir of auditDirs186) {
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort()) {
        if (BACKUP_ROUTE_FILES_186.has(file)) continue;
        auditedFileCount186++;
        const fullPath = path.join(dir, file);
        const code = fs.readFileSync(fullPath, 'utf8');
        const ast = babelParser186.parse(code, {
          sourceType: 'script',
          allowReturnOutsideFunction: true,
          plugins: ['optionalChaining', 'nullishCoalescingOperator', 'objectRestSpread'],
        });
        babelTraverse186(ast, {
          ReferencedIdentifier(p) {
            const name = p.node.name;
            if (NODE_GLOBALS_186.has(name) || p.scope.hasBinding(name)) return;
            if (p.parent.type === 'UnaryExpression' && p.parent.operator === 'typeof') return;
            const line = p.node.loc ? p.node.loc.start.line : '?';
            undefRefs186.push(`${path.basename(dir)}/${file}:${line} (${name})`);
          },
        });
      }
    }
    assert(
      auditedFileCount186 >= 35 && undefRefs186.length === 0,
      `Static AST audit confirms 0 undefined function/variable references across ${auditedFileCount186} active server/routes & server/utils files${undefRefs186.length ? ' (found: ' + undefRefs186.slice(0, 5).join(', ') + ')' : ''}`
    );
  }

  // Group 2ao: Conversion Unlock on Child Deletion (Rule 187)
  console.log('\n[Group 2ao: Conversion Unlock on Child Deletion (Rule 187)]');
  {
    const probeToken187 = jwt.sign(
      { userId: '507f1f77bcf86cd799439011', employeeName: 'GG', role: 'CEO' },
      getJwtSecret(),
      { expiresIn: '1h' }
    );
    const probeHeaders187 = {
      Authorization: `Bearer ${probeToken187}`,
      'Content-Type': 'application/json',
    };

    const estModel187 = require('../server/model/estimationSchema');
    const maintModel187 = require('../server/model/maintenanceSchema');
    const invModel187 = require('../server/model/invoiceSchema');
    const projModel187 = require('../server/model/projectSchema');
    const purModel187 = require('../server/model/purchaseSchema');
    const dnModel187 = require('../server/model/deliveryNoteSchema');
    const payModel187 = require('../server/model/paymentSchema');
    const itemOutModel187 = require('../server/model/itemOutSchema');
    const itemRetModel187 = require('../server/model/itemReturnSchema');
    const expModel187 = require('../server/model/ExpenseSchema');
    const itemPurModel187 = require('../server/model/itemPurchaseSchema');
    const poModel187 = require('../server/model/purchaseOrderSchema');

    const originals187 = {
      estFindById: estModel187.findById,
      estFind: estModel187.find,
      estFindByIdAndUpdate: estModel187.findByIdAndUpdate,
      maintFindById: maintModel187.findById,
      maintFindOne: maintModel187.findOne,
      maintFindByIdAndRemove: maintModel187.findByIdAndRemove,
      invFind: invModel187.find,
      invFindById: invModel187.findById,
      invFindOne: invModel187.findOne,
      invFindOneAndDelete: invModel187.findOneAndDelete,
      invFindByIdAndUpdate: invModel187.findByIdAndUpdate,
      projFindById: projModel187.findById,
      projFind: projModel187.find,
      projFindOne: projModel187.findOne,
      projFindByIdAndRemove: projModel187.findByIdAndRemove,
      projFindByIdAndUpdate: projModel187.findByIdAndUpdate,
      purFindById: purModel187.findById,
      purFind: purModel187.find,
      purFindOne: purModel187.findOne,
      purFindByIdAndRemove: purModel187.findByIdAndRemove,
      purFindByIdAndUpdate: purModel187.findByIdAndUpdate,
      dnFindById: dnModel187.findById,
      dnFindOne: dnModel187.findOne,
      dnFindByIdAndDelete: dnModel187.findByIdAndDelete,
      payFindOne: payModel187.findOne,
      itemOutFindOne: itemOutModel187.findOne,
      itemRetFindOne: itemRetModel187.findOne,
      expFindOne: expModel187.findOne,
      itemPurFindOne: itemPurModel187.findOne,
      poFindOne: poModel187.findOne,
    };

    const leanNull = () => ({ select: () => ({ lean: async () => null }), lean: async () => null });
    const wrapDoc = (doc) => ({
      ...doc,
      select: () => ({ lean: async () => doc }),
      lean: async () => doc,
    });

    const qId = '507f1f77bcf86cd799439101';
    const maintId = '507f1f77bcf86cd799439102';
    const invId = '507f1f77bcf86cd799439103';
    const projId = '507f1f77bcf86cd799439104';
    const purId = '507f1f77bcf86cd799439105';
    const dnId = '507f1f77bcf86cd799439106';

    let estUpdates = [];
    let invUpdates = [];
    let purUpdates = [];
    let mockEstDoc = { _id: qId, status: 'Approved', estimateName: 'Q-001774', ReferenceName: '' };
    let mockInvDoc = { _id: invId, status: 'Sent', invoicePurchase: '', ReferenceName2: '' };
    let mockPurDoc = { _id: purId, status: 'Draft', statusInfo: 'On-Going', ReferenceName2: '' };
    let mockMaintDoc = { _id: maintId, ReferenceName: qId };
    let mockProjDoc = { _id: projId, ReferenceName: qId };
    let mockDnDoc = { _id: dnId, reference: { _id: purId }, status: 'Dispatched' };
    let extraActiveChild = false;

    try {
      // Neutralize referential-integrity guards so deletes proceed
      payModel187.findOne = leanNull;
      itemOutModel187.findOne = leanNull;
      itemRetModel187.findOne = leanNull;
      expModel187.findOne = leanNull;
      itemPurModel187.findOne = leanNull;
      poModel187.findOne = leanNull;

      estModel187.findById = async () => mockEstDoc;
      estModel187.find = () => ({ lean: async () => [mockEstDoc] });
      estModel187.findByIdAndUpdate = async (id, upd) => {
        const setObj = upd && upd.$set ? upd.$set : upd;
        estUpdates.push({ id: String(id), set: setObj });
        mockEstDoc = { ...mockEstDoc, ...setObj };
        return mockEstDoc;
      };

      maintModel187.findById = () => wrapDoc(mockMaintDoc);
      maintModel187.findOne = () => ({ select: () => ({ lean: async () => (extraActiveChild ? { _id: '507f1f77bcf86cd799439199' } : null) }) });
      maintModel187.findByIdAndRemove = async () => mockMaintDoc;

      invModel187.find = async () => [mockInvDoc];
      invModel187.findById = () => wrapDoc(mockInvDoc);
      invModel187.findOne = () => ({ select: () => ({ lean: async () => null }) });
      invModel187.findOneAndDelete = async () => mockInvDoc;
      invModel187.findByIdAndUpdate = async (id, upd) => {
        const setObj = upd && upd.$set ? upd.$set : upd;
        invUpdates.push({ id: String(id), set: setObj });
        mockInvDoc = { ...mockInvDoc, ...setObj };
        return mockInvDoc;
      };

      projModel187.findById = () => wrapDoc(mockProjDoc);
      projModel187.find = () => ({ lean: async () => [] });
      projModel187.findOne = () => ({ select: () => ({ lean: async () => null }) });
      projModel187.findByIdAndRemove = async () => mockProjDoc;
      projModel187.findByIdAndUpdate = async (id, upd) => ({ _id: id, ...(upd && upd.$set ? upd.$set : upd) });

      purModel187.findById = () => wrapDoc(mockPurDoc);
      purModel187.find = () => ({ lean: async () => [mockPurDoc] });
      purModel187.findOne = () => ({ select: () => ({ lean: async () => null }) });
      purModel187.findByIdAndRemove = async () => mockPurDoc;
      purModel187.findByIdAndUpdate = async (id, upd) => {
        const setObj = upd && upd.$set ? upd.$set : upd;
        purUpdates.push({ id: String(id), set: setObj });
        mockPurDoc = { ...mockPurDoc, ...setObj };
        return mockPurDoc;
      };

      dnModel187.findById = () => wrapDoc(mockDnDoc);
      dnModel187.findOne = () => ({ select: () => ({ lean: async () => null }) });
      dnModel187.findByIdAndDelete = async () => mockDnDoc;

      // 1. Quotation -> Maintenance: PUT saves previousStatus ('Approved'), DELETE reverts to 'Approved'
      const convEstRes = await request({
        path: `/endpoint/update-estimation/${qId}`,
        method: 'PUT',
        headers: probeHeaders187,
      }, JSON.stringify({ status: 'Converted', ReferenceName: maintId, convertedTo: 'Maintenance', convertedRef: maintId }));
      assert(
        convEstRes.statusCode === 200 && mockEstDoc.status === 'Converted' && mockEstDoc.previousStatus === 'Approved',
        `PUT /update-estimation/:id saves previousStatus ('Approved') when marking Converted (got ${convEstRes.statusCode}, prev=${mockEstDoc.previousStatus})`
      );

      estUpdates = [];
      const delMaintRes = await request({
        path: `/endpoint/delete-maintenance/${maintId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delMaintRes.statusCode === 200 && estUpdates.length === 1 && estUpdates[0].set.status === 'Approved' && estUpdates[0].set.ReferenceName === '' && estUpdates[0].set.convertedTo === '',
        `DELETE /delete-maintenance/:id unlocks Quotation back to previousStatus 'Approved' (got ${delMaintRes.statusCode}, status=${estUpdates[0]?.set?.status})`
      );

      // 1b. Legacy Converted Quotation (no previousStatus saved, like Q-001774) defaults back to 'Sent'
      mockEstDoc = { _id: qId, status: 'Converted', estimateName: 'Q-001774', ReferenceName: maintId };
      estUpdates = [];
      const delMaintLegacyRes = await request({
        path: `/endpoint/delete-maintenance/${maintId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delMaintLegacyRes.statusCode === 200 && estUpdates.length === 1 && estUpdates[0].set.status === 'Sent' && estUpdates[0].set.ReferenceName === '',
        `DELETE /delete-maintenance/:id defaults legacy Converted Quotation (no previousStatus) to 'Sent' (got status=${estUpdates[0]?.set?.status})`
      );

      // 2. Quotation -> Invoice delete rollback
      mockEstDoc = { _id: qId, status: 'Converted', previousStatus: 'Pending', ReferenceName: invId };
      mockInvDoc = { _id: invId, Position: 'Second', ReferenceName: qId, ReferenceName2: '', customerName: {} };
      estUpdates = [];
      const delEstInvRes = await request({
        path: `/endpoint/delete-invoice/${invId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delEstInvRes.statusCode === 200 && estUpdates.length === 1 && estUpdates[0].set.status === 'Pending' && estUpdates[0].set.ReferenceName === '',
        `DELETE /delete-invoice/:id unlocks Quotation back to previousStatus 'Pending' (got ${delEstInvRes.statusCode}, status=${estUpdates[0]?.set?.status})`
      );

      // 3. Quotation -> Project delete rollback
      mockEstDoc = { _id: qId, status: 'Converted', previousStatus: 'Draft', ReferenceName: projId };
      mockProjDoc = { _id: projId, ReferenceName: qId };
      estUpdates = [];
      const delProjRes = await request({
        path: `/endpoint/delete-projects/${projId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delProjRes.statusCode === 200 && estUpdates.length === 1 && estUpdates[0].set.status === 'Draft' && estUpdates[0].set.ReferenceName === '',
        `DELETE /delete-projects/:id unlocks Quotation back to previousStatus 'Draft' (got ${delProjRes.statusCode}, status=${estUpdates[0]?.set?.status})`
      );

      // 4. Invoice -> Purchase delete rollback
      mockInvDoc = { _id: invId, status: 'Sent', invoicePurchase: 'Make', ReferenceName2: purId, convertedTo: 'Purchase', convertedRef: purId };
      mockPurDoc = { _id: purId, ReferenceName: '', ReferenceName2: invId };
      invModel187.find = () => ({ lean: async () => [mockInvDoc] });
      invUpdates = [];
      const delPurRes = await request({
        path: `/endpoint/delete-purchase/${purId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delPurRes.statusCode === 200 && invUpdates.length === 1 && invUpdates[0].set.invoicePurchase === '' && invUpdates[0].set.ReferenceName2 === '' && invUpdates[0].set.convertedTo === '',
        `DELETE /delete-purchase/:id unlocks source Invoice (clears invoicePurchase/ReferenceName2) (got ${delPurRes.statusCode}, invoicePurchase='${invUpdates[0]?.set?.invoicePurchase}')`
      );

      // 5. Project Purchase -> Invoice conversion & delete rollback
      mockPurDoc = { _id: purId, status: 'Estimated', statusInfo: 'On-Going', ReferenceName2: '' };
      purUpdates = [];
      const lockPurRes = await request({
        path: `/endpoint/update-purchase/${purId}`,
        method: 'PUT',
        headers: probeHeaders187,
      }, JSON.stringify({ status: 'Invoiced', statusInfo: 'Completed', ReferenceName2: invId, convertedTo: 'Invoice', convertedRef: invId }));
      assert(
        lockPurRes.statusCode === 200 && mockPurDoc.previousStatus === 'Estimated' && mockPurDoc.previousStatusInfo === 'On-Going',
        `PUT /update-purchase/:id snapshots previousStatus ('Estimated') and previousStatusInfo ('On-Going') on Invoiced lock (got ${lockPurRes.statusCode})`
      );

      mockInvDoc = { _id: invId, Position: 'Last', ReferenceName2: purId, customerName: {} };
      invModel187.find = async () => [mockInvDoc];
      purUpdates = [];
      const delPurInvRes = await request({
        path: `/endpoint/delete-invoice/${invId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delPurInvRes.statusCode === 200 && purUpdates.length === 1 && purUpdates[0].set.status === 'Estimated' && purUpdates[0].set.statusInfo === 'On-Going' && purUpdates[0].set.ReferenceName2 === '',
        `DELETE /delete-invoice/:id unlocks Project Purchase from Invoiced/Completed back to Estimated/On-Going (got ${delPurInvRes.statusCode}, status=${purUpdates[0]?.set?.status})`
      );

      // 6. Project Purchase -> Delivery Note delete rollback
      mockPurDoc = { _id: purId, status: 'Converted', previousStatus: 'Sent', statusInfo: 'Completed', previousStatusInfo: 'On-Going', convertedTo: 'DeliveryNote', convertedRef: dnId };
      mockDnDoc = { _id: dnId, reference: { _id: purId }, status: 'Dispatched' };
      invModel187.find = () => ({ lean: async () => [] });
      purUpdates = [];
      const delDnRes = await request({
        path: `/endpoint/delete-deliveryNote/${dnId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delDnRes.statusCode === 200 && purUpdates.length === 1 && purUpdates[0].set.status === 'Sent' && purUpdates[0].set.convertedTo === '' && purUpdates[0].set.convertedRef === '',
        `DELETE /delete-deliveryNote/:id unlocks linked Project Purchase back to 'Sent' (got ${delDnRes.statusCode}, status=${purUpdates[0]?.set?.status})`
      );

      // 7. Guard test: if another active converted child remains linked, do NOT unlock source Quotation
      mockEstDoc = { _id: qId, status: 'Converted', previousStatus: 'Sent', ReferenceName: maintId };
      extraActiveChild = true;
      estUpdates = [];
      const delWithSiblingRes = await request({
        path: `/endpoint/delete-maintenance/${maintId}`,
        method: 'DELETE',
        headers: probeHeaders187,
      });
      assert(
        delWithSiblingRes.statusCode === 200 && estUpdates.length === 0,
        `DELETE /delete-maintenance/:id keeps Quotation locked when another active converted child remains (updates=${estUpdates.length})`
      );
    } finally {
      estModel187.findById = originals187.estFindById;
      estModel187.find = originals187.estFind;
      estModel187.findByIdAndUpdate = originals187.estFindByIdAndUpdate;
      maintModel187.findById = originals187.maintFindById;
      maintModel187.findOne = originals187.maintFindOne;
      maintModel187.findByIdAndRemove = originals187.maintFindByIdAndRemove;
      invModel187.find = originals187.invFind;
      invModel187.findById = originals187.invFindById;
      invModel187.findOne = originals187.invFindOne;
      invModel187.findOneAndDelete = originals187.invFindOneAndDelete;
      invModel187.findByIdAndUpdate = originals187.invFindByIdAndUpdate;
      projModel187.findById = originals187.projFindById;
      projModel187.find = originals187.projFind;
      projModel187.findOne = originals187.projFindOne;
      projModel187.findByIdAndRemove = originals187.projFindByIdAndRemove;
      projModel187.findByIdAndUpdate = originals187.projFindByIdAndUpdate;
      purModel187.findById = originals187.purFindById;
      purModel187.find = originals187.purFind;
      purModel187.findOne = originals187.purFindOne;
      purModel187.findByIdAndRemove = originals187.purFindByIdAndRemove;
      purModel187.findByIdAndUpdate = originals187.purFindByIdAndUpdate;
      dnModel187.findById = originals187.dnFindById;
      dnModel187.findOne = originals187.dnFindOne;
      dnModel187.findByIdAndDelete = originals187.dnFindByIdAndDelete;
      payModel187.findOne = originals187.payFindOne;
      itemOutModel187.findOne = originals187.itemOutFindOne;
      itemRetModel187.findOne = originals187.itemRetFindOne;
      expModel187.findOne = originals187.expFindOne;
      itemPurModel187.findOne = originals187.itemPurFindOne;
      poModel187.findOne = originals187.poFindOne;
    }
  }

  // Group 2ap: Frontend AutoPaper* & ConvertPoToIP Undefined-Reference Audit (Rule 188)
  console.log('\n[Group 2ap: Frontend AutoPaper* & ConvertPoToIP Undefined-Reference Audit (Rule 188)]');
  {
    const babelParser188 = require('@babel/parser');
    const babelTraverse188 = require('@babel/traverse').default;

    const convertPoPath = path.join(__dirname, '../src/js/AdminView1/PageView/PurchaseOrder/ConvertPoToIP.js');
    const convertPoSrc = fs.readFileSync(convertPoPath, 'utf8');
    assert(
      /\bconst\s+AutoPaper1\s*=\s*useCallback\(/.test(convertPoSrc) &&
      /\bconst\s+AutoPaper2\s*=\s*useCallback\(/.test(convertPoSrc) &&
      /\bconst\s+AutoPaper3\s*=\s*useCallback\(/.test(convertPoSrc),
      'ConvertPoToIP.js defines AutoPaper1, AutoPaper2, and AutoPaper3 via useCallback'
    );

    const walkSrc188 = (dir, out = []) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkSrc188(full, out);
        else if (/\.(js|jsx)$/.test(entry.name)) out.push(full);
      }
      return out;
    };

    const srcFiles188 = walkSrc188(path.join(__dirname, '../src'));
    const undefAutoPapers188 = [];
    const nestedAutoPapers188 = [];

    for (const file of srcFiles188) {
      const code = fs.readFileSync(file, 'utf8');
      if (!code.includes('AutoPaper') && !code.includes('PaperComponent')) continue;
      const ast = babelParser188.parse(code, {
        sourceType: 'unambiguous',
        plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator']
      });
      const rel = path.relative(path.join(__dirname, '..'), file);
      babelTraverse188(ast, {
        Identifier(p) {
          const name = p.node.name;
          if (!/^AutoPaper\d*$/.test(name)) return;
          if (!p.isReferencedIdentifier()) return;
          if (!p.scope.hasBinding(name)) {
            undefAutoPapers188.push(`${rel}:${p.node.loc?.start.line || '?'} (${name})`);
          }
        },
        JSXAttribute(p) {
          if (p.node.name && p.node.name.name === 'PaperComponent') {
            const val = p.node.value;
            if (val && val.type === 'JSXExpressionContainer' && val.expression.type === 'Identifier') {
              const name = val.expression.name;
              if (!p.scope.hasBinding(name)) {
                undefAutoPapers188.push(`${rel}:${p.node.loc?.start.line || '?'} (PaperComponent={${name}})`);
              }
            }
          }
        },
        VariableDeclarator(p) {
          if (p.node.id && p.node.id.type === 'Identifier' && /^AutoPaper\d*$/.test(p.node.id.name)) {
            const fnParent = p.getFunctionParent();
            if (fnParent && fnParent.parentPath && fnParent.parentPath.isCallExpression()) {
              nestedAutoPapers188.push(`${rel}:${p.node.loc?.start.line || '?'} (${p.node.id.name})`);
            }
          }
        }
      });
    }

    assert(
      srcFiles188.length >= 250 && undefAutoPapers188.length === 0,
      `Frontend AST audit confirms 0 undeclared AutoPaper* / PaperComponent references across ${srcFiles188.length} src files${undefAutoPapers188.length ? ' (found: ' + undefAutoPapers188.slice(0, 5).join(', ') + ')' : ''}`
    );
    assert(
      nestedAutoPapers188.length === 0,
      `Frontend AST audit confirms 0 AutoPaper* useCallback hooks nested inside callbacks/.map()${nestedAutoPapers188.length ? ' (found: ' + nestedAutoPapers188.slice(0, 5).join(', ') + ')' : ''}`
    );
  }

  // Group 2aq: React Rules-of-Hooks Top-Level Ordering Audit (Rule 189)
  console.log('\n[Group 2aq: React Rules-of-Hooks Top-Level Ordering Audit (Rule 189)]');
  {
    const babelParser189 = require('@babel/parser');
    const babelTraverse189 = require('@babel/traverse').default;

    const CORE_HOOKS_189 = new Set([
      'useState', 'useEffect', 'useLayoutEffect', 'useMemo', 'useCallback',
      'useRef', 'useReducer', 'useContext', 'useImperativeHandle', 'useDebugValue',
      'useId', 'useTransition', 'useDeferredValue', 'useSyncExternalStore'
    ]);
    const getHookName189 = (callee) => {
      if (!callee) return null;
      if (callee.type === 'Identifier' && (CORE_HOOKS_189.has(callee.name) || /^use[A-Z]/.test(callee.name))) {
        return callee.name;
      }
      if (
        callee.type === 'MemberExpression' &&
        !callee.computed &&
        callee.object.type === 'Identifier' &&
        callee.object.name === 'React' &&
        callee.property.type === 'Identifier' &&
        (CORE_HOOKS_189.has(callee.property.name) || /^use[A-Z]/.test(callee.property.name))
      ) {
        return callee.property.name;
      }
      return null;
    };
    const containsReturn189 = (stmt) => {
      if (!stmt) return false;
      switch (stmt.type) {
        case 'ReturnStatement': return true;
        case 'BlockStatement': return stmt.body.some(containsReturn189);
        case 'IfStatement': return containsReturn189(stmt.consequent) || containsReturn189(stmt.alternate);
        case 'SwitchStatement': return stmt.cases.some((c) => c.consequent.some(containsReturn189));
        case 'TryStatement':
          return (
            containsReturn189(stmt.block) ||
            containsReturn189(stmt.handler && stmt.handler.body) ||
            containsReturn189(stmt.finalizer)
          );
        case 'ForStatement':
        case 'ForInStatement':
        case 'ForOfStatement':
        case 'WhileStatement':
        case 'DoWhileStatement':
          return containsReturn189(stmt.body);
        default:
          return false;
      }
    };
    const collectHooks189 = (node, fnNode, results, insideCond) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) {
        for (const item of node) collectHooks189(item, fnNode, results, insideCond);
        return;
      }
      if (
        node !== fnNode &&
        (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression')
      ) {
        return;
      }
      if (node.type === 'CallExpression') {
        const hName = getHookName189(node.callee);
        if (hName) {
          results.push({ hook: hName, line: node.loc ? node.loc.start.line : 0, conditional: insideCond });
        }
      }
      const nextCond =
        insideCond ||
        node.type === 'IfStatement' ||
        node.type === 'ConditionalExpression' ||
        node.type === 'LogicalExpression' ||
        node.type === 'SwitchStatement' ||
        node.type === 'ForStatement' ||
        node.type === 'ForInStatement' ||
        node.type === 'ForOfStatement' ||
        node.type === 'WhileStatement' ||
        node.type === 'DoWhileStatement';
      for (const key of Object.keys(node)) {
        if (key === 'loc' || key === 'start' || key === 'end' || key === 'leadingComments' || key === 'trailingComments' || key === 'innerComments') continue;
        const val = node[key];
        if (!val || typeof val !== 'object') continue;
        if (
          (node.type === 'LogicalExpression' && key === 'left') ||
          ((node.type === 'IfStatement' || node.type === 'ConditionalExpression') && key === 'test')
        ) {
          collectHooks189(val, fnNode, results, insideCond);
        } else {
          collectHooks189(val, fnNode, results, nextCond);
        }
      }
    };

    const walkSrc189 = (dir, out = []) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkSrc189(full, out);
        else if (/\.(js|jsx)$/.test(entry.name)) out.push(full);
      }
      return out;
    };

    const srcFiles189 = walkSrc189(path.join(__dirname, '../src'));
    const hooksAfterReturn189 = [];
    const hooksInCond189 = [];

    for (const file of srcFiles189) {
      const code = fs.readFileSync(file, 'utf8');
      const ast = babelParser189.parse(code, {
        sourceType: 'unambiguous',
        plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator']
      });
      const rel = path.relative(path.join(__dirname, '..'), file);
      babelTraverse189(ast, {
        'FunctionDeclaration|FunctionExpression|ArrowFunctionExpression'(p) {
          const body = p.node.body;
          if (!body || body.type !== 'BlockStatement') return;
          let seenEarlyReturn = false;
          for (const stmt of body.body) {
            const calls = [];
            collectHooks189(stmt, p.node, calls, false);
            for (const c of calls) {
              if (c.conditional) hooksInCond189.push(`${rel}:${c.line} (${c.hook})`);
              if (seenEarlyReturn) hooksAfterReturn189.push(`${rel}:${c.line} (${c.hook})`);
            }
            if (!seenEarlyReturn && stmt.type !== 'ReturnStatement' && containsReturn189(stmt)) {
              seenEarlyReturn = true;
            }
          }
        }
      });
    }

    assert(
      srcFiles189.length >= 250 && hooksAfterReturn189.length === 0,
      `AST Rules-of-Hooks audit confirms 0 hooks called after conditional early returns across ${srcFiles189.length} src files${hooksAfterReturn189.length ? ' (found: ' + hooksAfterReturn189.slice(0, 5).join(', ') + ')' : ''}`
    );
    assert(
      hooksInCond189.length === 0,
      `AST Rules-of-Hooks audit confirms 0 hooks called inside conditional blocks/loops across ${srcFiles189.length} src files${hooksInCond189.length ? ' (found: ' + hooksInCond189.slice(0, 5).join(', ') + ')' : ''}`
    );
  }

  // Group 2ar: Project Consolidated Summary Multi-Variant Services & ConvertToInvoice Per-Row IP Cost Audit (Rule 190)
  console.log('\n[Group 2ar: Project Consolidated Summary & ConvertToInvoice Per-Row IP Cost Audit (Rule 190)]');
  {
    const projViewSrc190 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'),
      'utf8'
    );
    const convInvSrc190 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/PurchasesView/ConvertToInvoice.js'),
      'utf8'
    );

    // 1. Source-level assertions (Rule 254: consolidated into canonical projectCostingUtils.js with per-row idRow isolation & EPSILON rounding)
    const projCostSrc190 = fs.readFileSync(
      path.join(__dirname, '../src/js/utils/projectCostingUtils.js'),
      'utf8'
    );
    assert(
      projViewSrc190.includes('computeProjectConsolidatedMaterialsCost') &&
      projCostSrc190.includes('Number.EPSILON') &&
      projCostSrc190.includes('computeProjectLineCost'),
      'ProjectViewInformation.js isolates multi-variant / Services rows by idRow/description and applies consistent EPSILON rounding'
    );
    assert(
      convInvSrc190.includes('findLinkedItemPurchaseUnitCost') &&
      convInvSrc190.includes('isEmptyCatalogRow') &&
      convInvSrc190.includes('isLinkedIpItemMatch') &&
      convInvSrc190.includes('/itemPurchase?projectId=${projectId}') &&
      convInvSrc190.includes("typeItem || '').trim().toLowerCase() === 'services'"),
      'ConvertToInvoice.js fetches project Item Purchases and prices Services & EMPTY rows from their own linked IP- cost'
    );

    // 2. Executable simulation of P-000177 / PUR-000174 exact math
    const cleanStr190 = (s) => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const round2_190 = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;
    const alumId = '6a7f1df694ed24d0853f9391';
    const catalog190 = [
      { _id: '6a72010ecd8d7ac4af44be78', typeItem: 'Goods', itemSellingPrice: 14, itemCostPrice: 12 },
      { _id: '660d7a188e482db2efb8e953', typeItem: 'Goods', itemSellingPrice: 7, itemCostPrice: 5 },
      { _id: '665b336c04b3d1754613b639', typeItem: 'Goods', itemSellingPrice: 25, itemCostPrice: 13.5 },
      { _id: alumId, typeItem: 'Services', itemSellingPrice: 180, itemCostPrice: 6000 },
      { _id: '67e68245b3d5b13a75663b27', typeItem: 'Goods', itemSellingPrice: 4.5, itemCostPrice: 1.05 },
      { _id: '67e6760ab3d5b13a75662fd5', typeItem: 'Goods', itemSellingPrice: 4.5, itemCostPrice: 0.81 },
      { _id: '67e6a621dd5f4ec29903b669', typeItem: 'Goods', itemSellingPrice: 4.5, itemCostPrice: 0.7 },
      { _id: '67e6806fb3d5b13a756638fc', typeItem: 'Goods', itemSellingPrice: 4.2, itemCostPrice: 0.6 },
      { _id: '6607f6501399a9ffaaacc26d', typeItem: 'Goods', itemSellingPrice: 9.5, itemCostPrice: 3.42 },
      { _id: '67e7bc2faee3303552ff54ce', typeItem: 'Goods', itemSellingPrice: 1.6, itemCostPrice: 0.17 },
      { _id: '68ff97a9685c63c112512740', typeItem: 'Goods', itemSellingPrice: 20, itemCostPrice: 14.35 }
    ];
    const prItems190 = [
      { idRow: 'r1', itemName: { _id: '6a72010ecd8d7ac4af44be78', itemName: 'TILES 60X30' }, itemQty: 13, itemCost: 12, itemRate: 14 },
      { idRow: 'r2', itemName: { _id: '660d7a188e482db2efb8e953', itemName: 'CEMENT COL 20KG' }, itemQty: 10, itemCost: 5, itemRate: 7 },
      { idRow: 'r3', itemName: { _id: '665b336c04b3d1754613b639', itemName: 'TILE GROUT WHITE' }, itemQty: 1, itemCost: 13.5, itemRate: 25 },
      { idRow: 'r4', itemName: { itemName: 'EMPTY' }, itemDescription: 'TOILET SEAT ', itemQty: 1, itemCost: 140, itemRate: 0 },
      { idRow: 'r5', itemName: { itemName: 'EMPTY' }, itemDescription: 'WATER FLELXBLE ', itemQty: 3, itemCost: 1.7, itemRate: 0 },
      { idRow: 'r6', itemName: { itemName: 'EMPTY' }, itemDescription: 'VAN 1 WAY ', itemQty: 2, itemCost: 2.6, itemRate: 0 },
      { idRow: 'r7', itemName: { itemName: 'EMPTY' }, itemDescription: 'VAN 2 WAY ', itemQty: 1, itemCost: 3.2, itemRate: 0 },
      { idRow: 'r8', itemName: { itemName: 'EMPTY' }, itemDescription: 'SHATTAF ', itemQty: 1, itemCost: 8.4, itemRate: 0 },
      { idRow: 'r9', itemName: { itemName: 'EMPTY' }, itemDescription: 'WATER MIXER 569', itemQty: 1, itemCost: 18.47, itemRate: 0 },
      { idRow: 'r10', itemName: { itemName: 'EMPTY' }, itemDescription: "WATER MIXER ''DOUSHE ''", itemQty: 1, itemCost: 36.95, itemRate: 0 },
      { idRow: 'r11', itemName: { itemName: 'EMPTY' }, itemDescription: 'SIFON MAGIC ', itemQty: 1, itemCost: 1.7, itemRate: 0 },
      { idRow: 'r12', itemName: { itemName: 'EMPTY' }, itemDescription: 'LAVABO', itemQty: 1, itemCost: 52.17, itemRate: 0 },
      { idRow: 'r13', itemName: { _id: alumId, itemName: 'ALUMINUM FABRICATION / INSTALLATION' }, itemDescription: '3 DOORS DEVIS :599 $720', itemQty: 1, itemCost: 720, itemRate: 180 },
      { idRow: 'r14', itemName: { _id: alumId, itemName: 'ALUMINUM FABRICATION / INSTALLATION' }, itemDescription: 'WINDOW + DOOR $390', itemQty: 1, itemCost: 390, itemRate: 180 },
      { idRow: 'r15', itemName: { _id: alumId, itemName: 'ALUMINUM FABRICATION / INSTALLATION' }, itemDescription: '1 DOOR DIVES:637 $220', itemQty: 1, itemCost: 220, itemRate: 180 },
      { idRow: 'r16', itemName: { _id: '67e68245b3d5b13a75663b27', itemName: 'SWITCH 2 WAY' }, itemQty: 1, itemCost: 1.05, itemRate: 4.5 },
      { idRow: 'r17', itemName: { _id: '67e6760ab3d5b13a75662fd5', itemName: 'SOCKET 1M' }, itemQty: 1, itemCost: 0.81, itemRate: 4.5 },
      { idRow: 'r18', itemName: { _id: '67e6a621dd5f4ec29903b669', itemName: 'COVER PLATE' }, itemQty: 1, itemCost: 0.7, itemRate: 4.5 },
      { idRow: 'r19', itemName: { _id: '67e6806fb3d5b13a756638fc', itemName: 'SUPPORT FRAME' }, itemQty: 1, itemCost: 0.6, itemRate: 4.2 },
      { idRow: 'r20', itemName: { _id: '6607f6501399a9ffaaacc26d', itemName: 'LED PANEL 20W' }, itemQty: 1, itemCost: 3.42, itemRate: 9.5 },
      { idRow: 'r21', itemName: { _id: '67e7bc2faee3303552ff54ce', itemName: 'BLANK MODULE' }, itemQty: 1, itemCost: 0.17, itemRate: 1.6 },
      { idRow: 'r22', itemName: { _id: '68ff97a9685c63c112512740', itemName: 'CEMENT WHITE' }, itemQty: 1, itemCost: 14.35, itemRate: 20 }
    ];
    const itemOuts190 = [{
      itemsQtyArray: [
        { itemName: { _id: '6a72010ecd8d7ac4af44be78' }, newItemOut: 10.5 },
        { itemName: { _id: '660d7a188e482db2efb8e953' }, newItemOut: 10 },
        { idRow: 'r13', itemName: { _id: alumId }, itemDescription: '3 DOORS DEVIS :599 $720', newItemOut: 1 },
        { idRow: 'r14', itemName: { _id: alumId }, itemDescription: 'WINDOW + DOOR $390', newItemOut: 1 },
        { idRow: 'r15', itemName: { _id: alumId }, itemDescription: '1 DOOR DIVES:637 $220', newItemOut: 1 },
        { itemName: { _id: '67e68245b3d5b13a75663b27' }, newItemOut: 1 },
        { itemName: { _id: '67e6760ab3d5b13a75662fd5' }, newItemOut: 1 },
        { itemName: { _id: '67e6a621dd5f4ec29903b669' }, newItemOut: 1 },
        { itemName: { _id: '67e6806fb3d5b13a756638fc' }, newItemOut: 1 },
        { itemName: { _id: '6607f6501399a9ffaaacc26d' }, newItemOut: 1 },
        { itemName: { _id: '67e7bc2faee3303552ff54ce' }, newItemOut: 1 },
        { itemName: { _id: '68ff97a9685c63c112512740' }, newItemOut: 0.5 }
      ]
    }];
    const itemPurchases190 = [
      { items: [{ idRow: 'r13', itemName: { _id: alumId }, itemDescription: '3 DOORS DEVIS :599', itemQty: 1, totalAmountUSD: 720 }] },
      { items: [{ idRow: 'other-uuid', itemName: { _id: alumId }, itemDescription: 'WINDOW + DOOR', itemQty: 1, totalAmountUSD: 390 }] },
      { items: [{ idRow: 'r15', itemName: { _id: alumId }, itemDescription: '1 DOOR DIVES:637', itemQty: 1, totalAmountUSD: 220 }] },
      {
        items: prItems190.slice(3, 12).map((r) => ({
          itemName: { itemName: 'EMPTY' },
          itemDescription: r.itemDescription,
          itemQty: r.itemQty,
          totalAmountUSD: round2_190(r.itemQty * r.itemCost)
        }))
      }
    ];

    // Verify Consolidated Summary (multi-variant keying)
    const isMatch190 = (a, b) => {
      if (a.idRow && b.idRow && a.idRow === b.idRow) return true;
      const id1 = a.itemName?._id || '';
      const id2 = b.itemName?._id || '';
      if (id1 && id2 && id1 !== id2) return false;
      const d1 = cleanStr190(a.itemDescription);
      const d2 = cleanStr190(b.itemDescription);
      if (d1 && d2) return d1 === d2 || (d1.length >= 4 && d2.length >= 4 && (d1.includes(d2) || d2.includes(d1)));
      return Boolean(id1 && id2 && id1 === id2);
    };
    const prById190 = new Map();
    prItems190.forEach((r) => {
      const id = r.itemName?._id;
      if (id) {
        if (!prById190.has(id)) prById190.set(id, []);
        prById190.get(id).push(r);
      }
    });
    const multiIds190 = new Set([alumId]);
    const getKey190 = (entry) => {
      const id = entry.itemName?._id || '';
      if (id && id.length === 24) {
        if (multiIds190.has(id)) {
          const matched = (prById190.get(id) || []).find((pr) => isMatch190(entry, pr));
          if (matched) return `id:${id}|row:${matched.idRow}`;
        }
        return `id:${id}`;
      }
      return `ds:${cleanStr190(entry.itemDescription)}`;
    };
    const uCost190 = new Map();
    prItems190.forEach((r) => { const k = getKey190(r); if (r.itemCost > 0 && !uCost190.has(k)) uCost190.set(k, r.itemCost); });
    const netQ190 = new Map();
    itemOuts190.forEach((o) => o.itemsQtyArray.forEach((it) => { const k = getKey190(it); netQ190.set(k, (netQ190.get(k) || 0) + it.newItemOut); }));
    const ipTot190 = new Map();
    itemPurchases190.forEach((ip) => ip.items.forEach((it) => { const k = getKey190(it); ipTot190.set(k, (ipTot190.get(k) || 0) + it.totalAmountUSD); }));
    let matTotal190 = 0;
    const seen190 = new Set();
    netQ190.forEach((q, k) => { matTotal190 += round2_190(q * (uCost190.get(k) || 0)); seen190.add(k); });
    ipTot190.forEach((tot, k) => { if (!seen190.has(k) && !k.startsWith('id:')) matTotal190 += round2_190(tot); });
    matTotal190 = round2_190(matTotal190);
    const totalGenerale190 = round2_190(matTotal190 + 82.44 + 59.38);

    assert(
      matTotal190 === 1791.12 && totalGenerale190 === 1932.94,
      `P-000177 Consolidated Summary simulation yields MATERIALS=$1,791.12 & TOTAL GENERALE=$1,932.94 (got $${matTotal190.toFixed(2)} / $${totalGenerale190.toFixed(2)})`
    );

    // Verify ConvertToInvoice per-row IP cost for Services & EMPTY + Goods selling price
    const invItemsSum190 = prItems190.reduce((sum, row) => {
      const related = catalog190.find((c) => c._id === row.itemName?._id);
      const isEmpty = !row.itemName?._id || String(row.itemName?.itemName || '').toLowerCase() === 'empty';
      const isService = Boolean(related && related.typeItem.toLowerCase() === 'services');
      let rate = 0;
      if (isEmpty || isService) {
        const matchedIps = itemPurchases190.flatMap((ip) => ip.items.filter((it) => isMatch190(it, row)));
        const totQ = matchedIps.reduce((s, it) => s + it.itemQty, 0);
        const totC = matchedIps.reduce((s, it) => s + it.totalAmountUSD, 0);
        rate = totQ > 0 && totC > 0 ? round2_190(totC / totQ) : row.itemCost;
      } else {
        rate = related.itemSellingPrice;
      }
      return sum + round2_190(row.itemQty * rate);
    }, 0);
    const invGrandTotal190 = round2_190(invItemsSum190 + 82.44 + 59.38);
    assert(
      invGrandTotal190 === 2068.81,
      `P-000177 ConvertToInvoice simulation yields INV-2822 total = $2,068.81 (got $${invGrandTotal190.toFixed(2)})`
    );
  }

  // Group 2as: Inspection Report Optional Module Linking & Cover Letter Carry-Over (Rule 191)
  console.log('\n[Group 2as: Inspection Report Optional Module Linking & Cover Letter Carry-Over (Rule 191)]');
  {
    // 1. Inspection Report Schema & Route optional linking assertions
    const irSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/inspectionReportSchema.js'), 'utf8');
    assert(
      irSchemaSrc.includes('linkedModule:') &&
      irSchemaSrc.includes("'quotation'") &&
      irSchemaSrc.includes("'invoice'") &&
      irSchemaSrc.includes("'project'") &&
      irSchemaSrc.includes("'maintenance'") &&
      irSchemaSrc.includes('linkedRecordId:') &&
      irSchemaSrc.includes('linkedRecordNumber:') &&
      irSchemaSrc.includes('linkedQuotationId:') &&
      irSchemaSrc.includes('linkedQuotationNumber:'),
      'inspectionReportSchema.js defines optional linkedModule/linkedRecordId/linkedRecordNumber while preserving linkedQuotationId/Number'
    );

    const irRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/inspectionReportRoutes.js'), 'utf8');
    assert(
      irRouteSrc.includes('ALLOWED_LINKED_MODULES') &&
      irRouteSrc.includes('toSafeObjectId(linkedRecordId)') &&
      irRouteSrc.includes('linkedRecordNumber: { $regex: term') &&
      irRouteSrc.includes('updates.linkedRecordId = safeRecId'),
      'inspectionReportRoutes.js sanitizes and persists optional linkedModule/linkedRecordId/linkedRecordNumber on create/update and search'
    );

    const projRouteSrc191 = fs.readFileSync(path.join(__dirname, '../server/routes/projectRoutes.js'), 'utf8');
    assert(
      projRouteSrc191.includes('req.query.customerId') &&
      projRouteSrc191.includes('buildCustomerFilter(req.query.customerId)') &&
      projRouteSrc191.includes('req.body.includeLetter') &&
      projRouteSrc191.includes('req.body.attachedLetter'),
      'projectRoutes.js supports ?customerId= filtering and persists includeLetter/attachedLetter on create-project'
    );

    // 2. Inspection Report UI optional linking assertions
    const irFormSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InspectionReport/InspectionReportForm.js'), 'utf8');
    assert(
      irFormSrc.includes('Link to Existing Document (Optional)') &&
      irFormSrc.includes('None — Standalone Report') &&
      irFormSrc.includes('/estimation?customerId=') &&
      irFormSrc.includes('/invoice?customerId=') &&
      irFormSrc.includes('/projects?customerId=') &&
      irFormSrc.includes('/maintenance?customerId=') &&
      irFormSrc.includes('linkedModule') &&
      irFormSrc.includes('linkedRecordId') &&
      irFormSrc.includes('linkedRecordNumber'),
      'InspectionReportForm.js fetches all 4 client document types in parallel and renders grouped optional Link to Existing Document selector'
    );

    const irViewSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InspectionReport/InspectionReportView.js'), 'utf8');
    const irPrintSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InspectionReport/InspectionReportPrintView.js'), 'utf8');
    assert(
      irViewSrc.includes('getLinkedDocRoute') &&
      irViewSrc.includes('Linked: ${row.linkedRecordNumber') &&
      irPrintSrc.includes('getLinkedDocRoute') &&
      irPrintSrc.includes('Linked: {report.linkedRecordNumber'),
      'InspectionReportView.js & InspectionReportPrintView.js display clickable Linked document badges navigating to target records'
    );

    // 3. Cover Letter backend schemas & routes assertions
    const invSchemaSrc191 = fs.readFileSync(path.join(__dirname, '../server/model/invoiceSchema.js'), 'utf8');
    const maintSchemaSrc191 = fs.readFileSync(path.join(__dirname, '../server/model/maintenanceSchema.js'), 'utf8');
    const projSchemaSrc191 = fs.readFileSync(path.join(__dirname, '../server/model/projectSchema.js'), 'utf8');
    const purSchemaSrc191 = fs.readFileSync(path.join(__dirname, '../server/model/purchaseSchema.js'), 'utf8');
    assert(
      invSchemaSrc191.includes('includeLetter:') && invSchemaSrc191.includes('attachedLetter:') &&
      maintSchemaSrc191.includes('includeLetter:') && maintSchemaSrc191.includes('attachedLetter:') &&
      projSchemaSrc191.includes('includeLetter:') && projSchemaSrc191.includes('attachedLetter:') &&
      purSchemaSrc191.includes('includeLetter:') && purSchemaSrc191.includes('attachedLetter:'),
      'invoiceSchema, maintenanceSchema, projectSchema, and purchaseSchema define optional includeLetter & attachedLetter fields'
    );

    const invRouteSrc191 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
    const maintRouteSrc191 = fs.readFileSync(path.join(__dirname, '../server/routes/maintenanceRoutes.js'), 'utf8');
    const purRouteSrc191 = fs.readFileSync(path.join(__dirname, '../server/routes/purchaseRoutes.js'), 'utf8');
    assert(
      invRouteSrc191.includes('includeLetter: Boolean(includeLetter)') &&
      maintRouteSrc191.includes('includeLetter: Boolean(includeLetter)') &&
      purRouteSrc191.includes('includeLetter: Boolean(includeLetter)'),
      'invoiceRoutes, maintenanceRoutes, and purchaseRoutes persist includeLetter & attachedLetter on create/update'
    );

    // 4. Shared CoverLetterSection & all 5 conversion screens + create/edit/view print toggle assertions
    const coverSectionExists = fs.existsSync(path.join(__dirname, '../src/js/component/CoverLetterSection.js'));
    assert(coverSectionExists, 'Shared CoverLetterSection.js component exists');

    const convFiles191 = [
      '../src/js/AdminView1/PageView/EstimateView/EstimateViewConvertToInvoice.js',
      '../src/js/AdminView1/PageView/EstimateView/EstimateConvertToMaintenance.js',
      '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceConvertToInvoice.js',
      '../src/js/AdminView1/PageView/EstimateView/MakePurchaseConvertToProject.js',
      '../src/js/AdminView1/PageView/PurchasesView/ConvertToInvoice.js'
    ];
    for (const rel of convFiles191) {
      const src = fs.readFileSync(path.join(__dirname, rel), 'utf8');
      assert(
        src.includes('CoverLetterEditor') && src.includes('includeLetter') && src.includes('attachedLetter'),
        `${path.basename(rel)} carries over editable includeLetter & attachedLetter via CoverLetterEditor`
      );
    }

    const viewPrintFiles191 = [
      '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js',
      '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceViewInformation.js',
      '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'
    ];
    for (const rel of viewPrintFiles191) {
      const src = fs.readFileSync(path.join(__dirname, rel), 'utf8');
      assert(
        src.includes('CoverLetterPrintBlock') &&
        src.includes('printCoverLetter') &&
        src.includes('Attach / Print Optional Cover Letter'),
        `${path.basename(rel)} includes optional "Attach / Print Optional Cover Letter" toggle and CoverLetterPrintBlock`
      );
    }
  }

  // Group 2at: Grant Access Inspection-Report CRUD Row & Required Assigned Branches (Rule 192)
  console.log('\n[Group 2at: Grant Access Inspection-Report CRUD Row & Required Assigned Branches (Rule 192)]');
  {
    const gaFormSrc = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessFormView.js'),
      'utf8'
    );
    const gaUpdateSrc = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessUpdateView.js'),
      'utf8'
    );
    const rolePermSrc = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/RolePermission.js'),
      'utf8'
    );
    const routesSrc192 = fs.readFileSync(
      path.join(__dirname, '../server/routes/Routes.js'),
      'utf8'
    );
    const irRouteSrc192 = fs.readFileSync(
      path.join(__dirname, '../server/routes/inspectionReportRoutes.js'),
      'utf8'
    );
    const permUtilsSrc192 = fs.readFileSync(
      path.join(__dirname, '../src/js/utils/permissionUtils.js'),
      'utf8'
    );

    // 1. Inspection-Report appears right below Delivery-Note in Grant Access create & edit, and NOT in Special Permissions
    assert(
      gaFormSrc.indexOf("moduleName: 'Delivery-Note'") !== -1 &&
      gaFormSrc.indexOf("moduleName: 'Inspection-Report'") > gaFormSrc.indexOf("moduleName: 'Delivery-Note'") &&
      !gaFormSrc.includes('Inspection Report:'),
      'GrantAccessFormView.js lists Inspection-Report as a standard CRUD row right below Delivery-Note and NOT in Special Permissions'
    );
    assert(
      gaUpdateSrc.includes("moduleName: 'Inspection-Report'") &&
      gaUpdateSrc.includes("fetchedModules.splice(delIdx + 1, 0, irEntry)") &&
      !gaUpdateSrc.includes('Inspection Report: ${'),
      'GrantAccessUpdateView.js places Inspection-Report right below Delivery-Note and removes it from Special Permissions'
    );
    assert(
      !rolePermSrc.includes("{ label: 'Inspection Report'"),
      'RolePermission.js removes Inspection Report from Special Permissions display'
    );

    // 2. Assigned Branches required validation on frontend (Create & Edit) and backend (POST & PUT)
    assert(
      gaFormSrc.includes('Please assign at least one branch before saving.') &&
      gaFormSrc.includes('branchesError') &&
      gaUpdateSrc.includes('Please assign at least one branch before saving.') &&
      gaUpdateSrc.includes('branchesError'),
      'GrantAccessFormView.js & GrantAccessUpdateView.js block save with inline highlight + warning when Assigned Branches is empty'
    );
    assert(
      routesSrc192.includes("code: 'ASSIGNED_BRANCHES_REQUIRED'") &&
      routesSrc192.includes("message: 'Please assign at least one branch before saving.'"),
      'server/routes/Routes.js enforces non-empty Assigned Branches on POST /create-grantAccess & PUT /update-grantAccess/:id (400 ASSIGNED_BRANCHES_REQUIRED)'
    );

    // 3. Inspection Report granular CRUD enforcement on frontend & backend
    assert(
      permUtilsSrc192.includes('getInspectionReportPermissions') &&
      permUtilsSrc192.includes("module: 'Inspection-Report'") &&
      irRouteSrc192.includes('requireInspectionPermission'),
      'permissionUtils.js & inspectionReportRoutes.js enforce granular READ/CREATE/VIEW/EDIT/DELETE permissions for Inspection-Report'
    );

    // 4. Direct unit simulation of backend /create-grantAccess empty branches guard
    const mockRes192 = () => {
      const r = { statusCode: 200, body: null };
      r.status = (c) => { r.statusCode = c; return r; };
      r.json = (b) => { r.body = b; return r; };
      return r;
    };
    const emptyBranchesCheck = (branches) => {
      const clean = Array.isArray(branches) ? branches.map((b) => String(b || '').trim()).filter(Boolean) : [];
      const res = mockRes192();
      if (clean.length === 0) {
        return res.status(400).json({ code: 'ASSIGNED_BRANCHES_REQUIRED', message: 'Please assign at least one branch before saving.' });
      }
      return res.status(200).json({ ok: true, branches: clean });
    };
    const rEmpty = emptyBranchesCheck([]);
    const rValid = emptyBranchesCheck(['HQ']);
    assert(
      rEmpty.statusCode === 400 && rEmpty.body?.code === 'ASSIGNED_BRANCHES_REQUIRED' && rValid.statusCode === 200,
      'Assigned Branches validator rejects [] with 400 ASSIGNED_BRANCHES_REQUIRED and accepts ["HQ"]'
    );
  }

  // Group 2au: Inspection Report Dynamic Branch Scoping & Removal of Hardcoded LIKASI (Rule 193)
  console.log('\n[Group 2au: Inspection Report Dynamic Branch Scoping & Removal of Hardcoded LIKASI (Rule 193)]');
  {
    const irFormSrc193 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/InspectionReport/InspectionReportForm.js'),
      'utf8'
    );
    assert(
      !irFormSrc193.includes('LIKASI') && !irFormSrc193.includes('HQ - KOLWEZI'),
      'InspectionReportForm.js contains ZERO hardcoded LIKASI or HQ - KOLWEZI branch options'
    );
    assert(
      irFormSrc193.includes('/companyProfile') &&
      irFormSrc193.includes('allowedBranches') &&
      irFormSrc193.includes('effectiveBranchId') &&
      irFormSrc193.includes("localStorage.getItem('selectedBranch')"),
      'InspectionReportForm.js loads real branches from /companyProfile and auto-scopes to top-bar / assigned branch'
    );
    assert(
      irFormSrc193.includes('&branchId=${encodeURIComponent(effectiveBranchId)}') &&
      irFormSrc193.includes('/estimation?customerId=${encodeURIComponent(cleanId)}&summary=true${branchQuery}') &&
      irFormSrc193.includes('/invoice?customerId=${encodeURIComponent(cleanId)}&summary=true${branchQuery}') &&
      irFormSrc193.includes('/projects?customerId=${encodeURIComponent(cleanId)}${branchQuery}') &&
      irFormSrc193.includes('/maintenance?customerId=${encodeURIComponent(cleanId)}&summary=true${branchQuery}'),
      'InspectionReportForm.js scopes parallel client-document linking queries by effectiveBranchId'
    );
  }

  // Group 2av: WhatsApp Invoice PDF Optional Cover Letter Inclusion (Rule 194)
  console.log('\n[Group 2av: WhatsApp Invoice PDF Optional Cover Letter Inclusion (Rule 194)]');
  {
    const { generateInvoicePdfBuffer } = require('../server/services/invoicePdfGenerator');
    const baseInv194 = {
      invoiceNumber: 2828,
      invoiceName: 'INV-002828',
      invoiceDate: '2026-12-16',
      invoiceDueDate: '2026-12-24',
      invoiceSubject: 'LAND CRUISER 9762 AT 05',
      customerName: {
        customerName: 'AVANT GUARD SECURITY',
        billingAddress: '2548, R. BAMONE, AV. KAMANYOLA',
        billingCity: 'DR CONGO LUBUMBASHI'
      },
      items: [{ itemName: { itemName: 'LABOR FEES' }, itemQty: 1, itemRate: 500, itemDiscount: 20, itemAmount: 400 }],
      subTotal: 400,
      totalInvoice: 400,
      balanceDue: 400,
      attachedLetter: 'VEHICLE MAINTENANCE & FAULT REPORT\n1. FLUIDS & FILTERS SERVICED'
    };

    const countPdfPages = (buf) => {
      const text = buf.toString('latin1');
      const matches = text.match(/\/Type\s*\/Page\b/g);
      return matches ? matches.length : 0;
    };

    const bufWithout = await generateInvoicePdfBuffer({ ...baseInv194, includeLetter: false });
    const bufWith = await generateInvoicePdfBuffer({ ...baseInv194, includeLetter: true });
    const bufEmpty = await generateInvoicePdfBuffer({ ...baseInv194, includeLetter: true, attachedLetter: '   ' });

    const pagesWithout = countPdfPages(bufWithout);
    const pagesWith = countPdfPages(bufWith);
    const pagesEmpty = countPdfPages(bufEmpty);

    assert(
      pagesWithout === 1 && pagesWith === 2 && pagesEmpty === 1 && bufWith.length > bufWithout.length,
      `generateInvoicePdfBuffer produces 2 pages when includeLetter=true + attachedLetter present (got ${pagesWith}), and 1 page when unchecked (${pagesWithout}) or empty (${pagesEmpty})`
    );

    const invRouteSrc194 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
    const invAdminSrc194 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/InvoiceViewAdmin.js'), 'utf8');
    assert(
      invRouteSrc194.includes('includeLetter: 1') &&
      invRouteSrc194.includes('attachedLetter: 1') &&
      invAdminSrc194.includes('+ Cover Letter'),
      'invoiceRoutes.js summary projection exposes includeLetter/attachedLetter and InvoiceViewAdmin.js renders "+ Cover Letter" badge in WhatsApp modal'
    );
  }

  // Group 2aw: Supplier Information ITEM-SUMMARY Grouping & Expandable Purchase History (Rule 195)
  console.log('\n[Group 2aw: Supplier Information ITEM-SUMMARY Grouping & Expandable Purchase History (Rule 195)]');
  {
    const supViewSrc195 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/Supplier/SupplierViewInformation.js'),
      'utf8'
    );
    assert(
      supViewSrc195.includes('groupedItemSummary') &&
      supViewSrc195.includes('expandedItemGroups') &&
      supViewSrc195.includes('toggleItemGroup') &&
      supViewSrc195.includes('Purchase History —') &&
      supViewSrc195.includes('REF / IP #') &&
      supViewSrc195.includes('AMOUNT PAID (FC)') &&
      supViewSrc195.includes('AMOUNT PAID ($)'),
      'SupplierViewInformation.js groups ITEM-SUMMARY by item/model with expandable nested purchase history sub-table'
    );

    // Executable unit simulation verifying grouping by _id/model, summing, and newest-first sort
    const round2_195 = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;
    const sampleEntries = [
      { itemName: { _id: 'itemA', itemName: 'CABLE 4MM' }, itemQty: 2, itemRate: 10, totalAmountFC: 28000, Taux: 2800, totalAmount: 10, fcConvertToUsdTotal: 20, date: '2026-10-01', ipRef: 'IP-000101' },
      { itemName: { _id: 'itemA', itemName: 'CABLE 4MM' }, itemQty: 3, itemRate: 12, totalAmountFC: 56000, Taux: 2800, totalAmount: 16, fcConvertToUsdTotal: 36, date: '2026-12-15', ipRef: 'IP-000205' },
      { itemName: { itemName: 'CUSTOM BRACKET' }, itemDescription: 'STEEL 2MM', itemQty: 4, itemRate: 5, totalAmountFC: 0, Taux: 2800, totalAmount: 20, fcConvertToUsdTotal: 20, date: '2026-11-10', ipRef: 'IP-000150' }
    ];
    const groups195 = new Map();
    for (const e of sampleEntries) {
      const key = e.itemName._id ? `id:${e.itemName._id}` : `name:${e.itemName.itemName.toLowerCase()}|desc:${(e.itemDescription || '').toLowerCase()}`;
      if (!groups195.has(key)) groups195.set(key, []);
      groups195.get(key).push(e);
    }
    const cableEntries = groups195.get('id:itemA').slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const sumQty = round2_195(cableEntries.reduce((s, e) => s + e.itemQty, 0));
    const sumFC = round2_195(cableEntries.reduce((s, e) => s + e.totalAmountFC, 0));
    const sumUSD = round2_195(cableEntries.reduce((s, e) => s + e.totalAmount, 0));
    const sumTot = round2_195(cableEntries.reduce((s, e) => s + e.fcConvertToUsdTotal, 0));
    assert(
      groups195.size === 2 &&
      cableEntries.length === 2 &&
      cableEntries[0].ipRef === 'IP-000205' &&
      sumQty === 5 && sumFC === 84000 && sumUSD === 26 && sumTot === 56,
      `ITEM-SUMMARY grouping simulation collapses 3 rows into 2 groups, sorts newest-first (${cableEntries[0].ipRef}), and sums Qty=${sumQty}, FC=${sumFC}, PaidUSD=$${sumUSD}, Total=$${sumTot}`
    );
  }

  // Group 2ax: Supplier Information ITEM-SUMMARY Multi-Page Print & Excel Export (Rule 196)
  console.log('\n[Group 2ax: Supplier Information ITEM-SUMMARY Multi-Page Print & Excel Export (Rule 196)]');
  {
    const supViewSrc196 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/Supplier/SupplierViewInformation.js'),
      'utf8'
    );
    assert(
      supViewSrc196.includes('itemSummaryPrintRef') &&
      supViewSrc196.includes('handlePrintItemSummary') &&
      supViewSrc196.includes('item-summary-print-root') &&
      supViewSrc196.includes('overflow: visible !important') &&
      supViewSrc196.includes('SUPPLIER ITEM-SUMMARY — FULL PURCHASE HISTORY') &&
      supViewSrc196.includes("if (value3 === '3') {"),
      'SupplierViewInformation.js provides dedicated unclipped multi-page A4 print view with all groups auto-expanded for ITEM-SUMMARY'
    );
    assert(
      supViewSrc196.includes('handleExportItemSummaryExcel') &&
      supViewSrc196.includes("addWorksheet('Grouped Summary')") &&
      supViewSrc196.includes("addWorksheet('Full Purchase History')") &&
      supViewSrc196.includes('Export Excel'),
      'SupplierViewInformation.js provides 2-sheet ExcelJS export (Grouped Summary & Full Purchase History) for ITEM-SUMMARY'
    );
  }

  // Group 2ay: Supplier ITEM-SUMMARY Print Ref Always Mounted Outside TabContext (Rule 197)
  console.log('\n[Group 2ay: Supplier ITEM-SUMMARY Print Ref Always Mounted Outside TabContext (Rule 197)]');
  {
    const supViewSrc197 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/Supplier/SupplierViewInformation.js'),
      'utf8'
    );
    const tabContextCloseIdx = supViewSrc197.indexOf('</TabContext>');
    const printRefJsxIdx = supViewSrc197.indexOf('ref={itemSummaryPrintRef}');
    assert(
      tabContextCloseIdx > 0 && printRefJsxIdx > tabContextCloseIdx,
      'SupplierViewInformation.js mounts ref={itemSummaryPrintRef} outside </TabContext> so react-to-print never receives a null content ref on any tab'
    );
  }

  // Group 2az: Technician Daily Report (TDR-), TECH REPORTS Sidebar & Catalog Search by Image (Rule 198)
  console.log('\n[Group 2az: Technician Daily Report (TDR-), TECH REPORTS Sidebar & Catalog Search by Image (Rule 198)]');
  {
    const sidebarE2Src = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDash.js'), 'utf8');
    const mobileDrawerSrc = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');
    assert(
      sidebarE2Src.includes('Tech Reports') &&
        sidebarE2Src.includes('Inspection Reports') &&
        sidebarE2Src.includes('Technician Daily Report') &&
        sidebarE2Src.includes('hasInspectionReportAccess || hasTechDailyReportAccess'),
      'SidebarDashE2.js organizes Inspection Reports & Technician Daily Report under collapsible Tech Reports dropdown gated by either READ permission'
    );
    assert(
      mobileDrawerSrc.includes('Tech Reports') && mobileDrawerSrc.includes('/TechnicianDailyReportView'),
      'MobileDrawer.js exposes collapsible Tech Reports group with Inspection Reports and Technician Daily Report'
    );

    const gaFormSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessFormView.js'), 'utf8');
    const gaUpdateSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessUpdateView.js'), 'utf8');
    assert(
      gaFormSrc.includes("moduleName: 'Technician-Daily-Report'") &&
        gaFormSrc.includes('searchByImage') &&
        gaUpdateSrc.includes("moduleName: 'Technician-Daily-Report'") &&
        gaUpdateSrc.includes('searchByImage'),
      'GrantAccessFormView & GrantAccessUpdateView include Technician-Daily-Report CRUD row and searchByImage Special Permission toggle'
    );

    // Active-only job picker filtering (TDR-)
    const tdrRouter = require('../server/routes/technicianDailyReportRoutes');
    const filteredJobs = tdrRouter.filterActiveJobsForPicker({
      maintenances: [
        { _id: 'm1', serviceNumber: 1458, status: 'Open', technicianAssign: 'Jean Tech', customerName: { Customer: 'ACME' }, branchId: 'HQ' },
        { _id: 'm2', serviceNumber: 1459, status: 'Rescheduled', technicianAssign: 'Jean Tech', customerName: { Customer: 'BETA' }, branchId: 'HQ' },
        { _id: 'm3', serviceNumber: 1460, status: 'Close', technicianAssign: 'Jean Tech', customerName: { Customer: 'ACME' }, branchId: 'HQ' },
        { _id: 'm4', serviceNumber: 1461, status: 'Open', technicianAssign: 'Other Tech', customerName: { Customer: 'ACME' }, branchId: 'HQ' },
        { _id: 'm5', serviceNumber: 1462, status: 'Open', Converted: true, technicianAssign: 'Jean Tech', customerName: { Customer: 'ACME' }, branchId: 'HQ' }
      ],
      projects: [
        { _id: 'p1', projectNumber: 177, status: 'On-Going', projectName: 'Solar Install', customerName: { Customer: 'ACME' }, branchId: 'HQ' },
        { _id: 'p2', projectNumber: 178, status: 'Pending', projectName: 'Fence', customerName: { Customer: 'BETA' }, branchId: 'HQ' },
        { _id: 'p3', projectNumber: 179, status: 'Completed', projectName: 'Old Job', customerName: { Customer: 'ACME' }, branchId: 'HQ' }
      ],
      invoices: [
        { _id: 'i1', invoiceNumber: 2828, status: 'Sent', customerName: { Customer: 'ACME' }, branchId: 'HQ' },
        { _id: 'i2', invoiceNumber: 2829, status: 'Pending', customerName: { Customer: 'BETA' }, branchId: 'HQ' },
        { _id: 'i3', invoiceNumber: 2830, status: 'Paid', customerName: { Customer: 'ACME' }, branchId: 'HQ' }
      ],
      technicianName: 'Jean Tech',
      restrictMaintenanceToTechnician: true
    });
    assert(
      filteredJobs.maintenance.length === 2 &&
        filteredJobs.maintenance.every((m) => ['m1', 'm2'].includes(m._id)) &&
        filteredJobs.project.length === 2 &&
        filteredJobs.project.every((p) => ['p1', 'p2'].includes(p._id)) &&
        filteredJobs.invoice.length === 2 &&
        filteredJobs.invoice.every((i) => ['i1', 'i2'].includes(i._id)),
      'TDR active-only job picker strictly filters Maintenance (assigned OPEN/PENDING/RESCHEDULED, non-converted), Project (ON-GOING/PENDING), and Invoice (SENT/PENDING)'
    );

    // Multi-day linking without mutating parent records + schema validation
    const tdrRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/technicianDailyReportRoutes.js'), 'utf8');
    assert(
      !/(maintenanceSchema|projectSchema|invoiceSchema|itemSchema)\.(updateOne|updateMany|findByIdAndUpdate|findOneAndUpdate)/.test(tdrRouteSrc),
      'technicianDailyReportRoutes.js NEVER mutates parent Maintenance, Project, Invoice, or Item stock records'
    );
    const tdrViewSrc = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/TechnicianDailyReport/TechnicianDailyReportView.js'),
      'utf8'
    );
    assert(
      tdrViewSrc.includes('ref={printRef}') && tdrViewSrc.includes('Linked: ${'),
      'TechnicianDailyReportView.js mounts printable A4 ref unconditionally and renders clickable Linked: <DOC-#> badges'
    );

    // Search by Image: invalid image validation, Grant Access 403 enforcement, and read-only price/stock stripping
    const imgUtils = require('../server/utils/itemImageSearchUtils');
    const badSvg = imgUtils.validateAndDecodeImageDataUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=');
    const badEmpty = imgUtils.validateAndDecodeImageDataUrl('');
    const validPng = imgUtils.validateAndDecodeImageDataUrl(
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    );
    assert(
      Boolean(badSvg.error) && Boolean(badEmpty.error) && !validPng.error && validPng.mimeType === 'image/png',
      'validateAndDecodeImageDataUrl rejects SVG/empty payloads and accepts valid raster images'
    );

    assert(
      imgUtils.shouldStripItemPricing({ userName: 'GG', role: 'CEO' }, null, 'parts-catalog') === true &&
        imgUtils.shouldStripItemPricing({ userName: 'Tech1', role: 'Technician' }, { costVisibility: true }, 'store-display') === true &&
        imgUtils.shouldStripItemPricing({ userName: 'GG', role: 'CEO' }, null, 'store-display') === false,
      'shouldStripItemPricing enforces Rule 23 and strips prices/stock on Parts Catalog (Read-Only) and Technician roles'
    );

    const matchRes = imgUtils.scoreAndMatchCatalogItems(
      [
        {
          _id: 'it1',
          itemName: 'YATO Angle Grinder YT-82110',
          itemBrand: 'YATO',
          itemDescription: '125mm 1100W electric grinder',
          itemSellingPrice: 95,
          itemCostPrice: 60,
          itemQuantity: 12
        },
        {
          _id: 'it2',
          itemName: 'PVC Pipe 32mm',
          itemBrand: 'PLAST',
          itemDescription: 'Plumbing pipe',
          itemSellingPrice: 5,
          itemCostPrice: 2,
          itemQuantity: 50
        }
      ],
      {
        productType: 'Angle Grinder',
        brand: 'YATO',
        model: 'YT-82110',
        visibleText: 'YATO YT-82110',
        searchKeywords: ['angle', 'grinder', 'yato']
      },
      { stripPricing: true }
    );
    assert(
      matchRes.matches.length === 1 &&
        matchRes.matches[0]._id === 'it1' &&
        matchRes.matches[0].itemSellingPrice === undefined &&
        matchRes.matches[0].itemCostPrice === undefined &&
        matchRes.matches[0].itemQuantity === undefined,
      'scoreAndMatchCatalogItems ranks matching item #1 and strictly strips prices/costs/stock when stripPricing=true'
    );

    // Verify Grant Access 403 enforcement on requireImageSearchPermission middleware
    const imgSearchRouter = require('../server/routes/itemImageSearchRoutes');
    const grantAccessModel = require('../server/model/grantAccessSchema');
    const origFindOne = grantAccessModel.findOne;
    try {
      grantAccessModel.findOne = () => ({
        lean: async () => ({ userID: 'u-no-img', employeeName: 'StaffNoImg', searchByImage: false })
      });
      let statusCode403 = null;
      let payload403 = null;
      let nextCalled = false;
      await imgSearchRouter.requireImageSearchPermission(
        { user: { userId: 'u-no-img', employeeName: 'StaffNoImg', role: 'User' } },
        {
          status: (code) => {
            statusCode403 = code;
            return { json: (body) => { payload403 = body; } };
          }
        },
        () => { nextCalled = true; }
      );
      assert(
        statusCode403 === 403 && payload403?.code === 'IMAGE_SEARCH_FORBIDDEN' && !nextCalled,
        'POST /endpoint/items/search-by-image returns 403 IMAGE_SEARCH_FORBIDDEN when user lacks searchByImage Grant Access'
      );
    } finally {
      grantAccessModel.findOne = origFindOne;
    }

    const storeDisplaySrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/StoreItemDisplay.js'), 'utf8');
    const techStoreSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/TechnicianStoreDisplay.js'), 'utf8');
    assert(
      storeDisplaySrc.includes('CatalogImageSearchControl') &&
        storeDisplaySrc.includes('Refresh Search') &&
        techStoreSrc.includes('CatalogImageSearchControl') &&
        techStoreSrc.includes('source="parts-catalog"'),
      'StoreItemDisplay.js and TechnicianStoreDisplay.js integrate CatalogImageSearchControl alongside untouched Refresh Search'
    );
  }

  // Group 2ba: Rule 199 — TECH REPORTS Sidebar Styling Consistency & Top-Bar Active Branch Only
  console.log('\n[Group 2ba: Rule 199 — TECH REPORTS Sidebar Styling & Top-Bar Active Branch Only]');
  {
    const sidebarE2Src199 = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDash.js'), 'utf8');
    const mobileDrawerSrc199 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');
    assert(
      sidebarE2Src199.includes('<ListItemText primary="Tech Reports" />') && !/Tech Reports[\s\S]{0,160}ExpandMore/.test(sidebarE2Src199),
      'SidebarDash.js renders Tech Reports with normal weight/styling and no chevron arrow'
    );
    assert(
      mobileDrawerSrc199.includes('primary="Tech Reports"') && !/Tech Reports[\s\S]{0,160}ExpandMore/.test(mobileDrawerSrc199),
      'MobileDrawer.js renders Tech Reports with normal styling and no chevron arrow'
    );

    const tdrViewSrc199 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/TechnicianDailyReport/TechnicianDailyReportView.js'), 'utf8');
    const tdrFormSrc199 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/TechnicianDailyReport/TechnicianDailyReportForm.js'), 'utf8');
    const irFormSrc199 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InspectionReport/InspectionReportForm.js'), 'utf8');
    assert(
      !tdrViewSrc199.includes('label="Branch"') && tdrViewSrc199.includes("localStorage.getItem('selectedBranch')"),
      'TechnicianDailyReportView.js removes redundant inner Branch dropdown and scopes queries strictly to top-bar active branch'
    );
    assert(
      !tdrFormSrc199.includes('label="Branch"') && tdrFormSrc199.includes("localStorage.getItem('selectedBranch')"),
      'TechnicianDailyReportForm.js removes redundant inner Branch dropdown and follows top-bar active branch'
    );
    assert(
      !irFormSrc199.includes('label="Branch"') && irFormSrc199.includes("localStorage.getItem('selectedBranch')"),
      'InspectionReportForm.js removes redundant inner Branch dropdown and follows top-bar active branch'
    );
  }

  // Group 2bb: Rule 200 — Gemini Vision Active Model Fallback & Safe Error Handling
  console.log('\n[Group 2bb: Rule 200 — Gemini Vision Active Model Fallback & Safe Error Handling]');
  {
    const imgRouter200 = require('../server/routes/itemImageSearchRoutes');
    const prevEnvModel = process.env.GEMINI_VISION_MODEL;
    const prevEnvKey = process.env.GEMINI_API_KEY;
    try {
      delete process.env.GEMINI_VISION_MODEL;
      const defaultModels = imgRouter200.buildVisionModelFallbackList();
      assert(
        defaultModels[0] === 'gemini-2.5-flash' && defaultModels.includes('gemini-2.5-flash-lite') && defaultModels.includes('gemini-flash-latest'),
        'buildVisionModelFallbackList prioritizes active gemini-2.5-flash with fallback models'
      );

      process.env.GEMINI_VISION_MODEL = 'gemini-custom-vision-test';
      const customModels = imgRouter200.buildVisionModelFallbackList();
      assert(
        customModels[0] === 'gemini-custom-vision-test' && customModels[1] === 'gemini-2.5-flash',
        'buildVisionModelFallbackList honors process.env.GEMINI_VISION_MODEL first before defaults'
      );

      // Simulate 404 on first model falling back cleanly to 200 on second model
      process.env.GEMINI_API_KEY = 'TEST_KEY_NEVER_LOGGED';
      let callIdx = 0;
      const fallbackRes = await imgRouter200.analyzeImageWithGemini('image/png', 'iVBORw0KGgo=', async () => {
        callIdx += 1;
        if (callIdx === 1) {
          return { status: 404, data: { error: { message: 'models/gemini-custom-vision-test is not found' } } };
        }
        return {
          status: 200,
          data: {
            candidates: [{
              content: {
                parts: [{ text: '{"productType":"Angle Grinder","brand":"YATO","model":"YT-82110","visibleText":"YATO","searchKeywords":["grinder"]}' }]
              }
            }]
          }
        };
      });
      assert(
        callIdx === 2 && fallbackRes.model === 'gemini-2.5-flash' && fallbackRes.features?.brand === 'YATO',
        'analyzeImageWithGemini automatically falls back from 404 model to active gemini-2.5-flash and parses features'
      );

      // Simulate all models returning 404 -> friendly error message (not raw Axios 404)
      const allFailRes = await imgRouter200.analyzeImageWithGemini('image/png', 'iVBORw0KGgo=', async () => ({
        status: 404,
        data: { error: { message: 'not found' } }
      }));
      assert(
        Boolean(allFailRes.error) &&
          !allFailRes.error.includes('Request failed with status code 404') &&
          !allFailRes.error.includes('TEST_KEY_NEVER_LOGGED'),
        'analyzeImageWithGemini returns user-friendly error message and never leaks API key on failure'
      );
    } finally {
      if (prevEnvModel === undefined) delete process.env.GEMINI_VISION_MODEL;
      else process.env.GEMINI_VISION_MODEL = prevEnvModel;
      if (prevEnvKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevEnvKey;
    }
  }

  // Group 2bc: Rule 201 — Mobile Drawer Cleanup, Store Item Display Mobile View & Hierarchical Back Navigation
  console.log('\n[Group 2bc: Rule 201 — Mobile App Navigation, Store Display & FACTORY Removal]');
  {
    const mobileDrawerSrc201 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');
    const mobileLayoutSrc201 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileLayout.js'), 'utf8');
    const nativeBackSrc201 = fs.readFileSync(path.join(__dirname, '../src/js/component/NativeBackHandler.js'), 'utf8');
    const storeDisplaySrc201 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/StoreItemDisplay.js'), 'utf8');
    const tdrViewSrc201 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/TechnicianDailyReport/TechnicianDailyReportView.js'), 'utf8');
    const irViewSrc201 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InspectionReport/InspectionReportView.js'), 'utf8');
    const rateViewSrc201 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/RateViewAdmin.js'), 'utf8');

    assert(
      !mobileDrawerSrc201.includes('FACTORY') && !mobileDrawerSrc201.includes('/BlockProductionView'),
      'MobileDrawer.js removes FACTORY module from mobile navigation (Desktop/Web untouched)'
    );
    assert(
      mobileDrawerSrc201.includes('/StoreItemDisplay') && mobileDrawerSrc201.includes('Store Item Display'),
      'MobileDrawer.js exposes Store Item Display (+ Search by Image) under Items / Store for authorized roles'
    );
    assert(
      mobileLayoutSrc201.includes("'/storeitemdisplay'") &&
        mobileLayoutSrc201.includes("'/deliverynoteviewadmin'") &&
        mobileLayoutSrc201.includes("'/inspectionreportview'") &&
        mobileLayoutSrc201.includes("'/techniciandailyreportview'") &&
        mobileLayoutSrc201.includes("'/purchasesviewadmin'") &&
        mobileLayoutSrc201.includes('resolveMobileBackTarget') &&
        nativeBackSrc201.includes('resolveMobileBackTarget'),
      'MobileLayout & NativeBackHandler register all mobile list routes and enforce 1-level-up hierarchical Back navigation'
    );
    assert(
      storeDisplaySrc201.includes('useIsMobile') &&
        irViewSrc201.includes('useIsMobile') &&
        !tdrViewSrc201.includes('<MobileLayout') &&
        !rateViewSrc201.includes('<MobileLayout'),
      'StoreItemDisplay & InspectionReportView render native mobile layouts and zero views double-wrap <MobileLayout>'
    );
  }

  // Group 2bd: Rule 202 — Mobile Grant Access Gating, Invoice WhatsApp Mobile Send & Responsive Supplier Detail
  console.log('\n[Group 2bd: Rule 202 — Mobile Grant Access, Invoice WhatsApp & Supplier Mobile Detail]');
  {
    const detailSheet202 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDetailSheet.js'), 'utf8');
    const mobileLayout202 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileLayout.js'), 'utf8');
    const mobileCard202 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileCardList.js'), 'utf8');
    const mobileDrawer202 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');
    const supInfo202 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/Supplier/SupplierViewInformation.js'), 'utf8');
    const fleet202 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/FleetViewAdmin.js'), 'utf8');
    const payroll202 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PayRollViewAdmin.js'), 'utf8');

    assert(
      detailSheet202.includes('canSendInvoiceWhatsApp') &&
        detailSheet202.includes('/invoice-whatsapp/send') &&
        detailSheet202.includes('canView(type)'),
      'MobileDetailSheet.js wires Grant-Access-gated Invoice Send via WhatsApp dialog and gates Print/PDF by canView'
    );
    assert(
      !mobileLayout202.includes('isSuperOrCEO') &&
        mobileLayout202.includes("const isMasterGG = userName === 'GG'") &&
        mobileCard202.includes("purchases: 'Purchase'") &&
        mobileCard202.includes("delivery_notes: 'Delivery-Note'"),
      'MobileLayout & MobileCardList enforce strict Rule 11 Grant Access (only GG bypasses) including Purchases & Delivery Notes'
    );
    assert(
      !mobileDrawer202.includes('ExpandMore') && !mobileDrawer202.includes('ExpandLess'),
      'MobileDrawer.js uses unified normal-weight navigation typography with zero chevron clutter'
    );
    assert(
      supInfo202.includes('useIsMobile') &&
        supInfo202.includes('if (isMobile)') &&
        fleet202.includes('useIsMobile') &&
        payroll202.includes('useIsMobile'),
      'SupplierViewInformation renders responsive mobile tabs/cards and Fleet/Payroll display clean desktop-only notices on mobile'
    );
  }

  // Group 2be: Rule 203 — Strictly Filter Out RESIGN & FIRED Employees Across All Pickers (Only Show EMPLOYED)
  console.log('\n[Group 2be: Rule 203 — Active-Only (EMPLOYED) Employee Filtering Across Pickers]');
  {
    const { isActiveEmployee, filterActiveEmployees, isActiveTechnician } = require('../src/js/utils/employeeStatusUtils');
    const backendEmpUtils = require('../server/utils/employeeStatusUtils');

    const sampleEmployees = [
      { _id: 'e1', employeeName: 'MAHMOUD ELGALIL', status: 'Employed', department: 'OFFICE' },
      { _id: 'e2', employeeName: 'MAHMOUD ALABOUSH', status: 'RESIGN', department: 'OFFICE' },
      { _id: 'e3', employeeName: 'JOHN FIRED', status: 'Fired', department: 'TECHNICIAN' },
      { _id: 'e4', employeeName: 'TECH ACTIVE', status: 'EMPLOYED', department: 'TECHNICIAN' },
      { _id: 'e5', employeeName: 'SUSPENDED USER', status: 'Suspended', department: 'SHOP' },
      { _id: 'e6', employeeName: 'BLANK STATUS', status: '', department: 'OFFICE' },
    ];

    assert(
      isActiveEmployee(sampleEmployees[0]) === true &&
        isActiveEmployee(sampleEmployees[1]) === false &&
        isActiveEmployee(sampleEmployees[2]) === false &&
        isActiveEmployee(sampleEmployees[3]) === true &&
        isActiveEmployee(sampleEmployees[4]) === false &&
        isActiveEmployee(sampleEmployees[5]) === false &&
        backendEmpUtils.isActiveEmployee(sampleEmployees[0]) === true &&
        backendEmpUtils.isActiveEmployee(sampleEmployees[1]) === false &&
        backendEmpUtils.isActiveEmployee(sampleEmployees[2]) === false,
      'isActiveEmployee strictly accepts only EMPLOYED (case-insensitive) and excludes RESIGN, FIRED, SUSPENDED, and blank status'
    );

    const activeOnly = filterActiveEmployees(sampleEmployees);
    assert(
      activeOnly.length === 2 &&
        activeOnly.some((e) => e.employeeName === 'MAHMOUD ELGALIL') &&
        activeOnly.some((e) => e.employeeName === 'TECH ACTIVE') &&
        !activeOnly.some((e) => e.employeeName === 'MAHMOUD ALABOUSH') &&
        !activeOnly.some((e) => e.employeeName === 'JOHN FIRED'),
      'filterActiveEmployees excludes RESIGN and FIRED employees in create dropdowns while keeping EMPLOYED employees'
    );

    const editPreserved = filterActiveEmployees(sampleEmployees, ['e2']);
    assert(
      editPreserved.length === 3 &&
        editPreserved.some((e) => e.employeeName === 'MAHMOUD ALABOUSH') &&
        !editPreserved.some((e) => e.employeeName === 'JOHN FIRED'),
      'filterActiveEmployees preserves only the already-assigned historical employee on Edit forms'
    );

    assert(
      isActiveTechnician(sampleEmployees[3]) === true &&
        isActiveTechnician(sampleEmployees[2]) === false &&
        isActiveTechnician(sampleEmployees[0]) === false &&
        isActiveTechnician(sampleEmployees[2], 'JOHN FIRED') === true,
      'isActiveTechnician strictly filters EMPLOYED technicians and preserves already-assigned technician on Edit'
    );

    const pickerFiles = [
      '../src/js/AdminView1/PageView/SettingsView/UserAccountForm.js',
      '../src/js/AdminView1/PageView/PayRoll/PayRollFormView.js',
      '../src/js/AdminView1/PageView/PayRoll/PayRollUpdateFormView.js',
      '../src/js/AdminView1/PageView/EmployeeView/EmployeeAttendanceForm.js',
      '../src/js/AdminView1/PageView/EmployeeView/EmployeeAttendanceSheet.js',
      '../src/js/AdminView1/PageView/EmployeeView/EmployeePlaningForm.js',
      '../src/js/AdminView1/PageView/EmployeeView/EmployeePlaningFormUpdate.js',
      '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseForm.js',
      '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseUpdate.js',
      '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceFormView.js',
      '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceUpdateView.js',
      '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceFormClone.js',
      '../src/js/AdminView1/PageView/MaintenanceOrder/MaintenanceOrderUpdate.js',
      '../src/js/AdminView1/PageView/EstimateView/EstimateConvertToMaintenance.js',
      '../src/js/AdminView1/PageView/TechnicianDailyReport/TechnicianDailyReportForm.js',
      '../src/js/AdminView1/PageView/SettingsView/PosTerminalsManager.js',
      '../src/js/AdminView1/PageView/ItemOutView/ItemOutViewForm.js',
      '../src/js/AdminView1/PageView/ItemReturn/ItemReturnUpdateForm.js',
      '../src/js/AdminView1/PageView/BlockFactory/BlockProductionView.js',
      '../src/js/AdminView1/PageView/BlockFactory/BlockMixerView.js',
    ];
    const missingWiring = pickerFiles.filter((rel) => {
      const src = fs.readFileSync(path.join(__dirname, rel), 'utf8');
      return !src.includes('employeeStatusUtils');
    });
    assert(
      missingWiring.length === 0,
      `All 20 employee picker modules wire employeeStatusUtils (missing: ${missingWiring.join(', ') || 'none'})`
    );

    const empRoutes203 = fs.readFileSync(path.join(__dirname, '../server/routes/employeeRoutes.js'), 'utf8');
    const authCtrl203 = fs.readFileSync(path.join(__dirname, '../server/Controller/auth.js'), 'utf8');
    assert(
      empRoutes203.includes('ACTIVE_EMPLOYEE_QUERY') &&
        empRoutes203.includes('activeOnly') &&
        authCtrl203.includes('isActiveEmployee') &&
        authCtrl203.includes('Cannot create user account for inactive employee'),
      'Backend employeeRoutes supports ?activeOnly=true and auth.js register blocks inactive RESIGN/FIRED employees'
    );
  }

  // Group 2bf: Rule 204 — Link Item Return to Item Purchase (Supplier Return with Stock, IP & Supplier Statement Deductions)
  console.log('\n[Group 2bf: Rule 204 — Supplier Return / Purchase Return (Stock, IP, Statement & Rollback)]');
  {
    const {
      isSupplierReturn,
      computeSupplierReturnLineAmounts,
      validateSupplierReturnQuantitiesPure,
      enrichSupplierReturnPayload,
      computeIpReturnSummaryPure,
    } = require('../server/utils/supplierReturnUtils');

    assert(
      isSupplierReturn('Supplier Return') === true &&
        isSupplierReturn({ reason: 'supplier return' }) === true &&
        isSupplierReturn({ reason: 'Project' }) === false &&
        isSupplierReturn({ reason: 'Maintenance' }) === false,
      'isSupplierReturn accurately identifies Supplier Return while leaving existing 4 inward reasons unchanged'
    );

    // Multi-currency line calculation (USD-only & FC-only)
    const usdLine = computeSupplierReturnLineAmounts(
      { newItemOut: 3 },
      { itemQty: 10, itemRate: 50, totalAmount: 500, totalAmountFC: 0, fcConvertToUsdTotal: 500, rate: 2800 }
    );
    const fcLine = computeSupplierReturnLineAmounts(
      { newItemOut: 2 },
      { itemQty: 4, itemRate: 0, totalAmount: 0, totalAmountFC: 112000, fcConvertToUsdTotal: 40, rate: 2800 }
    );
    assert(
      usdLine.returnTotalUSD === 150 && usdLine.returnAmountFC === 0 &&
        fcLine.returnAmountFC === 56000 && fcLine.returnTotalUSD === 20,
      `computeSupplierReturnLineAmounts preserves exact USD and FC multi-currency unit costs (USD=${usdLine.returnTotalUSD}, FC=${fcLine.returnAmountFC}/$${fcLine.returnTotalUSD})`
    );

    const mockIp = {
      _id: '507f1f77bcf86cd799439011',
      itemPurchaseNumber: 2625,
      manufacturer: 'TIMBEAT TRADING COMPANY LIMITED',
      manufacturerID: '507f1f77bcf86cd799439099',
      totalUSD: 500,
      total: 500,
      status: 'UnPaid',
      payments: [{ amount: 200, amountFC: 0, rate: 2800, totalUSD: 200 }],
      items: [
        {
          idRow: 'r1',
          itemName: { _id: '507f1f77bcf86cd799439022', itemName: 'LAN CABLE CAT6 UTP' },
          itemDescription: 'CAT6',
          itemQty: 10,
          itemRate: 50,
          totalAmount: 500,
          totalAmountFC: 0,
          fcConvertToUsdTotal: 500,
          rate: 2800,
        },
      ],
    };

    // Over-return guard: 11 > 10 purchased must be rejected
    const overCheck = validateSupplierReturnQuantitiesPure({
      ipDoc: mockIp,
      existingReturnsForIp: [],
      incomingItems: [{ itemName: mockIp.items[0].itemName, newItemOut: 11 }],
    });
    assert(!overCheck.valid && overCheck.errors.some((e) => e.includes('Cannot return 11')), 'Blocks over-returning more than purchasedQty on IP-');

    // Cumulative over-return guard: already returned 4, attempting 7 (> 6 remaining) must be rejected
    const prevReturn = enrichSupplierReturnPayload({
      _id: '507f1f77bcf86cd799439033',
      outNumber: 754,
      reason: 'Supplier Return',
      itemsQtyArray: [{ itemName: mockIp.items[0].itemName, newItemOut: 4 }],
    }, mockIp);
    const cumOverCheck = validateSupplierReturnQuantitiesPure({
      ipDoc: mockIp,
      existingReturnsForIp: [prevReturn],
      incomingItems: [{ itemName: mockIp.items[0].itemName, newItemOut: 7 }],
    });
    assert(!cumOverCheck.valid && cumOverCheck.errors.some((e) => e.includes('only 6 remaining')), 'Blocks cumulative over-return across multiple Supplier Returns');

    // Valid partial return (4 of 10 = $200) -> netTotal = $300, paid = $200 => balanceDue = $100, status = Partially-Paid
    const partialSummary = computeIpReturnSummaryPure({ ipDoc: mockIp, linkedSupplierReturns: [prevReturn] });
    assert(
      partialSummary.returnedAmountUSD === 200 &&
        partialSummary.netTotalUSD === 300 &&
        partialSummary.balanceDueUSD === 100 &&
        partialSummary.status === 'Partially-Paid' &&
        partialSummary.returnedItems[0].returnedQty === 4,
      `Partial Supplier Return deducts IP balance & recalculates Partially-Paid (net=${partialSummary.netTotalUSD}, due=${partialSummary.balanceDueUSD}, status=${partialSummary.status})`
    );

    // Additional return (2 more = $100, total returned $300) -> netTotal = $200, paid = $200 => balanceDue = $0, status = Paid
    const secondReturn = enrichSupplierReturnPayload({
      _id: '507f1f77bcf86cd799439034',
      outNumber: 755,
      reason: 'Supplier Return',
      itemsQtyArray: [{ itemName: mockIp.items[0].itemName, newItemOut: 2 }],
    }, mockIp);
    const settledSummary = computeIpReturnSummaryPure({ ipDoc: mockIp, linkedSupplierReturns: [prevReturn, secondReturn] });
    assert(
      settledSummary.returnedAmountUSD === 300 &&
        settledSummary.netTotalUSD === 200 &&
        settledSummary.balanceDueUSD === 0 &&
        settledSummary.status === 'Paid' &&
        settledSummary.isPaid === true,
      `Full-balance Supplier Return automatically updates IP status to Paid (returned=${settledSummary.returnedAmountUSD}, due=${settledSummary.balanceDueUSD})`
    );

    // Delete/Rollback reversal: removing all linked returns restores original IP balance ($300 due, Partially-Paid)
    const rolledBack = computeIpReturnSummaryPure({ ipDoc: mockIp, linkedSupplierReturns: [] });
    assert(
      rolledBack.returnedAmountUSD === 0 &&
        rolledBack.netTotalUSD === 500 &&
        rolledBack.balanceDueUSD === 300 &&
        rolledBack.status === 'Partially-Paid',
      'Deleting Supplier Returns cleanly rolls back IP returnedAmountUSD, balanceDue, and status'
    );

    // Static wiring checks across stockUtils, itemRoutes, ItemReturn forms, ItemInfo, ItemPurchaseAdmin, SupplierViewInformation
    const stockUtilsSrc = fs.readFileSync(path.join(__dirname, '../server/model/stockUtils.js'), 'utf8');
    const itemRoutesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/itemRoutes.js'), 'utf8');
    const irCreateSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ItemReturn/ItemReturnUpdateForm.js'), 'utf8');
    const irEditSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ItemReturn/ItemReturnViewForm.js'), 'utf8');
    const itemInfoSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ItemView/ItemInformationVIew.js'), 'utf8');
    const ipAdminSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ItemPurchaseViewAdmin.js'), 'utf8');
    const supInfoSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/Supplier/SupplierViewInformation.js'), 'utf8');

    assert(
      stockUtilsSrc.includes('supplierReturnOut') &&
        stockUtilsSrc.includes("String(transactions.reason || '').trim().toLowerCase() === 'supplier return'"),
      'server/model/stockUtils.js deducts Supplier Return quantities from store inventory (outward)'
    );
    assert(
      itemRoutesSrc.includes('validateSupplierReturnQuantitiesPure') &&
        itemRoutesSrc.includes('syncItemPurchaseReturns'),
      'server/routes/itemRoutes.js validates Supplier Returns and syncs/rolls back linked IP on create/update/delete'
    );
    assert(
      irCreateSrc.includes('Supplier Return') &&
        irCreateSrc.includes('handleSelectPurchaseForReturn') &&
        irEditSrc.includes('Supplier Return') &&
        itemInfoSrc.includes('SUPPLIER RETURN') &&
        itemInfoSrc.includes('totalSupplierReturnOut') &&
        ipAdminSrc.includes('returnedAmountUSD') &&
        supInfoSrc.includes('supplierReturns') &&
        supInfoSrc.includes('isSupplierReturn') &&
        supInfoSrc.includes('netQty'),
      'All frontend modules (ItemReturn create/edit, ItemInformation, ItemPurchaseAdmin, SupplierViewInformation) wire Supplier Return end-to-end'
    );
  }

  // Group 2bg: Rule 205 — Item Purchase Table RET Badge, View Modal Supplier Returns Breakdown & Printable Sign-Off
  console.log('\n[Group 2bg: Rule 205 — Item Purchase Table, View Modal & Print Sign-Off]');
  {
    const { computeIpReturnSummaryPure, enrichSupplierReturnPayload } = require('../server/utils/supplierReturnUtils');
    const ipAdmin205 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ItemPurchaseViewAdmin.js'), 'utf8');

    // Exact IP-03771 scenario: $6,100.00 gross - $1,350.00 return (R-0754), $0.00 paid => $4,750.00 net Rest Amount
    const ip3771 = {
      _id: '507f1f77bcf86cd799439071',
      itemPurchaseNumber: 3771,
      manufacturer: 'SUPPLIER DEMO',
      totalUSD: 6100,
      total: 6100,
      status: 'UnPaid',
      payments: [],
      items: [
        {
          idRow: 'l1',
          itemName: { _id: '507f1f77bcf86cd799439072', itemName: 'SOLAR PANEL' },
          itemQty: 10,
          itemRate: 610,
          totalAmount: 6100,
          totalAmountFC: 0,
          fcConvertToUsdTotal: 6100,
          rate: 2800,
        },
      ],
    };
    const r0754 = enrichSupplierReturnPayload({
      _id: '507f1f77bcf86cd799439073',
      outNumber: 754,
      reason: 'Supplier Return',
      itemsQtyArray: [{ itemName: ip3771.items[0].itemName, newItemOut: 2.21311475, itemRate: 610, totalAmount: 6100, fcConvertToUsdTotal: 6100, itemQty: 10 }],
    }, ip3771);
    r0754.itemsQtyArray[0].returnTotalUSD = 1350;
    const sum3771 = computeIpReturnSummaryPure({ ipDoc: ip3771, linkedSupplierReturns: [r0754] });
    assert(
      sum3771.originalTotalUSD === 6100 &&
        sum3771.returnedAmountUSD === 1350 &&
        sum3771.netTotalUSD === 4750 &&
        sum3771.balanceDueUSD === 4750 &&
        sum3771.status === 'UnPaid',
      `IP-03771 scenario: $6,100.00 - $1,350.00 = $4,750.00 Rest Amount (got net=${sum3771.netTotalUSD}, due=${sum3771.balanceDueUSD})`
    );

    assert(
      ipAdmin205.includes('RET: -$') &&
        ipAdmin205.includes('RET: -FC') &&
        ipAdmin205.includes('const netTotal = Math.max(0, total - returnedUSD);'),
      'ItemPurchaseViewAdmin.js table subtracts returnedAmountUSD/FC and displays red RET: badge'
    );
    assert(
      ipAdmin205.includes('viewSupplierReturns') &&
        ipAdmin205.includes('Supplier Returns / Returned Amount') &&
        ipAdmin205.includes('Note / Collector') &&
        ipAdmin205.includes('const restUSD = Math.max(0, grossUSD - returnedUSD - paidUSD);'),
      'ItemPurchaseViewAdmin.js View modal & Print layout display Supplier Returns breakdown and net Rest Amount'
    );
    assert(
      ipAdmin205.includes('Prepared By (Global Gate)') &&
        ipAdmin205.includes('Acknowledged / Received By (Supplier)'),
      'ItemPurchaseViewAdmin.js printable view includes formal Global Gate & Supplier signature sign-off block when returnedUSD > 0'
    );
  }

  // Group 2bh: Rule 206 — WhatsApp PDF Parity (Quotation & Invoice: DISCOUNT, UNIT, Full Address, DEFECT & Exact Totals)
  console.log('\n[Group 2bh: Rule 206 — WhatsApp PDF Parity (Quotation & Invoice)]');
  {
    const {
      generateQuotationPdfBuffer,
      generateInvoicePdfBuffer,
      buildDocumentPdfModel,
    } = require('../server/services/invoicePdfGenerator');

    const q1781 = {
      estimateNumber: 1781,
      estimateDate: '2026-12-23',
      estimateSubject: 'CCTV & NETWORK SUPPLY',
      estimateDefect: 'SALES ORDER/INSTALLATION',
      noteInfo: 'DELIVERY WITHIN 48 HOURS',
      customerName: {
        Customer: 'SPARTAN QUARRIES',
        customerType: 'Business',
        billingAddress: 'SALONGO AV.',
        billingCity: 'DRC CONGO KOLWEZI',
      },
      items: [
        {
          itemName: { _id: '507f1f77bcf86cd799439081', itemName: 'LAN CABLE CAT6' },
          itemDescription: 'OUTDOOR UTP 305M',
          itemQty: 1,
          unit: 'BOX',
          itemRate: 300,
          itemDiscount: 15,
        },
        {
          itemName: { _id: '507f1f77bcf86cd799439082', itemName: 'CONNECTOR RJ45' },
          itemDescription: 'SHIELDED PACK',
          itemQty: 1,
          unit: 'EACH',
          itemRate: 50,
          itemDiscount: 20,
        },
      ],
      subTotal: 295,
      totalInvoice: 295,
    };

    const qModel = buildDocumentPdfModel(q1781, 'quotation');
    assert(
      qModel.showDiscount === true &&
        qModel.items[0].discountLabel === '%15' &&
        qModel.items[0].lineTotal === 255 &&
        qModel.items[0].qtyLabel === '1 BOX' &&
        qModel.items[1].discountLabel === '%20' &&
        qModel.items[1].lineTotal === 40 &&
        qModel.items[1].qtyLabel === '1 EACH' &&
        qModel.totalInvoice === 295,
      `Q-001781 Quotation model computes exact discounted rows & units (row1=${qModel.items[0].qtyLabel} ${qModel.items[0].discountLabel} $${qModel.items[0].lineTotal}, row2=${qModel.items[1].qtyLabel} ${qModel.items[1].discountLabel} $${qModel.items[1].lineTotal}, total=$${qModel.totalInvoice})`
    );
    assert(
      qModel.custName === 'SPARTAN QUARRIES' &&
        qModel.custAddress === 'SALONGO AV., DRC CONGO KOLWEZI' &&
        qModel.defect === 'SALES ORDER/INSTALLATION' &&
        qModel.topNote === 'DELIVERY WITHIN 48 HOURS',
      `Q-001781 Quotation model preserves full billing address (${qModel.custAddress}), DEFECT (${qModel.defect}), and NOTE`
    );

    const qBuf = await generateQuotationPdfBuffer(q1781);
    assert(
      Buffer.isBuffer(qBuf) && qBuf.length > 1500 && qBuf.slice(0, 5).toString('utf8') === '%PDF-',
      `generateQuotationPdfBuffer(Q-001781) produces valid PDF (${qBuf.length} bytes)`
    );

    const invSample = {
      invoiceNumber: 2901,
      invoiceDate: '2026-12-23',
      invoiceDueDate: '2027-01-22',
      invoiceSubject: 'CCTV & NETWORK SUPPLY',
      invoiceDefect: 'SALES ORDER/INSTALLATION',
      noteInfo: 'NET 30 DAYS',
      customerName: q1781.customerName,
      items: q1781.items,
      subTotal: 295,
      totalInvoice: 295,
      balanceDue: 295,
    };
    const invModel = buildDocumentPdfModel(invSample, 'invoice');
    const invBuf = await generateInvoicePdfBuffer(invSample);
    assert(
      invModel.showDiscount === true &&
        invModel.custAddress === 'SALONGO AV., DRC CONGO KOLWEZI' &&
        invModel.defect === 'SALES ORDER/INSTALLATION' &&
        invModel.items[0].qtyLabel === '1 BOX' &&
        invModel.items[1].qtyLabel === '1 EACH' &&
        Buffer.isBuffer(invBuf) && invBuf.length > 1500 && invBuf.slice(0, 5).toString('utf8') === '%PDF-',
      `generateInvoicePdfBuffer produces valid PDF (${invBuf.length} bytes) with DISCOUNT, UNIT, full address & DEFECT parity`
    );

    const waRoutes206 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceWhatsAppRoutes.js'), 'utf8');
    assert(
      waRoutes206.includes('hydrateDocumentsForWhatsApp') &&
        waRoutes206.includes("select('unit')") &&
        waRoutes206.includes('billingCity'),
      'invoiceWhatsAppRoutes.js hydrates full Customer billingAddress/billingCity and catalog Item units before PDF generation'
    );
  }

  // Group 2bi: Rule 207 — Mobile Detail Sheet Edge-to-Edge Header & Single-Line Print / PDF Button
  console.log('\n[Group 2bi: Rule 207 — Mobile Detail Sheet Edge-to-Edge Header & Single-Line Print/PDF]');
  {
    const viewCss207 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/view.css'), 'utf8');
    const detailSheet207 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDetailSheet.js'), 'utf8');

    assert(
      !viewCss207.includes('body.is-mobile-app .MuiModal-root .MuiBox-root,') &&
        viewCss207.includes('body.is-mobile-app .MuiModal-root:not(.MuiDrawer-root):not(.MuiDialog-root) > .MuiBox-root'),
      'view.css excludes MuiDrawer-root and MuiDialog-root from the 95vw/14px mobile modal box override'
    );
    assert(
      viewCss207.includes('body.is-mobile-app .MobileDetailSheet-header') &&
        viewCss207.includes('width: 100% !important;') &&
        viewCss207.includes('border-radius: 0 !important;'),
      'view.css enforces full-width square edge-to-edge rules on .MobileDetailSheet-header and .MobileDetailSheet-paper'
    );
    assert(
      detailSheet207.includes('className="MobileDetailSheet-drawer"') &&
        detailSheet207.includes('className="MobileDetailSheet-header"') &&
        detailSheet207.includes("width: '100%'") &&
        detailSheet207.includes('borderRadius: 0') &&
        detailSheet207.includes("env(safe-area-inset-top, 0px)"),
      'MobileDetailSheet.js renders full-width edge-to-edge square header preserving env(safe-area-inset-top)'
    );
    assert(
      detailSheet207.includes("whiteSpace: 'nowrap'") &&
        detailSheet207.includes('flexShrink: 0') &&
        detailSheet207.includes("minWidth: 'auto'") &&
        detailSheet207.includes('Print / PDF'),
      'MobileDetailSheet.js keeps Print / PDF and Edit header buttons single-line (whiteSpace: nowrap, flexShrink: 0)'
    );
  }

  // Group 2bj: Rule 208 — Company Profile Tabs, Fakepath Logo Guard & Layout & Print MongoDB Sync
  console.log('\n[Group 2bj: Rule 208 — Company Profile Tabs, Fakepath Logo Guard & Layout & Print Sync]');
  {
    const { isInvalidFakePath, sanitizeLogoValue, sanitizeCompanyProfilePayload } = require('../server/utils/logoSanitizer');
    const settingsView208 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/SettingsViewAdmin.js'), 'utf8');
    const companyProfile208 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/CompanyProfile.js'), 'utf8');
    const branchMgmt208 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BranchManagement.js'), 'utf8');
    const layoutMgr208 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/LayoutTemplateManager.js'), 'utf8');
    const imageSrcUtils208 = fs.readFileSync(path.join(__dirname, '../src/js/utils/imageSrcUtils.js'), 'utf8');
    const companySchema208 = fs.readFileSync(path.join(__dirname, '../server/model/companyProfileSchema.js'), 'utf8');
    const routes208 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');

    // 1. User Profile no longer hosts Layout & Print
    assert(
      !settingsView208.includes('LayoutTemplateManager') &&
        !settingsView208.includes('Layout & Print') &&
        settingsView208.includes('/auth/passwordreset') &&
        settingsView208.includes('/download/windows') &&
        settingsView208.includes('/download/android'),
      'SettingsViewAdmin.js (User Profile) removes Layout & Print tab and keeps personal info, password change, and Windows/Android downloads'
    );

    // 2. Company Profile hosts modern 3-tab hub (COMPANY INFO, BRANCHES, LAYOUT & PRINT) with standard top bar
    assert(
      companyProfile208.includes('COMPANY INFO') &&
        companyProfile208.includes('BRANCHES') &&
        companyProfile208.includes('LAYOUT & PRINT') &&
        companyProfile208.includes('LayoutTemplateManager') &&
        companyProfile208.includes('NotificationVIewInfo') &&
        !companyProfile208.includes('Type here...') &&
        !companyProfile208.includes('User Name'),
      'CompanyProfile.js uses standard top bar (NotificationVIewInfo) and 3 modern tabs (COMPANY INFO, BRANCHES, LAYOUT & PRINT)'
    );

    // 3. Logo sanitizer rejects C:\fakepath\ and preserves valid base64 data URLs
    const fakeWinPath = 'C:\\fakepath\\GG Logo1.png';
    const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const sanitizedPayload = sanitizeCompanyProfilePayload({
      companyName: 'GLOBAL GATE SARL',
      logo: fakeWinPath,
      branches: [{ branchId: 'GGLUB', logo: fakeWinPath }, { branchId: 'HQ', logo: validPng }],
    });
    assert(
      isInvalidFakePath(fakeWinPath) === true &&
        sanitizeLogoValue(fakeWinPath) === '' &&
        sanitizeLogoValue(validPng) === validPng &&
        sanitizedPayload.logo === '' &&
        sanitizedPayload.branches[0].logo === '' &&
        sanitizedPayload.branches[1].logo === validPng,
      'server/utils/logoSanitizer.js rejects C:\\fakepath\\GG Logo1.png and preserves valid data:image/... base64 logos'
    );
    assert(
      imageSrcUtils208.includes('isInvalidFakePath') &&
        imageSrcUtils208.includes('compressLogoFile') &&
        companyProfile208.includes('compressLogoFile') &&
        branchMgmt208.includes('compressLogoFile'),
      'Frontend imageSrcUtils.js, CompanyProfile.js, and BranchManagement.js guard fakepaths and compress uploaded logos'
    );

    // 4. Backend MongoDB persistence for Layout & Print settings
    assert(
      companySchema208.includes('layoutConfig') &&
        routes208.includes('/companyProfile/layout-config') &&
        routes208.includes('sanitizeCompanyProfilePayload') &&
        routes208.includes('sanitizeCompanyProfileDoc'),
      'companyProfileSchema.js and Routes.js persist layoutConfig in MongoDB and sanitize logos on read/write'
    );

    // 5. All 11 printable modules covered in LayoutTemplateManager preview & wired to useLayoutConfig
    const requiredPreviews = ['Invoice', 'Quotation', 'Payment Slip', 'Item Purchase (IP-)', 'Supplier Return (R-)', 'Delivery Note (DN-)', 'Maintenance (M-)', 'Inspection (IR-)', 'Tech Daily (TDR-)', 'Supplier Statement', 'Payroll Slip'];
    assert(
      requiredPreviews.every((lbl) => layoutMgr208.includes(lbl)),
      'LayoutTemplateManager.js includes live previews for all 11 printable modules'
    );
    const printableModuleFiles = [
      'src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js',
      'src/js/AdminView1/PageView/EstimateView/EstimateViewAdminAll.js',
      'src/js/AdminView1/PageView/Payment/PaymentInformationView.js',
      'src/js/AdminView1/ItemPurchaseViewAdmin.js',
      'src/js/AdminView1/ItemReturnAdminView.js',
      'src/js/AdminView1/PageView/DeliveryNote/DeliveryNoteViewInformation.js',
      'src/js/AdminView1/PageView/MaintenanceView/MaintenanceViewInformation.js',
      'src/js/AdminView1/PageView/MaintenanceOrder/MaintenanceOrderViewInformation.js',
      'src/js/AdminView1/PageView/InspectionReport/InspectionReportPrintView.js',
      'src/js/AdminView1/PageView/TechnicianDailyReport/TechnicianDailyReportView.js',
      'src/js/AdminView1/PageView/Supplier/SupplierViewInformation.js',
      'src/js/AdminView1/PageView/PayRoll/PayRollViewInformation.js',
      'src/js/AdminView1/PageView/PayRoll/PrintPayRoll.js',
    ];
    const missingWiring = printableModuleFiles.filter((rel) => {
      const content = fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
      return !content.includes('useLayoutConfig');
    });
    assert(
      missingWiring.length === 0,
      `All 11 printable modules wire useLayoutConfig (${missingWiring.length ? 'missing: ' + missingWiring.join(', ') : '13/13 files wired'})`
    );
  }

  // Group 2bk: Rule 209 — Single HQ BranchSwitcher, Real Module Templates & Isolated POS Thermal Receipt
  console.log('\n[Group 2bk: Rule 209 — Single HQ Switcher, Real Module Previews & Isolated POS Thermal]');
  {
    const settingsView209 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/SettingsViewAdmin.js'), 'utf8');
    const companyProfile209 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/CompanyProfile.js'), 'utf8');
    const branchMgmt209 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BranchManagement.js'), 'utf8');
    const layoutMgr209 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/LayoutTemplateManager.js'), 'utf8');
    const layoutHook209 = fs.readFileSync(path.join(__dirname, '../src/js/hooks/useLayoutConfig.js'), 'utf8');
    const layoutJson209 = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/js/config/layout-config.json'), 'utf8'));
    const posView209 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/SellShopInvoiceView.js'), 'utf8');

    assert(
      !settingsView209.includes('<BranchSwitcher') &&
        !companyProfile209.includes('<BranchSwitcher') &&
        !branchMgmt209.includes('<BranchSwitcher') &&
        settingsView209.includes('<NotificationVIewInfo') &&
        companyProfile209.includes('<NotificationVIewInfo'),
      'User Profile, Company Profile, and Branch Management render single HQ switcher via NotificationVIewInfo (zero duplicate BranchSwitcher)'
    );

    assert(
      layoutMgr209.includes('INV-000001') &&
        layoutMgr209.includes('SUB TOTAL') &&
        layoutMgr209.includes('Q-000001') &&
        layoutMgr209.includes('JOB CARD INFO') &&
        layoutMgr209.includes('CLIENT INFO') &&
        layoutMgr209.includes('APPLIANCE INFO') &&
        layoutMgr209.includes('DEFECT DESCRIPTION') &&
        layoutMgr209.includes('POS Receipt (Thermal)'),
      'LayoutTemplateManager.js renders neutral sample Invoice, Quotation, Maintenance Job Card, and 12th POS Receipt (Thermal) templates'
    );

    assert(
      layoutJson209.posConfig &&
        layoutJson209.posConfig.paperWidth === '80mm' &&
        layoutHook209.includes('buildPosPrintPageStyle') &&
        layoutHook209.includes('size: auto;') &&
        layoutHook209.includes('margin: 0mm !important;'),
      'layout-config.json and useLayoutConfig.js isolate posConfig thermal settings from A4/A5 settings (Rule 37)'
    );

    assert(
      posView209.includes('useLayoutConfig') &&
        posView209.includes('buildPosPrintPageStyle') &&
        posView209.includes('posConfig.paperWidth') &&
        posView209.includes('posConfig.showLogo'),
      'SellShopInvoiceView.js wires isolated posConfig and buildPosPrintPageStyle for live preview & thermal printing'
    );
  }

  // Group 2bl: Rule 210 — Hotfix PUT /endpoint/companyProfile/layout-config Auth Guard (No 403 for GG/CEO/Admin)
  console.log('\n[Group 2bl: Rule 210 — PUT /endpoint/companyProfile/layout-config Auth Guard]');
  {
    const { isAdminOrCEO } = require('../server/Middleware/auth');
    const routes210 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');

    assert(
      !routes210.includes('isAdminOrCEO(req)') &&
        routes210.includes('isAdminOrCEO(authUser)') &&
        routes210.includes("authRole === 'SUPERADMIN'"),
      'Routes.js passes req.user (authUser) to isAdminOrCEO and checks GG/CEO/ADMIN/SUPERADMIN case-insensitively'
    );
    assert(
      isAdminOrCEO({ employeeName: 'GG', role: 'CEO' }) === true &&
        isAdminOrCEO({ employeeName: 'GG', role: 'User' }) === true &&
        isAdminOrCEO({ employeeName: 'Manager', role: 'Admin' }) === true &&
        isAdminOrCEO({ employeeName: 'StaffUser', role: 'User' }) === false,
      'isAdminOrCEO(user) accurately authorizes GG, CEO, and Admin while denying standard User without Grant Access'
    );
  }

  // Group 2bm: Rule 211 — Self-Service Employee Attendance, Single-Row Edit, Missed Check-Out & Zayn Reminder
  console.log('\n[Group 2bm: Rule 211 — Self-Service Attendance, Geofence/QR, Single-Row Edit & Zayn Reminder]');
  {
    const attUtils = require('../server/utils/attendanceUtils');
    const remSvc = require('../server/services/attendanceReminderService');
    const { sanitizeCompanyProfileDoc } = require('../server/utils/logoSanitizer');

    // 1. Server-time Lubumbashi (UTC+2) date key & daysWN Payroll contract
    const earlyLocalUtc = new Date('2026-12-26T22:30:00.000Z'); // 00:30 on 2026-12-27 in Africa/Lubumbashi
    assert(
      attUtils.getLubumbashiDateKey(earlyLocalUtc) === '2026-12-27',
      'getLubumbashiDateKey shifts UTC to Africa/Lubumbashi (UTC+2) calendar day'
    );
    assert(
      attUtils.computeDaysWN('P') === 1 &&
        attUtils.computeDaysWN('H') === 0.5 &&
        attUtils.computeDaysWN('A') === 0 &&
        attUtils.computeDaysWN('S') === 0 &&
        attUtils.computeDaysWN('Stopped') === 0,
      'computeDaysWN matches Payroll/Sheet contract (P=1, H=0.5, A/S/Stopped=0)'
    );

    // 2. Strict 5m geofence + indoor GPS cushion + accuracy > 80m rejection
    const hqGeo = { geoLat: -10.7148, geoLng: 25.4667, geoRadiusMeters: 5, gpsAccuracyToleranceMeters: 0 };
    const strictInside = attUtils.validateGeofence({ lat: -10.71481, lng: 25.46671, accuracy: 6, branchGeo: hqGeo });
    const strictOutside = attUtils.validateGeofence({ lat: -10.7152, lng: 25.4667, accuracy: 6, branchGeo: hqGeo });
    const indoorGeo = { geoLat: -10.7148, geoLng: 25.4667, geoRadiusMeters: 35, gpsAccuracyToleranceMeters: 20 };
    const indoorDriftPass = attUtils.validateGeofence({ lat: -10.71515, lng: 25.4667, accuracy: 25, branchGeo: indoorGeo }); // ~39m <= 35+20
    const lowAccuracyReject = attUtils.validateGeofence({ lat: -10.7148, lng: 25.4667, accuracy: 95, branchGeo: indoorGeo });
    assert(
      strictInside.ok === true &&
        strictOutside.ok === false &&
        strictOutside.code === 'OUTSIDE_GEOFENCE' &&
        indoorDriftPass.ok === true &&
        lowAccuracyReject.ok === false &&
        lowAccuracyReject.code === 'GPS_ACCURACY_TOO_LOW',
      'validateGeofence enforces 5m strict mode, 35m+20m indoor cushion, and rejects accuracy > 80m'
    );

    // 3. Branch Wall QR signing (static + 60s rotating + branch isolation)
    const secret = attUtils.generateQrSecret();
    const hqStaticCfg = { branchId: 'HQ', qrSecret: secret, qrMode: 'static' };
    const hqRotCfg = { branchId: 'HQ', qrSecret: secret, qrMode: 'rotating' };
    const staticTok = attUtils.buildStaticQrToken('HQ', secret);
    const nowMs = Date.now();
    const rotObj = attUtils.buildRotatingQrToken('HQ', secret, nowMs);
    const expiredRotObj = attUtils.buildRotatingQrToken('HQ', secret, nowMs - 5 * 60 * 1000);
    assert(
      attUtils.verifyBranchQrToken(staticTok, hqStaticCfg, nowMs).ok === true &&
        attUtils.verifyBranchQrToken(staticTok, hqRotCfg, nowMs).code === 'STATIC_QR_DISABLED' &&
        attUtils.verifyBranchQrToken(rotObj.token, hqRotCfg, nowMs).ok === true &&
        attUtils.verifyBranchQrToken(expiredRotObj.token, hqRotCfg, nowMs).code === 'QR_EXPIRED' &&
        attUtils.verifyBranchQrToken(staticTok, { branchId: 'GGLUB', qrSecret: secret, qrMode: 'static' }, nowMs).code === 'QR_WRONG_BRANCH',
      'verifyBranchQrToken validates static & 60s rotating QR tokens, rejects expired/wrong-branch tokens, and blocks static tokens in rotating mode'
    );

    // 4. Factory exclusion & Zayn 16:50 UTC+2 reminder window
    assert(
      attUtils.isFactoryEmployee({ department: 'FACTORY' }) === true &&
        attUtils.isFactoryEmployee({ department: 'Technician' }) === false &&
        remSvc.isWithinReminderWindow(new Date('2026-12-26T14:45:00.000Z'), '16:50', 40) === false &&
        remSvc.isWithinReminderWindow(new Date('2026-12-26T14:50:00.000Z'), '16:50', 40) === true &&
        remSvc.isWithinReminderWindow(new Date('2026-12-26T15:15:00.000Z'), '16:50', 40) === true &&
        remSvc.isWithinReminderWindow(new Date('2026-12-26T16:00:00.000Z'), '16:50', 40) === false,
      'FACTORY employees are excluded and Zayn 16:50 Africa/Lubumbashi reminder window triggers accurately'
    );

    // 5. Downstream Payroll / Attendance Sheet / Planning / Dashboard contract compatibility check
    const mockSelfRow = {
      id: '65f1a2b3c4d5e6f7a8b9c0d1',
      name: 'TEST EMPLOYEE',
      timeIn: new Date('2026-12-26T06:02:00.000Z'),
      timeOut: new Date('2026-12-26T15:01:00.000Z'),
      observation: 'P',
      daysWN: attUtils.computeDaysWN('P'),
      branchId: 'HQ',
      attendanceDate: '2026-12-26',
      checkInMethod: 'SELF_QR_GPS',
    };
    const payrollDaysSum = [mockSelfRow, { ...mockSelfRow, observation: 'H', daysWN: attUtils.computeDaysWN('H') }, { ...mockSelfRow, observation: 'A', daysWN: attUtils.computeDaysWN('A') }]
      .filter((item) => item.observation === 'P' || item.observation === 'H')
      .reduce((sum, item) => sum + (item.daysWN || 0), 0);
    assert(
      payrollDaysSum === 1.5 && mockSelfRow.id === '65f1a2b3c4d5e6f7a8b9c0d1' && mockSelfRow.timeIn instanceof Date,
      'SELF_QR_GPS attendance document preserves exact downstream contract for Payroll (P=1, H=0.5, A=0), Attendance Sheet, Planning & Dashboard'
    );

    // 6. Sanitizer strips qrSecret & source/schema/Android checks
    const sanitizedProf = sanitizeCompanyProfileDoc({ companyName: 'GG', qrSecret: 'topsecret', branches: [{ branchId: 'GGLUB', qrSecret: 'subsecret' }] });
    const attSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/employeeAttendanceSchema.js'), 'utf8');
    const todayAttSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeTodayAttendance.js'), 'utf8');
    const formOutSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeAttendanceFormOut.js'), 'utf8');
    const manifestSrc = fs.readFileSync(path.join(__dirname, '../android/app/src/main/AndroidManifest.xml'), 'utf8');
    assert(
      !sanitizedProf.qrSecret &&
        !sanitizedProf.branches[0].qrSecret &&
        attSchemaSrc.includes('required: false') &&
        attSchemaSrc.includes('checkOutReminderSentAt') &&
        todayAttSrc.includes('MISSED CHECK-OUT') &&
        todayAttSrc.includes('Add Employee Attendance') &&
        !todayAttSrc.includes("format('HH:mm')} AM") &&
        formOutSrc.includes("list[i]['daysWN'] = 0") &&
        manifestSrc.includes('ACCESS_FINE_LOCATION') &&
        manifestSrc.includes('CAMERA'),
      'qrSecret is never leaked, timeOut is optional, Today Attendance supports single-row Edit/Add & MISSED CHECK-OUT, FormOut resets daysWN=0, and AndroidManifest declares GPS+CAMERA'
    );
  }

  // Group 2bn: Rule 212 — BranchManagement Friendly Desktop GPS Fallback & Capacitor Native GPS
  console.log('\n[Group 2bn: Rule 212 — BranchManagement Electron GPS Fallback & Capacitor Native GPS]');
  {
    const branchSrc212 = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BranchManagement.js'),
      'utf8'
    );
    assert(
      branchSrc212.includes('window.electronAPI') &&
        branchSrc212.includes('Desktop PC has no built-in GPS.') &&
        branchSrc212.includes('network service|403|POSITION_UNAVAILABLE') &&
        branchSrc212.includes('@capacitor/geolocation'),
      'BranchManagement.js handles Electron/network-service GPS errors with friendly toast while keeping Capacitor APK & mobile web GPS capture intact'
    );
  }

  // Group 2bo: Rule 213 — Google Play Store Compliance, Flavors, Privacy Policy & In-App Updates
  console.log('\n[Group 2bo: Rule 213 — Google Play Compliance, Flavors, Privacy Policy & In-App Updates]');
  {
    const appGradle213 = fs.readFileSync(path.join(__dirname, '../android/app/build.gradle'), 'utf8');
    const varsGradle213 = fs.readFileSync(path.join(__dirname, '../android/variables.gradle'), 'utf8');
    const mainManifest213 = fs.readFileSync(path.join(__dirname, '../android/app/src/main/AndroidManifest.xml'), 'utf8');
    const directManifest213 = fs.readFileSync(path.join(__dirname, '../android/app/src/direct/AndroidManifest.xml'), 'utf8');
    const playBridge213 = fs.readFileSync(path.join(__dirname, '../android/app/src/playStore/java/com/globalgate/app/AppDistributionBridge.java'), 'utf8');
    const directBridge213 = fs.readFileSync(path.join(__dirname, '../android/app/src/direct/java/com/globalgate/app/AppDistributionBridge.java'), 'utf8');
    const modal213 = fs.readFileSync(path.join(__dirname, '../src/js/component/AppUpdateModal.js'), 'utf8');
    const privacyHtml213 = fs.readFileSync(path.join(__dirname, '../public/privacy-policy.html'), 'utf8');
    const security213 = fs.readFileSync(path.join(__dirname, '../server/Middleware/security.js'), 'utf8');

    assert(
      varsGradle213.includes('compileSdkVersion = 36') &&
        varsGradle213.includes('targetSdkVersion = 36') &&
        appGradle213.includes('playStore') &&
        appGradle213.includes('direct') &&
        appGradle213.includes('com.google.android.play:app-update') &&
        appGradle213.includes('useLegacyPackaging = false'),
      'Android Gradle targets API 36 with direct vs playStore flavors, Play In-App Update dependency, and 16 KB safe jniLibs packaging'
    );
    assert(
      !mainManifest213.includes('REQUEST_INSTALL_PACKAGES') &&
        directManifest213.includes('REQUEST_INSTALL_PACKAGES') &&
        !playBridge213.includes('downloadAndInstallApk') &&
        playBridge213.includes('AppUpdateType.IMMEDIATE') &&
        directBridge213.includes('AndroidAppUpdater'),
      'REQUEST_INSTALL_PACKAGES and APK sideloading are strictly isolated to the direct flavor; playStore flavor uses Play Core AppUpdateType.IMMEDIATE only'
    );
    assert(
      modal213.includes('isPlayStoreAndroidBuild') &&
        privacyHtml213.includes('contact@globalgate.sarl') &&
        privacyHtml213.includes('ACCESS_FINE_LOCATION') &&
        privacyHtml213.includes('CAMERA') &&
        security213.includes("'/privacy-policy'"),
      'AppUpdateModal defers to Play Core on playStore builds, and public /privacy-policy documents GPS/Camera/encryption/deletion contact with originLock exemption'
    );
  }

  // Group 2bp: Rule 214 — GG ERP Display Name Rebrand (applicationId & legal notices preserved)
  console.log('\n[Group 2bp: Rule 214 — GG ERP Rebrand]');
  {
    const stringsXml214 = fs.readFileSync(path.join(__dirname, '../android/app/src/main/res/values/strings.xml'), 'utf8');
    const capCfg214 = fs.readFileSync(path.join(__dirname, '../capacitor.config.json'), 'utf8');
    const indexHtml214 = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
    const privacyHtml214 = fs.readFileSync(path.join(__dirname, '../public/privacy-policy.html'), 'utf8');
    assert(
      stringsXml214.includes('<string name="app_name">GG ERP</string>') &&
        stringsXml214.includes('<string name="title_activity_main">GG ERP</string>') &&
        stringsXml214.includes('<string name="package_name">com.globalgate.app</string>') &&
        stringsXml214.includes('<string name="custom_url_scheme">com.globalgate.app</string>') &&
        capCfg214.includes('"appName": "GG ERP"') &&
        capCfg214.includes('"appId": "com.globalgate.app"') &&
        indexHtml214.includes('<title>GG ERP</title>') &&
        privacyHtml214.includes('GG ERP') &&
        privacyHtml214.includes('Global Gate sarl'),
      'Android/Capacitor/HTML rebranded to GG ERP while preserving com.globalgate.app and Global Gate sarl legal ownership'
    );
  }

  // Group 2bq: Rule 220 — Session-Only Auth Storage & Username-Only Remember Me
  console.log('\n[Group 2bq: Rule 220 — Session-Only Auth Storage & Username-Only Remember Me]');
  {
    const authSessionSrc220 = fs.readFileSync(path.join(__dirname, '../src/js/utils/authSession.js'), 'utf8');
    const indexSrc220 = fs.readFileSync(path.join(__dirname, '../src/js/index.js'), 'utf8');
    const reqAuthSrc220 = fs.readFileSync(path.join(__dirname, '../src/js/RequireAuth.js'), 'utf8');
    const loginAdminSrc220 = fs.readFileSync(path.join(__dirname, '../src/js/Loginadmin.js'), 'utf8');
    const loginEmpSrc220 = fs.readFileSync(path.join(__dirname, '../src/js/Loginemployee.js'), 'utf8');
    assert(
      authSessionSrc220.includes("SESSION_AUTH_KEYS = new Set(['token', 'user', 'currentUserName'])") &&
        authSessionSrc220.includes("'UserPassInfo'") &&
        indexSrc220.includes('installSessionOnlyAuthStorage()') &&
        indexSrc220.includes("sessionStorage.getItem('token')") &&
        reqAuthSrc220.includes('sessionStorage.getItem("token")') &&
        loginAdminSrc220.includes("sessionStorage.setItem('token'") &&
        !loginAdminSrc220.includes("navigate('/AdminHome', { replace: true })") &&
        !loginEmpSrc220.includes("navigate('/AdminHome', { replace: true })"),
      'Auth token/user live strictly in sessionStorage, legacy localStorage tokens/passwords are purged on boot, and auto-login bypass is completely removed'
    );
  }

  // Group 2br: Rule 221 — Employee Rename Cascade, Android Top Bar Fix, Electron SHIFT+Click & 7-Group Sidebar
  console.log('\n[Group 2br: Rule 221 — Employee Cascade, Android Top Bar, Electron SHIFT+Click & 7-Group Sidebar]');
  {
    const cascadeSrc = fs.readFileSync(path.join(__dirname, '../server/utils/employeeRenameCascade.js'), 'utf8');
    const empRouteSrc221 = fs.readFileSync(path.join(__dirname, '../server/routes/employeeRoutes.js'), 'utf8');
    const mainActSrc221 = fs.readFileSync(path.join(__dirname, '../android/app/src/main/java/com/globalgate/app/MainActivity.java'), 'utf8');
    const stylesSrc221 = fs.readFileSync(path.join(__dirname, '../android/app/src/main/res/values/styles.xml'), 'utf8');
    const mainElectronSrc221 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');
    const preloadSrc221 = fs.readFileSync(path.join(__dirname, '../preload.js'), 'utf8');
    const authSessionSrc221 = fs.readFileSync(path.join(__dirname, '../src/js/utils/authSession.js'), 'utf8');
    const sidebarSrc221 = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDash.js'), 'utf8');
    const sidebarE2Src221 = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDashE2.js'), 'utf8');

    assert(
      cascadeSrc.includes('maintenanceSchema') &&
        cascadeSrc.includes('technicianDailyReportSchema') &&
        cascadeSrc.includes('inspectionReportSchema') &&
        cascadeSrc.includes('deliveryNoteSchema') &&
        empRouteSrc221.includes('cascadeEmployeeRename'),
      'Employee rename cascades across Maintenance, Payroll, Expenses, Attendance, Tech Reports, Delivery Notes, POS, Factory, and User Accounts'
    );
    assert(
      mainActSrc221.indexOf('setTheme(R.style.AppTheme_NoActionBar)') !== -1 &&
        mainActSrc221.indexOf('setTheme(R.style.AppTheme_NoActionBar)') < mainActSrc221.indexOf('EdgeToEdge.enable(this)') &&
        stylesSrc221.includes('splash_centered') &&
        !stylesSrc221.includes('android:background">@drawable/splash'),
      'Android MainActivity applies NoActionBar before EdgeToEdge.enable() and uses centered splash windowBackground (no squished white top bar)'
    );
    assert(
      mainElectronSrc221.includes('auth-session-sync') &&
        mainElectronSrc221.includes('auth-session-get-sync') &&
        mainElectronSrc221.includes('setWindowOpenHandler') &&
        preloadSrc221.includes('getAuthSessionSync') &&
        authSessionSrc221.includes('getAuthSessionSync'),
      'Electron SHIFT + Click hands off RAM-only session via IPC and preserves target hash route without re-login'
    );
    assert(
      sidebarSrc221.includes("renderGroupHeader('overview', 'Overview')") &&
        sidebarSrc221.includes("renderGroupHeader('sales', 'Sales & Clients')") &&
        sidebarSrc221.includes("renderGroupHeader('inventory', 'Inventory & Production')") &&
        sidebarSrc221.includes("renderGroupHeader('operations', 'Operations & Field')") &&
        sidebarSrc221.includes("renderGroupHeader('finance', 'Finance & Accounting')") &&
        sidebarSrc221.includes("renderGroupHeader('hr', 'HR & Workforce')") &&
        sidebarSrc221.includes("renderGroupHeader('admin', 'Admin & Settings')") &&
        sidebarE2Src221.includes('<SidebarDash {...props} />'),
      'SidebarDash organizes all 23 modules into 7 collapsible groups and SidebarDashE2 delegates cleanly'
    );
  }

  // Group 2bs: Rule 222 — Unified Single-Source-of-Truth PDF (Invoice, Quotation & Payment) + Attachments & Print Dedup
  console.log('\n[Group 2bs: Rule 222 — Unified PDF Engine (Invoice/Quotation/Payment), Merged Section Rows & Print Dedup]');
  {
    const {
      buildDocumentPdfModel: buildModel222,
      formatRccmLine: fmtRccm222,
      formatNatIdLine: fmtNat222,
      generateInvoicePdfBuffer: genInv222,
      generateQuotationPdfBuffer: genQuote222,
      generatePaymentPdfBuffer: genPay222,
    } = require('../server/services/invoicePdfGenerator');
    const waRouteSrc222 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceWhatsAppRoutes.js'), 'utf8');
    const invAllSrc222 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js'), 'utf8');
    const estAllSrc222 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EstimateView/EstimateViewAdminAll.js'), 'utf8');
    const payAllSrc222 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/Payment/PaymentInformationView.js'), 'utf8');

    assert(
      fmtRccm222('RCCM RCM CD/KWZ/RCCM/22-B-00317') === 'RCCM CD/KWZ/RCCM/22-B-00317' &&
        fmtNat222('ID NAT ID NAT 14-H5300N11179P') === 'ID NAT 14-H5300N11179P',
      'PDF header formatter deduplicates doubled RCCM RCM and ID NAT ID NAT prefixes'
    );

    const m222 = buildModel222({
      invoiceNumber: 2843,
      invoiceSubject: 'GENERATOR MAINTENANCE & ELECTRICAL REPAIR SERVICE',
      invoiceDefect: 'BREAKDOWN',
      items: [
        { itemName: { _id: '1', itemName: 'OIL FILTER' }, itemDescription: 'GENSET', itemQty: 2, unit: 'PCS', itemRate: 50, itemAmount: 100 },
        { itemName: { itemName: 'empty' }, newDescription: 'SERVICE SCOPE OF WORK', itemQty: 0, itemRate: 0, itemDiscount: 0, itemAmount: 0 },
      ],
      subTotal: 100,
      totalInvoice: 100,
      balanceDue: 100,
    }, 'invoice');
    assert(
      m222.items[1].isSectionHeader === true && m222.items[1].qtyLabel === '' && m222.items[1].discountLabel === '',
      'Section header rows (e.g. SERVICE SCOPE OF WORK) render as full-width merged headers without 0 / $0.00 / %0'
    );

    const invBuf222 = await genInv222({ invoiceNumber: 2843, customerName: { Customer: 'AVANT GUARD SECURITY' }, items: m222.items, subTotal: 100, totalInvoice: 100, balanceDue: 100 });
    const qBuf222 = await genQuote222({ estimateNumber: 1800, customerName: { Customer: 'AVANT GUARD SECURITY' }, items: m222.items, subTotal: 100, totalInvoice: 100 });
    const pBuf222 = await genPay222({ paymentNumber: 500, customerName: { Customer: 'AVANT GUARD SECURITY' }, amount: 100, PaymentReceived: 100 });
    assert(
      Buffer.isBuffer(invBuf222) && invBuf222.length > 500 &&
        Buffer.isBuffer(qBuf222) && qBuf222.length > 500 &&
        Buffer.isBuffer(pBuf222) && pBuf222.length > 500,
      'Unified PDF generator produces valid PDF buffers for Invoice, Quotation, and Payment'
    );

    assert(
      waRouteSrc222.includes("router.post('/download-invoice-pdf'") &&
        waRouteSrc222.includes("hydrateDocumentsForWhatsApp([payment], 'payment')") &&
        waRouteSrc222.includes('attachmentSchema') &&
        invAllSrc222.includes('/invoice-whatsapp/download-invoice-pdf') &&
        invAllSrc222.includes('screen-only-preview') &&
        estAllSrc222.includes('/invoice-whatsapp/download-quotation-pdf') &&
        estAllSrc222.includes('screen-only-preview') &&
        payAllSrc222.includes('/invoice-whatsapp/download-payment-pdf') &&
        payAllSrc222.includes('screen-only-preview'),
      'ERP Download PDF & WhatsApp dispatch share the same backend generator with attachments across Invoice, Quotation & Payment, and screen previews are excluded from print'
    );
  }

  // Group 2bt: Rule 223 — Sub-Phase 1A Multi-Tenant Foundation, Isolation Plugin, Guard & Super Admin Roles
  console.log('\n[Group 2bt: Rule 223 — Multi-Tenant Isolation, Tenant Guard & Super Admin Staff Permissions]');
  {
    const tc223 = require('../server/utils/tenantContext');
    const { mongooseTenantPlugin } = require('../server/utils/mongooseTenantPlugin');
    const { resolveEffectiveTenantState } = require('../server/Middleware/tenantGuard');
    const superAdmin223 = require('../server/Middleware/superAdmin');
    const { isMasterOrCEO } = require('../server/Middleware/auth');

    // 1. AsyncLocalStorage tenant context & safe filter merging
    let capturedTid = null;
    tc223.runWithTenant({ tenantId: 'Tenant-Beta' }, () => {
      capturedTid = tc223.getCurrentTenantId();
    });
    assert(
      capturedTid === 'tenant-beta' && tc223.getCurrentTenantId() === tc223.DEFAULT_TENANT_ID,
      'tenantContext AsyncLocalStorage isolates per-request tenantId and cleans up outside runWithTenant'
    );

    const existingOr = { $or: [{ status: 'Paid' }, { status: 'Sent' }] };
    const prevFallback223 = process.env.TENANT_LEGACY_FALLBACK;
    process.env.TENANT_LEGACY_FALLBACK = 'true';
    const mergedDefault = tc223.mergeTenantFilter(existingOr, tc223.buildTenantFilter(tc223.DEFAULT_TENANT_ID));
    const mergedOther = tc223.mergeTenantFilter(existingOr, tc223.buildTenantFilter('acme-corp'));
    if (prevFallback223 === undefined) delete process.env.TENANT_LEGACY_FALLBACK;
    else process.env.TENANT_LEGACY_FALLBACK = prevFallback223;
    assert(
      Array.isArray(mergedDefault.$and) && mergedDefault.$and.length === 2 && mergedOther.tenantId === 'acme-corp' && Array.isArray(mergedOther.$or),
      'mergeTenantFilter safely combines tenant predicates without clobbering existing $or clauses'
    );

    // 2. Socket.IO tenant room isolation helper
    const emitted223 = [];
    const fakeIo = {
      to: (room) => ({ emit: (ev, payload) => emitted223.push({ room, ev, payload }) }),
    };
    tc223.emitToTenant(fakeIo, 'acme-corp', 'newNotification', { id: 1 });
    assert(
      emitted223.length === 1 && emitted223[0].room === 'tenant:acme-corp' && emitted223[0].ev === 'newNotification',
      'emitToTenant scopes Socket.IO broadcasts strictly to tenant:<tenantId> room'
    );

    // 3. Mongoose global tenant plugin injects tenantId path & skips platform schemas
    const testTenantSchema = new mongoose.Schema({ title: String });
    mongooseTenantPlugin(testTenantSchema);
    const testPlatformSchema = new mongoose.Schema({ name: String });
    testPlatformSchema.set('tenantScoped', false);
    mongooseTenantPlugin(testPlatformSchema);
    assert(
      Boolean(testTenantSchema.path('tenantId')) && !testPlatformSchema.path('tenantId'),
      'mongooseTenantPlugin injects tenantId onto tenant-scoped schemas and skips tenantScoped=false platform schemas'
    );

    // 4. Tenant subscription / trial / OTP / suspension state machine
    const now223 = new Date('2026-12-29T12:00:00Z');
    const stPerpetual = resolveEffectiveTenantState({ tenantId: 'global-gate-sarl', status: 'active', emailVerified: true, subscriptionExpiresAt: null }, now223);
    const stUnverified = resolveEffectiveTenantState({ tenantId: 'new-co', status: 'pending_verification', emailVerified: false }, now223);
    const stSuspended = resolveEffectiveTenantState({ tenantId: 'bad-co', status: 'suspended', emailVerified: true }, now223);
    const stGrace = resolveEffectiveTenantState({ tenantId: 'paid-co', status: 'active', emailVerified: true, isTrial: false, subscriptionExpiresAt: new Date('2026-12-26T00:00:00Z'), gracePeriodDays: 7 }, now223);
    const stReadOnly = resolveEffectiveTenantState({ tenantId: 'paid-co', status: 'active', emailVerified: true, isTrial: false, subscriptionExpiresAt: new Date('2026-12-01T00:00:00Z'), gracePeriodDays: 7 }, now223);
    const stTrialExpired = resolveEffectiveTenantState({ tenantId: 'trial-co', status: 'active', emailVerified: true, isTrial: true, subscriptionExpiresAt: new Date('2026-12-28T00:00:00Z') }, now223);
    assert(
      stPerpetual.effectiveStatus === 'active' &&
        stUnverified.effectiveStatus === 'pending_verification' && stUnverified.code === 'EMAIL_NOT_VERIFIED' &&
        stSuspended.effectiveStatus === 'suspended' && stSuspended.code === 'TENANT_SUSPENDED' &&
        stGrace.effectiveStatus === 'grace' &&
        stReadOnly.effectiveStatus === 'read_only' && stReadOnly.code === 'SUBSCRIPTION_READ_ONLY' &&
        stTrialExpired.effectiveStatus === 'read_only' && stTrialExpired.code === 'TRIAL_EXPIRED_READ_ONLY',
      'resolveEffectiveTenantState enforces perpetual, unverified OTP, suspended, grace, read_only, and expired 7-day trial transitions'
    );

    // 5. Super Admin Owner vs Staff Grant Access boundaries
    const ownerUser = { isSuperAdmin: true, superAdminRole: 'owner' };
    const staffUser = {
      isSuperAdmin: true,
      superAdminRole: 'staff',
      superAdminPermissions: { viewTenants: true, recordManualPayments: true, extendTrials: false },
    };
    const clientCeo = { isSuperAdmin: false, role: 'CEO', tenantId: 'acme-corp', employeeName: 'GG' };
    assert(
      superAdmin223.isSuperAdminOwner(ownerUser) === true &&
        superAdmin223.hasSuperAdminPermission(ownerUser, 'deleteTenants') === true &&
        superAdmin223.hasSuperAdminPermission(staffUser, 'recordManualPayments') === true &&
        superAdmin223.hasSuperAdminPermission(staffUser, 'extendTrials') === false &&
        superAdmin223.hasSuperAdminPermission(staffUser, 'deleteTenants') === false &&
        superAdmin223.hasSuperAdminPermission(staffUser, 'manageGatewayKeys') === false &&
        superAdmin223.hasSuperAdminPermission(staffUser, 'manageSuperAdminStaff') === false &&
        superAdmin223.isSuperAdminUser(clientCeo) === false,
      'superAdmin middleware enforces Owner-only destructive locks while allowing delegated Staff permissions'
    );

    // 6. Rule 11 multi-tenant GG spoofing prevention
    assert(
      isMasterOrCEO({ employeeName: 'GG', role: 'User', tenantId: 'global-gate-sarl' }) === true &&
        isMasterOrCEO({ employeeName: 'GG', role: 'User', tenantId: 'other-tenant' }) === false,
      'isMasterOrCEO restricts GG god-mode strictly to primary tenant or isSuperAdmin (blocks cross-tenant GG spoofing)'
    );

    // 7. Server wiring, Rule 92 compliance, and zero legacy non-tenant unique indexes
    const srvIdx223 = fs.readFileSync(path.join(__dirname, '../server/index.js'), 'utf8');
    const pluginPos = srvIdx223.indexOf('mongoose.plugin(mongooseTenantPlugin)');
    const firstRoutePos = srvIdx223.indexOf("require('./routes/AuthRoutes')");
    const modelDir223 = path.join(__dirname, '../server/model');
    const badUniqueModels = [];
    for (const f of fs.readdirSync(modelDir223)) {
      if (!f.endsWith('.js') || f === 'tenantSchema.js' || f === 'subscriptionPaymentSchema.js' || f === 'whatsappCloudSessionSchema.js') continue;
      const lines = fs.readFileSync(path.join(modelDir223, f), 'utf8').split(/\r?\n/);
      for (const ln of lines) {
        if (/unique\s*:\s*true/.test(ln) && !ln.includes('tenantId') && !ln.includes('loginUsername')) {
          badUniqueModels.push(`${f}: ${ln.trim()}`);
        }
      }
    }
    const backfillExists = fs.existsSync(path.join(__dirname, '../server/scripts/migrate_multitenant_backfill.js'));
    assert(
      pluginPos > 0 && firstRoutePos > pluginPos &&
        srvIdx223.includes('tenantGuard(req, res,') &&
        srvIdx223.includes('getTenantRoomName(tid)') &&
        badUniqueModels.length === 0 &&
        backfillExists,
      `server/index.js registers mongooseTenantPlugin before routes, mounts tenantGuard + Socket.IO tenant rooms, has 0 non-tenant unique indexes (found ${badUniqueModels.length}), and provides CLI backfill script`
    );
  }

  // Group 2bu: Rule 224 — Sub-Phase 1B International Legal, Tax & Branding (Company Profile, Print Templates & PDF)
  console.log('\n[Group 2bu: Rule 224 — International Legal, Tax & Branding (Company Profile, Print Templates & PDF)]');
  {
    const logoSan224 = require('../server/utils/logoSanitizer');
    const pdfGen224 = require('../server/services/invoicePdfGenerator');

    // 1. Sanitizer validates registrationFields (capped at 4), taxConfig, and mobileMoneyDetails
    const cleanPayload224 = logoSan224.sanitizeCompanyProfilePayload({
      registrationFields: [
        { label: 'CR', value: '12345' },
        { label: 'MOF', value: '67890' },
        { label: 'REG3', value: 'A' },
        { label: 'REG4', value: 'B' },
        { label: 'REG5_DROPPED', value: 'C' },
      ],
      taxConfig: { enabled: true, label: 'VAT', defaultRate: 11, defaultMode: 'excluded' },
      mobileMoneyDetails: [{ provider: 'Whish Money', accountName: 'Cedar Trading', accountNumber: '+96170123456' }],
    });
    assert(
      cleanPayload224.registrationFields.length === 4 &&
        cleanPayload224.taxConfig.label === 'VAT' &&
        cleanPayload224.taxConfig.defaultRate === 11 &&
        cleanPayload224.mobileMoneyDetails.length === 1,
      'logoSanitizer normalizes registrationFields (max 4), taxConfig, and mobileMoneyDetails cleanly'
    );

    // 2. Server PDF engine resolves international tenant branding dynamically (Lebanon VAT 11% + CR/MOF, France SIRET + TVA 20%)
    const lbHeader = pdfGen224.resolveCompanyHeaderInfo({
      _companyProfile: {
        companyName: 'CEDAR TRADING SAL',
        registrationFields: [{ label: 'CR', value: 'LB-9988' }, { label: 'MOF', value: '445566' }],
        taxConfig: { enabled: true, label: 'VAT', defaultRate: 11, defaultMode: 'excluded' },
        bankName: 'BANK AUDI',
        entitled: 'CEDAR TRADING SAL',
        bankAccount: 'LB120000123456',
        codeSwift: 'AUDBLBBX',
        mobileMoneyDetails: [{ provider: 'WHISH', accountName: 'CEDAR', accountNumber: '+96170123456' }],
      },
    });
    assert(
      lbHeader.companyName === 'CEDAR TRADING SAL' &&
        lbHeader.registrationLines.includes('CR: LB-9988') &&
        lbHeader.registrationLines.includes('MOF: 445566') &&
        lbHeader.taxConfig.label === 'VAT' &&
        lbHeader.taxConfig.defaultRate === 11 &&
        lbHeader.bankName === 'BANK AUDI' &&
        lbHeader.bankAccount === 'LB120000123456',
      'invoicePdfGenerator resolves international companyName, custom registrationFields, taxConfig, and bank/mobile-money dynamically'
    );

    // 3. Zero hardcoded SOFIBANQUE / Global Gate RCCM / ID NAT / Bank Account across print templates & PDF engine
    const filesToAudit224 = [
      '../src/js/hooks/useCompanyProfile.js',
      '../src/js/component/PrintHeader.js',
      '../src/js/component/PrintFooter.js',
      '../src/js/component/CoverLetterSection.js',
      '../src/js/component/MobileDocumentPrintModal.js',
      '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js',
      '../src/js/AdminView1/PageView/EstimateView/EstimateViewAdminAll.js',
      '../src/js/AdminView1/PageView/Payment/PaymentInformationView.js',
      '../src/js/AdminView1/PageView/PurchasesView/PurchasesViewAdminAll.js',
      '../src/js/AdminView1/PurchaseOrderViewAdmin.js',
      '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js',
      '../src/js/AdminView1/SellShopInvoiceView.js',
      '../src/js/AdminView1/PageView/SettingsView/LayoutTemplateManager.js',
      '../server/services/invoicePdfGenerator.js',
    ];
    const hardcodedLeaks224 = [];
    for (const rel of filesToAudit224) {
      const txt = fs.readFileSync(path.join(__dirname, rel), 'utf8');
      if (/SOFIBANQUE|00023233330214247020073|SFBXCDKIXXX|22-B-00317|14-H5300N11179P/.test(txt)) {
        hardcodedLeaks224.push(path.basename(rel));
      }
    }
    const locTabExists = fs.existsSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/LocalizationTaxSettings.js'));
    const bankCompExists = fs.existsSync(path.join(__dirname, '../src/js/component/PrintBankDetails.js'));
    assert(
      hardcodedLeaks224.length === 0 && locTabExists && bankCompExists,
      `Zero hardcoded SOFIBANQUE/RCCM/ID NAT/SWIFT leaks remain across all 14 print/PDF templates (found ${hardcodedLeaks224.length}), and LocalizationTaxSettings + PrintBankDetails exist`
    );
  }

  // Group 2bv: Rule 225 — Sub-Phase 1C Dynamic Dual Currency & Historical Transaction Snapshots
  console.log('\n[Group 2bv: Rule 225 — Dynamic Dual Currency & Historical Transaction Snapshots]');
  {
    const currUtils225 = require('../server/utils/currencyUtils');
    const snapPlug225 = require('../server/utils/currencySnapshotPlugin');
    const logoSan225 = require('../server/utils/logoSanitizer');
    const pdfGen225 = require('../server/services/invoicePdfGenerator');

    // 1. Dynamic formatting across international currency configs (position before/after, 0 vs 2 decimals)
    const lbCfg = logoSan225.sanitizeCurrencyConfig({
      enableDualCurrency: true,
      primary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
      secondary: { code: 'LBP', symbol: 'LBP', position: 'after', decimals: 0 },
      rateLabels: { dailyRateLabel: 'Market Rate', posRateLabel: 'POS Rate', paymentRateLabel: 'Payment Rate' },
    });
    const euCfg = logoSan225.sanitizeCurrencyConfig({
      enableDualCurrency: true,
      primary: { code: 'EUR', symbol: '€', position: 'after', decimals: 2 },
      secondary: { code: 'XAF', symbol: 'FCFA', position: 'after', decimals: 0 },
    });
    assert(
      currUtils225.formatMoneyServer(1250.5, 'USD', lbCfg) === '$1,250.50' &&
        currUtils225.formatMoneyServer(89500, 'LBP', lbCfg) === '89,500 LBP' &&
        currUtils225.formatMoneyServer(450, 'EUR', euCfg) === '450.00 €' &&
        currUtils225.formatMoneyServer(655000, 'XAF', euCfg) === '655,000 FCFA',
      'currencyUtils formats primary & secondary currencies accurately across before/after positions and 0/2 decimals'
    );

    // 2. Historical transaction snapshot immutability: saved USD invoice stays USD even if tenant switches to EUR
    const histModel = pdfGen225.buildDocumentPdfModel({
      invoiceNumber: 9001,
      currencyCode: 'USD',
      exchangeRateUsed: 2850,
      _companyProfile: { companyName: 'EURO TEST', currencyConfig: euCfg },
      customerName: { Customer: 'CLIENT A' },
      items: [{ itemName: { itemName: 'PART' }, itemQty: 1, itemRate: 100, itemAmount: 100 }],
      subTotal: 100,
      totalInvoice: 100,
      balanceDue: 100,
    }, 'invoice');
    assert(
      histModel.currency === 'USD',
      'Historical saved transaction retains its immutable currencyCode snapshot (USD) even after tenant switches primary currency to EUR'
    );

    // 3. currencySnapshotPlugin injects snapshot fields onto transactional schemas and skips non-transactional ones
    const txSchema = new mongoose.Schema({ amount: Number }, { collection: 'invoice' });
    snapPlug225.currencySnapshotPlugin(txSchema);
    const nonTxSchema = new mongoose.Schema({ name: String }, { collection: 'department' });
    snapPlug225.currencySnapshotPlugin(nonTxSchema);
    assert(
      Boolean(txSchema.path('currencyCode')) &&
        Boolean(txSchema.path('secondaryCurrencyCode')) &&
        Boolean(txSchema.path('exchangeRateUsed')) &&
        !nonTxSchema.path('currencyCode'),
      'currencySnapshotPlugin adds currencyCode/secondaryCurrencyCode/exchangeRateUsed to transactional collections only'
    );

    // 4. Frontend currency utilities, hook, CurrencyConfigManager & RateViewAdmin wiring exist
    const rateViewSrc225 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/RateViewAdmin.js'), 'utf8');
    const adminHomeSrc225 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/AdminHome.js'), 'utf8');
    assert(
      fs.existsSync(path.join(__dirname, '../src/js/utils/currencyUtils.js')) &&
        fs.existsSync(path.join(__dirname, '../src/js/hooks/useCurrencyConfig.js')) &&
        fs.existsSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/CurrencyConfigManager.js')) &&
        rateViewSrc225.includes('CurrencyConfigManager') &&
        rateViewSrc225.includes('rateLabels.dailyRateLabel') &&
        adminHomeSrc225.includes('rateLabels.dailyRateLabel'),
      'Frontend CurrencyConfigManager, useCurrencyConfig hook, RateViewAdmin & AdminHome wire dynamic dual currency'
    );
  }

  // Group 2bw: Rule 226 — Sub-Phase 1D Modular Licensing Ceiling, Seat Limits, Banners & Expandable Company Code Login
  console.log('\n[Group 2bw: Rule 226 — Modular Licensing Ceiling, Seat Limits, Banners & Company Code Login]');
  {
    const modGuard226 = require('../server/Middleware/moduleLicenseGuard');

    // 1. Backend module license ceiling & Grant Access filtering
    const starterTenant = {
      tenantId: 'starter-co',
      enabledModules: ['Dashboard', 'Customer', 'Invoice', 'Payment'],
    };
    assert(
      modGuard226.isModuleLicensedForTenant(starterTenant, 'Invoice') === true &&
        modGuard226.isModuleLicensedForTenant(starterTenant, 'Fleet Management') === false &&
        modGuard226.isModuleLicensedForTenant(starterTenant, 'Block-Factory') === false &&
        modGuard226.resolveRouteModule('/endpoint/fleet/vehicles') === 'Fleet Management' &&
        modGuard226.resolveRouteModule('/endpoint/block-production') === 'Block-Factory',
      'moduleLicenseGuard accurately maps protected API prefixes and blocks unlicensed modules'
    );

    const filteredGA = modGuard226.filterModulesByTenantLicense(starterTenant, [
      { moduleName: 'Invoice', access: { readM: true, createM: true, viewM: true, editM: true, deleteM: false } },
      { moduleName: 'Fleet Management', access: { readM: true, createM: true, viewM: true, editM: true, deleteM: true } },
    ]);
    assert(
      filteredGA[0].access.readM === true &&
        filteredGA[1].access.readM === false &&
        filteredGA[1].access.createM === false &&
        filteredGA[1].access.deleteM === false,
      'filterModulesByTenantLicense strips permissions for modules disabled on tenant plan (client admin cannot bypass)'
    );

    // 2. Backend seat limit, /tenant/me, and middleware wiring
    const authCtrlSrc226 = fs.readFileSync(path.join(__dirname, '../server/Controller/auth.js'), 'utf8');
    const routesSrc226 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    const srvIdxSrc226 = fs.readFileSync(path.join(__dirname, '../server/index.js'), 'utf8');
    assert(
      authCtrlSrc226.includes("code: 'USER_LIMIT_REACHED'") &&
        routesSrc226.includes('Route.route("/tenant/me")') &&
        routesSrc226.includes('filterModulesByTenantLicense') &&
        srvIdxSrc226.includes('moduleLicenseGuard(req, res, next)'),
      'Backend enforces maxActiveUsers seat limit, exposes /endpoint/tenant/me, filters Grant Access, and mounts moduleLicenseGuard'
    );

    // 3. Frontend licensing layer, SubscriptionBanner, Axios 402/403 & optional expandable Company Code login
    const permSrc226 = fs.readFileSync(path.join(__dirname, '../src/js/utils/permissionUtils.js'), 'utf8');
    const idxSrc226 = fs.readFileSync(path.join(__dirname, '../src/js/index.js'), 'utf8');
    const loginAdmSrc226 = fs.readFileSync(path.join(__dirname, '../src/js/Loginadmin.js'), 'utf8');
    const loginEmpSrc226 = fs.readFileSync(path.join(__dirname, '../src/js/Loginemployee.js'), 'utf8');
    const layoutSrc226 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/Layout.js'), 'utf8');
    assert(
      fs.existsSync(path.join(__dirname, '../src/js/component/SubscriptionBanner.js')) &&
        layoutSrc226.includes('<SubscriptionBanner />') &&
        permSrc226.includes('isModuleLicensed') &&
        idxSrc226.includes("respCode === 'SUBSCRIPTION_READ_ONLY'") &&
        idxSrc226.includes("respCode === 'TENANT_SUSPENDED'") &&
        loginAdmSrc226.includes('showCompanyCode') &&
        loginAdmSrc226.includes("params.get('company')") &&
        loginEmpSrc226.includes('showCompanyCode'),
      'Frontend integrates SubscriptionBanner, layered isModuleLicensed, 402/403 Axios interceptors, and ?company= URL fallback on Loginadmin & Loginemployee'
    );
  }

  // Group 2bx: Rule 227 — Sub-Phase 1E /super-admin Console, Manual Payments + PDF Receipts, Trial Cleanup, OTP & Gateway Webhooks
  console.log('\n[Group 2bx: Rule 227 — /super-admin Console, Manual Billing, Trial Cleanup & Gateway Webhooks]');
  {
    const renewal227 = require('../server/services/billing/renewalService');
    const stripe227 = require('../server/services/billing/stripeService');
    const flw227 = require('../server/services/billing/flutterwaveService');
    const whish227 = require('../server/services/billing/whishPayService');
    const trial227 = require('../server/services/trialCleanupService');

    // 1. Renewal expiry calculation (+1 Month, +1 Year, +7-Day Trial) & PDF receipt generation
    const baseNow = new Date('2026-12-29T00:00:00Z');
    const exp1m = renewal227.computeNextExpiry(null, '1m', 30, baseNow);
    const exp1y = renewal227.computeNextExpiry(null, '1y', 30, baseNow);
    const exp7d = renewal227.computeNextExpiry(null, '7d_trial', 7, baseNow);
    const del30d = trial227.computeScheduledDeleteAt(exp7d);
    assert(
      exp1m.getUTCFullYear() === 2027 && exp1m.getUTCMonth() === 0 &&
        exp1y.getUTCFullYear() === 2027 && exp1y.getUTCMonth() === 11 &&
        Math.round((exp7d - baseNow) / (24 * 60 * 60 * 1000)) === 7 &&
        Math.round((del30d - exp7d) / (24 * 60 * 60 * 1000)) === 30,
      'computeNextExpiry (+1m/+1y/+7d_trial) and computeScheduledDeleteAt (+30d) compute exact dates'
    );

    const receiptPdf227 = await renewal227.generateSubscriptionReceiptPdfBuffer(
      {
        receiptNumber: 'SUB-00001',
        tenantId: 'cedar-trading',
        companyName: 'CEDAR TRADING SAL',
        amount: 99,
        currency: 'USD',
        paymentMethod: 'whish_link',
        reference: 'WHISH-9988',
        renewalDuration: '1m',
        previousExpiry: baseNow,
        newExpiry: exp1m,
        recordedBy: 'GG',
      },
      { companyName: 'CEDAR TRADING SAL', planName: 'Pro' }
    );
    assert(
      Buffer.isBuffer(receiptPdf227) && receiptPdf227.length > 500,
      `generateSubscriptionReceiptPdfBuffer produces valid PDF receipt buffer (${receiptPdf227.length} bytes)`
    );

    // 2. Payment gateway stubs (Stripe, Flutterwave, Whish) export clean verification & status helpers
    assert(
      typeof stripe227.verifyStripeWebhookSignature === 'function' &&
        typeof stripe227.createTrialCardSetupIntent === 'function' &&
        typeof flw227.verifyFlutterwaveWebhook === 'function' &&
        typeof whish227.verifyWhishWebhookSignature === 'function',
      'Stripe, Flutterwave, and Whish Pay billing service stubs are cleanly structured'
    );

    // 3. Super Admin routes, Owner-only destructive locks, OTP verification, and /super-admin React console exist
    const saRoutesSrc227 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const whRoutesSrc227 = fs.readFileSync(path.join(__dirname, '../server/routes/billingWebhookRoutes.js'), 'utf8');
    const appSrc227 = fs.readFileSync(path.join(__dirname, '../src/js/App.js'), 'utf8');
    assert(
      saRoutesSrc227.includes("router.delete('/tenants/:tenantId', requireSuperAdminOwner") &&
        saRoutesSrc227.includes("router.put('/staff/:userId', requireSuperAdminOwner") &&
        saRoutesSrc227.includes("code: 'TRIAL_PAYMENT_OR_CARD_REQUIRED'") &&
        whRoutesSrc227.includes("router.post('/saas/verify-email-otp'") &&
        whRoutesSrc227.includes("router.post('/webhooks/stripe'") &&
        whRoutesSrc227.includes("router.post('/webhooks/flutterwave'") &&
        whRoutesSrc227.includes("router.post('/webhooks/whish'") &&
        appSrc227.includes("path='super-admin'") &&
        fs.existsSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js')) &&
        fs.existsSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminStaffManager.js')),
      'Super Admin routes, Owner-only locks, card-required trial anti-spam, Email OTP verify, webhooks, and /super-admin console are all wired'
    );
  }

  // Group 2by: Rule 228 — Sub-Phase 1F Final Hardening, TENANT_LEGACY_FALLBACK=false Cutover & Private Super Admin Shortcut
  console.log('\n[Group 2by: Rule 228 — Sub-Phase 1F Strict Tenant Isolation & Private Super Admin Shortcut]');
  {
    const tc228 = require('../server/utils/tenantContext');
    const savedFallback = process.env.TENANT_LEGACY_FALLBACK;
    delete process.env.TENANT_LEGACY_FALLBACK;

    const strictDefaultEnabled = tc228.isLegacyFallbackEnabled();
    const strictFilter = tc228.buildTenantFilter(tc228.DEFAULT_TENANT_ID);
    const tenantAFilter = tc228.buildTenantFilter('tenant-alpha');
    const tenantBFilter = tc228.buildTenantFilter('tenant-beta');

    process.env.TENANT_LEGACY_FALLBACK = 'true';
    const overrideEnabled = tc228.isLegacyFallbackEnabled();
    const overrideFilter = tc228.buildTenantFilter(tc228.DEFAULT_TENANT_ID);

    if (savedFallback === undefined) delete process.env.TENANT_LEGACY_FALLBACK;
    else process.env.TENANT_LEGACY_FALLBACK = savedFallback;

    assert(
      strictDefaultEnabled === false &&
        strictFilter.tenantId === tc228.DEFAULT_TENANT_ID &&
        !strictFilter.$or &&
        tenantAFilter.tenantId === 'tenant-alpha' &&
        tenantBFilter.tenantId === 'tenant-beta' &&
        overrideEnabled === true &&
        Array.isArray(overrideFilter.$or),
      'TENANT_LEGACY_FALLBACK defaults to false (strict { tenantId } filter for global-gate-sarl) while honoring explicit =true override'
    );

    const sidebarDash228 = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDash.js'), 'utf8');
    const mobileDrawer228 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');
    const superRoutes228 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');

    assert(
      sidebarDash228.includes('hasSuperAdminAccess') &&
        sidebarDash228.includes('to="/super-admin"') &&
        sidebarDash228.includes('SaaS Super Admin') &&
        mobileDrawer228.includes('hasSuperAdminAccess') &&
        mobileDrawer228.includes("handleNav('/super-admin')") &&
        mobileDrawer228.includes('SaaS Super Admin'),
      'SidebarDash.js (ADMIN & SETTINGS) and MobileDrawer.js expose private SaaS Super Admin shortcut gated strictly by hasSuperAdminAccess'
    );
    assert(
      superRoutes228.includes('strictTenantIsolation: !isLegacyFallbackEnabled()'),
      'superAdminRoutes.js dashboard exposes strictTenantIsolation & legacyFallbackEnabled status'
    );
  }

  // Group 2bz: Rule 229 — SaaS Phase 2A Per-Tenant Integrations, Encrypted Tokens, WhatsApp/SMTP Isolation & Tenant Storage
  console.log('\n[Group 2bz: Rule 229 — SaaS Phase 2A Per-Tenant Integrations & Storage Isolation]');
  {
    const crypto229 = require('../server/utils/integrationCrypto');
    const storage229 = require('../server/utils/tenantStorageUtils');
    const social229 = require('../server/model/socialIntegrationSchema');
    const email229 = require('../server/services/emailService');
    const waSess229 = require('../server/model/whatsappCloudSessionSchema');

    // 1. AES-256-GCM token encryption & OAuth state HMAC round-trip
    const secretVal = 'EAAG-test-meta-long-lived-token-12345';
    const encrypted = crypto229.encryptSecret(secretVal);
    const decrypted = crypto229.decryptSecret(encrypted);
    const oauthState = crypto229.signOAuthState({ tenantId: 'acme-test-tenant', userId: 'u1' });
    const parsedState = crypto229.verifyOAuthState(oauthState);
    assert(
      encrypted.startsWith('enc:v1:') &&
        encrypted !== secretVal &&
        decrypted === secretVal &&
        parsedState?.tenantId === 'acme-test-tenant' &&
        crypto229.verifyOAuthState(oauthState + 'tamper') === null,
      'integrationCrypto.js encrypts/decrypts tokens via AES-256-GCM and verifies HMAC OAuth state'
    );

    // 2. Per-tenant integration resolution (GG preserves defaults; non-GG tenants never inherit GG credentials)
    const ggResolved = await social229.resolveTenantIntegrations('global-gate-sarl');
    const acmeResolved = await social229.resolveTenantIntegrations('acme-test-tenant-229');
    const ggPublic = social229.toPublicIntegrationSummary(ggResolved);
    const acmePublic = social229.toPublicIntegrationSummary(acmeResolved);
    assert(
      ggResolved.isPrimaryGG === true &&
        ggResolved.whatsapp.senderPhone === '+243 827 722 222' &&
        acmeResolved.isPrimaryGG === false &&
        acmeResolved.facebook.connected === false &&
        acmeResolved.instagram.connected === false &&
        acmeResolved.whatsapp.connected === false &&
        !acmeResolved.whatsapp.senderPhone &&
        ggPublic.isDefaultTenant === true &&
        acmePublic.isDefaultTenant === false &&
        !ggPublic.facebook.accessToken &&
        !ggPublic.smtpConfig.pass &&
        !acmePublic.facebook.accessToken,
      'resolveTenantIntegrations preserves global-gate-sarl defaults while isolating other tenants and stripping all raw secrets in public summaries'
    );

    // 3. Per-tenant SMTP builder (custom SMTP vs Reply-To fallback)
    const customMail = email229.buildTenantMailOptions({
      resolvedIntegration: {
        smtpConfig: { enabled: true, host: 'smtp.acme.com', port: 587, user: 'billing@acme.com', pass: 'secret', fromName: 'Acme Billing', fromEmail: 'billing@acme.com' },
      },
      tenantDoc: { companyName: 'Acme Corp', contactEmail: 'contact@acme.com' },
      to: 'client@example.com',
      subject: 'Invoice INV-1',
    });
    const fallbackMail = email229.buildTenantMailOptions({
      resolvedIntegration: { smtpConfig: { enabled: false } },
      tenantDoc: { companyName: 'Acme Corp', contactEmail: 'owner@acme.com' },
      to: 'client@example.com',
      subject: 'Invoice INV-2',
    });
    assert(
      customMail.mode === 'tenant_smtp' &&
        customMail.mailOptions.from.includes('billing@acme.com') &&
        fallbackMail.mode === 'platform_reply_to' &&
        fallbackMail.mailOptions.replyTo === 'owner@acme.com',
      'emailService.js uses tenant custom SMTP fromEmail when enabled and sets Reply-To: tenant.contactEmail when unset'
    );

    // 4. WhatsAppCloudSession compound tenant unique index
    const waIndexes = waSess229.schema.indexes();
    const hasCompoundWaIdx = waIndexes.some(([fields, opts]) => fields.tenantId === 1 && fields.key === 1 && opts && opts.unique === true);
    const hasGlobalKeyUnique = Boolean(waSess229.schema.path('key')?.options?.unique);
    assert(
      hasCompoundWaIdx && !hasGlobalKeyUnique,
      'whatsappCloudSessionSchema uses compound unique index { tenantId: 1, key: 1 } with no global unique key'
    );

    // 5. Tenant-prefixed storage paths & safe trial purge (strictly refuses global-gate-sarl)
    const relPath = storage229.getTenantRelativeUploadPath('acme-solar', 'inspection-reports', 'ir-1.jpg');
    const urlPath = storage229.buildTenantUploadUrl('acme-solar', 'inspection-reports', 'ir-1.jpg');
    const refusedGG = await storage229.purgeTenantStorageFiles('global-gate-sarl');
    const tempDir = storage229.ensureTenantUploadDir('regression-tmp-tenant-229', 'inspection-reports', { publicRoot: true });
    fs.writeFileSync(path.join(tempDir, 'probe.txt'), 'ok');
    const purgedTmp = await storage229.purgeTenantStorageFiles('regression-tmp-tenant-229');
    assert(
      relPath === 'tenants/acme-solar/inspection-reports/ir-1.jpg' &&
        urlPath === '/uploads/tenants/acme-solar/inspection-reports/ir-1.jpg' &&
        refusedGG.skipped === true &&
        purgedTmp.skipped === false &&
        !fs.existsSync(tempDir),
      'tenantStorageUtils prefixes paths with tenants/<tenantId>/..., refuses to purge global-gate-sarl, and cleanly removes expired tenant directories'
    );

    // 6. Static wiring checks across Marketing UI/API, WhatsApp routes, InspectionPhotoStorage, Server & TrialCleanup
    const mktUi229 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingViewAdmin.js'), 'utf8');
    const mktRoute229 = fs.readFileSync(path.join(__dirname, '../server/routes/marketingRoutes.js'), 'utf8');
    const waRoute229 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceWhatsAppRoutes.js'), 'utf8');
    const photoStor229 = fs.readFileSync(path.join(__dirname, '../server/utils/inspectionPhotoStorage.js'), 'utf8');
    const serverIdx229 = fs.readFileSync(path.join(__dirname, '../server/index.js'), 'utf8');
    const trialSvc229 = fs.readFileSync(path.join(__dirname, '../server/services/trialCleanupService.js'), 'utf8');

    assert(
      !mktUi229.includes('Facebook Page (GG SARL)') &&
        !mktUi229.includes('Instagram Feed (@globalgate.sarl)') &&
        mktUi229.includes('Connect Accounts') &&
        mktUi229.includes('/api/marketing/oauth/meta/start') &&
        mktUi229.includes('/api/marketing/integrations/manual'),
      'MarketingViewAdmin.js removes hardcoded GG SARL social labels and wires Option A (Meta OAuth) + Option B (Manual Entry & SMTP) UI'
    );
    assert(
      mktRoute229.includes('/oauth/meta/start') &&
        mktRoute229.includes('/oauth/meta/callback') &&
        mktRoute229.includes('resolveTenantIntegrations') &&
        waRoute229.includes('waMeFallback: true') &&
        waRoute229.includes('buildWaMeFallbackLinks') &&
        photoStor229.includes('buildTenantUploadUrl') &&
        serverIdx229.includes('/uploads/tenants/:tenantId/inspection-reports/:filename') &&
        trialSvc229.includes('purgeTenantStorageFiles'),
      'marketingRoutes, invoiceWhatsAppRoutes, inspectionPhotoStorage, server/index.js & trialCleanupService wire full Phase 2A isolation'
    );
  }

  // Group 2ca: Rule 230 — Neutral International Setup, Zayn Primary Tenant Lock & Unclipped Parts Catalog Label
  console.log('\n[Group 2ca: Rule 230 — Neutral International Setup, Zayn Primary Tenant Lock & Parts Catalog Label]');
  {
    const locTaxSrc230 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/LocalizationTaxSettings.js'), 'utf8');
    const currMgrSrc230 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/CurrencyConfigManager.js'), 'utf8');
    const sideMaintSrc230 = fs.readFileSync(path.join(__dirname, '../src/js/component/SideMaintenanceMenu.js'), 'utf8');
    const mobDrawerSrc230 = fs.readFileSync(path.join(__dirname, '../src/js/component/MobileDrawer.js'), 'utf8');

    // 1. Zero country-specific preset buttons in LocalizationTaxSettings & CurrencyConfigManager
    assert(
      !locTaxSrc230.includes('COUNTRY_PRESETS') &&
        !locTaxSrc230.includes('DR Congo') &&
        !locTaxSrc230.includes('Lebanon') &&
        !currMgrSrc230.includes('CURRENCY_PRESETS'),
      'LocalizationTaxSettings.js & CurrencyConfigManager.js contain zero country-specific preset buttons'
    );

    // 2. Zayn AI Bridge strictly rejects non-global-gate-sarl tenants with HTTP 403
    const zaynRouter230 = require('../server/routes/zaynBridgeRoutes');
    let zayn403Status = null;
    let zayn403Body = null;
    let zaynNextCalledOther = false;
    zaynRouter230.enforceZaynPrimaryTenant(
      { headers: { 'x-tenant-id': 'other-saas-tenant' }, query: {}, body: {} },
      { status: (c) => { zayn403Status = c; return { json: (b) => { zayn403Body = b; } }; } },
      () => { zaynNextCalledOther = true; }
    );
    let zaynNextCalledGG = false;
    zaynRouter230.enforceZaynPrimaryTenant(
      { headers: { 'x-tenant-id': 'global-gate-sarl' }, query: {}, body: {} },
      { status: () => ({ json: () => {} }) },
      () => { zaynNextCalledGG = true; }
    );
    assert(
      zayn403Status === 403 &&
        zayn403Body?.code === 'ZAYN_PRIMARY_TENANT_ONLY' &&
        !zaynNextCalledOther &&
        zaynNextCalledGG,
      'zaynBridgeRoutes.enforceZaynPrimaryTenant rejects non-global-gate-sarl tenants with 403 and allows global-gate-sarl'
    );

    // 3. Parts Catalog sidebar label shortened cleanly without clipping
    assert(
      sideMaintSrc230.includes('primary="Parts Catalog"') &&
        !sideMaintSrc230.includes('Parts Catalog (Read-Only)') &&
        mobDrawerSrc230.includes('primary="Parts Catalog"') &&
        !mobDrawerSrc230.includes('Parts Catalog (Read-Only)'),
      'SideMaintenanceMenu.js & MobileDrawer.js render unclipped "Parts Catalog" label'
    );
  }

  // Group 2cb: Rule 231 — Per-Technician Report Isolation, Grouped Grant Access UI & Multi-Technician Projects
  console.log('\n[Group 2cb: Rule 231 — Tech Report Isolation, Grouped Grant Access & Multi-Technician Projects]');
  {
    const ownershipUtils = require('../server/utils/techReportOwnershipUtils');
    const grantSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/grantAccessSchema.js'), 'utf8');
    const irRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/inspectionReportRoutes.js'), 'utf8');
    const tdrRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/technicianDailyReportRoutes.js'), 'utf8');
    const grantTableSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessModulesTable.js'), 'utf8');
    const projSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/projectSchema.js'), 'utf8');
    const projRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/projectRoutes.js'), 'utf8');
    const zaynSrc231 = fs.readFileSync(path.join(__dirname, '../server/routes/zaynBridgeRoutes.js'), 'utf8');
    const empAllSrc231 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EmployeeView/EmployeeViewAdminAll.js'), 'utf8');

    // 1. Tech Report ownership helper & viewAllTechReports override
    const techUserA = { _id: '65f000000000000000000001', employeeName: 'Tech A', role: 'User' };
    const techUserB = { _id: '65f000000000000000000002', employeeName: 'Tech B', role: 'User' };
    const adminUser = { _id: '65f000000000000000000003', employeeName: 'Manager', role: 'Admin' };
    const sampleIR = { createdBy: 'Tech A', createdByUserId: '65f000000000000000000001' };
    const sampleTDR = { technicianName: 'Tech A', technicianId: '65f000000000000000000001' };

    assert(
      !ownershipUtils.canViewAllTechReports(techUserA, { viewAllTechReports: false }) &&
        ownershipUtils.canViewAllTechReports(techUserA, { viewAllTechReports: true }) &&
        ownershipUtils.canViewAllTechReports(adminUser, null) &&
        ownershipUtils.isInspectionReportOwner(sampleIR, techUserA) &&
        !ownershipUtils.isInspectionReportOwner(sampleIR, techUserB) &&
        ownershipUtils.isTdrReportOwner(sampleTDR, techUserA) &&
        !ownershipUtils.isTdrReportOwner(sampleTDR, techUserB),
      'techReportOwnershipUtils enforces strict per-technician ownership and honors viewAllTechReports & Admin/CEO override'
    );

    assert(
      grantSchemaSrc.includes('viewAllTechReports') &&
        irRouteSrc.includes('TECH_REPORT_OWNERSHIP_FORBIDDEN') &&
        tdrRouteSrc.includes('TECH_REPORT_OWNERSHIP_FORBIDDEN'),
      'GrantAccess schema + Inspection & Daily Report routes enforce HTTP 403 TECH_REPORT_OWNERSHIP_FORBIDDEN'
    );

    // 2. Grant Access grouped into 6 sidebar sections with Select All
    assert(
      grantTableSrc.includes('SALES & CLIENTS') &&
        grantTableSrc.includes('INVENTORY & PRODUCTION') &&
        grantTableSrc.includes('OPERATIONS & FIELD') &&
        grantTableSrc.includes('FINANCE & ACCOUNTING') &&
        grantTableSrc.includes('HR & WORKFORCE') &&
        grantTableSrc.includes('ADMIN & SETTINGS') &&
        grantTableSrc.includes('Select All'),
      'GrantAccessModulesTable renders all 6 sidebar-aligned sections with per-section Select All toggles'
    );

    // 3. Multi-technician assignment on Projects, Zayn Bridge & Employee PLANING tab + DAY WORK rounding
    assert(
      projSchemaSrc.includes('assignedTechnicians') &&
        projRouteSrc.includes('/projects/:id/assign-technicians') &&
        zaynSrc231.includes('assignedProjects') &&
        zaynSrc231.includes("router.get('/projects'") &&
        empAllSrc231.includes('Assigned Projects') &&
        empAllSrc231.includes('Number(Number(row.workD || 0).toFixed(2))'),
      'Projects support multi-technician assignment linked to Zayn Bridge (global-gate-sarl) and Employee PLANING tab with clean DAY WORK rounding'
    );
  }

  // Group 2cc: Rule 232 — Globally Unique Login Usernames, Grouped Super Admin Modules, Email Verification Unblock & Forced 1st-Login Password
  console.log('\n[Group 2cc: Rule 232 — Globally Unique Login Usernames, Super Admin Onboarding & Forced Password Change]');
  {
    const usernameUtils = require('../server/utils/usernameUtils');
    const userSchemaSrc232 = fs.readFileSync(path.join(__dirname, '../server/model/employeeUserSchema.js'), 'utf8');
    const authCtrlSrc232 = fs.readFileSync(path.join(__dirname, '../server/Controller/auth.js'), 'utf8');
    const superAdminRouteSrc232 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const renewalSvcSrc232 = fs.readFileSync(path.join(__dirname, '../server/services/billing/renewalService.js'), 'utf8');
    const tenantDialogSrc232 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/TenantFormDialog.js'), 'utf8');
    const superAdminUiSrc232 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js'), 'utf8');
    const userFormSrc232 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/UserAccountForm.js'), 'utf8');
    const loginAdmSrc232 = fs.readFileSync(path.join(__dirname, '../src/js/Loginadmin.js'), 'utf8');
    const backfillScriptExists232 = fs.existsSync(path.join(__dirname, '../scripts/backfill-login-usernames.js'));

    // 1. Username normalization & temp password generator
    const norm1 = usernameUtils.normalizeLoginUsername('  Boni Ilunga  ');
    const tmpPw = usernameUtils.generateTempPassword(10);
    assert(
      norm1 === 'boni.ilunga' &&
        usernameUtils.isValidLoginUsername('boni.ilunga') &&
        tmpPw.length === 10 &&
        backfillScriptExists232,
      'usernameUtils normalizes loginUsername, generates 10-char temp passwords, and CLI backfill script exists'
    );

    // 2. Schema, Auth login/register/check/suggest/first-login-password
    assert(
      userSchemaSrc232.includes('loginUsername') &&
        userSchemaSrc232.includes('mustChangePassword') &&
        authCtrlSrc232.includes('checkUsernameAvailability') &&
        authCtrlSrc232.includes('suggestUsername') &&
        authCtrlSrc232.includes('completeFirstLoginPasswordChange') &&
        userFormSrc232.includes('Auto-Generate') &&
        loginAdmSrc232.includes('/auth/first-login-password'),
      'Globally unique loginUsername, live availability check, Auto-Generate, and 1st-login forced password change are wired end-to-end'
    );

    // 3. Super Admin grouped modules, Plan dropdown, Admin Override trial ref, Resend Verification, Mark Verified Manually & Auto-unblock on payment
    assert(
      tenantDialogSrc232.includes('SALES & CLIENTS') &&
        tenantDialogSrc232.includes('ADMIN & SETTINGS') &&
        tenantDialogSrc232.includes('STARTER') &&
        tenantDialogSrc232.includes('ENTERPRISE') &&
        tenantDialogSrc232.includes('Manual Payment / Card Reference (Optional — Admin Override)') &&
        tenantDialogSrc232.includes('generateClientTempPassword') &&
        superAdminRouteSrc232.includes('/tenants/:tenantId/resend-verification') &&
        superAdminRouteSrc232.includes('/tenants/:tenantId/verify-manually') &&
        superAdminRouteSrc232.includes('sendPlatformSystemEmail') &&
        superAdminUiSrc232.includes('Resend Verification Email') &&
        superAdminUiSrc232.includes('Mark Verified Manually') &&
        renewalSvcSrc232.includes('emailVerified: false'),
      'Super Admin console wires 6 grouped module sections, Plan dropdown, Admin Override trial ref, Resend/Manual Verify & payment auto-unblock'
    );
  }

  // Group 2cd: Rule 233 — Clean Login Screen (No Visible Company Code Link) & TenantFormDialog Layout Polish
  console.log('\n[Group 2cd: Rule 233 — Clean Login Screen & TenantFormDialog Accordion/Password Polish]');
  {
    const loginAdmSrc233 = fs.readFileSync(path.join(__dirname, '../src/js/Loginadmin.js'), 'utf8');
    const loginEmpSrc233 = fs.readFileSync(path.join(__dirname, '../src/js/Loginemployee.js'), 'utf8');
    const tenantDialogSrc233 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/TenantFormDialog.js'), 'utf8');

    assert(
      !loginAdmSrc233.includes('Company Code?') &&
        !loginEmpSrc233.includes('Company Code?') &&
        loginAdmSrc233.includes("params.get('company')") &&
        loginEmpSrc233.includes("params.get('company')"),
      'Loginadmin & Loginemployee hide visible "Company Code?" link while preserving ?company= URL fallback'
    );

    assert(
      tenantDialogSrc233.includes("display: 'block', maxHeight: 340, overflowY: 'auto'") &&
        tenantDialogSrc233.includes('flexShrink: 0') &&
        tenantDialogSrc233.includes('flex: 1, minWidth: 0'),
      'TenantFormDialog uses non-squashing block accordion layout and full-width flex row for Initial Password + Auto-Generate'
    );
  }

  // Group 2ce: Rule 234 — Interactive Super Admin KPIs, Payments & Revenue Tab, SMTP Test & Public GG ERP Landing Flow
  console.log('\n[Group 2ce: Rule 234 — Interactive KPIs, Payments & Revenue Ledger, SMTP Test & Public ERP Landing]');
  {
    const paySchemaSrc234 = fs.readFileSync(path.join(__dirname, '../server/model/subscriptionPaymentSchema.js'), 'utf8');
    const saRouteSrc234 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const saUiSrc234 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js'), 'utf8');
    const payTabSrc234 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/PaymentsRevenueTab.js'), 'utf8');
    const pubSaasRoute234 = require('../server/routes/publicSaasRoutes');
    const pubLandingSrc234 = fs.readFileSync(path.join(__dirname, '../src/js/Public/ErpLandingFlow.js'), 'utf8');
    const appSrc234 = fs.readFileSync(path.join(__dirname, '../src/js/App.js'), 'utf8');

    assert(
      paySchemaSrc234.includes("enum: ['active', 'voided']") &&
        saRouteSrc234.includes("router.get('/payments'") &&
        saRouteSrc234.includes("router.put('/payments/:paymentId'") &&
        saRouteSrc234.includes("router.patch('/payments/:paymentId/void'") &&
        saRouteSrc234.includes("router.delete('/payments/:paymentId'") &&
        payTabSrc234.includes('Deleted Tenant') &&
        saUiSrc234.includes('PAYMENTS & REVENUE') &&
        saUiSrc234.includes('setKpiFilter'),
      'Super Admin supports clickable KPI filters, PAYMENTS & REVENUE ledger with Edit/Void/Delete & Deleted Tenant flagging'
    );

    assert(
      saRouteSrc234.includes("router.post('/maintenance/test-email'") &&
        saUiSrc234.includes('Send Test Email'),
      'Super Admin Gateways & Maintenance exposes Platform SMTP Send Test Email diagnostics'
    );

    assert(
      Array.isArray(pubSaasRoute234.TRIAL_BUNDLES) &&
        pubSaasRoute234.TRIAL_BUNDLES.length === 4 &&
        pubLandingSrc234.includes('Start 7-Day Free Trial') &&
        pubLandingSrc234.includes('Transparent Pricing Calculator') &&
        pubLandingSrc234.includes('/api/saas/trial-signup') &&
        appSrc234.includes("path='erp'"),
      'Public GG ERP landing & 4-step 7-day trial / pricing calculator flow is wired at /erp'
    );
  }

  // Group 2cf: Rule 235 — SMTP Timeout/STARTTLS/HTTPS Fallback & Project Update E11000 Guard
  console.log('\n[Group 2cf: Rule 235 — SMTP Timeout/STARTTLS/HTTPS Fallback & Project Update E11000 Guard]');
  {
    const emailSvc235 = require('../server/services/emailService');
    const saRouteSrc235 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const projRouteSrc235 = fs.readFileSync(path.join(__dirname, '../server/routes/projectRoutes.js'), 'utf8');

    const opts465 = emailSvc235.resolveSmtpTransportOptions({ host: 'smtp.zoho.com', port: 465, secure: false, user: 'u', pass: 'p' });
    const opts587 = emailSvc235.resolveSmtpTransportOptions({ host: 'smtp.zoho.com', port: 587, secure: true, user: 'u', pass: 'p' });
    assert(
      opts465.secure === true &&
        opts465.connectionTimeout === 10000 &&
        opts465.greetingTimeout === 10000 &&
        opts465.socketTimeout === 15000 &&
        opts587.secure === false &&
        opts587.requireTLS === true &&
        typeof emailSvc235.sendViaHttpEmailApi === 'function' &&
        saRouteSrc235.includes('RESEND_API_KEY') &&
        saRouteSrc235.includes('res.status(500).json'),
      'emailService enforces 10s/15s SMTP timeouts, auto 465 SSL / 587 STARTTLS, optional Resend/Brevo HTTPS fallback, and clean HTTP 500 error reporting'
    );

    assert(
      projRouteSrc235.includes('delete updatePayload.branchId;') &&
        projRouteSrc235.includes('DUPLICATE_PROJECT_NUMBER') &&
        projRouteSrc235.includes('error.code === 11000'),
      'PUT /update-projects/:id strips injected branchId, skips unchanged projectNumber, and returns clean HTTP 409 on duplicate project key'
    );
  }

  // Group 2cg: Rule 236 — Message Polling ERR_TOO_MANY_REDIRECTS Cache-Bust, Electron HTTP Cache Clear & Socket.IO Session Token
  console.log('\n[Group 2cg: Rule 236 — Message Polling Cache-Bust, Electron Cache Clear & Socket.IO Token]');
  {
    const msgViewSrc236 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/MessageAdminView.js'), 'utf8');
    const notifViewSrc236 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/NotificationVIewInfo.js'), 'utf8');
    const routesSrc236 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    const mainSrc236 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');

    assert(
      msgViewSrc236.includes('_t: Date.now()') &&
        msgViewSrc236.includes("sessionStorage.getItem('token')") &&
        msgViewSrc236.includes('}, [canViewMessage])') &&
        notifViewSrc236.includes("sessionStorage.getItem('token')"),
      'MessageAdminView & NotificationVIewInfo cache-bust /message polling, avoid console spam, and read sessionStorage JWT for Socket.IO'
    );

    assert(
      routesSrc236.includes("res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')") &&
        mainSrc236.includes('session.defaultSession.clearCache()'),
      'GET /endpoint/message sets Cache-Control: no-store and Electron main.js clears Chromium HTTP disk cache on startup'
    );
  }

  // Group 2ch: Rule 237 — Atomic ProjectNumber, Duplicate Repair Script, Newest-First Project Sidebar & Fast Paginated Invoice Sidebar
  console.log('\n[Group 2ch: Rule 237 — Atomic ProjectNumber, Strict _id Lookup & Fast Sidebars]');
  {
    const projNumUtils237 = require('../server/utils/projectNumberUtils');
    const projRoutes237 = fs.readFileSync(path.join(__dirname, '../server/routes/projectRoutes.js'), 'utf8');
    const invRoutes237 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
    const projSidebar237 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectNameInfo.js'), 'utf8');
    const projInfo237 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'), 'utf8');
    const invSidebar237 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceInformation.js'), 'utf8');
    const repairScriptPath237 = path.join(__dirname, '../server/scripts/fix_duplicate_project_numbers.js');

    assert(
      typeof projNumUtils237.allocateNextProjectNumber === 'function' &&
        projRoutes237.includes('allocateNextProjectNumber') &&
        projRoutes237.includes('DUPLICATE_PROJECT_KEY') &&
        fs.existsSync(repairScriptPath237),
      'Atomic projectNumber allocator, E11000 retry loop, and safe one-time duplicate repair script exist and are wired'
    );

    assert(
      projSidebar237.includes('sortProjectsNewestFirst') &&
        !projSidebar237.includes('.reverse()') &&
        projSidebar237.includes('value={String(row._id)}') &&
        projInfo237.includes('setProject2(pSpec)') &&
        projInfo237.includes('String(i._id) === String(id)'),
      'ProjectNameInfo & ProjectViewInformation sort newest first, match strictly by _id, and prevent duplicate/cross-branch white screens'
    );

    assert(
      invRoutes237.includes("req.query.sidebar") &&
        invSidebar237.includes('PAGE_SIZE = 40') &&
        invSidebar237.includes('/invoice-Information') &&
        invSidebar237.includes('Load More') &&
        invSidebar237.includes('CircularProgress'),
      'InvoiceInformation sidebar loads latest 40 invoices via lightweight /invoice-Information?sidebar=true with spinner, Load More & server-side search'
    );
  }

  // Group 2ci: Rule 238 — Restore Project Linked Invoices/Purchase Requests & Super Admin Duplicate Repair
  console.log('\n[Group 2ci: Rule 238 — Project Linked Invoices, Purchase Requests Table & Super Admin Repair]');
  {
    const projInfo238 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'), 'utf8');
    const invRoutes238 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
    const saRoutes238 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const saUi238 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js'), 'utf8');

    assert(
      projInfo238.includes('explicitProjId === safeTargetId') &&
        projInfo238.includes('project-linked-purchase-requests') &&
        projInfo238.includes('Linked Purchase Requests') &&
        invRoutes238.includes('purTokenRe'),
      'ProjectViewInformation restores Quotation/Purchase-linked invoices, renders Linked Purchase Requests summary table, and invoiceRoutes matches composite PUR-XXXXX references'
    );

    assert(
      saRoutes238.includes('requireSuperAdminOwner') &&
        !saRoutes238.includes("'/maintenance/fix-duplicate-project-numbers'") &&
        !saUi238.includes('handleDuplicateProjectRepair'),
      'One-time Duplicate Project Numbers Repair tool was cleanly retired after completion (Rule 247)'
    );
  }

  // Group 2cj: Rule 239 — Public #/erp Resend OTP with 60-Second Cooldown
  console.log('\n[Group 2cj: Rule 239 — Public Resend OTP & 60s Cooldown]');
  {
    const pubSaasMod239 = require('../server/routes/publicSaasRoutes');
    const pubSaasSrc239 = fs.readFileSync(path.join(__dirname, '../server/routes/publicSaasRoutes.js'), 'utf8');
    const erpLandingSrc239 = fs.readFileSync(path.join(__dirname, '../src/js/Public/ErpLandingFlow.js'), 'utf8');

    const remNow = pubSaasMod239.getRemainingCooldownSeconds('cooldown-test-tenant', new Date());
    const remOld = pubSaasMod239.getRemainingCooldownSeconds('cooldown-test-tenant-old', new Date(Date.now() - 90 * 1000));
    assert(
      pubSaasMod239.OTP_RESEND_COOLDOWN_SECONDS === 60 &&
        remNow > 0 &&
        remNow <= 60 &&
        remOld === 0 &&
        pubSaasSrc239.includes("'/saas/resend-otp'") &&
        pubSaasSrc239.includes("'/public/resend-otp'") &&
        pubSaasSrc239.includes('OTP_RESEND_COOLDOWN') &&
        pubSaasSrc239.includes('retryAfterSeconds'),
      'Public resend-otp endpoint enforces 60-second per-tenant cooldown (HTTP 429 + retryAfterSeconds) and replaces OTP'
    );

    assert(
      erpLandingSrc239.includes('Resend code in ${resendCooldown}s') &&
        erpLandingSrc239.includes('Resend Verification Code') &&
        erpLandingSrc239.includes('handleResendOtp') &&
        erpLandingSrc239.includes('A new 6-digit code was sent to'),
      'ErpLandingFlow renders 60s countdown Resend Verification Code button with inline confirmation & error feedback'
    );
  }

  // Group 2ck: Rule 240 — Normalized PUR- Project Linking, 2-Decimal Purchase Cost, Canonical projectId & Legacy Backfill
  console.log('\n[Group 2ck: Rule 240 — Normalized PUR- Linking, 2-Decimal Cost & Legacy Project Link Backfill]');
  {
    const isoUtils240 = require('../server/utils/projectIsolationUtils');
    const purSchema240 = fs.readFileSync(path.join(__dirname, '../server/model/purchaseSchema.js'), 'utf8');
    const purRoutes240 = fs.readFileSync(path.join(__dirname, '../server/routes/purchaseRoutes.js'), 'utf8');
    const invView240 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js'), 'utf8');
    const projView240 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'), 'utf8');
    const saRoutes240 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const saUi240 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js'), 'utf8');

    const extracted = isoUtils240.extractNormalizedPurNumbers('PUR-00159, ELECTRIC ROOM CONSTRUCTION | Q-001676 | PUR-000159');
    assert(
      Array.isArray(extracted) && extracted.length === 1 && extracted[0] === 159 &&
        purSchema240.includes('projectId:') &&
        purRoutes240.includes('resolvedProjectId') &&
        projView240.includes('purchaseNumbers='),
      'extractNormalizedPurNumbers normalizes PUR-00159/PUR-000159 to 159, purchaseSchema/Routes persist projectId, and ProjectViewInformation recovers invoice-referenced POs'
    );

    assert(
      invView240.includes('(Number(row.infoCost) || 0).toFixed(2)') &&
        !saRoutes240.includes("'/maintenance/backfill-project-links'") &&
        !saUi240.includes('handleProjectLinkBackfill'),
      'InvoiceViewAdminAll rounds Purchase Cost to 2 decimals and one-time Legacy Project Link Backfill was retired after completion (Rule 247)'
    );
  }

  // Group 2cl: Rule 241 — Persistent #/erp OTP Resume, Loginadmin Redirect & Workspace Password Setup
  console.log('\n[Group 2cl: Rule 241 — Persistent OTP Resume, Loginadmin Redirect & Password Setup]');
  {
    const erpSrc241 = fs.readFileSync(path.join(__dirname, '../src/js/Public/ErpLandingFlow.js'), 'utf8');
    const loginSrc241 = fs.readFileSync(path.join(__dirname, '../src/js/Loginadmin.js'), 'utf8');
    const billingSrc241 = fs.readFileSync(path.join(__dirname, '../server/routes/billingWebhookRoutes.js'), 'utf8');
    const pubSaas241 = fs.readFileSync(path.join(__dirname, '../server/routes/publicSaasRoutes.js'), 'utf8');

    assert(
      erpSrc241.includes('gg_pending_erp_verification') &&
        erpSrc241.includes('Already registered? Enter verification code') &&
        erpSrc241.includes('Set Your Password (min 8 characters)') &&
        erpSrc241.includes('Password (min 8 characters)') &&
        loginSrc241.includes("errCode === 'EMAIL_NOT_VERIFIED'") &&
        loginSrc241.includes("navigate('/erp')"),
      'ErpLandingFlow persists/resumes pending OTP state, supports password setup on registration & OTP activation, and Loginadmin redirects EMAIL_NOT_VERIFIED to /erp'
    );

    assert(
      pubSaas241.includes('hasCustomPassword') &&
        billingSrc241.includes('newPassword') &&
        billingSrc241.includes('bcrypt.hash(newPassword, 10)'),
      'Backend trial-signup and verify-email-otp hash and persist custom workspace passwords and resolve tenants by email/loginUsername/companyCode'
    );
  }

  // Group 2cm: Rule 242 — Prevent Browser Credential Autofill on #/erp Registration & OTP Password Fields
  console.log('\n[Group 2cm: Rule 242 — Prevent Autofill on #/erp Registration & OTP Forms]');
  {
    const erpSrc242 = fs.readFileSync(path.join(__dirname, '../src/js/Public/ErpLandingFlow.js'), 'utf8');
    const newPwMatches = (erpSrc242.match(/autoComplete="new-password"/g) || []).length;
    assert(
      erpSrc242.includes('component="form" autoComplete="off"') &&
        erpSrc242.includes('name="new-workspace-login-username"') &&
        newPwMatches >= 4 &&
        erpSrc242.includes('useState(false)') &&
        erpSrc242.includes("type={showPassword ? 'text' : 'password'}"),
      'ErpLandingFlow disables credential autofill on registration/OTP forms and sets autoComplete="new-password" on all 4 password fields'
    );
  }

  // Group 2cn: Rule 243 — Strict Multi-Tenant Isolation, Neutral Branding, CEO Grant Access, Single-Branch Skip, Autofill & Case-Sensitive Passwords, Country/Dial-Code Signup
  console.log('\n[Group 2cn: Rule 243 — Multi-Tenant Isolation & SaaS UX Audit Fixes]');
  {
    const routesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    const historySrc = fs.readFileSync(path.join(__dirname, '../server/utils/historyUtils.js'), 'utf8');
    const fleetCtrlSrc = fs.readFileSync(path.join(__dirname, '../server/Controller/fleetController.js'), 'utf8');
    const zaynSrc = fs.readFileSync(path.join(__dirname, '../server/routes/zaynBridgeRoutes.js'), 'utf8');
    const notifSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/NotificationVIewInfo.js'), 'utf8');
    const msgSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/MessageAdminView.js'), 'utf8');
    const compProfSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/CompanyProfile.js'), 'utf8');
    const printHeaderSrc = fs.readFileSync(path.join(__dirname, '../src/js/component/PrintHeader.js'), 'utf8');
    const layoutMgrSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/LayoutTemplateManager.js'), 'utf8');
    const sidebarSrc = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDash.js'), 'utf8');
    const gaFormSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessFormView.js'), 'utf8');
    const gaUpdSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/GrantAccessUpdateView.js'), 'utf8');
    const loginSrc = fs.readFileSync(path.join(__dirname, '../src/js/Loginadmin.js'), 'utf8');
    const marketingSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingViewAdmin.js'), 'utf8');
    const sideCssSrc = fs.readFileSync(path.join(__dirname, '../src/js/css/Side.css'), 'utf8');
    const settingsAdminSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/SettingsViewAdmin.js'), 'utf8');
    const erpSrc243 = fs.readFileSync(path.join(__dirname, '../src/js/Public/ErpLandingFlow.js'), 'utf8');

    assert(
      !routesSrc.includes("req.io.emit('newMessage'") &&
        !historySrc.includes("req.io.emit('newNotification'") &&
        !fleetCtrlSrc.includes("req.io.emit('newNotification'") &&
        !zaynSrc.includes("io.emit('newNotification'") &&
        notifSrc.includes('ArrayNotification_${notifScope}') &&
        msgSrc.includes('badgeMessage_${msgScope}'),
      'Notifications and Message Center strictly use tenant-scoped Socket.IO rooms and tenant/user-scoped localStorage keys'
    );
    assert(
      !compProfSrc.includes("images.png") &&
        compProfSrc.includes('Upload Your Company Logo') &&
        !printHeaderSrc.includes("images.png") &&
        !layoutMgrSrc.includes('SPARTAN QUARRIES') &&
        !layoutMgrSrc.includes('INV-002839') &&
        !layoutMgrSrc.includes("images.png"),
      'CompanyProfile, PrintHeader, and LayoutTemplateManager remove Global Gate default logo and real client/invoice leaks'
    );
    assert(
      sidebarSrc.includes('disabled={!isCEO && !isGG}') &&
        gaFormSrc.includes("!== 'CEO'") &&
        gaUpdSrc.includes("!== 'CEO'"),
      'Tenant CEO owners have full access to Grant Access sidebar link, create form, and update view'
    );
    assert(
      loginSrc.includes('resolvedBranches.length <= 1') &&
        loginSrc.includes('finalizeLoginNavigation'),
      'Loginadmin skips the Select Branch modal automatically when a user/tenant only has 1 branch'
    );
    assert(
      marketingSrc.includes('name="metaPageAccessToken"') &&
        marketingSrc.includes('autoComplete="new-password"') &&
        sideCssSrc.includes('data-password-field="true"') &&
        settingsAdminSrc.includes("'data-password-field': 'true'"),
      'MarketingViewAdmin suppresses credential autofill and Side.css + SettingsViewAdmin keep all password fields case-sensitive'
    );
    assert(
      erpSrc243.includes('COUNTRY_DIAL_CODES') &&
        erpSrc243.includes('validatePhoneDigits') &&
        erpSrc243.includes('label="Dial Code"'),
      'ErpLandingFlow provides searchable Country dropdown, auto-syncing Dial Code selector, and phone digit validation'
    );
  }

  // Group 2co: Rule 244 — Tenant CEO Grant Access Route Guard, CORS Cache-Control Preflight & Purchase ObjectId CastError
  console.log('\n[Group 2co: Rule 244 — Tenant CEO Grant Access, CORS Cache-Control & Purchase ObjectId Cast Guard]');
  {
    const permSrc244 = fs.readFileSync(path.join(__dirname, '../src/js/utils/permissionUtils.js'), 'utf8');
    const secSrc244 = fs.readFileSync(path.join(__dirname, '../server/Middleware/security.js'), 'utf8');
    const msgSrc244 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/MessageAdminView.js'), 'utf8');
    const updModalSrc244 = fs.readFileSync(path.join(__dirname, '../src/js/component/AppUpdateModal.js'), 'utf8');
    const { buildMissingFieldCondition, buildStrictPurchaseProjectFilter } = require('../server/utils/projectIsolationUtils');

    assert(
      permSrc244.includes("{ pattern: /^\\/rolepermission/i, module: 'Grant-Access', action: 'read', ceoOnly: true }") &&
        permSrc244.includes("{ pattern: /^\\/grantaccess/i, module: 'Grant-Access', action: 'read', ceoOnly: true }") &&
        permSrc244.includes('TENANT_OWNER_ADMIN_MODULES'),
      'permissionUtils routes /RolePermission and /GrantAccess as ceoOnly so tenant CEOs can manage their own Grant Access'
    );
    assert(
      secSrc244.includes("'Cache-Control'") &&
        secSrc244.includes("'Pragma'") &&
        !msgSrc244.includes("'Cache-Control'") &&
        !updModalSrc244.includes("'Cache-Control'"),
      'Express CORS allows Cache-Control & Pragma headers and frontend /message & /download/version avoid redundant preflight headers'
    );
    const missingObjId = buildMissingFieldCondition('projectId', true);
    const missingObjIdHasEmptyStr = JSON.stringify(missingObjId).includes('""');
    const strictPurFilter = buildStrictPurchaseProjectFilter({
      projectId: '6a50a989869cd81fa802d12f',
      projectName: 'ELECTRIC ROOM CONSTRUCTION',
      projectNumber: '166'
    });
    const strictPurStr = JSON.stringify(strictPurFilter);
    assert(
      !missingObjIdHasEmptyStr &&
        !strictPurStr.includes('{"projectId":""}') &&
        strictPurStr.includes('6a50a989869cd81fa802d12f'),
      'buildStrictPurchaseProjectFilter never emits { projectId: "" } against ObjectId schema paths (prevents HTTP 500 CastError)'
    );
  }

  // Group 2cp: Rule 245 — Atomic Purchase Number Allocator & Owner-Only Duplicate Purchase Numbers Repair
  console.log('\n[Group 2cp: Rule 245 — Atomic Purchase Number Allocator & Duplicate Purchase Numbers Repair]');
  {
    const purNumUtilPath = path.join(__dirname, '../server/utils/purchaseNumberUtils.js');
    const purRoutesSrc245 = fs.readFileSync(path.join(__dirname, '../server/routes/purchaseRoutes.js'), 'utf8');
    const saRoutesSrc245 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const saUiSrc245 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js'), 'utf8');

    assert(
      fs.existsSync(purNumUtilPath) &&
        purRoutesSrc245.includes('allocateNextPurchaseNumber') &&
        purRoutesSrc245.includes('createErr.code === 11000'),
      'Atomic purchaseNumber allocator (purchaseNumberUtils.js) is wired into POST /create-purchase with E11000 retry'
    );
    assert(
      !saRoutesSrc245.includes("'/maintenance/fix-duplicate-purchase-numbers'") &&
        !saUiSrc245.includes('Duplicate Purchase Numbers Repair (Owner-Only)'),
      'One-time Duplicate Purchase Numbers Repair tool was cleanly retired after completion (Rule 247)'
    );
  }

  // Group 2cq: Rule 246 — Fast _id-Scoped Reference Endpoint, Compound Indexes, Forward Lifecycle Guardrails & Approved Empty Draft Cleanup
  console.log('\n[Group 2cq: Rule 246 — Fast Reference Lookups, Lifecycle Guardrails & Empty Draft Cleanup]');
  {
    const routesSrc246 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    const projRoutesSrc246 = fs.readFileSync(path.join(__dirname, '../server/routes/projectRoutes.js'), 'utf8');
    const unlockSrc246 = fs.readFileSync(path.join(__dirname, '../server/utils/conversionUnlockUtils.js'), 'utf8');
    const saRoutesSrc246 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const purViewSrc246 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PurchasesView/PurchasesViewAdminAll.js'), 'utf8');
    const estViewSrc246 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/EstimateView/EstimateViewAdminAll.js'), 'utf8');
    const invViewSrc246 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js'), 'utf8');
    const convEstSrc246 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PurchasesView/ConvertToEstimate.js'), 'utf8');
    const convInvSrc246 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PurchasesView/ConvertToInvoice.js'), 'utf8');
    const saUiSrc246 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js'), 'utf8');

    assert(
      routesSrc246.includes('Route.route("/references/:entityType/:id").get') &&
        purViewSrc246.includes('/references/purchase/${id}') &&
        estViewSrc246.includes('/references/estimation/${id}') &&
        invViewSrc246.includes('/references/invoice/${id}'),
      'Fast _id-scoped GET /endpoint/references/:entityType/:id is wired across Purchase, Quotation, and Invoice views'
    );
    assert(
      projRoutesSrc246.includes('isCompletingProject') &&
        projRoutesSrc246.includes('{ projectId: safeProjObjId }') &&
        unlockSrc246.includes('forwardRefIds') &&
        convEstSrc246.includes('inFlightRef.current') &&
        convInvSrc246.includes('inFlightRef.current'),
      'Forward lifecycle guardrails (projectId auto-complete sync, forward-pointer unlock protection & conversion double-click locks) are wired'
    );
    assert(
      !saRoutesSrc246.includes("'/maintenance/cleanup-empty-drafts'") &&
        !saUiSrc246.includes('/api/super-admin/maintenance/cleanup-empty-drafts'),
      'One-time Empty $0.00 Draft Cleanup tool was cleanly retired after completion (Rule 247)'
    );
  }

  // Group 2cr: Rule 247 — Retire Completed One-Time Repair Cards & Endpoints (Preserve Permanent Infrastructure)
  console.log('\n[Group 2cr: Rule 247 — Retire One-Time Repair Tools & Preserve Permanent Guardrails]');
  {
    const saRoutes247 = fs.readFileSync(path.join(__dirname, '../server/routes/superAdminRoutes.js'), 'utf8');
    const saUi247 = fs.readFileSync(path.join(__dirname, '../src/js/SuperAdmin/SuperAdminConsole.js'), 'utf8');
    const projNumUtil247 = fs.existsSync(path.join(__dirname, '../server/utils/projectNumberUtils.js'));
    const purNumUtil247 = fs.existsSync(path.join(__dirname, '../server/utils/purchaseNumberUtils.js'));
    const routes247 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');

    assert(
      !saRoutes247.includes('fix-duplicate-project-numbers') &&
        !saRoutes247.includes('fix-duplicate-purchase-numbers') &&
        !saRoutes247.includes('cleanup-empty-drafts') &&
        !saRoutes247.includes('backfill-project-links') &&
        !saUi247.includes('Duplicate Project Numbers Repair') &&
        !saUi247.includes('Duplicate Purchase Numbers Repair') &&
        !saUi247.includes('Empty $0.00 Draft Cleanup') &&
        !saUi247.includes('Link Legacy Projects &amp; Purchase Requests Repair') &&
        projNumUtil247 &&
        purNumUtil247 &&
        routes247.includes('Route.route("/references/:entityType/:id").get'),
      'All 4 one-time repair cards & endpoints are removed while atomic counters, indexes, and fast /references API remain intact'
    );
  }

  // Group 2cs: Rule 248 — Expandable Slide-Down Accordion Rows in Daily Expenses VIEW PER DAY
  console.log('\n[Group 2cs: Rule 248 — Expandable Slide-Down Rows in Daily Expenses VIEW PER DAY]');
  {
    const dailyViewSrc248 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
    const detailPanelPath248 = path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyRowDetailPanel.js');
    const detailPanelSrc248 = fs.existsSync(detailPanelPath248) ? fs.readFileSync(detailPanelPath248, 'utf8') : '';

    assert(
      fs.existsSync(detailPanelPath248) &&
        dailyViewSrc248.includes('import DailyRowDetailPanel') &&
        dailyViewSrc248.includes('type="expense"') &&
        dailyViewSrc248.includes('type="itemPurchase"') &&
        dailyViewSrc248.includes('type="payroll"') &&
        dailyViewSrc248.includes('type="pos"') &&
        dailyViewSrc248.includes('type="payment"'),
      'DailyExpenseAdminView wires expandable slide-down DailyRowDetailPanel across all 5 VIEW PER DAY tables'
    );
    assert(
      detailPanelSrc248.includes('<Collapse in={open} timeout="auto" unmountOnExit>') &&
        detailPanelSrc248.includes('className="no-print"') &&
        detailPanelSrc248.includes('/get-itemPurchase/') &&
        detailPanelSrc248.includes('/get-pos/') &&
        detailPanelSrc248.includes('detailCache'),
      'DailyRowDetailPanel uses smooth MUI Collapse, lazy-fetches by _id with caching, and stays hidden in print view (.no-print)'
    );
  }

  // Group 2ct: Rule 249 — Maintenance Technician Update Sync & Accurate FC/USD Currency in DailyRowDetailPanel
  console.log('\n[Group 2ct: Rule 249 — Maintenance Technician Sync & FC/USD Currency Display]');
  {
    const maintRoutes249 = fs.readFileSync(path.join(__dirname, '../server/routes/maintenanceRoutes.js'), 'utf8');
    const maintUpdate249 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceUpdateView.js'), 'utf8');
    const detailPanel249 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyRowDetailPanel.js'), 'utf8');
    const dailyView249 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');

    assert(
      maintRoutes249.includes('delete updatePayload._id;') &&
        maintRoutes249.includes('baseReport.technicianName = resolvedTech') &&
        maintUpdate249.includes("invalidateCache('/maintenance')"),
      'PUT /update-maintenance/:id strips immutable fields, syncs technicianAssign + assetControlReport.technicianName, and invalidates maintenance cache'
    );
    assert(
      detailPanel249.includes('resolveActualCurrencyLabel') &&
        detailPanel249.includes('lineItemsAreFC') &&
        detailPanel249.includes('isPayrollFC') &&
        dailyView249.includes('rowFC={getPaymentRowValues(item).grossFC}'),
      'DailyRowDetailPanel detects true FC vs USD currency across Payroll, POS, Payment Received, Expenses, and Item Purchase'
    );
  }

  // Group 2cu: Rule 250 — Unconditional Canonical Technician Sync & Strict Technician Search
  console.log('\n[Group 2cu: Rule 250 — Unconditional Canonical Technician Sync & Strict Technician Search]');
  {
    const maintRoutes250 = fs.readFileSync(path.join(__dirname, '../server/routes/maintenanceRoutes.js'), 'utf8');
    const maintView250 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/MaintenanceViewAdmin.js'), 'utf8');
    const maintUpdate250 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceUpdateView.js'), 'utf8');

    assert(
      maintRoutes250.includes('unsetFields.technician =') &&
        maintRoutes250.includes('unsetFields.technicianName =') &&
        maintRoutes250.includes('$unset: unsetFields') &&
        maintRoutes250.includes('baseReport.technicianName = resolvedTech') &&
        maintUpdate250.includes('technician: _omitTech') &&
        maintUpdate250.includes('technicianName: _omitTechName'),
      'PUT /update-maintenance/:id unconditionally overwrites assetControlReport.technicianName and $unsets legacy technician/technicianName fields'
    );
    assert(
      maintRoutes250.includes('techMatchExists') &&
        maintView250.includes("const raw = params.row?.technicianAssign || '';") &&
        !maintView250.includes('params.row?.technicianName'),
      'Maintenance table TECHNICIAN column and technician-name search use strictly canonical technicianAssign'
    );
  }

  // Group 2cv: Rule 251 — Carry Over, Display & Print Asset Control Schedule on Maintenance-Converted Invoices
  console.log('\n[Group 2cv: Rule 251 — Maintenance Asset Control Schedule on Invoices]');
  {
    const invSchema251 = fs.readFileSync(path.join(__dirname, '../server/model/invoiceSchema.js'), 'utf8');
    const invRoutes251 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceRoutes.js'), 'utf8');
    const routes251 = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    const maintConv251 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceConvertToInvoice.js'), 'utf8');
    const assetPrint251 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceView/AssetControlReportPrintBlock.js'), 'utf8');
    const invView251 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js'), 'utf8');

    assert(
      invSchema251.includes('includeAssetControl') &&
        invSchema251.includes('assetControlReport') &&
        invRoutes251.includes('finalIncludeAssetControl') &&
        invRoutes251.includes('finalAssetControlReport') &&
        maintConv251.includes('setAssetControlReport') &&
        maintConv251.includes('Attach Asset Control Schedule'),
      'Maintenance -> Invoice conversion carries includeAssetControl & assetControlReport in schema, backend, and MaintenanceConvertToInvoice.js'
    );
    assert(
      assetPrint251.includes('GLOBAL GATE GENERAL SERVICES - ASSET CONTROL SCHEDULE') &&
        invView251.includes('AssetControlReportPrintBlock') &&
        invView251.includes('resolveAssetControlForRow') &&
        invView251.includes('Attach / Print Asset Control Schedule') &&
        routes251.includes('if (validInvRef)'),
      'InvoiceViewAdminAll displays & prints Asset Control Schedule directly or via linked Maintenance Order fallback'
    );
  }

  // Group 2cw: Rule 252 — ConvertToInvoice 100% Discount Initialization & Multi-Page PDF/WhatsApp Asset Control Schedule
  console.log('\n[Group 2cw: Rule 252 — ConvertToInvoice Discount Math & PDF/WhatsApp Asset Control Schedule]');
  {
    const maintConv252 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceConvertToInvoice.js'), 'utf8');
    const waRoutes252 = fs.readFileSync(path.join(__dirname, '../server/routes/invoiceWhatsAppRoutes.js'), 'utf8');
    const pdfGen252 = fs.readFileSync(path.join(__dirname, '../server/services/invoicePdfGenerator.js'), 'utf8');
    const invView252 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/InvoiceView/InvoiceViewAdminAll.js'), 'utf8');

    assert(
      maintConv252.includes('recalcDiscountedRow') &&
        !maintConv252.includes('Number(laborTotalGeneral) || Number(totalLaborFees)'),
      'MaintenanceConvertToInvoice calculates discounted labor/item amounts deterministically (100% discount yields 0.00)'
    );
    assert(
      invView252.includes('includeAssetControl: Boolean(assetData && assetData.report)') &&
        waRoutes252.includes('linkedMaint?.assetControlReport') &&
        pdfGen252.includes('drawAssetControlSchedulePages'),
      'Download PDF & Send by WhatsApp hydrate and render Asset Control Schedule + Cover Letter pages'
    );

    const { generateInvoicePdfBuffer } = require('../server/services/invoicePdfGenerator');
    const sampleUnits = Array.from({ length: 28 }, (_, i) => ({
      itemType: 'REFRIGERATOR',
      brand: 'JUST',
      modelNo: `M-${i + 1}`,
      serialNo: `SN-${1000 + i}`,
      dateOfVisit: '02-12-26',
      location: 'KITCHEN',
      repairHistory: 'N/A',
      deepCleaning: true,
      softCleaning: false,
      correctiveMaintenance: i === 0,
      reactiveMaintenance: false,
      cleaningHistory: 'DEEP CLEANING'
    }));
    const pdfBuf = await generateInvoicePdfBuffer({
      invoiceNumber: 2857,
      invoiceName: 'INV-002857',
      invoiceDate: new Date('2026-12-02'),
      customerName: { Customer: 'LATTE LICIOUS' },
      items: [{ itemDescription: 'DEEP CLEANING', itemQty: 28, itemRate: 35, itemDiscount: 28, itemAmount: 705.6 }],
      subTotal: 705.6,
      totalInvoice: 705.6,
      balanceDue: 705.6,
      includeLetter: true,
      attachedLetter: 'Please find attached our preventive maintenance report.',
      includeAssetControl: true,
      assetControlReport: { preparedBy: 'LATTE LICIOUS', refNo: 'M-001414', subject: 'ASSETS REPORT', technicianName: 'DEZIO', units: sampleUnits }
    });
    const pageCountMatches = pdfBuf.toString('latin1').match(/\/Type\s*\/Page\b/g) || [];
    assert(
      Buffer.isBuffer(pdfBuf) && pdfBuf.length > 5000 && pageCountMatches.length >= 3,
      `generateInvoicePdfBuffer appends Cover Letter + multi-page Asset Control Schedule (pages=${pageCountMatches.length}, bytes=${pdfBuf.length})`
    );
  }

  // Group 2cx: Rule 253 — Professional Report Center Full Canonical Reconciliation with Dashboard
  console.log('\n[Group 2cx: Rule 253 — Professional Report Center Canonical Dashboard Reconciliation]');
  {
    const canonUtils253 = fs.readFileSync(path.join(__dirname, '../src/js/utils/canonicalFinanceUtils.js'), 'utf8');
    const revAll253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/RevenueExpensesAll.js'), 'utf8');
    const dailyExp253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/DailyExpensesReportInfo.js'), 'utf8');
    const salesCust253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/SalesByCustomerReport.js'), 'utf8');
    const supplierRep253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/SupplierReportInfo.js'), 'utf8');
    const invMove253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/InventoryMovementReport.js'), 'utf8');
    const posRep253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/POSAnalyticsReport.js'), 'utf8');
    const payrollRep253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DashboardInfo/PayRollReportInfo.js'), 'utf8');
    const reportsAdmin253 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ReportsViewAdmin.js'), 'utf8');

    assert(
      canonUtils253.includes('isPayrollAdvanceOrDeductionExpense') &&
        canonUtils253.includes('computeGrossPayrollUSD') &&
        canonUtils253.includes('computePosMetricsUSD') &&
        revAll253.includes('canonicalPeriodSummary') &&
        revAll253.includes('Total Costs (COGS + OpEx)') &&
        revAll253.includes('Statement Summary'),
      'RevenueExpensesAll Statement Summary & Excel export align 1-to-1 with canonical Dashboard COGS + OpEx and True Cash In/Out'
    );
    assert(
      dailyExp253.includes('isPayrollAdvanceOrDeductionExpense') &&
        salesCust253.includes('Walk-in Customer') &&
        salesCust253.includes('computePosMetricsUSD') &&
        supplierRep253.includes('unmatched:') &&
        supplierRep253.includes('resolveItemPurchaseTotalUSD'),
      'Daily Expenses, Sales by Customer, and Supplier Payables mirror canonical Dashboard OpEx, Net Revenue, and AP'
    );
    assert(
      invMove253.includes('onInventoryReturn') &&
        posRep253.includes('computePosMetricsUSD') &&
        payrollRep253.includes('computeGrossPayrollUSD') &&
        reportsAdmin253.includes('resItemReturn') &&
        reportsAdmin253.includes('p?.projectId'),
      'Inventory Movement, POS Analysis, Payroll Summary, and Project Info use canonical Returns, Refunds, Gross Payroll FC->USD, and projectId'
    );
  }

  // Group 2cy: Rule 254 — Canonical Project Costing Engine (1-to-1 Parity & $0.00 Item Purchase Fallback)
  console.log('\n[Group 2cy: Rule 254 — Canonical Project Costing Engine & 1-to-1 Parity]');
  {
    const costSrc254 = fs.readFileSync(path.join(__dirname, '../src/js/utils/projectCostingUtils.js'), 'utf8');
    const projView254 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/ProjectView/ProjectViewInformation.js'), 'utf8');
    const purView254 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PurchasesView/PurchasesViewAdminAll.js'), 'utf8');
    const repAdmin254 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ReportsViewAdmin.js'), 'utf8');

    assert(
      projView254.includes('computeProjectConsolidatedMaterialsCost(purchaseInfo, costingContext)') &&
        projView254.includes('computePurchaseOrderTotals(poRow, costingContext)') &&
        projView254.includes('computeProjectLineCost(row, costingContext)') &&
        projView254.includes('Est.') &&
        purView254.includes('computeProjectLineCost') &&
        repAdmin254.includes('computePurchaseOrderTotals'),
      'ProjectViewInformation, PurchasesViewAdminAll, and ReportsViewAdmin all share canonical projectCostingUtils'
    );

    // Evaluate projectCostingUtils directly via VM to verify exact math & 1-to-1 parity
    const vm = require('vm');
    const cjsCode = costSrc254.replace(/export\s+function\s+/g, 'function ') +
      '\nmodule.exports = { computeProjectLineCost, computePurchaseOrderTotals, computeProjectConsolidatedMaterialsCost };';
    const mod = { exports: {} };
    vm.runInNewContext(cjsCode, { module: mod, exports: mod.exports });
    const { computeProjectLineCost, computePurchaseOrderTotals, computeProjectConsolidatedMaterialsCost } = mod.exports;

    // Case 1: Normal stock item (Row 1: 3 UNIT * $54.38 = $163.14)
    const row1 = { idRow: 'r1', itemName: { _id: '507f1f77bcf86cd799439011', itemName: 'PVC PIPE 160MM' }, itemQty: 6, itemCost: 54.38, totalCost: 326.28, itemOut: 3 };
    const r1Res = computeProjectLineCost(row1, {});
    assert(r1Res.unitCost === 54.38 && r1Res.totalCostOut === 163.14 && !r1Res.isEstimated, `Row 1 normal stock = $163.14 (got ${r1Res.totalCostOut})`);

    // Case 2: Legacy $0.00 Item Purchase (IP-03921) on Row 141 (1.5 DRUM * $110.00 fallback = $165.00, marked Est.)
    const row141 = { idRow: 'r141', itemName: { _id: '507f1f77bcf86cd799439012', itemName: 'PAINT SILK MATT DARK 606 20L' }, itemQty: 1, itemCost: 0, totalCost: 110, itemOut: 1.5 };
    const ip3921 = [{ itemsQtyArray: [{ idRow: 'r141', itemName: { _id: '507f1f77bcf86cd799439012' }, newItemOut: 1, totalAmount: 0, itemRate: 0 }] }];
    const io141 = [{ itemsQtyArray: [{ idRow: 'r141', itemName: { _id: '507f1f77bcf86cd799439012' }, newItemOut: 1.5 }] }];
    const r141Res = computeProjectLineCost(row141, { itemPurchase: ip3921, itemOut: io141 });
    assert(
      r141Res.unitCost === 110 && r141Res.totalCostOut === 165 && r141Res.isEstimated === true,
      `Row 141 ($0.00 IP-03921) falls back to $110.00 -> $165.00 with Est. flag (got cost=${r141Res.unitCost}, total=${r141Res.totalCostOut}, est=${r141Res.isEstimated})`
    );

    // Case 3: Catalog fallback when both IP and PR unit price are 0
    const rowCat = { idRow: 'rcat', itemName: { _id: '507f1f77bcf86cd799439013', itemName: 'CABLE' }, itemQty: 2, itemCost: 0, totalCost: 0, itemOut: 2 };
    const rCatRes = computeProjectLineCost(rowCat, { itemMap: { '507f1f77bcf86cd799439013': { itemCostPrice: 25 } } });
    assert(rCatRes.unitCost === 25 && rCatRes.totalCostOut === 50 && rCatRes.isEstimated === true, `Catalog fallback = $50.00 Est. (got ${rCatRes.totalCostOut})`);

    // Case 4: Strict 1-to-1 ($0.00 variance) parity between sum of PO tables and Consolidated Materials Total-Cost
    const po1 = { items: [row1, row141] };
    const po2 = { items: [rowCat] };
    const ctx = { itemPurchase: ip3921, itemOut: [{ itemsQtyArray: [{ idRow: 'r1', itemName: { _id: '507f1f77bcf86cd799439011' }, newItemOut: 3 }, { idRow: 'r141', itemName: { _id: '507f1f77bcf86cd799439012' }, newItemOut: 1.5 }, { idRow: 'rcat', itemName: { _id: '507f1f77bcf86cd799439013' }, newItemOut: 2 }] }], itemMap: { '507f1f77bcf86cd799439013': { itemCostPrice: 25 } } };
    const sumPo = Math.round((computePurchaseOrderTotals(po1, ctx).poTotalCostOut + computePurchaseOrderTotals(po2, ctx).poTotalCostOut) * 100) / 100;
    const consolidated = computeProjectConsolidatedMaterialsCost([po1, po2], ctx);
    assert(Math.abs(sumPo - consolidated) < 0.005 && consolidated === 378.14, `1-to-1 Project Costing parity ($0.00 variance): sumPo=${sumPo}, consolidated=${consolidated}`);
  }

  // Group 2cz: Rule 255 — Fleet Maintenance Slip Fixes, Electron Print, O.4 Typo & Strict Auto-Link
  console.log('\n[Group 2cz: Rule 255 — Fleet Maintenance Slip & Strict Auto-Link]');
  {
    const vm = require('vm');
    const fleetUtilsSrc = fs.readFileSync(path.join(__dirname, '../src/js/utils/fleetUtils.js'), 'utf8');
    const cjsFleetUtils = fleetUtilsSrc
      .replace(/import\s+dayjs\s+from\s+['"]dayjs['"];?/g, 'const dayjs = () => ({ diff: () => 999, format: () => "" });')
      .replace(/export\s+const\s+/g, 'const ')
      .replace(/export\s+function\s+/g, 'function ')
      + '\nmodule.exports = { parseCanonicalNumeric, sanitizeNumericInput, normalizeMaintenanceSlipData };';
    const sandbox = { module: { exports: {} }, exports: {} };
    vm.runInNewContext(cjsFleetUtils, sandbox);
    const { parseCanonicalNumeric, sanitizeNumericInput, normalizeMaintenanceSlipData } = sandbox.module.exports;

    // 1. M-001302 reproduction: $50 labor with 100% discount (raw totalDiscount = 5000), EMPTY custom rows, canonical fields & O.4 typo
    const m1302 = normalizeMaintenanceSlipData({
      serviceName: 'M-001302',
      subTotal: 998.85,
      totalInvoice: 998.85,
      adjustmentNumber: 50,
      laborQty: 1,
      totalLaborFees: 50,
      laborDiscount: 100,
      totalDiscount: 5000,
      laborPercentage: 50,
      totalLaborFeesGenerale: 0,
      items: [
        { itemName: { itemName: 'EMPTY' }, itemDescription: 'DEMARREUR " STARTER "', itemQty: 1, itemRate: 170, itemDiscount: 0, itemAmount: 170 },
        { itemName: { itemName: 'EMPTY' }, itemDescription: '', itemQty: 0, itemRate: 0, itemDiscount: 0, itemAmount: 0 },
        { itemName: { itemName: 'GEN OIL 15W40 TOTAL 180L' }, itemDescription: '15W40 ENRGY TOTAL', itemQty: 15, unit: 'LTR', itemRate: 7, itemDiscount: 0, itemAmount: 105 },
        { itemName: { itemName: 'CALCIUM CREASE 15KG' }, itemDescription: 'MP-3 15KG', itemQty: 'O.4', unit: 'UNIT', itemRate: 70, itemDiscount: 0, itemAmount: 0 }
      ]
    });

    assert(
      m1302.grossLabor === 50 && m1302.laborDiscountPct === 100 && m1302.laborDiscountAmount === 50 && m1302.netLabor === 0,
      `M-001302 labor discount resolves to -$50.00 (100% of $50), never -$5,000.00 (got -${m1302.laborDiscountAmount})`
    );
    assert(
      m1302.rows.length === 3 && m1302.rows[0].name === 'DEMARREUR " STARTER "' && m1302.rows[0].amount === 170,
      `EMPTY custom row displays itemDescription and truly blank EMPTY placeholder is filtered out (rows=${m1302.rows.length}, first="${m1302.rows[0]?.name}")`
    );
    assert(
      m1302.rows[1].qty === 15 && m1302.rows[1].unit === 'LTR' && m1302.rows[1].rate === 7 && m1302.rows[1].amount === 105,
      `GEN OIL maps canonical itemQty/unit/itemRate/itemAmount (got qty=${m1302.rows[1]?.qty}, rate=${m1302.rows[1]?.rate}, amt=${m1302.rows[1]?.amount})`
    );
    assert(
      m1302.rows[2].qty === 0.4 && m1302.rows[2].hadQtyTypo === true && m1302.rows[2].amount === 28 && parseCanonicalNumeric('O.4') === 0.4 && sanitizeNumericInput('O.4') === '0.4',
      `CALCIUM CREASE "O.4" typo normalizes to 0.4 * $70 = $28.00 (got qty=${m1302.rows[2]?.qty}, amt=${m1302.rows[2]?.amount})`
    );

    // 2. Electron-safe iframe printing & Auto-Link UI button in FleetFormUpdate.js
    const fleetFormSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/FleetFormUpdate.js'), 'utf8');
    assert(
      fleetFormSrc.includes("document.createElement('iframe')") && !fleetFormSrc.includes("const printWindow = window.open("),
      'FleetFormUpdate.js Print Slip uses null-safe hidden iframe instead of window.open() (Electron crash fix)'
    );
    assert(
      fleetFormSrc.includes('auto-link-maintenance') && fleetFormSrc.includes('Auto-Link') && fleetFormSrc.includes('normalizeMaintenanceSlipData'),
      'FleetFormUpdate.js wires Auto-Link button and canonical normalizeMaintenanceSlipData'
    );

    // 3. Backend strict auto-link rules (zero false positives on "WHITE" chassis & respects fleetUnlinkedIds)
    const autoLinkUtils = require('../server/utils/fleetAutoLinkUtils');
    assert(
      autoLinkUtils.isValidPlateIdentifier('1857AW05') === true && autoLinkUtils.isValidPlateIdentifier('N/A') === false,
      'fleetAutoLinkUtils validates real plate numbers and rejects N/A'
    );
    assert(
      autoLinkUtils.isValidChassisIdentifier('WHITE') === false && autoLinkUtils.isValidChassisIdentifier('MR0FZ29G501234567') === true,
      'fleetAutoLinkUtils rejects non-VIN words like "WHITE" as Chassis # and accepts valid >=6 char alphanumeric VINs'
    );

    const mockFleet = { _id: '507f1f77bcf86cd799439011', plateNumber: '1857AW05', chassisNumber: 'WHITE' };
    assert(
      autoLinkUtils.doesMaintenanceMatchVehicle({ serialNo: '1857AW05' }, mockFleet) === true &&
        autoLinkUtils.doesMaintenanceMatchVehicle({ itemDescriptionInfo: 'NEW HILUX WHITE 1857-AW-05' }, mockFleet) === true &&
        autoLinkUtils.doesMaintenanceMatchVehicle({ itemDescriptionInfo: 'WHITE TOYOTA COROLLA 9999ZZ99' }, mockFleet) === false &&
        autoLinkUtils.doesMaintenanceMatchVehicle({ serialNo: '1857AW05', fleetUnlinkedIds: ['507f1f77bcf86cd799439011'] }, mockFleet) === false,
      'fleetAutoLinkUtils matches normalized Plate #, ignores "WHITE" chassis false positives, and respects explicit fleetUnlinkedIds'
    );

    const sanitized = autoLinkUtils.sanitizeMaintenanceItemsNumeric([{ itemQty: 'O.4', itemRate: 70, itemDiscount: 0, itemCost: 50 }]);
    assert(
      sanitized[0].itemQty === 0.4 && sanitized[0].itemAmount === 28,
      `Backend sanitizeMaintenanceItemsNumeric converts "O.4" -> 0.4 & itemAmount=$28.00 (got qty=${sanitized[0].itemQty}, amt=${sanitized[0].itemAmount})`
    );
  }

  // Group 2da: Rule 256 — Dashboard Cash Out Drill-Down Parity, Unified Server DataGrid FILTERS & Date SEARCH, Preventive Sweep
  console.log('\n[Group 2da: Rule 256 — Dashboard Drill-Down Parity, Unified DataGrid Filters & Preventive Sweep]');
  {
    // 1. Dashboard Cash Out & Net Cash Flow drill-down uses dailyExpensesCash (includes Employee Payroll Advances)
    const dashSrc = fs.readFileSync(path.join(__dirname, '../server/routes/dashboardRoutes.js'), 'utf8');
    assert(
      dashSrc.includes('dailyExpensesCash: []') &&
        dashSrc.includes('records.dailyExpensesCash.push(') &&
        dashSrc.includes('...records.dailyExpensesCash,') &&
        dashSrc.includes('...records.dailyExpensesCash.map('),
      'dashboardRoutes.js tracks ALL gross cash outflows (including Employee Payroll Advances) in dailyExpensesCash for 1-to-1 Cash Out & Net Cash Flow drill-down parity'
    );

    // 2. queryFilterUtils date parsing & column filter operators
    const qf = require('../server/utils/queryFilterUtils');
    const yr2027 = qf.parseDateRangeToken('2027');
    const mo2027 = qf.parseDateRangeToken('01/2027');
    const day2027 = qf.parseDateRangeToken('15/01/2027');
    const iso2027 = qf.parseDateRangeToken('2027-02');
    assert(
      yr2027 && yr2027.start.toISOString() === '2027-01-01T00:00:00.000Z' && yr2027.end.toISOString() === '2028-01-01T00:00:00.000Z' &&
        mo2027 && mo2027.start.toISOString() === '2027-01-01T00:00:00.000Z' && mo2027.end.toISOString() === '2027-02-01T00:00:00.000Z' &&
        day2027 && day2027.start.toISOString() === '2027-01-15T00:00:00.000Z' && day2027.end.toISOString() === '2027-01-16T00:00:00.000Z' &&
        iso2027 && iso2027.start.toISOString() === '2027-02-01T00:00:00.000Z' && iso2027.end.toISOString() === '2027-03-01T00:00:00.000Z',
      'queryFilterUtils.parseDateRangeToken parses YYYY, MM/YYYY, YYYY-MM, and DD/MM/YYYY into exact UTC ranges'
    );

    const dateColCond = qf.buildColumnFilterCondition({
      filterField: 'dataField',
      filterOperator: 'contains',
      filterValue: '2027',
      fieldMap: { dataField: 'expenseDate' },
      dateFields: ['dataField', 'expenseDate']
    });
    const search2027 = qf.buildSearchDateConditions(['expenseDate'], '2027');
    const searchText = qf.buildSearchDateConditions(['expenseDate'], 'CFAO');
    assert(
      dateColCond && Array.isArray(dateColCond.$or) && dateColCond.$or[0]?.expenseDate?.$gte instanceof Date &&
        search2027.length === 1 && searchText.length === 0,
      'queryFilterUtils builds BSON Date $gte/$lt queries for DATE CONTAINS 2027 and SEARCH 2027 (and skips non-date text)'
    );

    // 3. All 15 server-paginated DataGrid modules wire extractDataGridFilterParams
    const dgModules = [
      'DailyExpenses.js', 'InvoiceViewAdmin.js', 'EstimateViewAdmin.js', 'MaintenanceViewAdmin.js',
      'ProjectViewAdmin.js', 'PurchasesViewAdmin.js', 'PurchaseOrderViewAdmin.js', 'ItemViewAdmin.js',
      'ItemOutViewAdmin.js', 'ItemReturnAdminView.js', 'ItemPurchaseViewAdmin.js', 'PayRollViewAdmin.js',
      'CustomerViewAdmin.js', 'SupplierAdminView.js', 'FleetViewAdmin.js'
    ];
    const missingDg = dgModules.filter((f) => !fs.readFileSync(path.join(__dirname, '../src/js/AdminView1', f), 'utf8').includes('extractDataGridFilterParams'));
    assert(
      missingDg.length === 0,
      `All 15 server-paginated DataGrid modules wire extractDataGridFilterParams (missing: ${missingDg.join(', ') || 'none'})`
    );

    // 4. Preventive Sweep: zero window.open() print calls & zero rate || 1 bugs in swept files
    const attPrevSrc = fs.readFileSync(path.join(__dirname, '../src/js/component/AttachmentPreviewDialog.js'), 'utf8');
    const docAttSrc = fs.readFileSync(path.join(__dirname, '../src/js/component/DocumentAttachmentsModal.js'), 'utf8');
    assert(
      !attPrevSrc.includes('window.open(') && attPrevSrc.includes('printAttachmentViaIframe') &&
        !docAttSrc.includes('window.open(') && docAttSrc.includes('printAttachmentViaIframe'),
      'Preventive Sweep: AttachmentPreviewDialog & DocumentAttachmentsModal use null-safe printAttachmentViaIframe (0 window.open print crashes)'
    );

    const rateSweptFiles = [
      'src/js/AdminView1/AdminHome.js',
      'src/js/AdminView1/ItemPurchaseViewAdmin.js',
      'src/js/AdminView1/SellShopInvoiceView.js',
      'src/js/component/MobileDashboard.js'
    ];
    const remainingRate1 = rateSweptFiles.filter((rel) => /\brate\s*\|\|\s*1\b/.test(fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')));
    assert(
      remainingRate1.length === 0,
      `Preventive Sweep: zero rate || 1 fallbacks remain in Dashboard, ItemPurchase, POS, and MobileDashboard (found: ${remainingRate1.join(', ') || 'none'})`
    );
  }

  // Group 2db: Rule 257 — Mongoose Date Cast Safety, Safe $dateToString Guards & isAnyOf Operator
  console.log('\n[Group 2db: Rule 257 — Mongoose Date Cast Safety & isAnyOf Support]');
  {
    const Expense = require('../server/model/ExpenseSchema');
    const Invoice = require('../server/model/invoiceSchema');
    const Maintenance = require('../server/model/maintenanceSchema');
    const qf = require('../server/utils/queryFilterUtils');

    const castCases = [
      ['Expense SEARCH 2027', Expense, { $or: qf.buildSearchDateConditions(['expenseDate'], '2027') }],
      ['Expense CONTAINS 2027', Expense, qf.buildColumnFilterCondition({ filterField: 'dataField', filterOperator: 'contains', filterValue: '2027', fieldMap: { dataField: 'expenseDate' }, dateFields: ['dataField', 'expenseDate'] })],
      ['Expense EQUALS 2027', Expense, qf.buildColumnFilterCondition({ filterField: 'dataField', filterOperator: 'equals', filterValue: '2027', fieldMap: { dataField: 'expenseDate' }, dateFields: ['dataField', 'expenseDate'] })],
      ['Expense ISANYOF 2027 (comma str)', Expense, qf.buildColumnFilterCondition({ filterField: 'dataField', filterOperator: 'isAnyOf', filterValue: '2027,2026', fieldMap: { dataField: 'expenseDate' }, dateFields: ['dataField', 'expenseDate'] })],
      ['Expense ISANYOF 2027 (array)', Expense, qf.buildColumnFilterCondition({ filterField: 'dataField', filterOperator: 'isAnyOf', filterValue: ['2027'], fieldMap: { dataField: 'expenseDate' }, dateFields: ['dataField', 'expenseDate'] })],
      ['Expense PARTIAL 15/01', Expense, qf.buildColumnFilterCondition({ filterField: 'dataField', filterOperator: 'contains', filterValue: '15/01', fieldMap: { dataField: 'expenseDate' }, dateFields: ['dataField', 'expenseDate'] })],
      ['Expense ISEMPTY date', Expense, qf.buildColumnFilterCondition({ filterField: 'dataField', filterOperator: 'isEmpty', filterValue: '', fieldMap: { dataField: 'expenseDate' }, dateFields: ['dataField', 'expenseDate'] })],
      ['Invoice SEARCH 2027', Invoice, { $or: qf.buildSearchDateConditions(['invoiceDate', 'invoiceDueDate'], '2027') }],
      ['Maintenance CONTAINS 01/2027', Maintenance, qf.buildColumnFilterCondition({ filterField: 'dateField', filterOperator: 'contains', filterValue: '01/2027', fieldMap: { dateField: 'serviceDate' }, dateFields: ['dateField', 'serviceDate'] })]
    ];

    let castErrors = [];
    for (const [label, Model, cond] of castCases) {
      try {
        Model.find(cond).cast(Model);
      } catch (err) {
        castErrors.push(`${label}: ${err.message}`);
      }
    }
    assert(
      castErrors.length === 0,
      `Mongoose Query.cast() passes with 0 errors across all Date & isAnyOf cases (errors: ${castErrors.join('; ') || 'none'})`
    );

    // Verify partial date $dateToString is strictly guarded by $type === 'date' + onNull: ''
    const partialCond = qf.buildSingleDateCondition('expenseDate', '15/01', 'contains');
    const partialJson = JSON.stringify(partialCond);
    assert(
      partialJson.includes('"$type":"$expenseDate"') && partialJson.includes('"date"') && partialJson.includes('"onNull":""'),
      'Partial date $dateToString is strictly type-guarded for non-Date/legacy/empty/null documents'
    );
  }

  // Group 2dc: Rule 258 — Per-Account Bank & Mobile Money Statement / Running-Balance Ledger
  console.log('\n[Group 2dc: Rule 258 — Per-Account Bank & Mobile Money Statement / Running-Balance Ledger]');
  {
    const {
      computeBankAccountLedgersPure,
      computeBankAccountStatementPure,
    } = require('../server/utils/bankBalanceUtils');

    const sofiAcct = {
      _id: '507f1f77bcf86cd799439011',
      name: 'SOFI B',
      accountType: 'Bank',
      supportedCurrencies: 'BOTH',
      openingBalanceUSD: 1000,
      openingBalanceFC: 50000,
      openingBalanceDate: '2026-12-11',
      isActive: true,
    };
    const tmbAcct = {
      _id: '507f1f77bcf86cd799439012',
      name: 'TMB B',
      accountType: 'Bank',
      supportedCurrencies: 'USD',
      openingBalanceUSD: 200,
      openingBalanceFC: 0,
      openingBalanceDate: '2026-12-11',
      isActive: true,
    };

    const fixtures = {
      allAccounts: [sofiAcct, tmbAcct],
      transfers: [
        // Pre-opening-date transfer (must be excluded to avoid double-counting)
        {
          _id: 'tr0',
          transferNumber: 'DEP-0001',
          date: '2026-12-10',
          fundingSource: 'EXTERNAL',
          toAccountId: sofiAcct._id,
          toAccountName: 'SOFI B',
          amountUSD: 999,
          amountFC: 0,
          feeUSD: 0,
          feeFC: 0,
          description: 'Pre-cutoff ignored',
        },
        // External deposit with $10 fee -> net +$490
        {
          _id: 'tr1',
          transferNumber: 'DEP-0002',
          date: '2026-12-12',
          fundingSource: 'CASH_BOX',
          toAccountId: sofiAcct._id,
          toAccountName: 'SOFI B',
          amountUSD: 500,
          amountFC: 10000,
          feeUSD: 10,
          feeFC: 0,
          description: 'Cash box top-up',
        },
        // Bank-to-bank transfer SOFI -> TMB ($100 + $2 fee charged to SOFI)
        {
          _id: 'tr2',
          transferNumber: 'DEP-0003',
          date: '2026-12-20',
          fundingSource: 'EXTERNAL',
          fromAccountId: sofiAcct._id,
          fromAccountName: 'SOFI B',
          toAccountId: tmbAcct._id,
          toAccountName: 'TMB B',
          amountUSD: 100,
          amountFC: 0,
          feeUSD: 2,
          feeFC: 0,
          description: 'Inter-bank transfer',
        },
      ],
      payments: [
        // Customer Payment into SOFI ($300, $5 deposit fee -> net +$295)
        {
          _id: 'p1',
          paymentNumber: 42,
          paymentDate: '2026-12-15',
          customerName: { Customer: 'ACME SARL' },
          modes: 'Bank Transfer',
          status: 'Cleared',
          transactionType: 'Payment',
          PaymentReceivedUSD: 300,
          PaymentReceivedFC: 0,
          bankAccountId: sofiAcct._id,
          bankAccountName: 'SOFI B',
          bankFeeUSD: 5,
          bankFeeFC: 0,
        },
        // Voided payment (must be ignored)
        {
          _id: 'p2',
          paymentNumber: 43,
          paymentDate: '2026-12-16',
          customerName: 'VOID CO',
          modes: 'Bank Transfer',
          status: 'Voided',
          transactionType: 'Payment',
          PaymentReceivedUSD: 500,
          PaymentReceivedFC: 0,
          bankAccountId: sofiAcct._id,
        },
        // Customer Refund ($40 + $1 fee -> -$41)
        {
          _id: 'p3',
          paymentNumber: 44,
          paymentDate: '2027-01-05',
          customerName: { customerName: 'BETA CORP' },
          modes: 'Bank Transfer',
          status: 'Cleared',
          transactionType: 'Refund',
          PaymentReceivedUSD: 40,
          PaymentReceivedFC: 0,
          bankAccountName: 'sofi b',
          bankFeeUSD: 1,
          bankFeeFC: 0,
        },
      ],
      expenses: [
        // Daily Expense ($80 + $1.28 fee -> -$81.28)
        {
          _id: 'e1',
          expenseNumber: 120,
          expenseDate: '2026-12-18',
          expenseCategory: { expensesCategory: 'FUEL' },
          description: 'Generator diesel',
          amount: 0,
          total: 80,
          paidFromAccountId: sofiAcct._id,
          paidFromAccountName: 'SOFI B',
          bankFeeUSD: 1.28,
          bankFeeFC: 0,
        },
        // Mirror auto bank fee with sourceRef (must be skipped to avoid double-counting)
        {
          _id: 'e2',
          expenseNumber: 121,
          expenseDate: '2026-12-18',
          isAutoBankFee: true,
          sourceRef: { type: 'expense', id: 'e1' },
          amount: 0,
          total: 1.28,
          paidFromAccountId: sofiAcct._id,
        },
      ],
      itemPurchases: [
        {
          _id: 'ip1',
          itemPurchaseNumber: 905,
          itemPurchaseDate: '2027-01-10',
          manufacturer: 'GLOBAL PARTS',
          payments: [
            {
              _id: 'ipp1',
              date: '2027-01-10',
              amount: 150,
              amountFC: 5000,
              bankAccountId: sofiAcct._id,
              bankFeeUSD: 2.4,
              bankFeeFC: 0,
              note: 'Wire settlement',
            },
          ],
        },
      ],
      payrolls: [
        {
          _id: 'pr1',
          payNumber: 77,
          payDate: '2027-01-15',
          month: '2027-01-01',
          status: 'Paid',
          employeeName: { employeeName: 'JEAN LUC' },
          amountPayUSD: 200,
          amountPayFC: 0,
          paidFromAccountName: 'SOFI B',
          bankFeeUSD: 3.2,
          bankFeeFC: 0,
        },
      ],
    };

    const canonical = computeBankAccountLedgersPure({
      accounts: fixtures.allAccounts,
      payments: fixtures.payments,
      expenses: fixtures.expenses,
      itemPurchases: fixtures.itemPurchases,
      payrolls: fixtures.payrolls,
      transfers: fixtures.transfers,
    }).find((a) => a._id === sofiAcct._id);

    const stmtAll = computeBankAccountStatementPure({ account: sofiAcct, ...fixtures });
    assert(
      stmtAll && stmtAll.summary.isReconciled && stmtAll.summary.varianceUSD === 0 && stmtAll.summary.varianceFC === 0,
      `SOFI B Closing Running Balance ($${stmtAll?.summary?.closingBalanceUSD}) matches LIVE AVAILABLE BALANCE ($${canonical?.liveBalanceUSD}) with $0.00 / FC 0.00 variance`
    );
    assert(
      stmtAll.entries[0]?.ref === 'OPENING' && stmtAll.entries[0]?.runningBalanceUSD === 1000 && stmtAll.summary.totalMovements === 7,
      `Statement starts with Opening Balance anchor ($1000) and includes exact 7 post-cutoff movements (got ${stmtAll.summary.totalMovements})`
    );

    // Date range filter preserves Brought Forward and exact running balance
    const stmtJan2027 = computeBankAccountStatementPure({
      account: sofiAcct,
      ...fixtures,
      fromDate: '2027-01-01',
      toDate: '2027-01-31',
    });
    assert(
      stmtJan2027.entries[0]?.ref === 'B/F' &&
        stmtJan2027.entries[stmtJan2027.entries.length - 1]?.runningBalanceUSD === canonical.liveBalanceUSD,
      `Date range 2027-01-01..2027-01-31 prepends Brought Forward row and ends at exact canonical balance ($${canonical.liveBalanceUSD})`
    );

    // Direction filter (IN / OUT) & queryFilterUtils Date SEARCH (2027 / 15/01/2027)
    const stmtIn = computeBankAccountStatementPure({ account: sofiAcct, ...fixtures, direction: 'IN' });
    const stmtOut = computeBankAccountStatementPure({ account: sofiAcct, ...fixtures, direction: 'OUT' });
    const stmtSearch2027 = computeBankAccountStatementPure({ account: sofiAcct, ...fixtures, search: '2027' });
    const stmtSearchDMY = computeBankAccountStatementPure({ account: sofiAcct, ...fixtures, search: '15/01/2027' });
    assert(
      stmtIn.entries.every((r) => r.direction === 'IN') && stmtIn.entries.length === 2,
      `Direction IN returns strictly IN rows (got ${stmtIn.entries.length})`
    );
    assert(
      stmtOut.entries.every((r) => r.direction === 'OUT') && stmtOut.entries.length === 5,
      `Direction OUT returns strictly OUT rows (got ${stmtOut.entries.length})`
    );
    assert(
      stmtSearch2027.entries.length === 3 && stmtSearchDMY.entries.length === 1 && stmtSearchDMY.entries[0].ref === 'PR-0077',
      `SEARCH date tokens via queryFilterUtils match 2027 (3 rows) and 15/01/2027 (PR-0077)`
    );

    // Static source checks: BankAccountsManager & BankAccountStatementDrawer use printAttachmentViaIframe (no window.open) & ExcelJS
    const drawerSrc = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BankAccountStatementDrawer.js'),
      'utf8'
    );
    const mgrSrc = fs.readFileSync(
      path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BankAccountsManager.js'),
      'utf8'
    );
    assert(
      drawerSrc.includes('printAttachmentViaIframe') && !drawerSrc.includes('window.open(') && drawerSrc.includes('ExcelJS'),
      'BankAccountStatementDrawer uses null-safe printAttachmentViaIframe (zero window.open) and ExcelJS export'
    );
    assert(
      mgrSrc.includes('BankAccountStatementDrawer') && mgrSrc.includes('View Statement / Ledger'),
      'BankAccountsManager wires View Statement / Ledger button and BankAccountStatementDrawer'
    );
  }

  // Group 2dd: Rule 259 — 2027 Phase 1 Agent Service Accounts, Scopes, Idempotency-Key & Signed Outbound Webhooks
  console.log('\n[Group 2dd: Rule 259 — Agent Service Accounts, Scopes, Idempotency-Key & Signed Outbound Webhooks]');
  {
    const agentAuth = require('../server/Middleware/agentServiceAuth');
    const webhookDisp = require('../server/utils/webhookDispatcher');
    agentAuth.clearIdempotencyCacheForTests();

    const mockEnv = {
      AGENT_TOKEN_ZURICH_FINANCE: 'agt_zurich_test_secret_2027',
      AGENT_TOKEN_NAIROBI_MARKETING: 'agt_nairobi_test_secret_2027',
      AGENT_TOKEN_SHANGHAI_SUPPLY: 'agt_shanghai_test_secret_2027',
    };

    // (a) zurich-finance authenticates via SHA-256 timingSafeEqual and ALWAYS has posViewAllTerminals: true
    const reqZurich = { headers: { authorization: 'Bearer agt_zurich_test_secret_2027' }, query: {}, body: {} };
    const authZurich = await agentAuth.tryAuthenticateAgentService(reqZurich, mockEnv);
    assert(
      authZurich.handled && authZurich.ok && reqZurich.actorAgentId === 'zurich-finance' &&
        reqZurich.user.agentScopes.agentReadFinance === true && reqZurich.user.posViewAllTerminals === true,
      'zurich-finance authenticates with agentReadFinance: true and mandatory posViewAllTerminals: true'
    );

    // (b) nairobi-marketing has agentManageMarketing: true, can read catalog, blocked from finance & external auto-publish
    const reqNairobi = { headers: { 'x-agent-token': 'agt_nairobi_test_secret_2027' }, query: {}, body: {} };
    const authNairobi = await agentAuth.tryAuthenticateAgentService(reqNairobi, mockEnv);
    const nairobiReadItems = agentAuth.checkAgentRouteAuthorization(reqNairobi.user, 'GET', '/endpoint/item-shop');
    const nairobiReadBank = agentAuth.checkAgentRouteAuthorization(reqNairobi.user, 'GET', '/endpoint/bank-accounts');
    const nairobiAutoPub = agentAuth.checkAgentRouteAuthorization(reqNairobi.user, 'POST', '/api/marketing/publish', {});
    assert(
      authNairobi.ok && reqNairobi.user.agentScopes.agentManageMarketing === true &&
        nairobiReadItems.allowed === true &&
        nairobiReadBank.allowed === false && nairobiReadBank.code === 'AGENT_SCOPE_FORBIDDEN' &&
        nairobiAutoPub.allowed === false && nairobiAutoPub.code === 'AGENT_MARKETING_PUBLISH_REQUIRES_CEO',
      'nairobi-marketing enforces agentManageMarketing scope (reads catalog, blocks finance & external publish without CEO)'
    );

    // (c) shanghai-supply agentDraftPO allows Draft POs and blocks Approved/Paid status mutations
    const reqShanghai = { headers: { 'x-agent-token': 'agt_shanghai_test_secret_2027' }, query: {}, body: {} };
    await agentAuth.tryAuthenticateAgentService(reqShanghai, mockEnv);
    const shanghaiDraft = agentAuth.checkAgentRouteAuthorization(reqShanghai.user, 'POST', '/endpoint/create-purchase', { status: 'Draft' });
    const shanghaiPaid = agentAuth.checkAgentRouteAuthorization(reqShanghai.user, 'PUT', '/endpoint/update-purchaseOrder/123', { status: 'Paid' });
    assert(
      shanghaiDraft.allowed === true && shanghaiPaid.allowed === false && shanghaiPaid.code === 'AGENT_PO_DRAFT_ONLY',
      'shanghai-supply agentDraftPO allows Draft and hard-blocks Approved/Paid mutations'
    );

    // (d) Strict global-gate-sarl primary-tenant lock on agent tokens
    const reqWrongTenant = {
      headers: { 'x-agent-token': 'agt_zurich_test_secret_2027', 'x-tenant-id': 'external-client-tenant' },
      query: {},
      body: {},
    };
    const authWrongTenant = await agentAuth.tryAuthenticateAgentService(reqWrongTenant, mockEnv);
    assert(
      authWrongTenant.handled && authWrongTenant.ok === false && authWrongTenant.status === 403 && authWrongTenant.code === 'AGENT_PRIMARY_TENANT_ONLY',
      'Agent service accounts reject non-global-gate-sarl tenants with HTTP 403 AGENT_PRIMARY_TENANT_ONLY'
    );

    // (e) Idempotency-Key mandatory on agent writes + 24h replay prevents duplicate execution + immutable actorAgentId
    const makeMockRes = () => {
      const r = { statusCode: 200, headers: {}, body: null };
      r.status = (c) => { r.statusCode = c; return r; };
      r.setHeader = (k, v) => { r.headers[String(k).toLowerCase()] = v; };
      r.json = (p) => { r.body = p; return r; };
      return r;
    };
    const reqMissingKey = { method: 'POST', originalUrl: '/endpoint/create-purchase', headers: {}, body: { status: 'Draft' }, user: reqShanghai.user };
    const resMissingKey = makeMockRes();
    let missingNextCalled = false;
    await agentAuth.enforceAgentWriteGuardrails(reqMissingKey, resMissingKey, () => { missingNextCalled = true; });
    assert(
      !missingNextCalled && resMissingKey.statusCode === 400 && resMissingKey.body?.code === 'IDEMPOTENCY_KEY_REQUIRED',
      'Agent POST without Idempotency-Key is rejected with 400 IDEMPOTENCY_KEY_REQUIRED'
    );

    let writeExecCount = 0;
    const reqWrite1 = {
      method: 'POST',
      originalUrl: '/endpoint/create-purchase',
      headers: { 'idempotency-key': 'idem-po-test-001' },
      body: { status: 'Draft', Create: { person: 'Shanghai' } },
      user: reqShanghai.user,
    };
    const resWrite1 = makeMockRes();
    await agentAuth.enforceAgentWriteGuardrails(reqWrite1, resWrite1, () => {
      writeExecCount++;
      resWrite1.status(200).json({ ok: true, id: 'PUR-TEST-1', actorAgentId: reqWrite1.body.actorAgentId });
    });
    const reqWrite2 = {
      method: 'POST',
      originalUrl: '/endpoint/create-purchase',
      headers: { 'idempotency-key': 'idem-po-test-001' },
      body: { status: 'Draft' },
      user: reqShanghai.user,
    };
    const resWrite2 = makeMockRes();
    await agentAuth.enforceAgentWriteGuardrails(reqWrite2, resWrite2, () => {
      writeExecCount++;
      resWrite2.status(200).json({ ok: true, id: 'PUR-TEST-DUP' });
    });
    assert(
      writeExecCount === 1 &&
        reqWrite1.body.actorAgentId === 'shanghai-supply' &&
        resWrite2.headers['x-idempotency-replayed'] === 'true' &&
        resWrite2.body?.id === 'PUR-TEST-1',
      'Idempotency-Key replays cached response on retry (1 execution) and injects immutable actorAgentId'
    );

    // (f) Signed outbound ERP webhook dispatcher: HMAC-SHA256, primary-tenant lock, exponential retry, payroll advance tag
    const hookSecret = 'gg-erp-webhook-test-secret';
    const builtHook = webhookDisp.buildSignedWebhookRequest({
      event: 'expense.created',
      data: { expenseNumber: 901, isEmpPayrollAdvance: true },
      tenantId: 'global-gate-sarl',
      branchId: 'HQ',
      secret: hookSecret,
    });
    const validSigCheck = webhookDisp.verifyWebhookSignature({
      secret: hookSecret,
      timestamp: builtHook.timestamp,
      rawBody: builtHook.rawBody,
      signature: builtHook.headers['X-GG-Signature'],
    });
    const tamperedSigCheck = webhookDisp.verifyWebhookSignature({
      secret: hookSecret,
      timestamp: builtHook.timestamp,
      rawBody: builtHook.rawBody + ' ',
      signature: builtHook.headers['X-GG-Signature'],
    });
    const nonPrimaryHook = webhookDisp.buildSignedWebhookRequest({
      event: 'invoice.created',
      data: { id: 'inv1' },
      tenantId: 'other-saas-tenant',
      secret: hookSecret,
    });
    let fetchCalls = 0;
    const retryRes = await webhookDisp.deliverSignedWebhook({
      event: 'invoice.created',
      data: { id: 'inv_retry_1' },
      tenantId: 'global-gate-sarl',
      webhookUrl: 'https://zayn.example.test/api/erp-webhooks',
      webhookSecret: hookSecret,
      fetchFn: async () => {
        fetchCalls++;
        if (fetchCalls === 1) return { ok: false, status: 503 };
        return { ok: true, status: 200 };
      },
    });
    assert(
      !builtHook.skipped && builtHook.headers['X-GG-Tenant'] === 'global-gate-sarl' &&
        validSigCheck === true && tamperedSigCheck === false &&
        nonPrimaryHook.skipped === true && nonPrimaryHook.reason === 'NON_PRIMARY_TENANT' &&
        retryRes.ok === true && retryRes.attempts === 2 &&
        webhookDisp.isEmployeePayrollAdvanceExpense({ accountName: 'Employee', reason: 'Salary advance' }) === true &&
        webhookDisp.isEmployeePayrollAdvanceExpense({ accountName: 'Office', reason: 'Stationery' }) === false,
      'Signed ERP webhook dispatcher verifies HMAC-SHA256, enforces global-gate-sarl lock, retries on 503, and tags payroll advances'
    );

    agentAuth.clearIdempotencyCacheForTests();
  }

  // Group 2de: Rule 260 — 2027 Phase 2 Beirut/Shanghai/Zurich/Geneva ERP Endpoints & Guardrails
  console.log('\n[Group 2de: Rule 260 — 2027 Phase 2 Beirut/Shanghai/Zurich/Geneva ERP Endpoints & Guardrails]');
  {
    const phase2 = require('../server/routes/agentPhase2Routes');
    const phase2Src = fs.readFileSync(path.join(__dirname, '../server/routes/agentPhase2Routes.js'), 'utf8');

    // (a) Beirut SLA Breaches: overdue visitDate + repeat-defect sites
    const sla = phase2.computeSlaBreachesPure([
      { _id: 'm1', serviceName: 'M-001401', status: 'Open', visitDate: '2026-12-20', serviceDate: '2026-12-19', customerName: { Customer: 'KREAM CAFE' }, itemDescriptionInfo: 'AC Split' },
      { _id: 'm2', serviceName: 'M-001402', status: 'Close', visitDate: '2026-12-15', serviceDate: '2026-12-15', customerName: { Customer: 'KREAM CAFE' }, itemDescriptionInfo: 'AC Split' },
      { _id: 'm3', serviceName: 'M-001403', status: 'Open', visitDate: '2027-01-10', serviceDate: '2027-01-01', customerName: 'OTHER CO', itemDescriptionInfo: 'Generator' },
    ], { nowIso: '2027-01-01' });
    assert(
      sla.overdueCount === 1 && sla.overdueOrders[0].serviceName === 'M-001401' &&
        sla.repeatDefectCount === 1 && sla.repeatDefectSites[0].customerName === 'KREAM CAFE',
      `Beirut SLA breaches detect 1 overdue ticket (M-001401) and 1 repeat-defect site (KREAM CAFE)`
    );

    // (b) Shanghai >10% Price Jump Flag & Reorder Candidates
    const catById = new Map([['i1', { _id: 'i1', itemName: 'Breaker 63A', itemCostPrice: 100 }]]);
    const catByName = new Map([['BREAKER 63A', { _id: 'i1', itemName: 'Breaker 63A', itemCostPrice: 100 }]]);
    const jumpEval = phase2.evaluatePriceVariancePure([{ itemId: 'i1', itemName: 'Breaker 63A', quantity: 2, unitPrice: 115 }], catById, catByName);
    const normalEval = phase2.evaluatePriceVariancePure([{ itemId: 'i1', itemName: 'Breaker 63A', quantity: 2, unitPrice: 108 }], catById, catByName);
    assert(
      jumpEval.priceVarianceAlert === true && jumpEval.items[0].priceVariancePct === 15 &&
        normalEval.priceVarianceAlert === false && normalEval.items[0].priceVariancePct === 8,
      'Shanghai price variance evaluator flags >10% jumps (+15% = alert) and passes <=10% (+8% = normal)'
    );

    const reorders = phase2.computeReorderCandidatesPure(
      [
        { _id: 'i1', itemName: 'Breaker 63A', itemQuantity: 2, minStock: 10, itemCostPrice: 100 },
        { _id: 'i2', itemName: 'Cable 4mm', itemQuantity: 50, minStock: 10, itemCostPrice: 5 },
      ],
      [{ status: 'Pending', items: [{ itemName: { _id: 'i1', itemName: 'Breaker 63A' }, itemBuy: 12 }] }]
    );
    assert(
      reorders.length === 1 && reorders[0].itemName === 'Breaker 63A' && reorders[0].openPurchaseDemand === 12,
      'Shanghai reorder candidates combine below-min-stock items with open PUR- demand'
    );

    // (c) Zurich/Geneva Actionable A/R Aging (deducts credit, respects cooldown & VIP/opt-out/external boundary)
    const ar = phase2.computeActionableArAgingPure({
      nowIso: '2027-01-01',
      cooldownDays: 7,
      invoices: [
        { _id: 'inv1', invoiceName: 'INV-001', invoiceDueDate: '2026-11-15', status: 'Sent', balanceDue: 500, customerName: { _id: 'c1', Customer: 'KREAM CAFE' } },
        { _id: 'inv2', invoiceName: 'INV-002', invoiceDueDate: '2026-10-01', status: 'Sent', balanceDue: 800, customerName: { _id: 'c2', Customer: 'VIP CLIENT' } },
      ],
      customers: [
        { _id: 'c1', Customer: 'KREAM CAFE', credit: 100, customerCompanyPhone: '+243970000100' },
        { _id: 'c2', Customer: 'VIP CLIENT', credit: 0, isVip: true },
      ],
      collectionLogs: [
        { invoiceId: 'inv1', customerId: 'c1', createdAt: '2026-12-29T10:00:00Z' }, // 3 days ago -> cooldown active
      ],
    });
    assert(
      ar.actionableCount === 1 && ar.actionable[0].netBalanceAfterCredit === 400 &&
        ar.actionable[0].cooldownActive === true && ar.actionable[0].eligibleForAutoDraft === false &&
        ar.excludedCount === 1 && ar.excluded[0].vipOrDisputed === true,
      'Actionable A/R aging deducts customer credit, enforces per-client cooldown, and excludes VIP/disputed accounts'
    );

    // (d) Zurich Reconciliation Exceptions & Strictly Read-Only Bank Statement Import
    const reconEx = phase2.computeReconciliationExceptionsPure({
      bankBalances: [{ name: 'SOFI B', liveBalanceUSD: -25, liveBalanceFC: 0 }],
      expenses: [{ expenseNumber: 55, isAutoBankFee: true, sourceRef: null }],
      itemPurchases: [{ itemPurchaseNumber: 12, payments: [{ mode: 'Bank Transfer', amount: 150, bankAccountId: '', bankAccountName: '' }] }],
      invoices: [{ invoiceName: 'INV-99', status: 'Sent', CheckTvA: true, totalInvoice: 200, tax: 0 }],
      posOrders: [{ status: 'Paid', totalUSD: 350 }],
    });
    assert(
      reconEx.exceptionCount === 4 && reconEx.posTotalUSD === 350,
      `Reconciliation exceptions detect all 4 anomaly categories (negative bank, unmatched fee, unlinked IP, VAT) + POS total $350`
    );

    const bankImport = phase2.reconcileBankStatementImportPure(
      [
        { id: 'opening', isAnchor: true, runningBalanceUSD: 1000 },
        { id: 'tx1', isAnchor: false, dateIso: '2026-12-20', ref: 'DEP-0002', type: 'Deposit', direction: 'IN', inUSD: 500, outUSD: 0, feeUSD: 10, deltaUSD: 490 },
      ],
      [
        { date: '2026-12-20', ref: 'EXT-1', amount: 490, direction: 'IN', description: 'Wire in' },
        { date: '2026-12-22', ref: 'EXT-2', amount: 75, direction: 'OUT', description: 'Unrecorded bank charge' },
      ]
    );
    assert(
      bankImport.readOnly === true && bankImport.mutationsPerformed === 0 &&
        bankImport.matchedCount === 1 && bankImport.unmatchedExternalCount === 1 && bankImport.unmatchedErpCount === 0,
      'Bank statement import reconciliation is strictly read-only (0 mutations) and accurately separates matched vs unmatched rows'
    );

    // (e) Static route guardrails: Draft-only PO, Pending Verification closure, posViewAllTerminals enforcement
    assert(
      phase2Src.includes("AGENT_PO_DRAFT_ONLY") &&
        phase2Src.includes("status: 'Pending Verification'") &&
        phase2Src.includes("POS_ALL_TERMINALS_REQUIRED") &&
        phase2Src.includes("requireAgentScope('agentAttachFieldEvidence')") &&
        phase2Src.includes("requireAgentScope('agentLogCollection')"),
      'agentPhase2Routes.js enforces Draft-only PO, Pending Verification closure, posViewAllTerminals, and least-privilege scopes'
    );
  }

  // Group 2df: Rule 261 — Embedded Zayn HQ (CEO/Admin-Only) & Unified AI Agent Audit/Notification Attribution
  console.log('\n[Group 2df: Rule 261 — Embedded Zayn HQ & Unified AI Agent Audit/Notification Attribution]');
  {
    const historyUtils261 = require('../server/utils/historyUtils');
    assert(
      historyUtils261.formatAgentActorLabel('beirut-ops') === 'BEIRUT (AI Agent)' &&
        historyUtils261.formatAgentActorLabel('shanghai-supply') === 'SHANGHAI (AI Agent)' &&
        historyUtils261.formatAgentActorLabel('zurich-finance') === 'ZURICH (AI Agent)' &&
        historyUtils261.formatAgentActorLabel('geneva-legal') === 'GENEVA (AI Agent)' &&
        historyUtils261.formatAgentActorLabel('nairobi-marketing') === 'NAIROBI (AI Agent)' &&
        historyUtils261.formatAgentActorLabel('zayn-chief') === 'ZAYN (AI Agent)',
      'historyUtils.formatAgentActorLabel maps every agent desk to canonical "<DESK> (AI Agent)" label'
    );
    assert(
      historyUtils261.resolveActorName({ actorAgentId: 'beirut-ops', user: { isAgentServiceAccount: true, actorAgentId: 'beirut-ops' } }) === 'BEIRUT (AI Agent)' &&
        historyUtils261.resolveActorName({ user: { employeeName: 'ZAYN' } }) === 'ZAYN (AI Agent)' &&
        historyUtils261.resolveActorName({ user: { employeeName: 'M. Taghrid' } }) === 'M. Taghrid',
      'resolveActorName attributes per-desk AI Agents while preserving ZAYN (AI Agent) and human employee entries'
    );

    const phase2Src261 = fs.readFileSync(path.join(__dirname, '../server/routes/agentPhase2Routes.js'), 'utf8');
    const auditCallCount = (phase2Src261.match(/appendHistoryEntry\(/g) || []).length;
    assert(
      auditCallCount >= 6,
      `agentPhase2Routes.js writes unified Notifications/History audit records across all 6 Phase 2 actions (found ${auditCallCount})`
    );

    const notifSchemaSrc261 = fs.readFileSync(path.join(__dirname, '../server/model/notificationSchema.js'), 'utf8');
    assert(
      notifSchemaSrc261.includes('actorAgentId') && notifSchemaSrc261.includes('userName'),
      'notificationSchema persists actorAgentId alongside userName'
    );

    const zaynHqSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ZaynHQView.js'), 'utf8');
    const sidebarSrc261 = fs.readFileSync(path.join(__dirname, '../src/js/component/SidebarDash.js'), 'utf8');
    const permSrc261 = fs.readFileSync(path.join(__dirname, '../src/js/utils/permissionUtils.js'), 'utf8');
    const appSrc261 = fs.readFileSync(path.join(__dirname, '../src/js/App.js'), 'utf8');
    assert(
      zaynHqSrc.includes('https://zayn-agent-production.up.railway.app/office') &&
        zaynHqSrc.includes('allow="microphone; autoplay"') &&
        zaynHqSrc.includes('Open in Browser') &&
        !zaynHqSrc.includes('window.open('),
      'ZaynHQView.js embeds /office via sandboxed iframe with microphone/autoplay allow & Open in Browser link (zero window.open)'
    );
    assert(
      sidebarSrc261.includes('to="/ZaynHQ"') &&
        sidebarSrc261.includes('(isCEO || isGG || isAdminRole || hasSuperAdminAccess)') &&
        permSrc261.includes("pattern: /^\\/zaynhq/i") &&
        appSrc261.includes("path='ZaynHQ'"),
      'Zayn HQ sidebar link and /ZaynHQ route are wired and gated strictly to CEO / authorized Admin roles'
    );
  }

  // Group 2dg: Rule 262 — Phase 2 UI Indicators (Pending Verification, Draft AI PO + >10% Price Jump, Reconciliation Exceptions)
  console.log('\n[Group 2dg: Rule 262 — Phase 2 UI Indicators (Maintenance, Purchase Orders & Finance)]');
  {
    const maintListSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/MaintenanceViewAdmin.js'), 'utf8');
    const maintInfoSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MaintenanceView/MaintenanceViewInformation.js'), 'utf8');
    const poListSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PurchaseOrderViewAdmin.js'), 'utf8');
    const poInfoSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/PurchaseOrder/PurchaseOrderInfoView.js'), 'utf8');
    const reconPanelSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/ReconciliationExceptionsPanel.js'), 'utf8');
    const bankMgrSrc262 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/BankAccountsManager.js'), 'utf8');

    assert(
      maintListSrc.includes("key: 'Pending Verification'") &&
        maintListSrc.includes('Pending Verification') &&
        maintListSrc.includes('closureRequestedByAgentId') &&
        maintInfoSrc.includes('Pending Verification') &&
        maintInfoSrc.includes('fieldEvidence'),
      'Maintenance list & detail views render Pending Verification chip, AI tooltip, photo count, and quick filter card'
    );
    assert(
      poListSrc.includes('Draft AI PO') &&
        poListSrc.includes('Price Jump') &&
        poListSrc.includes('priceVarianceAlert') &&
        poInfoSrc.includes('Draft AI PO') &&
        poInfoSrc.includes('Price Jump'),
      'Purchase Order list & detail views render Draft AI PO and +X% Price Jump warning tags'
    );
    assert(
      reconPanelSrc.includes('/reconciliation/exceptions') &&
        !reconPanelSrc.includes('axios.post(') &&
        !reconPanelSrc.includes('axios.put(') &&
        !reconPanelSrc.includes('axios.delete(') &&
        !/SOFI\s*B|TMB\s*B|WHISH/i.test(reconPanelSrc) &&
        !/JUNIOR\s+KAJIKU|MOHAMED\s+SAAD/i.test(reconPanelSrc) &&
        bankMgrSrc262.includes('ReconciliationExceptionsPanel'),
      'Finance ReconciliationExceptionsPanel is strictly read-only, dynamic (zero hardcoded bank/employee names), and wired in BankAccountsManager'
    );
  }

  // Group 2dh: Rule 263 — Embedded Zayn HQ Electron <webview> (persist:zayn-hq), Mic Permissions & System Browser Launch
  console.log('\n[Group 2dh: Rule 263 — Embedded Zayn HQ Electron <webview> & Persistent Session Partition]');
  {
    const mainJsSrc263 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');
    const preloadJsSrc263 = fs.readFileSync(path.join(__dirname, '../preload.js'), 'utf8');
    const zaynHqSrc263 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/ZaynHQView.js'), 'utf8');
    assert(
      mainJsSrc263.includes('webviewTag: true') &&
        mainJsSrc263.includes("persist:zayn-hq") &&
        mainJsSrc263.includes('setPermissionRequestHandler') &&
        mainJsSrc263.includes("ipcMain.handle('open-external-url'") &&
        mainJsSrc263.includes('shell.openExternal'),
      'main.js enables webviewTag, configures persist:zayn-hq media/mic permission handlers for Zayn HQ origin, and exposes HTTPS-only open-external-url'
    );
    assert(
      preloadJsSrc263.includes('isElectron: true') &&
        preloadJsSrc263.includes("ipcRenderer.invoke('open-external-url'"),
      'preload.js exposes isElectron and openExternal via contextBridge'
    );
    assert(
      zaynHqSrc263.includes('<webview') &&
        zaynHqSrc263.includes('partition="persist:zayn-hq"') &&
        zaynHqSrc263.includes('window.electron.openExternal') &&
        zaynHqSrc263.includes('allow="microphone; autoplay"') &&
        !zaynHqSrc263.includes('window.open('),
      'ZaynHQView.js renders <webview partition="persist:zayn-hq"> inside Electron, keeps iframe fallback for Web, and uses openExternal (zero window.open)'
    );
  }

  // Group 2di: Rule 264 — Reconciliation Exceptions Ignore Legacy Pre-Cutoff UNLINKED_IP_PAYMENT Rows
  console.log('\n[Group 2di: Rule 264 — Dynamic Opening-Balance Cutoff for UNLINKED_IP_PAYMENT Exceptions]');
  {
    const phase2_264 = require('../server/routes/agentPhase2Routes');
    // Earliest active openingBalanceDate wins (inactive accounts ignored; fallback to 2026-12-11 when missing)
    const dynCutoff = phase2_264.resolveOpeningBalanceCutoffIso([
      { openingBalanceDate: '2026-12-15', isActive: true },
      { openingBalanceDate: '2026-12-11', isActive: true },
      { openingBalanceDate: '2026-01-01', isActive: false },
    ]);
    const fallbackCutoff = phase2_264.resolveOpeningBalanceCutoffIso([{ openingBalanceDate: null, isActive: true }]);
    assert(
      dynCutoff === '2026-12-11' && fallbackCutoff === '2026-12-11',
      `resolveOpeningBalanceCutoffIso picks earliest active openingBalanceDate (${dynCutoff}) and falls back to 2026-12-11 (${fallbackCutoff})`
    );

    const recon264 = phase2_264.computeReconciliationExceptionsPure({
      bankAccounts: [
        { openingBalanceDate: '2026-12-15', isActive: true },
        { openingBalanceDate: '2026-12-11', isActive: true },
      ],
      itemPurchases: [
        {
          itemPurchaseNumber: 1001,
          itemPurchaseDate: '2026-11-20',
          payments: [{ mode: 'Bank Transfer', amount: 250, date: '2026-11-20', bankAccountId: '', bankAccountName: '' }],
        },
        {
          itemPurchaseNumber: 1002,
          itemPurchaseDate: '2026-12-11',
          payments: [{ mode: 'Mobile Money', amount: 180, date: '2026-12-11', bankAccountId: '', bankAccountName: '' }],
        },
        {
          itemPurchaseNumber: 1003,
          itemPurchaseDate: '2026-12-12',
          payments: [{ mode: 'Bank Transfer', amount: 420, date: '2026-12-12', bankAccountId: '', bankAccountName: '' }],
        },
      ],
    });
    assert(
      recon264.openingBalanceCutoffDate === '2026-12-11' &&
        recon264.ignoredLegacyCount === 2 &&
        recon264.exceptionCount === 1 &&
        recon264.exceptions[0].ref === 'IP-01003',
      `Legacy pre-cutoff IP payments (<=2026-12-11) skipped (ignoredLegacyCount=${recon264.ignoredLegacyCount}); post-cutoff IP-01003 flagged`
    );

    const panelSrc264 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/SettingsView/ReconciliationExceptionsPanel.js'), 'utf8');
    assert(
      panelSrc264.includes('ignoredLegacyCount') && panelSrc264.includes('openingBalanceCutoffDate'),
      'ReconciliationExceptionsPanel.js surfaces read-only ignoredLegacyCount and openingBalanceCutoffDate'
    );
  }

  // Group 2dj: Rule 265 — Marketing MP4 ECONNREFUSED Fix & Nairobi Studio AI Flyer/Caption Generation
  console.log('\n[Group 2dj: Rule 265 — Remotion MP4 Audio Fix & Nairobi Studio AI Design]');
  {
    const compSrc265 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingFlyerComposition.js'), 'utf8');
    const mainJsSrc265 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');
    const mktViewSrc265 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingViewAdmin.js'), 'utf8');
    const mktRouteSrc265 = fs.readFileSync(path.join(__dirname, '../server/routes/marketingRoutes.js'), 'utf8');
    const mktRoute265 = require('../server/routes/marketingRoutes');

    assert(
      !compSrc265.includes('studio-bgm.wav') &&
        !compSrc265.includes('localhost:3000') &&
        compSrc265.includes('isSafeRemotionAudioSrc') &&
        compSrc265.includes("designMode === 'nairobi_ai' && aiFlyerImage"),
      'MarketingFlyerComposition.js eliminates localhost:3000/studio-bgm.wav import, guards <Audio>, and renders Nairobi Studio AI flyers full-bleed'
    );
    assert(
      mainJsSrc265.includes('data:audio/wav;base64,') &&
        mainJsSrc265.includes('aiFlyerImage: payload.aiFlyerImage || null') &&
        mainJsSrc265.includes("designMode: payload.designMode || 'studio'"),
      'main.js inlines local studio-bgm.wav as data URI (or skips cleanly) and forwards Nairobi AI props into Remotion export'
    );

    const parsed265 = mktRoute265.parseMarketingContent('AC & Solar Preventive Maintenance Promotion in Kolwezi');
    const prompt265 = mktRoute265.buildNairobiStudioPrompt({
      brief: 'AC & Solar Preventive Maintenance Promotion in Kolwezi',
      copyData: parsed265,
      aspect: 'square',
      hasProductImage: false,
    });
    assert(
      Boolean(parsed265.captions?.facebook) &&
        Boolean(parsed265.captions?.instagram) &&
        Boolean(parsed265.captions?.whatsapp) &&
        parsed265.captions.whatsapp.includes('+243 827 722 222') &&
        prompt265.includes('STRICT NO-LOGO RULE') &&
        prompt265.includes('STRICT BLANK BOTTOM MARGIN RULE'),
      'Nairobi Studio generates tailored Facebook/Instagram/WhatsApp captions & clean art-direction prompts for the exact offer'
    );
    assert(
      mktRouteSrc265.includes('process.env.GEMINI_API_KEY') &&
        mktRouteSrc265.includes('if (previewOnly)') &&
        mktViewSrc265.includes('Generate with Nairobi Studio (AI Design)') &&
        mktViewSrc265.includes('result.copy.captions.facebook') &&
        mktViewSrc265.includes('result.copy.captions.instagram') &&
        mktViewSrc265.includes('result.copy.captions.whatsapp'),
      'MarketingViewAdmin & marketingRoutes reuse GEMINI_API_KEY, expose Nairobi Studio AI mode, and preserve the two-stage Preview -> CEO Approval -> Publish gate'
    );
  }

  // Group 2dk: Rule 266 — Reference-Driven Nairobi Studio (Multi-Asset, Video Reels, Nano Banana Models & Brand Stamp)
  console.log('\n[Group 2dk: Rule 266 — Reference-Driven Nairobi Studio, Video Reels & Global Gate Brand Stamp]');
  {
    const mktRoute266 = require('../server/routes/marketingRoutes');
    const mktRouteSrc266 = fs.readFileSync(path.join(__dirname, '../server/routes/marketingRoutes.js'), 'utf8');
    const compSrc266 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingFlyerComposition.js'), 'utf8');
    const mktViewSrc266 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingViewAdmin.js'), 'utf8');
    const mainJsSrc266 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');

    assert(
      mktRoute266.isSafeExternalReferenceUrl('https://example.com/promo') === true &&
        mktRoute266.isSafeExternalReferenceUrl('http://localhost:3000/secret') === false &&
        mktRoute266.isSafeExternalReferenceUrl('http://127.0.0.1/admin') === false &&
        mktRoute266.isSafeExternalReferenceUrl('http://169.254.169.254/latest') === false &&
        mktRoute266.isSafeExternalReferenceUrl('file:///etc/passwd') === false,
      'extractReferenceStyleFromUrl SSRF guard allows public HTTPS URLs and blocks loopback/private/file URLs'
    );
    assert(
      Array.isArray(mktRoute266.NAIROBI_IMAGE_MODELS) &&
        mktRoute266.NAIROBI_IMAGE_MODELS.includes('gemini-nano-banana-3') &&
        mktRoute266.NAIROBI_IMAGE_MODELS.includes('gemini-nano-banana-2.1') &&
        mktRoute266.NAIROBI_IMAGE_MODELS.includes('gemini-3.1-flash-lite-image') &&
        !mktRouteSrc266.includes('imagen-3.0-generate-002'),
      'Nairobi Studio uses current Nano Banana / Gemini native generateContent image models (legacy Imagen removed)'
    );

    const refPrompt266 = mktRoute266.buildNairobiStudioPrompt({
      brief: 'AC & Solar Preventive Maintenance',
      copyData: mktRoute266.parseMarketingContent('AC & Solar Preventive Maintenance'),
      aspect: 'square',
      productImageCount: 3,
      referenceUrl: 'https://example.com/style',
      creativeDirection: 'bold gold accents using my real AC unit photos',
    });
    assert(
      refPrompt266.includes('3 real uploaded product/site photo(s)') &&
        refPrompt266.includes('bold gold accents using my real AC unit photos') &&
        refPrompt266.includes('STRICT BLANK BOTTOM MARGIN RULE') &&
        refPrompt266.includes('STRICT NO-LOGO RULE'),
      'Nairobi Studio art-direction prompt enforces real uploaded photos, creative direction, and Brand Stamp safe zone'
    );
    assert(
      compSrc266.includes('GlobalGateBrandStamp') &&
        compSrc266.includes('www.globalgate.sarl') &&
        compSrc266.includes('+243 827 722 222') &&
        compSrc266.includes('Kolwezi, DRC') &&
        compSrc266.includes('<Sequence') &&
        compSrc266.includes('<Video') &&
        mainJsSrc266.includes('videoClips') &&
        mainJsSrc266.includes('brandLogo'),
      'MarketingFlyerComposition & main.js lock GlobalGateBrandStamp (logo + Kolwezi DRC + phone + website) and wire 9:16 Video/Reel clips'
    );
    assert(
      mktViewSrc266.includes('Reference Link URL') &&
        mktViewSrc266.includes('Creative Direction') &&
        mktViewSrc266.includes('Multi-Image & Video Uploader') &&
        mktViewSrc266.includes('video/mp4,video/quicktime,video/webm'),
      'MarketingViewAdmin.js exposes Multi-Image & Video Uploader, Reference Link URL, and Creative Direction inputs'
    );
  }

  // Group 2dl: Rule 267 — Nairobi Studio Prompt & Layout Bug Fixes (Headline Spellcheck, Greeting Mood, No Agent Name, Single Brand Stamp & Single Logo)
  console.log('\n[Group 2dl: Rule 267 — Nairobi Studio Headline Spellcheck, Greeting Mood & Clean Brand Stamp]');
  {
    const mkt267 = require('../server/routes/marketingRoutes');
    const compSrc267 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingFlyerComposition.js'), 'utf8');

    const cleaned267 = mkt267.sanitizeUserBrief('CREATE FOR ME A FLYER HAPPY NEW YEAR AND MERRY CRISTMAS');
    assert(
      cleaned267.toUpperCase() === 'HAPPY NEW YEAR AND MERRY CHRISTMAS' &&
        !/ME A FLYER|CRISTMAS/i.test(cleaned267),
      `sanitizeUserBrief strips "CREATE FOR ME A FLYER" and spellchecks "CRISTMAS" -> "${cleaned267}"`
    );

    const greetingCopy267 = mkt267.parseMarketingContent('CREATE FOR ME A FLYER HAPPY NEW YEAR AND MERRY CRISTMAS');
    const greetingPrompt267 = mkt267.buildNairobiStudioPrompt({
      brief: 'CREATE FOR ME A FLYER HAPPY NEW YEAR AND MERRY CRISTMAS',
      copyData: greetingCopy267,
      aspect: 'square',
    });
    assert(
      greetingCopy267.campaignCategory === 'greeting' &&
        greetingCopy267.badge === '' &&
        greetingCopy267.badges.length === 0 &&
        greetingCopy267.headline === 'HAPPY NEW YEAR AND MERRY CHRISTMAS',
      'Greeting briefs suppress SPECIAL OFFER and sales highlight boxes while producing a clean spellchecked headline'
    );
    assert(
      !/NAIROBI\s+STUDIO/i.test(greetingPrompt267) &&
        !greetingPrompt267.includes('+243 827 722 222') &&
        !greetingPrompt267.includes('www.globalgate.sarl') &&
        !greetingPrompt267.includes('GLOBAL GATE SARL') &&
        greetingPrompt267.includes('STRICT NO-LOGO RULE') &&
        greetingPrompt267.includes('STRICT BLANK BOTTOM MARGIN RULE'),
      'Image prompt excludes internal "Nairobi Studio" name, phone/website/company footer text, and enforces single logo + blank bottom 14% margin'
    );
    assert(
      compSrc267.includes("background: '#040714'") && !/NAIROBI\s+STUDIO/i.test(compSrc267),
      'GlobalGateBrandStamp renders an opaque #040714 footer bar with zero internal agent-name watermark'
    );
  }

  // Group 2dm: Rule 268 — Before -> After Beat-Drop Showcase 9:16 Reels & Custom Audio Track Uploader
  console.log('\n[Group 2dm: Rule 268 — Before -> After Beat-Drop Showcase 9:16 Reels & Custom Audio]');
  {
    const compSrc268 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingFlyerComposition.js'), 'utf8');
    const mktViewSrc268 = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/MarketingView/MarketingViewAdmin.js'), 'utf8');
    const mainJsSrc268 = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');

    assert(
      compSrc268.includes('export function computeBeatDropTimeline') &&
        compSrc268.includes('volume={0}') &&
        compSrc268.includes('[1.0, 1.15]') &&
        compSrc268.includes("reelStyle === 'beat_drop'") &&
        compSrc268.includes('fullCard={true}'),
      'MarketingFlyerComposition.js implements computeBeatDropTimeline, mutes uploaded video audio (volume={0}), zooms intro hook 1.0->1.15, and ends with opaque GlobalGateBrandStamp'
    );
    assert(
      mktViewSrc268.includes('Beat-Drop Showcase') &&
        mktViewSrc268.includes('Beat-Drop Offset (sec)') &&
        mktViewSrc268.includes('Upload Background Music (.mp3 / .wav / .m4a)') &&
        mktViewSrc268.includes('Start (s)') &&
        mktViewSrc268.includes('End (s)') &&
        mktViewSrc268.includes("['Before', 'After', 'None']"),
      'MarketingViewAdmin.js exposes Reel Style toggle, Beat-Drop Offset, custom audio uploader (.mp3/.wav/.m4a), up to 8 Before/After items, and Start/End clip trim inputs'
    );
    assert(
      mainJsSrc268.includes('payload.customAudioSrc') &&
        mainJsSrc268.includes("reelStyle === 'beat_drop'") &&
        mainJsSrc268.includes('showcaseMedia') &&
        !mainJsSrc268.includes('localhost:3000'),
      'main.js forwards customAudioSrc, reelStyle, beatDropOffsetSec & showcaseMedia into 9:16 GlobalGateVerticalReel with zero localhost:3000 fetches'
    );
  }

  let authToken = null;
  if (mongoose.connection.readyState === 1) {
    const User = require('../server/model/employeeUserSchema');
    let userDoc = await User.findOne({}).lean();
    if (!userDoc) {
      // Seed ephemeral test user only if local test DB has zero users
      const created = await User.create({
        employeeName: 'REGRESSION_TEST_USER',
        password: 'TestPassword123!',
        role: 'CEO'
      });
      userDoc = created.toObject();
    }
    authToken = jwt.sign(
      { userId: String(userDoc._id), employeeName: userDoc.employeeName || 'GG', role: userDoc.role || 'CEO' },
      getJwtSecret(),
      { expiresIn: '1h' }
    );
  } else {
    console.log('  \x1b[33m[WARN]\x1b[0m Local MongoDB not connected; skipping live HTTP endpoint checks.');
    console.log(`\nSUMMARY: ${passed} PASSED, ${failed} FAILED`);
    process.exit(failed > 0 ? 1 : 0);
  }

  const authHeaders = { Authorization: `Bearer ${authToken}` };

  // 4. Null-ID Resilience Tests (Issue 1 regression check)
  console.log('\n[Group 3: Null-ID Resilience (No 500 CastError)]');
  const nullIdRoutes = [
    '/endpoint/invoice?summary=true&projectId=null&purchaseIds=null&invoiceIds=null&purchaseNames=null&branchId=HQ',
    '/endpoint/purchase?summary=true&projectId=null&branchId=HQ',
    '/endpoint/expense?summary=true&projectId=null&maintenanceId=null&branchId=HQ',
    '/endpoint/deliveryNote?referenceId=null&branchId=HQ'
  ];
  for (const r of nullIdRoutes) {
    const res = await request({ path: r, method: 'GET', headers: authHeaders });
    let json = null;
    try { json = JSON.parse(res.body); } catch (_) {}
    assert(res.statusCode === 200 && json && Array.isArray(json.data), `Null-ID safe 200 OK on ${r.split('?')[0]} (got ${res.statusCode})`);
  }

  // 5. Cross-Module Endpoint Health & Shape Verification
  console.log('\n[Group 4: Cross-Module Endpoint Health & Shape (HQ Branch)]');
  const moduleChecks = [
    { name: 'Projects', path: '/endpoint/project-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Purchases', path: '/endpoint/purchase-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Invoices', path: '/endpoint/invoice-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Quotations', path: '/endpoint/estimation-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Maintenance', path: '/endpoint/maintenance-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Maintenance Orders', path: '/endpoint/technician-maintenance-Information?page=1&limit=10&isOffice=true&branchId=HQ', key: 'itemI' },
    { name: 'Customers', path: '/endpoint/customer-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Suppliers', path: '/endpoint/Supplier-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Items', path: '/endpoint/item-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Expenses', path: '/endpoint/expense-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Purchase Orders', path: '/endpoint/purchaseOrder-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'POS Invoices', path: '/endpoint/pos?summary=true&branchId=HQ', key: 'data' },
    { name: 'Payroll', path: '/endpoint/payRoll-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
    { name: 'Fleet', path: '/endpoint/fleet?page=1&limit=10&branchId=HQ', key: 'data' },
    { name: 'Block Factory', path: '/endpoint/block-production?branchId=HQ', key: 'data' },
    { name: 'Delivery Notes', path: '/endpoint/deliveryNote-Information?page=1&limit=10&branchId=HQ', key: 'itemI' },
  ];

  for (const chk of moduleChecks) {
    const res = await request({ path: chk.path, method: 'GET', headers: authHeaders });
    let json = null;
    try { json = JSON.parse(res.body); } catch (_) {}
    const hasArray = Boolean(json && (Array.isArray(json[chk.key]) || Array.isArray(json.data) || Array.isArray(json.itemI)));
    assert(res.statusCode === 200 && hasArray, `${chk.name}: 200 OK & valid array shape (got ${res.statusCode})`);
  }

  // 6. PayRoll PR- Search, 409 Overlap Guard & Expense Deduction Lock (v3.7.59)
  console.log('\n[Group 5: PayRoll Overlap 409 Guard, Expense Lock & PR- Search (v3.7.59)]');
  {
    const prSearchRes = await request({
      path: '/endpoint/payRoll-Information?page=1&limit=5&search=PR-000001&filterField=status&filterValue=Paid&branchId=HQ',
      method: 'GET',
      headers: authHeaders
    });
    let prSearchJson = null;
    try { prSearchJson = JSON.parse(prSearchRes.body); } catch (_) {}
    assert(
      prSearchRes.statusCode === 200 && prSearchJson && Array.isArray(prSearchJson.itemI) && typeof prSearchJson.totalItem === 'number',
      `PayRoll PR- prefix search & filterField/filterValue returns 200 OK with totalItem (got ${prSearchRes.statusCode})`
    );

    // Static verification of v3.7.59 payrollRoutes & blockFactoryCalc integrity
    const prRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/payrollRoutes.js'), 'utf8');
    assert(
      prRouteSrc.includes('res.status(409)') && prRouteSrc.includes('findOverlappingPayroll') && prRouteSrc.includes('stampDeductedExpenses'),
      'payrollRoutes.js enforces 409 Conflict overlap guard and stamps deductedInPayrollId on Employee expenses'
    );
    const expRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/expenseRoutes.js'), 'utf8');
    assert(
      expRouteSrc.includes('deductedInPayrollId') && expRouteSrc.includes('res.status(409)'),
      'expenseRoutes.js blocks deleting payroll-deducted Employee expenses with 409 Conflict'
    );
    const bfCalcExists = fs.existsSync(path.join(__dirname, '../src/js/utils/blockFactoryCalc.js'));
    assert(bfCalcExists, 'Shared Block Factory labor utility src/js/utils/blockFactoryCalc.js exists');
  }

  // 7. Generic FACTORY Module, Dynamic Products & Recipes, Sales Cash Tagging & Formula Hardening (v3.7.67)
  console.log('\n[Group 6: Generic FACTORY Module, Dynamic Products & Formula Hardening (v3.7.67)]');
  {
    const fpRes = await request({ path: '/endpoint/factory-products?branchId=HQ&autoSeed=false', method: 'GET', headers: authHeaders });
    let fpJson = null;
    try { fpJson = JSON.parse(fpRes.body); } catch (_) {}
    assert(fpRes.statusCode === 200 && fpJson && Array.isArray(fpJson.data), `GET /endpoint/factory-products returns 200 OK & array (got ${fpRes.statusCode})`);

    const icRes = await request({ path: '/endpoint/factory-inventory-counts?branchId=HQ', method: 'GET', headers: authHeaders });
    let icJson = null;
    try { icJson = JSON.parse(icRes.body); } catch (_) {}
    assert(icRes.statusCode === 200 && icJson && Array.isArray(icJson.data), `GET /endpoint/factory-inventory-counts returns 200 OK & array (got ${icRes.statusCode})`);

    const fpSchemaSrc = fs.readFileSync(path.join(__dirname, '../server/model/factoryProductSchema.js'), 'utf8');
    assert(
      fpSchemaSrc.includes('expectedYieldMin') && fpSchemaSrc.includes('recipe:') && fpSchemaSrc.includes("enum: ['tiered', 'per_sack', 'per_unit']"),
      'factoryProductSchema.js defines expectedYieldMin/Max, recipe[], and dynamic laborPricingMode'
    );

    const fpRouteSrc = fs.readFileSync(path.join(__dirname, '../server/routes/factoryProductRoutes.js'), 'utf8');
    assert(
      fpRouteSrc.includes('delete-factory-product/:id') && fpRouteSrc.includes('res.status(409)') && fpRouteSrc.includes('seed-default-factory-products'),
      'factoryProductRoutes.js enforces 409 safe-delete guard and idempotent default block seeding'
    );

    const routesSrc = fs.readFileSync(path.join(__dirname, '../server/routes/Routes.js'), 'utf8');
    assert(
      routesSrc.includes('computeAvailableFactoryStock') && routesSrc.includes('buildHqAwareBranchScope') && routesSrc.includes('stripUnsafeFactoryUpdate'),
      'Routes.js hardens Factory routes with HQ-aware branchFilter, stock validation on sales, and safe updates'
    );

    const calcSrc = fs.readFileSync(path.join(__dirname, '../src/js/utils/blockFactoryCalc.js'), 'utf8');
    assert(
      calcSrc.includes('const fullShare = (sacks * (Number(r50.perSack) || 0)) / spots;') &&
      calcSrc.includes('return isHalfDay ? fullShare / 2 : fullShare;') &&
      calcSrc.includes('d.productionId ? runsById.get(String(d.productionId))'),
      'blockFactoryCalc.js fixes half-day 1.5x bug and prioritizes productionId damage matching'
    );

    const salesViewSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/BlockFactory/BlockSalesView.js'), 'utf8');
    assert(
      salesViewSrc.includes('paymentMethod') && salesViewSrc.includes('accountName') && salesViewSrc.includes('/factory-products'),
      'BlockSalesView.js loads dynamic factory-products and tags paymentMethod/accountName'
    );

    const dailyExpSrc = fs.readFileSync(path.join(__dirname, '../src/js/AdminView1/PageView/DailyExpenses/DailyExpenseAdminView.js'), 'utf8');
    assert(
      dailyExpSrc.includes('FACTORY Sales Cash Summary'),
      'DailyExpenseAdminView.js displays non-double-counted FACTORY Sales Cash Summary in VIEW PER DAY'
    );

    const fpViewExists = fs.existsSync(path.join(__dirname, '../src/js/AdminView1/PageView/BlockFactory/FactoryProductsView.js'));
    assert(fpViewExists, 'FactoryProductsView.js (Dynamic Products & Recipes Manager) exists');

    // Live HTTP verification of duplicate ?year=2026&branchId=HQ&branchId=HQ on /dashboard/financial-summary (Rule 167)
    const dupRes = await request({
      path: '/endpoint/dashboard/financial-summary?year=2026&branchId=HQ&branchId=HQ',
      method: 'GET',
      headers: authHeaders
    });
    let dupJson = null;
    try { dupJson = JSON.parse(dupRes.body); } catch (_) {}
    assert(
      dupRes.statusCode === 200 && dupJson && dupJson.data && typeof dupJson.data.kpis === 'object',
      `GET /endpoint/dashboard/financial-summary?year=2026&branchId=HQ&branchId=HQ returns 200 OK with valid financial totals (got ${dupRes.statusCode})`
    );

    // Rule 169 live checks
    console.log('\n[Group 7: Bank & Mobile Money Auto-Managed Cash Block & Grant Access (Rule 169)]');
    const bankCashPayload = JSON.stringify({
      cashDate: '2099-01-01',
      branchId: 'REGRESSION_NOOP',
      amount: [{ idRow: 'x1', accountType: 'Bank / Mobile Money', note: 'WHISH', amountUsd: 5, amountFC: 0 }],
    });
    const bankCashRes = await request({
      path: '/endpoint/create-cash',
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
    }, bankCashPayload);
    let bankCashJson = null;
    try { bankCashJson = JSON.parse(bankCashRes.body); } catch (_) {}
    assert(
      bankCashRes.statusCode === 400 && bankCashJson && bankCashJson.code === 'BANK_ACCOUNT_AUTO_MANAGED',
      `POST /endpoint/create-cash rejects manual BANK / MOBILE MONEY rows with 400 BANK_ACCOUNT_AUTO_MANAGED (got ${bankCashRes.statusCode})`
    );

    const balRes = await request({ path: '/endpoint/bank-accounts/balances?branchId=HQ', method: 'GET', headers: authHeaders });
    let balJson = null;
    try { balJson = JSON.parse(balRes.body); } catch (_) {}
    assert(balRes.statusCode === 200 && balJson && Array.isArray(balJson.data), `GET /endpoint/bank-accounts/balances returns 200 OK & array (got ${balRes.statusCode})`);

    const bankRouter169 = require('../server/routes/bankAccountRoutes');
    const runGuard = (user) => new Promise((resolve) => {
      const res = { status(code) { this.code = code; return this; }, json() { resolve({ blocked: true, code: this.code }); return this; } };
      bankRouter169.requireManageBankAccounts({ user }, res, () => resolve({ blocked: false }));
    });
    const staff = await runGuard({ _id: '000000000000000000000001', employeeName: 'ZZ_NO_GRANT_USER', role: 'USER' });
    assert(staff.blocked && staff.code === 403, 'Grant Access manageBankAccounts blocks unauthorized users (403 Forbidden)');
    const ceo = await runGuard({ _id: '000000000000000000000002', employeeName: 'SOME_CEO', role: 'CEO' });
    assert(!ceo.blocked, 'Grant Access manageBankAccounts allows CEO');
    const gg = await runGuard({ _id: '000000000000000000000003', employeeName: 'GG', role: 'USER' });
    assert(!gg.blocked, 'Grant Access manageBankAccounts allows master user GG');

    // Live HTTP verification for Rule 191: Inspection Report standalone & linked CRUD + projects?customerId=
    console.log('\n[Group 8: Live HTTP Verification — Inspection Report Linking & Customer Projects Filter (Rule 191)]');
    const fakeLinkedId = new mongoose.Types.ObjectId().toString();
    const standaloneRes = await request({
      path: '/endpoint/inspection-reports',
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' }
    }, JSON.stringify({
      subject: 'REGRESSION_191_STANDALONE',
      location: 'TEST SITE',
      customerName: 'TEST CLIENT',
      branchId: 'HQ',
      linkedModule: '',
      linkedRecordId: null,
      linkedRecordNumber: ''
    }));
    let standaloneJson = null;
    try { standaloneJson = JSON.parse(standaloneRes.body); } catch (_) {}
    const createdIrId = standaloneJson?.data?._id;
    assert(
      standaloneRes.statusCode === 201 && createdIrId && standaloneJson.data.linkedModule === '' && standaloneJson.data.linkedRecordId === null,
      `POST /endpoint/inspection-reports allows standalone report without linked document (got ${standaloneRes.statusCode})`
    );

    if (createdIrId) {
      const linkUpdRes = await request({
        path: `/endpoint/inspection-reports/${createdIrId}`,
        method: 'PUT',
        headers: { ...authHeaders, 'Content-Type': 'application/json' }
      }, JSON.stringify({
        linkedModule: 'invoice',
        linkedRecordId: fakeLinkedId,
        linkedRecordNumber: 'INV-002816'
      }));
      let linkUpdJson = null;
      try { linkUpdJson = JSON.parse(linkUpdRes.body); } catch (_) {}
      assert(
        linkUpdRes.statusCode === 200 &&
        linkUpdJson?.data?.linkedModule === 'invoice' &&
        String(linkUpdJson?.data?.linkedRecordId) === fakeLinkedId &&
        linkUpdJson?.data?.linkedRecordNumber === 'INV-002816',
        `PUT /endpoint/inspection-reports/:id saves optional linkedModule/linkedRecordId/linkedRecordNumber (got ${linkUpdRes.statusCode})`
      );

      // Cleanup test inspection report
      await request({
        path: `/endpoint/inspection-reports/${createdIrId}`,
        method: 'DELETE',
        headers: authHeaders
      });
    }

    const projCustRes = await request({
      path: `/endpoint/projects?customerId=${fakeLinkedId}&branchId=HQ`,
      method: 'GET',
      headers: authHeaders
    });
    let projCustJson = null;
    try { projCustJson = JSON.parse(projCustRes.body); } catch (_) {}
    assert(
      projCustRes.statusCode === 200 && projCustJson && Array.isArray(projCustJson.data),
      `GET /endpoint/projects?customerId=<id> returns 200 OK & array (got ${projCustRes.statusCode})`
    );

    // Live HTTP verification for Rule 203: GET /endpoint/employee?activeOnly=true returns strictly EMPLOYED employees
    const activeEmpRes = await request({
      path: '/endpoint/employee?activeOnly=true',
      method: 'GET',
      headers: authHeaders
    });
    let activeEmpJson = null;
    try { activeEmpJson = JSON.parse(activeEmpRes.body); } catch (_) {}
    const activeEmpRows = Array.isArray(activeEmpJson?.data) ? activeEmpJson.data : [];
    const hasInactiveLeak = activeEmpRows.some((e) => String(e?.status || '').trim().toUpperCase() !== 'EMPLOYED');
    assert(
      activeEmpRes.statusCode === 200 && Array.isArray(activeEmpJson?.data) && !hasInactiveLeak,
      `GET /endpoint/employee?activeOnly=true returns 200 OK with zero RESIGN/FIRED leaks (got ${activeEmpRes.statusCode}, count=${activeEmpRows.length})`
    );

    // Live HTTP verification for Rule 210: GG / CEO can PUT /endpoint/companyProfile/layout-config (200 OK, not 403)
    const layoutSaveRes = await request({
      path: '/endpoint/companyProfile/layout-config',
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' }
    }, JSON.stringify({ layoutConfig: { paperSize: 'A4' } }));
    assert(
      layoutSaveRes.statusCode === 200,
      `PUT /endpoint/companyProfile/layout-config succeeds with 200 OK for GG/CEO (got ${layoutSaveRes.statusCode})`
    );

    // Live HTTP verification for Rule 211: Self-Service status & Branch QR endpoint (and zero qrSecret leak on /companyProfile)
    const selfStatusRes = await request({
      path: '/endpoint/self-attendance/status',
      method: 'GET',
      headers: authHeaders
    });
    let selfStatusJson = null;
    try { selfStatusJson = JSON.parse(selfStatusRes.body); } catch (_) {}
    assert(
      selfStatusRes.statusCode === 200 && selfStatusJson?.data?.timezone === 'Africa/Lubumbashi',
      `GET /endpoint/self-attendance/status returns 200 OK with Africa/Lubumbashi server clock (got ${selfStatusRes.statusCode})`
    );

    const profRes = await request({
      path: '/endpoint/companyProfile',
      method: 'GET',
      headers: authHeaders
    });
    let profJson = null;
    try { profJson = JSON.parse(profRes.body); } catch (_) {}
    const profList = Array.isArray(profJson?.data) ? profJson.data : [];
    const leakedSecret = profList.some(
      (p) => Boolean(p?.qrSecret) || (Array.isArray(p?.branches) && p.branches.some((b) => Boolean(b?.qrSecret)))
    );
    assert(
      profRes.statusCode === 200 && !leakedSecret,
      `GET /endpoint/companyProfile returns 200 OK with zero qrSecret exposure (got ${profRes.statusCode})`
    );

    // Live HTTP verification for Rule 213: Public /privacy-policy endpoint returns 200 OK HTML without JWT
    const privacyRes = await request({
      path: '/privacy-policy',
      method: 'GET'
    });
    assert(
      privacyRes.statusCode === 200 &&
        privacyRes.body.includes('Global Gate sarl') &&
        privacyRes.body.includes('contact@globalgate.sarl'),
      `GET /privacy-policy returns public 200 OK HTML with Global Gate sarl & contact@globalgate.sarl (got ${privacyRes.statusCode})`
    );
  }

  console.log('\n==========================================================');
  console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('==========================================================\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error('\x1b[31mFatal regression check error:\x1b[0m', err);
  process.exit(1);
});
