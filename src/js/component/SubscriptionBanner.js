import React from 'react';
import { useSelector } from 'react-redux';
import { Box, Typography } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import dayjs from 'dayjs';
import { selectCurrentTenant } from '../features/auth/authSlice';

/**
 * Global SaaS Subscription Lifecycle Banner (Rule 226 / SaaS Phase 1D).
 * - Hidden for active / perpetual tenants (zero UI impact on Global Gate SARL).
 * - Grace Period: non-blocking amber countdown banner.
 * - Read-Only / Expired Trial: persistent red banner ("Trial expired — Contact us or pay to activate").
 */
export default function SubscriptionBanner() {
  const tenant = useSelector(selectCurrentTenant);
  if (!tenant) return null;

  const status = String(tenant.effectiveStatus || tenant.status || 'active').toLowerCase();
  if (status !== 'grace' && status !== 'read_only') {
    return null;
  }

  const isReadOnly = status === 'read_only';
  const graceEnds = tenant.graceEndsAt ? dayjs(tenant.graceEndsAt) : null;
  const daysLeft = graceEnds ? Math.max(0, graceEnds.diff(dayjs(), 'day')) : 0;

  const message = isReadOnly
    ? (tenant.isTrial
        ? 'Trial expired — Contact us or pay to activate. Your workspace is currently in read-only mode.'
        : (tenant.readOnlyMessage || 'Subscription expired — Your account is in read-only mode. Please renew to resume editing.'))
    : `Subscription expired — Grace period active (${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining before read-only mode). Please renew your subscription.`;

  return (
    <Box
      role="alert"
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1400,
        bgcolor: isReadOnly ? '#b91c1c' : '#d97706',
        color: '#ffffff',
        px: 2,
        py: 0.85,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        boxShadow: '0 -2px 10px rgba(0,0,0,0.2)',
      }}
    >
      {isReadOnly ? <LockOutlinedIcon sx={{ fontSize: 18 }} /> : <WarningAmberIcon sx={{ fontSize: 18 }} />}
      <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.82rem', textAlign: 'center' }}>
        {message}
      </Typography>
    </Box>
  );
}
