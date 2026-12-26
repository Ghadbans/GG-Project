import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import {
  Grid,
  IconButton,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  CssBaseline,
  Divider,
  List,
  Toolbar,
  Container,
  CircularProgress,
  Alert,
  styled,
} from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import MuiDrawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import RefreshIcon from '@mui/icons-material/Refresh';
import PrintIcon from '@mui/icons-material/Print';
import TvIcon from '@mui/icons-material/Tv';
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
import { toast, ToastContainer } from 'react-toastify';
import { normalizeImageSrc, compressLogoFile } from '../../../utils/imageSrcUtils';
import { broadcastCompanyProfileUpdated } from '../../../hooks/useCompanyProfile';
import { selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import { handleUserLogout } from '../../../utils/authUtils';
import defaultLogo from '../../../img/images.png';
import SidebarDashE2 from '../../../component/SidebarDashE2';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import MessageAdminView from '../../MessageAdminView';
import Logout from '../../../component/NetworkLogoutIcon';

const drawerWidth = 240;

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    '& .MuiDrawer-paper': {
      position: 'relative',
      whiteSpace: 'nowrap',
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      boxSizing: 'border-box',
      ...(!open && {
        overflowX: 'hidden',
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        width: theme.spacing(7),
        [theme.breakpoints.up('sm')]: {
          width: theme.spacing(9),
        },
      }),
    },
  })
);

