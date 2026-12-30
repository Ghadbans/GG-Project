import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Paper,
  Button,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Tabs,
  Tab,
  TextField,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import EditIcon from '@mui/icons-material/Edit';
import PaymentsIcon from '@mui/icons-material/Payments';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import ForwardToInboxIcon from '@mui/icons-material/ForwardToInbox';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SendIcon from '@mui/icons-material/Send';

import { API_BASE_URL } from '../apiConfig';
import { selectCurrentTenant } from '../features/auth/authSlice';
import TenantFormDialog from './TenantFormDialog';
import ManualPaymentDialog from './ManualPaymentDialog';
import SuperAdminStaffManager from './SuperAdminStaffManager';
import PaymentsRevenueTab from './PaymentsRevenueTab';

const STATUS_COLOR = {
  active: 'success',
  grace: 'warning',
  read_only: 'error',
  suspended: 'error',
  archived: 'default',
  pending_verification: 'info',
};

export default function SuperAdminConsole() {
  const navigate = useNavigate();
  const currentTenant = useSelector(selectCurrentTenant);

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [gateways, setGateways] = useState(null);
  const [search, setSearch] = useState('');
  const [kpiFilter, setKpiFilter] = useState('all');
  const [tenantModalOpen, setTenantModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [billingTenant, setBillingTenant] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [testEmailTo, setTestEmailTo] = useState('');
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState(null);
  const [dupProjectBusy, setDupProjectBusy] = useState(false);
  const [dupProjectResult, setDupProjectResult] = useState(null);
  const [dupPurchaseBusy, setDupPurchaseBusy] = useState(false);
  const [dupPurchaseResult, setDupPurchaseResult] = useState(null);
  const [draftCleanupBusy, setDraftCleanupBusy] = useState(false);
  const [draftCleanupResult, setDraftCleanupResult] = useState(null);
  const [linkBackfillBusy, setLinkBackfillBusy] = useState(false);
  const [linkBackfillResult, setLinkBackfillResult] = useState(null);

  const isOwner = currentTenant?.superAdminRole === 'owner';
  const perms = currentTenant?.superAdminPermissions || {};
  const canOnboard = isOwner || Boolean(perms.onboardTenants);
  const canRecordPay = isOwner || Boolean(perms.recordManualPayments);
  const canViewRevenue = isOwner || Boolean(perms.viewRevenue);
  const canSuspend = isOwner || Boolean(perms.suspendReactivateTenants);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, tenRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/super-admin/dashboard`),
        axios.get(`${API_BASE_URL}/api/super-admin/tenants`),
      ]);
      setDashboard(dashRes?.data?.data || null);
      setTenants(Array.isArray(tenRes?.data?.data) ? tenRes.data.data : []);
      if (isOwner) {
        const gwRes = await axios.get(`${API_BASE_URL}/api/super-admin/gateways`).catch(() => null);
        setGateways(gwRes?.data?.data || null);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Access denied or failed to load Super Admin console.');
    } finally {
      setLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleToggleStatus = async (t) => {
    const nextStatus = t.effectiveStatus === 'suspended' ? 'active' : 'suspended';
    try {
      await axios.patch(`${API_BASE_URL}/api/super-admin/tenants/${t.tenantId}/status`, { status: nextStatus });
      toast.success(`${t.companyName} is now ${nextStatus.toUpperCase()}.`);
      loadAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleResendVerification = async (t) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/tenants/${t.tenantId}/resend-verification`);
      toast.success(res?.data?.message || 'Verification email sent.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to resend verification email.');
    }
  };

  const handleVerifyManually = async (t) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/tenants/${t.tenantId}/verify-manually`);
      toast.success(res?.data?.message || `${t.companyName} verified and activated.`);
      loadAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to verify tenant.');
    }
  };

  const handleDeleteTenant = (t) => {
    setDeleteTarget(t);
  };

  const handleConfirmDeleteTenant = async () => {
    if (!deleteTarget) return;
    const t = deleteTarget;
    setDeleteTarget(null);
    try {
      const res = await axios.delete(`${API_BASE_URL}/api/super-admin/tenants/${t.tenantId}`);
      toast.success(res?.data?.message || 'Tenant permanently deleted.');
      loadAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete tenant.');
    }
  };

  const handleRunTrialCleanupDryRun = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/maintenance/trial-cleanup`, { dryRun: true });
      const count = res?.data?.data?.eligibleCount || 0;
      toast.info(`Trial Cleanup Preview: ${count} expired unpaid trial tenant(s) eligible for permanent purge.`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Trial cleanup preview failed.');
    }
  };

  const handleSendTestEmail = async (e) => {
    e.preventDefault();
    if (!testEmailTo.trim() || !testEmailTo.includes('@')) {
      toast.error('Please enter a valid recipient email address.');
      return;
    }
    setSendingTestEmail(true);
    setTestEmailResult(null);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/maintenance/test-email`, { to: testEmailTo.trim() });
      setTestEmailResult({ ok: true, message: res?.data?.message || 'Test email sent.' });
      toast.success('Platform test email delivered!');
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'SMTP delivery failed.';
      setTestEmailResult({ ok: false, message: msg });
      toast.error(msg);
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleDuplicateProjectRepair = async (dryRun = true) => {
    setDupProjectBusy(true);
    setDupProjectResult(null);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/maintenance/fix-duplicate-project-numbers`, { dryRun });
      setDupProjectResult({ ok: true, ...res.data });
      toast.success(res.data?.message || (dryRun ? 'Dry-run complete.' : 'Duplicate projects re-numbered!'));
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Duplicate project repair failed.';
      setDupProjectResult({ ok: false, message: msg });
      toast.error(msg);
    } finally {
      setDupProjectBusy(false);
    }
  };

  const handleDuplicatePurchaseRepair = async (dryRun = true) => {
    setDupPurchaseBusy(true);
    setDupPurchaseResult(null);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/maintenance/fix-duplicate-purchase-numbers`, { dryRun });
      setDupPurchaseResult({ ok: true, ...res.data });
      toast.success(res.data?.message || (dryRun ? 'Dry-run complete.' : 'Duplicate purchase requests re-numbered!'));
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Duplicate purchase repair failed.';
      setDupPurchaseResult({ ok: false, message: msg });
      toast.error(msg);
    } finally {
      setDupPurchaseBusy(false);
    }
  };

  const handleEmptyDraftCleanup = async (dryRun = true) => {
    setDraftCleanupBusy(true);
    setDraftCleanupResult(null);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/maintenance/cleanup-empty-drafts`, { dryRun });
      setDraftCleanupResult({ ok: true, ...res.data });
      toast.success(res.data?.message || (dryRun ? 'Dry-run complete.' : 'Empty drafts cleaned up!'));
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Empty draft cleanup failed.';
      setDraftCleanupResult({ ok: false, message: msg });
      toast.error(msg);
    } finally {
      setDraftCleanupBusy(false);
    }
  };

  const handleProjectLinkBackfill = async (dryRun = true) => {
    setLinkBackfillBusy(true);
    setLinkBackfillResult(null);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/super-admin/maintenance/backfill-project-links`, { dryRun });
      setLinkBackfillResult({ ok: true, ...res.data });
      toast.success(res.data?.message || (dryRun ? 'Dry-run complete.' : 'Legacy project links backfilled!'));
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Project link backfill failed.';
      setLinkBackfillResult({ ok: false, message: msg });
      toast.error(msg);
    } finally {
      setLinkBackfillBusy(false);
    }
  };

  const filteredTenants = tenants.filter((t) => {
    const effStatus = String(t.effectiveStatus || t.status || '').toLowerCase();
    if (kpiFilter === 'active' && effStatus !== 'active') return false;
    if (kpiFilter === 'trial' && !t.isTrial) return false;
    if (kpiFilter === 'grace_readonly' && effStatus !== 'grace' && effStatus !== 'read_only') return false;
    if (kpiFilter === 'suspended' && effStatus !== 'suspended') return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(t.companyName || '').toLowerCase().includes(q) ||
      String(t.tenantId || '').toLowerCase().includes(q) ||
      String(t.country || '').toLowerCase().includes(q)
    );
  });

  if (currentTenant && !currentTenant.isSuperAdmin) {
    return (
      <Container maxWidth="sm" sx={{ py: 10 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Forbidden: The Super Admin Console is restricted strictly to Platform Owner and authorized SaaS Staff.
        </Alert>
        <Button variant="contained" onClick={() => navigate('/AdminHome')}>Back to Dashboard</Button>
      </Container>
    );
  }

  const counts = dashboard?.counts || {};
  const revEntries = Object.entries(dashboard?.revenueByCurrency || {});

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f1f5f9' }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <AppBar position="sticky" sx={{ bgcolor: '#0f172a' }}>
        <Toolbar>
          <AdminPanelSettingsIcon sx={{ mr: 1.25, color: '#60a5fa' }} />
          <Typography variant="h6" fontWeight={800} sx={{ flexGrow: 1 }}>
            GG ERP — Super Admin Console
          </Typography>
          <Chip
            size="small"
            label={isOwner ? 'PLATFORM OWNER' : 'SAAS STAFF'}
            sx={{ bgcolor: isOwner ? '#2563eb' : '#0f766e', color: '#fff', fontWeight: 700, mr: 2 }}
          />
          <Button
            color="inherit"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/AdminHome')}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Back to ERP
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Interactive KPI Strip (Rule 234) */}
        <Grid container spacing={2} sx={{ mb: 2.5 }}>
          {[
            { key: 'all', label: 'Total Tenants', val: counts.total ?? 0, color: '#0f172a', type: 'filter' },
            { key: 'active', label: 'Active', val: counts.active ?? 0, color: '#16a34a', type: 'filter' },
            { key: 'trial', label: '7-Day Trials', val: counts.trial ?? 0, color: '#2563eb', type: 'filter' },
            { key: 'grace_readonly', label: 'Grace / Read-Only', val: (counts.grace ?? 0) + (counts.read_only ?? 0), color: '#d97706', type: 'filter' },
            { key: 'suspended', label: 'Suspended', val: counts.suspended ?? 0, color: '#dc2626', type: 'filter' },
            { key: 'revenue', label: 'Revenue Recorded', val: revEntries.length ? revEntries.map(([c, v]) => `${Number(v).toFixed(2)} ${c}`).join(' | ') : '$0.00', color: '#30368a', type: 'revenue' },
          ].map((kpi) => {
            const isSelected = kpi.type === 'revenue'
              ? tab === 1
              : (tab === 0 && kpiFilter === kpi.key);
            return (
              <Grid item xs={6} sm={4} md={2} key={kpi.key}>
                <Paper
                  elevation={0}
                  onClick={() => {
                    if (kpi.type === 'revenue') {
                      if (canViewRevenue) setTab(1);
                    } else {
                      setTab(0);
                      setKpiFilter((prev) => (prev === kpi.key && kpi.key !== 'all' ? 'all' : kpi.key));
                    }
                  }}
                  sx={{
                    p: 1.75,
                    borderRadius: 2.5,
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    border: isSelected ? `2px solid ${kpi.color}` : '1px solid #e2e8f0',
                    boxShadow: isSelected ? `0 4px 12px -2px ${kpi.color}33` : 'none',
                    transition: 'all 0.15s ease',
                    '&:hover': { borderColor: kpi.color, transform: 'translateY(-1px)' },
                  }}
                >
                  {isSelected && (
                    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, bgcolor: kpi.color }} />
                  )}
                  <Typography variant="caption" color={isSelected ? kpi.color : 'text.secondary'} fontWeight={700}>
                    {kpi.label}
                  </Typography>
                  <Typography variant="h6" fontWeight={800} sx={{ color: kpi.color }}>{kpi.val}</Typography>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* Tabs */}
        <Paper elevation={0} sx={{ mb: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', px: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab label="CLIENT TENANTS" value={0} sx={{ fontWeight: 700 }} />
            {canViewRevenue && <Tab label="PAYMENTS & REVENUE" value={1} sx={{ fontWeight: 700 }} />}
            {isOwner && <Tab label="SUPER ADMIN STAFF" value={2} sx={{ fontWeight: 700 }} />}
            {isOwner && <Tab label="GATEWAYS & MAINTENANCE" value={3} sx={{ fontWeight: 700 }} />}
          </Tabs>
          {tab === 0 && canOnboard && (
            <Button
              variant="contained"
              startIcon={<AddBusinessIcon />}
              onClick={() => { setEditingTenant(null); setTenantModalOpen(true); }}
              sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700, my: 1 }}
            >
              Onboard Client Company
            </Button>
          )}
        </Paper>

        {tab === 0 && (
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
              <TextField
                size="small"
                placeholder="Search tenants by name, code, or country..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: 340 }}
              />
              <Button size="small" onClick={loadAll}>Refresh</Button>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f8fafc' }}>
                    <TableCell><strong>Company</strong></TableCell>
                    <TableCell><strong>Code</strong></TableCell>
                    <TableCell><strong>Plan</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Users</strong></TableCell>
                    <TableCell><strong>Expiry</strong></TableCell>
                    <TableCell align="right"><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTenants.map((t) => (
                    <TableRow key={t.tenantId} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700}>{t.companyName}</Typography>
                        <Typography variant="caption" color="text.secondary">{t.country || '—'} • {t.contactEmail || '—'}</Typography>
                      </TableCell>
                      <TableCell><code>{t.tenantId}</code></TableCell>
                      <TableCell>{t.planName}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={String(t.effectiveStatus || t.status).toUpperCase()}
                          color={STATUS_COLOR[t.effectiveStatus || t.status] || 'default'}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell>{t.activeUsersCount ?? 0} / {t.maxActiveUsers}</TableCell>
                      <TableCell>{t.subscriptionExpiresAt ? String(t.subscriptionExpiresAt).slice(0, 10) : 'Perpetual'}</TableCell>
                      <TableCell align="right">
                        {canOnboard && (t.effectiveStatus === 'pending_verification' || t.status === 'pending_verification') && (
                          <>
                            <IconButton size="small" color="info" title="Resend Verification Email" onClick={() => handleResendVerification(t)}>
                              <ForwardToInboxIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="success" title="Mark Verified Manually" onClick={() => handleVerifyManually(t)}>
                              <VerifiedUserIcon fontSize="small" />
                            </IconButton>
                          </>
                        )}
                        {canOnboard && (
                          <IconButton size="small" title="Edit Limits & Modules" onClick={() => { setEditingTenant(t); setTenantModalOpen(true); }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        )}
                        <IconButton size="small" color="primary" title="Billing & Manual Payments" onClick={() => setBillingTenant(t)}>
                          <PaymentsIcon fontSize="small" />
                        </IconButton>
                        {canSuspend && t.tenantId !== 'global-gate-sarl' && (
                          <IconButton size="small" color={t.effectiveStatus === 'suspended' ? 'success' : 'warning'} title={t.effectiveStatus === 'suspended' ? 'Reactivate' : 'Suspend'} onClick={() => handleToggleStatus(t)}>
                            {t.effectiveStatus === 'suspended' ? <PlayCircleOutlineIcon fontSize="small" /> : <PauseCircleOutlineIcon fontSize="small" />}
                          </IconButton>
                        )}
                        {isOwner && t.tenantId !== 'global-gate-sarl' && (
                          <IconButton size="small" color="error" title="Owner Only: Permanently Delete Tenant" onClick={() => handleDeleteTenant(t)}>
                            <DeleteForeverIcon fontSize="small" />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Paper>
        )}

        {tab === 1 && canViewRevenue && (
          <PaymentsRevenueTab
            isOwner={isOwner}
            canRecordPayments={canRecordPay}
            onChanged={loadAll}
          />
        )}

        {tab === 2 && isOwner && <SuperAdminStaffManager />}

        {tab === 3 && isOwner && (
          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', mb: 2.5 }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                  Platform Email Verification (SMTP Test)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Send a live test email via Railway platform SMTP (<code>sendPlatformSystemEmail</code>) to verify welcome &amp; OTP email delivery.
                </Typography>
                <Box component="form" onSubmit={handleSendTestEmail} sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                  <TextField
                    size="small"
                    type="email"
                    required
                    fullWidth
                    label="Recipient Email"
                    placeholder="you@domain.com"
                    value={testEmailTo}
                    onChange={(e) => setTestEmailTo(e.target.value)}
                    sx={{ flex: 1, minWidth: 0 }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={sendingTestEmail}
                    startIcon={<SendIcon fontSize="small" />}
                    sx={{ flexShrink: 0, whiteSpace: 'nowrap', bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700 }}
                  >
                    {sendingTestEmail ? 'Sending...' : 'Send Test Email'}
                  </Button>
                </Box>
                {testEmailResult && (
                  <Alert severity={testEmailResult.ok ? 'success' : 'error'} sx={{ mt: 1.5 }}>
                    {testEmailResult.message}
                  </Alert>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.75 }}>
                  Duplicate Project Numbers Repair (Owner-Only)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Safely scans for duplicate project numbers (e.g., P-000166 / P-000167), preserves Completed projects, and re-numbers duplicate Pending projects to the next sequential numbers without deleting any invoices, purchases, or advances.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={dupProjectBusy}
                    onClick={() => handleDuplicateProjectRepair(true)}
                    sx={{ textTransform: 'none', fontWeight: 700, borderColor: '#30368a', color: '#30368a' }}
                  >
                    {dupProjectBusy ? 'Scanning...' : 'Dry-Run Preview'}
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    disabled={dupProjectBusy}
                    onClick={() => handleDuplicateProjectRepair(false)}
                    sx={{ textTransform: 'none', fontWeight: 700, bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}
                  >
                    {dupProjectBusy ? 'Applying...' : 'Apply Safe Re-Numbering'}
                  </Button>
                </Box>
                {dupProjectResult && (
                  <Alert severity={dupProjectResult.ok ? 'success' : 'error'} sx={{ mt: 1.5 }}>
                    <Typography variant="body2" fontWeight={700}>{dupProjectResult.message}</Typography>
                    {Array.isArray(dupProjectResult.actions) && dupProjectResult.actions.length > 0 && (
                      <Box sx={{ mt: 1, fontSize: 12 }}>
                        {dupProjectResult.actions.map((a, idx) => (
                          <div key={idx} style={{ marginBottom: 4 }}>
                            <strong>{a.duplicateNumber}</strong>: KEEP {a.keptProject.customer} ({a.keptProject.projectName} — {a.keptProject.status}) | RE-NUMBER {a.renumberedProject.customer} ({a.renumberedProject.projectName} — {a.renumberedProject.status}) → <strong>{a.renumberedProject.newNumber}</strong> (Purchases: {a.renumberedProject.linkedPurchasesCount}, Invoices: {a.renumberedProject.linkedInvoicesCount})
                          </div>
                        ))}
                      </Box>
                    )}
                    {Array.isArray(dupProjectResult.countersSynced) && dupProjectResult.countersSynced.length > 0 && (
                      <Typography variant="caption" display="block" sx={{ mt: 0.75 }}>
                        Synced counters: {dupProjectResult.countersSynced.map((c) => `${c.counterId} = ${c.seq}`).join(', ')}
                      </Typography>
                    )}
                  </Alert>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.75 }}>
                  Duplicate Purchase Numbers Repair (Owner-Only)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Safely scans for duplicate Purchase Request numbers (e.g., PUR-000157 / PUR-000158 / PUR-000159) within each tenant &amp; branch, keeps Completed / Invoiced records on their original number, and re-numbers Draft / Pending / Estimated duplicates to the next sequential atomic counter without deleting any data.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={dupPurchaseBusy}
                    onClick={() => handleDuplicatePurchaseRepair(true)}
                    sx={{ textTransform: 'none', fontWeight: 700, borderColor: '#30368a', color: '#30368a' }}
                  >
                    {dupPurchaseBusy ? 'Scanning...' : 'Dry-Run Preview'}
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    disabled={dupPurchaseBusy}
                    onClick={() => handleDuplicatePurchaseRepair(false)}
                    sx={{ textTransform: 'none', fontWeight: 700, bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}
                  >
                    {dupPurchaseBusy ? 'Applying...' : 'Apply Safe Re-Numbering'}
                  </Button>
                </Box>
                {dupPurchaseResult && (
                  <Alert severity={dupPurchaseResult.ok ? 'success' : 'error'} sx={{ mt: 1.5 }}>
                    <Typography variant="body2" fontWeight={700}>{dupPurchaseResult.message}</Typography>
                    {Array.isArray(dupPurchaseResult.actions) && dupPurchaseResult.actions.length > 0 && (
                      <Box sx={{ mt: 1, fontSize: 12 }}>
                        {dupPurchaseResult.actions.map((a, idx) => (
                          <div key={idx} style={{ marginBottom: 4 }}>
                            <strong>{a.duplicateNumber}</strong>: KEEP {a.keptPurchase.customer} ({a.keptPurchase.projectName || 'No Project'} — {a.keptPurchase.status}, ${a.keptPurchase.amount}) | RE-NUMBER {a.renumberedPurchase.customer} ({a.renumberedPurchase.projectName || 'No Project'} — {a.renumberedPurchase.status}, ${a.renumberedPurchase.amount}) → <strong>{a.renumberedPurchase.newNumber}</strong>
                          </div>
                        ))}
                      </Box>
                    )}
                    {Array.isArray(dupPurchaseResult.countersSynced) && dupPurchaseResult.countersSynced.length > 0 && (
                      <Typography variant="caption" display="block" sx={{ mt: 0.75 }}>
                        Synced counters: {dupPurchaseResult.countersSynced.map((c) => `${c.counterId} = ${c.seq}`).join(', ')}
                      </Typography>
                    )}
                  </Alert>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.75 }}>
                  Empty $0.00 Draft Cleanup — Approved Duplicates (Owner-Only)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Safely deletes only the 3 verified $0.00 Draft/Estimated duplicate Purchase Requests (CFAO ELETRICAL AREA RENOVATION, CFAO TOILET RENOVATION, Kream $0.00 Draft) and the 2 empty Pending CFAO Projects, verifying zero linked invoices/POs and keeping Q-001676, Q-001686, Kream $7,622.54 PUR-00157, and CFAO PUR-00159 untouched.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={draftCleanupBusy}
                    onClick={() => handleEmptyDraftCleanup(true)}
                    sx={{ textTransform: 'none', fontWeight: 700, borderColor: '#30368a', color: '#30368a' }}
                  >
                    {draftCleanupBusy ? 'Verifying...' : 'Dry-Run Preview'}
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    color="error"
                    disabled={draftCleanupBusy}
                    onClick={() => handleEmptyDraftCleanup(false)}
                    sx={{ textTransform: 'none', fontWeight: 700 }}
                  >
                    {draftCleanupBusy ? 'Deleting...' : 'Delete Verified $0.00 Drafts'}
                  </Button>
                </Box>
                {draftCleanupResult && (
                  <Alert severity={draftCleanupResult.ok ? 'success' : 'error'} sx={{ mt: 1.5 }}>
                    <Typography variant="body2" fontWeight={700}>{draftCleanupResult.message}</Typography>
                    {Array.isArray(draftCleanupResult.purchaseResults) && draftCleanupResult.purchaseResults.length > 0 && (
                      <Box sx={{ mt: 1, fontSize: 12 }}>
                        {draftCleanupResult.purchaseResults.map((r, idx) => (
                          <div key={`p-${idx}`}>
                            Purchase <code>{r._id}</code> ({r.projectName || 'Draft'} — ${r.amount ?? 0}, {r.status || 'N/A'}): <strong>{r.action}</strong>{r.reason ? ` (${r.reason})` : ''}
                          </div>
                        ))}
                      </Box>
                    )}
                    {Array.isArray(draftCleanupResult.projectResults) && draftCleanupResult.projectResults.length > 0 && (
                      <Box sx={{ mt: 0.75, fontSize: 12 }}>
                        {draftCleanupResult.projectResults.map((r, idx) => (
                          <div key={`pr-${idx}`}>
                            Project <code>{r._id}</code> ({r.projectName || 'Pending'} — {r.status || 'N/A'}): <strong>{r.action}</strong>{r.reason ? ` (${r.reason})` : ''}
                          </div>
                        ))}
                      </Box>
                    )}
                  </Alert>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.75 }}>
                  Link Legacy Projects &amp; Purchase Requests Repair (Owner-Only)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Safely scans all legacy Purchase Requests and Invoices missing a canonical MongoDB <code>projectId</code>, matches them to their Project within the same tenant, branch, and customer, and permanently locks the link.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={linkBackfillBusy}
                    onClick={() => handleProjectLinkBackfill(true)}
                    sx={{ textTransform: 'none', fontWeight: 700, borderColor: '#30368a', color: '#30368a' }}
                  >
                    {linkBackfillBusy ? 'Scanning...' : 'Dry-Run Preview'}
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    disabled={linkBackfillBusy}
                    onClick={() => handleProjectLinkBackfill(false)}
                    sx={{ textTransform: 'none', fontWeight: 700, bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}
                  >
                    {linkBackfillBusy ? 'Applying...' : 'Apply Project Link Backfill'}
                  </Button>
                </Box>
                {linkBackfillResult && (
                  <Alert severity={linkBackfillResult.ok ? 'success' : 'error'} sx={{ mt: 1.5 }}>
                    <Typography variant="body2" fontWeight={700}>{linkBackfillResult.message}</Typography>
                    {Array.isArray(linkBackfillResult.samplePurchases) && linkBackfillResult.samplePurchases.length > 0 && (
                      <Box sx={{ mt: 1, fontSize: 12 }}>
                        <strong>Purchase Requests ({linkBackfillResult.matchedPurchasesCount}):</strong>
                        {linkBackfillResult.samplePurchases.slice(0, 8).map((p, idx) => (
                          <div key={idx}>• {p.purchaseName} → <strong>{p.projectNumber}</strong> ({p.projectName}) [{p.reason}]</div>
                        ))}
                      </Box>
                    )}
                    {Array.isArray(linkBackfillResult.sampleInvoices) && linkBackfillResult.sampleInvoices.length > 0 && (
                      <Box sx={{ mt: 1, fontSize: 12 }}>
                        <strong>Invoices ({linkBackfillResult.matchedInvoicesCount}):</strong>
                        {linkBackfillResult.sampleInvoices.slice(0, 8).map((inv, idx) => (
                          <div key={idx}>• {inv.invoiceName} → <strong>{inv.projectNumber}</strong> ({inv.projectName}) [{inv.reason}]</div>
                        ))}
                      </Box>
                    )}
                  </Alert>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                  Online Payment Gateway Webhooks (Owner-Only)
                </Typography>
                {['stripe', 'flutterwave', 'whish'].map((gw) => (
                  <Box key={gw} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px dashed #e2e8f0' }}>
                    <Box>
                      <Typography variant="body2" fontWeight={700} sx={{ textTransform: 'uppercase' }}>{gw}</Typography>
                      <Typography variant="caption" color="text.secondary">{gateways?.[gw]?.webhookPath || `/api/webhooks/${gw}`}</Typography>
                    </Box>
                    <Chip
                      size="small"
                      label={gateways?.[gw]?.configured ? 'CONFIGURED' : 'STUB READY'}
                      color={gateways?.[gw]?.configured ? 'success' : 'default'}
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>
                ))}
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                  Expired Unpaid Trial Cleanup (30-Day Retention)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Unpaid 7-day trials automatically enter read-only mode on Day 8 and are scheduled for permanent deletion 30 days after expiry.
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<CleaningServicesIcon />}
                  onClick={handleRunTrialCleanupDryRun}
                  sx={{ textTransform: 'none', fontWeight: 700 }}
                >
                  Preview Eligible Trial Purges (Dry-Run)
                </Button>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>

      <TenantFormDialog
        open={tenantModalOpen}
        onClose={() => setTenantModalOpen(false)}
        tenant={editingTenant}
        canonicalModules={dashboard?.canonicalModules || []}
        onSaved={loadAll}
      />

      <ManualPaymentDialog
        open={Boolean(billingTenant)}
        onClose={() => setBillingTenant(null)}
        tenant={billingTenant}
        canRecordPayments={canRecordPay}
        onRenewed={loadAll}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        disableEnforceFocus
        disableRestoreFocus
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#b91c1c' }}>
          Permanently Delete Tenant?
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Permanently delete <strong>{deleteTarget?.companyName}</strong> (<code>{deleteTarget?.tenantId}</code>) and ALL its database records? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmDeleteTenant}>
            Permanently Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
