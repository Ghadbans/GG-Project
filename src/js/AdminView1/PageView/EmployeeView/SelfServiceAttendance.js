import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';
import { toast, ToastContainer } from 'react-toastify';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ENDPOINT_URL } from '../../../apiConfig';
import { selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import { useIsMobile } from '../../../utils/isMobile';

const DEVICE_ID_KEY = 'gg_attendance_device_id';

function getOrCreateDeviceId() {
  try {
    let existing = localStorage.getItem(DEVICE_ID_KEY);
    if (!existing || existing.length < 8) {
      existing = `gg-dev-${uuidv4()}`;
      localStorage.setItem(DEVICE_ID_KEY, existing);
    }
    return existing;
  } catch {
    return `gg-dev-${Date.now()}`;
  }
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function formatLubumbashiClock(utcMs) {
  const shifted = new Date(utcMs + 2 * 60 * 60 * 1000);
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

async function captureSingleGpsFix() {
  const isCapacitorNative =
    typeof window !== 'undefined' &&
    window.Capacitor &&
    typeof window.Capacitor.isNativePlatform === 'function' &&
    window.Capacitor.isNativePlatform();

  if (isCapacitorNative) {
    try {
      const { Geolocation } = await import('@capacitor/geolocation');
      const perm = await Geolocation.checkPermissions();
      if (perm.location !== 'granted') {
        await Geolocation.requestPermissions();
      }
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      });
      return {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
    } catch (capErr) {
      // Fallback to browser navigator.geolocation if Capacitor plugin fails
    }
  }

  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('GPS Geolocation is not supported on this device.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      (err) => reject(new Error(err?.message || 'Unable to read GPS location. Enable Location Services.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  });
}

/**
 * Takes up to 3 rapid high-accuracy GPS readings and picks the best fix (lowest accuracy).
 */
async function captureBestGpsFix() {
  let best = null;
  let lastError = null;
  for (let i = 0; i < 3; i += 1) {
    try {
      const fix = await captureSingleGpsFix();
      if (!best || (Number(fix.accuracy) || 9999) < (Number(best.accuracy) || 9999)) {
        best = fix;
      }
      if (best && Number(best.accuracy) <= 18) break;
      if (i < 2) {
        await new Promise((r) => setTimeout(r, 700));
      }
    } catch (err) {
      lastError = err;
    }
  }
  if (!best) throw lastError || new Error('Unable to acquire GPS signal.');
  return best;
}

function SelfServiceAttendance() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const isMobile = useIsMobile();

  const [loading, setLoading] = useState(true);
  const [statusData, setStatusData] = useState(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [clockText, setClockText] = useState('--:--:--');
  const [gpsFix, setGpsFix] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // QR Scanner Modal
  const [scannerOpen, setScannerOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState('check-in'); // 'check-in' | 'check-out'
  const [scannerError, setScannerError] = useState('');
  const html5QrRef = useRef(null);
  const scanHandledRef = useRef(false);

  const deviceId = useRef(getOrCreateDeviceId()).current;

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    if (!storesUserId) {
      navigate('/');
      return;
    }
    if (!user?.data?.userName) {
      axios
        .get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
        .then((res) => {
          const d = res?.data?.data;
          if (d) {
            dispatch(setUser({ userName: d.employeeName, role: d.role, id: d._id }));
          }
        })
        .catch(() => {});
    }
  }, [dispatch, navigate, user?.data?.userName]);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/self-attendance/status`);
      const d = res?.data?.data || null;
      setStatusData(d);
      if (d?.serverTimeIso) {
        const offset = new Date(d.serverTimeIso).getTime() - Date.now();
        setServerOffsetMs(offset);
        setClockText(formatLubumbashiClock(Date.now() + offset));
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load attendance status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    const t = setInterval(() => {
      setClockText(formatLubumbashiClock(Date.now() + serverOffsetMs));
    }, 1000);
    return () => clearInterval(t);
  }, [serverOffsetMs]);

  const refreshGps = useCallback(async () => {
    setGpsLoading(true);
    setGpsError('');
    try {
      const fix = await captureBestGpsFix();
      setGpsFix(fix);
      if (Number(fix.accuracy) > 80) {
        setGpsError(`GPS accuracy is low (±${Math.round(fix.accuracy)}m > 80m). Move closer to the entrance/window and tap Refresh GPS.`);
      }
      return fix;
    } catch (err) {
      const msg = err?.message || 'Unable to acquire GPS location.';
      setGpsError(msg);
      return null;
    } finally {
      setGpsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshGps();
  }, [refreshGps]);

  const stopScanner = useCallback(async () => {
    const inst = html5QrRef.current;
    html5QrRef.current = null;
    if (inst) {
      try {
        await inst.stop();
      } catch (_) {}
      try {
        await inst.clear();
      } catch (_) {}
    }
  }, []);

  const submitAttendance = useCallback(
    async (action, qrToken = '') => {
      setSubmitting(true);
      try {
        const fix = await refreshGps();
        if (!fix) {
          toast.error('GPS location is required. Please enable High-Accuracy Location and retry.');
          return;
        }
        const endpoint =
          action === 'check-out'
            ? `${ENDPOINT_URL}/self-attendance/check-out`
            : `${ENDPOINT_URL}/self-attendance/check-in`;
        const res = await axios.post(endpoint, {
          deviceId,
          lat: fix.lat,
          lng: fix.lng,
          accuracy: fix.accuracy,
          qrToken,
          note: note.trim(),
        });
        toast.success(res?.data?.message || (action === 'check-out' ? 'Checked Out!' : 'Checked In!'));
        setNote('');
        await fetchStatus();
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Attendance action failed.');
      } finally {
        setSubmitting(false);
      }
    },
    [deviceId, fetchStatus, note, refreshGps]
  );

  const startQrScanForAction = (action) => {
    const mode = statusData?.employee?.attendanceMode || 'BRANCH_STRICT';
    if (mode === 'REMOTE_FIELD') {
      submitAttendance(action, '');
      return;
    }
    scanHandledRef.current = false;
    setPendingAction(action);
    setScannerError('');
    setScannerOpen(true);
  };

  useEffect(() => {
    if (!scannerOpen) return undefined;
    let cancelled = false;

    const timer = setTimeout(async () => {
      if (cancelled) return;
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        const qr = new Html5Qrcode('gg-attendance-qr-reader');
        html5QrRef.current = qr;
        await qr.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          async (decodedText) => {
            if (scanHandledRef.current) return;
            scanHandledRef.current = true;
            await stopScanner();
            setScannerOpen(false);
            await submitAttendance(pendingAction, decodedText);
          },
          () => {}
        );
      } catch (err) {
        setScannerError(err?.message || 'Unable to start camera. Please allow Camera permission and retry.');
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stopScanner();
    };
  }, [pendingAction, scannerOpen, stopScanner, submitAttendance]);

  const branchCfg = statusData?.branchConfig || null;
  const computedDistance =
    gpsFix &&
    branchCfg &&
    Number.isFinite(Number(branchCfg.geoLat)) &&
    Number.isFinite(Number(branchCfg.geoLng)) &&
    branchCfg.geoLat !== null &&
    branchCfg.geoLng !== null
      ? haversineMeters(gpsFix.lat, gpsFix.lng, Number(branchCfg.geoLat), Number(branchCfg.geoLng))
      : null;

  const emp = statusData?.employee || null;
  const todayRec = statusData?.todayRecord || null;
  const isRemoteField = emp?.attendanceMode === 'REMOTE_FIELD';

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f4f6fb', pb: 6 }}>
      <CssBaseline />
      <ToastContainer position="top-center" autoClose={3500} />

      {!isMobile && (
        <MuiAppBar position="sticky" sx={{ bgcolor: '#30368a' }}>
          <Toolbar>
            <IconButton color="inherit" edge="start" onClick={() => navigate(-1)} sx={{ mr: 1.5 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
              My Attendance (Self-Service)
            </Typography>
            <IconButton color="inherit" onClick={fetchStatus} title="Refresh">
              <RefreshIcon />
            </IconButton>
          </Toolbar>
        </MuiAppBar>
      )}

      <Container maxWidth="sm" sx={{ pt: isMobile ? 1.5 : 3 }}>
        {/* Live Server Clock Banner */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            mb: 2,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #30368a 0%, #1e40af 100%)',
            color: '#fff',
            textAlign: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, opacity: 0.9 }}>
            <AccessTimeIcon fontSize="small" />
            <Typography variant="caption" fontWeight={700} sx={{ letterSpacing: 0.8 }}>
              SERVER TIME • AFRICA/LUBUMBASHI (UTC+2)
            </Typography>
          </Box>
          <Typography variant="h3" fontWeight={800} sx={{ my: 0.5, letterSpacing: 1 }}>
            {clockText}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            {statusData?.lubumbashiDate ? dayjs(statusData.lubumbashiDate).format('dddd, DD MMMM YYYY') : dayjs().format('dddd, DD MMMM YYYY')}
          </Typography>
        </Paper>

        {loading ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Loading your attendance profile...
            </Typography>
          </Box>
        ) : !statusData?.linked ? (
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            {statusData?.message || 'Your login account is not linked to an Employee record. Please ask HR to verify your Employee Name.'}
          </Alert>
        ) : !statusData?.eligible ? (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {statusData.ineligibleReason === 'FACTORY_EXCLUDED'
              ? 'Factory department attendance is tracked via Block Production and is excluded from self-service check-in.'
              : `Self-service attendance is unavailable because your employee status is "${emp?.status || 'INACTIVE'}".`}
          </Alert>
        ) : (
          <Stack spacing={2}>
            {/* Employee & Mode Card */}
            <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                  <Box>
                    <Typography variant="h6" fontWeight={800} color="#0f172a">
                      {emp.employeeName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {emp.department || 'Staff'} • Branch: <strong>{emp.branchId}</strong>
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    label={isRemoteField ? 'Remote Field (GPS)' : 'Branch QR + GPS'}
                    color={isRemoteField ? 'secondary' : 'primary'}
                    sx={{ fontWeight: 700 }}
                  />
                </Box>

                <Divider sx={{ my: 1.5 }} />

                {/* Today's Status */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      CHECK-IN
                    </Typography>
                    <Typography variant="h6" fontWeight={800} color={todayRec?.timeIn ? '#15803d' : '#94a3b8'}>
                      {todayRec?.timeIn ? dayjs(todayRec.timeIn).format('HH:mm') : 'Not Yet'}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      CHECK-OUT
                    </Typography>
                    <Typography variant="h6" fontWeight={800} color={todayRec?.timeOut ? '#1d4ed8' : '#94a3b8'}>
                      {todayRec?.timeOut ? dayjs(todayRec.timeOut).format('HH:mm') : todayRec?.timeIn ? 'Pending' : '—'}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* GPS Status Card */}
            <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <MyLocationIcon color="primary" fontSize="small" />
                    <Typography variant="subtitle2" fontWeight={700}>
                      GPS Location Status
                    </Typography>
                  </Box>
                  <Button size="small" onClick={refreshGps} disabled={gpsLoading} sx={{ textTransform: 'none', fontWeight: 700 }}>
                    {gpsLoading ? 'Locating...' : 'Refresh GPS'}
                  </Button>
                </Box>

                {gpsError && (
                  <Alert severity="warning" sx={{ mb: 1, py: 0.5 }}>
                    {gpsError}
                  </Alert>
                )}

                {gpsFix ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    <Chip
                      size="small"
                      label={`Accuracy: ±${Math.round(gpsFix.accuracy || 0)}m`}
                      color={Number(gpsFix.accuracy) <= 80 ? 'success' : 'error'}
                      variant="outlined"
                    />
                    {!isRemoteField && computedDistance !== null && (
                      <Chip
                        size="small"
                        label={`Distance to ${branchCfg.branchId}: ${Math.round(computedDistance)}m (limit ${branchCfg.geoRadiusMeters || 35}m)`}
                        color={
                          computedDistance <=
                          (branchCfg.geoRadiusMeters || 35) +
                            Math.min(Number(gpsFix.accuracy) || 0, branchCfg.gpsAccuracyToleranceMeters ?? 20)
                            ? 'success'
                            : 'warning'
                        }
                      />
                    )}
                    {!isRemoteField && computedDistance === null && (
                      <Chip size="small" label="Branch GPS not configured yet" color="warning" />
                    )}
                  </Box>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    Acquiring high-accuracy GPS fix...
                  </Typography>
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            {todayRec?.timeIn && todayRec?.timeOut ? (
              <Alert icon={<CheckCircleIcon />} severity="success" sx={{ borderRadius: 3, fontWeight: 600 }}>
                Your attendance for today ({statusData.lubumbashiDate}) is complete! Checked in at{' '}
                <strong>{dayjs(todayRec.timeIn).format('HH:mm')}</strong> and checked out at{' '}
                <strong>{dayjs(todayRec.timeOut).format('HH:mm')}</strong>.
              </Alert>
            ) : (
              <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                <CardContent>
                  <TextField
                    fullWidth
                    size="small"
                    label="Optional Note (e.g. client site or shift note)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                  {statusData.canCheckIn && (
                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      disabled={submitting}
                      startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : isRemoteField ? <LoginIcon /> : <QrCodeScannerIcon />}
                      onClick={() => startQrScanForAction('check-in')}
                      sx={{
                        py: 1.5,
                        borderRadius: 2.5,
                        bgcolor: '#15803d',
                        '&:hover': { bgcolor: '#166534' },
                        textTransform: 'none',
                        fontWeight: 800,
                        fontSize: '1rem',
                      }}
                    >
                      {submitting
                        ? 'Recording Check-In...'
                        : isRemoteField
                        ? 'Remote GPS Check-In'
                        : 'Scan Branch QR & Check-In'}
                    </Button>
                  )}

                  {statusData.canCheckOut && (
                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      disabled={submitting}
                      startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : isRemoteField ? <LogoutIcon /> : <QrCodeScannerIcon />}
                      onClick={() => startQrScanForAction('check-out')}
                      sx={{
                        py: 1.5,
                        borderRadius: 2.5,
                        bgcolor: '#30368a',
                        '&:hover': { bgcolor: '#202a5a' },
                        textTransform: 'none',
                        fontWeight: 800,
                        fontSize: '1rem',
                      }}
                    >
                      {submitting
                        ? 'Recording Check-Out...'
                        : isRemoteField
                        ? 'Remote GPS Check-Out'
                        : 'Scan Branch QR & Check-Out'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </Stack>
        )}
      </Container>

      {/* Built-in Camera QR Scanner Modal */}
      <Dialog
        disableEnforceFocus
        disableRestoreFocus
        open={scannerOpen}
        onClose={() => {
          stopScanner();
          setScannerOpen(false);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#30368a', color: 'white', fontWeight: 700 }}>
          {pendingAction === 'check-out' ? 'Scan Branch QR — Check-Out' : 'Scan Branch QR — Check-In'}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {scannerError ? (
            <Alert severity="error" sx={{ mb: 1.5 }}>
              {scannerError}
            </Alert>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Point your camera at the Global Gate Attendance QR code posted at your branch.
            </Typography>
          )}
          <Box
            id="gg-attendance-qr-reader"
            sx={{
              width: '100%',
              minHeight: 260,
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: '#0f172a',
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              stopScanner();
              setScannerOpen(false);
            }}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default SelfServiceAttendance;
