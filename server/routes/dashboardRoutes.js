const express = require('express');
const router = express.Router();

const invoiceSchema = require('../model/invoiceSchema');
const posSchema = require('../model/posSchema');
const paymentSchema = require('../model/paymentSchema');
const expenseSchema = require('../model/ExpenseSchema');
const itemPurchaseSchema = require('../model/itemPurchaseSchema');
const payRollSchema = require('../model/payRollSchema');
const customerSchema = require('../model/Model');
const rateSchema = require('../model/rateSchema');
const itemSchema = require('../model/itemSchema');
const {
  buildServiceItemIdSet,
  classifyLineItem,
  computeLineCogsUSD,
  computeLineRevenueUSD
} = require('../utils/cogsUtils');
const { getAuthorizedBranchFilter, normalizeBranchParam } = require('../Middleware/auth');

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const EXCLUDED_INVOICE_STATUSES = new Set([
  'draft', 'decline', 'void', 'voided', 'free of charge', 'cancelled', 'canceled'
]);

const ACTIVE_POS_STATUSES = new Set([
  'paid', 'partially-paid', 'partially_paid', 'partially-refunded', 'partially_refunded'
]);

const EXCLUDED_PURCHASE_STATUSES = new Set([
  'void', 'voided', 'cancelled', 'canceled', 'draft'
]);

function safeNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function round2(v) {
  return Math.round((safeNum(v) + Number.EPSILON) * 100) / 100;
}

function parseDate(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

function parseYear(rawYear) {
  if (rawYear !== undefined && rawYear !== null) {
    const s = String(rawYear).trim().toUpperCase();
    if (s === 'ALL') return 'ALL';
  }
  const y = parseInt(rawYear, 10);
  if (Number.isFinite(y) && y >= 2000 && y <= 2100) return y;
  return new Date().getFullYear();
}

function matchesTargetYear(dateObj, year) {
  if (!dateObj) return false;
  if (year === 'ALL') return true;
  return dateObj.getFullYear() === year;
}

function parseMonthIndex(rawMonth) {
  if (rawMonth === undefined || rawMonth === null || rawMonth === '') return -1;
  const s = String(rawMonth).trim().toLowerCase();
  const fullIdx = MONTH_NAMES.findIndex(m => m.toLowerCase() === s);
  if (fullIdx !== -1) return fullIdx;
  const shortIdx = MONTH_SHORT.findIndex(m => m.toLowerCase() === s);
  if (shortIdx !== -1) return shortIdx;
  const num = parseInt(s, 10);
  if (Number.isFinite(num) && num >= 1 && num <= 12) return num - 1;
  return -1;
}

function buildBranchFilter(rawBranchId) {
  const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
  if (!branchId || branchId === 'ALL' || branchId === 'null' || branchId === 'undefined') {
    return {};
  }
  const clean = String(branchId).trim();
  if (clean === 'HQ') {
    return {
      $or: [
        { branchId: 'HQ' },
        { branchId: { $exists: false } },
        { branchId: null },
        { branchId: '' }
      ]
    };
  }
  return { branchId: clean };
}

function resolveRate(docRate, fallbackRate) {
  const r = safeNum(docRate);
  if (r > 0) return r;
  const fb = safeNum(fallbackRate);
  if (fb > 0) return fb;
  return 2800;
}

function hasTvaFlag(item) {
  return Boolean(
    item && (item.CheckTvA || item.checkTvA || item.CheckTva || item.hasTVA || item.tva || item.TVA)
  );
}

function resolveExplicitTax(item) {
  if (!item) return 0;
  return safeNum(
    item.tax || item.taxUSD || item.taxUSd || item.taxAmount || item.vatAmount || item.TvaAmount || 0
  );
}

function resolveVatInclusive(item, grossUSD) {
  const explicit = resolveExplicitTax(item);
  if (explicit > 0) return explicit;
  if (hasTvaFlag(item) && grossUSD > 0) {
    return grossUSD * (16 / 116);
  }
  return 0;
}

function resolveCustomerName(c) {
  if (!c) return 'Unknown Customer';
  if (typeof c === 'string') return c.trim() || 'Unknown Customer';
  return (c.Customer || c.customerName || c.customerFullName || c.companyName || c.name || 'Unknown Customer').toString().trim();
}

function resolveCategoryName(cat) {
  if (!cat) return 'General';
  if (typeof cat === 'string') return cat.trim() || 'General';
  return (cat.expensesCategory || cat.name || 'General').toString().trim();
}

function resolveItemPurchaseTotalUSD(ip, branchRate) {
  if (!ip) return 0;
  if (ip.totalUSD !== undefined && ip.totalUSD !== null && ip.totalUSD !== '') {
    const usd = safeNum(ip.totalUSD);
    if (usd > 0) return usd;
  }
  const total = safeNum(ip.total);
  if (total > 0) return total;
  const fc = safeNum(ip.totalFC);
  if (fc > 0) return fc / resolveRate(ip.rate, branchRate);
  return 0;
}

function resolveItemPurchasePaymentUSD(p, branchRate) {
  if (!p) return 0;
  const explicitUSD = safeNum(p.totalUSD);
  if (explicitUSD > 0) return explicitUSD;
  const usdPart = safeNum(p.amount);
  const fcPart = safeNum(p.amountFC);
  if (fcPart > 0) {
    return usdPart + (fcPart / resolveRate(p.rate, branchRate));
  }
  return usdPart;
}

function createZeroMonths() {
  return new Array(12).fill(0);
}

function computePosCogsUSD(pos, fallbackRate) {
  const safeRate = resolveRate(pos?.rate, fallbackRate);
  const items = Array.isArray(pos?.items) ? pos.items : [];
  const totalCostFC = items.reduce((sum, it) => {
    const netQty = Math.max(0, safeNum(it?.itemQty) - safeNum(it?.refundedQty));
    return sum + (netQty * Math.max(0, safeNum(it?.itemCost)));
  }, 0);
  return totalCostFC / safeRate;
}

function finalizeMonthlySeries(arr) {
  const monthly = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(arr[idx])
  }));
  const annual = round2(monthly.reduce((s, m) => s + m.total, 0));
  return { monthly, annual };
}

async function resolveBranchExchangeRate(rawBranchId) {
  try {
    const rates = await rateSchema.find({}).lean();
    if (!rates || rates.length === 0) return 2800;
    const cleanBranch = (!rawBranchId || rawBranchId === 'ALL') ? 'HQ' : String(rawBranchId).trim();
    const match = rates.find(r => r.branchId === cleanBranch) || rates.find(r => r.branchId === 'HQ') || rates[0];
    return resolveRate(match?.rate, 2800);
  } catch (e) {
    return 2800;
  }
}

