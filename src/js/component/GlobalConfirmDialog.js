import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Box,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { registerConfirmListener } from '../utils/nonBlockingDialog';

export default function GlobalConfirmDialog() {
  const [req, setReq] = useState(null);

  useEffect(() => {
    return registerConfirmListener((nextReq) => {
      setReq((prev) => {
        if (prev && typeof prev.resolve === 'function') {
          try { prev.resolve(false); } catch (_) {}
        }
        return nextReq;
      });
    });
  }, []);

  const handleClose = (confirmed) => {
    const current = req;
    setReq(null);
    if (current && typeof current.resolve === 'function') {
      current.resolve(Boolean(confirmed));
    }
    if (typeof window !== 'undefined' && window.electron?.restoreFocus) {
      setTimeout(() => window.electron.restoreFocus(), 20);
    }
  };

  return (
    <Dialog
      open={Boolean(req)}
      onClose={() => handleClose(false)}
      maxWidth="xs"
      fullWidth
      disableEnforceFocus
      disableRestoreFocus
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 700, fontSize: '1.05rem' }}>
        <WarningAmberIcon color={req?.severity === 'error' ? 'error' : 'warning'} />
        <Box component="span">{req?.title || 'Confirm Action'}</Box>
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ whiteSpace: 'pre-line', color: '#1e293b', fontSize: '0.92rem' }}>
          {req?.message || ''}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 2.5, pb: 2 }}>
        <Button onClick={() => handleClose(false)} variant="outlined" color="inherit" sx={{ textTransform: 'none' }}>
          {req?.cancelText || 'Cancel'}
        </Button>
        <Button
          onClick={() => handleClose(true)}
          variant="contained"
          color={req?.severity === 'error' ? 'error' : 'primary'}
          sx={{ textTransform: 'none', fontWeight: 700 }}
        >
          {req?.confirmText || 'Confirm'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
