import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Chip,
  CircularProgress,
  InputAdornment,
  Tooltip,
  Paper,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  Print as PrintIcon,
  FileDownload as ExcelIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  CheckCircle as ReconciledIcon,
  WarningAmber as VarianceIcon,
  AccountBalance as BankIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import axios from 'axios';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { toast } from 'react-toastify';
import { ENDPOINT_URL } from '../../../apiConfig';
import { printAttachmentViaIframe } from '../../../utils/dataGridFilterUtils';

function fmtUSD(val) {
  const n = Number(val) || 0;
  const abs = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `-$${abs}` : `$${abs}`;
}

function fmtFC(val) {
  const n = Number(val) || 0;
  const abs = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `-FC ${abs}` : `FC ${abs}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTypeChipStyle(type, isAnchor) {
  if (isAnchor) return { bgcolor: '#e2e8f0', color: '#334155' };
  const t = String(type || '').toLowerCase();
  if (t.includes('deposit') || t.includes('transfer in')) {
    return { bgcolor: '#dcfce7', color: '#166534' };
  }
  if (t.includes('customer payment')) {
    return { bgcolor: '#dbeafe', color: '#1d4ed8' };
  }
  if (t.includes('refund')) {
    return { bgcolor: '#fee2e2', color: '#b91c1c' };
  }
  if (t.includes('expense') || t.includes('fee')) {
    return { bgcolor: '#fef3c7', color: '#92400e' };
  }
  if (t.includes('supplier')) {
    return { bgcolor: '#fce7f3', color: '#9d174d' };
  }
  if (t.includes('payroll')) {
    return { bgcolor: '#ede9fe', color: '#5b21b6' };
  }
  return { bgcolor: '#f1f5f9', color: '#475569' };
}

function BankAccountStatementDrawer({ open, account, onClose }) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [direction, setDirection] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [statement, setStatement] = useState(null);
  const [exportingExcel, setExportingExcel] = useState(false);
  const reqIdRef = useRef(0);

  // Reset filters whenever switching to a different account
  useEffect(() => {
    if (!open) return;
    setFromDate('');
    setToDate('');
    setDirection('ALL');
    setSearchInput('');
    setDebouncedSearch('');
  }, [open, account?._id]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const safeAccountId = (() => {
    const raw = String(account?._id || '').trim();
    if (!raw || raw === 'null' || raw === 'undefined') return '';
    return raw;
  })();

  const fetchStatement = useCallback(async () => {
    if (!open || !safeAccountId) return;
    const myReqId = ++reqIdRef.current;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);
      if (direction && direction !== 'ALL') params.set('direction', direction);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const qs = params.toString();
      const url = `${ENDPOINT_URL}/bank-accounts/${encodeURIComponent(safeAccountId)}/statement${qs ? `?${qs}` : ''}`;
      const res = await axios.get(url);
      if (myReqId === reqIdRef.current) {
        setStatement(res.data?.data || null);
      }
    } catch (err) {
      if (myReqId === reqIdRef.current) {
        console.error('Failed to load bank statement:', err);
        toast.error(err?.response?.data?.message || 'Failed to load account statement.');
      }
    } finally {
      if (myReqId === reqIdRef.current) {
        setLoading(false);
      }
    }
  }, [open, safeAccountId, fromDate, toDate, direction, debouncedSearch]);

  useEffect(() => {
    fetchStatement();
  }, [fetchStatement]);

  const handleClearFilters = () => {
    setFromDate('');
    setToDate('');
    setDirection('ALL');
    setSearchInput('');
    setDebouncedSearch('');
  };

  const hasFilters = Boolean(fromDate || toDate || direction !== 'ALL' || searchInput.trim());
  const acctInfo = statement?.account || account || {};
  const summary = statement?.summary || null;
  const entries = Array.isArray(statement?.entries) ? statement.entries : [];
  const showFC = Boolean(acctInfo?.hasFCActivity);

  const handlePrintStatement = () => {
    if (!statement) {
      toast.warning('Statement is still loading.');
      return;
    }

    const printedAt = new Date().toLocaleString();
    const filterSummaryParts = [];
    if (fromDate || toDate) {
      filterSummaryParts.push(`Date Range: ${fromDate || 'Start'} to ${toDate || 'Latest'}`);
    } else {
      filterSummaryParts.push('Date Range: All History');
    }
    filterSummaryParts.push(`Flow: ${direction}`);
    if (debouncedSearch) {
      filterSummaryParts.push(`Search: "${debouncedSearch}"`);
    }

    const rowsHtml = entries
      .map((row) => {
        const inCell =
          row.inUSD > 0 || row.inFC > 0
            ? `${row.inUSD > 0 ? escapeHtml(fmtUSD(row.inUSD)) : ''}${row.inFC > 0 ? `<div class="sub">${escapeHtml(fmtFC(row.inFC))}</div>` : ''}`
            : '—';
        const outCell =
          row.outUSD > 0 || row.outFC > 0
            ? `${row.outUSD > 0 ? escapeHtml(fmtUSD(row.outUSD)) : ''}${row.outFC > 0 ? `<div class="sub">${escapeHtml(fmtFC(row.outFC))}</div>` : ''}`
            : '—';
        const feeCell =
          row.feeUSD > 0 || row.feeFC > 0
            ? `${row.feeUSD > 0 ? escapeHtml(fmtUSD(row.feeUSD)) : ''}${row.feeFC > 0 ? `<div class="sub">${escapeHtml(fmtFC(row.feeFC))}</div>` : ''}`
            : '—';
        const balCell = `${escapeHtml(fmtUSD(row.runningBalanceUSD))}${
          showFC || row.runningBalanceFC !== 0
            ? `<div class="sub">${escapeHtml(fmtFC(row.runningBalanceFC))}</div>`
            : ''
        }`;

        return `<tr class="${row.isAnchor ? 'anchor-row' : ''}">
          <td class="nowrap">${escapeHtml(row.dateDisplay || row.dateIso || '—')}</td>
          <td class="nowrap bold">${escapeHtml(row.ref || '—')}</td>
          <td class="nowrap">${escapeHtml(row.type || '—')}</td>
          <td>${escapeHtml(row.description || row.party || '—')}</td>
          <td class="num in">${inCell}</td>
          <td class="num out">${outCell}</td>
          <td class="num fee">${feeCell}</td>
          <td class="num bold">${balCell}</td>
        </tr>`;
      })
      .join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Account Statement - ${escapeHtml(acctInfo.name || 'Account')}</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      font-size: 10.5px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #1e3a8a;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }
    .title { font-size: 17px; font-weight: 800; color: #1e3a8a; margin: 0 0 3px 0; }
    .subtitle { font-size: 10px; color: #475569; margin: 0; }
    .meta { text-align: right; font-size: 10px; color: #475569; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
      margin-bottom: 10px;
    }
    .kpi {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 6px 8px;
      background: #f8fafc;
    }
    .kpi-label { font-size: 9px; font-weight: 700; text-transform: uppercase; color: #64748b; }
    .kpi-val { font-size: 12px; font-weight: 800; margin-top: 2px; color: #0f172a; }
    .kpi-sub { font-size: 9.5px; color: #1e3a8a; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; }
    th {
      background: #1e3a8a;
      color: #ffffff;
      font-weight: 700;
      text-align: left;
      padding: 6px 7px;
      font-size: 9.5px;
      text-transform: uppercase;
      border: 1px solid #1e3a8a;
    }
    th.num, td.num { text-align: right; white-space: nowrap; }
    td {
      padding: 5px 7px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
      font-size: 10px;
    }
    tr.anchor-row td { background: #f1f5f9; font-weight: 700; }
    tr { page-break-inside: avoid; break-inside: avoid; }
    .nowrap { white-space: nowrap; }
    .bold { font-weight: 700; }
    .in { color: #15803d; font-weight: 700; }
    .out { color: #b91c1c; font-weight: 700; }
    .fee { color: #b45309; font-weight: 600; }
    .sub { font-size: 9px; color: #475569; font-weight: 600; }
    tfoot td {
      background: #f8fafc;
      border-top: 2px solid #1e3a8a;
      font-weight: 800;
      padding: 6px 7px;
    }
    .footer {
      margin-top: 10px;
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      color: #475569;
    }
    .parity-ok { color: #15803d; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">Bank &amp; Mobile Money Account Statement — ${escapeHtml(acctInfo.name || '')}</div>
      <div class="subtitle">${escapeHtml(acctInfo.accountType || 'Bank')} · Currencies: ${escapeHtml(acctInfo.supportedCurrencies || 'USD')} · ${escapeHtml(filterSummaryParts.join(' | '))}</div>
    </div>
    <div class="meta">
      <div><strong>Printed:</strong> ${escapeHtml(printedAt)}</div>
      <div><strong>Entries:</strong> ${entries.length}</div>
    </div>
  </div>
  ${
    summary
      ? `<div class="kpi-grid">
          <div class="kpi">
            <div class="kpi-label">${fromDate ? 'Brought Forward' : 'Opening Balance'}</div>
            <div class="kpi-val">${escapeHtml(fmtUSD(fromDate ? summary.broughtForwardUSD : summary.openingBalanceUSD))}</div>
            ${showFC ? `<div class="kpi-sub">${escapeHtml(fmtFC(fromDate ? summary.broughtForwardFC : summary.openingBalanceFC))}</div>` : ''}
          </div>
          <div class="kpi">
            <div class="kpi-label">Total IN (+)</div>
            <div class="kpi-val in">${escapeHtml(fmtUSD(summary.totalInUSD))}</div>
            ${showFC ? `<div class="kpi-sub">${escapeHtml(fmtFC(summary.totalInFC))}</div>` : ''}
          </div>
          <div class="kpi">
            <div class="kpi-label">Total OUT (-)</div>
            <div class="kpi-val out">${escapeHtml(fmtUSD(summary.totalOutUSD))}</div>
            ${showFC ? `<div class="kpi-sub">${escapeHtml(fmtFC(summary.totalOutFC))}</div>` : ''}
          </div>
          <div class="kpi">
            <div class="kpi-label">Total Fees</div>
            <div class="kpi-val fee">${escapeHtml(fmtUSD(summary.totalFeeUSD))}</div>
            ${showFC ? `<div class="kpi-sub">${escapeHtml(fmtFC(summary.totalFeeFC))}</div>` : ''}
          </div>
          <div class="kpi">
            <div class="kpi-label">Closing Balance</div>
            <div class="kpi-val">${escapeHtml(fmtUSD(summary.closingBalanceUSD))}</div>
            ${showFC ? `<div class="kpi-sub">${escapeHtml(fmtFC(summary.closingBalanceFC))}</div>` : ''}
          </div>
          <div class="kpi">
            <div class="kpi-label">Live Available Balance</div>
            <div class="kpi-val in">${escapeHtml(fmtUSD(summary.liveBalanceUSD))}</div>
            <div class="kpi-sub">Variance: ${escapeHtml(fmtUSD(summary.varianceUSD))}</div>
          </div>
        </div>`
      : ''
  }
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Ref #</th>
        <th>Type</th>
        <th>Description / Party</th>
        <th class="num">IN (+)</th>
        <th class="num">OUT (-)</th>
        <th class="num">Fee</th>
        <th class="num">Running Balance</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || '<tr><td colspan="8" style="text-align:center;padding:18px;color:#64748b;">No transactions match the selected filters.</td></tr>'}
    </tbody>
    ${
      summary
        ? `<tfoot>
            <tr>
              <td colspan="4">TOTALS (${summary.filteredMovements} movement${summary.filteredMovements === 1 ? '' : 's'})</td>
              <td class="num in">${escapeHtml(fmtUSD(summary.totalInUSD))}${showFC ? `<div class="sub">${escapeHtml(fmtFC(summary.totalInFC))}</div>` : ''}</td>
              <td class="num out">${escapeHtml(fmtUSD(summary.totalOutUSD))}${showFC ? `<div class="sub">${escapeHtml(fmtFC(summary.totalOutFC))}</div>` : ''}</td>
              <td class="num fee">${escapeHtml(fmtUSD(summary.totalFeeUSD))}${showFC ? `<div class="sub">${escapeHtml(fmtFC(summary.totalFeeFC))}</div>` : ''}</td>
              <td class="num">${escapeHtml(fmtUSD(hasFilters ? summary.periodClosingUSD : summary.closingBalanceUSD))}${showFC ? `<div class="sub">${escapeHtml(fmtFC(hasFilters ? summary.periodClosingFC : summary.closingBalanceFC))}</div>` : ''}</td>
            </tr>
          </tfoot>`
        : ''
    }
  </table>
  <div class="footer">
    <div>Global Gate ERP — Canonical Bank &amp; Mobile Money Statement</div>
    <div class="parity-ok">Parity Check: Closing ${escapeHtml(fmtUSD(summary?.closingBalanceUSD || 0))} vs Live ${escapeHtml(fmtUSD(summary?.liveBalanceUSD || 0))} (Variance ${escapeHtml(fmtUSD(summary?.varianceUSD || 0))})</div>
  </div>
</body>
</html>`;

    try {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      printAttachmentViaIframe({
        fileUrl: blobUrl,
        fileName: `Bank_Statement_${acctInfo.name || 'Account'}`,
        isPdf: false,
        isImage: false,
        onError: () => toast.error('Failed to print account statement.'),
        onCleanup: () => {
          try {
            URL.revokeObjectURL(blobUrl);
          } catch (_) {}
        },
      });
    } catch (err) {
      console.error('Print statement error:', err);
      toast.error('Failed to prepare statement for printing.');
    }
  };

  const handleExportExcel = async () => {
    if (!statement) {
      toast.warning('Statement is still loading.');
      return;
    }
    setExportingExcel(true);
    try {
      const workbook = new ExcelJS.Workbook();
      const safeSheetName = String(acctInfo.name || 'Statement')
        .replace(/[\\/*?:[\]]/g, '_')
        .slice(0, 31);
      const sheet = workbook.addWorksheet(safeSheetName || 'Statement');

      const headers = showFC
        ? [
            'DATE',
            'REF #',
            'TYPE',
            'DESCRIPTION / PARTY',
            'IN (+) USD',
            'OUT (-) USD',
            'FEE USD',
            'RUNNING BALANCE USD',
            'IN (+) FC',
            'OUT (-) FC',
            'FEE FC',
            'RUNNING BALANCE FC',
          ]
        : [
            'DATE',
            'REF #',
            'TYPE',
            'DESCRIPTION / PARTY',
            'IN (+) USD',
            'OUT (-) USD',
            'FEE USD',
            'RUNNING BALANCE USD',
          ];

      const colCount = headers.length;
      sheet.mergeCells(1, 1, 1, colCount);
      const titleCell = sheet.getCell(1, 1);
      titleCell.value = `BANK & MOBILE MONEY ACCOUNT STATEMENT — ${acctInfo.name || ''} (${acctInfo.accountType || 'Bank'})`;
      titleCell.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
      titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
      titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      sheet.getRow(1).height = 26;

      sheet.mergeCells(2, 1, 2, colCount);
      const metaCell = sheet.getCell(2, 1);
      metaCell.value = `Generated: ${new Date().toLocaleString()} | Range: ${fromDate || 'All'} to ${toDate || 'Latest'} | Direction: ${direction}${debouncedSearch ? ` | Search: ${debouncedSearch}` : ''} | Live Available Balance: ${fmtUSD(summary?.liveBalanceUSD || 0)} | Parity Variance: ${fmtUSD(summary?.varianceUSD || 0)}`;
      metaCell.font = { italic: true, size: 10, color: { argb: 'FF334155' } };
      sheet.getRow(2).height = 20;

      const headerRow = sheet.addRow(headers);
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        };
      });
      headerRow.height = 22;

      entries.forEach((row) => {
        const vals = showFC
          ? [
              row.dateDisplay || row.dateIso || '—',
              row.ref || '—',
              row.type || '—',
              row.description || row.party || '—',
              Number(row.inUSD) || 0,
              Number(row.outUSD) || 0,
              Number(row.feeUSD) || 0,
              Number(row.runningBalanceUSD) || 0,
              Number(row.inFC) || 0,
              Number(row.outFC) || 0,
              Number(row.feeFC) || 0,
              Number(row.runningBalanceFC) || 0,
            ]
          : [
              row.dateDisplay || row.dateIso || '—',
              row.ref || '—',
              row.type || '—',
              row.description || row.party || '—',
              Number(row.inUSD) || 0,
              Number(row.outUSD) || 0,
              Number(row.feeUSD) || 0,
              Number(row.runningBalanceUSD) || 0,
            ];

        const excelRow = sheet.addRow(vals);
        if (row.isAnchor) {
          excelRow.eachCell((cell) => {
            cell.font = { bold: true };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
          });
        }
        [5, 6, 7, 8].forEach((idx) => {
          excelRow.getCell(idx).numFmt = '$#,##0.00;-$#,##0.00;"-"';
        });
        if (showFC) {
          [9, 10, 11, 12].forEach((idx) => {
            excelRow.getCell(idx).numFmt = '#,##0.00;-#,##0.00;"-"';
          });
        }
      });

      if (summary) {
        const totalVals = showFC
          ? [
              'TOTALS',
              '',
              `${summary.filteredMovements} movements`,
              '',
              Number(summary.totalInUSD) || 0,
              Number(summary.totalOutUSD) || 0,
              Number(summary.totalFeeUSD) || 0,
              Number(hasFilters ? summary.periodClosingUSD : summary.closingBalanceUSD) || 0,
              Number(summary.totalInFC) || 0,
              Number(summary.totalOutFC) || 0,
              Number(summary.totalFeeFC) || 0,
              Number(hasFilters ? summary.periodClosingFC : summary.closingBalanceFC) || 0,
            ]
          : [
              'TOTALS',
              '',
              `${summary.filteredMovements} movements`,
              '',
              Number(summary.totalInUSD) || 0,
              Number(summary.totalOutUSD) || 0,
              Number(summary.totalFeeUSD) || 0,
              Number(hasFilters ? summary.periodClosingUSD : summary.closingBalanceUSD) || 0,
            ];
        const totalRow = sheet.addRow(totalVals);
        totalRow.eachCell((cell) => {
          cell.font = { bold: true };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
        });
        [5, 6, 7, 8].forEach((idx) => {
          totalRow.getCell(idx).numFmt = '$#,##0.00;-$#,##0.00;"$0.00"';
        });
        if (showFC) {
          [9, 10, 11, 12].forEach((idx) => {
            totalRow.getCell(idx).numFmt = '#,##0.00;-#,##0.00;"0.00"';
          });
        }
      }

      const widths = showFC
        ? [13, 14, 20, 42, 15, 15, 13, 20, 15, 15, 13, 20]
        : [13, 14, 20, 46, 15, 15, 13, 20];
      widths.forEach((w, i) => {
        sheet.getColumn(i + 1).width = w;
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const todayIso = new Date().toISOString().slice(0, 10);
      const safeFileAcct = String(acctInfo.name || 'Account').replace(/[^A-Za-z0-9_-]+/g, '_');
      saveAs(
        new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        `Bank_Statement_${safeFileAcct}_${todayIso}.xlsx`
      );
      toast.success(`Exported ${acctInfo.name || 'Account'} statement to Excel.`);
    } catch (err) {
      console.error('Excel export failed:', err);
      toast.error('Failed to export statement to Excel.');
    } finally {
      setExportingExcel(false);
    }
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      maxWidth="xl"
      fullWidth
      disableEnforceFocus
      disableRestoreFocus
      PaperProps={{
        sx: {
          borderRadius: '12px',
          height: { xs: '94vh', md: '90vh' },
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          bgcolor: '#0f172a',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <BankIcon sx={{ color: '#60a5fa', fontSize: 28 }} />
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                {acctInfo.name || 'Account'} — Statement / Ledger
              </Typography>
              <Chip
                size="small"
                label={acctInfo.accountType || 'Bank'}
                sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#e2e8f0', fontWeight: 700, fontSize: '11px' }}
              />
              {summary && (
                <Chip
                  size="small"
                  icon={
                    summary.isReconciled ? (
                      <ReconciledIcon sx={{ fontSize: 15, color: '#4ade80 !important' }} />
                    ) : (
                      <VarianceIcon sx={{ fontSize: 15, color: '#fbbf24 !important' }} />
                    )
                  }
                  label={
                    summary.isReconciled
                      ? 'Reconciled · $0.00 variance'
                      : `Variance: ${fmtUSD(summary.varianceUSD)}`
                  }
                  sx={{
                    bgcolor: summary.isReconciled ? 'rgba(34,197,94,0.2)' : 'rgba(251,191,36,0.2)',
                    color: summary.isReconciled ? '#86efac' : '#fde68a',
                    fontWeight: 700,
                    fontSize: '11px',
                  }}
                />
              )}
            </Box>
            <Typography variant="caption" sx={{ color: '#94a3b8' }}>
              Canonical running-balance ledger · Opening Balance
              {summary?.openingBalanceDate ? ` as of ${summary.openingBalanceDate}` : ''} + Deposits, Customer Payments, Daily Expenses, Supplier Payments &amp; Payroll
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Tooltip title="Refresh Statement">
            <span>
              <IconButton size="small" onClick={fetchStatement} disabled={loading} sx={{ color: '#cbd5e1' }}>
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <IconButton size="small" onClick={onClose} sx={{ color: '#ffffff' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      <DialogContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, overflow: 'hidden', bgcolor: '#f8fafc' }}>
        {/* Summary KPI Strip */}
        {summary && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' },
              gap: 1.25,
            }}
          >
            <Paper variant="outlined" sx={{ p: 1.25, borderRadius: '8px' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b', textTransform: 'uppercase', fontSize: '10px' }}>
                {fromDate ? 'Brought Forward' : 'Opening Balance'}
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#0f172a' }}>
                {fmtUSD(fromDate ? summary.broughtForwardUSD : summary.openingBalanceUSD)}
              </Typography>
              {showFC && (
                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1e3a8a' }}>
                  {fmtFC(fromDate ? summary.broughtForwardFC : summary.openingBalanceFC)}
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 1.25, borderRadius: '8px' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b', textTransform: 'uppercase', fontSize: '10px' }}>
                Total IN (+)
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#15803d' }}>
                {fmtUSD(summary.totalInUSD)}
              </Typography>
              {showFC && (
                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#15803d' }}>
                  {fmtFC(summary.totalInFC)}
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 1.25, borderRadius: '8px' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b', textTransform: 'uppercase', fontSize: '10px' }}>
                Total OUT (-)
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#dc2626' }}>
                {fmtUSD(summary.totalOutUSD)}
              </Typography>
              {showFC && (
                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#dc2626' }}>
                  {fmtFC(summary.totalOutFC)}
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 1.25, borderRadius: '8px' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b', textTransform: 'uppercase', fontSize: '10px' }}>
                Total Fees
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#b45309' }}>
                {fmtUSD(summary.totalFeeUSD)}
              </Typography>
              {showFC && (
                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#b45309' }}>
                  {fmtFC(summary.totalFeeFC)}
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 1.25, borderRadius: '8px', borderColor: '#cbd5e1' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b', textTransform: 'uppercase', fontSize: '10px' }}>
                Closing Running Bal.
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '15px', color: summary.closingBalanceUSD < 0 ? '#dc2626' : '#0f172a' }}>
                {fmtUSD(summary.closingBalanceUSD)}
              </Typography>
              {showFC && (
                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1e3a8a' }}>
                  {fmtFC(summary.closingBalanceFC)}
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 1.25, borderRadius: '8px', bgcolor: '#f0fdf4', borderColor: '#86efac' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#166534', textTransform: 'uppercase', fontSize: '10px' }}>
                Live Available Balance
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '15px', color: summary.liveBalanceUSD < 0 ? '#dc2626' : '#15803d' }}>
                {fmtUSD(summary.liveBalanceUSD)}
              </Typography>
              {showFC && (
                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>
                  {fmtFC(summary.liveBalanceFC)}
                </Typography>
              )}
            </Paper>
          </Box>
        )}

        {/* Filter, Search & Export Toolbar */}
        <Paper
          variant="outlined"
          sx={{
            p: 1.25,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.25,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <TextField
              type="date"
              size="small"
              label="From"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ width: 150 }}
            />
            <TextField
              type="date"
              size="small"
              label="To"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ width: 150 }}
            />
            <ToggleButtonGroup
              size="small"
              exclusive
              value={direction}
              onChange={(_, val) => {
                if (val) setDirection(val);
              }}
              sx={{ height: 40 }}
            >
              <ToggleButton value="ALL" sx={{ px: 1.5, fontWeight: 700, fontSize: '12px' }}>
                ALL
              </ToggleButton>
              <ToggleButton value="IN" sx={{ px: 1.5, fontWeight: 700, fontSize: '12px', color: '#15803d' }}>
                IN (+)
              </ToggleButton>
              <ToggleButton value="OUT" sx={{ px: 1.5, fontWeight: 700, fontSize: '12px', color: '#dc2626' }}>
                OUT (-)
              </ToggleButton>
            </ToggleButtonGroup>

            <TextField
              size="small"
              placeholder="SEARCH... (Ref, Party, 2027, 15/01/2027)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              sx={{ minWidth: { xs: 220, sm: 270 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: '#64748b' }} />
                  </InputAdornment>
                ),
                endAdornment: searchInput ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchInput('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />

            {hasFilters && (
              <Button size="small" onClick={handleClearFilters} sx={{ textTransform: 'none', fontWeight: 700 }}>
                Clear
              </Button>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<PrintIcon />}
              onClick={handlePrintStatement}
              disabled={loading || !statement}
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                borderColor: '#1e3a8a',
                color: '#1e3a8a',
              }}
            >
              Print Statement (PDF)
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<ExcelIcon />}
              onClick={handleExportExcel}
              disabled={loading || exportingExcel || !statement}
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                bgcolor: '#15803d',
                '&:hover': { bgcolor: '#166534' },
              }}
            >
              {exportingExcel ? 'Exporting...' : 'Export Excel'}
            </Button>
          </Box>
        </Paper>

        {/* Ledger Table */}
        <TableContainer
          component={Paper}
          variant="outlined"
          sx={{ flex: 1, borderRadius: '8px', overflow: 'auto', position: 'relative' }}
        >
          {loading && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                bgcolor: 'rgba(255,255,255,0.72)',
                zIndex: 5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.5,
              }}
            >
              <CircularProgress size={26} />
              <Typography sx={{ fontWeight: 700, color: '#1e3a8a' }}>Loading statement...</Typography>
            </Box>
          )}

          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff', whiteSpace: 'nowrap' }}>DATE</TableCell>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff', whiteSpace: 'nowrap' }}>REF #</TableCell>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff', whiteSpace: 'nowrap' }}>TYPE</TableCell>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff' }}>DESCRIPTION / PARTY</TableCell>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff', whiteSpace: 'nowrap' }} align="right">IN (+)</TableCell>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff', whiteSpace: 'nowrap' }} align="right">OUT (-)</TableCell>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff', whiteSpace: 'nowrap' }} align="right">FEE</TableCell>
                <TableCell sx={{ fontWeight: 800, bgcolor: '#1e3a8a', color: '#fff', whiteSpace: 'nowrap' }} align="right">RUNNING BALANCE</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {entries.map((row) => {
                const chipStyle = getTypeChipStyle(row.type, row.isAnchor);
                return (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      bgcolor: row.isAnchor ? '#f1f5f9' : '#ffffff',
                      '& td': { py: 0.9, fontSize: '12px' },
                    }}
                  >
                    <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: row.isAnchor ? 700 : 500, color: '#334155' }}>
                      {row.dateDisplay || row.dateIso || '—'}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 700, color: '#1e3a8a' }}>
                      {row.ref || '—'}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Chip
                        size="small"
                        label={row.type || '—'}
                        sx={{
                          height: 21,
                          fontSize: '10.5px',
                          fontWeight: 700,
                          ...chipStyle,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: '#0f172a', fontWeight: row.isAnchor ? 700 : 400, maxWidth: 380 }}>
                      {row.description || row.party || '—'}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {row.inUSD > 0 || row.inFC > 0 ? (
                        <>
                          {row.inUSD > 0 && (
                            <div style={{ fontWeight: 700, color: '#15803d' }}>{fmtUSD(row.inUSD)}</div>
                          )}
                          {row.inFC > 0 && (
                            <div style={{ fontWeight: 700, fontSize: '11px', color: '#15803d' }}>{fmtFC(row.inFC)}</div>
                          )}
                        </>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {row.outUSD > 0 || row.outFC > 0 ? (
                        <>
                          {row.outUSD > 0 && (
                            <div style={{ fontWeight: 700, color: '#dc2626' }}>{fmtUSD(row.outUSD)}</div>
                          )}
                          {row.outFC > 0 && (
                            <div style={{ fontWeight: 700, fontSize: '11px', color: '#dc2626' }}>{fmtFC(row.outFC)}</div>
                          )}
                        </>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {row.feeUSD > 0 || row.feeFC > 0 ? (
                        <>
                          {row.feeUSD > 0 && (
                            <div style={{ fontWeight: 600, color: '#b45309' }}>{fmtUSD(row.feeUSD)}</div>
                          )}
                          {row.feeFC > 0 && (
                            <div style={{ fontWeight: 600, fontSize: '11px', color: '#b45309' }}>{fmtFC(row.feeFC)}</div>
                          )}
                        </>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <div
                        style={{
                          fontWeight: 800,
                          color: row.runningBalanceUSD < 0 ? '#dc2626' : '#0f172a',
                        }}
                      >
                        {fmtUSD(row.runningBalanceUSD)}
                      </div>
                      {(showFC || row.runningBalanceFC !== 0) && (
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '11px',
                            color: row.runningBalanceFC < 0 ? '#dc2626' : '#1e3a8a',
                          }}
                        >
                          {fmtFC(row.runningBalanceFC)}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}

              {!loading && entries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: '#64748b' }}>
                    No transactions found for this account with the current filters.
                  </TableCell>
                </TableRow>
              )}

              {summary && entries.length > 0 && (
                <TableRow sx={{ bgcolor: '#f8fafc', '& td': { borderTop: '2px solid #1e3a8a', fontWeight: 800, py: 1 } }}>
                  <TableCell colSpan={4} sx={{ color: '#0f172a' }}>
                    TOTALS ({summary.filteredMovements} movement{summary.filteredMovements === 1 ? '' : 's'})
                  </TableCell>
                  <TableCell align="right" sx={{ color: '#15803d', whiteSpace: 'nowrap' }}>
                    <div>{fmtUSD(summary.totalInUSD)}</div>
                    {showFC && <div style={{ fontSize: '11px' }}>{fmtFC(summary.totalInFC)}</div>}
                  </TableCell>
                  <TableCell align="right" sx={{ color: '#dc2626', whiteSpace: 'nowrap' }}>
                    <div>{fmtUSD(summary.totalOutUSD)}</div>
                    {showFC && <div style={{ fontSize: '11px' }}>{fmtFC(summary.totalOutFC)}</div>}
                  </TableCell>
                  <TableCell align="right" sx={{ color: '#b45309', whiteSpace: 'nowrap' }}>
                    <div>{fmtUSD(summary.totalFeeUSD)}</div>
                    {showFC && <div style={{ fontSize: '11px' }}>{fmtFC(summary.totalFeeFC)}</div>}
                  </TableCell>
                  <TableCell align="right" sx={{ color: '#0f172a', whiteSpace: 'nowrap' }}>
                    <div>{fmtUSD(hasFilters ? summary.periodClosingUSD : summary.closingBalanceUSD)}</div>
                    {showFC && (
                      <div style={{ fontSize: '11px', color: '#1e3a8a' }}>
                        {fmtFC(hasFilters ? summary.periodClosingFC : summary.closingBalanceFC)}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Divider />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            Running Balance = Previous Balance + IN (+) − OUT (−) − FEE · All-time movements: {summary?.totalMovements ?? 0}
          </Typography>
          <Button size="small" variant="outlined" onClick={onClose} sx={{ textTransform: 'none', fontWeight: 700 }}>
            Close
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export default BankAccountStatementDrawer;