function resolveAuthorizedBranchFilter(req, rawBranchId) {
  const cleanRaw = normalizeBranchParam(rawBranchId);
  const authFilter = getAuthorizedBranchFilter(req, cleanRaw);
  if (authFilter && authFilter.branchId === 'HQ') {
    return {
      branchFilter: { $or: [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }, { branchId: '' }] },
      resolvedBranchId: 'HQ'
    };
  }
  if (authFilter && typeof authFilter.branchId === 'string') {
    return { branchFilter: authFilter, resolvedBranchId: authFilter.branchId };
  }
  if (authFilter && authFilter.branchId && Array.isArray(authFilter.branchId.$in)) {
    const list = authFilter.branchId.$in;
    if (list.includes('HQ')) {
      return {
        branchFilter: { $or: [{ branchId: { $in: list } }, { branchId: { $exists: false } }, { branchId: null }, { branchId: '' }] },
        resolvedBranchId: list[0] || 'HQ'
      };
    }
    return { branchFilter: authFilter, resolvedBranchId: list[0] || 'ALL' };
  }
  return { branchFilter: buildBranchFilter(cleanRaw), resolvedBranchId: cleanRaw || 'ALL' };
}

function isPayrollAdvanceOrDeductionExpense(exp) {
  if (!exp) return false;
  const acct = String(exp.accountName || '').trim().toUpperCase();
  if (acct !== 'EMPLOYEE') return false;
  const cat = resolveCategoryName(exp.expenseCategory).toUpperCase();
  if (!cat) return false;
  return (
    cat.includes('ADVANCED') || cat.includes('ACCOMPTE') || cat.includes('AVANCE') ||
    cat.includes('DEDUCTION') ||
    cat.includes('LOAN') || cat.includes('PRET') ||
    cat.includes('ITEM LOST') || cat.includes('LOST') || cat.includes('PERDU') ||
    cat.includes('FOOD') || cat.includes('NOURRITURE') ||
    cat.includes('TRANSPORT') ||
    cat.includes('BONUS') || cat.includes('PRIME') || cat.includes('RECOMPENSE')
  );
}

function computeGrossPayrollUSD(pr, branchRate) {
  const effRate = resolveRate(pr?.rate, branchRate);
  const totalPaidFC = safeNum(pr?.totalPaid);
  const grossEarnedFC = totalPaidFC > 0
    ? totalPaidFC
    : Math.max(0, safeNum(pr?.totalActualEarning) + safeNum(pr?.bonus));
  if (grossEarnedFC > 0 && effRate > 0) {
    return round2(grossEarnedFC / effRate);
  }
  const netUSD = safeNum(pr?.totalPaidDollars);
  if (netUSD > 0) return round2(netUSD);
  const netFC = safeNum(pr?.totalNet);
  return (netFC > 0 && effRate > 0) ? round2(netFC / effRate) : 0;
}

