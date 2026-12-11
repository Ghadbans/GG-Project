import React, { useMemo, useState, useRef } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    IconButton,
    TextField,
    Button
} from '@mui/material';
import {
    ArrowBack,
    ArrowUpward,
    ArrowDownward,
    MonetizationOn,
    Print as PrintIcon,
    Download as DownloadIcon
} from '@mui/icons-material';
import dayjs from 'dayjs';
import { useReactToPrint } from 'react-to-print';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

const VatAccountView = ({
    payments = [],
    allInvoices = [],
    posInvoices = [],
    expenses = [],
    itemPurchase = [],
    selectedYear,
    onAction
}) => {
    const componentRef = useRef();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Helper functions for robust data extraction
    const hasTva = (item) => {
        return Boolean(item.CheckTvA || item.checkTvA || item.CheckTva || item.hasTVA || item.tva || item.TVA);
    };

    const getTaxAmount = (item, totalVal) => {
        const taxVal = Number(item.tax || item.taxUSd || item.taxUSD || item.taxAmount || item.vatAmount || item.TvaAmount || 0);
        if (taxVal > 0) return Math.round(taxVal * 100) / 100;

        // Tax-inclusive 16% TVA extraction: gross * (16 / 116)
        if (hasTva(item) && totalVal > 0) {
            return Math.round((totalVal * (16 / 116)) * 100) / 100;
        }
        return 0;
    };

    const getItemAmount = (item) => {
        const usd = Number(item.totalUSD);
        if (Number.isFinite(usd) && usd > 0) return usd;
        const fc = Number(item.totalFC);
        const rate = Number(item.rate);
        if (Number.isFinite(fc) && fc > 0 && Number.isFinite(rate) && rate > 0) {
            return fc / rate;
        }
        const tot = Number(item.totalInvoice || item.total || item.amount || 0);
        return Number.isFinite(tot) ? tot : 0;
    };

    const isInTargetYear = (rawDate) => {
        if (startDate || endDate) return true;
        if (!selectedYear) return true;
        if (!rawDate) return false;
        return dayjs(rawDate).format('YYYY') === String(selectedYear);
    };

    const formatRef = (prefix, val, fallback) => {
        if (!val) return fallback;
        const s = String(val).trim();
        return s.toUpperCase().startsWith(prefix.toUpperCase()) ? s : `${prefix}${s}`;
    };

    // Combine and format all VAT-related transactions (strictly year-scoped, zero double-counting)
    const vatTransactions = useMemo(() => {
        let transactions = [];
        const excludedInvStatuses = new Set(['draft', 'decline', 'void', 'voided', 'free of charge', 'cancelled', 'canceled']);
        const activePosStatuses = new Set(['paid', 'partially-paid', 'partially_paid', 'partially-refunded', 'partially_refunded']);

        // 1. VAT Collected (Output TVA +) — Authoritatively from active Commercial Invoices + POS Sales
        (allInvoices || []).forEach(inv => {
            const st = String(inv.status || '').trim().toLowerCase();
            if (!st || excludedInvStatuses.has(st)) return;
            if (!isInTargetYear(inv.invoiceDate)) return;

            const grossVal = Number(inv.totalInvoice || 0);
            const taxAmount = getTaxAmount(inv, grossVal);
            if (taxAmount > 0.005) {
                const invRef = inv.invoiceName
                    ? formatRef('INV-', inv.invoiceName, 'INV-N/A')
                    : formatRef('INV-', String(inv.invoiceNumber || '').padStart(6, '0'), 'INV-N/A');
                transactions.push({
                    id: inv._id || inv.id,
                    date: inv.invoiceDate,
                    type: 'Collected (TVA +)',
                    source: 'Commercial Invoice',
                    reference: invRef,
                    amount: taxAmount,
                    rawDate: new Date(inv.invoiceDate),
                    isPositive: true
                });
            }
        });

        // Add Active POS Sales (net of refunds, never double-counted with payments)
        (posInvoices || []).forEach(pos => {
            const st = String(pos.status || '').trim().toLowerCase();
            if (!activePosStatuses.has(st)) return;
            if (!isInTargetYear(pos.invoiceDate || pos.createdAt)) return;

            const posRate = Number(pos.rate) > 0 ? Number(pos.rate) : 2800;
            const rawGrossUsd = Number(pos.totalInvoice || pos.TotalAmountPaid || 0) / posRate;
            const refundedUsd = Number(pos.refundedAmountUSD || 0) || (Number(pos.refundedAmountFC || 0) / posRate);
            const grossUsd = Math.max(0, rawGrossUsd - refundedUsd);
            const posTax = Number(pos.tax || 0);
            const rawTaxUsd = posTax > 0 ? (posTax / posRate) : 0;
            const scaledTaxUsd = (rawTaxUsd > 0 && rawGrossUsd > 0 && refundedUsd > 0)
                ? rawTaxUsd * (grossUsd / rawGrossUsd)
                : rawTaxUsd;
            const taxUsd = scaledTaxUsd > 0
                ? Math.round(Math.min(scaledTaxUsd, grossUsd) * 100) / 100
                : (hasTva(pos) && grossUsd > 0 ? Math.round((grossUsd * (16 / 116)) * 100) / 100 : 0);
            if (taxUsd > 0.005) {
                transactions.push({
                    id: pos._id || pos.id,
                    date: pos.invoiceDate || pos.createdAt,
                    type: 'Collected (TVA +)',
                    source: 'POS Sale',
                    reference: formatRef('S-', pos.factureNumber, 'POS'),
                    amount: taxUsd,
                    rawDate: new Date(pos.invoiceDate || pos.createdAt),
                    isPositive: true
                });
            }
        });

        // 2. VAT Paid (Input TVA -) — Daily Expenses
        (expenses || []).forEach(e => {
            if (!isInTargetYear(e.expenseDate)) return;
            const totalVal = getItemAmount(e);
            const taxAmount = getTaxAmount(e, totalVal);

            if (taxAmount > 0.005) {
                let ref = e.description || 'Expense';
                if (e.expenseCategory) {
                    const catName = typeof e.expenseCategory === 'object'
                        ? (e.expenseCategory.expensesCategory || e.expenseCategory.name)
                        : e.expenseCategory;
                    if (catName) ref = `${catName}: ${ref}`;
                }

                transactions.push({
                    id: e._id || e.idInfo,
                    date: e.expenseDate,
                    type: 'Paid (TVA -)',
                    source: 'Daily Expense',
                    reference: e.expenseNumber ? formatRef('D-', e.expenseNumber, ref) : ref,
                    amount: taxAmount,
                    rawDate: new Date(e.expenseDate),
                    isPositive: false
                });
            }
        });

        // 3. VAT Paid (Input TVA -) — Item Purchases
        (itemPurchase || []).forEach(p => {
            const st = String(p.status || '').trim().toLowerCase();
            if (st === 'voided' || st === 'void' || st === 'cancelled' || st === 'canceled' || st === 'draft') return;
            const dt = p.itemPurchaseDate || p.itemOutDate || p.purchaseDate;
            if (!isInTargetYear(dt)) return;

            const totalVal = getItemAmount(p);
            const taxAmount = getTaxAmount(p, totalVal);

            if (taxAmount > 0.005) {
                transactions.push({
                    id: p._id || p.outNumber,
                    date: dt,
                    type: 'Paid (TVA -)',
                    source: 'Item Purchase',
                    reference: p.itemPurchaseNumber
                        ? formatRef('IP-', p.itemPurchaseNumber, 'Purchase')
                        : (p.purchaseNumber ? formatRef('IP-', p.purchaseNumber, 'Purchase') : (p.outNumber ? formatRef('PO-', p.outNumber, 'Purchase') : 'Purchase')),
                    amount: taxAmount,
                    rawDate: new Date(dt),
                    isPositive: false
                });
            }
        });

        // Sort items by date descending, then filter by chosen date range
        let sortedTransactions = transactions.sort((a, b) => {
            const aTime = a.rawDate ? a.rawDate.getTime() : 0;
            const bTime = b.rawDate ? b.rawDate.getTime() : 0;
            return bTime - aTime;
        });

        if (startDate) {
            const startLimit = new Date(startDate);
            startLimit.setHours(0, 0, 0, 0);
            sortedTransactions = sortedTransactions.filter(t => t.rawDate && t.rawDate.getTime() >= startLimit.getTime());
        }
        if (endDate) {
            const endLimit = new Date(endDate);
            endLimit.setHours(23, 59, 59, 999);
            sortedTransactions = sortedTransactions.filter(t => t.rawDate && t.rawDate.getTime() <= endLimit.getTime());
        }
        return sortedTransactions;
    }, [allInvoices, posInvoices, expenses, itemPurchase, selectedYear, startDate, endDate]);

    const totalCollected = vatTransactions.filter(t => t.isPositive).reduce((sum, t) => sum + t.amount, 0);
    const totalPaid = vatTransactions.filter(t => !t.isPositive).reduce((sum, t) => sum + t.amount, 0);
    const netVat = totalCollected - totalPaid;

    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: 'VAT Account Statement',
        pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
    });

    const exportToExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('VAT Statement');

        // Add headers
        sheet.addRow(['Date', 'Type', 'Source', 'Reference / Description', 'Amount (USD)']);
        sheet.getRow(1).font = { bold: true };

        // Add rows
        vatTransactions.forEach(row => {
            sheet.addRow([
                dayjs(row.rawDate).format('DD MMM YYYY, HH:mm'),
                row.type,
                row.source,
                row.reference,
                (row.isPositive ? row.amount : -row.amount)
            ]);
        });

        // Add summary at bottom
        sheet.addRow([]);
        sheet.addRow(['Summary', '', '', '', '']);
        sheet.addRow(['Total Collected (TVA +)', '', '', '', totalCollected]);
        sheet.addRow(['Total Paid (TVA -)', '', '', '', -totalPaid]);
        sheet.addRow(['Net VAT', '', '', '', netVat]);

        const fileContent = await workbook.xlsx.writeBuffer();
        const blob = new Blob([fileContent], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `VAT_Statement_${dayjs().format('YYYY-MM-DD')}.xlsx`);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
    };

    return (
        <div className="dashboard-container" style={{ padding: '24px' }}>
            <header className="dashboard-header" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <IconButton onClick={() => onAction(1)} sx={{ backgroundColor: 'white', '&:hover': { backgroundColor: '#f3f4f6' } }}>
                        <ArrowBack />
                    </IconButton>
                    <div>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827' }}>VAT Account Statement</Typography>
                        <Typography variant="body2" color="textSecondary">
                            Detailed breakdown of Collected VAT (TVA +) and Paid VAT (TVA -)
                        </Typography>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField
                        type="date"
                        label="Start Date"
                        InputLabelProps={{ shrink: true }}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        size="small"
                        sx={{ backgroundColor: 'white', width: '150px' }}
                    />
                    <TextField
                        type="date"
                        label="End Date"
                        InputLabelProps={{ shrink: true }}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        size="small"
                        sx={{ backgroundColor: 'white', width: '150px' }}
                    />
                    <Button
                        variant="outlined"
                        startIcon={<PrintIcon />}
                        onClick={handlePrint}
                        sx={{ height: '40px', backgroundColor: 'white' }}
                    >
                        Print PDF
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={<DownloadIcon />}
                        onClick={exportToExcel}
                        sx={{ height: '40px' }}
                    >
                        Excel
                    </Button>
                </div>
            </header>

            <div ref={componentRef} style={{ padding: '10px' }}>
                {/* KPI Summary Cards for VAT */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                    {/* Net VAT */}
                    <Paper sx={{ p: 3, borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '20px', backgroundColor: netVat >= 0 ? '#eff6ff' : '#fef2f2', border: `1px solid ${netVat >= 0 ? '#bfdbfe' : '#fecaca'}`, boxShadow: 'none' }}>
                        <div style={{ backgroundColor: netVat >= 0 ? '#3b82f6' : '#ef4444', padding: '12px', borderRadius: '12px', color: 'white' }}>
                            <MonetizationOn sx={{ fontSize: 32 }} />
                        </div>
                        <div>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Net VAT Balance</Typography>
                            <Typography variant="h4" sx={{ fontWeight: 800, color: netVat >= 0 ? '#1e3a8a' : '#991b1b' }}>
                                ${Math.abs(netVat).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </Typography>
                            <Typography variant="caption" sx={{ color: netVat >= 0 ? '#2563eb' : '#dc2626', fontWeight: 500 }}>
                                {netVat >= 0 ? 'To Pay to Tax Authority' : 'Reclaimable / Credit'}
                            </Typography>
                        </div>
                    </Paper>

                    {/* Collected VAT */}
                    <Paper sx={{ p: 3, borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                        <div style={{ backgroundColor: '#ecfdf5', padding: '12px', borderRadius: '12px', color: '#10b981' }}>
                            <ArrowUpward sx={{ fontSize: 32 }} />
                        </div>
                        <div>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Collected (TVA +)</Typography>
                            <Typography variant="h4" sx={{ fontWeight: 800, color: '#111827' }}>
                                ${totalCollected.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </Typography>
                        </div>
                    </Paper>

                    {/* Paid VAT */}
                    <Paper sx={{ p: 3, borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                        <div style={{ backgroundColor: '#fff7ed', padding: '12px', borderRadius: '12px', color: '#f97316' }}>
                            <ArrowDownward sx={{ fontSize: 32 }} />
                        </div>
                        <div>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Paid (TVA -)</Typography>
                            <Typography variant="h4" sx={{ fontWeight: 800, color: '#111827' }}>
                                ${totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </Typography>
                        </div>
                    </Paper>
                </div>
                {/* Transactions Table */}
                <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: '16px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <TableContainer sx={{ maxHeight: 600 }}>
                        <Table stickyHeader aria-label="vat transactions table">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600, backgroundColor: '#f9fafb', color: '#4b5563' }}>Date</TableCell>
                                    <TableCell sx={{ fontWeight: 600, backgroundColor: '#f9fafb', color: '#4b5563' }}>Type</TableCell>
                                    <TableCell sx={{ fontWeight: 600, backgroundColor: '#f9fafb', color: '#4b5563' }}>Source</TableCell>
                                    <TableCell sx={{ fontWeight: 600, backgroundColor: '#f9fafb', color: '#4b5563' }}>Reference / Description</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600, backgroundColor: '#f9fafb', color: '#4b5563' }}>Amount (USD)</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {vatTransactions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                            <Typography variant="body1" color="textSecondary">No VAT transactions found.</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    vatTransactions
                                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                        .map((row, index) => (
                                            <TableRow hover role="checkbox" tabIndex={-1} key={`${row.id}-${index}`} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                                <TableCell sx={{ color: '#4b5563' }}>
                                                    {dayjs(row.rawDate).format('DD MMM YYYY, HH:mm')}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={row.type}
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: row.isPositive ? '#ecfdf5' : '#fff7ed',
                                                            color: row.isPositive ? '#065f46' : '#9a3412',
                                                            fontWeight: 600,
                                                            border: `1px solid ${row.isPositive ? '#a7f3d0' : '#ffedd5'}`
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500, color: '#111827' }}>{row.source}</TableCell>
                                                <TableCell sx={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#4b5563' }}>
                                                    {row.reference}
                                                </TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 700, color: row.isPositive ? '#10b981' : '#f97316' }}>
                                                    {row.isPositive ? '+' : '-'} ${row.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[15, 30, 50, 100]}
                        component="div"
                        count={vatTransactions.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                        sx={{ borderTop: '1px solid #e5e7eb' }}
                    />
                </Paper>
            </div>
        </div>
    );
};

export default VatAccountView;
