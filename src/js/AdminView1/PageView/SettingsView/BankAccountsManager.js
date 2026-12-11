import React, { useEffect, useState, useCallback } from 'react';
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
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/bank-accounts?includeBalances=true`);
      setAccounts(Array.isArray(res.data?.data) ? res.data.data : []);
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
      !window.confirm(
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
    if (!window.confirm(`Delete bank account "${acct.name}"? (Blocked if historical transactions exist.)`)) {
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
              {canManage && (
                <TableCell sx={{ fontWeight: 700 }} align="center">
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {accounts.map((acct) => {
              const liveUSD = acct.liveBalanceUSD !== undefined ? acct.liveBalanceUSD : (acct.openingBalanceUSD || 0);
              const liveFC = acct.liveBalanceFC !== undefined ? acct.liveBalanceFC : (acct.openingBalanceFC || 0);
              return (
                <TableRow key={acct._id} hover>
                  <TableCell sx={{ fontWeight: 700, color: '#0f172a' }}>{acct.name}</TableCell>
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
                  <TableCell align="right">
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: '13px',
                        color: liveUSD < 0 ? '#dc2626' : '#15803d',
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
                  {canManage && (
                    <TableCell align="center">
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
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
            {!loading && accounts.length === 0 && (
              <TableRow>
                <TableCell colSpan={canManage ? 9 : 8} align="center" sx={{ py: 3, color: '#64748b' }}>
                  No bank or mobile-money accounts configured yet. Click &quot;Initialize SOFI / TMB / WHISH / RAWBANK&quot; or &quot;Add Account&quot;.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add / Edit Account Modal */}
      <Modal open={modalOpen} onClose={handleClose}>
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
    </Box>
  );
}

export default BankAccountsManager;