async function computeFinancialModel(year, rawBranchId, overrideBranchFilter = null) {
  const branchFilter = overrideBranchFilter || buildBranchFilter(rawBranchId);
  const branchRate = await resolveBranchExchangeRate(rawBranchId);

  const [invoices, posDocs, payments, expenses, itemPurchases, payRolls, customers, storeItems] = await Promise.all([
    invoiceSchema.find(branchFilter, {
      invoiceNumber: 1, invoiceName: 1, invoiceDate: 1, invoiceDueDate: 1, invoiceSubject: 1,
      status: 1, totalInvoice: 1, total: 1, subTotal: 1, balanceDue: 1, tax: 1, CheckTvA: 1,
      customerName: 1, items: 1, branchId: 1
    }).lean(),
    posSchema.find(branchFilter, {
      factureNumber: 1, invoiceDate: 1, status: 1, totalInvoice: 1, TotalAmountPaid: 1,
      subTotal: 1, tax: 1, CheckTvA: 1, rate: 1, customerName: 1, items: 1,
      refundedAmountUSD: 1, refundedAmountFC: 1, refundedCashUSD: 1, refundedCashFC: 1, branchId: 1
    }).lean(),
    paymentSchema.find(branchFilter, {
      paymentNumber: 1, paymentDate: 1, customerName: 1, amount: 1, remaining: 1,
      modes: 1, status: 1, transactionType: 1, reason: 1, excessAction: 1, returnUSD: 1,
      TotalAmount: 1, description: 1, tax: 1, branchId: 1
    }).lean(),
    expenseSchema.find(branchFilter, {
      expenseNumber: 1, expenseDate: 1, accountName: 1, accountNameInfo: 1, expenseCategory: 1,
      description: 1, total: 1, tax: 1, taxUSD: 1, CheckTvA: 1, checkTvA: 1, CheckTva: 1,
      hasTVA: 1, tva: 1, TVA: 1, branchId: 1
    }).lean(),
    itemPurchaseSchema.find(branchFilter, {
      itemPurchaseNumber: 1, itemPurchaseDate: 1, manufacturer: 1, description: 1,
      status: 1, totalUSD: 1, total: 1, totalFC: 1, rate: 1, tax: 1, CheckTvA: 1, payments: 1,
      projectName: 1, branchId: 1
    }).lean(),
    payRollSchema.find(branchFilter, {
      payNumber: 1, payDate: 1, month: 1, employeeName: 1, employeeDepartment: 1,
      status: 1, totalPaid: 1, totalActualEarning: 1, bonus: 1, totalActualDeduction: 1,
      totalPaidDollars: 1, totalNet: 1, amountPayUSD: 1, amountPayFC: 1, rate: 1, branchId: 1
    }).lean(),
    customerSchema.find(branchFilter, {
      Customer: 1, customerName: 1, customerFullName: 1, companyName: 1, credit: 1, branchId: 1
    }).lean(),
    itemSchema.find(branchFilter, {
      typeItem: 1, itemQuantity: 1, itemCostPrice: 1
    }).lean()
  ]);

  // 12-month accumulators
  const mNetRevenue = createZeroMonths();
  const mGrossRevenue = createZeroMonths();
  const mCogs = createZeroMonths();
  const mDailyExpensesNet = createZeroMonths();
  const mDailyExpensesGross = createZeroMonths();
  const mPayrollAccrual = createZeroMonths();
  const mPayrollCash = createZeroMonths();
  const mCashIn = createZeroMonths();
  const mCreditApplied = createZeroMonths();
  const mSupplierPayments = createZeroMonths();
  const mInventoryPurchases = createZeroMonths();
  const mVatCollected = createZeroMonths();
  const mVatPaid = createZeroMonths();

  // Build lookup set of Services item IDs (Rule 150)
  const serviceItemIds = buildServiceItemIdSet(storeItems);

  // Services & Custom Work Profitability accumulators (Rule 150)
  let serviceRevenueTotal = 0;
  let serviceCostTotal = 0;
  let customRevenueTotal = 0;
  let customCostTotal = 0;
  let serviceLineCount = 0;
  let customLineCount = 0;

  // Drilldown record stores
  const records = {
    netRevenue: [],
    cogs: [],
    servicesAndCustom: [],
    dailyExpenses: [],
    dailyExpensesCash: [],
    payrollAccrual: [],
    cashIn: [],
    creditApplied: [],
    supplierPayments: [],
    payrollCash: [],
    inventoryPurchases: [],
    accountsReceivable: [],
    accountsPayable: [],
    customerCredit: [],
    vatCollected: [],
    vatPaid: []
  };

  // 12-month arrays for working capital (AR/AP by invoice/purchase month within target year)
  const mArTotal = createZeroMonths();
  const mArCurrent = createZeroMonths();
  const mArOverdue = createZeroMonths();
  const mArCount = createZeroMonths();
  const mApTotal = createZeroMonths();
  const mApCount = createZeroMonths();
  let liveArCurrent = 0;
  let liveArOverdue = 0;
  const nowDate = new Date();

  // Expense category breakdown (YTD)
  const expenseByAccount = {};

  // 1. Commercial Invoices (Accrual P&L + AR + Output VAT)
  for (const inv of invoices) {
    const statusLower = String(inv.status || '').trim().toLowerCase();
    if (!statusLower || EXCLUDED_INVOICE_STATUSES.has(statusLower)) continue;

    const invNum = inv.invoiceName || ('INV-' + String(inv.invoiceNumber || '').padStart(6, '0'));
    const cust = resolveCustomerName(inv.customerName);
    const grossUSD = safeNum(inv.totalInvoice);
    const paidUSD = safeNum(inv.total);
    const balanceDue = inv.balanceDue !== undefined && inv.balanceDue !== null
      ? safeNum(inv.balanceDue)
      : Math.max(0, grossUSD - paidUSD);

    const d = parseDate(inv.invoiceDate);

    // Live Accounts Receivable (Point-in-time across all years for unpaid active invoices)
    if (statusLower !== 'paid' && balanceDue > 0.005) {
      const dueDate = parseDate(inv.invoiceDueDate || inv.dueDate);
      const isOverdue = Boolean(dueDate && dueDate < nowDate);
      if (isOverdue) {
        liveArOverdue += balanceDue;
      } else {
        liveArCurrent += balanceDue;
      }
      if (d && matchesTargetYear(d, year)) {
        const arMIdx = d.getMonth();
        mArTotal[arMIdx] += balanceDue;
        if (isOverdue) {
          mArOverdue[arMIdx] += balanceDue;
        } else {
          mArCurrent[arMIdx] += balanceDue;
        }
        mArCount[arMIdx] += 1;
      }
      records.accountsReceivable.push({
        _id: String(inv._id),
        date: inv.invoiceDate,
        monthIndex: d ? d.getMonth() : -1,
        reference: invNum,
        party: cust,
        category: inv.invoiceSubject || 'Commercial Invoice',
        status: inv.status,
        isOverdue,
        amount: round2(balanceDue),
        subAmount: round2(grossUSD),
        detailRoute: `/InvoiceViewAdminAll/${inv._id}`
      });
    }

    if (!matchesTargetYear(d, year)) continue;
    const mIdx = d.getMonth();

    const vatUSD = resolveVatInclusive(inv, grossUSD);
    const netUSD = Math.max(0, grossUSD - vatUSD);
    let cogsUSD = 0;
    let invSvcCustomRev = 0;
    let invSvcCustomCost = 0;
    let invSvcLines = 0;
    let invCustomLines = 0;

    for (const it of (inv.items || [])) {
      const kind = classifyLineItem(it, serviceItemIds);
      const lineCost = computeLineCogsUSD(it, serviceItemIds);
      cogsUSD += lineCost;

      if (kind === 'service' || kind === 'blank') {
        const lineRev = computeLineRevenueUSD(it);
        if (lineRev > 0 || lineCost > 0) {
          invSvcCustomRev += lineRev;
          invSvcCustomCost += lineCost;
          if (kind === 'service') {
            serviceRevenueTotal += lineRev;
            serviceCostTotal += lineCost;
            serviceLineCount += 1;
            invSvcLines += 1;
          } else {
            customRevenueTotal += lineRev;
            customCostTotal += lineCost;
            customLineCount += 1;
            invCustomLines += 1;
          }
        }
      }
    }

    if (invSvcCustomRev > 0 || invSvcCustomCost > 0) {
      const catLabel = (invSvcLines > 0 && invCustomLines > 0)
        ? 'Services & Custom Work'
        : (invSvcLines > 0 ? 'Services' : 'Custom / Manual Work');
      records.servicesAndCustom.push({
        _id: String(inv._id),
        date: inv.invoiceDate,
        monthIndex: mIdx,
        reference: invNum,
        party: cust,
        category: catLabel,
        status: inv.status,
        amount: round2(invSvcCustomRev - invSvcCustomCost),
        subAmount: round2(invSvcCustomRev),
        costAmount: round2(invSvcCustomCost),
        detailRoute: `/InvoiceViewAdminAll/${inv._id}`
      });
    }

    mGrossRevenue[mIdx] += grossUSD;
    mNetRevenue[mIdx] += netUSD;
    mCogs[mIdx] += cogsUSD;

    records.netRevenue.push({
      _id: String(inv._id),
      date: inv.invoiceDate,
      monthIndex: mIdx,
      reference: invNum,
      party: cust,
      category: 'Commercial Invoice',
      status: inv.status,
      amount: round2(netUSD),
      subAmount: round2(grossUSD),
      vat: round2(vatUSD),
      detailRoute: `/InvoiceViewAdminAll/${inv._id}`
    });

    if (cogsUSD > 0) {
      records.cogs.push({
        _id: String(inv._id),
        date: inv.invoiceDate,
        monthIndex: mIdx,
        reference: invNum,
        party: cust,
        category: 'Invoice COGS',
        status: inv.status,
        amount: round2(cogsUSD),
        subAmount: round2(netUSD),
        detailRoute: `/InvoiceViewAdminAll/${inv._id}`
      });
    }

    if (vatUSD > 0.005) {
      mVatCollected[mIdx] += vatUSD;
      records.vatCollected.push({
        _id: String(inv._id),
        date: inv.invoiceDate,
        monthIndex: mIdx,
        reference: invNum,
        party: cust,
        category: 'Invoice TVA (+)',
        status: inv.status,
        amount: round2(vatUSD),
        subAmount: round2(grossUSD),
        detailRoute: `/InvoiceViewAdminAll/${inv._id}`
      });
    }
  }

  // 2. POS Sales (Accrual P&L + Cash In + Output VAT)
  for (const pos of posDocs) {
    const statusLower = String(pos.status || '').trim().toLowerCase();
    if (!ACTIVE_POS_STATUSES.has(statusLower)) continue;

    const d = parseDate(pos.invoiceDate);
    if (!matchesTargetYear(d, year)) continue;
    const mIdx = d.getMonth();

    const rate = resolveRate(pos.rate, branchRate);
    const posNum = 'S-' + String(pos.factureNumber || '').padStart(6, '0');
    const cust = resolveCustomerName(pos.customerName);

    const rawGrossUSD = safeNum(pos.totalInvoice || pos.TotalAmountPaid) / rate;
    const refundedUSD = safeNum(pos.refundedAmountUSD) > 0
      ? safeNum(pos.refundedAmountUSD)
      : (safeNum(pos.refundedAmountFC) / rate);
    const grossUSD = Math.max(0, rawGrossUSD - refundedUSD);

    const rawTaxUSD = safeNum(pos.tax) > 0 ? (safeNum(pos.tax) / rate) : 0;
    const scaledTaxUSD = (rawTaxUSD > 0 && rawGrossUSD > 0 && refundedUSD > 0)
      ? rawTaxUSD * (grossUSD / rawGrossUSD)
      : rawTaxUSD;
    const vatUSD = scaledTaxUSD > 0
      ? Math.min(scaledTaxUSD, grossUSD)
      : (hasTvaFlag(pos) && grossUSD > 0 ? grossUSD * (16 / 116) : 0);
    const netUSD = Math.max(0, grossUSD - vatUSD);

    // POS itemCost is stored in FC (itemCostPrice * rate); subtract refundedQty and divide by rate to convert to USD
    const cogsUSD = computePosCogsUSD(pos, rate);

    const rawCashPaidUSD = safeNum(pos.TotalAmountPaid) > 0
      ? Math.min(safeNum(pos.TotalAmountPaid), safeNum(pos.totalInvoice) || safeNum(pos.TotalAmountPaid)) / rate
      : rawGrossUSD;
    const refundedCashUSD = safeNum(pos.refundedCashUSD) > 0
      ? safeNum(pos.refundedCashUSD)
      : (safeNum(pos.refundedCashFC) / rate);
    const netPosCashUSD = Math.max(0, rawCashPaidUSD - refundedCashUSD);

    mGrossRevenue[mIdx] += grossUSD;
    mNetRevenue[mIdx] += netUSD;
    mCogs[mIdx] += cogsUSD;
    mCashIn[mIdx] += netPosCashUSD;

    records.netRevenue.push({
      _id: String(pos._id),
      date: pos.invoiceDate,
      monthIndex: mIdx,
      reference: posNum,
      party: cust,
      category: 'POS Sale',
      status: pos.status,
      amount: round2(netUSD),
      subAmount: round2(grossUSD),
      vat: round2(vatUSD),
      detailRoute: 'POS_REPORT'
    });

    if (cogsUSD > 0) {
      records.cogs.push({
        _id: String(pos._id),
        date: pos.invoiceDate,
        monthIndex: mIdx,
        reference: posNum,
        party: cust,
        category: 'POS COGS',
        status: pos.status,
        amount: round2(cogsUSD),
        subAmount: round2(netUSD),
        detailRoute: 'POS_REPORT'
      });
    }

    if (netPosCashUSD > 0.005) {
      records.cashIn.push({
        _id: String(pos._id),
        date: pos.invoiceDate,
        monthIndex: mIdx,
        reference: posNum,
        party: cust,
        category: 'POS Cash Sale',
        status: pos.status,
        amount: round2(netPosCashUSD),
        subAmount: round2(grossUSD),
        detailRoute: 'POS_REPORT'
      });
    }

    if (vatUSD > 0.005) {
      mVatCollected[mIdx] += vatUSD;
      records.vatCollected.push({
        _id: String(pos._id),
        date: pos.invoiceDate,
        monthIndex: mIdx,
        reference: posNum,
        party: cust,
        category: 'POS TVA (+)',
        status: pos.status,
        amount: round2(vatUSD),
        subAmount: round2(grossUSD),
        detailRoute: 'POS_REPORT'
      });
    }
  }

  // 3. Payments Received (Strict Cash Flow In vs. Non-Cash Credit-Account Offsets)
  for (const pay of payments) {
    const statusLower = String(pay.status || 'cleared').trim().toLowerCase();
    if (statusLower === 'voided' || statusLower === 'void' || statusLower === 'pending') continue;

    const d = parseDate(pay.paymentDate);
    if (!matchesTargetYear(d, year)) continue;
    const mIdx = d.getMonth();

    const payNum = 'PAY-' + String(pay.paymentNumber || '').padStart(6, '0');
    const cust = resolveCustomerName(pay.customerName);
    const modeLower = String(pay.modes || 'Cash').trim().toLowerCase();
    const txTypeLower = String(pay.transactionType || 'Payment').trim().toLowerCase();

    if (modeLower === 'credit-account' || modeLower === 'credit_account') {
      // Non-cash balance-sheet offset (Dr Customer Credit / Cr AR)
      const applied = (Array.isArray(pay.TotalAmount) && pay.TotalAmount.length > 0)
        ? pay.TotalAmount.reduce((s, it) => s + safeNum(it?.total || it?.amount), 0)
        : safeNum(pay.amount);
      mCreditApplied[mIdx] += applied;
      records.creditApplied.push({
        _id: String(pay._id),
        date: pay.paymentDate,
        monthIndex: mIdx,
        reference: payNum,
        party: cust,
        category: 'Credit-Account Offset (Non-Cash)',
        status: pay.status || 'Cleared',
        amount: round2(applied),
        subAmount: round2(safeNum(pay.amount)),
        detailRoute: `/PaymentInformationView/${pay._id}`
      });
      continue;
    }

    if (txTypeLower === 'refund') {
      const refundAmt = safeNum(pay.amount);
      if (refundAmt > 0) {
        mCashIn[mIdx] -= refundAmt;
        records.cashIn.push({
          _id: String(pay._id),
          date: pay.paymentDate,
          monthIndex: mIdx,
          reference: payNum,
          party: cust,
          category: `Refund (${pay.reason || pay.modes || 'Cash'})`,
          status: pay.status || 'Cleared',
          amount: round2(-refundAmt),
          subAmount: round2(refundAmt),
          detailRoute: `/PaymentInformationView/${pay._id}`
        });
      }
      continue;
    }

    // Real Cash / Bank Transfer / Mobile Money / Credit Deposit cash inflow
    let cashAmount = safeNum(pay.amount);
    if (String(pay.excessAction || '').trim().toLowerCase() === 'return' && safeNum(pay.returnUSD) > 0) {
      cashAmount = Math.max(0, cashAmount - safeNum(pay.returnUSD));
    }
    if (cashAmount > 0.005) {
      mCashIn[mIdx] += cashAmount;
      records.cashIn.push({
        _id: String(pay._id),
        date: pay.paymentDate,
        monthIndex: mIdx,
        reference: payNum,
        party: cust,
        category: modeLower === 'credit' ? 'Advance Deposit (Cash/Bank)' : (pay.modes || 'Cash'),
        status: pay.status || 'Cleared',
        amount: round2(cashAmount),
        subAmount: round2(safeNum(pay.remaining)),
        detailRoute: `/PaymentInformationView/${pay._id}`
      });
    }
  }

  // 4. Daily Expenses (OpEx + Cash Out + Input VAT)
  // Rule 174: Employee salary advances/deductions settled via payroll stay in Cash Out (mDailyExpensesGross)
  // on the date cash leaves the box, but are excluded from OpEx (mDailyExpensesNet) because full gross
  // earned payroll is recognized under Payroll Expenses (no double-counting).
  for (const exp of expenses) {
    const d = parseDate(exp.expenseDate);
    if (!matchesTargetYear(d, year)) continue;
    const mIdx = d.getMonth();

    const expNum = 'D-' + String(exp.expenseNumber || '').padStart(6, '0');
    const grossUSD = safeNum(exp.total);
    const vatUSD = resolveVatInclusive(exp, grossUSD);
    const netUSD = Math.max(0, grossUSD - vatUSD);
    const acct = (exp.accountName || 'Other').trim();
    const cat = resolveCategoryName(exp.expenseCategory);
    const isEmpPayrollAdvance = isPayrollAdvanceOrDeductionExpense(exp);

    mDailyExpensesGross[mIdx] += grossUSD;
    // Rule 256: Track ALL gross cash outflows (including Employee Salary Advances / Deductions)
    // in `records.dailyExpensesCash` so Cash Out & Net Cash Flow drill-down ledgers match the chart 1-to-1.
    if (grossUSD > 0.005) {
      records.dailyExpensesCash.push({
        _id: String(exp._id),
        date: exp.expenseDate,
        monthIndex: mIdx,
        reference: expNum,
        party: acct,
        category: isEmpPayrollAdvance ? `${cat} (Payroll Advance)` : cat,
        status: exp.description || acct,
        amount: round2(grossUSD),
        subAmount: round2(netUSD),
        vat: round2(vatUSD),
        detailRoute: `/DailyExpenseView/${exp._id}`
      });
    }
    if (!isEmpPayrollAdvance) {
      mDailyExpensesNet[mIdx] += netUSD;
      expenseByAccount[acct] = (expenseByAccount[acct] || 0) + netUSD;

      records.dailyExpenses.push({
        _id: String(exp._id),
        date: exp.expenseDate,
        monthIndex: mIdx,
        reference: expNum,
        party: acct,
        category: cat,
        status: exp.description || acct,
        amount: round2(netUSD),
        subAmount: round2(grossUSD),
        vat: round2(vatUSD),
        detailRoute: `/DailyExpenseView/${exp._id}`
      });
    }

    if (vatUSD > 0.005) {
      mVatPaid[mIdx] += vatUSD;
      records.vatPaid.push({
        _id: String(exp._id),
        date: exp.expenseDate,
        monthIndex: mIdx,
        reference: expNum,
        party: acct,
        category: `Daily Expense TVA (-) — ${cat}`,
        status: 'Paid',
        amount: round2(vatUSD),
        subAmount: round2(grossUSD),
        detailRoute: `/DailyExpenseView/${exp._id}`
      });
    }
  }

  // 5. Payroll (Accrual by `month` using full gross earned payroll + Actual Cash Out by `payDate || month` excluding UnPaid)
  for (const pr of payRolls) {
    const prNum = 'PR-' + String(pr.payNumber || '').padStart(6, '0');
    const empName = typeof pr.employeeName === 'string'
      ? pr.employeeName
      : (pr.employeeName?.name || pr.employeeName?.employeeName || 'Employee');
    const effRate = resolveRate(pr.rate, branchRate);
    const netUSD = safeNum(pr.totalPaidDollars);
    const netRemainderUSD = netUSD > 0
      ? netUSD
      : (safeNum(pr.totalNet) > 0 ? safeNum(pr.totalNet) / effRate : 0);
    // Rule 174: Accrual Payroll Expenses recognizes full gross earned payroll (totalPaid / totalGeneral)
    const accruedUSD = computeGrossPayrollUSD(pr, branchRate);

    const statusStr = String(pr.status || '').trim();
    const rawPayUSD = safeNum(pr.amountPayUSD);
    const rawPayFC = safeNum(pr.amountPayFC);
    let cashPaidUSD = 0;
    if (statusStr !== 'UnPaid') {
      if (rawPayUSD > 0 || rawPayFC > 0) {
        cashPaidUSD = round2(rawPayUSD + (rawPayFC / effRate));
      } else if (statusStr === 'Paid') {
        cashPaidUSD = round2(netRemainderUSD);
      }
    }

    const accrualDate = parseDate(pr.month) || parseDate(pr.payDate);
    if (accrualDate && matchesTargetYear(accrualDate, year) && accruedUSD > 0) {
      const mIdx = accrualDate.getMonth();
      mPayrollAccrual[mIdx] += accruedUSD;
      records.payrollAccrual.push({
        _id: String(pr._id),
        date: accrualDate,
        monthIndex: mIdx,
        reference: prNum,
        party: empName,
        category: pr.employeeDepartment || 'Payroll',
        status: statusStr || 'Paid',
        amount: round2(accruedUSD),
        subAmount: round2(cashPaidUSD),
        detailRoute: `/PayRollViewInformation/${pr._id}`
      });
    }

    const cashDate = parseDate(pr.payDate) || parseDate(pr.month);
    if (cashDate && matchesTargetYear(cashDate, year) && cashPaidUSD > 0) {
      const mIdx = cashDate.getMonth();
      mPayrollCash[mIdx] += cashPaidUSD;
      records.payrollCash.push({
        _id: String(pr._id),
        date: cashDate,
        monthIndex: mIdx,
        reference: prNum,
        party: empName,
        category: pr.employeeDepartment || 'Payroll Disbursement',
        status: statusStr || 'Paid',
        amount: round2(cashPaidUSD),
        subAmount: round2(accruedUSD),
        detailRoute: `/PayRollViewInformation/${pr._id}`
      });
    }
  }

  // 6. Item Purchases (Inventory Acquisitions YTD + Live AP + Supplier Cash Out across ALL purchase years + Input VAT)
  for (const ip of itemPurchases) {
    const statusLower = String(ip.status || '').trim().toLowerCase();
    if (EXCLUDED_PURCHASE_STATUSES.has(statusLower)) continue;

    const ipNum = 'IP-' + String(ip.itemPurchaseNumber || '').padStart(6, '0');
    const supplier = (ip.manufacturer || 'Supplier').toString().trim();
    const totalUSD = resolveItemPurchaseTotalUSD(ip, branchRate);
    const paymentsList = Array.isArray(ip.payments) ? ip.payments : [];

    // Compute total paid across all time for Live Accounts Payable
    let totalPaidAllTime = 0;
    if (paymentsList.length > 0) {
      for (const p of paymentsList) {
        const pUSD = resolveItemPurchasePaymentUSD(p, branchRate);
        totalPaidAllTime += pUSD;

        // Cash Out in target `year` (captures 2025 bills paid in 2026!)
        const pDate = parseDate(p.date);
        if (pDate && matchesTargetYear(pDate, year) && pUSD > 0.005) {
          const mIdx = pDate.getMonth();
          mSupplierPayments[mIdx] += pUSD;
          records.supplierPayments.push({
            _id: String(ip._id),
            date: p.date,
            monthIndex: mIdx,
            reference: ipNum,
            party: supplier,
            category: `Supplier Payment (${p.mode || 'Cash'})`,
            status: ip.status || 'Paid',
            amount: round2(pUSD),
            subAmount: round2(totalUSD),
            detailRoute: `/ItemPurchaseViewAdmin?viewId=${ip._id}`
          });
        }
      }
    } else if (statusLower === 'paid') {
      totalPaidAllTime = totalUSD;
      const ipDate = parseDate(ip.itemPurchaseDate);
      if (ipDate && matchesTargetYear(ipDate, year) && totalUSD > 0.005) {
        const mIdx = ipDate.getMonth();
        mSupplierPayments[mIdx] += totalUSD;
        records.supplierPayments.push({
          _id: String(ip._id),
          date: ip.itemPurchaseDate,
          monthIndex: mIdx,
          reference: ipNum,
          party: supplier,
          category: 'Supplier Payment (Legacy Paid)',
          status: ip.status || 'Paid',
          amount: round2(totalUSD),
          subAmount: round2(totalUSD),
          detailRoute: `/ItemPurchaseViewAdmin?viewId=${ip._id}`
        });
      }
    }

    // Live Accounts Payable (unpaid balance across all years)
    const unpaidAP = Math.max(0, totalUSD - totalPaidAllTime);
    const ipDateForAp = parseDate(ip.itemPurchaseDate);
    if (statusLower !== 'paid' && unpaidAP > 0.005) {
      if (ipDateForAp && matchesTargetYear(ipDateForAp, year)) {
        const apMIdx = ipDateForAp.getMonth();
        mApTotal[apMIdx] += unpaidAP;
        mApCount[apMIdx] += 1;
      }
      records.accountsPayable.push({
        _id: String(ip._id),
        date: ip.itemPurchaseDate,
        monthIndex: ipDateForAp ? ipDateForAp.getMonth() : -1,
        reference: ipNum,
        party: supplier,
        category: ip.description || 'Supplier Bill',
        status: ip.status || 'UNPAID',
        amount: round2(unpaidAP),
        subAmount: round2(totalUSD),
        detailRoute: `/ItemPurchaseViewAdmin?viewId=${ip._id}`
      });
    }

    // YTD Inventory / Stock Purchases & Input VAT
    const ipDate = parseDate(ip.itemPurchaseDate);
    if (ipDate && matchesTargetYear(ipDate, year)) {
      const mIdx = ipDate.getMonth();
      mInventoryPurchases[mIdx] += totalUSD;
      records.inventoryPurchases.push({
        _id: String(ip._id),
        date: ip.itemPurchaseDate,
        monthIndex: mIdx,
        reference: ipNum,
        party: supplier,
        category: ip.description || 'Inventory Acquisition',
        status: ip.status || 'UNPAID',
        amount: round2(totalUSD),
        subAmount: round2(totalPaidAllTime),
        detailRoute: `/ItemPurchaseViewAdmin?viewId=${ip._id}`
      });

      const vatUSD = resolveVatInclusive(ip, totalUSD);
      if (vatUSD > 0.005) {
        mVatPaid[mIdx] += vatUSD;
        records.vatPaid.push({
          _id: String(ip._id),
          date: ip.itemPurchaseDate,
          monthIndex: mIdx,
          reference: ipNum,
          party: supplier,
          category: 'Item Purchase TVA (-)',
          status: ip.status || 'UNPAID',
          amount: round2(vatUSD),
          subAmount: round2(totalUSD),
          detailRoute: `/ItemPurchaseViewAdmin?viewId=${ip._id}`
        });
      }
    }
  }

  // 7. Customer Credit Liability (Live Canonical `customer.credit` — Rule 145/146)
  for (const c of customers) {
    const creditVal = safeNum(c.credit);
    if (creditVal > 0.005) {
      records.customerCredit.push({
        _id: String(c._id),
        date: null,
        monthIndex: -1,
        reference: 'CREDIT',
        party: resolveCustomerName(c),
        category: 'Customer Credit Balance',
        status: 'Active Liability',
        amount: round2(creditVal),
        subAmount: round2(creditVal),
        detailRoute: `/CustomerInformationView/${c._id}`
      });
    }
  }

  // Build finalized, 100%-reconciled 12-month series
  const netRevenue = finalizeMonthlySeries(mNetRevenue);
  const grossRevenue = finalizeMonthlySeries(mGrossRevenue);
  const cogs = finalizeMonthlySeries(mCogs);
  const dailyExpenses = finalizeMonthlySeries(mDailyExpensesNet);
  const dailyExpensesGross = finalizeMonthlySeries(mDailyExpensesGross);
  const payrollAccrual = finalizeMonthlySeries(mPayrollAccrual);
  const payrollCash = finalizeMonthlySeries(mPayrollCash);
  const cashIn = finalizeMonthlySeries(mCashIn);
  const creditApplied = finalizeMonthlySeries(mCreditApplied);
  const supplierPayments = finalizeMonthlySeries(mSupplierPayments);
  const inventoryPurchases = finalizeMonthlySeries(mInventoryPurchases);
  const vatCollected = finalizeMonthlySeries(mVatCollected);
  const vatPaid = finalizeMonthlySeries(mVatPaid);

  // Derived monthly series (computed from finalized monthly points so sum(Jan..Dec) === Annual!)
  const opexMonthly = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(dailyExpenses.monthly[idx].total + payrollAccrual.monthly[idx].total)
  }));
  const opexAnnual = round2(opexMonthly.reduce((s, m) => s + m.total, 0));

  const grossProfitMonthly = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(netRevenue.monthly[idx].total - cogs.monthly[idx].total)
  }));
  const grossProfitAnnual = round2(grossProfitMonthly.reduce((s, m) => s + m.total, 0));

  const netProfitMonthly = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(grossProfitMonthly[idx].total - opexMonthly[idx].total)
  }));
  const netProfitAnnual = round2(netProfitMonthly.reduce((s, m) => s + m.total, 0));

  const cashOutMonthly = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(
      dailyExpensesGross.monthly[idx].total +
      payrollCash.monthly[idx].total +
      supplierPayments.monthly[idx].total
    )
  }));
  const cashOutAnnual = round2(cashOutMonthly.reduce((s, m) => s + m.total, 0));

  const netCashFlowMonthly = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(cashIn.monthly[idx].total - cashOutMonthly[idx].total)
  }));
  const netCashFlowAnnual = round2(netCashFlowMonthly.reduce((s, m) => s + m.total, 0));

  const grossMarginPct = netRevenue.annual > 0 ? round2((grossProfitAnnual / netRevenue.annual) * 100) : 0;
  const netMarginPct = netRevenue.annual > 0 ? round2((netProfitAnnual / netRevenue.annual) * 100) : 0;

  const accountsReceivableTotal = round2(records.accountsReceivable.reduce((s, r) => s + r.amount, 0));
  const accountsPayableTotal = round2(records.accountsPayable.reduce((s, r) => s + r.amount, 0));
  const customerCreditTotal = round2(records.customerCredit.reduce((s, r) => s + r.amount, 0));
  const inventoryValueTotal = round2((storeItems || [])
    .filter(it => String(it.typeItem || '').toLowerCase() === 'goods')
    .reduce((s, it) => s + (Math.max(0, safeNum(it.itemQuantity)) * Math.max(0, safeNum(it.itemCostPrice))), 0));
  const netVatAnnual = round2(vatCollected.annual - vatPaid.annual);

  const monthlyAccountsReceivable = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(mArTotal[idx]),
    current: round2(mArCurrent[idx]),
    overdue: round2(mArOverdue[idx]),
    count: mArCount[idx]
  }));
  const monthlyAccountsPayable = MONTH_NAMES.map((month, idx) => ({
    month,
    shortMonth: MONTH_SHORT[idx],
    total: round2(mApTotal[idx]),
    count: mApCount[idx]
  }));

  const summary = {
    year,
    branchId: rawBranchId || 'ALL',
    exchangeRate: branchRate,
    months: MONTH_NAMES,
    shortMonths: MONTH_SHORT,
    pnl: {
      netRevenue: netRevenue.annual,
      grossRevenue: grossRevenue.annual,
      cogs: cogs.annual,
      grossProfit: grossProfitAnnual,
      grossMarginPct,
      dailyExpenses: dailyExpenses.annual,
      dailyExpensesGross: dailyExpensesGross.annual,
      payroll: payrollAccrual.annual,
      opex: opexAnnual,
      netProfit: netProfitAnnual,
      netMarginPct,
      expenseByAccount: Object.entries(expenseByAccount).map(([account, total]) => ({
        account,
        total: round2(total)
      })).sort((a, b) => b.total - a.total),
      monthly: {
        netRevenue: netRevenue.monthly,
        grossRevenue: grossRevenue.monthly,
        cogs: cogs.monthly,
        grossProfit: grossProfitMonthly,
        dailyExpenses: dailyExpenses.monthly,
        payroll: payrollAccrual.monthly,
        opex: opexMonthly,
        netProfit: netProfitMonthly
      }
    },
    cashFlow: {
      cashIn: cashIn.annual,
      creditApplied: creditApplied.annual,
      cashOut: cashOutAnnual,
      supplierPayments: supplierPayments.annual,
      dailyExpensesCash: dailyExpensesGross.annual,
      payrollCash: payrollCash.annual,
      netCashFlow: netCashFlowAnnual,
      monthly: {
        cashIn: cashIn.monthly,
        creditApplied: creditApplied.monthly,
        cashOut: cashOutMonthly,
        supplierPayments: supplierPayments.monthly,
        dailyExpensesCash: dailyExpensesGross.monthly,
        payrollCash: payrollCash.monthly,
        netCashFlow: netCashFlowMonthly
      }
    },
    balanceSheet: {
      accountsReceivable: accountsReceivableTotal,
      accountsReceivableCurrent: round2(liveArCurrent),
      accountsReceivableOverdue: round2(liveArOverdue),
      accountsReceivableCount: records.accountsReceivable.length,
      accountsPayable: accountsPayableTotal,
      accountsPayableCount: records.accountsPayable.length,
      customerCreditLiability: customerCreditTotal,
      customerCreditCount: records.customerCredit.length,
      inventoryValue: inventoryValueTotal,
      inventoryPurchasesYTD: inventoryPurchases.annual,
      inventoryPurchasesCount: records.inventoryPurchases.length,
      monthlyInventoryPurchases: inventoryPurchases.monthly,
      monthlyAccountsReceivable,
      monthlyAccountsPayable
    },
    vat: {
      collected: vatCollected.annual,
      paid: vatPaid.annual,
      netVat: netVatAnnual,
      status: netVatAnnual >= 0 ? 'Due' : 'Credit',
      monthly: {
        collected: vatCollected.monthly,
        paid: vatPaid.monthly
      }
    },
    servicesAndCustom: (() => {
      const rev = round2(serviceRevenueTotal + customRevenueTotal);
      const cost = round2(serviceCostTotal + customCostTotal);
      const gp = round2(rev - cost);
      const marginPct = rev > 0 ? round2((gp / rev) * 100) : 0;
      return {
        revenue: rev,
        cost,
        grossProfit: gp,
        marginPct,
        lineCount: serviceLineCount + customLineCount,
        invoiceCount: records.servicesAndCustom.length,
        serviceRevenue: round2(serviceRevenueTotal),
        serviceCost: round2(serviceCostTotal),
        serviceLineCount,
        customRevenue: round2(customRevenueTotal),
        customCost: round2(customCostTotal),
        customLineCount
      };
    })()
  };

  return { summary, records };
}

