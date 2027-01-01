const express = require('express');
const router = express.Router();

const maintenanceSchema = require('../model/maintenanceSchema');
const purchaseOrderSchema = require('../model/purchaseOrderSchema');
const purchaseSchema = require('../model/purchaseSchema');
const itemSchema = require('../model/itemSchema');
const invoiceSchema = require('../model/invoiceSchema');
const estimationSchema = require('../model/estimationSchema');
const customerSchema = require('../model/Model');
const paymentSchema = require('../model/paymentSchema');
const expenseSchema = require('../model/ExpenseSchema');
const itemPurchaseSchema = require('../model/itemPurchaseSchema');
const posSchema = require('../model/posSchema');
const bankAccountSchema = require('../model/bankAccountSchema');
const SupplierQuote = require('../model/supplierQuoteSchema');
const InvoiceCollectionLog = require('../model/invoiceCollectionLogSchema');
const { toSafeObjectId } = require('../utils/objectIdUtils');
const { requireAgentScope } = require('../Middleware/agentServiceAuth');
const { computeBranchBankBalances, computeBankAccountStatement, round2, safeNum, toIsoDay } = require('../utils/bankBalanceUtils');
const { DEFAULT_TENANT_ID } = require('../utils/tenantContext');
const { appendHistoryEntry } = require('../utils/historyUtils');

/**
 * 2027 Phase 2 Multi-Agent ERP Endpoints (Rule 260)
 *
 * 1. Beirut Desk (Field Evidence, Pending Verification Closure, SLA Breaches)
 * 2. Shanghai Desk (Supplier Quotes, Draft-Only POs with >10% Price Jump Flag, Reorder Candidates)
 * 3. Zurich & Geneva Desks (Actionable A/R Aging, Collection Logs, Stale Quotations,
 *    Reconciliation Exceptions, Read-Only Bank Statement Import Reconciliation)
 */

function buildBranchFilter(branchId) {
  const b = String(branchId || 'HQ').trim();
  if (!b || b === 'ALL') return {};
  if (b === 'HQ') {
    return { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] };
  }
  return { branchId: b };
}

function requireAnyAgentScope(scopeList = []) {
  return (req, res, next) => {
    if (!req.user || !req.user.isAgentServiceAccount) return next();
    const scopes = req.user.agentScopes || {};
    if (scopeList.some((s) => scopes[s] === true)) return next();
    return res.status(403).json({
      status: 403,
      code: 'AGENT_SCOPE_FORBIDDEN',
      actorAgentId: req.user.actorAgentId,
      requiredScopes: scopeList,
      message: `Forbidden: Agent "${req.user.actorAgentId}" requires one of [${scopeList.join(', ')}].`,
    });
  };
}

function resolveCustomerName(c) {
  if (!c) return '';
  if (typeof c === 'string') return c.trim();
  return String(c.Customer || c.customerFullName || c.customerName || c.companyName || c.name || '').trim();
}

// ── Pure Unit-Testable Phase 2 Computation Helpers ───────────────────────────

function computeSlaBreachesPure(orders = [], { nowIso = toIsoDay(new Date()), repeatWindowDays = 90 } = {}) {
  const todayIso = toIsoDay(nowIso) || toIsoDay(new Date());
  const cutoffDate = new Date(`${todayIso}T00:00:00Z`);
  cutoffDate.setUTCDate(cutoffDate.getUTCDate() - repeatWindowDays);
  const cutoffIso = toIsoDay(cutoffDate);

  const overdueOrders = [];
  const siteCounts = new Map();

  for (const m of (Array.isArray(orders) ? orders : [])) {
    if (!m) continue;
    const statusLower = String(m.status || '').trim().toLowerCase();
    const isOpen = ['open', 'pending', 'reschedule', 'pending verification'].includes(statusLower);
    const visitIso = toIsoDay(m.visitDate || m.serviceDate);
    const cust = resolveCustomerName(m.customerName) || 'Unknown Client';
    const itemDesc = String(m.itemDescriptionInfo || m.model || '').trim();

    if (isOpen && visitIso && visitIso < todayIso) {
      const daysOverdue = Math.max(
        1,
        Math.round((new Date(`${todayIso}T00:00:00Z`) - new Date(`${visitIso}T00:00:00Z`)) / 86400000)
      );
      overdueOrders.push({
        id: String(m._id || ''),
        serviceNumber: m.serviceNumber,
        serviceName: m.serviceName || (m.serviceNumber ? `M-${String(m.serviceNumber).padStart(6, '0')}` : ''),
        status: m.status,
        customerName: cust,
        itemDescriptionInfo: itemDesc,
        technicianAssign: String(m.technicianAssign || '').trim(),
        visitDate: visitIso,
        daysOverdue,
        branchId: m.branchId || 'HQ',
      });
    }

    const svcIso = toIsoDay(m.serviceDate || m.visitDate);
    if (svcIso && svcIso >= cutoffIso && cust !== 'Unknown Client') {
      const siteKey = `${cust.toUpperCase()}::${itemDesc.toUpperCase() || 'GENERAL'}`;
      const prev = siteCounts.get(siteKey) || { customerName: cust, itemDescriptionInfo: itemDesc || 'General', count: 0, tickets: [] };
      prev.count += 1;
      prev.tickets.push(m.serviceName || (m.serviceNumber ? `M-${String(m.serviceNumber).padStart(6, '0')}` : String(m._id || '')));
      siteCounts.set(siteKey, prev);
    }
  }

  overdueOrders.sort((a, b) => b.daysOverdue - a.daysOverdue);
  const repeatDefectSites = Array.from(siteCounts.values())
    .filter((s) => s.count >= 2)
    .sort((a, b) => b.count - a.count);

  return {
    asOfDate: todayIso,
    overdueCount: overdueOrders.length,
    overdueOrders,
    repeatDefectCount: repeatDefectSites.length,
    repeatDefectSites,
  };
}

