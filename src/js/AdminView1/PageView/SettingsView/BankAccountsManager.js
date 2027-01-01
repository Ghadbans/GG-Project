import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Chip,
  Modal,
  Dialog,
  DialogContent,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Divider,
  Alert,
} from '@mui/material';
import {
  Add,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close,
  AccountBalance as BankIcon,
  AutoFixHigh as SeedIcon,
  Sync as SyncIcon,
  Lock as LockIcon,
  Savings as DepositIcon,
  History as HistoryIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  ReceiptLong as StatementIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ENDPOINT_URL } from '../../../apiConfig';
import { invalidateCache } from '../../../utils/apiCache';
import {
  computeClientBankFee,
  formatFeeRuleLabel,
  formatSupportedCurrenciesLabel,
} from '../../../utils/bankFeeClientUtils';
import { confirmAction } from '../../../utils/nonBlockingDialog';
import BankAccountStatementDrawer from './BankAccountStatementDrawer';
import ReconciliationExceptionsPanel from './ReconciliationExceptionsPanel';

const EMPTY_FORM = {
  name: '',
  accountType: 'Bank',
  supportedCurrencies: 'USD',
  depositFeeType: 'NONE',
  depositFeeFlatUSD: 0,
  depositFeeFlatFC: 0,
  depositFeePercent: 0,
  withdrawalFeeType: 'NONE',
  withdrawalFeeFlatUSD: 0,
  withdrawalFeeFlatFC: 0,
  withdrawalFeePercent: 0,
  openingBalanceUSD: 0,
  openingBalanceFC: 0,
  openingBalanceDate: '',
  isActive: true,
  notes: '',
};

function fmtUSD(val) {
  const n = Number(val) || 0;
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n < 0 ? `-$${abs}` : `$${abs}`;
}

function fmtFC(val) {
  const n = Number(val) || 0;
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n < 0 ? `-FC ${abs}` : `FC ${abs}`;
}

function toInputDate(val) {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95vw', md: 760 },
  maxHeight: '92vh',
  overflowY: 'auto',
  bgcolor: '#ffffff',
  borderRadius: '12px',
  boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
  p: 3,
  outline: 'none',
};