/**
 * Canonical Period Projection Helper (Rule 171):
 * Projects a full-year financial summary into either Year mode (monthIdx === -1)
 * or a specific Month (0..11) so Desktop, Web, and Mobile report 100% identical numbers.
 */
function selectPeriodSummary(summary, monthIdx = -1) {
  if (!summary || monthIdx < 0 || monthIdx > 11) {
    return {
      periodMode: 'yearly',
      selectedMonthIndex: -1,
      periodLabel: `Year ${summary?.year || ''}`.trim(),
      pnl: summary?.pnl || {},
      cashFlow: summary?.cashFlow || {},
      balanceSheet: summary?.balanceSheet || {},
      vat: summary?.vat || {}
    };
  }
  const mPnl = summary.pnl?.monthly || {};
  const mCash = summary.cashFlow?.monthly || {};
  const mVat = summary.vat?.monthly || {};
  const mAr = (summary.balanceSheet?.monthlyAccountsReceivable || [])[monthIdx] || { total: 0, current: 0, overdue: 0, count: 0 };
  const mAp = (summary.balanceSheet?.monthlyAccountsPayable || [])[monthIdx] || { total: 0, count: 0 };
  const mInvPur = (summary.balanceSheet?.monthlyInventoryPurchases || [])[monthIdx] || { total: 0 };

  const netRev = safeNum(mPnl.netRevenue?.[monthIdx]?.total);
  const grossRev = safeNum(mPnl.grossRevenue?.[monthIdx]?.total);
  const cogsVal = safeNum(mPnl.cogs?.[monthIdx]?.total);
  const gpVal = round2(netRev - cogsVal);
  const dailyExp = safeNum(mPnl.dailyExpenses?.[monthIdx]?.total);
  const payrollVal = safeNum(mPnl.payroll?.[monthIdx]?.total);
  const opexVal = round2(dailyExp + payrollVal);
  const netProfitVal = round2(gpVal - opexVal);
  const vatCol = safeNum(mVat.collected?.[monthIdx]?.total);
  const vatPd = safeNum(mVat.paid?.[monthIdx]?.total);
  const netVatVal = round2(vatCol - vatPd);

  return {
    periodMode: 'monthly',
    selectedMonthIndex: monthIdx,
    periodLabel: `${MONTH_NAMES[monthIdx]} ${summary.year}`,
    pnl: {
      ...summary.pnl,
      netRevenue: round2(netRev),
      grossRevenue: round2(grossRev),
      cogs: round2(cogsVal),
      grossProfit: gpVal,
      grossMarginPct: netRev > 0 ? round2((gpVal / netRev) * 100) : 0,
      dailyExpenses: round2(dailyExp),
      payroll: round2(payrollVal),
      opex: opexVal,
      netProfit: netProfitVal,
      netMarginPct: netRev > 0 ? round2((netProfitVal / netRev) * 100) : 0
    },
    cashFlow: {
      ...summary.cashFlow,
      cashIn: round2(safeNum(mCash.cashIn?.[monthIdx]?.total)),
      creditApplied: round2(safeNum(mCash.creditApplied?.[monthIdx]?.total)),
      cashOut: round2(safeNum(mCash.cashOut?.[monthIdx]?.total)),
      supplierPayments: round2(safeNum(mCash.supplierPayments?.[monthIdx]?.total)),
      dailyExpensesCash: round2(safeNum(mCash.dailyExpensesCash?.[monthIdx]?.total)),
      payrollCash: round2(safeNum(mCash.payrollCash?.[monthIdx]?.total)),
      netCashFlow: round2(safeNum(mCash.netCashFlow?.[monthIdx]?.total))
    },
    balanceSheet: {
      ...summary.balanceSheet,
      accountsReceivable: round2(safeNum(mAr.total)),
      accountsReceivableCurrent: round2(safeNum(mAr.current)),
      accountsReceivableOverdue: round2(safeNum(mAr.overdue)),
      accountsReceivableCount: safeNum(mAr.count),
      accountsPayable: round2(safeNum(mAp.total)),
      accountsPayableCount: safeNum(mAp.count),
      inventoryPurchasesYTD: round2(safeNum(mInvPur.total))
    },
    vat: {
      ...summary.vat,
      collected: round2(vatCol),
      paid: round2(vatPd),
      netVat: netVatVal,
      status: netVatVal >= 0 ? 'Due' : 'Credit'
    }
  };
}

