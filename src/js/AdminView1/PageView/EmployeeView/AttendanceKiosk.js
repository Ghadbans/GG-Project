import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ENDPOINT_URL } from '../../../apiConfig';
import defaultLogo from '../../../img/images.png';
import useCompanyProfile from '../../../hooks/useCompanyProfile';
import { normalizeImageSrc } from '../../../utils/imageSrcUtils';

function formatLubumbashiTime(utcMs) {
  const shifted = new Date(utcMs + 2 * 60 * 60 * 1000);
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function AttendanceKiosk() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const branchId = (searchParams.get('branchId') || localStorage.getItem('selectedBranch') || 'HQ').toUpperCase();
  const { profile } = useCompanyProfile();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qrPayload, setQrPayload] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [clockText, setClockText] = useState('--:--:--');

  const fetchRotatingQr = useCallback(async () => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/companyProfile/branch-qr/${encodeURIComponent(branchId)}`);
      const d = res?.data?.data || null;
      setQrPayload(d);
      setError('');
      if (d?.rotating?.expiresInSeconds) {
        setSecondsLeft(d.rotating.expiresInSeconds);
      } else {
        setSecondsLeft(60);
      }
      if (d?.serverTimeIso) {
        const offset = new Date(d.serverTimeIso).getTime() - Date.now();
        setServerOffsetMs(offset);
        setClockText(formatLubumbashiTime(Date.now() + offset));
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load Kiosk QR code. Admin/CEO access is required.');
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchRotatingQr();
  }, [fetchRotatingQr]);

  useEffect(() => {
    const timer = setInterval(() => {
      setClockText(formatLubumbashiTime(Date.now() + serverOffsetMs));
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          fetchRotatingQr();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [fetchRotatingQr, serverOffsetMs]);

  const logoSrc = normalizeImageSrc(profile?.logo) || defaultLogo;
  const progressPct = Math.max(0, Math.min(100, (secondsLeft / 60) * 100));

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Box sx={{ position: 'fixed', top: 16, left: 16 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)', textTransform: 'none', fontWeight: 700 }}
        >
          Exit Kiosk
        </Button>
      </Box>

      <Paper
        elevation={8}
        sx={{
          maxWidth: 520,
          width: '100%',
          p: 4,
          borderRadius: 4,
          textAlign: 'center',
          bgcolor: '#ffffff',
        }}
      >
        <img src={logoSrc} alt="Global Gate Logo" style={{ height: 56, objectFit: 'contain', marginBottom: 8 }} />
        <Typography variant="h5" fontWeight={800} color="#30368a">
          {profile?.companyName || 'GLOBAL GATE SARL'}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, my: 1 }}>
          <Chip label={`BRANCH: ${qrPayload?.branchId || branchId}`} color="primary" sx={{ fontWeight: 800 }} />
          <Chip label={`UTC+2 • ${clockText}`} variant="outlined" sx={{ fontWeight: 700 }} />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Live Rotating Attendance Kiosk — Scan with Global Gate App → My Attendance
        </Typography>

        {loading ? (
          <Box sx={{ py: 6 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ textAlign: 'left', mb: 2 }}>
            {error}
          </Alert>
        ) : (
          <Box>
            <Box
              sx={{
                display: 'inline-block',
                p: 1.5,
                border: '2px solid #30368a',
                borderRadius: 3,
                bgcolor: '#fff',
                mb: 2,
              }}
            >
              <img
                src={qrPayload?.rotating?.qrDataUrl}
                alt="Rotating Kiosk QR"
                style={{ width: 300, height: 300, display: 'block' }}
              />
            </Box>

            <Box sx={{ maxWidth: 320, mx: 'auto', mb: 1.5 }}>
              <LinearProgress
                variant="determinate"
                value={progressPct}
                sx={{ height: 8, borderRadius: 4, bgcolor: '#e2e8f0' }}
              />
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ mt: 0.75, display: 'block' }}>
                Auto-refreshing QR in {secondsLeft}s
              </Typography>
            </Box>

            <Button
              size="small"
              startIcon={<RefreshIcon />}
              onClick={fetchRotatingQr}
              sx={{ textTransform: 'none', fontWeight: 700 }}
            >
              Refresh Now
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export default AttendanceKiosk;