function evaluatePriceVariancePure(quoteItems = [], catalogById = new Map(), catalogByName = new Map()) {
  let hasPriceVarianceAlert = false;
  const evaluated = (Array.isArray(quoteItems) ? quoteItems : []).map((qi) => {
    const unitPrice = round2(Math.max(0, safeNum(qi.unitPrice)));
    const quantity = Math.max(0, safeNum(qi.quantity || 1));
    const matched =
      (qi.itemId && catalogById.get(String(qi.itemId))) ||
      (qi.itemName && catalogByName.get(String(qi.itemName).trim().toUpperCase())) ||
      null;
    const historicalCostPrice = round2(
      Math.max(0, safeNum(qi.historicalCostPrice !== undefined ? qi.historicalCostPrice : matched?.itemCostPrice))
    );
    let priceVariancePct = 0;
    let priceVarianceAlert = false;
    if (historicalCostPrice > 0 && unitPrice > 0) {
      priceVariancePct = round2(((unitPrice - historicalCostPrice) / historicalCostPrice) * 100);
      if (priceVariancePct > 10) {
        priceVarianceAlert = true;
        hasPriceVarianceAlert = true;
      }
    }
    return {
      itemId: String(qi.itemId || matched?._id || ''),
      itemName: String(qi.itemName || matched?.itemName || 'Item').trim(),
      quantity,
      unitPrice,
      lineTotal: round2(quantity * unitPrice),
      historicalCostPrice,
      priceVariancePct,
      priceVarianceAlert,
    };
  });

  const totalAmount = round2(evaluated.reduce((acc, it) => acc + it.lineTotal, 0));
  return { items: evaluated, totalAmount, priceVarianceAlert: hasPriceVarianceAlert };
}

function computeReorderCandidatesPure(items = [], openPurchases = []) {
  const demandByItemId = new Map();
  const demandByName = new Map();

  for (const pur of (Array.isArray(openPurchases) ? openPurchases : [])) {
    if (!pur) continue;
    const st = String(pur.status || '').trim().toLowerCase();
    if (['invoiced', 'completed', 'cancelled', 'decline', 'void'].includes(st)) continue;
    const rows = Array.isArray(pur.items) ? pur.items : [];
    for (const r of rows) {
      const qty = Math.max(0, safeNum(r?.itemBuy ?? r?.itemQty ?? r?.qty ?? 0));
      if (qty <= 0) continue;
      const iid = String(r?.itemName?._id || r?.itemId || '').trim();
      const iname = String(typeof r?.itemName === 'string' ? r.itemName : (r?.itemName?.itemName || r?.name || '')).trim().toUpperCase();
      if (iid) demandByItemId.set(iid, (demandByItemId.get(iid) || 0) + qty);
      if (iname) demandByName.set(iname, (demandByName.get(iname) || 0) + qty);
    }
  }

  const candidates = [];
  for (const it of (Array.isArray(items) ? items : [])) {
    if (!it) continue;
    const idStr = String(it._id || '');
    const nameStr = String(it.itemName || '').trim();
    const stockQty = safeNum(it.itemQuantity);
    const minStock = Math.max(0, safeNum(it.minStock ?? it.itemMinStock ?? it.reorderLevel ?? 0));
    const openPurchaseDemand = round2(
      (idStr && demandByItemId.get(idStr)) || demandByName.get(nameStr.toUpperCase()) || 0
    );
    const belowMin = minStock > 0 ? stockQty < minStock : stockQty <= 0;
    const shortage = round2(Math.max(0, Math.max(minStock, openPurchaseDemand) - stockQty));

    if (belowMin || (openPurchaseDemand > 0 && stockQty < openPurchaseDemand)) {
      candidates.push({
        itemId: idStr,
        itemName: nameStr,
        itemBrand: String(it.itemBrand || '').trim(),
        stockQty,
        minStock,
        openPurchaseDemand,
        recommendedOrderQty: Math.max(shortage, minStock > 0 ? round2(minStock - stockQty) : openPurchaseDemand),
        itemCostPrice: round2(safeNum(it.itemCostPrice)),
        branchId: it.branchId || 'HQ',
      });
    }
  }

  candidates.sort((a, b) => b.openPurchaseDemand - a.openPurchaseDemand || a.stockQty - b.stockQty);
  return candidates;
}

