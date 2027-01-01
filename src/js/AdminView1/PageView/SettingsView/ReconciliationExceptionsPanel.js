import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  CircularProgress,
  Tooltip,
  Collapse,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  WarningAmber as WarningIcon,
  CheckCircle as OkIcon,
  OpenInNew as OpenIcon,
  ReceiptLong as StatementIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ENDPOINT_URL } from '../../../apiConfig';

const CATEGORY_META = {
  NEGATIVE_BANK_BALANCE: { label: 'Negative Bank Balance', color: '#b91c1c', bg: '#fee2e2' },
  UNMATCHED_BANK_FEE: { label: 'Unmatched Bank Fee', color: '#b45309', bg: '#fef3c7' },
  UNLINKED_IP_PAYMENT: { label: 'Unlinked IP Payment', color: '#9d174d', bg: '#fce7f3' },
  VAT_DISCREPANCY: { label: 'VAT Discrepancy', color: '#1d4ed8', bg: '#dbeafe' },
};

function fmtUSD(val) {
  const n = Number(val) || 0;
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n < 0 ? `-$${abs}` : `$${abs}`;
}

/**
 * Finance — Reconciliation Exceptions Panel (Rule 262 / 2027 Phase 2)
 * Powered directly by GET /endpoint/reconciliation/exceptions (read-only, dynamic across all accounts/branches/POS).
 */
