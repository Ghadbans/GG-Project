import React, { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import { Box, Collapse, CircularProgress, Typography, Chip } from '@mui/material';
import { ENDPOINT_URL } from '../../../apiConfig';

// In-memory cache per `${type}:${id}` so collapsing & re-expanding a row is instant without refetching
const detailCache = new Map();

const ENDPOINT_MAP = {
  expense: (id) => `${ENDPOINT_URL}/get-expense/${id}`,
  itemPurchase: (id) => `${ENDPOINT_URL}/get-itemPurchase/${id}`,
  payroll: (id) => `${ENDPOINT_URL}/get-payRoll/${id}`,
  pos: (id) => `${ENDPOINT_URL}/get-pos/${id}`,
  payment: (id) => `${ENDPOINT_URL}/get-payment/${id}`,
};

const isCleanMongoId = (v) => /^[a-f0-9]{24}$/i.test(String(v || '').trim());

const fmtNum = (val, decimals = 2) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return (0).toFixed(decimals);
  return n.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const fmtDateTime = (primaryDate, fallbackDate) => {
  const d = primaryDate || fallbackDate;
  if (!d) return '—';
  const parsed = dayjs(d);
  return parsed.isValid() ? parsed.format('DD/MM/YYYY HH:mm') : String(d);
};

const resolveActualCurrencyLabel = (fcVal, usdVal, fallbackCode = '') => {
  const hasFC = Math.abs(Number(fcVal) || 0) > 0;
  const hasUSD = Math.abs(Number(usdVal) || 0) > 0;
  if (hasFC && !hasUSD) return 'FC';
  if (hasUSD && !hasFC) return 'USD';
  if (hasFC && hasUSD) return 'USD + FC';
  return fallbackCode || 'USD';
};

const subThStyle = {
  border: '1px solid #cbd5e1',
  backgroundColor: '#e8f7fe',
  color: '#1e293b',
  padding: '4px 8px',
  fontSize: '11px',
  fontWeight: 700,
  textAlign: 'left',
};

const subTdStyle = {
  border: '1px solid #e2e8f0',
  padding: '4px 8px',
  fontSize: '11.5px',
  color: '#334155',
};

const metaGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
  gap: '8px',
  marginBottom: '8px',
};

const metaCardStyle = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '6px',
  padding: '6px 10px',
};

function MetaItem({ label, value }) {
  return (
    <div style={metaCardStyle}>
      <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
        {label}
      </div>
      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', marginTop: '2px', wordBreak: 'break-word' }}>
        {value !== undefined && value !== null && String(value).trim() !== '' ? value : '—'}
      </div>
    </div>
  );
}

/**
 * Smooth slide-down detail panel for Expenses Daily Information -> VIEW PER DAY (Rule 248 + Rule 249).
 * Reuses already-loaded row data first, lazy-fetches full line-item details by `_id`
 * only when expanded, and detects each record's true currency (FC vs USD) across all 5 tables.
 * Always hidden during printing via `.no-print`.
 */