function computeActionableArAgingPure({
  invoices = [],
  customers = [],
  collectionLogs = [],
  nowIso = toIsoDay(new Date()),
  cooldownDays = 7,
} = {}) {
  const todayIso = toIsoDay(nowIso) || toIsoDay(new Date());
  const todayMs = new Date(`${todayIso}T00:00:00Z`).getTime();
  const custById = new Map();
  const custByName = new Map();
  for (const c of (Array.isArray(customers) ? customers : [])) {
    if (!c) continue;
    if (c._id) custById.set(String(c._id), c);
    const nm = resolveCustomerName(c).toUpperCase();
    if (nm) custByName.set(nm, c);
  }

  const lastLogByInvoice = new Map();
  const lastLogByCustomer = new Map();
  for (const lg of (Array.isArray(collectionLogs) ? collectionLogs : [])) {
    if (!lg) continue;
    const ts = new Date(lg.createdAt || 0).getTime();
    if (lg.invoiceId) {
      const prev = lastLogByInvoice.get(String(lg.invoiceId));
      if (!prev || ts > prev.ts) lastLogByInvoice.set(String(lg.invoiceId), { ts, log: lg });
    }
    if (lg.customerId) {
      const prevC = lastLogByCustomer.get(String(lg.customerId));
      if (!prevC || ts > prevC.ts) lastLogByCustomer.set(String(lg.customerId), { ts, log: lg });
    }
  }

  const actionable = [];
  const excluded = [];

  for (const inv of (Array.isArray(invoices) ? invoices : [])) {
    if (!inv) continue;
    const st = String(inv.status || '').trim().toLowerCase();
    if (['paid', 'void', 'voided', 'draft', 'decline', 'free of charge'].includes(st)) continue;
    const balanceDue = round2(safeNum(inv.balanceDue));
    if (balanceDue <= 0.005) continue;

    const dueIso = toIsoDay(inv.invoiceDueDate || inv.invoiceDate);
    if (!dueIso) continue;
    const daysOverdue = Math.floor((todayMs - new Date(`${dueIso}T00:00:00Z`).getTime()) / 86400000);
    if (daysOverdue < 15) continue;

    const custId = String(inv.customerName?._id || inv.customerId || '').trim();
    const custName = resolveCustomerName(inv.customerName) || 'Customer';
    const custDoc = (custId && custById.get(custId)) || custByName.get(custName.toUpperCase()) || null;
    const customerCredit = round2(Math.max(0, safeNum(custDoc?.credit)));
    const netBalanceAfterCredit = round2(Math.max(0, balanceDue - customerCredit));
    if (netBalanceAfterCredit <= 0.005) continue;

    const bucket = daysOverdue >= 90 ? '90+' : daysOverdue >= 60 ? '60-89' : daysOverdue >= 30 ? '30-59' : '15-29';
    const lastInvTouch = lastLogByInvoice.get(String(inv._id || '')) || lastLogByCustomer.get(custId);
    const lastReminderAt = lastInvTouch?.log?.createdAt ? new Date(lastInvTouch.log.createdAt).toISOString() : null;
    const daysSinceLastTouch = lastInvTouch ? Math.floor((todayMs - lastInvTouch.ts) / 86400000) : null;
    const cooldownActive = daysSinceLastTouch !== null && daysSinceLastTouch < cooldownDays;

    const optOut = Boolean(custDoc?.collectionOptOut || inv.collectionOptOut);
    const vipOrDisputed = Boolean(
      custDoc?.isVip ||
      custDoc?.collectionHold ||
      inv.isDisputed ||
      /\b(dispute|disputed|legal\s*hold)\b/i.test(String(inv.note || ''))
    );

    const row = {
      invoiceId: String(inv._id || ''),
      invoiceName: inv.invoiceName || (inv.invoiceNumber ? `INV-${String(inv.invoiceNumber).padStart(6, '0')}` : ''),
      customerId: custId || String(custDoc?._id || ''),
      customerName: custName,
      customerPhone: String(custDoc?.customerCompanyPhone || custDoc?.customerPhone || '').trim(),
      customerEmail: String(custDoc?.customerEmail || '').trim(),
      dueDate: dueIso,
      daysOverdue,
      agingBucket: bucket,
      balanceDue,
      customerCredit,
      netBalanceAfterCredit,
      lastReminderAt,
      cooldownActive,
      optOut,
      vipOrDisputed,
      eligibleForAutoDraft: !cooldownActive && !optOut && !vipOrDisputed,
      branchId: inv.branchId || 'HQ',
    };

    if (vipOrDisputed || optOut) {
      excluded.push(row);
    } else {
      actionable.push(row);
    }
  }

  actionable.sort((a, b) => b.daysOverdue - a.daysOverdue || b.netBalanceAfterCredit - a.netBalanceAfterCredit);
  return {
    asOfDate: todayIso,
    actionableCount: actionable.length,
    excludedCount: excluded.length,
    totalActionableUSD: round2(actionable.reduce((s, r) => s + r.netBalanceAfterCredit, 0)),
    actionable,
    excluded,
  };
}

const DEFAULT_OPENING_BALANCE_CUTOFF_ISO = '2026-12-11';

// Rule 264: Dynamically resolve earliest active openingBalanceDate across all bank accounts
// (falling back to 2026-12-11 only when no active account defines one; never hardcoded to an account name).
function resolveOpeningBalanceCutoffIso(bankAccounts = []) {
  const validDates = [];
  for (const acc of (Array.isArray(bankAccounts) ? bankAccounts : [])) {
    if (!acc || acc.isActive === false) continue;
    const iso = toIsoDay(acc.openingBalanceDate);
    if (iso) validDates.push(iso);
  }
  if (validDates.length === 0) return DEFAULT_OPENING_BALANCE_CUTOFF_ISO;
  validDates.sort();
  return validDates[0];
}