function ReconciliationExceptionsPanel({ accounts = [], onOpenAccountStatement = null }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(true);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchExceptions = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await axios.get(`${ENDPOINT_URL}/reconciliation/exceptions`);
      setData(res.data?.data || { exceptionCount: 0, exceptions: [], posOrderCount: 0, posTotalUSD: 0 });
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Unable to load reconciliation exceptions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExceptions();
  }, [fetchExceptions]);

  const exceptions = Array.isArray(data?.exceptions) ? data.exceptions : [];
  const countByCat = {
    NEGATIVE_BANK_BALANCE: 0,
    UNMATCHED_BANK_FEE: 0,
    UNLINKED_IP_PAYMENT: 0,
    VAT_DISCREPANCY: 0,
  };
  exceptions.forEach((ex) => {
    if (ex?.category && countByCat[ex.category] !== undefined) {
      countByCat[ex.category] += 1;
    }
  });

  const handleRowAction = (ex) => {
    if (!ex) return;
    if (ex.category === 'NEGATIVE_BANK_BALANCE' && typeof onOpenAccountStatement === 'function') {
      const targetName = String(ex.ref || '').trim().toUpperCase();
      const matched = (accounts || []).find(
        (a) => String(a?.name || '').trim().toUpperCase() === targetName
      );
      if (matched) {
        onOpenAccountStatement(matched);
        return;
      }
    }
    if (ex.category === 'UNMATCHED_BANK_FEE') {
      navigate('/DailyExpenses');
    } else if (ex.category === 'UNLINKED_IP_PAYMENT') {
      navigate('/ItemPurchaseViewAdmin');
    } else if (ex.category === 'VAT_DISCREPANCY') {
      navigate('/InvoiceViewAdmin');
    }
  };

  return (
    <Box component={Paper} sx={{ width: '100%', mt: 2, border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
      <Box
        sx={{
          px: 2,
          py: 1.25,
          bgcolor: '#f8fafc',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
          cursor: 'pointer',
          userSelect: 'none',
        }}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          {exceptions.length > 0 ? (
            <WarningIcon sx={{ color: '#d97706', fontSize: 22 }} />
          ) : (
            <OkIcon sx={{ color: '#16a34a', fontSize: 22 }} />
          )}
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0f172a' }}>
            Reconciliation Exceptions
          </Typography>
          <Chip
            size="small"
            label={
              loading
                ? 'Checking...'
                : exceptions.length === 0
                  ? 'All Clear · 0 Exceptions'
                  : `${exceptions.length} Exception${exceptions.length === 1 ? '' : 's'}`
            }
            sx={{
              fontWeight: 700,
              fontSize: '11px',
              bgcolor: exceptions.length > 0 ? '#fef3c7' : '#dcfce7',
              color: exceptions.length > 0 ? '#92400e' : '#166534',
            }}
          />
          {data && (
            <Chip
              size="small"
              label={`POS Totals: ${data.posOrderCount || 0} orders (${fmtUSD(data.posTotalUSD || 0)})`}
              sx={{ fontWeight: 700, fontSize: '11px', bgcolor: '#eff6ff', color: '#1e40af' }}
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }} onClick={(e) => e.stopPropagation()}>
          <Button
            size="small"
            variant="outlined"
            startIcon={loading ? <CircularProgress size={14} /> : <RefreshIcon fontSize="small" />}
            disabled={loading}
            onClick={fetchExceptions}
            sx={{ textTransform: 'none', fontWeight: 700, borderColor: '#cbd5e1', color: '#1e3a8a' }}
          >
            Refresh
          </Button>
          <Button
            size="small"
            onClick={() => setExpanded((prev) => !prev)}
            sx={{ minWidth: 32, color: '#475569' }}
          >
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </Button>
        </Box>
      </Box>

      <Collapse in={expanded} unmountOnExit>
        <Box sx={{ p: 2 }}>
          {/* Category Count Strip */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
            {Object.entries(CATEGORY_META).map(([catKey, meta]) => (
              <Chip
                key={catKey}
                size="small"
                label={`${meta.label}: ${countByCat[catKey]}`}
                sx={{
                  fontWeight: 700,
                  fontSize: '11px',
                  bgcolor: countByCat[catKey] > 0 ? meta.bg : '#f1f5f9',
                  color: countByCat[catKey] > 0 ? meta.color : '#64748b',
                }}
              />
            ))}
            {Number(data?.ignoredLegacyCount || 0) > 0 && (
              <Tooltip
                title={`Legacy IP- payments dated on or before the opening balance cutoff (${data?.openingBalanceCutoffDate || '2026-12-11'}) are skipped to prevent double-counting Opening Balances.`}
              >
                <Chip
                  size="small"
                  label={`Legacy Pre-Cutoff Skipped: ${data.ignoredLegacyCount}`}
                  sx={{
                    fontWeight: 600,
                    fontSize: '11px',
                    bgcolor: '#f8fafc',
                    color: '#475569',
                    border: '1px solid #cbd5e1',
                  }}
                />
              </Tooltip>
            )}
          </Box>

          {errorMsg && (
            <Typography variant="body2" sx={{ color: '#dc2626', mb: 1 }}>
              {errorMsg}
            </Typography>
          )}

          {exceptions.length === 0 && !loading ? (
            <Typography variant="body2" sx={{ color: '#166534', fontWeight: 600, py: 1 }}>
              No reconciliation anomalies detected across active bank/mobile money accounts, expenses, supplier payments, VAT, or POS terminals.
            </Typography>
          ) : (
            <TableContainer sx={{ maxHeight: 280, border: '1px solid #e2e8f0', borderRadius: '6px' }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Severity</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Reference</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Details</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }} align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {exceptions.map((ex, idx) => {
                    const meta = CATEGORY_META[ex.category] || { label: ex.category, color: '#334155', bg: '#f1f5f9' };
                    const isBankNeg = ex.category === 'NEGATIVE_BANK_BALANCE';
                    return (
                      <TableRow key={`${ex.category}-${ex.ref}-${idx}`} hover>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Chip
                            size="small"
                            label={meta.label}
                            sx={{ height: 21, fontSize: '10.5px', fontWeight: 700, bgcolor: meta.bg, color: meta.color }}
                          />
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Chip
                            size="small"
                            label={ex.severity || 'MEDIUM'}
                            sx={{
                              height: 20,
                              fontSize: '10px',
                              fontWeight: 800,
                              bgcolor: ex.severity === 'HIGH' ? '#fee2e2' : '#fef3c7',
                              color: ex.severity === 'HIGH' ? '#b91c1c' : '#92400e',
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '12px', color: '#1e3a8a', whiteSpace: 'nowrap' }}>
                          {ex.ref || '—'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '12px', color: '#334155' }}>
                          {ex.message}
                        </TableCell>
                        <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                          <Tooltip title={isBankNeg ? 'Open Account Statement' : 'Inspect Module'}>
                            <Button
                              size="small"
                              variant="text"
                              startIcon={isBankNeg ? <StatementIcon fontSize="small" /> : <OpenIcon fontSize="small" />}
                              onClick={() => handleRowAction(ex)}
                              sx={{ textTransform: 'none', fontWeight: 700, fontSize: '11.5px', color: '#0369a1' }}
                            >
                              {isBankNeg ? 'Statement' : 'Inspect'}
                            </Button>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}

export default ReconciliationExceptionsPanel;
