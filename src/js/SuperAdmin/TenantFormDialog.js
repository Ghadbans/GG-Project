import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  FormControlLabel,
  Checkbox,
  Switch,
  MenuItem,
  Typography,
  Box,
  Divider,
  Chip,
  CircularProgress,
  Collapse,
  IconButton,
  Paper,
  InputAdornment,
  Alert,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { API_BASE_URL } from '../apiConfig';

const PLAN_OPTIONS = ['STARTER', 'STANDARD', 'PRO', 'ENTERPRISE', 'CUSTOM'];

const MODULE_GROUPS = [
  {
    key: 'sales',
    title: 'SALES & CLIENTS',
    accent: '#1d4ed8',
    bg: '#eff6ff',
    modules: ['Customer', 'Estimate', 'Invoice', 'Payment', 'Delivery-Note', 'Point-Of-Sell', 'Marketing'],
  },
  {
    key: 'inventory',
    title: 'INVENTORY & PRODUCTION',
    accent: '#047857',
    bg: '#ecfdf5',
    modules: ['Item', 'Item-Out', 'Item-Return', 'Item-Purchase', 'Supplier', 'Block-Factory', 'Block-Mixer'],
  },
  {
    key: 'operations',
    title: 'OPERATIONS & FIELD',
    accent: '#b45309',
    bg: '#fffbeb',
    modules: [
      'Project',
      'Purchase-Order',
      'Purchase',
      'Maintenance',
      'Maintenance-Order',
      'Inspection-Report',
      'Technician-Daily-Report',
      'Fleet Management',
    ],
  },
  {
    key: 'finance',
    title: 'FINANCE & ACCOUNTING',
    accent: '#7e22ce',
    bg: '#faf5ff',
    modules: ['Expenses', 'Rate', 'Reports'],
  },
  {
    key: 'hr',
    title: 'HR & WORKFORCE',
    accent: '#0f766e',
    bg: '#f0fdfa',
    modules: ['Employee', 'Pay-Roll'],
  },
  {
    key: 'admin',
    title: 'ADMIN & SETTINGS',
    accent: '#30368a',
    bg: '#eef2ff',
    modules: ['Dashboard', 'Grant-Access', 'Backup', 'Layout-Print', 'User-Account', 'Company-Profile', 'Branch-Management'],
  },
];

function normMod(name) {
  return String(name || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
}

function displayModLabel(mod) {
  if (mod === 'Estimate') return 'Quotation';
  if (mod === 'Rate') return 'Finance';
  return mod;
}

function generateClientTempPassword(length = 10) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%&*';
  const all = upper + lower + digits + symbols;
  const pick = (str) => str[Math.floor(Math.random() * str.length)];
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) chars.push(pick(all));
  return chars.sort(() => Math.random() - 0.5).join('');
}