export default function DailyRowDetailPanel({
  type,
  item,
  open,
  colSpan = 7,
  formatUSD,
  formatFC,
  rowFC,
  rowUSD,
}) {
  const recordId = String(item?._id || item?.paymentId || '').trim();
  const cacheKey = `${type}:${recordId}`;
  const [detail, setDetail] = useState(() => detailCache.get(cacheKey) || item || {});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !recordId || !isCleanMongoId(recordId)) return;

    const cached = detailCache.get(cacheKey);
    if (cached) {
      setDetail({ ...item, ...cached });
      return;
    }

    const needsLazyFetch =
      (type === 'itemPurchase' && (!Array.isArray(item?.items) || item.items.length === 0)) ||
      (type === 'pos' && (!Array.isArray(item?.items) || item.items.length === 0)) ||
      (type === 'expense' && !item?.Create && !item?.createdAt) ||
      (type === 'payroll' && item?.basicSalary === undefined && item?.totalPaid === undefined && !item?.Create) ||
      (type === 'payment' && (!Array.isArray(item?.TotalAmount) || !item?.Create));

    if (!needsLazyFetch) {
      setDetail(item || {});
      return;
    }

    const urlBuilder = ENDPOINT_MAP[type];
    if (!urlBuilder) return;

    let cancelled = false;
    setLoading(true);
    axios
      .get(urlBuilder(recordId))
      .then((res) => {
        if (cancelled) return;
        const fetched = res?.data?.data || res?.data || {};
        if (fetched && typeof fetched === 'object') {
          const merged = { ...item, ...fetched };
          detailCache.set(cacheKey, merged);
          setDetail(merged);
        }
      })
      .catch(() => {
        if (!cancelled) setDetail(item || {});
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, type, recordId, cacheKey]);

  const doc = detail || item || {};
  const usd = (v) => (typeof formatUSD === 'function' ? formatUSD(v) : `$ ${fmtNum(v)}`);
  const fc = (v) => (typeof formatFC === 'function' ? formatFC(v) : `FC ${fmtNum(v)}`);

  const renderExpenseBody = () => {
    const category =
      typeof doc.expenseCategory === 'object'
        ? (doc.expenseCategory?.expensesCategory || doc.expenseCategory?.name || '')
        : (doc.expenseCategory || '');
    const accountTarget =
      doc.accountNameInfo?.name ||
      (Array.isArray(doc.employee) ? doc.employee.join(', ') : doc.employee) ||
      '';
    const expFC = rowFC !== undefined ? Number(rowFC) || 0 : ((Number(doc.amount) || 0) > 0 ? Number(doc.amount) : 0);
    const expUSD = rowUSD !== undefined ? Number(rowUSD) || 0 : ((Number(doc.amount) || 0) === 0 ? (Number(doc.total) || 0) : 0);
    const currLabel = resolveActualCurrencyLabel(expFC, expUSD);
    const isExpFC = currLabel === 'FC';
    const paymentMethod = doc.paymentMethod || doc.modes || doc.accountName || 'Cash';
    const recordedBy = doc.Create?.person || doc.createdBy || doc.userName || '—';
    const refLabel = doc.reference || doc.receiptNumber || doc.ReferenceName || `D-${String(doc.expenseNumber || '').padStart(6, '0')}`;
    const empRows = Array.isArray(doc.employeeName) ? doc.employeeName : [];

    return (
      <>
        <div style={metaGridStyle}>
          <MetaItem label="Category" value={category} />
          <MetaItem label="Account / Payment Method" value={`${doc.accountName || '—'} (${paymentMethod} • ${currLabel})`} />
          <MetaItem label="Linked Account / Project" value={accountTarget} />
          <MetaItem label="Recorded By" value={recordedBy} />
          <MetaItem label="Date / Time" value={fmtDateTime(doc.createdAt || doc.expenseDate, doc.expenseDate)} />
          <MetaItem label="Receipt / Reference" value={refLabel} />
        </div>
        <div style={{ ...metaCardStyle, marginBottom: empRows.length > 0 ? '8px' : 0 }}>
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Full Description</div>
          <div style={{ fontSize: '12px', color: '#0f172a', marginTop: '2px', whiteSpace: 'pre-wrap' }}>
            {doc.description || '—'}
          </div>
        </div>
        {empRows.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
            <thead>
              <tr>
                <th style={subThStyle}>#</th>
                <th style={subThStyle}>Employee</th>
                <th style={{ ...subThStyle, textAlign: 'right' }}>Amount / Advance</th>
              </tr>
            </thead>
            <tbody>
              {empRows.map((emp, idx) => (
                <tr key={emp.idRow || emp.idInfo || idx}>
                  <td style={subTdStyle}>{idx + 1}</td>
                  <td style={subTdStyle}>{emp.employee || emp.name || '—'}</td>
                  <td style={{ ...subTdStyle, textAlign: 'right', fontWeight: 600 }}>
                    {isExpFC && Number(emp.amountFC ?? 0) > 0
                      ? fc(emp.amountFC)
                      : (isExpFC && Number(emp.total || 0) >= 1000 ? fc(emp.total) : usd(emp.total || 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </>
    );
  };

  const renderItemPurchaseBody = () => {
    const supplierRef = [doc.manufacturer, doc.manufacturerNumber].filter(Boolean).join(' / ') || doc.supplierName || '—';
    const linkedProj = doc.projectName?.name || doc.projectName?.projectName || doc.reason || '—';
    const linkedPO = doc.POID || doc.ReferenceName || '—';
    const items = Array.isArray(doc.items) ? doc.items : [];
    const ipFC = rowFC !== undefined ? Number(rowFC) || 0 : (Number(doc.paymentFC ?? doc.totalFC ?? 0) || 0);
    const ipUSD = rowUSD !== undefined ? Number(rowUSD) || 0 : (Number(doc.paymentUSD ?? doc.totalUSD ?? 0) || 0);
    const currLabel = resolveActualCurrencyLabel(ipFC, ipUSD);
    const isIpFC = currLabel === 'FC';

    return (
      <>
        <div style={metaGridStyle}>
          <MetaItem label="Supplier / Reference" value={supplierRef} />
          <MetaItem label="Linked Project / Account" value={linkedProj} />
          <MetaItem label="Purchase Request / Ref" value={linkedPO} />
          <MetaItem label="Payment Mode / Currency" value={`${doc.paymentModes || doc.mode || 'Cash'} • ${currLabel}`} />
          <MetaItem label="Recorded By" value={doc.Create?.person || '—'} />
          <MetaItem label="Date / Time" value={fmtDateTime(doc.createdAt || doc.itemPurchaseDate, doc.paymentDate)} />
        </div>
        {items.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
            <thead>
              <tr>
                <th style={{ ...subThStyle, width: '36px' }}>#</th>
                <th style={subThStyle}>Item Name / Description</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '80px' }}>Qty</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '110px' }}>Unit Price</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '120px' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => {
                const name =
                  (typeof it.itemName === 'object' ? it.itemName?.itemName : it.itemName) ||
                  it.itemDescription ||
                  it.newDescription ||
                  '—';
                const qty = Number(it.itemQty ?? it.qty ?? it.itemBuy ?? 0) || 0;
                const priceFC = Number(it.itemPriceFC ?? it.itemCostFC ?? 0) || 0;
                const totalFC = Number(it.totalAmountFC ?? 0) || 0;
                const priceUSD = Number(it.itemRate ?? it.itemCost ?? it.cost ?? 0) || 0;
                const totalUSD = Number(it.totalAmountUSD ?? it.itemAmount ?? (qty * priceUSD)) || 0;
                const useFC = (isIpFC && totalUSD === 0) || (priceFC > 0 && priceUSD === 0) || (isIpFC && priceUSD >= 1000);
                const displayPrice = useFC ? fc(priceFC > 0 ? priceFC : priceUSD) : usd(priceUSD);
                const displayTotal = useFC ? fc(totalFC > 0 ? totalFC : totalUSD) : usd(totalUSD);
                return (
                  <tr key={it.idRow || it._id || idx}>
                    <td style={subTdStyle}>{idx + 1}</td>
                    <td style={subTdStyle}>
                      <strong>{name}</strong>
                      {it.itemDescription && it.itemDescription !== name ? (
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{it.itemDescription}</div>
                      ) : null}
                    </td>
                    <td style={{ ...subTdStyle, textAlign: 'right' }}>{qty}</td>
                    <td style={{ ...subTdStyle, textAlign: 'right' }}>{displayPrice}</td>
                    <td style={{ ...subTdStyle, textAlign: 'right', fontWeight: 600 }}>{displayTotal}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <Typography variant="caption" color="text.secondary">
            {doc.description || 'No line items recorded on this item purchase.'}
          </Typography>
        )}
      </>
    );
  };

  const renderPayrollBody = () => {
    const empName = typeof doc.employeeName === 'object' ? doc.employeeName?.name : (doc.employeeName || '—');
    const monthStr = doc.month ? dayjs(doc.month).format('MMMM YYYY') : '—';
    const basicSalary = Number(doc.basicSalary ?? doc.salary ?? doc.earningSalary ?? 0) || 0;
    const bonus = Number(doc.bonus ?? doc.bouns ?? 0) || 0;
    const allowances =
      (Number(doc.transportEarning ?? doc.basicTransport ?? doc.transport ?? 0) || 0) +
      (Number(doc.foodEarning ?? doc.foodBasic ?? doc.food ?? 0) || 0) +
      (Number(doc.bounceAllowancesEarning ?? doc.bounceAllowances ?? doc.allowance ?? 0) || 0) +
      (Number(doc.otherEarning ?? doc.other ?? 0) || 0);
    const advances = Number(doc.advancedSalary ?? doc.credit ?? doc.advance ?? doc.loan ?? 0) || 0;
    const deductions =
      (Number(doc.totalActualDeduction ?? doc.deduction ?? doc.deductions ?? 0) || 0) +
      (Number(doc.itemLost ?? doc.lost ?? 0) || 0);
    const netUSD = rowUSD !== undefined ? Number(rowUSD) || 0 : (Number(doc.amountPayUSD ?? 0) || 0);
    const netFC = rowFC !== undefined ? Number(rowFC) || 0 : (Number(doc.amountPayFC ?? 0) || 0);

    // Rule 249: Payroll salary/earning/deduction base fields are stored in FC when paid in FC (or basicSalary >= 5000)
    const payCurrency = resolveActualCurrencyLabel(netFC, netUSD, basicSalary >= 5000 ? 'FC' : 'USD');
    const isPayrollFC = payCurrency === 'FC' || basicSalary >= 5000 || Number(doc.rate || 0) > 1;
    const fmtPay = (v) => (isPayrollFC ? fc(v) : usd(v));
    const netPaidDisplay =
      netFC > 0 && netUSD === 0
        ? fc(netFC)
        : netUSD > 0 && netFC === 0
          ? usd(netUSD)
          : `${usd(netUSD)} | ${fc(netFC)}`;

    return (
      <div style={metaGridStyle}>
        <MetaItem label="Employee" value={empName} />
        <MetaItem label="Payroll Month" value={monthStr} />
        <MetaItem label="Basic Salary / Days" value={`${fmtPay(basicSalary)}${doc.daysOpen ? ` (${doc.daysOpen} days)` : ''}`} />
        <MetaItem label="Bonus & Allowances" value={fmtPay(bonus + allowances)} />
        <MetaItem label="Advances / Deductions" value={fmtPay(advances + deductions)} />
        <MetaItem label="Net Paid" value={netPaidDisplay} />
        <MetaItem label="Payment Method / Currency" value={`${doc.paymentMethod || doc.mode || 'Cash'} • ${payCurrency}`} />
        <MetaItem label="Date / Time" value={fmtDateTime(doc.createdAt || doc.payDate, doc.payDate)} />
      </div>
    );
  };

  const renderPosBody = () => {
    const customer =
      doc.customerName?.Customer ||
      doc.customerName?.customerName ||
      (typeof doc.customerName === 'string' ? doc.customerName : 'Walk-In Customer');
    const terminal = doc.posTerminalName || 'POS ONE';
    const cashier = doc.cashierName || doc.Create?.person || (typeof doc.Create === 'string' ? doc.Create : '—');
    const posFC = rowFC !== undefined ? Number(rowFC) || 0 : (Number(doc.amountTotalFc ?? doc.totalFC ?? 0) || 0);
    const posUSD = rowUSD !== undefined ? Number(rowUSD) || 0 : (Number(doc.amountTotalUsd ?? doc.amount ?? 0) || 0);
    const actualCurr = resolveActualCurrencyLabel(posFC, posUSD, 'FC');
    const currencyInfo = [
      doc.paymentMethod || doc.modes || 'Cash',
      actualCurr,
      doc.rate || doc.exchangeRateUsed ? `@ ${doc.rate || doc.exchangeRateUsed}` : '',
    ].filter(Boolean).join(' • ');
    const items = Array.isArray(doc.items) ? doc.items : [];
    const refunds = Array.isArray(doc.refunds) ? doc.refunds : [];
    const hasRefund = doc.status === 'Refunded' || (Number(doc.refundUSD) || 0) > 0 || (Number(doc.refundFC) || 0) > 0 || refunds.length > 0;

    // Rule 249: Shop POS catalog line prices (`itemRate`, `itemAmount`) are stored in FC (secondary currency)
    // whenever `totalFC` > 0, `rate` > 1, or line rate/subTotal is in FC scale
    const lineItemsAreFC =
      (Number(doc.totalFC) || 0) > 0 ||
      Math.abs(posFC) > 0 ||
      (Number(doc.rate) || 0) > 1 ||
      items.some((it) => Number(it.itemRate ?? it.price ?? 0) >= 500);
    const fmtPosLine = (v) => (lineItemsAreFC ? fc(v) : usd(v));

    return (
      <>
        <div style={metaGridStyle}>
          <MetaItem label="Customer" value={customer} />
          <MetaItem label="Terminal / Cashier" value={`${terminal} (${cashier})`} />
          <MetaItem label="Method / Currency" value={currencyInfo} />
          <MetaItem label="Status" value={doc.status || 'Paid'} />
          <MetaItem label="Date / Time" value={fmtDateTime(doc.createdAt || doc.invoiceDate, doc.invoiceDate)} />
          {hasRefund && (
            <MetaItem
              label="Refund Returned"
              value={`${usd(doc.refundUSD || 0)} | ${fc(doc.refundFC || 0)}`}
            />
          )}
        </div>
        {items.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
            <thead>
              <tr>
                <th style={{ ...subThStyle, width: '36px' }}>#</th>
                <th style={subThStyle}>Item</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '70px' }}>Qty</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '120px' }}>Price</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '130px' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => {
                const name =
                  (typeof it.itemName === 'object' ? it.itemName?.itemName : it.itemName) ||
                  it.itemDescription ||
                  '—';
                const qty = Number(it.itemQty ?? it.qty ?? 0) || 0;
                const rate = Number(it.itemRate ?? it.price ?? 0) || 0;
                const total = Number(it.itemAmount ?? (qty * rate)) || 0;
                return (
                  <tr key={it.idRow || it._id || idx}>
                    <td style={subTdStyle}>{idx + 1}</td>
                    <td style={subTdStyle}>{name}</td>
                    <td style={{ ...subTdStyle, textAlign: 'right' }}>{qty}</td>
                    <td style={{ ...subTdStyle, textAlign: 'right' }}>{fmtPosLine(rate)}</td>
                    <td style={{ ...subTdStyle, textAlign: 'right', fontWeight: 600 }}>{fmtPosLine(total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <Typography variant="caption" color="text.secondary">
            No line items found on this POS receipt.
          </Typography>
        )}
      </>
    );
  };

  const renderPaymentBody = () => {
    const customer =
      doc.customerName?.Customer ||
      doc.customerName?.customerName ||
      (typeof doc.customerName === 'string' ? doc.customerName : '—');
    const pmtFC = rowFC !== undefined ? Number(rowFC) || 0 : (Number(doc.amountTotalFc ?? doc.amountFC ?? 0) || 0);
    const pmtUSD = rowUSD !== undefined ? Number(rowUSD) || 0 : (Number(doc.amountTotalUsd ?? doc.amountUSD ?? 0) || 0);
    // Rule 249: Derive currency label from actual collected FC vs USD amounts (never hardcode USD for FC payments)
    const actualCurr = resolveActualCurrencyLabel(pmtFC, pmtUSD, doc.currencyCode || 'USD');
    const methodInfo = [
      doc.modes ? String(doc.modes).toUpperCase() : 'CASH',
      actualCurr,
      doc.exchangeRateUsed && actualCurr !== 'USD' ? `@ ${doc.exchangeRateUsed}` : '',
    ].filter(Boolean).join(' • ');
    const linkedInvoices = Array.isArray(doc.TotalAmount) ? doc.TotalAmount : [];
    const creditVal = Number(doc.remaining ?? doc.credit ?? 0) || 0;

    return (
      <>
        <div style={metaGridStyle}>
          <MetaItem label="Customer" value={customer} />
          <MetaItem label="Payment Method / Currency" value={methodInfo} />
          <MetaItem label="Credit / Remaining" value={usd(creditVal)} />
          <MetaItem label="Collected By" value={doc.Create?.person || doc.createdBy || '—'} />
          <MetaItem label="Date / Time" value={fmtDateTime(doc.createdAt || doc.paymentDate, doc.paymentDate)} />
          <MetaItem label="Notes / Description" value={doc.description || '—'} />
        </div>
        {linkedInvoices.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
            <thead>
              <tr>
                <th style={{ ...subThStyle, width: '36px' }}>#</th>
                <th style={subThStyle}>Linked Document</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '130px' }}>Amount Applied</th>
              </tr>
            </thead>
            <tbody>
              {linkedInvoices.map((inv, idx) => (
                <tr key={inv.id || idx}>
                  <td style={subTdStyle}>{idx + 1}</td>
                  <td style={subTdStyle}>
                    <strong>
                      {inv.prefix || (doc.reason === 'Project' ? 'P-' : 'INV-')}
                      {String(inv.Ref || '').padStart(6, '0')}
                    </strong>
                  </td>
                  <td style={{ ...subTdStyle, textAlign: 'right', fontWeight: 600 }}>
                    {doc.transactionType === 'Refund' ? '-' : ''}{usd(inv.total ?? 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </>
    );
  };

  const titleByType = {
    expense: 'Expense Details',
    itemPurchase: 'Item Purchase Details & Line Items',
    payroll: 'Payroll Breakdown',
    pos: 'POS Receipt Details & Line Items',
    payment: 'Payment Received Details & Linked Invoices',
  };

  return (
    <tr className="no-print">
      <td
        colSpan={colSpan}
        style={{
          padding: 0,
          border: open ? '1px solid #cbd5e1' : 'none',
          backgroundColor: '#f8fafc',
        }}
      >
        <Collapse in={open} timeout="auto" unmountOnExit>
          <Box sx={{ p: 1.5, borderLeft: '3px solid #30368a', bgcolor: '#f8fafc' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '12px', color: '#202a5a', textTransform: 'uppercase' }}>
                {titleByType[type] || 'Details'}
              </Typography>
              {loading && (
                <Chip
                  size="small"
                  icon={<CircularProgress size={12} />}
                  label="Loading details..."
                  sx={{ height: 22, fontSize: '11px' }}
                />
              )}
            </Box>
            {type === 'expense' && renderExpenseBody()}
            {type === 'itemPurchase' && renderItemPurchaseBody()}
            {type === 'payroll' && renderPayrollBody()}
            {type === 'pos' && renderPosBody()}
            {type === 'payment' && renderPaymentBody()}
          </Box>
        </Collapse>
      </td>
    </tr>
  );
}
