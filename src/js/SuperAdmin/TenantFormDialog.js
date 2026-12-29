import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import { API_BASE_URL } from '../apiConfig';

export default function TenantFormDialog({ open, onClose, tenant, canonicalModules = [], onSaved }) {
  const isEdit = Boolean(tenant);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    slug: '',
    country: '',
    contactEmail: '',
    contactPhone: '',
    planName: 'Standard',
    maxActiveUsers: 10,
    enabledModules: [],
    subscriptionExpiresAt: '',
    gracePeriodDays: 7,
    isTrial: false,
    trialPaymentStatus: 'card_verified',
    paymentMethodToken: '',
    requireEmailOtp: true,
    adminUsername: 'Admin',
    adminEmail: '',
    adminPassword: '',
    notes: '',
  });

  useEffect(() => {
    if (!open) return;
    if (tenant) {
      setForm({
        companyName: tenant.companyName || '',
        slug: tenant.tenantId || tenant.slug || '',
        country: tenant.country || '',
        contactEmail: tenant.contactEmail || '',
        contactPhone: tenant.contactPhone || '',
        planName: tenant.planName || 'Standard',
        maxActiveUsers: tenant.maxActiveUsers ?? 10,
        enabledModules: Array.isArray(tenant.enabledModules) ? [...tenant.enabledModules] : [...canonicalModules],
        subscriptionExpiresAt: tenant.subscriptionExpiresAt ? String(tenant.subscriptionExpiresAt).slice(0, 10) : '',
        gracePeriodDays: tenant.gracePeriodDays ?? 7,
        isTrial: Boolean(tenant.isTrial),
        trialPaymentStatus: tenant.trialPaymentStatus || 'none',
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
        planName: 'Standard',
        maxActiveUsers: 10,
        enabledModules: [...canonicalModules],
        subscriptionExpiresAt: '',
        gracePeriodDays: 7,
        isTrial: false,
        trialPaymentStatus: 'card_verified',
        paymentMethodToken: '',
        requireEmailOtp: true,
        adminUsername: 'Admin',
        adminEmail: '',
        adminPassword: '',
        notes: '',
      });
    }
  }, [open, tenant, canonicalModules]);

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
      } else {
        await axios.post(`${API_BASE_URL}/api/super-admin/tenants`, payload);
        toast.success('Tenant provisioned successfully.');
      }
      if (typeof onSaved === 'function') onSaved();
      onClose();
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
              <TextField fullWidth size="small" label="Plan Name" value={form.planName} onChange={(e) => setForm((p) => ({ ...p, planName: e.target.value }))} />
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
                        <MenuItem value="card_verified">Verified Card Token (Stripe SetupIntent)</MenuItem>
                        <MenuItem value="fee_paid">Paid Trial Fee Received</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth size="small" label="Card Token / Payment Ref" placeholder="seti_... or fee ref" value={form.paymentMethodToken} onChange={(e) => setForm((p) => ({ ...p, paymentMethodToken: e.target.value }))} />
                    </Grid>
                  </>
                )}

                <Grid item xs={12}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">
                    Initial Client CEO Account
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="CEO Username" value={form.adminUsername} onChange={(e) => setForm((p) => ({ ...p, adminUsername: e.target.value }))} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="CEO Email" value={form.adminEmail} onChange={(e) => setForm((p) => ({ ...p, adminEmail: e.target.value }))} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" type="password" label="Initial Password" value={form.adminPassword} onChange={(e) => setForm((p) => ({ ...p, adminPassword: e.target.value }))} />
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
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: 0.25, maxHeight: 190, overflowY: 'auto', p: 1, bgcolor: '#f8fafc', borderRadius: 1.5, border: '1px solid #e2e8f0' }}>
                {canonicalModules.map((mod) => (
                  <FormControlLabel
                    key={mod}
                    control={<Checkbox size="small" checked={form.enabledModules.includes(mod)} onChange={() => toggleModule(mod)} />}
                    label={<Typography variant="caption" fontWeight={600}>{mod}</Typography>}
                  />
                ))}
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
    </Dialog>
  );
}