function computeReconciliationExceptionsPure({
  bankBalances = [],
  bankAccounts = [],
  cutoffDateIso = null,
  expenses = [],
  itemPurchases = [],
  invoices = [],
  posOrders = [],
} = {}) {
  const exceptions = [];
  const effectiveCutoffIso = toIsoDay(cutoffDateIso) || resolveOpeningBalanceCutoffIso(
    Array.isArray(bankAccounts) && bankAccounts.length > 0 ? bankAccounts : bankBalances
  );
  let ignoredLegacyCount = 0;

  // 1. Negative bank balances
  for (const b of (Array.isArray(bankBalances) ? bankBalances : [])) {
    if (!b) continue;
    if (safeNum(b.liveBalanceUSD) < -0.005 || safeNum(b.liveBalanceFC) < -0.005) {
      exceptions.push({
        category: 'NEGATIVE_BANK_BALANCE',
        severity: 'HIGH',
        ref: b.name,
        message: `Account ${b.name} has negative live balance (USD: ${round2(b.liveBalanceUSD)}, FC: ${round2(b.liveBalanceFC)}).`,
      });
    }
  }

  // 2. Unmatched auto bank fee expenses (missing sourceRef)
  for (const e of (Array.isArray(expenses) ? expenses : [])) {
    if (!e) continue;
    if (e.isAutoBankFee && (!e.sourceRef || !e.sourceRef.id)) {
      exceptions.push({
        category: 'UNMATCHED_BANK_FEE',
        severity: 'MEDIUM',
        ref: e.expenseNumber ? `D-${String(e.expenseNumber).padStart(4, '0')}` : String(e._id || ''),
        message: `Auto bank fee expense is missing sourceRef link.`,
      });
    }
  }

  // 3. Unlinked IP payments (bank transfer payment without bankAccountId/Name)
  // Rule 264: Ignore legacy pre-cutoff IP payments dated on or before the active openingBalanceDate cutoff
  // so historical records already folded into Opening Balances never trigger false alarms.
  for (const ip of (Array.isArray(itemPurchases) ? itemPurchases : [])) {
    if (!ip || !Array.isArray(ip.payments)) continue;
    const ipFallbackDateIso = toIsoDay(ip.itemPurchaseDate);
    for (const pmt of ip.payments) {
      if (!pmt) continue;
      const mode = String(pmt.mode || '').toLowerCase();
      if ((mode.includes('bank') || mode.includes('mobile') || mode.includes('transfer')) && !pmt.bankAccountId && !pmt.bankAccountName) {
        const pmtDateIso = toIsoDay(pmt.date || pmt.paymentDate) || ipFallbackDateIso;
        if (pmtDateIso && effectiveCutoffIso && pmtDateIso <= effectiveCutoffIso) {
          ignoredLegacyCount += 1;
          continue;
        }
        exceptions.push({
          category: 'UNLINKED_IP_PAYMENT',
          severity: 'MEDIUM',
          ref: ip.itemPurchaseNumber ? `IP-${String(ip.itemPurchaseNumber).padStart(5, '0')}` : String(ip._id || ''),
          date: pmtDateIso || null,
          message: `Bank/Mobile purchase payment of $${round2(pmt.amount)} is not linked to a bank account.`,
        });
      }
    }
  }

  // 4. VAT discrepancies (CheckTvA === true but tax === 0 on positive invoice)
  for (const inv of (Array.isArray(invoices) ? invoices : [])) {
    if (!inv) continue;
    const st = String(inv.status || '').toLowerCase();
    if (['void', 'voided', 'draft', 'decline'].includes(st)) continue;
    if (inv.CheckTvA === true && safeNum(inv.totalInvoice) > 0 && safeNum(inv.tax) <= 0) {
      exceptions.push({
        category: 'VAT_DISCREPANCY',
        severity: 'MEDIUM',
        ref: inv.invoiceName || String(inv._id || ''),
        message: `Invoice has CheckTvA=true on $${round2(inv.totalInvoice)} but recorded tax is $0.00.`,
      });
    }
  }

  const posTotalUSD = round2(
    (Array.isArray(posOrders) ? posOrders : [])
      .filter((p) => p && !['void', 'voided', 'decline'].includes(String(p.status || '').toLowerCase()))
      .reduce((s, p) => s + safeNum(p.totalUSD || p.totalInvoice || 0), 0)
  );

  return {
    exceptionCount: exceptions.length,
    exceptions,
    posOrderCount: Array.isArray(posOrders) ? posOrders.length : 0,
    posTotalUSD,
    openingBalanceCutoffDate: effectiveCutoffIso,
    ignoredLegacyCount,
  };
}

function reconcileBankStatementImportPure(statementEntries = [], externalRows = []) {
  const erpRows = (Array.isArray(statementEntries) ? statementEntries : []).filter((r) => r && !r.isAnchor);
  const usedErpIds = new Set();
  const matched = [];
  const unmatchedExternal = [];

  for (let i = 0; i < (Array.isArray(externalRows) ? externalRows : []).length; i++) {
    const ext = externalRows[i];
    if (!ext) continue;
    const extDate = toIsoDay(ext.date);
    const extAmt = round2(Math.abs(safeNum(ext.amount)));
    const extDir = String(ext.direction || (safeNum(ext.amount) >= 0 ? 'IN' : 'OUT')).trim().toUpperCase();

    const hit = erpRows.find((r) => {
      if (usedErpIds.has(r.id)) return false;
      const rNet = round2(Math.abs(r.deltaUSD !== 0 ? r.deltaUSD : (r.inUSD || r.outUSD)));
      const rGross = round2(extDir === 'IN' ? r.inUSD : (r.outUSD + r.feeUSD));
      const amtMatches = Math.abs(rNet - extAmt) <= 0.01 || Math.abs(rGross - extAmt) <= 0.01;
      if (!amtMatches) return false;
      if (r.direction !== extDir) return false;
      if (extDate && r.dateIso) {
        const diffDays = Math.abs(new Date(`${extDate}T00:00:00Z`) - new Date(`${r.dateIso}T00:00:00Z`)) / 86400000;
        return diffDays <= 2;
      }
      return true;
    });

    if (hit) {
      usedErpIds.add(hit.id);
      matched.push({ externalRow: ext, erpEntry: { id: hit.id, dateIso: hit.dateIso, ref: hit.ref, type: hit.type, deltaUSD: hit.deltaUSD } });
    } else {
      unmatchedExternal.push({ index: i, ...ext, dateIso: extDate, amount: extAmt, direction: extDir });
    }
  }

  const unmatchedErp = erpRows
    .filter((r) => !usedErpIds.has(r.id))
    .map((r) => ({ id: r.id, dateIso: r.dateIso, ref: r.ref, type: r.type, direction: r.direction, deltaUSD: r.deltaUSD }));

  return {
    readOnly: true,
    mutationsPerformed: 0,
    matchedCount: matched.length,
    unmatchedExternalCount: unmatchedExternal.length,
    unmatchedErpCount: unmatchedErp.length,
    matched,
    unmatchedExternal,
    unmatchedErp,
  };
}

