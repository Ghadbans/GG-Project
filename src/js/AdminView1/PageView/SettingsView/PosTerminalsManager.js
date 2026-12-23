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
} from '@mui/material';
import {
  Add,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close,
  PointOfSale as PosIcon,
  AutoFixHigh as SeedIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ENDPOINT_URL } from '../../../apiConfig';
import { cachedGet, invalidateCache } from '../../../utils/apiCache';
import { confirmAction } from '../../../utils/nonBlockingDialog';
import { isActiveEmployee } from '../../../utils/employeeStatusUtils';

const EMPTY_FORM = {
  name: '',
  shortLabel: '',
  cashierId: '',
  cashierName: '',
  isActive: true,
  isDefault: false,
  notes: '',
};

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95vw', md: 640 },
  maxHeight: '90vh',
  overflowY: 'auto',
  bgcolor: '#ffffff',
  borderRadius: '12px',
  boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
  p: 3,
  outline: 'none',
};

function PosTerminalsManager({ userName = 'Admin' }) {
  const [terminals, setTerminals] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchTerminals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/pos-terminals`);
      setTerminals(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error('Failed to fetch POS terminals:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTerminals();
    cachedGet(`${ENDPOINT_URL}/employee`)
      .then((res) => {
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        setEmployees(list);
      })
      .catch(() => {});
  }, [fetchTerminals]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const handleOpenEdit = (term) => {
    setEditingId(term._id);
    setForm({
      name: term.name || '',
      shortLabel: term.shortLabel || '',
      cashierId: term.cashierId || '',
      cashierName: term.cashierName || '',
      isActive: term.isActive !== undefined ? Boolean(term.isActive) : true,
      isDefault: Boolean(term.isDefault),
      notes: term.notes || '',
    });
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const handleSeedDefault = async () => {
    try {
      const res = await axios.post(`${ENDPOINT_URL}/seed-default-pos-terminal`, {
        person: userName,
      });
      invalidateCache('/pos-terminals');
      setTerminals(Array.isArray(res.data?.data) ? res.data.data : []);
      toast.success(res.data?.message || 'Default POS ONE initialized.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to initialize POS ONE.');
    }
  };

  const handleCashierSelect = (empId) => {
    if (!empId) {
      setForm((prev) => ({ ...prev, cashierId: '', cashierName: '' }));
      return;
    }
    const found = employees.find((e) => String(e._id) === String(empId));
    setForm((prev) => ({
      ...prev,
      cashierId: String(empId),
      cashierName: String(found?.employeeName || '').trim().toUpperCase(),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!String(form.name || '').trim()) {
      toast.warning('POS Terminal Name is required (e.g. POS ONE, POS TWO).');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        name: String(form.name).trim().toUpperCase(),
        cashierName: String(form.cashierName || '').trim().toUpperCase(),
        person: userName,
      };
      if (editingId) {
        await axios.put(`${ENDPOINT_URL}/update-pos-terminal/${editingId}`, payload);
        toast.success(`Updated POS Terminal "${payload.name}".`);
      } else {
        await axios.post(`${ENDPOINT_URL}/create-pos-terminal`, payload);
        toast.success(`Created POS Terminal "${payload.name}".`);
      }
      invalidateCache('/pos-terminals');
      await fetchTerminals();
      handleClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save POS Terminal.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (term) => {
    if (!await confirmAction(`Delete POS Terminal "${term.name}"? (Blocked if historical POS tickets or Cash floats exist.)`)) {
      return;
    }
    try {
      await axios.delete(`${ENDPOINT_URL}/delete-pos-terminal/${term._id}`);
      invalidateCache('/pos-terminals');
      await fetchTerminals();
      toast.success(`Deleted POS Terminal "${term.name}".`);
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          'Cannot delete POS Terminal with historical records — mark Inactive instead.'
      );
    }
  };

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
          <PosIcon sx={{ color: '#15803d', fontSize: 26 }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#15803d', lineHeight: 1.2 }}>
              POS Terminals &amp; Cashiers Manager
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b' }}>
              Manage named POS stations (POS ONE, POS TWO, etc.) and assigned cashiers. Active terminals dynamically appear in Today&apos;s Cash Quick Add and POS Shift Reports.
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {terminals.length === 0 && (
            <Button
              variant="outlined"
              size="small"
              color="success"
              startIcon={<SeedIcon />}
              onClick={handleSeedDefault}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Initialize POS ONE
            </Button>
          )}
          <Button
            variant="contained"
            size="small"
            startIcon={<Add />}
            onClick={handleOpenAdd}
            sx={{
              bgcolor: '#15803d',
              '&:hover': { bgcolor: '#166534' },
              textTransform: 'none',
              fontWeight: 700,
            }}
          >
            Add POS Terminal
          </Button>
        </Box>
      </Box>

      <TableContainer sx={{ border: '1px solid #e2e8f0', borderRadius: '8px' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              <TableCell sx={{ fontWeight: 700 }}>Terminal Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Float Quick-Add Button</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Assigned Cashier</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Notes</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="center">
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {terminals.map((term) => {
              const suffix = String(term.shortLabel || term.name.replace(/^POS[\s\-_]*/i, '') || '').trim().toUpperCase();
              return (
                <TableRow key={term._id} hover>
                  <TableCell sx={{ fontWeight: 800, color: '#0f172a' }}>
                    {term.name}
                    {term.isDefault && (
                      <Chip
                        size="small"
                        label="Default"
                        sx={{ ml: 1, height: 18, fontSize: '10px', fontWeight: 700, bgcolor: '#dbeafe', color: '#1e40af' }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={`+ POS FLOAT ${suffix || term.name}`}
                      sx={{ fontWeight: 700, fontSize: '11px', bgcolor: '#dcfce7', color: '#166534' }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#1e3a8a' }}>
                    {term.cashierName || <span style={{ color: '#94a3b8' }}>Unassigned</span>}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={term.isActive ? 'Active' : 'Inactive'}
                      sx={{
                        fontWeight: 700,
                        fontSize: '11px',
                        bgcolor: term.isActive ? '#dcfce7' : '#f1f5f9',
                        color: term.isActive ? '#166534' : '#64748b',
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: '#64748b', fontSize: '12px' }}>{term.notes || '-'}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit Terminal & Cashier">
                      <IconButton size="small" onClick={() => handleOpenEdit(term)}>
                        <EditIcon fontSize="small" sx={{ color: '#15803d' }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Terminal (blocked if used in history)">
                      <IconButton size="small" onClick={() => handleDelete(term)}>
                        <DeleteIcon fontSize="small" sx={{ color: '#dc2626' }} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
            {!loading && terminals.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3, color: '#64748b' }}>
                  No POS terminals configured yet (system defaults to POS ONE). Click &quot;Initialize POS ONE&quot; or &quot;Add POS Terminal&quot; to configure multiple stations.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Modal disableEnforceFocus disableRestoreFocus open={modalOpen} onClose={handleClose}>
        <Box sx={modalStyle}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pb: 1.5,
              mb: 2,
              borderBottom: '2px solid #15803d',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#15803d' }}>
              {editingId ? `Edit POS Terminal — ${form.name}` : 'Add POS Terminal'}
            </Typography>
            <IconButton onClick={handleClose} size="small">
              <Close />
            </IconButton>
          </Box>

          <form onSubmit={handleSave}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  size="small"
                  label="Terminal Name"
                  placeholder="e.g. POS ONE, POS TWO, POS THREE"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Assigned Cashier (Employee)</InputLabel>
                  <Select
                    label="Assigned Cashier (Employee)"
                    value={form.cashierId}
                    onChange={(e) => handleCashierSelect(e.target.value)}
                  >
                    <MenuItem value="">
                      <em>None / Unassigned</em>
                    </MenuItem>
                    {employees
                      .filter((emp) => {
                        const isAssignedCurrent = Boolean(
                          editingId &&
                          ((form.cashierId && String(emp._id) === String(form.cashierId)) ||
                            (form.cashierName && String(emp.employeeName || '').trim().toUpperCase() === String(form.cashierName).trim().toUpperCase()))
                        );
                        if (isAssignedCurrent) return true;
                        if (!isActiveEmployee(emp)) return false;
                        const dept = String(emp?.department || '').trim().toUpperCase();
                        return dept.includes('OFFICE') || dept.includes('SHOP') || dept.includes('BOUTIQUE');
                      })
                      .map((emp) => (
                      <MenuItem key={emp._id} value={String(emp._id)}>
                        {emp.employeeName} {emp.department ? `(${emp.department})` : ''}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Cashier Display Name (Auto-filled in Today's Cash)"
                  placeholder="e.g. MARIE, JEAN"
                  value={form.cashierName}
                  onChange={(e) => setForm({ ...form, cashierName: e.target.value.toUpperCase() })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Notes"
                  placeholder="e.g. Main Shop Counter 1"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(form.isActive)}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      color="success"
                    />
                  }
                  label={form.isActive ? 'Active (Visible in POS & Today\'s Cash)' : 'Inactive (Hidden)'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(form.isDefault)}
                      onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                      color="primary"
                    />
                  }
                  label="Default Primary POS Station"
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
                  sx={{ bgcolor: '#15803d', '&:hover': { bgcolor: '#166534' }, textTransform: 'none', fontWeight: 700, px: 3 }}
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Terminal'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
    </Box>
  );
}

export default PosTerminalsManager;