function BankAccountsManager({ userName = 'Admin', canManage = true }) {
  const [accounts, setAccounts] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [showHistory, setShowHistory] = useState(true);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Per-Account Statement / Ledger Drawer State (Rule 258)
  const [statementAccount, setStatementAccount] = useState(null);
  const handleOpenStatement = (acct) => {
    if (!acct || !acct._id) return;
    setStatementAccount(acct);
  };
  const handleCloseStatement = () => {
    setStatementAccount(null);
  };

  // + Deposit / Top-Up Modal State (Rule 176 & Rule 178)
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositSaving, setDepositSaving] = useState(false);
  const [editingTransferId, setEditingTransferId] = useState(null);
  const [editingTransferNumber, setEditingTransferNumber] = useState('');
  const amountUsdInputRef = useRef(null);
  const amountFcInputRef = useRef(null);
  const [depositForm, setDepositForm] = useState({
    toAccountId: '',
    fundingSource: 'EXTERNAL',
    date: new Date().toISOString().slice(0, 10),
    amountUSD: '',
    amountFC: '',
    applyDepositFee: true,
    description: '',
  });

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const [acctRes, trRes] = await Promise.all([
        axios.get(`${ENDPOINT_URL}/bank-accounts?includeBalances=true`),
        axios.get(`${ENDPOINT_URL}/bank-transfers?limit=25`).catch(() => ({ data: { data: [] } })),
      ]);
      setAccounts(Array.isArray(acctRes.data?.data) ? acctRes.data.data : []);
      setTransfers(Array.isArray(trRes.data?.data) ? trRes.data.data : []);
    } catch (err) {
      console.error('Failed to fetch bank accounts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleOpenAdd = () => {
    if (!canManage) return;
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const handleOpenEdit = (acct) => {
    if (!canManage) return;
    setEditingId(acct._id);
    setForm({
      name: acct.name || '',
      accountType: acct.accountType || 'Bank',
      supportedCurrencies: acct.supportedCurrencies || 'USD',
      depositFeeType: acct.depositFeeType || 'NONE',
      depositFeeFlatUSD: acct.depositFeeFlatUSD ?? 0,
      depositFeeFlatFC: acct.depositFeeFlatFC ?? 0,
      depositFeePercent: acct.depositFeePercent ?? 0,
      withdrawalFeeType: acct.withdrawalFeeType || 'NONE',
      withdrawalFeeFlatUSD: acct.withdrawalFeeFlatUSD ?? 0,
      withdrawalFeeFlatFC: acct.withdrawalFeeFlatFC ?? 0,
      withdrawalFeePercent: acct.withdrawalFeePercent ?? 0,
      openingBalanceUSD: acct.openingBalanceUSD ?? 0,
      openingBalanceFC: acct.openingBalanceFC ?? 0,
      openingBalanceDate: toInputDate(acct.openingBalanceDate),
      isActive: acct.isActive !== undefined ? Boolean(acct.isActive) : true,
      notes: acct.notes || '',
    });
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const activeAccounts = accounts.filter((a) => a.isActive !== false);

  const handleOpenDeposit = () => {
    if (!canManage) return;
    const defaultAcct = activeAccounts[0] || accounts[0] || null;
    setDepositSaving(false);
    setEditingTransferId(null);
    setEditingTransferNumber('');
    setDepositForm({
      toAccountId: defaultAcct ? String(defaultAcct._id) : '',
      fundingSource: 'EXTERNAL',
      date: new Date().toISOString().slice(0, 10),
      amountUSD: '',
      amountFC: '',
      applyDepositFee: defaultAcct ? String(defaultAcct.depositFeeType || 'NONE').toUpperCase() !== 'NONE' : false,
      description: '',
    });
    setDepositOpen(true);
  };

  const handleOpenEditTransfer = (tr) => {
    if (!canManage || !tr) return;
    setDepositSaving(false);
    setEditingTransferId(tr._id);
    setEditingTransferNumber(tr.transferNumber || 'DEP');
    const matchedAcct =
      accounts.find((a) => String(a._id) === String(tr.toAccountId)) ||
      accounts.find((a) => String(a.name || '').toUpperCase() === String(tr.toAccountName || '').toUpperCase());
    setDepositForm({
      toAccountId: matchedAcct ? String(matchedAcct._id) : String(tr.toAccountId || ''),
      fundingSource: tr.fundingSource === 'CASH_BOX' ? 'CASH_BOX' : 'EXTERNAL',
      date: toInputDate(tr.date) || new Date().toISOString().slice(0, 10),
      amountUSD: Number(tr.amountUSD) > 0 ? String(tr.amountUSD) : '',
      amountFC: Number(tr.amountFC) > 0 ? String(tr.amountFC) : '',
      applyDepositFee: Boolean(tr.applyDepositFee),
      description: tr.description || '',
    });
    setDepositOpen(true);
  };

  const handleCloseDeposit = () => {
    setDepositOpen(false);
    setDepositSaving(false);
    setEditingTransferId(null);
    setEditingTransferNumber('');
  };

  const selectedDepositAcct = accounts.find((a) => String(a._id) === String(depositForm.toAccountId)) || null;

  // Rule 178: Guarantee instant keyboard focus inside Amount input when opening/reopening Dialog in Electron Windows
  useEffect(() => {
    if (!depositOpen) return;
    const timer = setTimeout(() => {
      const targetRef =
        selectedDepositAcct?.supportedCurrencies === 'FC'
          ? amountFcInputRef.current
          : amountUsdInputRef.current;
      if (targetRef && typeof targetRef.focus === 'function') {
        targetRef.focus();
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [depositOpen, editingTransferId, selectedDepositAcct?.supportedCurrencies]);

  const depositGrossUSD = Math.max(0, Number(depositForm.amountUSD) || 0);
  const depositGrossFC = Math.max(0, Number(depositForm.amountFC) || 0);
  const depositFeeCalc = depositForm.applyDepositFee
    ? computeClientBankFee(selectedDepositAcct, 'deposit', depositGrossUSD, depositGrossFC)
    : { feeUSD: 0, feeFC: 0 };
  const depositNetUSD = Math.round((depositGrossUSD - depositFeeCalc.feeUSD) * 100) / 100;
  const depositNetFC = Math.round((depositGrossFC - depositFeeCalc.feeFC) * 100) / 100;

  const handleSaveDeposit = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    if (!depositForm.toAccountId) {
      toast.warning('Please select a target Bank / Mobile Money account.');
      return;
    }
    if (depositGrossUSD <= 0 && depositGrossFC <= 0) {
      toast.warning('Please enter a deposit amount in $ or FC.');
      return;
    }
    setDepositSaving(true);
    try {
      const payload = {
        toAccountId: depositForm.toAccountId,
        fundingSource: depositForm.fundingSource,
        date: depositForm.date,
        amountUSD: depositGrossUSD,
        amountFC: depositGrossFC,
        applyDepositFee: Boolean(depositForm.applyDepositFee),
        description: String(depositForm.description || '').trim(),
        person: userName,
      };
      const res = editingTransferId
        ? await axios.put(`${ENDPOINT_URL}/bank-transfers/${editingTransferId}`, payload)
        : await axios.post(`${ENDPOINT_URL}/bank-transfers`, payload);
      invalidateCache('/bank-accounts');
      invalidateCache('/bank-transfers');
      invalidateCache('/expense');
      if (Array.isArray(res.data?.balances)) {
        setAccounts(res.data.balances);
      }
      handleCloseDeposit();
      await fetchAccounts();
      toast.success(res.data?.message || (editingTransferId ? 'Deposit / Transfer updated.' : 'Deposit / Top-Up recorded.'));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save deposit / top-up.');
    } finally {
      setDepositSaving(false);
    }
  };

  const handleDeleteTransfer = async (tr) => {
    if (!canManage) return;
    if (!await confirmAction(`Delete ${tr.transferNumber || 'deposit'} (${tr.toAccountName})? This will reverse its balance impact and remove any linked BANK FEES expense.`)) {
      return;
    }
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/bank-transfers/${tr._id}`);
      invalidateCache('/bank-accounts');
      invalidateCache('/bank-transfers');
      invalidateCache('/expense');
      if (Array.isArray(res.data?.balances)) {
        setAccounts(res.data.balances);
      }
      await fetchAccounts();
      toast.success(res.data?.message || 'Deposit record deleted.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete deposit record.');
    }
  };

  const handleSeedDefaults = async () => {
    if (!canManage) return;
    try {
      const res = await axios.post(`${ENDPOINT_URL}/seed-default-bank-accounts`, {
        person: userName,
      });
      invalidateCache('/bank-accounts');
      await fetchAccounts();
      toast.success(res.data?.message || 'Default accounts initialized.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to initialize default accounts.');
    }
  };

  const handleSyncFromTodaysCash = async () => {
    if (!canManage) return;
    if (
      !await confirmAction(
        "Sync Opening Balances from the most recent Today's Cash sheet? This sets each matched account's Opening Balance ($ / FC) and Effective Date once so future transactions auto-calculate cleanly."
      )
    ) {
      return;
    }
    setSyncing(true);
    try {
      const res = await axios.post(`${ENDPOINT_URL}/sync-bank-balances-from-cash`, {
        person: userName,
      });
      invalidateCache('/bank-accounts');
      setAccounts(Array.isArray(res.data?.data) ? res.data.data : []);
      const syncedList = Array.isArray(res.data?.synced) ? res.data.synced : [];
      const summaryText = syncedList
        .map((s) => `${s.name}: ${fmtUSD(s.openingBalanceUSD)}`)
        .join(', ');
      toast.success(
        `${res.data?.message || 'Synced opening balances.'}${summaryText ? ` (${summaryText})` : ''}`
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to sync balances from Today's Cash."
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    if (!String(form.name || '').trim()) {
      toast.warning('Account Name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        name: String(form.name).trim().toUpperCase(),
        depositFeeFlatUSD: Math.max(0, Number(form.depositFeeFlatUSD) || 0),
        depositFeeFlatFC: Math.max(0, Number(form.depositFeeFlatFC) || 0),
        depositFeePercent: Math.max(0, Number(form.depositFeePercent) || 0),
        withdrawalFeeFlatUSD: Math.max(0, Number(form.withdrawalFeeFlatUSD) || 0),
        withdrawalFeeFlatFC: Math.max(0, Number(form.withdrawalFeeFlatFC) || 0),
        withdrawalFeePercent: Math.max(0, Number(form.withdrawalFeePercent) || 0),
        openingBalanceUSD: Number(form.openingBalanceUSD) || 0,
        openingBalanceFC: Number(form.openingBalanceFC) || 0,
        openingBalanceDate: form.openingBalanceDate ? form.openingBalanceDate : null,
        person: userName,
      };
      if (editingId) {
        await axios.put(`${ENDPOINT_URL}/update-bank-account/${editingId}`, payload);
        toast.success(`Updated account "${payload.name}" (past transactions untouched).`);
      } else {
        await axios.post(`${ENDPOINT_URL}/create-bank-account`, payload);
        toast.success(`Created account "${payload.name}".`);
      }
      invalidateCache('/bank-accounts');
      await fetchAccounts();
      handleClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save bank account.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (acct) => {
    if (!canManage) return;
    if (!await confirmAction(`Delete bank account "${acct.name}"? (Blocked if historical transactions exist.)`)) {
      return;
    }
    try {
      await axios.delete(`${ENDPOINT_URL}/delete-bank-account/${acct._id}`);
      invalidateCache('/bank-accounts');
      await fetchAccounts();
      toast.success(`Deleted account "${acct.name}".`);
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          'Cannot delete account with historical transactions — mark Inactive instead.'
      );
    }
  };

  const previewIn = computeClientBankFee(form, 'deposit', 1000, 0);
  const previewOut = computeClientBankFee(form, 'withdrawal', 1000, 0);

  return (
    <Box component={Paper} sx={{ width: '100%', p: 2.5, mt: 2 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
          mb: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <BankIcon sx={{ color: '#1e3a8a', fontSize: 26 }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e3a8a', lineHeight: 1.2 }}>
              Bank &amp; Mobile Money Accounts Manager
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b' }}>
              100% editable accounts &amp; fee rules (Deposit In / Withdrawal Out). Fee edits never alter historical transactions.
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {!canManage && (
            <Chip
              size="small"
              icon={<LockIcon sx={{ fontSize: 14 }} />}
              label="Read-Only (Grant Access: Manage Bank Accounts required)"
              sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 700, fontSize: '11px' }}
            />
          )}
          {canManage && accounts.length === 0 && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<SeedIcon />}
              onClick={handleSeedDefaults}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Initialize SOFI / TMB / WHISH / RAWBANK
            </Button>
          )}
          {canManage && accounts.length > 0 && (
            <Tooltip title="One-time migration: copy current Bank / Mobile Money balances from your latest Today's Cash sheet into Opening Balance">
              <Button
                variant="outlined"
                size="small"
                startIcon={<SyncIcon />}
                disabled={syncing}
                onClick={handleSyncFromTodaysCash}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderColor: '#0369a1',
                  color: '#0369a1',
                  '&:hover': { borderColor: '#075985', bgcolor: '#f0f9ff' },
                }}
              >
                {syncing ? 'Syncing...' : "Sync Current Balance from Today's Cash"}
              </Button>
            </Tooltip>
          )}
          {canManage && activeAccounts.length > 0 && (
            <Button
              variant="contained"
              size="small"
              startIcon={<DepositIcon />}
              onClick={handleOpenDeposit}
              sx={{
                bgcolor: '#15803d',
                '&:hover': { bgcolor: '#166534' },
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              + Deposit / Top-Up
            </Button>
          )}
          {canManage && (
            <Button
              variant="contained"
              size="small"
              startIcon={<Add />}
              onClick={handleOpenAdd}
              sx={{
                bgcolor: '#1e3a8a',
                '&:hover': { bgcolor: '#172554' },
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              Add Account
            </Button>
          )}
        </Box>
      </Box>

      <TableContainer sx={{ border: '1px solid #e2e8f0', borderRadius: '8px' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              <TableCell sx={{ fontWeight: 700 }}>Account Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Currencies</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Opening Balance</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Live Available Balance</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Deposit Fee (In)</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Withdrawal Fee (Out)</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="center">
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {accounts.map((acct) => {
              const liveUSD = acct.liveBalanceUSD !== undefined ? acct.liveBalanceUSD : (acct.openingBalanceUSD || 0);
              const liveFC = acct.liveBalanceFC !== undefined ? acct.liveBalanceFC : (acct.openingBalanceFC || 0);
              return (
                <TableRow key={acct._id} hover>
                  <TableCell
                    onClick={() => handleOpenStatement(acct)}
                    sx={{
                      fontWeight: 700,
                      color: '#1e3a8a',
                      cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline', color: '#1d4ed8' },
                    }}
                  >
                    <Tooltip title="Click to view Account Statement / Ledger" placement="top-start">
                      <span>{acct.name}</span>
                    </Tooltip>
                  </TableCell>
                  <TableCell>{acct.accountType || 'Bank'}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={formatSupportedCurrenciesLabel(acct.supportedCurrencies)}
                      sx={{ fontWeight: 600, fontSize: '11px', bgcolor: '#eff6ff', color: '#1e40af' }}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ fontSize: '12px', color: '#475569' }}>
                    <div style={{ fontWeight: 700 }}>{fmtUSD(acct.openingBalanceUSD || 0)}</div>
                    {(Number(acct.openingBalanceFC) || 0) !== 0 && (
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{fmtFC(acct.openingBalanceFC)}</div>
                    )}
                    {acct.openingBalanceDate && (
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>
                        as of {toInputDate(acct.openingBalanceDate)}
                      </div>
                    )}
                  </TableCell>
                  <TableCell
                    align="right"
                    onClick={() => handleOpenStatement(acct)}
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#f0fdf4' },
                    }}
                  >
                    <Tooltip title="Click to view Account Statement / Ledger" placement="top-end">
                      <div>
                        <div
                          style={{
                            fontWeight: 800,
                            fontSize: '13px',
                            color: liveUSD < 0 ? '#dc2626' : '#15803d',
                            textDecoration: 'underline',
                            textDecorationStyle: 'dotted',
                            textUnderlineOffset: '3px',
                          }}
                        >
                          {fmtUSD(liveUSD)}
                        </div>
                        {(liveFC !== 0 || acct.supportedCurrencies === 'FC' || acct.supportedCurrencies === 'BOTH') && (
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: '11.5px',
                              color: liveFC < 0 ? '#dc2626' : '#1e3a8a',
                            }}
                          >
                            {fmtFC(liveFC)}
                          </div>
                        )}
                      </div>
                    </Tooltip>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#0369a1' }}>
                    {formatFeeRuleLabel(acct, 'deposit')}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#b45309' }}>
                    {formatFeeRuleLabel(acct, 'withdrawal')}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={acct.isActive ? 'Active' : 'Inactive'}
                      sx={{
                        fontWeight: 700,
                        fontSize: '11px',
                        bgcolor: acct.isActive ? '#dcfce7' : '#f1f5f9',
                        color: acct.isActive ? '#166534' : '#64748b',
                      }}
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="View Statement / Ledger">
                      <IconButton size="small" onClick={() => handleOpenStatement(acct)}>
                        <StatementIcon fontSize="small" sx={{ color: '#0369a1' }} />
                      </IconButton>
                    </Tooltip>
                    {canManage && (
                      <>
                        <Tooltip title="Edit Account, Opening Balance & Fee Rules">
                          <IconButton size="small" onClick={() => handleOpenEdit(acct)}>
                            <EditIcon fontSize="small" sx={{ color: '#1e3a8a' }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Account (blocked if used in history)">
                          <IconButton size="small" onClick={() => handleDelete(acct)}>
                            <DeleteIcon fontSize="small" sx={{ color: '#dc2626' }} />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {!loading && accounts.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 3, color: '#64748b' }}>
                  No bank or mobile-money accounts configured yet. Click &quot;Initialize SOFI / TMB / WHISH / RAWBANK&quot; or &quot;Add Account&quot;.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Compact Recent Deposits & Transfers History (Rule 176) */}
      {transfers.length > 0 && (
        <Box sx={{ mt: 2, border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
          <Box
            onClick={() => setShowHistory((prev) => !prev)}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              px: 1.5,
              py: 1,
              bgcolor: '#f8fafc',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <HistoryIcon sx={{ fontSize: 18, color: '#15803d' }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#0f172a' }}>
                Recent Deposits &amp; Cash Box Transfers
              </Typography>
              <Chip
                size="small"
                label={transfers.length}
                sx={{ height: 20, fontSize: '11px', fontWeight: 700, bgcolor: '#dcfce7', color: '#166534' }}
              />
            </Box>
            {showHistory ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </Box>
          {showHistory && (
            <TableContainer sx={{ maxHeight: 240 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Ref #</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Target</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Funding Source</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }} align="right">Gross</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }} align="right">Fee</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }} align="right">Net Credited</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>Reference</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }}>By</TableCell>
                    {canManage && <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', bgcolor: '#f8fafc' }} align="center">Action</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transfers.map((tr) => {
                    const isCashBox = tr.fundingSource === 'CASH_BOX';
                    const hasUSD = (Number(tr.amountUSD) || 0) > 0;
                    const hasFC = (Number(tr.amountFC) || 0) > 0;
                    return (
                      <TableRow key={tr._id} hover>
                        <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', color: '#1e3a8a', whiteSpace: 'nowrap' }}>
                          {tr.transferNumber || 'DEP'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '11.5px', whiteSpace: 'nowrap' }}>
                          {toInputDate(tr.date)}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '11.5px', whiteSpace: 'nowrap' }}>
                          {tr.toAccountName}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Chip
                            size="small"
                            label={isCashBox ? 'Cash Box → Bank' : 'External Cash'}
                            sx={{
                              height: 20,
                              fontSize: '10.5px',
                              fontWeight: 700,
                              bgcolor: isCashBox ? '#fef3c7' : '#dcfce7',
                              color: isCashBox ? '#92400e' : '#166534',
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '11.5px', whiteSpace: 'nowrap' }}>
                          {hasUSD && <div>{fmtUSD(tr.amountUSD)}</div>}
                          {hasFC && <div>{fmtFC(tr.amountFC)}</div>}
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '11.5px', color: '#b45309', whiteSpace: 'nowrap' }}>
                          {(Number(tr.feeUSD) || 0) > 0 || (Number(tr.feeFC) || 0) > 0 ? (
                            <>
                              {(Number(tr.feeUSD) || 0) > 0 && <div>-{fmtUSD(tr.feeUSD)}</div>}
                              {(Number(tr.feeFC) || 0) > 0 && <div>-{fmtFC(tr.feeFC)}</div>}
                            </>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Waived / $0</span>
                          )}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, fontSize: '11.5px', color: '#15803d', whiteSpace: 'nowrap' }}>
                          {hasUSD && <div>+{fmtUSD(tr.netAmountUSD)}</div>}
                          {hasFC && <div>+{fmtFC(tr.netAmountFC)}</div>}
                        </TableCell>
                        <TableCell sx={{ fontSize: '11.5px', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {tr.description || '—'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '11px', color: '#64748b', whiteSpace: 'nowrap' }}>
                          {tr.Create?.person || 'Admin'}
                        </TableCell>
                        {canManage && (
                          <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                            <Tooltip title="Edit Deposit / Transfer">
                              <IconButton size="small" onClick={() => handleOpenEditTransfer(tr)}>
                                <EditIcon fontSize="small" sx={{ color: '#1e3a8a', fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete / Reverse Deposit">
                              <IconButton size="small" onClick={() => handleDeleteTransfer(tr)}>
                                <DeleteIcon fontSize="small" sx={{ color: '#dc2626', fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      {/* + Deposit / Top-Up & Edit Transfer Dialog (Rule 176 & Rule 178 — Electron Focus-Safe) */}
      <Dialog
        open={depositOpen}
        onClose={handleCloseDeposit}
        fullWidth
        maxWidth="sm"
        disableEnforceFocus
        disableRestoreFocus
        PaperProps={{
          sx: {
            borderRadius: '12px',
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
          },
        }}
      >
        <DialogContent sx={{ p: 3 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pb: 1.5,
              mb: 2,
              borderBottom: `2px solid ${editingTransferId ? '#1e3a8a' : '#15803d'}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <DepositIcon sx={{ color: editingTransferId ? '#1e3a8a' : '#15803d' }} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: editingTransferId ? '#1e3a8a' : '#15803d' }}>
                {editingTransferId
                  ? `Edit Deposit / Transfer — ${editingTransferNumber}`
                  : 'Deposit / Top-Up Bank or Mobile Money'}
              </Typography>
            </Box>
            <IconButton onClick={handleCloseDeposit} size="small">
              <Close />
            </IconButton>
          </Box>

          <form onSubmit={handleSaveDeposit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small" required>
                  <InputLabel>Target Account</InputLabel>
                  <Select
                    label="Target Account"
                    value={depositForm.toAccountId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const nextAcct = accounts.find((a) => String(a._id) === String(nextId));
                      const hasFee = nextAcct && String(nextAcct.depositFeeType || 'NONE').toUpperCase() !== 'NONE';
                      setDepositForm({
                        ...depositForm,
                        toAccountId: nextId,
                        applyDepositFee: Boolean(hasFee),
                      });
                    }}
                  >
                    {activeAccounts.map((a) => (
                      <MenuItem key={a._id} value={String(a._id)}>
                        {a.name} ({a.accountType}) — Fee: {formatFeeRuleLabel(a, 'deposit')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small" required>
                  <InputLabel>Funding Source</InputLabel>
                  <Select
                    label="Funding Source"
                    value={depositForm.fundingSource}
                    onChange={(e) => setDepositForm({ ...depositForm, fundingSource: e.target.value })}
                  >
                    <MenuItem value="EXTERNAL">External Cash / Capital Injection</MenuItem>
                    <MenuItem value="CASH_BOX">Transfer from Physical Cash Box</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  required
                  fullWidth
                  size="small"
                  type="date"
                  label="Date"
                  InputLabelProps={{ shrink: true }}
                  value={depositForm.date}
                  onChange={(e) => setDepositForm({ ...depositForm, date: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  autoFocus={selectedDepositAcct?.supportedCurrencies !== 'FC'}
                  inputRef={amountUsdInputRef}
                  inputProps={{ step: '0.01', min: 0 }}
                  label="Amount ($)"
                  disabled={selectedDepositAcct?.supportedCurrencies === 'FC'}
                  value={depositForm.amountUSD}
                  onChange={(e) => setDepositForm({ ...depositForm, amountUSD: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  autoFocus={selectedDepositAcct?.supportedCurrencies === 'FC'}
                  inputRef={amountFcInputRef}
                  inputProps={{ step: '1', min: 0 }}
                  label="Amount (FC)"
                  disabled={selectedDepositAcct?.supportedCurrencies === 'USD'}
                  value={depositForm.amountFC}
                  onChange={(e) => setDepositForm({ ...depositForm, amountFC: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                    px: 1.5,
                    py: 1,
                    borderRadius: '8px',
                    bgcolor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={Boolean(depositForm.applyDepositFee)}
                        onChange={(e) => setDepositForm({ ...depositForm, applyDepositFee: e.target.checked })}
                        color="primary"
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                        Apply Account Deposit Fee ({selectedDepositAcct ? formatFeeRuleLabel(selectedDepositAcct, 'deposit') : 'None'})
                      </Typography>
                    }
                  />
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    {depositForm.applyDepositFee
                      ? 'Fee will be deducted from deposit & auto-posted to BANK FEES'
                      : 'Waived — full amount credited as net deposit'}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  label="Reference / Description"
                  placeholder="e.g. Owner capital top-up, cash deposit slip #..."
                  value={depositForm.description}
                  onChange={(e) => setDepositForm({ ...depositForm, description: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <Alert
                  severity={depositForm.fundingSource === 'CASH_BOX' ? 'warning' : 'success'}
                  sx={{ py: 0.75 }}
                >
                  <div style={{ fontWeight: 700 }}>
                    {selectedDepositAcct ? `${selectedDepositAcct.name} Live Balance Impact:` : 'Deposit Preview:'}{' '}
                    {depositGrossUSD > 0 && (
                      <span>
                        Gross {fmtUSD(depositGrossUSD)} − Fee {fmtUSD(depositFeeCalc.feeUSD)} ={' '}
                        <strong>+{fmtUSD(depositNetUSD)}</strong>
                      </span>
                    )}
                    {depositGrossUSD > 0 && depositGrossFC > 0 && ' | '}
                    {depositGrossFC > 0 && (
                      <span>
                        Gross {fmtFC(depositGrossFC)} − Fee {fmtFC(depositFeeCalc.feeFC)} ={' '}
                        <strong>+{fmtFC(depositNetFC)}</strong>
                      </span>
                    )}
                    {depositGrossUSD === 0 && depositGrossFC === 0 && 'Enter an amount ($ or FC) to preview'}
                  </div>
                  <div style={{ fontSize: '12px', marginTop: '2px' }}>
                    {depositForm.fundingSource === 'CASH_BOX'
                      ? 'Physical Cash Box will be deducted on this date in Daily Expenses (VIEW PER DAY). Opening Balance is untouched.'
                      : 'External Cash / Capital Injection: Physical Cash Box remains untouched. Opening Balance is untouched.'}
                  </div>
                </Alert>
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 0.5 }}>
                <Button variant="outlined" color="inherit" onClick={handleCloseDeposit} sx={{ textTransform: 'none' }}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={depositSaving || (depositGrossUSD <= 0 && depositGrossFC <= 0)}
                  sx={{
                    bgcolor: editingTransferId ? '#1e3a8a' : '#15803d',
                    '&:hover': { bgcolor: editingTransferId ? '#172554' : '#166534' },
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 3,
                  }}
                >
                  {depositSaving
                    ? 'Saving...'
                    : editingTransferId
                    ? 'Save Changes'
                    : 'Confirm Deposit'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Account Modal */}
      <Modal open={modalOpen} onClose={handleClose} disableEnforceFocus disableRestoreFocus>
        <Box sx={modalStyle}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pb: 1.5,
              mb: 2,
              borderBottom: '2px solid #1e3a8a',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e3a8a' }}>
              {editingId ? `Edit Bank Account — ${form.name}` : 'Add Bank / Mobile Money Account'}
            </Typography>
            <IconButton onClick={handleClose} size="small">
              <Close />
            </IconButton>
          </Box>

          <form onSubmit={handleSave}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  required
                  fullWidth
                  size="small"
                  label="Account Name"
                  placeholder="e.g. SOFI, TMB, WHISH, RAWBANK"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Account Type</InputLabel>
                  <Select
                    label="Account Type"
                    value={form.accountType}
                    onChange={(e) => setForm({ ...form, accountType: e.target.value })}
                  >
                    <MenuItem value="Bank">Bank</MenuItem>
                    <MenuItem value="Mobile Money">Mobile Money</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Supported Currencies</InputLabel>
                  <Select
                    label="Supported Currencies"
                    value={form.supportedCurrencies}
                    onChange={(e) => setForm({ ...form, supportedCurrencies: e.target.value })}
                  >
                    <MenuItem value="USD">USD Only</MenuItem>
                    <MenuItem value="FC">FC Only</MenuItem>
                    <MenuItem value="BOTH">USD &amp; FC</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Divider textAlign="left">
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#15803d' }}>
                    INITIAL OPENING BALANCE (ENTERED ONCE — AUTO-UPDATES FROM TRANSACTIONS)
                  </Typography>
                </Divider>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '0.01' }}
                  label="Opening Balance ($)"
                  value={form.openingBalanceUSD}
                  onChange={(e) => setForm({ ...form, openingBalanceUSD: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '1' }}
                  label="Opening Balance (FC)"
                  value={form.openingBalanceFC}
                  onChange={(e) => setForm({ ...form, openingBalanceFC: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Effective Date (Optional)"
                  InputLabelProps={{ shrink: true }}
                  helperText="Leave blank to roll all history, or set date of opening balance"
                  value={form.openingBalanceDate}
                  onChange={(e) => setForm({ ...form, openingBalanceDate: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider textAlign="left">
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#0369a1' }}>
                    DEPOSIT FEE (MONEY IN — e.g. Customer Payments)
                  </Typography>
                </Divider>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Deposit Fee Type</InputLabel>
                  <Select
                    label="Deposit Fee Type"
                    value={form.depositFeeType}
                    onChange={(e) => setForm({ ...form, depositFeeType: e.target.value })}
                  >
                    <MenuItem value="NONE">No Fee</MenuItem>
                    <MenuItem value="FLAT">Flat Fee</MenuItem>
                    <MenuItem value="PERCENT">Percentage (%)</MenuItem>
                    <MenuItem value="BOTH">Flat + % Combined</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '0.01', min: 0 }}
                  label="Flat Fee ($)"
                  disabled={form.depositFeeType === 'NONE' || form.depositFeeType === 'PERCENT'}
                  value={form.depositFeeFlatUSD}
                  onChange={(e) => setForm({ ...form, depositFeeFlatUSD: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '1', min: 0 }}
                  label="Flat Fee (FC)"
                  disabled={form.depositFeeType === 'NONE' || form.depositFeeType === 'PERCENT'}
                  value={form.depositFeeFlatFC}
                  onChange={(e) => setForm({ ...form, depositFeeFlatFC: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '0.01', min: 0 }}
                  label="Fee (%)"
                  disabled={form.depositFeeType === 'NONE' || form.depositFeeType === 'FLAT'}
                  value={form.depositFeePercent}
                  onChange={(e) => setForm({ ...form, depositFeePercent: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider textAlign="left">
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#b45309' }}>
                    WITHDRAWAL FEE (MONEY OUT — Expenses &amp; Supplier Payments)
                  </Typography>
                </Divider>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Withdrawal Fee Type</InputLabel>
                  <Select
                    label="Withdrawal Fee Type"
                    value={form.withdrawalFeeType}
                    onChange={(e) => setForm({ ...form, withdrawalFeeType: e.target.value })}
                  >
                    <MenuItem value="NONE">No Fee</MenuItem>
                    <MenuItem value="FLAT">Flat Fee</MenuItem>
                    <MenuItem value="PERCENT">Percentage (%)</MenuItem>
                    <MenuItem value="BOTH">Flat + % Combined</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '0.01', min: 0 }}
                  label="Flat Fee ($)"
                  disabled={form.withdrawalFeeType === 'NONE' || form.withdrawalFeeType === 'PERCENT'}
                  value={form.withdrawalFeeFlatUSD}
                  onChange={(e) => setForm({ ...form, withdrawalFeeFlatUSD: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '1', min: 0 }}
                  label="Flat Fee (FC)"
                  disabled={form.withdrawalFeeType === 'NONE' || form.withdrawalFeeType === 'PERCENT'}
                  value={form.withdrawalFeeFlatFC}
                  onChange={(e) => setForm({ ...form, withdrawalFeeFlatFC: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ step: '0.01', min: 0 }}
                  label="Fee (%)"
                  disabled={form.withdrawalFeeType === 'NONE' || form.withdrawalFeeType === 'FLAT'}
                  value={form.withdrawalFeePercent}
                  onChange={(e) => setForm({ ...form, withdrawalFeePercent: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <Alert severity="info" sx={{ py: 0.5 }}>
                  <strong>Live Preview on $1,000.00:</strong> Deposit Fee ={' '}
                  <strong>${previewIn.feeUSD.toFixed(2)}</strong> (Net In: $
                  {(1000 - previewIn.feeUSD).toFixed(2)}) &nbsp;|&nbsp; Withdrawal Fee ={' '}
                  <strong>${previewOut.feeUSD.toFixed(2)}</strong> (Total Bank Deduction: $
                  {(1000 + previewOut.feeUSD).toFixed(2)})
                </Alert>
              </Grid>

              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  size="small"
                  label="Notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(form.isActive)}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      color="success"
                    />
                  }
                  label={form.isActive ? 'Active (Selectable)' : 'Inactive (Hidden)'}
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 1 }}>
                <Button variant="outlined" color="inherit" onClick={handleClose} sx={{ textTransform: 'none' }}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  sx={{ bgcolor: '#1e3a8a', textTransform: 'none', fontWeight: 700, px: 3 }}
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Account'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>

      {/* Per-Account Bank & Mobile Money Statement / Running-Balance Ledger Drawer (Rule 258) */}
      <BankAccountStatementDrawer
        open={Boolean(statementAccount)}
        account={statementAccount}
        onClose={handleCloseStatement}
      />

      {/* Finance — Live Reconciliation Exceptions Panel (Rule 262 / 2027 Phase 2) */}
      <ReconciliationExceptionsPanel
        accounts={accounts}
        onOpenAccountStatement={handleOpenStatement}
      />
    </Box>
  );
}

export default BankAccountsManager;