// ── 1. BEIRUT — Field Evidence, Closure Request & SLA Breaches ───────────────

// GET /endpoint/maintenance/sla-breaches
router.get('/maintenance/sla-breaches', requireAgentScope('agentReadOps'), async (req, res, next) => {
  try {
    const branchId = req.query.branchId || 'HQ';
    const orders = await maintenanceSchema
      .find(buildBranchFilter(branchId))
      .select('serviceNumber serviceName serviceDate visitDate status customerName itemDescriptionInfo model technicianAssign branchId')
      .lean();
    const data = computeSlaBreachesPure(orders);
    return res.json({ status: 200, data });
  } catch (err) {
    return next(err);
  }
});

// POST /endpoint/maintenance/:id/field-evidence
router.post('/maintenance/:id/field-evidence', requireAgentScope('agentAttachFieldEvidence'), async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: 'Invalid maintenance order ID.' });

    const order = await maintenanceSchema.findById(safeId).select('status serviceName serviceNumber branchId fieldEvidence').lean();
    if (!order) return res.status(404).json({ status: 404, message: 'Maintenance order not found.' });
    const stLower = String(order.status || '').toLowerCase();
    if (stLower === 'close' || stLower === 'closed' || stLower === 'void') {
      return res.status(409).json({ status: 409, code: 'TICKET_ALREADY_CLOSED', message: 'Cannot attach field evidence to a closed/void maintenance order.' });
    }

    const photos = Array.isArray(req.body?.photos) ? req.body.photos : [];
    if (photos.length === 0) {
      return res.status(400).json({ status: 400, message: 'At least one photo entry is required in photos[].' });
    }

    const evidenceItems = photos.map((p) => ({
      stage: String(p?.stage || 'after').toLowerCase() === 'before' ? 'before' : 'after',
      fileName: String(p?.fileName || 'site_photo.jpg').trim(),
      mimeType: String(p?.mimeType || 'image/jpeg').trim(),
      url: String(p?.url || p?.filePath || '').trim(),
      gps: p?.gps || null,
      capturedAt: p?.capturedAt ? new Date(p.capturedAt) : new Date(),
      caption: String(p?.caption || '').trim(),
      uploadedByTechnician: String(req.body?.technicianName || '').trim(),
      actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'human',
      attachedAt: new Date(),
    }));

    const updated = await maintenanceSchema.findByIdAndUpdate(
      safeId,
      { $push: { fieldEvidence: { $each: evidenceItems } } },
      { new: true, strict: false }
    ).lean();

    await appendHistoryEntry(
      updated,
      req,
      'Attached Field Evidence',
      `${evidenceItems.length} site photo(s) attached to ${updated.serviceName || safeId}${req.body?.technicianName ? ` (Technician: ${req.body.technicianName})` : ''}`,
      { module: 'MAINTENANCE', actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'beirut-ops', branchId: updated.branchId || 'HQ' }
    );

    return res.json({
      status: 200,
      data: {
        id: String(updated._id),
        serviceName: updated.serviceName,
        attachedCount: evidenceItems.length,
        totalEvidenceCount: Array.isArray(updated.fieldEvidence) ? updated.fieldEvidence.length : evidenceItems.length,
        actorAgentId: req.actorAgentId || null,
      },
      message: `Attached ${evidenceItems.length} field evidence photo(s) to ${updated.serviceName || safeId}.`,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /endpoint/maintenance/:id/request-closure
router.patch('/maintenance/:id/request-closure', requireAgentScope('agentAttachFieldEvidence'), async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: 'Invalid maintenance order ID.' });

    const order = await maintenanceSchema.findById(safeId).lean();
    if (!order) return res.status(404).json({ status: 404, message: 'Maintenance order not found.' });

    const existingPhotos = Array.isArray(order.fieldEvidence) ? order.fieldEvidence.length : 0;
    const partsNotes = String(req.body?.partsNotes || req.body?.actionTaken || order.actionTaken || '').trim();
    if (existingPhotos === 0 && !req.body?.evidenceVerified) {
      return res.status(400).json({
        status: 400,
        code: 'FIELD_EVIDENCE_REQUIRED',
        message: 'At least one field evidence photo must be attached before requesting closure.',
      });
    }

    // Never hard-close; transition strictly to Pending Verification for BRANCH_MANAGER / SUPERVISOR / office sign-off
    const updated = await maintenanceSchema.findByIdAndUpdate(
      safeId,
      {
        $set: {
          status: 'Pending Verification',
          ...(partsNotes ? { actionTaken: partsNotes } : {}),
          closureRequestedAt: new Date(),
          closureRequestedByAgentId: req.actorAgentId || req.body?.actorAgentId || 'human',
        },
      },
      { new: true, strict: false }
    ).lean();

    await appendHistoryEntry(
      updated,
      req,
      'Requested Closure',
      `${updated.serviceName || safeId} moved to Pending Verification for supervisor/office sign-off${partsNotes ? ` — ${partsNotes}` : ''}`,
      { module: 'MAINTENANCE', actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'beirut-ops', branchId: updated.branchId || 'HQ' }
    );

    return res.json({
      status: 200,
      data: {
        id: String(updated._id),
        serviceName: updated.serviceName,
        status: updated.status,
        hardClosed: false,
        requiresHumanSignOff: true,
        actorAgentId: req.actorAgentId || null,
      },
      message: `${updated.serviceName || safeId} moved to Pending Verification for supervisor/office sign-off.`,
    });
  } catch (err) {
    return next(err);
  }
});

