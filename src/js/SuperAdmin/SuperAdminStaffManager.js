import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Paper,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Checkbox,
  Switch,
  Button,
  Chip,
  Box,
  CircularProgress,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { API_BASE_URL } from '../apiConfig';

const PERM_COLUMNS = [
  { key: 'viewTenants', label: 'View' },
  { key: 'onboardTenants', label: 'Onboard' },
  { key: 'extendTrials', label: 'Extend Trial' },
  { key: 'recordManualPayments', label: 'Payments' },
  { key: 'viewRevenue', label: 'Revenue' },
  { key: 'suspendReactivateTenants', label: 'Suspend' },
];

export default function SuperAdminStaffManager() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/super-admin/staff`);
      setStaffList(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load Super Admin staff.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const toggleStaffEnabled = (userId, checked) => {
    setStaffList((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, isSuperAdmin: checked } : u))
    );
  };

  const togglePerm = (userId, permKey, checked) => {
    setStaffList((prev) =>
      prev.map((u) =>
        u._id === userId
          ? { ...u, superAdminPermissions: { ...(u.superAdminPermissions || {}), [permKey]: checked } }
          : u
      )
    );
  };

  const handleSave = async (u) => {
    setSavingId(u._id);
    try {
      await axios.put(`${API_BASE_URL}/api/super-admin/staff/${u._id}`, {
        isSuperAdmin: Boolean(u.isSuperAdmin),
        superAdminPermissions: u.superAdminPermissions || {},
      });
      toast.success(`Updated Super Admin permissions for ${u.employeeName}.`);
      await loadStaff();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update staff permissions.');
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><CircularProgress /></Box>;
  }

  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
      <Typography variant="subtitle1" fontWeight={700} color="#0f172a" sx={{ mb: 0.5 }}>
        Super Admin Staff Grant Access (Owner-Only)
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
        Delegate operational SaaS tasks to internal staff. Destructive actions (deleting tenants, managing owner/staff roles, editing payment gateway keys) remain strictly locked to the Platform Owner.
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: '#f1f5f9' }}>
            <TableCell><strong>User</strong></TableCell>
            <TableCell><strong>Role</strong></TableCell>
            <TableCell align="center"><strong>Console Access</strong></TableCell>
            {PERM_COLUMNS.map((c) => (
              <TableCell key={c.key} align="center"><strong>{c.label}</strong></TableCell>
            ))}
            <TableCell align="right"><strong>Save</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {staffList.map((u) => {
            const isOwner = u.superAdminRole === 'owner';
            return (
              <TableRow key={u._id}>
                <TableCell><strong>{u.employeeName}</strong></TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={isOwner ? 'OWNER' : (u.isSuperAdmin ? 'STAFF' : 'CLIENT')}
                    color={isOwner ? 'primary' : (u.isSuperAdmin ? 'success' : 'default')}
                    sx={{ fontWeight: 700 }}
                  />
                </TableCell>
                <TableCell align="center">
                  <Switch
                    size="small"
                    disabled={isOwner}
                    checked={Boolean(u.isSuperAdmin)}
                    onChange={(e) => toggleStaffEnabled(u._id, e.target.checked)}
                  />
                </TableCell>
                {PERM_COLUMNS.map((c) => (
                  <TableCell key={c.key} align="center">
                    <Checkbox
                      size="small"
                      disabled={isOwner || !u.isSuperAdmin}
                      checked={isOwner || Boolean(u.superAdminPermissions?.[c.key])}
                      onChange={(e) => togglePerm(u._id, c.key, e.target.checked)}
                    />
                  </TableCell>
                ))}
                <TableCell align="right">
                  {!isOwner && (
                    <Button
                      size="small"
                      variant="contained"
                      disabled={savingId === u._id}
                      startIcon={<SaveIcon />}
                      onClick={() => handleSave(u)}
                      sx={{ bgcolor: '#30368a', textTransform: 'none', fontWeight: 700 }}
                    >
                      Save
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Paper>
  );
}