router.get('/dashboard/financial-summary', async (req, res, next) => {
  try {
    const year = parseYear(req.query.year);
    const monthIdx = parseMonthIndex(req.query.month);
    const { branchFilter, resolvedBranchId } = resolveAuthorizedBranchFilter(req, req.query.branchId);
    const { summary } = await computeFinancialModel(year, resolvedBranchId, branchFilter);
    if (monthIdx >= 0) {
      summary.selectedPeriod = selectPeriodSummary(summary, monthIdx);
    }
    res.json({ status: 200, data: summary });
  } catch (err) {
    return next(err);
  }
});

router.get('/dashboard/audit-drilldown', async (req, res, next) => {
  try {
    const year = parseYear(req.query.year);
    const { branchFilter, resolvedBranchId } = resolveAuthorizedBranchFilter(req, req.query.branchId);
    const metric = String(req.query.metric || 'netRevenue').trim();
    const monthIdx = parseMonthIndex(req.query.month);

    const { records } = await computeFinancialModel(year, resolvedBranchId, branchFilter);

    let title = 'Audit Drill-Down';
    let rows = [];

    switch (metric) {
      case 'netRevenue':
        title = 'Net Revenue (Excl. VAT) — Invoices & POS';
        rows = records.netRevenue;
        break;
      case 'cogs':
        title = 'Direct Costs / COGS — Matched to Sales';
        rows = records.cogs;
        break;
      case 'servicesAndCustom':
        title = 'Services & Custom Work Profitability (IP-Backed Cost)';
        rows = records.servicesAndCustom;
        break;
      case 'dailyExpenses':
        title = 'Operating Daily Expenses (Net of VAT)';
        rows = records.dailyExpenses;
        break;
      case 'payrollAccrual':
        title = 'Payroll Expenses (Accrual)';
        rows = records.payrollAccrual;
        break;
      case 'opex':
        title = 'Total Operating Expenses (Daily Expenses + Payroll)';
        rows = [...records.dailyExpenses, ...records.payrollAccrual];
        break;
      case 'netProfit':
        title = 'Accrual P&L Ledger (Revenue, COGS & OpEx)';
        rows = [
          ...records.netRevenue,
          ...records.cogs.map(r => ({ ...r, amount: round2(-r.amount) })),
          ...records.dailyExpenses.map(r => ({ ...r, amount: round2(-r.amount) })),
          ...records.payrollAccrual.map(r => ({ ...r, amount: round2(-r.amount) }))
        ];
        break;
      case 'cashIn':
        title = 'True Cash In Collections (Actual Liquidity)';
        rows = records.cashIn;
        break;
      case 'creditApplied':
        title = 'Credit-Account Offsets Applied (Non-Cash)';
        rows = records.creditApplied;
        break;
      case 'supplierPayments':
        title = 'Supplier Cash Payments (All Purchase Years)';
        rows = records.supplierPayments;
        break;
      case 'payrollCash':
        title = 'Payroll Cash Disbursements';
        rows = records.payrollCash;
        break;
      case 'cashOut':
        title = 'True Cash Out (Daily Expenses + Payroll + Supplier Payments)';
        rows = [
          ...records.dailyExpensesCash,
          ...records.payrollCash,
          ...records.supplierPayments
        ];
        break;
      case 'netCashFlow':
        title = 'Cash Flow Statement Ledger (Cash In & Cash Out)';
        rows = [
          ...records.cashIn,
          ...records.dailyExpensesCash.map(r => ({ ...r, amount: round2(-r.amount) })),
          ...records.payrollCash.map(r => ({ ...r, amount: round2(-r.amount) })),
          ...records.supplierPayments.map(r => ({ ...r, amount: round2(-r.amount) }))
        ];
        break;
      case 'accountsReceivable':
        title = 'Accounts Receivable (Live Unpaid Client Invoices)';
        rows = records.accountsReceivable;
        break;
      case 'accountsPayable':
        title = 'Accounts Payable (Live Unpaid Supplier Bills)';
        rows = records.accountsPayable;
        break;
      case 'customerCredit':
        title = 'Customer Credit Liabilities (Live Canonical Balances)';
        rows = records.customerCredit;
        break;
      case 'inventoryPurchases':
        title = 'Inventory / Stock Purchases (YTD Acquisitions)';
        rows = records.inventoryPurchases;
        break;
      case 'vatCollected':
        title = 'VAT Collected (TVA +) — Year-Scoped';
        rows = records.vatCollected;
        break;
      case 'vatPaid':
        title = 'VAT Paid (TVA -) — Year-Scoped';
        rows = records.vatPaid;
        break;
      case 'netVat':
        title = 'VAT Statement Reconciliation (TVA + vs. TVA -)';
        rows = [
          ...records.vatCollected,
          ...records.vatPaid.map(r => ({ ...r, amount: round2(-r.amount) }))
        ];
        break;
      default:
        title = 'Net Revenue (Excl. VAT)';
        rows = records.netRevenue;
    }

    const filtered = monthIdx >= 0
      ? rows.filter(r => {
          if (r.monthIndex !== monthIdx) return false;
          if (metric === 'accountsReceivable' || metric === 'accountsPayable') {
            return matchesTargetYear(parseDate(r.date), year);
          }
          return true;
        })
      : rows;

    filtered.sort((a, b) => {
      const ta = a.date ? new Date(a.date).getTime() : 0;
      const tb = b.date ? new Date(b.date).getTime() : 0;
      return tb - ta;
    });

    const total = round2(filtered.reduce((s, r) => s + safeNum(r.amount), 0));

    res.json({
      status: 200,
      data: {
        metric,
        title,
        year,
        month: monthIdx >= 0 ? MONTH_NAMES[monthIdx] : 'All Months',
        branchId: resolvedBranchId,
        count: filtered.length,
        total,
        rows: filtered
      }
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports._test = {
  safeNum,
  round2,
  resolveRate,
  resolveVatInclusive,
  resolveItemPurchaseTotalUSD,
  resolveItemPurchasePaymentUSD,
  computePosCogsUSD,
  isPayrollAdvanceOrDeductionExpense,
  computeGrossPayrollUSD,
  finalizeMonthlySeries,
  selectPeriodSummary,
  buildBranchFilter,
  MONTH_NAMES,
  MONTH_SHORT
};
