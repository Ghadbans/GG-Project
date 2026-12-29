import React, { useState, useEffect, useCallback } from 'react';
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
  MenuItem,
  Typography,
  Box,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Chip,
  CircularProgress,
} from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { API_BASE_URL } from '../apiConfig';

export default function ManualPaymentDialog({ open, onClose, tenant, canRecordPayments = true, onRenewed }) {
  const [payments, setPayments] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    amount: '',
    currency: 'USD',
    paymentMethod: 'cash',
    reference: '',
    renewalDuration: '1m',
    notes: '',
  });

  const loadPayments = useCallback(async () => {
    if (!tenant?.tenantId) return;
    setLoadingList(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/super-admin/tenants/${tenant.tenantId}/payments`);
      setPayments(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (_) {
      setPayments([]);
    } finally {
      setLoadingList(false);
    }
  }, [tenant?.tenantId]);

  useEffect(() => {
    if (open && tenant?.tenantId) {
      loadPayments();
      setForm({ amount: '', currency: 'USD', paymentMethod: 'cash', reference: '', renewalDuration: '1m', notes: '' });
    }
  }, [open, tenant?.tenantId, loadPayments]);

  const handleRecord = async (durationOverride) => {
    if (!tenant?.tenantId) return;
    const duration = durationOverride || form.renewalDuration;
    if (form.amount === '' || Number(form.amount) < 0) {
      toast.error('Enter a valid payment amount.');
      return;
    }
    setSaving(true);
    try {
      await axios.post(`${API_BASE_URL}/api/super-admin/tenants/${tenant.tenantId}/payments`, {
        ...form,
        amount: Number(form.amount),
        renewalDuration: duration,
      });
      toast.success(`Payment recorded & subscription renewed (${duration === '1y' ? '+1 Year' : '+1 Month'})!`);
      await loadPayments();
      if (typeof onRenewed === 'function') onRenewed();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to record payment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadReceipt = async (payment) => {
    try {
      const res = await axios.get(
        `${API_BASE_URL}/api/super-admin/tenants/${tenant.tenantId}/payments/${payment._id}/receipt`,
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${payment.receiptNumber || 'receipt'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (_) {
      toast.error('Failed to download receipt PDF.');
    }
  };

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} maxWidth="md" fullWidth disableEnforceFocus disableRestoreFocus>
      <DialogTitle sx={{ bgcolor: '#0f172a', color: '#fff', fontWeight: 700 }}>
        Billing &amp; Manual Payments — {tenant?.companyName} ({tenant?.tenantId})
      </DialogTitle>
      <DialogContent dividers>
        {canRecordPayments && (
          <Box sx={{ p: 2, mb: 2, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
              Record Manual Payment &amp; One-Click Renewal
            </Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth size="small" type="number" label="Amount" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField fullWidth size="small" label="Currency" value={form.currency} onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value.toUpperCase() }))} />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField fullWidth select size="small" label="Method" value={form.paymentMethod} onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}>
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                  <MenuItem value="whish_link">Whish Payment Link</MenuItem>
                  <MenuItem value="mobile_money">Mobile Money</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth size="small" label="Reference #" placeholder="Receipt / Tx ID" value={form.reference} onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" label="Notes" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
                <Button variant="contained" disabled={saving} onClick={() => handleRecord('1m')} sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, textTransform: 'none', fontWeight: 700 }}>
                  +1 Month Renew
                </Button>
                <Button variant="contained" disabled={saving} onClick={() => handleRecord('1y')} sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700 }}>
                  +1 Year Renew
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        <Divider sx={{ my: 1.5 }} />
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Payment &amp; Renewal History
        </Typography>

        {loadingList ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}><CircularProgress size={24} /></Box>
        ) : payments.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No payments recorded yet for this tenant.</Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#f1f5f9' }}>
                <TableCell><strong>Receipt #</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>Method</strong></TableCell>
                <TableCell><strong>Amount</strong></TableCell>
                <TableCell><strong>New Expiry</strong></TableCell>
                <TableCell align="right"><strong>PDF</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p._id}>
                  <TableCell><Chip size="small" label={p.receiptNumber} sx={{ fontWeight: 700 }} /></TableCell>
                  <TableCell>{p.createdAt ? String(p.createdAt).slice(0, 10) : '—'}</TableCell>
                  <TableCell>{String(p.paymentMethod || '').replace(/_/g, ' ').toUpperCase()}</TableCell>
                  <TableCell><strong>{Number(p.amount || 0).toFixed(2)} {p.currency}</strong></TableCell>
                  <TableCell>{p.newExpiry ? String(p.newExpiry).slice(0, 10) : '—'}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" color="primary" onClick={() => handleDownloadReceipt(p)} title="Download PDF Receipt">
                      <PictureAsPdfIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