function BranchManagement({ embedded = false }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  const [sideBar, setSideBar] = useState(true);
  const [branches, setBranches] = useState([{ branchId: 'HQ', branchName: 'HeadQuarters' }]);
  const [fullProfile, setFullProfile] = useState(null);

  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchId, setNewBranchId] = useState('');
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newLogo, setNewLogo] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newProvince, setNewProvince] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newWebsite, setNewWebsite] = useState('');
  const [newRccm, setNewRccm] = useState('');
  const [newNatId, setNewNatId] = useState('');
  const [newGeoLat, setNewGeoLat] = useState('');
  const [newGeoLng, setNewGeoLng] = useState('');
  const [newGeoRadiusMeters, setNewGeoRadiusMeters] = useState(35);
  const [newGpsToleranceMeters, setNewGpsToleranceMeters] = useState(20);
  const [newQrMode, setNewQrMode] = useState('static');

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [editBranchName, setEditBranchName] = useState('');
  const [editBranchId, setEditBranchId] = useState('');
  const [editCompanyName, setEditCompanyName] = useState('');
  const [editLogo, setEditLogo] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editProvince, setEditProvince] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editRccm, setEditRccm] = useState('');
  const [editNatId, setEditNatId] = useState('');
  const [editGeoLat, setEditGeoLat] = useState('');
  const [editGeoLng, setEditGeoLng] = useState('');
  const [editGeoRadiusMeters, setEditGeoRadiusMeters] = useState(35);
  const [editGpsToleranceMeters, setEditGpsToleranceMeters] = useState(20);
  const [editQrMode, setEditQrMode] = useState('static');

  const [capturingGeo, setCapturingGeo] = useState(false);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrRotating, setQrRotating] = useState(false);
  const [qrData, setQrData] = useState(null);
  const qrPosterRef = useRef(null);

  const handlePrintQrPoster = useReactToPrint({
    content: () => qrPosterRef.current,
    documentTitle: `Attendance_QR_${qrData?.branchId || 'Branch'}`,
    pageStyle: '@page { size: A4 portrait; margin: 12mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }',
  });

  const DESKTOP_NO_GPS_MSG =
    'Desktop PC has no built-in GPS. Please capture coordinates from your phone (Global Gate APK / Web portal) or paste Latitude & Longitude from Google Maps.';

  const captureCurrentLocation = async (isEdit) => {
    const isElectronDesktop =
      typeof window !== 'undefined' &&
      (Boolean(window.electronAPI) || /Electron/i.test(navigator.userAgent || ''));

    if (isElectronDesktop) {
      toast.info(DESKTOP_NO_GPS_MSG, { autoClose: 6000 });
      return;
    }

    const applyCapturedCoords = (latitude, longitude, accuracy) => {
      const lat = Number(Number(latitude).toFixed(6));
      const lng = Number(Number(longitude).toFixed(6));
      if (isEdit) {
        setEditGeoLat(String(lat));
        setEditGeoLng(String(lng));
      } else {
        setNewGeoLat(String(lat));
        setNewGeoLng(String(lng));
      }
      setCapturingGeo(false);
      toast.success(`Captured GPS: ${lat}, ${lng} (±${Math.round(accuracy || 0)}m)`);
    };

    const handleGeoFailure = (err) => {
      setCapturingGeo(false);
      const rawMsg = String(err?.message || '');
      const isNetworkOrUnavailable =
        err?.code === 2 ||
        /network service|403|POSITION_UNAVAILABLE/i.test(rawMsg);
      if (isNetworkOrUnavailable) {
        toast.warning(DESKTOP_NO_GPS_MSG, { autoClose: 6000 });
      } else {
        toast.error(rawMsg || 'Unable to capture current GPS location.');
      }
    };

    const isCapacitorNative =
      typeof window !== 'undefined' &&
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === 'function' &&
      window.Capacitor.isNativePlatform();

    setCapturingGeo(true);

    if (isCapacitorNative) {
      try {
        const { Geolocation } = await import('@capacitor/geolocation');
        const perm = await Geolocation.checkPermissions();
        if (perm.location !== 'granted') {
          await Geolocation.requestPermissions();
        }
        const pos = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
        applyCapturedCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
        return;
      } catch (capErr) {
        // Fallback to browser navigator.geolocation if Capacitor call fails
      }
    }

    if (!navigator.geolocation) {
      setCapturingGeo(false);
      toast.warning(DESKTOP_NO_GPS_MSG, { autoClose: 6000 });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => applyCapturedCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
      (err) => handleGeoFailure(err),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleOpenQrPoster = async (branchId) => {
    setQrDialogOpen(true);
    setQrLoading(true);
    setQrData(null);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/companyProfile/branch-qr/${encodeURIComponent(branchId || 'HQ')}`);
      setQrData(res?.data?.data || null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load branch QR code.');
      setQrDialogOpen(false);
    } finally {
      setQrLoading(false);
    }
  };

  const handleRotateBranchQr = async () => {
    if (!qrData?.branchId) return;
    setQrRotating(true);
    try {
      const res = await axios.post(`${ENDPOINT_URL}/companyProfile/branch-qr/${encodeURIComponent(qrData.branchId)}/rotate`);
      if (res?.data?.data) {
        setQrData((prev) => ({ ...(prev || {}), ...res.data.data }));
      }
      toast.success(res?.data?.message || 'QR code regenerated. Previous wall posters are now invalid.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to regenerate branch QR code.');
    } finally {
      setQrRotating(false);
    }
  };

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [branchToDelete, setBranchToDelete] = useState(null);
  const [transferBranchId, setTransferBranchId] = useState('');

  useEffect(() => {
    if (embedded) return;
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`);
          dispatch(setUser({
            userName: res.data?.data?.employeeName,
            role: res.data?.data?.role,
            id: res.data?.data?._id,
          }));
        } catch (error) {
          console.error('Error fetching user in BranchManagement:', error);
        }
      } else {
        navigate('/');
      }
    };
    fetchUser();
  }, [dispatch, navigate, embedded]);

  const handleLogoUpload = async (e, isEdit) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressLogoFile(file);
      if (isEdit) setEditLogo(compressed);
      else setNewLogo(compressed);
      toast.success('Branch logo loaded & optimized.');
    } catch (err) {
      toast.error('Failed to process branch logo image.');
    } finally {
      e.target.value = '';
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/companyProfile`);
      if (res.data && res.data.data && res.data.data.length > 0) {
        const profile = res.data.data[0];
        setFullProfile(profile);
        if (profile.branches && profile.branches.length > 0) {
          setBranches(profile.branches);
        }
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const saveBranchesToProfile = async (updatedBranches, rootOverrides = {}) => {
    if (!fullProfile) {
      toast.error('No company profile found. Please create a Company Profile first.');
      return;
    }
    const updatedProfile = { ...fullProfile, ...rootOverrides, branches: updatedBranches };
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-companyProfile/${fullProfile._id}`, {
        ...updatedProfile,
        branchId: localStorage.getItem('selectedBranch') || 'HQ',
      });
      const saved = res?.data?.data || updatedProfile;
      setFullProfile(saved);
      broadcastCompanyProfileUpdated(saved);
      toast.success('Branches updated successfully!');
    } catch (error) {
      console.error('Error updating branches:', error);
      toast.error('Failed to update branches.');
    }
  };

  const handleAddBranch = async () => {
    if (!newBranchName.trim() || !newBranchId.trim()) {
      toast.error('Please provide both Branch Name and Branch Short ID.');
      return;
    }

    const cleanId = newBranchId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!cleanId) {
      toast.error('Branch ID must contain at least one letter or number.');
      return;
    }
    if (branches.some((b) => String(b.branchId || '').trim().toUpperCase() === cleanId)) {
      toast.error(`Branch ID "${cleanId}" already exists.`);
      return;
    }

    const parsedLat = newGeoLat !== '' && Number.isFinite(Number(newGeoLat)) ? Number(newGeoLat) : null;
    const parsedLng = newGeoLng !== '' && Number.isFinite(Number(newGeoLng)) ? Number(newGeoLng) : null;
    const parsedRadius = Math.max(5, Number(newGeoRadiusMeters) || 35);
    const parsedTol = Math.max(0, Number.isFinite(Number(newGpsToleranceMeters)) ? Number(newGpsToleranceMeters) : 20);

    const newBranch = {
      branchId: cleanId,
      branchName: newBranchName.trim(),
      companyName: newCompanyName.trim(),
      logo: normalizeImageSrc(newLogo) || '',
      address: newAddress.trim(),
      province: newProvince.trim(),
      country: newCountry.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim(),
      website: newWebsite.trim(),
      rccm: newRccm.trim(),
      natId: newNatId.trim(),
      geoLat: parsedLat,
      geoLng: parsedLng,
      geoRadiusMeters: parsedRadius,
      gpsAccuracyToleranceMeters: parsedTol,
      qrMode: newQrMode || 'static',
    };
    const updatedBranches = [...branches, newBranch];
    setBranches(updatedBranches);
    setNewBranchName('');
    setNewBranchId('');
    setNewCompanyName('');
    setNewLogo('');
    setNewAddress('');
    setNewProvince('');
    setNewCountry('');
    setNewPhone('');
    setNewEmail('');
    setNewWebsite('');
    setNewRccm('');
    setNewNatId('');
    setNewGeoLat('');
    setNewGeoLng('');
    setNewGeoRadiusMeters(35);
    setNewGpsToleranceMeters(20);
    setNewQrMode('static');

    await saveBranchesToProfile(updatedBranches);
  };

  const handleEditClick = (branch) => {
    const isHq = String(branch.branchId || '').toUpperCase() === 'HQ';
    setEditingBranch(branch);
    setEditBranchName(branch.branchName || (isHq ? 'HeadQuarters' : ''));
    setEditBranchId(branch.branchId || '');
    setEditCompanyName(branch.companyName || (isHq ? fullProfile?.companyName || '' : ''));
    setEditLogo(normalizeImageSrc(branch.logo) || (isHq ? normalizeImageSrc(fullProfile?.logo) || '' : ''));
    setEditAddress(branch.address || (isHq ? fullProfile?.address || '' : ''));
    setEditProvince(branch.province || (isHq ? fullProfile?.province || '' : ''));
    setEditCountry(branch.country || (isHq ? fullProfile?.country || '' : ''));
    setEditPhone(branch.phone || (isHq ? fullProfile?.phone || '' : ''));
    setEditEmail(branch.email || (isHq ? fullProfile?.email || '' : ''));
    setEditWebsite(branch.website || (isHq ? fullProfile?.website || '' : ''));
    setEditRccm(branch.rccm || (isHq ? fullProfile?.rccm || '' : ''));
    setEditNatId(branch.natId || (isHq ? fullProfile?.natId || '' : ''));
    const latVal = isHq ? fullProfile?.geoLat : branch.geoLat;
    const lngVal = isHq ? fullProfile?.geoLng : branch.geoLng;
    const radVal = isHq ? (fullProfile?.geoRadiusMeters ?? 35) : (branch.geoRadiusMeters ?? 35);
    const tolVal = isHq ? (fullProfile?.gpsAccuracyToleranceMeters ?? 20) : (branch.gpsAccuracyToleranceMeters ?? 20);
    const modeVal = isHq ? (fullProfile?.qrMode || 'static') : (branch.qrMode || 'static');
    setEditGeoLat(latVal !== null && latVal !== undefined ? String(latVal) : '');
    setEditGeoLng(lngVal !== null && lngVal !== undefined ? String(lngVal) : '');
    setEditGeoRadiusMeters(radVal);
    setEditGpsToleranceMeters(tolVal);
    setEditQrMode(modeVal);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    const cleanId = editBranchId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const isHq = cleanId === 'HQ';
    const parsedLat = editGeoLat !== '' && Number.isFinite(Number(editGeoLat)) ? Number(editGeoLat) : null;
    const parsedLng = editGeoLng !== '' && Number.isFinite(Number(editGeoLng)) ? Number(editGeoLng) : null;
    const parsedRadius = Math.max(5, Number(editGeoRadiusMeters) || 35);
    const parsedTol = Math.max(0, Number.isFinite(Number(editGpsToleranceMeters)) ? Number(editGpsToleranceMeters) : 20);
    const safeMode = editQrMode === 'rotating' ? 'rotating' : 'static';

    if (isHq) {
      const updatedBranches = branches.map((b) =>
        String(b.branchId || '').toUpperCase() === 'HQ'
          ? {
              ...b,
              geoLat: parsedLat,
              geoLng: parsedLng,
              geoRadiusMeters: parsedRadius,
              gpsAccuracyToleranceMeters: parsedTol,
              qrMode: safeMode,
            }
          : b
      );
      setBranches(updatedBranches);
      await saveBranchesToProfile(updatedBranches, {
        geoLat: parsedLat,
        geoLng: parsedLng,
        geoRadiusMeters: parsedRadius,
        gpsAccuracyToleranceMeters: parsedTol,
        qrMode: safeMode,
      });
      setEditDialogOpen(false);
      return;
    }

    const updatedBranches = branches.map((b) =>
      b.branchId === editingBranch.branchId
        ? {
            branchId: cleanId,
            branchName: editBranchName.trim(),
            companyName: editCompanyName.trim(),
            logo: normalizeImageSrc(editLogo) || '',
            address: editAddress.trim(),
            province: editProvince.trim(),
            country: editCountry.trim(),
            phone: editPhone.trim(),
            email: editEmail.trim(),
            website: editWebsite.trim(),
            rccm: editRccm.trim(),
            natId: editNatId.trim(),
            geoLat: parsedLat,
            geoLng: parsedLng,
            geoRadiusMeters: parsedRadius,
            gpsAccuracyToleranceMeters: parsedTol,
            qrMode: safeMode,
          }
        : b
    );

    if (editingBranch.branchId !== cleanId) {
      try {
        await axios.post(`${ENDPOINT_URL}/rename-branch`, {
          oldBranchId: editingBranch.branchId,
          newBranchId: cleanId,
        });
        toast.info('Branch ID updated across all documents.');
      } catch (err) {
        console.warn('Rename endpoint unavailable:', err?.message);
      }
    }

    setBranches(updatedBranches);
    await saveBranchesToProfile(updatedBranches);
    setEditDialogOpen(false);
  };

  const handleDeleteClick = (branchId) => {
    setBranchToDelete(branchId);
    setTransferBranchId('');
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const payload = { branchIdToDelete: branchToDelete };
      if (transferBranchId) {
        payload.transferToBranchId = transferBranchId;
      }
      await axios.post(`${ENDPOINT_URL}/delete-branch`, payload);
      const updatedBranches = branches.filter((b) => b.branchId !== branchToDelete);
      setBranches(updatedBranches);
      await saveBranchesToProfile(updatedBranches);
      setDeleteDialogOpen(false);
    } catch (err) {
      if (err?.response?.data?.error === 'Data exists') {
        toast.error(err.response.data.message);
      } else {
        toast.error('Error communicating with delete endpoint.');
      }
    }
  };

  const content = (
    <Box>
      {/* Add New Branch Card */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid #e2e8f0' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <AddBusinessIcon sx={{ color: '#30368a' }} />
          <Typography variant="h6" fontWeight={700} color="#0f172a">
            Add New Branch
          </Typography>
        </Box>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Branch Name (e.g. Lubumbashi)" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} required />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Branch Short ID (e.g. GGLUB)" value={newBranchId} onChange={(e) => setNewBranchId(e.target.value)} required />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Company Name (Print Headers)" value={newCompanyName} onChange={(e) => setNewCompanyName(e.target.value)} />
          </Grid>

          <Grid item xs={12} sm={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, border: '1px dashed #cbd5e1', borderRadius: 2, p: 1, bgcolor: '#f8fafc' }}>
              <img
                src={normalizeImageSrc(newLogo) || defaultLogo}
                alt="Branch Logo Preview"
                style={{ width: 52, height: 36, objectFit: 'contain', borderRadius: 4, background: '#fff' }}
              />
              <Button component="label" size="small" variant="outlined" startIcon={<CloudUploadIcon />} sx={{ textTransform: 'none', fontWeight: 600 }}>
                {newLogo ? 'Replace Logo' : 'Upload Logo'}
                <input type="file" hidden accept="image/*" onChange={(e) => handleLogoUpload(e, false)} />
              </Button>
              {newLogo && (
                <IconButton size="small" color="error" onClick={() => setNewLogo('')} title="Remove Logo">
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Phone Number" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Website" value={newWebsite} onChange={(e) => setNewWebsite(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Address (Street, PO Box)" value={newAddress} onChange={(e) => setNewAddress(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField fullWidth size="small" label="Province / State" value={newProvince} onChange={(e) => setNewProvince(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField fullWidth size="small" label="Country" value={newCountry} onChange={(e) => setNewCountry(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="RCCM" value={newRccm} onChange={(e) => setNewRccm(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="ID NAT" value={newNatId} onChange={(e) => setNewNatId(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Attendance QR Mode</InputLabel>
              <Select value={newQrMode} label="Attendance QR Mode" onChange={(e) => setNewQrMode(e.target.value)}>
                <MenuItem value="static">Static Wall QR (Printable)</MenuItem>
                <MenuItem value="rotating">Rotating 60s Kiosk QR</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth size="small" label="GPS Latitude" type="number" inputProps={{ step: 'any' }} value={newGeoLat} onChange={(e) => setNewGeoLat(e.target.value)} placeholder="-10.714800" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth size="small" label="GPS Longitude" type="number" inputProps={{ step: 'any' }} value={newGeoLng} onChange={(e) => setNewGeoLng(e.target.value)} placeholder="25.466700" />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField fullWidth size="small" label="Radius (m)" type="number" inputProps={{ min: 5, max: 500 }} value={newGeoRadiusMeters} onChange={(e) => setNewGeoRadiusMeters(e.target.value)} helperText="Min 5m (def 35m)" />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField fullWidth size="small" label="GPS Cushion (m)" type="number" inputProps={{ min: 0, max: 80 }} value={newGpsToleranceMeters} onChange={(e) => setNewGpsToleranceMeters(e.target.value)} helperText="0 = strict" />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Button
              variant="outlined"
              fullWidth
              size="small"
              startIcon={capturingGeo ? <CircularProgress size={14} /> : <MyLocationIcon />}
              onClick={() => captureCurrentLocation(false)}
              disabled={capturingGeo}
              sx={{ height: '40px', textTransform: 'none', fontWeight: 600 }}
            >
              Capture GPS
            </Button>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button
              variant="contained"
              onClick={handleAddBranch}
              fullWidth
              sx={{ height: '40px', bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
            >
              Add Branch
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Branches Table */}
      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f8fafc' }}>
              <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Logo</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Branch ID</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Branch Name</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Company / Location</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Contact</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#334155' }}>Attendance Geofence &amp; QR</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, color: '#334155' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {branches.map((row) => {
              const isHq = String(row.branchId || '').toUpperCase() === 'HQ';
              const branchLogoSrc = normalizeImageSrc(row.logo) || normalizeImageSrc(fullProfile?.logo) || defaultLogo;
              const lat = isHq ? fullProfile?.geoLat : row.geoLat;
              const lng = isHq ? fullProfile?.geoLng : row.geoLng;
              const radius = isHq ? (fullProfile?.geoRadiusMeters ?? 35) : (row.geoRadiusMeters ?? 35);
              const qrMode = isHq ? (fullProfile?.qrMode || 'static') : (row.qrMode || 'static');
              const hasGeo = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && lat !== null && lng !== null;
              return (
                <TableRow key={row.branchId} hover>
                  <TableCell sx={{ width: 84 }}>
                    <img
                      src={branchLogoSrc}
                      alt={row.branchName}
                      style={{ width: 56, height: 32, objectFit: 'contain', display: 'block' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.branchId}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        bgcolor: isHq ? '#30368a' : '#eef2ff',
                        color: isHq ? '#fff' : '#30368a',
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#0f172a' }}>{row.branchName}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {row.companyName || fullProfile?.companyName || '—'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {[row.address, row.province, row.country].filter(Boolean).join(', ') || 'Inherits HQ address'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{row.phone || '—'}</Typography>
                    <Typography variant="caption" color="text.secondary">{row.email || ''}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      <Chip
                        size="small"
                        label={hasGeo ? `GPS ${radius}m` : 'GPS Not Set'}
                        color={hasGeo ? 'success' : 'warning'}
                        variant={hasGeo ? 'filled' : 'outlined'}
                        sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                      />
                      <Chip
                        size="small"
                        label={qrMode === 'rotating' ? '60s Kiosk QR' : 'Static Wall QR'}
                        variant="outlined"
                        sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <IconButton color="secondary" size="small" onClick={() => handleOpenQrPoster(row.branchId)} title="Branch Attendance QR Poster & Kiosk">
                      <QrCode2Icon fontSize="small" />
                    </IconButton>
                    <IconButton color="primary" size="small" onClick={() => handleEditClick(row)} title={isHq ? 'Configure HQ Geofence & QR' : 'Edit Branch & Geofence'}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    {!isHq && (
                      <IconButton color="error" size="small" onClick={() => handleDeleteClick(row.branchId)} title="Delete Branch">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit Dialog */}
      <Dialog disableEnforceFocus disableRestoreFocus open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#30368a', color: 'white', fontWeight: 700 }}>Edit Branch</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Branch Name" value={editBranchName} onChange={(e) => setEditBranchName(e.target.value)} required />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Branch Short ID" value={editBranchId} onChange={(e) => setEditBranchId(e.target.value)} disabled />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Company Name" value={editCompanyName} onChange={(e) => setEditCompanyName(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, border: '1px dashed #cbd5e1', borderRadius: 2, p: 1, bgcolor: '#f8fafc' }}>
                <img
                  src={normalizeImageSrc(editLogo) || defaultLogo}
                  alt="Branch Logo"
                  style={{ width: 56, height: 36, objectFit: 'contain', background: '#fff', borderRadius: 4 }}
                />
                <Button component="label" size="small" variant="outlined" startIcon={<CloudUploadIcon />} sx={{ textTransform: 'none', fontWeight: 600 }}>
                  {editLogo ? 'Replace Logo' : 'Upload Logo'}
                  <input type="file" hidden accept="image/*" onChange={(e) => handleLogoUpload(e, true)} />
                </Button>
                {editLogo && (
                  <IconButton size="small" color="error" onClick={() => setEditLogo('')} title="Remove Logo">
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Website" value={editWebsite} onChange={(e) => setEditWebsite(e.target.value)} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Address" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Province" value={editProvince} onChange={(e) => setEditProvince(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Country" value={editCountry} onChange={(e) => setEditCountry(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="RCCM" value={editRccm} onChange={(e) => setEditRccm(e.target.value)} disabled={String(editBranchId || '').toUpperCase() === 'HQ'} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="ID NAT" value={editNatId} onChange={(e) => setEditNatId(e.target.value)} disabled={String(editBranchId || '').toUpperCase() === 'HQ'} />
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }}>
                <Chip label="Attendance GPS Geofence & Wall QR" size="small" color="primary" variant="outlined" />
              </Divider>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="GPS Latitude" type="number" inputProps={{ step: 'any' }} value={editGeoLat} onChange={(e) => setEditGeoLat(e.target.value)} placeholder="-10.714800" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="GPS Longitude" type="number" inputProps={{ step: 'any' }} value={editGeoLng} onChange={(e) => setEditGeoLng(e.target.value)} placeholder="25.466700" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                variant="outlined"
                fullWidth
                size="small"
                startIcon={capturingGeo ? <CircularProgress size={14} /> : <MyLocationIcon />}
                onClick={() => captureCurrentLocation(true)}
                disabled={capturingGeo}
                sx={{ height: '40px', textTransform: 'none', fontWeight: 600 }}
              >
                Capture My Location
              </Button>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Geofence Radius (meters)" type="number" inputProps={{ min: 5, max: 500 }} value={editGeoRadiusMeters} onChange={(e) => setEditGeoRadiusMeters(e.target.value)} helperText="Min 5m, Recommended 35m indoors" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="GPS Accuracy Cushion (meters)" type="number" inputProps={{ min: 0, max: 80 }} value={editGpsToleranceMeters} onChange={(e) => setEditGpsToleranceMeters(e.target.value)} helperText="Default 20m (0 = strict zero-cushion)" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Attendance QR Mode</InputLabel>
                <Select value={editQrMode} label="Attendance QR Mode" onChange={(e) => setEditQrMode(e.target.value)}>
                  <MenuItem value="static">Static Wall QR (Printable)</MenuItem>
                  <MenuItem value="rotating">Rotating 60s Kiosk QR</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEditDialogOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveEdit} sx={{ bgcolor: '#30368a', textTransform: 'none', fontWeight: 700 }}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Branch Attendance QR Poster & Kiosk Dialog */}
      <Dialog disableEnforceFocus disableRestoreFocus open={qrDialogOpen} onClose={() => setQrDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#30368a', color: 'white', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Branch Attendance QR — {qrData?.branchId || ''}</span>
          <Chip
            size="small"
            label={qrData?.qrMode === 'rotating' ? 'Rotating 60s Kiosk Mode' : 'Static Wall Poster Mode'}
            sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }}
          />
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {qrLoading ? (
            <Box sx={{ py: 5, textAlign: 'center' }}>
              <CircularProgress />
              <Typography variant="body2" sx={{ mt: 1.5 }} color="text.secondary">Generating signed branch QR...</Typography>
            </Box>
          ) : qrData ? (
            <Box>
              {qrData.qrMode === 'rotating' && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  This branch is set to <strong>Rotating 60s Kiosk Mode</strong>. Static printed posters are disabled — open the Live Kiosk Screen on your reception tablet/PC.
                </Alert>
              )}
              <Box
                ref={qrPosterRef}
                sx={{
                  border: '2px solid #30368a',
                  borderRadius: 3,
                  p: 3,
                  textAlign: 'center',
                  bgcolor: '#ffffff',
                }}
              >
                <img
                  src={normalizeImageSrc(fullProfile?.logo) || defaultLogo}
                  alt="Company Logo"
                  style={{ height: 48, objectFit: 'contain', marginBottom: 8 }}
                />
                <Typography variant="h5" fontWeight={800} color="#30368a">
                  {fullProfile?.companyName || 'GLOBAL GATE SARL'}
                </Typography>
                <Typography variant="subtitle1" fontWeight={700} color="#0f172a" sx={{ mb: 0.5 }}>
                  EMPLOYEE ATTENDANCE — {qrData.branchName || qrData.branchId} ({qrData.branchId})
                </Typography>
                {qrData.address && (
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                    {qrData.address}
                  </Typography>
                )}
                <Box sx={{ my: 1.5 }}>
                  <img
                    src={qrData.staticQrDataUrl}
                    alt={`Attendance QR ${qrData.branchId}`}
                    style={{ width: 260, height: 260, border: '1px solid #e2e8f0', borderRadius: 8, padding: 8 }}
                  />
                </Box>
                <Typography variant="body2" fontWeight={700} color="#1e293b">
                  Scan with Global Gate App → My Attendance
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                  GPS Geofence Required ({qrData.geoRadiusMeters || 35}m) • One Phone Per Employee Per Day • Server Time (UTC+2)
                </Typography>
              </Box>
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1, justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            color="warning"
            startIcon={qrRotating ? <CircularProgress size={14} /> : <RefreshIcon />}
            onClick={handleRotateBranchQr}
            disabled={qrRotating || qrLoading}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Regenerate QR
          </Button>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<TvIcon />}
              onClick={() => {
                setQrDialogOpen(false);
                navigate(`/AttendanceKiosk?branchId=${encodeURIComponent(qrData?.branchId || 'HQ')}`);
              }}
              sx={{ textTransform: 'none', fontWeight: 700 }}
            >
              Open Live Kiosk
            </Button>
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={handlePrintQrPoster}
              disabled={!qrData || qrLoading}
              sx={{ bgcolor: '#30368a', textTransform: 'none', fontWeight: 700 }}
            >
              Print QR Poster
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Delete/Transfer Dialog */}
      <Dialog disableEnforceFocus disableRestoreFocus open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Branch</DialogTitle>
        <DialogContent sx={{ minWidth: 400 }}>
          <Typography gutterBottom variant="body2">
            Are you sure you want to delete this branch? If this branch contains data, you must select another branch to transfer the data to.
          </Typography>
          <FormControl fullWidth sx={{ mt: 2 }} size="small">
            <InputLabel>Transfer Data To (Optional)</InputLabel>
            <Select
              value={transferBranchId}
              label="Transfer Data To (Optional)"
              onChange={(e) => setTransferBranchId(e.target.value)}
            >
              <MenuItem value=""><em>None (Delete only if empty)</em></MenuItem>
              {branches.filter((b) => b.branchId !== branchToDelete).map((b) => (
                <MenuItem key={b.branchId} value={b.branchId}>{b.branchName} ({b.branchId})</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>Delete &amp; Transfer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  if (embedded) {
    return content;
  }

  const displayName = user?.data?.userName || localStorage.getItem('currentUserName') || 'User';
  const displayRole = user?.data?.role || 'USER';

  return (
    <div className="Homeemployee">
      <ToastContainer position="top-right" autoClose={3000} />
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="absolute" open={sideBar} sx={{ backgroundColor: '#30368a' }}>
          <Toolbar sx={{ pr: '24px' }}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="open drawer"
              onClick={() => setSideBar(!sideBar)}
              sx={{
                marginRight: '36px',
                ...(sideBar && { display: 'none' }),
              }}
            >
              <MenuIcon />
            </IconButton>
            <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
              Branch Management
            </Typography>
            <NotificationVIewInfo />
            <MessageAdminView name={displayName} role={displayRole} />
            <IconButton color="inherit" onClick={() => handleUserLogout(dispatch, navigate, user)} title="Logout">
              <Logout style={{ color: 'white' }} />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Drawer
          variant="permanent"
          open={sideBar}
          onMouseEnter={() => setSideBar(true)}
          onMouseLeave={() => setSideBar(false)}
        >
          <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}>
            <IconButton onClick={() => setSideBar(!sideBar)}>
              <ChevronLeftIcon />
            </IconButton>
          </Toolbar>
          <Divider />
          <List sx={{ height: '700px' }}>
            <SidebarDashE2 />
          </List>
        </Drawer>

        <Box component="main" sx={{ backgroundColor: '#f4f6fb', flexGrow: 1, width: '100%', height: '100vh', overflow: 'auto' }}>
          <Toolbar />
          <Container maxWidth="xl" sx={{ py: 2.5 }}>
            {content}
          </Container>
        </Box>
      </Box>
    </div>
  );
}

export default BranchManagement;
