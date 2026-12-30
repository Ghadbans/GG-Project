import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Chip,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import BlockIcon from '@mui/icons-material/Block';
import RestoreIcon from '@mui/icons-material/Restore';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { API_BASE_URL } from '../apiConfig';

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'whish_link', label: 'Whish Payment Link' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'stripe', label: 'Stripe' },
  { value: 'flutterwave', label: 'Flutterwave' },
  { value: 'whish_api', label: 'Whish Pay API' },
];

export default function PaymentsRevenueTab({ isOwner, canRecordPayments, onChanged }) {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [revenueByCurrency, setRevenueByCurrency] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ amount: '', currency: 'USD', paymentMethod: 'cash', reference: '', notes: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/super-admin/payments`);
      setPayments(Array.isArray(res?.data?.data) ? res.data.data : []);
      setRevenueByCurrency(res?.data?.revenueByCurrency || {});
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load payment receipts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleOpenEdit = (p) => {
    setEditTarget(p);
    setEditForm({
      amount: String(p.amount ?? 0),
      currency: p.currency || 'USD',
      paymentMethod: p.paymentMethod || 'cash',
      reference: p.reference || '',
      notes: p.notes || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget?._id) return;
    setSavingEdit(true);
    try {
      await axios.put(`${API_BASE_URL}/api/super-admin/payments/${editTarget._id}`, {
        amount: Number(editForm.amount) || 0,
        currency: editForm.currency,
        paymentMethod: editForm.paymentMethod,
        reference: editForm.reference,
        notes: editForm.notes,
      });
      toast.success(`Receipt ${editTarget.receiptNumber} updated.`);
      setEditTarget(null);
      await loadPayments();
      if (typeof onChanged === 'function') onChanged();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update receipt.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleVoid = async (p) => {
    const nextVoid = p.status !== 'voided';
    try {
      await axios.patch(`${API_BASE_URL}/api/super-admin/payments/${p._id}/void`, {
        voided: nextVoid,
        reason: nextVoid ? 'Voided from Payments & Revenue ledger' : '',
      });
      toast.success(nextVoid ? `Receipt ${p.receiptNumber} voided.` : `Receipt ${p.receiptNumber} restored.`);
      await loadPayments();
      if (typeof onChanged === 'function') onChanged();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update receipt status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await axios.delete(`${API_BASE_URL}/api/super-admin/payments/${target._id}`);
      toast.success(`Receipt ${target.receiptNumber} permanently deleted.`);
      await loadPayments();
      if (typeof onChanged === 'function') onChanged();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete receipt.');
    }
  };

  const handleDownloadPdf = async (p) => {
    try {
      const res = await axios.get(
        `${API_BASE_URL}/api/super-admin/tenants/${p.tenantId}/payments/${p._id}/receipt`,
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${p.receiptNumber || 'receipt'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Failed to download PDF receipt.');
    }
  };

  const filtered = payments.filter((p) => {
    if (statusFilter === 'active' && p.status === 'voided') return false;
    if (statusFilter === 'voided' && p.status !== 'voided') return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.receiptNumber || '').toLowerCase().includes(q) ||
      String(p.liveCompanyName || p.companyName || '').toLowerCase().includes(q) ||
      String(p.tenantId || '').toLowerCase().includes(q) ||
      String(p.reference || '').toLowerCase().includes(q)
    );
  });

  const revEntries = Object.entries(revenueByCurrency);

  return (
    <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Search receipt #, tenant, or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: 280 }}
          />
          <TextField
            select
            size="small"
            label="Receipt Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ width: 150 }}
          >
            <MenuItem value="all">All Receipts</MenuItem>
            <MenuItem value="active">Active Only</MenuItem>
            <MenuItem value="voided">Voided Only</MenuItem>
          </TextField>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Chip
            label={`Active Revenue: ${revEntries.length ? revEntries.map(([c, v]) => `${Number(v).toFixed(2)} ${c}`).join(' | ') : '$0.00'}`}
            color="primary"
            sx={{ fontWeight: 700 }}
          />
          <Button size="small" onClick={loadPayments}>Refresh</Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><CircularProgress /></Box>
      ) : filtered.length === 0 ? (
        <Box sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}>
          <Typography variant="body2">No subscription payment receipts found.</Typography>
        </Box>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              <TableCell><strong>Receipt #</strong></TableCell>
              <TableCell><strong>Tenant</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Method</strong></TableCell>
              <TableCell><strong>Reference / Notes</strong></TableCell>
              <TableCell align="right"><strong>Amount</strong></TableCell>
              <TableCell align="center"><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p._id} hover sx={{ opacity: p.status === 'voided' ? 0.6 : 1 }}>
                <TableCell><strong>{p.receiptNumber}</strong></TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                    <Typography variant="body2" fontWeight={700}>{p.liveCompanyName || p.companyName || p.tenantId}</Typography>
                    {p.tenantDeleted && (
                      <Chip size="small" label="Deleted Tenant" color="error" variant="outlined" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }} />
                    )}
                  </Box>
                  <Typography variant="caption" color="text.secondary"><code>{p.tenantId}</code></Typography>
                </TableCell>
                <TableCell>{p.createdAt ? String(p.createdAt).slice(0, 10) : '—'}</TableCell>
                <TableCell sx={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}>
                  {String(p.paymentMethod || '').replace(/_/g, ' ')}
                </TableCell>
                <TableCell>
                  <Typography variant="caption" display="block">{p.reference || '—'}</Typography>
                  {p.notes && <Typography variant="caption" color="text.secondary">{p.notes}</Typography>}
                </TableCell>
                <TableCell align="right">
                  <Typography
                    variant="body2"
                    fontWeight={800}
                    sx={{ textDecoration: p.status === 'voided' ? 'line-through' : 'none', color: p.status === 'voided' ? '#94a3b8' : '#0f172a' }}
                  >
                    {Number(p.amount || 0).toFixed(2)} {p.currency || 'USD'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Chip
                    size="small"
                    label={p.status === 'voided' ? 'VOIDED' : 'ACTIVE'}
                    color={p.status === 'voided' ? 'default' : 'success'}
                    sx={{ fontWeight: 700 }}
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" title="Download PDF Receipt" onClick={() => handleDownloadPdf(p)}>
                    <PictureAsPdfIcon fontSize="small" color="primary" />
                  </IconButton>
                  {canRecordPayments && (
                    <>
                      <IconButton size="small" title="Edit Receipt" onClick={() => handleOpenEdit(p)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color={p.status === 'voided' ? 'success' : 'warning'}
                        title={p.status === 'voided' ? 'Restore Receipt' : 'Void Receipt'}
                        onClick={() => handleToggleVoid(p)}
                      >
                        {p.status === 'voided' ? <RestoreIcon fontSize="small" /> : <BlockIcon fontSize="small" />}
                      </IconButton>
                    </>
                  )}
                  {isOwner && (
                    <IconButton size="small" color="error" title="Owner Only: Permanently Delete Test Payment" onClick={() => setDeleteTarget(p)}>
                      <DeleteForeverIcon fontSize="small" />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Edit Payment Dialog */}
      <Dialog open={Boolean(editTarget)} onClose={() => !savingEdit && setEditTarget(null)} maxWidth="xs" fullWidth disableEnforceFocus disableRestoreFocus>
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Receipt — {editTarget?.receiptNumber}</DialogTitle>
        <Box component="form" onSubmit={handleSaveEdit}>
          <DialogContent dividers>
            <Grid container spacing={1.5}>
              <Grid item xs={7}>
                <TextField fullWidth size="small" required type="number" inputProps={{ step: '0.01', min: 0 }} label="Amount" value={editForm.amount} onChange={(e) => setEditForm((p) => ({ ...p, amount: e.target.value }))} />
              </Grid>
              <Grid item xs={5}>
                <TextField fullWidth size="small" required label="Currency" value={editForm.currency} onChange={(e) => setEditForm((p) => ({ ...p, currency: e.target.value.toUpperCase() }))} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth select size="small" label="Payment Method" value={editForm.paymentMethod} onChange={(e) => setEditForm((p) => ({ ...p, paymentMethod: e.target.value }))}>
                  {PAYMENT_METHODS.map((m) => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth size="small" label="Reference" value={editForm.reference} onChange={(e) => setEditForm((p) => ({ ...p, reference: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth size="small" multiline rows={2} label="Notes" value={editForm.notes} onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditTarget(null)} disabled={savingEdit}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={savingEdit} sx={{ bgcolor: '#30368a' }}>
              {savingEdit ? 'Saving...' : 'Save Receipt'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth disableEnforceFocus disableRestoreFocus>
        <DialogTitle sx={{ fontWeight: 700, color: '#b91c1c' }}>Delete Payment Receipt?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Permanently delete receipt <strong>{deleteTarget?.receiptNumber}</strong> ({Number(deleteTarget?.amount || 0).toFixed(2)} {deleteTarget?.currency}) for <code>{deleteTarget?.tenantId}</code>? This will immediately recalculate Revenue Recorded.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmDelete}>Delete Permanently</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
