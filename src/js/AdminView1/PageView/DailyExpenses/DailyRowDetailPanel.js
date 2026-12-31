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
 * Smooth slide-down detail panel for Expenses Daily Information -> VIEW PER DAY (Rule 248).
 * Reuses already-loaded row data first and lazy-fetches full line-item details by `_id`
 * only when expanded. Always hidden during printing via `.no-print`.
 */
export default function DailyRowDetailPanel({
  type,
  item,
  open,
  colSpan = 7,
  formatUSD,
  formatFC,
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

    // Decide whether we already have all needed fields on the row or need a lazy fetch by _id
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
    const paymentMethod = doc.paymentMethod || doc.modes || doc.accountName || 'Cash';
    const recordedBy = doc.Create?.person || doc.createdBy || doc.userName || '—';
    const refLabel = doc.reference || doc.receiptNumber || doc.ReferenceName || `D-${String(doc.expenseNumber || '').padStart(6, '0')}`;
    const empRows = Array.isArray(doc.employeeName) ? doc.employeeName : [];

    return (
      <>
        <div style={metaGridStyle}>
          <MetaItem label="Category" value={category} />
          <MetaItem label="Account / Payment Method" value={`${doc.accountName || '—'} (${paymentMethod})`} />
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
                  <td style={{ ...subTdStyle, textAlign: 'right', fontWeight: 600 }}>{usd(emp.total || 0)}</td>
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

    return (
      <>
        <div style={metaGridStyle}>
          <MetaItem label="Supplier / Reference" value={supplierRef} />
          <MetaItem label="Linked Project / Account" value={linkedProj} />
          <MetaItem label="Purchase Request / Ref" value={linkedPO} />
          <MetaItem label="Payment Mode" value={doc.paymentModes || doc.mode || 'Cash'} />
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
                const price = Number(it.itemRate ?? it.itemCost ?? it.cost ?? 0) || 0;
                const lineTotal = Number(it.totalAmountUSD ?? it.itemAmount ?? (qty * price)) || 0;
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
                    <td style={{ ...subTdStyle, textAlign: 'right' }}>{usd(price)}</td>
                    <td style={{ ...subTdStyle, textAlign: 'right', fontWeight: 600 }}>{usd(lineTotal)}</td>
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
    const allowances = (Number(doc.transport ?? 0) || 0) + (Number(doc.food ?? 0) || 0) + (Number(doc.allowance ?? 0) || 0);
    const advances = Number(doc.credit ?? doc.advance ?? doc.loan ?? 0) || 0;
    const deductions = Number(doc.deduction ?? doc.deductions ?? doc.lost ?? 0) || 0;
    const netUSD = Number(doc.amountPayUSD ?? doc.totalPaid ?? 0) || 0;
    const netFC = Number(doc.amountPayFC ?? 0) || 0;

    return (
      <div style={metaGridStyle}>
        <MetaItem label="Employee" value={empName} />
        <MetaItem label="Payroll Month" value={monthStr} />
        <MetaItem label="Basic Salary / Days" value={`${usd(basicSalary)}${doc.daysOpen ? ` (${doc.daysOpen} days)` : ''}`} />
        <MetaItem label="Bonus & Allowances" value={usd(bonus + allowances)} />
        <MetaItem label="Advances / Deductions" value={usd(advances + deductions)} />
        <MetaItem label="Net Paid" value={`${usd(netUSD)} | ${fc(netFC)}`} />
        <MetaItem label="Payment Method" value={doc.paymentMethod || doc.mode || 'Cash'} />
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
    const cashier = doc.cashierName || doc.Create?.person || '—';
    const currencyInfo = [
      doc.paymentMethod || doc.modes || 'Cash',
      doc.currencyCode || '',
      doc.exchangeRateUsed ? `@ ${doc.exchangeRateUsed}` : '',
    ].filter(Boolean).join(' • ');
    const items = Array.isArray(doc.items) ? doc.items : [];
    const refunds = Array.isArray(doc.refunds) ? doc.refunds : [];
    const hasRefund = doc.status === 'Refunded' || (Number(doc.refundUSD) || 0) > 0 || (Number(doc.refundFC) || 0) > 0 || refunds.length > 0;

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
                <th style={{ ...subThStyle, textAlign: 'right', width: '110px' }}>Price</th>
                <th style={{ ...subThStyle, textAlign: 'right', width: '120px' }}>Total</th>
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
                    <td style={{ ...subTdStyle, textAlign: 'right' }}>{usd(rate)}</td>
                    <td style={{ ...subTdStyle, textAlign: 'right', fontWeight: 600 }}>{usd(total)}</td>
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
    const methodInfo = [
      doc.modes ? String(doc.modes).toUpperCase() : 'CASH',
      doc.currencyCode || '',
      doc.exchangeRateUsed ? `@ ${doc.exchangeRateUsed}` : '',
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