export default function TenantFormDialog({ open, onClose, tenant, canonicalModules = [], onSaved }) {
  const isEdit = Boolean(tenant);
  const [saving, setSaving] = useState(false);
  const [showAdminPw, setShowAdminPw] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [provisionedCredentials, setProvisionedCredentials] = useState(null);
  const [form, setForm] = useState({
    companyName: '',
    slug: '',
    country: '',
    contactEmail: '',
    contactPhone: '',
    planName: 'STANDARD',
    maxActiveUsers: 10,
    enabledModules: [],
    subscriptionExpiresAt: '',
    gracePeriodDays: 7,
    isTrial: false,
    trialPaymentStatus: 'admin_override',
    paymentMethodToken: '',
    requireEmailOtp: true,
    adminUsername: 'Admin',
    adminEmail: '',
    adminPassword: '',
    notes: '',
  });

  useEffect(() => {
    if (!open) return;
    setProvisionedCredentials(null);
    setCollapsedGroups({});
    if (tenant) {
      const normalizedPlan = String(tenant.planName || 'STANDARD').trim().toUpperCase();
      setForm({
        companyName: tenant.companyName || '',
        slug: tenant.tenantId || tenant.slug || '',
        country: tenant.country || '',
        contactEmail: tenant.contactEmail || '',
        contactPhone: tenant.contactPhone || '',
        planName: PLAN_OPTIONS.includes(normalizedPlan) ? normalizedPlan : 'CUSTOM',
        maxActiveUsers: tenant.maxActiveUsers ?? 10,
        enabledModules: Array.isArray(tenant.enabledModules) ? [...tenant.enabledModules] : [...canonicalModules],
        subscriptionExpiresAt: tenant.subscriptionExpiresAt ? String(tenant.subscriptionExpiresAt).slice(0, 10) : '',
        gracePeriodDays: tenant.gracePeriodDays ?? 7,
        isTrial: Boolean(tenant.isTrial),
        trialPaymentStatus: tenant.trialPaymentStatus || 'admin_override',
        paymentMethodToken: '',
        requireEmailOtp: false,
        adminUsername: '',
        adminEmail: '',
        adminPassword: '',
        notes: tenant.notes || '',
      });
    } else {
      setForm({
        companyName: '',
        slug: '',
        country: '',
        contactEmail: '',
        contactPhone: '',
        planName: 'STANDARD',
        maxActiveUsers: 10,
        enabledModules: [...canonicalModules],
        subscriptionExpiresAt: '',
        gracePeriodDays: 7,
        isTrial: false,
        trialPaymentStatus: 'admin_override',
        paymentMethodToken: '',
        requireEmailOtp: true,
        adminUsername: 'Admin',
        adminEmail: '',
        adminPassword: '',
        notes: '',
      });
    }
  }, [open, tenant, canonicalModules]);

  // Map canonicalModules into the 6 sidebar-aligned sections (plus fallback for any unexpected module)
  const groupedSections = useMemo(() => {
    const canonByNorm = new Map();
    canonicalModules.forEach((m) => {
      canonByNorm.set(normMod(m), m);
    });
    const assigned = new Set();
    const sections = MODULE_GROUPS.map((grp) => {
      const mods = [];
      grp.modules.forEach((m) => {
        const key = normMod(m);
        if (canonByNorm.has(key)) {
          const exact = canonByNorm.get(key);
          assigned.add(exact);
          mods.push(exact);
        }
      });
      return { ...grp, mods };
    });
    const leftovers = canonicalModules.filter((m) => !assigned.has(m));
    if (leftovers.length > 0) {
      const adminSec = sections.find((s) => s.key === 'admin');
      if (adminSec) {
        adminSec.mods.push(...leftovers);
      } else {
        sections.push({
          key: 'other',
          title: 'OTHER MODULES',
          accent: '#475569',
          bg: '#f8fafc',
          mods: leftovers,
        });
      }
    }
    return sections.filter((s) => s.mods.length > 0);
  }, [canonicalModules]);

  const toggleModule = (modName) => {
    setForm((prev) => {
      const exists = prev.enabledModules.includes(modName);
      return {
        ...prev,
        enabledModules: exists
          ? prev.enabledModules.filter((m) => m !== modName)
          : [...prev.enabledModules, modName],
      };
    });
  };

  const toggleSectionAll = (sectionMods, shouldSelect) => {
    setForm((prev) => {
      const set = new Set(prev.enabledModules);
      sectionMods.forEach((m) => {
        if (shouldSelect) set.add(m);
        else set.delete(m);
      });
      return { ...prev, enabledModules: Array.from(set) };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) {
      toast.error('Company Name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        maxActiveUsers: form.isTrial ? Math.min(3, Number(form.maxActiveUsers) || 3) : (Number(form.maxActiveUsers) || 10),
        subscriptionExpiresAt: form.subscriptionExpiresAt || null,
      };
      if (isEdit) {
        await axios.put(`${API_BASE_URL}/api/super-admin/tenants/${tenant.tenantId}`, payload);
        toast.success('Tenant updated successfully.');
        if (typeof onSaved === 'function') onSaved();
        onClose();
      } else {
        const res = await axios.post(`${API_BASE_URL}/api/super-admin/tenants`, payload);
        const created = res?.data || {};
        toast.success('Tenant provisioned successfully.');
        if (typeof onSaved === 'function') onSaved();
        setProvisionedCredentials({
          companyName: form.companyName,
          loginUsername: created.initialAdmin?.loginUsername || form.adminUsername,
          tempPassword: created.tempPassword || form.adminPassword,
          emailSent: Boolean(created.emailDispatch?.sent),
          emailTo: created.emailDispatch?.to || form.adminEmail || form.contactEmail || '',
        });
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save tenant.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} maxWidth="md" fullWidth disableEnforceFocus disableRestoreFocus>
      <DialogTitle sx={{ bgcolor: '#0f172a', color: '#fff', fontWeight: 700 }}>
        {isEdit ? `Edit Tenant — ${tenant?.companyName}` : 'Onboard New Client Company'}
      </DialogTitle>
      {provisionedCredentials ? (
        <>
          <DialogContent dividers>
            <Alert severity="success" sx={{ mb: 2 }}>
              <strong>{provisionedCredentials.companyName}</strong> has been provisioned! The CEO account is flagged to create a permanent password on first login.
            </Alert>
            <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Login Username (no Company Code needed):</strong> <code>{provisionedCredentials.loginUsername}</code>
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Temporary Password:</strong> <code>{provisionedCredentials.tempPassword}</code>
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {provisionedCredentials.emailSent
                  ? `Welcome & verification email sent to ${provisionedCredentials.emailTo}.`
                  : `Email status: ${provisionedCredentials.emailTo ? `SMTP not configured or skipped for ${provisionedCredentials.emailTo}` : 'No email address provided'}. Share these credentials securely.`}
              </Typography>
            </Paper>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 1.5 }}>
            <Button variant="contained" onClick={onClose} sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}>
              Done
            </Button>
          </DialogActions>
        </>
      ) : (
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent dividers>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" required label="Company Name" value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" disabled={isEdit} label="Company Code / Slug" placeholder="e.g. cedar-trading" value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth size="small" label="Country" value={form.country} onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth size="small" label="Contact Email" value={form.contactEmail} onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth size="small" label="Contact Phone" value={form.contactPhone} onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))} />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField fullWidth select size="small" label="Plan Name" value={form.planName} onChange={(e) => setForm((p) => ({ ...p, planName: e.target.value }))}>
                  {PLAN_OPTIONS.map((plan) => (
                    <MenuItem key={plan} value={plan}>{plan}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField fullWidth size="small" type="number" label="Max Active Users" inputProps={{ min: 1, max: form.isTrial ? 3 : 9999 }} value={form.maxActiveUsers} onChange={(e) => setForm((p) => ({ ...p, maxActiveUsers: e.target.value }))} />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField fullWidth size="small" type="date" label="Subscription Expiry" InputLabelProps={{ shrink: true }} value={form.subscriptionExpiresAt} onChange={(e) => setForm((p) => ({ ...p, subscriptionExpiresAt: e.target.value }))} />
              </Grid>

              {!isEdit && (
                <>
                  <Grid item xs={12}>
                    <Divider sx={{ my: 0.5 }} />
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                      <FormControlLabel
                        control={<Switch checked={form.isTrial} onChange={(e) => setForm((p) => ({ ...p, isTrial: e.target.checked, maxActiveUsers: e.target.checked ? 3 : 10 }))} />}
                        label="7-Day Trial (Max 3 Users, Card/Fee Required)"
                      />
                      <FormControlLabel
                        control={<Switch checked={form.requireEmailOtp} onChange={(e) => setForm((p) => ({ ...p, requireEmailOtp: e.target.checked }))} />}
                        label="Require Email OTP Verification"
                      />
                    </Box>
                  </Grid>

                  {form.isTrial && (
                    <>
                      <Grid item xs={12} sm={6}>
                        <TextField fullWidth select size="small" label="Anti-Spam Trial Verification" value={form.trialPaymentStatus} onChange={(e) => setForm((p) => ({ ...p, trialPaymentStatus: e.target.value }))}>
                          <MenuItem value="admin_override">Admin Override (Manual / Demo Trial)</MenuItem>
                          <MenuItem value="fee_paid">Paid Trial Fee Received</MenuItem>
                          <MenuItem value="card_verified">Verified Card Token (Stripe SetupIntent)</MenuItem>
                        </TextField>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Manual Payment / Card Reference (Optional — Admin Override)"
                          placeholder="e.g. cash-ref, whish-ref, or seti_..."
                          value={form.paymentMethodToken}
                          onChange={(e) => setForm((p) => ({ ...p, paymentMethodToken: e.target.value }))}
                        />
                      </Grid>
                    </>
                  )}

                  <Grid item xs={12}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      Initial Client CEO Account (Prompted to set permanent password on 1st login)
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="CEO Display Name" value={form.adminUsername} onChange={(e) => setForm((p) => ({ ...p, adminUsername: e.target.value }))} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="CEO Email" placeholder="Falls back to Contact Email" value={form.adminEmail} onChange={(e) => setForm((p) => ({ ...p, adminEmail: e.target.value }))} />
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                      <TextField
                        fullWidth
                        size="small"
                        type={showAdminPw ? 'text' : 'password'}
                        label="Initial Password (Temp)"
                        placeholder="Leave blank to auto-generate on server"
                        value={form.adminPassword}
                        onChange={(e) => setForm((p) => ({ ...p, adminPassword: e.target.value }))}
                        sx={{ flex: 1, minWidth: 0 }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton size="small" onClick={() => setShowAdminPw((v) => !v)}>
                                {showAdminPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <Button
                        type="button"
                        size="small"
                        variant="outlined"
                        startIcon={<VpnKeyIcon fontSize="small" />}
                        onClick={() => setForm((p) => ({ ...p, adminPassword: generateClientTempPassword(10) }))}
                        sx={{ flexShrink: 0, whiteSpace: 'nowrap', minHeight: 40, px: 2, textTransform: 'none', borderColor: '#30368a', color: '#30368a', fontWeight: 600 }}
                      >
                        Auto-Generate
                      </Button>
                    </Box>
                  </Grid>
                </>
              )}

              <Grid item xs={12}>
                <Divider sx={{ my: 0.75 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Licensed Modules ({form.enabledModules.length} / {canonicalModules.length})
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip size="small" label="Select All" onClick={() => setForm((p) => ({ ...p, enabledModules: [...canonicalModules] }))} />
                    <Chip size="small" label="Clear" onClick={() => setForm((p) => ({ ...p, enabledModules: ['Dashboard'] }))} />
                  </Box>
                </Box>
                <Box sx={{ display: 'block', maxHeight: 340, overflowY: 'auto', pr: 0.5 }}>
                  {groupedSections.map((sec) => {
                    const selectedCount = sec.mods.filter((m) => form.enabledModules.includes(m)).length;
                    const allChecked = selectedCount === sec.mods.length && sec.mods.length > 0;
                    const someChecked = selectedCount > 0 && selectedCount < sec.mods.length;
                    const isCollapsed = Boolean(collapsedGroups[sec.key]);
                    return (
                      <Paper
                        key={sec.key}
                        variant="outlined"
                        sx={{
                          mb: 1,
                          flexShrink: 0,
                          borderRadius: 1.5,
                          overflow: 'hidden',
                          borderColor: '#cbd5e1',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            px: 1.5,
                            py: 0.5,
                            bgcolor: sec.bg,
                            borderLeft: `4px solid ${sec.accent}`,
                            borderBottom: isCollapsed ? 'none' : '1px solid #e2e8f0',
                          }}
                        >
                          <Box
                            onClick={() => setCollapsedGroups((prev) => ({ ...prev, [sec.key]: !prev[sec.key] }))}
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.75, cursor: 'pointer', userSelect: 'none' }}
                          >
                            <IconButton size="small" sx={{ p: 0.25, color: sec.accent }}>
                              {isCollapsed ? <ExpandMoreIcon fontSize="small" /> : <ExpandLessIcon fontSize="small" />}
                            </IconButton>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: sec.accent, letterSpacing: '0.4px' }}>
                              {sec.title} ({selectedCount}/{sec.mods.length})
                            </Typography>
                          </Box>
                          <FormControlLabel
                            sx={{ m: 0 }}
                            control={
                              <Checkbox
                                size="small"
                                checked={allChecked}
                                indeterminate={someChecked}
                                onChange={(e) => toggleSectionAll(sec.mods, e.target.checked)}
                                sx={{ p: 0.25, color: sec.accent, '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: sec.accent } }}
                              />
                            }
                            label={<Typography variant="caption" fontWeight={700}>Select All</Typography>}
                          />
                        </Box>
                        <Collapse in={!isCollapsed} timeout="auto" unmountOnExit={false}>
                          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 0.25, p: 1, bgcolor: '#fff' }}>
                            {sec.mods.map((mod) => (
                              <FormControlLabel
                                key={mod}
                                control={<Checkbox size="small" checked={form.enabledModules.includes(mod)} onChange={() => toggleModule(mod)} />}
                                label={<Typography variant="caption" fontWeight={600}>{displayModLabel(mod)}</Typography>}
                              />
                            ))}
                          </Box>
                        </Collapse>
                      </Paper>
                    );
                  })}
                </Box>
              </Grid>

              <Grid item xs={12}>
                <TextField fullWidth size="small" multiline rows={2} label="Internal Owner Notes" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 1.5 }}>
            <Button onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}>
              {saving ? <CircularProgress size={18} color="inherit" /> : (isEdit ? 'Save Changes' : 'Create Tenant')}
            </Button>
          </DialogActions>
        </Box>
      )}
    </Dialog>
  );
}