// ── 2. SHANGHAI — Supplier Quotes, Draft-Only POs & Reorder Candidates ───────

// POST /endpoint/supplier-quotes
router.post('/supplier-quotes', requireAgentScope('agentDraftPO'), async (req, res, next) => {
  try {
    const branchId = req.body?.branchId || req.query.branchId || 'HQ';
    const supplierName = String(req.body?.supplierName || '').trim();
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!supplierName || rawItems.length === 0) {
      return res.status(400).json({ status: 400, message: 'supplierName and non-empty items[] are required.' });
    }

    const catalogItems = await itemSchema.find(buildBranchFilter(branchId)).select('_id itemName itemCostPrice').lean();
    const byId = new Map(catalogItems.map((i) => [String(i._id), i]));
    const byName = new Map(catalogItems.map((i) => [String(i.itemName || '').trim().toUpperCase(), i]));
    const evaluated = evaluatePriceVariancePure(rawItems, byId, byName);

    const created = await SupplierQuote.create({
      tenantId: DEFAULT_TENANT_ID,
      branchId,
      purchaseId: String(req.body?.purchaseId || '').trim(),
      purchaseName: String(req.body?.purchaseName || '').trim(),
      supplierId: String(req.body?.supplierId || '').trim(),
      supplierName,
      supplierReference: String(req.body?.supplierReference || '').trim(),
      currency: String(req.body?.currency || 'USD').toUpperCase() === 'FC' ? 'FC' : 'USD',
      leadTimeDays: Math.max(0, safeNum(req.body?.leadTimeDays)),
      items: evaluated.items,
      totalAmount: evaluated.totalAmount,
      notes: String(req.body?.notes || '').trim(),
      actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'human',
    });

    await appendHistoryEntry(
      created,
      req,
      'Recorded Supplier Quote',
      `Supplier quote from ${supplierName} (${evaluated.items.length} item(s), total ${evaluated.totalAmount}${evaluated.priceVarianceAlert ? ' — >10% price jump flagged' : ''})`,
      { module: 'SUPPLIER QUOTE', actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'shanghai-supply', branchId }
    );

    return res.json({
      status: 200,
      data: created,
      priceVarianceAlert: evaluated.priceVarianceAlert,
      message: `Supplier quote from ${supplierName} recorded.`,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /endpoint/purchaseOrder/from-quote (Draft-Only + >10% Price Jump Alert)
router.post('/purchaseOrder/from-quote', requireAgentScope('agentDraftPO'), async (req, res, next) => {
  try {
    const requestedStatus = String(req.body?.status || 'Draft').trim().toUpperCase();
    if (requestedStatus !== 'DRAFT') {
      return res.status(403).json({
        status: 403,
        code: 'AGENT_PO_DRAFT_ONLY',
        message: 'Forbidden: Purchase Orders created from quotes are strictly Draft-only; human/CEO sign-off is required to approve or pay.',
      });
    }

    const branchId = req.body?.branchId || req.query.branchId || 'HQ';
    let quoteDoc = null;
    if (req.body?.quoteId) {
      const safeQuoteId = toSafeObjectId(req.body.quoteId);
      if (!safeQuoteId) return res.status(400).json({ status: 400, message: 'Invalid quoteId.' });
      quoteDoc = await SupplierQuote.findById(safeQuoteId).lean();
      if (!quoteDoc) return res.status(404).json({ status: 404, message: 'Supplier quote not found.' });
    }

    const supplierName = String(quoteDoc?.supplierName || req.body?.supplierName || '').trim();
    const rawItems = Array.isArray(quoteDoc?.items) && quoteDoc.items.length > 0
      ? quoteDoc.items
      : (Array.isArray(req.body?.items) ? req.body.items : []);

    if (!supplierName || rawItems.length === 0) {
      return res.status(400).json({ status: 400, message: 'Valid quoteId or supplierName + items[] required.' });
    }

    const catalogItems = await itemSchema.find(buildBranchFilter(branchId)).select('_id itemName itemCostPrice').lean();
    const byId = new Map(catalogItems.map((i) => [String(i._id), i]));
    const byName = new Map(catalogItems.map((i) => [String(i.itemName || '').trim().toUpperCase(), i]));
    const evaluated = evaluatePriceVariancePure(rawItems, byId, byName);

    const lastPo = await purchaseOrderSchema.findOne(buildBranchFilter(branchId)).sort({ outNumber: -1 }).select('outNumber').lean();
    const nextOutNumber = (Number(lastPo?.outNumber) || 0) + 1;

    const po = await purchaseOrderSchema.create({
      outNumber: nextOutNumber,
      itemOutDate: new Date(),
      reason: String(req.body?.reason || quoteDoc?.purchaseName || 'Supplier Quote Draft PO').trim(),
      manufacturer: supplierName,
      manufacturerNumber: String(quoteDoc?.supplierReference || req.body?.supplierReference || '').trim(),
      status: 'Draft',
      Converted: false,
      totalUSD: quoteDoc?.currency === 'FC' ? 0 : evaluated.totalAmount,
      totalFC: quoteDoc?.currency === 'FC' ? evaluated.totalAmount : 0,
      total: evaluated.totalAmount,
      itemsQtyArray: evaluated.items.map((it) => ({
        itemId: it.itemId,
        itemName: { _id: it.itemId, itemName: it.itemName },
        itemBuy: it.quantity,
        itemCost: it.unitPrice,
        historicalCostPrice: it.historicalCostPrice,
        priceVariancePct: it.priceVariancePct,
        priceVarianceAlert: it.priceVarianceAlert,
      })),
      description: String(req.body?.notes || quoteDoc?.notes || '').trim(),
      Create: {
        person: req.user?.employeeName || 'Shanghai Desk',
        actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'shanghai-supply',
        date: new Date(),
      },
      branchId,
    });

    if (quoteDoc?._id) {
      await SupplierQuote.findByIdAndUpdate(quoteDoc._id, { $set: { status: 'Converted' } }).catch(() => {});
    }

    await appendHistoryEntry(
      po,
      req,
      'Created Draft',
      `Draft PO-${String(nextOutNumber).padStart(6, '0')} for ${supplierName} (total ${evaluated.totalAmount}${evaluated.priceVarianceAlert ? ' — WARNING: >10% price jump flagged' : ''})`,
      { module: 'PURCHASE ORDER', actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'shanghai-supply', branchId }
    );

    return res.json({
      status: 200,
      data: po,
      poNumber: `PO-${String(nextOutNumber).padStart(6, '0')}`,
      poStatus: 'Draft',
      priceVarianceAlert: evaluated.priceVarianceAlert,
      flaggedItems: evaluated.items.filter((i) => i.priceVarianceAlert),
      actorAgentId: req.actorAgentId || null,
      message: `Draft PO-${String(nextOutNumber).padStart(6, '0')} created for ${supplierName}${evaluated.priceVarianceAlert ? ' (WARNING: >10% price jump flagged)' : ''}.`,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /endpoint/items/reorder-candidates
router.get('/items/reorder-candidates', requireAgentScope('agentReadSupply'), async (req, res, next) => {
  try {
    const branchId = req.query.branchId || 'HQ';
    const [items, openPurchases] = await Promise.all([
      itemSchema.find(buildBranchFilter(branchId)).select('_id itemName itemBrand itemQuantity minStock itemMinStock reorderLevel itemCostPrice branchId').lean(),
      purchaseSchema.find(buildBranchFilter(branchId)).select('status items branchId').lean(),
    ]);
    const candidates = computeReorderCandidatesPure(items, openPurchases);
    return res.json({ status: 200, count: candidates.length, data: candidates });
  } catch (err) {
    return next(err);
  }
});

// ── 3. ZURICH & GENEVA — A/R Aging, Collection Logs, Stale Quotes & Reconciliation ──

// GET /endpoint/ar-aging/actionable
router.get('/ar-aging/actionable', requireAgentScope('agentReadFinance'), async (req, res, next) => {
  try {
    const branchId = req.query.branchId || 'HQ';
    const cooldownDays = Math.max(1, Math.min(Number(req.query.cooldownDays) || 7, 60));
    const [invoices, customers, collectionLogs] = await Promise.all([
      invoiceSchema
        .find({ ...buildBranchFilter(branchId), balanceDue: { $gt: 0 } })
        .select('_id invoiceNumber invoiceName invoiceDate invoiceDueDate status balanceDue customerName customerId note isDisputed collectionOptOut branchId')
        .lean(),
      customerSchema
        .find(buildBranchFilter(branchId))
        .select('_id Customer customerFullName customerCompanyPhone customerPhone customerEmail credit isVip collectionOptOut collectionHold')
        .lean(),
      InvoiceCollectionLog.find({ tenantId: DEFAULT_TENANT_ID }).sort({ createdAt: -1 }).limit(1000).lean(),
    ]);

    const data = computeActionableArAgingPure({ invoices, customers, collectionLogs, cooldownDays });
    return res.json({ status: 200, data });
  } catch (err) {
    return next(err);
  }
});

// POST /endpoint/invoice/:id/collection-log
router.post('/invoice/:id/collection-log', requireAgentScope('agentLogCollection'), async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: 'Invalid invoice ID.' });

    const inv = await invoiceSchema.findById(safeId).select('_id invoiceName invoiceNumber customerName branchId').lean();
    if (!inv) return res.status(404).json({ status: 404, message: 'Invoice not found.' });

    const channelRaw = String(req.body?.channel || 'whatsapp').trim().toLowerCase();
    const channel = ['whatsapp', 'email', 'phone'].includes(channelRaw) ? channelRaw : 'whatsapp';
    const promiseDate = req.body?.promiseToPayDate ? new Date(req.body.promiseToPayDate) : null;

    const log = await InvoiceCollectionLog.create({
      tenantId: DEFAULT_TENANT_ID,
      branchId: inv.branchId || req.body?.branchId || 'HQ',
      invoiceId: String(inv._id),
      invoiceName: inv.invoiceName || (inv.invoiceNumber ? `INV-${String(inv.invoiceNumber).padStart(6, '0')}` : ''),
      customerId: String(inv.customerName?._id || '').trim(),
      customerName: resolveCustomerName(inv.customerName),
      channel,
      promiseToPayDate: promiseDate && !isNaN(promiseDate.getTime()) ? promiseDate : null,
      notes: String(req.body?.notes || '').trim(),
      actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'human',
    });

    await appendHistoryEntry(
      log,
      req,
      'Logged Collection Touch',
      `${log.invoiceName || safeId} (${log.customerName || 'Client'}) via ${channel}${log.notes ? ` — ${log.notes}` : ''}`,
      { module: 'INVOICE COLLECTION', actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'geneva-legal', branchId: log.branchId || 'HQ' }
    );

    return res.json({
      status: 200,
      data: log,
      invoiceStatusModified: false,
      message: `Collection follow-up logged for ${log.invoiceName || safeId} via ${channel}.`,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /endpoint/estimation/stale
router.get('/estimation/stale', requireAnyAgentScope(['agentReadOps', 'agentReadFinance']), async (req, res, next) => {
  try {
    const branchId = req.query.branchId || 'HQ';
    const minAgeDays = Math.max(1, Math.min(Number(req.query.minAgeDays) || 7, 365));
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - minAgeDays);

    const rows = await estimationSchema
      .find({
        ...buildBranchFilter(branchId),
        estimateDate: { $lte: cutoff },
        status: { $nin: ['Converted', 'Decline', 'Void', 'Voided'] },
      })
      .select('_id estimateNumber estimateName estimateDate status totalInvoice customerName estimateSubject branchId')
      .sort({ estimateDate: 1 })
      .limit(200)
      .lean();

    const data = rows.map((q) => ({
      id: String(q._id),
      estimateName: q.estimateName || (q.estimateNumber ? `Q-${String(q.estimateNumber).padStart(6, '0')}` : ''),
      estimateDate: toIsoDay(q.estimateDate),
      status: q.status,
      totalInvoice: round2(safeNum(q.totalInvoice)),
      customerName: resolveCustomerName(q.customerName),
      subject: String(q.estimateSubject || '').trim(),
      branchId: q.branchId || 'HQ',
    }));

    return res.json({ status: 200, minAgeDays, count: data.length, data });
  } catch (err) {
    return next(err);
  }
});

// GET /endpoint/reconciliation/exceptions (requires agentReadFinance + posViewAllTerminals: true for agents)
router.get('/reconciliation/exceptions', requireAgentScope('agentReadFinance'), async (req, res, next) => {
  try {
    if (req.user?.isAgentServiceAccount && req.user.posViewAllTerminals !== true) {
      return res.status(403).json({
        status: 403,
        code: 'POS_ALL_TERMINALS_REQUIRED',
        message: 'Forbidden: Reconciliation exceptions endpoint requires posViewAllTerminals: true.',
      });
    }

    const branchId = req.query.branchId || 'HQ';
    const bFilter = buildBranchFilter(branchId);
    const [bankBalances, bankAccounts, expenses, itemPurchases, invoices, posOrders] = await Promise.all([
      computeBranchBankBalances({ branchId, activeOnly: false }),
      bankAccountSchema.find({ ...bFilter, isActive: { $ne: false } }).select('openingBalanceDate isActive').lean(),
      expenseSchema.find({ ...bFilter, isAutoBankFee: true }).select('expenseNumber isAutoBankFee sourceRef').lean(),
      itemPurchaseSchema.find(bFilter).select('itemPurchaseNumber itemPurchaseDate payments').lean(),
      invoiceSchema.find({ ...bFilter, CheckTvA: true }).select('invoiceName status totalInvoice tax CheckTvA').lean(),
      posSchema.find(bFilter).select('status totalUSD totalInvoice').lean(),
    ]);

    const data = computeReconciliationExceptionsPure({ bankBalances, bankAccounts, expenses, itemPurchases, invoices, posOrders });
    return res.json({ status: 200, data });
  } catch (err) {
    return next(err);
  }
});

// POST /endpoint/bank-accounts/:id/reconcile-import (Strictly Read-Only Comparison — Zero Mutations)
router.post('/bank-accounts/:id/reconcile-import', requireAgentScope('agentReadFinance'), async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: 'Invalid bank account ID.' });

    const externalRows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    if (externalRows.length === 0) {
      return res.status(400).json({ status: 400, message: 'Non-empty rows[] array of external statement transactions is required.' });
    }

    const statement = await computeBankAccountStatement({
      accountId: safeId,
      branchId: req.body?.branchId || req.query.branchId || 'HQ',
      fromDate: req.body?.fromDate || null,
      toDate: req.body?.toDate || null,
    });
    if (!statement) return res.status(404).json({ status: 404, message: 'Bank account not found.' });

    const comparison = reconcileBankStatementImportPure(statement.entries, externalRows);
    await appendHistoryEntry(
      String(safeId),
      req,
      'Reconciled Bank Statement',
      `Read-only import for ${statement.account.name}: ${comparison.matchedCount} matched, ${comparison.unmatchedExternalCount} unmatched external, ${comparison.unmatchedErpCount} unmatched ERP`,
      { module: 'BANK RECONCILIATION', actorAgentId: req.actorAgentId || req.body?.actorAgentId || 'zurich-finance', branchId: req.body?.branchId || req.query.branchId || 'HQ' }
    );
    return res.json({
      status: 200,
      data: {
        accountName: statement.account.name,
        liveBalanceUSD: statement.summary.liveBalanceUSD,
        ...comparison,
      },
      message: `Read-only reconciliation completed for ${statement.account.name}: ${comparison.matchedCount} matched, ${comparison.unmatchedExternalCount} unmatched external, ${comparison.unmatchedErpCount} unmatched ERP.`,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports.computeSlaBreachesPure = computeSlaBreachesPure;
module.exports.evaluatePriceVariancePure = evaluatePriceVariancePure;
module.exports.computeReorderCandidatesPure = computeReorderCandidatesPure;
module.exports.computeActionableArAgingPure = computeActionableArAgingPure;
module.exports.computeReconciliationExceptionsPure = computeReconciliationExceptionsPure;
module.exports.resolveOpeningBalanceCutoffIso = resolveOpeningBalanceCutoffIso;
module.exports.reconcileBankStatementImportPure = reconcileBankStatementImportPure;
