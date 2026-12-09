import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { useReactToPrint } from 'react-to-print';
import { NavLink } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import {
  ArrowBack,
  Download as DownloadIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';
import { ENDPOINT_URL } from '../../../apiConfig';

const MONTH_OPTIONS = [
  'All Months',
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const fmtMoney = (val) => {
  const num = Number(val);
  const safe = Number.isFinite(num) ? num : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}$${Math.abs(safe).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export default function DashboardAuditDrilldown({
  metric = 'netRevenue',
  year,
  initialMonth = '',
  onBack,
  onOpenPosReport
}) {
  const printRef = useRef(null);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth || 'All Months');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payload, setPayload] = useState({
    title: 'Financial Audit Drill-Down',
    year: year || new Date().getFullYear(),
    month: 'All Months',
    count: 0,
    total: 0,
    rows: []
  });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  useEffect(() => {
    setSelectedMonth(initialMonth || 'All Months');
    setPage(0);
  }, [initialMonth, metric, year]);

  useEffect(() => {
    let active = true;
    const fetchDrilldown = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          metric,
          year: year || new Date().getFullYear()
        };
        if (selectedMonth && selectedMonth !== 'All Months') {
          params.month = selectedMonth;
        }
        const res = await axios.get(`${ENDPOINT_URL}/dashboard/audit-drilldown`, { params });
        if (active && res?.data?.data) {
          setPayload(res.data.data);
          setPage(0);
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || err.message || 'Failed to load audit drill-down');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchDrilldown();
    return () => { active = false; };
  }, [metric, year, selectedMonth]);

  const filteredRows = useMemo(() => {
    const q = (search || '').trim().toLowerCase();
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!q) return rows;
    return rows.filter((r) => {
      const ref = String(r.reference || '').toLowerCase();
      const party = String(r.party || '').toLowerCase();
      const cat = String(r.category || '').toLowerCase();
      const st = String(r.status || '').toLowerCase();
      const amt = String(r.amount ?? '').toLowerCase();
      return ref.includes(q) || party.includes(q) || cat.includes(q) || st.includes(q) || amt.includes(q);
    });
  }, [payload.rows, search]);

  const filteredTotal = useMemo(() => {
    return Math.round(filteredRows.reduce((s, r) => s + (Number(r.amount) || 0), 0) * 100) / 100;
  }, [filteredRows]);

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `${payload.title || 'Audit_Drilldown'}_${payload.year}`,
    pageStyle: '@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }'
  });

  const handleExportExcel = async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Audit Drill-Down');
    ws.addRow([payload.title, `Year ${payload.year}`, selectedMonth]);
    ws.getRow(1).font = { bold: true, size: 13 };
    ws.addRow([]);
    ws.addRow(['Date', 'Reference', 'Party / Account', 'Category', 'Status', 'Amount (USD)', 'Gross / Ref (USD)']);
    ws.getRow(3).font = { bold: true };
    filteredRows.forEach((r) => {
      ws.addRow([
        r.date ? dayjs(r.date).format('YYYY-MM-DD') : 'Live Balance',
        r.reference || '-',
        r.party || '-',
        r.category || '-',
        r.status || '-',
        Number(r.amount || 0),
        Number(r.subAmount || 0)
      ]);
    });
    ws.addRow([]);
    ws.addRow(['TOTAL', `${filteredRows.length} record(s)`, '', '', '', filteredTotal, '']);
    ws.getRow(ws.rowCount).font = { bold: true };
    const buf = await wb.xlsx.writeBuffer();
    saveAs(
      new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      `GlobalGate_Audit_${metric}_${payload.year}.xlsx`
    );
  };

  return (
    <Box sx={{ p: 2.5 }}>
      {/* Header Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton onClick={onBack} sx={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', '&:hover': { backgroundColor: '#f1f5f9' } }}>
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
              {payload.title}
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: '#64748b' }}>
              Year {payload.year} · {selectedMonth} · {filteredRows.length} underlying record(s)
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 150, backgroundColor: '#ffffff' }}>
            <InputLabel>Month</InputLabel>
            <Select
              value={selectedMonth}
              label="Month"
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {MONTH_OPTIONS.map((m) => (
                <MenuItem key={m} value={m}>{m}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            size="small"
            placeholder="Search reference, client, supplier..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            sx={{ width: 250, backgroundColor: '#ffffff' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: '#64748b' }} />
                </InputAdornment>
              )
            }}
          />

          <Button variant="outlined" startIcon={<PrintIcon />} onClick={handlePrint} sx={{ backgroundColor: '#ffffff' }}>
            Print PDF
          </Button>
          <Button variant="contained" color="success" startIcon={<DownloadIcon />} onClick={handleExportExcel}>
            Excel
          </Button>
        </Box>
      </Box>

      {/* Printable Audit Content */}
      <div ref={printRef}>
        <Box sx={{ display: 'none', '@media print': { display: 'block', mb: 2 } }}>
          <PrintHeader />
        </Box>

        {/* Statement of Accounts Reconciliation Banner (Rule 38 Standard) */}
        <Paper
          sx={{
            mb: 2.5,
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            overflow: 'hidden',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}
        >
          <Box sx={{ backgroundColor: '#093170', color: '#ffffff', px: 2.5, py: 1.25, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
              Statement of Accounts — {payload.title}
            </Typography>
            <Chip
              label={`Year ${payload.year} · ${selectedMonth}`}
              size="small"
              sx={{ backgroundColor: 'rgba(255,255,255,0.18)', color: '#ffffff', fontWeight: 600 }}
            />
          </Box>
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, backgroundColor: '#f8fafc' }}>
            <Box>
              <Typography sx={{ fontSize: '12px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                Verified Records
              </Typography>
              <Typography sx={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                {filteredRows.length} {search ? `(of ${payload.count})` : ''}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography sx={{ fontSize: '12px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                Reconciled Audit Total
              </Typography>
              <Typography sx={{ fontSize: '1.45rem', fontWeight: 800, color: filteredTotal >= 0 ? '#059669' : '#dc2626' }}>
                {fmtMoney(filteredTotal)}
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Records Table */}
        <Paper sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <CircularProgress size={34} />
              <Typography sx={{ mt: 1.5, color: '#64748b', fontSize: '0.9rem' }}>
                Reconciling underlying MongoDB records...
              </Typography>
            </Box>
          ) : error ? (
            <Box sx={{ py: 6, textAlign: 'center', color: '#dc2626' }}>
              <Typography sx={{ fontWeight: 600 }}>{error}</Typography>
            </Box>
          ) : (
            <>
              <TableContainer sx={{ maxHeight: 560 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, backgroundColor: '#f8fafc' }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, backgroundColor: '#f8fafc' }}>Reference</TableCell>
                      <TableCell sx={{ fontWeight: 700, backgroundColor: '#f8fafc' }}>Customer / Supplier / Account</TableCell>
                      <TableCell sx={{ fontWeight: 700, backgroundColor: '#f8fafc' }}>Category</TableCell>
                      <TableCell sx={{ fontWeight: 700, backgroundColor: '#f8fafc' }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, backgroundColor: '#f8fafc' }}>Audit Amount (USD)</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, backgroundColor: '#f8fafc', '@media print': { display: 'none' } }}>View</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 5, color: '#64748b' }}>
                          No underlying records found for this filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRows
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row, idx) => (
                          <TableRow key={`${row._id}-${idx}`} hover>
                            <TableCell sx={{ whiteSpace: 'nowrap', color: '#475569' }}>
                              {row.date ? dayjs(row.date).format('DD/MM/YYYY') : 'Live'}
                            </TableCell>
                            <TableCell sx={{ fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>
                              {row.reference}
                            </TableCell>
                            <TableCell sx={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {row.party}
                            </TableCell>
                            <TableCell sx={{ color: '#475569' }}>{row.category}</TableCell>
                            <TableCell>
                              <Chip label={row.status || '-'} size="small" variant="outlined" sx={{ fontSize: '11px' }} />
                            </TableCell>
                            <TableCell
                              align="right"
                              sx={{
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                                color: Number(row.amount || 0) >= 0 ? '#059669' : '#dc2626'
                              }}
                            >
                              {fmtMoney(row.amount)}
                            </TableCell>
                            <TableCell align="center" sx={{ '@media print': { display: 'none' } }}>
                              {row.detailRoute === 'POS_REPORT' ? (
                                <Tooltip title="Open in POS Report (Item Cost / Sell Breakdown)">
                                  <IconButton
                                    size="small"
                                    onClick={() => onOpenPosReport && onOpenPosReport(row)}
                                  >
                                    <VisibilityIcon sx={{ fontSize: 18, color: '#202a5a' }} />
                                  </IconButton>
                                </Tooltip>
                              ) : row.detailRoute ? (
                                <Tooltip title="Open source record">
                                  <IconButton size="small" component={NavLink} to={row.detailRoute}>
                                    <VisibilityIcon sx={{ fontSize: 18, color: '#202a5a' }} />
                                  </IconButton>
                                </Tooltip>
                              ) : '-'}
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                rowsPerPageOptions={[15, 25, 50, 100]}
                component="div"
                count={filteredRows.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                sx={{ '@media print': { display: 'none' } }}
              />
            </>
          )}
        </Paper>

        <Box sx={{ display: 'none', '@media print': { display: 'block', mt: 2 } }}>
          <PrintFooter />
        </Box>
      </div>
    </Box>
  );
}
