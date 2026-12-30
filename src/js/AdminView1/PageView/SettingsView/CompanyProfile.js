import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import {
  Box,
  Container,
  CssBaseline,
  Divider,
  Grid,
  IconButton,
  List,
  Paper,
  Tab,
  Tabs,
  Toolbar,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  CircularProgress,
  styled,
  Alert,
} from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import MuiDrawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import EditIcon from '@mui/icons-material/Edit';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import BusinessIcon from '@mui/icons-material/Business';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import GavelIcon from '@mui/icons-material/Gavel';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PrintIcon from '@mui/icons-material/Print';
import StorefrontIcon from '@mui/icons-material/Storefront';
import PublicIcon from '@mui/icons-material/Public';
import CloseIcon from '@mui/icons-material/Close';

import { ENDPOINT_URL } from '../../../apiConfig';
import { selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import { cachedGet } from '../../../utils/apiCache';
import { normalizeImageSrc, compressLogoFile } from '../../../utils/imageSrcUtils';
import { broadcastCompanyProfileUpdated } from '../../../hooks/useCompanyProfile';
import { handleUserLogout } from '../../../utils/authUtils';
import SidebarDashE2 from '../../../component/SidebarDashE2';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import MessageAdminView from '../../MessageAdminView';
import Logout from '../../../component/NetworkLogoutIcon';
import BranchManagement from './BranchManagement';
import LayoutTemplateManager from './LayoutTemplateManager';
import LocalizationTaxSettings from './LocalizationTaxSettings';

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

const EMPTY_FORM = {
  companyName: '',
  logo: '',
  rccm: '',
  natId: '',
  address: '',
  province: '',
  country: '',
  bankName: '',
  entitled: '',
  bankAccount: '',
  codeSwift: '',
  termsCondition: '',
  email: '',
  phone: '',
  website: '',
};

function InfoRow({ label, value }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '125px 1fr', gap: 1, py: 0.65, borderBottom: '1px dashed #eef2f6' }}>
      <Typography variant="body2" sx={{ color: '#64748b', fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 500, wordBreak: 'break-word' }}>
        {value || '—'}
      </Typography>
    </Box>
  );
}

function CompanyProfile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = (() => {
    const t = (searchParams.get('tab') || '').toLowerCase();
    if (t === 'branches') return 1;
    if (t === 'layout' || t === 'print') return 2;
    if (t === 'localization' || t === 'tax') return 3;
    return 0;
  })();

  const [sideBar, setSideBar] = useState(true);
  const [tabIndex, setTabIndex] = useState(initialTab);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [hasLayoutAccess, setHasLayoutAccess] = useState(true);

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`);
          const Name = res.data?.data?.employeeName;
          const Role = res.data?.data?.role;
          dispatch(setUser({ userName: Name, role: Role, id: res.data?.data?._id }));
        } catch (error) {
          console.error('Error fetching user in CompanyProfile:', error);
        }
      } else {
        navigate('/');
      }
    };
    fetchUser();
  }, [dispatch, navigate]);

  useEffect(() => {
    const checkLayoutAccess = async () => {
      const userName = user?.data?.userName;
      const role = String(user?.data?.role || '').toUpperCase();
      const userId = user?.data?.id || user?.data?._id;
      if (!userName) return;

      if (userName === 'GG' || role === 'CEO' || role === 'ADMIN') {
        setHasLayoutAccess(true);
        return;
      }
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const myAccess = (res?.data?.data || []).slice().reverse().find((a) => a.userID === userId);
        const allowed = Array.isArray(myAccess?.modules) && myAccess.modules.some((m) => {
          const name = typeof m === 'string' ? m : (m?.moduleName || m?.name || m?.module || '');
          return name === 'Layout-Print' && (m?.access?.viewM || m?.access?.editM);
        });
        setHasLayoutAccess(allowed);
      } catch (err) {
        setHasLayoutAccess(false);
      }
    };
    checkLayoutAccess();
  }, [user]);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/companyProfile`);
      setProfiles(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (error) {
      console.error('Error fetching company profile:', error);
      toast.error('Failed to load company profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const activeProfile = profiles[0] || null;
  const safeActiveLogo = normalizeImageSrc(activeProfile?.logo);

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
    const tabKey = newValue === 1 ? 'branches' : newValue === 2 ? 'layout' : newValue === 3 ? 'localization' : 'info';
    setSearchParams({ tab: tabKey }, { replace: true });
  };

  const handleOpenEdit = (prof) => {
    if (prof) {
      setEditId(prof._id);
      setFormData({
        companyName: prof.companyName || '',
        logo: normalizeImageSrc(prof.logo) || '',
        rccm: prof.rccm || '',
        natId: prof.natId || '',
        address: prof.address || '',
        province: prof.province || '',
        country: prof.country || '',
        bankName: prof.bankName || '',
        entitled: prof.entitled || '',
        bankAccount: prof.bankAccount || '',
        codeSwift: prof.codeSwift || '',
        termsCondition: prof.termsCondition || '',
        email: prof.email || '',
        phone: prof.phone || '',
        website: prof.website || '',
      });
    } else {
      setEditId(null);
      setFormData(EMPTY_FORM);
    }
    setEditModalOpen(true);
  };

  const handleFieldChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressLogoFile(file);
      setFormData((prev) => ({ ...prev, logo: compressedDataUrl }));
      toast.success('Logo loaded and optimized for web & print.');
    } catch (err) {
      toast.error('Could not process selected image file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    if (!formData.companyName.trim()) {
      toast.error('Company Name is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        logo: normalizeImageSrc(formData.logo) || '',
      };

      let savedDoc = null;
      if (editId) {
        const res = await axios.put(`${ENDPOINT_URL}/update-companyProfile/${editId}`, payload);
        savedDoc = res?.data?.data || null;
        toast.success('Company Profile updated successfully!');
      } else {
        const res = await axios.post(`${ENDPOINT_URL}/create-companyProfile`, payload);
        savedDoc = res?.data?.data || null;
        toast.success('Company Profile created successfully!');
      }

      setEditModalOpen(false);
      await fetchProfile();
      broadcastCompanyProfileUpdated(savedDoc);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save Company Profile.');
    } finally {
      setSaving(false);
    }
  };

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
              Company Profile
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

        <Box
          component="main"
          sx={{
            backgroundColor: '#f4f6fb',
            flexGrow: 1,
            width: '100%',
            height: '100vh',
            overflow: 'auto',
          }}
        >
          <Toolbar />
          <Container maxWidth="xl" sx={{ py: 2.5 }}>
            {/* Top Tab Bar */}
            <Paper
              elevation={0}
              sx={{
                mb: 2.5,
                borderRadius: 2.5,
                border: '1px solid #e2e8f0',
                px: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              <Tabs
                value={tabIndex}
                onChange={handleTabChange}
                textColor="primary"
                indicatorColor="primary"
                sx={{
                  '& .MuiTab-root': { fontWeight: 700, fontSize: '0.84rem', minHeight: 54 },
                  '& .Mui-selected': { color: '#30368a !important' },
                  '& .MuiTabs-indicator': { backgroundColor: '#30368a', height: 3 },
                }}
              >
                <Tab icon={<BusinessIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="COMPANY INFO" />
                <Tab icon={<StorefrontIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="BRANCHES" />
                {hasLayoutAccess && (
                  <Tab icon={<PrintIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="LAYOUT & PRINT" />
                )}
                <Tab icon={<PublicIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="LOCALIZATION & TAX" />
              </Tabs>

              {tabIndex === 0 && (
                <Box sx={{ py: 1 }}>
                  {activeProfile ? (
                    <Button
                      variant="contained"
                      startIcon={<EditIcon />}
                      onClick={() => handleOpenEdit(activeProfile)}
                      sx={{
                        bgcolor: '#30368a',
                        '&:hover': { bgcolor: '#202a5a' },
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: 2,
                      }}
                    >
                      Edit Company Profile
                    </Button>
                  ) : (
                    !loading && (
                      <Button
                        variant="contained"
                        startIcon={<AddBusinessIcon />}
                        onClick={() => handleOpenEdit(null)}
                        sx={{
                          bgcolor: '#30368a',
                          '&:hover': { bgcolor: '#202a5a' },
                          textTransform: 'none',
                          fontWeight: 700,
                          borderRadius: 2,
                        }}
                      >
                        Create Company Profile
                      </Button>
                    )
                  )}
                </Box>
              )}
            </Paper>

            {/* TAB 1: COMPANY INFO */}
            {tabIndex === 0 && (
              loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress sx={{ color: '#30368a' }} />
                </Box>
              ) : !activeProfile ? (
                <Paper elevation={0} sx={{ p: 5, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
                  <BusinessIcon sx={{ fontSize: 48, color: '#94a3b8', mb: 1 }} />
                  <Typography variant="h6" fontWeight={700} color="#0f172a">
                    No Company Profile Configured Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Set up your company branding, legal registration, bank details, and default terms &amp; conditions.
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddBusinessIcon />}
                    onClick={() => handleOpenEdit(null)}
                    sx={{ bgcolor: '#30368a', textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                  >
                    Create Company Profile
                  </Button>
                </Paper>
              ) : (
                <Grid container spacing={2.5}>
                  {/* Branding & Logo Card */}
                  <Grid item xs={12} md={4}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2.5,
                        borderRadius: 3,
                        border: '1px solid #e2e8f0',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                          <Typography variant="subtitle1" fontWeight={700} color="#30368a">
                            Company Branding
                          </Typography>
                          <Chip
                            label={safeActiveLogo ? 'Custom Logo' : 'Default Logo'}
                            size="small"
                            color={safeActiveLogo ? 'success' : 'default'}
                            variant="outlined"
                            sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                          />
                        </Box>
                        <Box
                          sx={{
                            border: '1px dashed #cbd5e1',
                            borderRadius: 2,
                            bgcolor: '#f8fafc',
                            height: 140,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            p: 2,
                            mb: 2,
                          }}
                        >
                          {safeActiveLogo ? (
                            <img
                              src={safeActiveLogo}
                              alt="Company Logo"
                              style={{ maxWidth: '100%', maxHeight: '110px', objectFit: 'contain' }}
                            />
                          ) : (
                            <Box sx={{ textAlign: 'center', color: '#94a3b8' }}>
                              <BusinessIcon sx={{ fontSize: 40, color: '#cbd5e1', mb: 0.5 }} />
                              <Typography variant="caption" display="block" fontWeight={700} color="#64748b">
                                Upload Your Company Logo
                              </Typography>
                            </Box>
                          )}
                        </Box>
                        <Typography variant="h6" fontWeight={800} color="#0f172a" align="center">
                          {activeProfile.companyName || 'Your Company Name'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block" align="center" sx={{ mt: 0.5 }}>
                          {activeProfile.province ? `${activeProfile.province}, ` : ''}{activeProfile.country || ''}
                        </Typography>
                      </Box>

                      <Button
                        variant="outlined"
                        startIcon={<CloudUploadIcon />}
                        fullWidth
                        onClick={() => handleOpenEdit(activeProfile)}
                        sx={{
                          mt: 2,
                          borderColor: '#30368a',
                          color: '#30368a',
                          textTransform: 'none',
                          fontWeight: 700,
                          borderRadius: 2,
                        }}
                      >
                        Upload / Replace Logo
                      </Button>
                    </Paper>
                  </Grid>

                  {/* Legal Information Card */}
                  <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', height: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <BusinessIcon sx={{ color: '#30368a', fontSize: 20 }} />
                        <Typography variant="subtitle1" fontWeight={700} color="#30368a">
                          Legal Information
                        </Typography>
                      </Box>
                      <InfoRow label="Company Name" value={activeProfile.companyName} />
                      <InfoRow label="RCCM" value={activeProfile.rccm} />
                      <InfoRow label="ID NAT" value={activeProfile.natId} />
                      <InfoRow label="Address" value={activeProfile.address} />
                      <InfoRow label="Province" value={activeProfile.province} />
                      <InfoRow label="Country" value={activeProfile.country} />
                    </Paper>
                  </Grid>

                  {/* Bank Details Card */}
                  <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', height: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <AccountBalanceIcon sx={{ color: '#30368a', fontSize: 20 }} />
                        <Typography variant="subtitle1" fontWeight={700} color="#30368a">
                          Bank Details
                        </Typography>
                      </Box>
                      <InfoRow label="Bank Name" value={activeProfile.bankName} />
                      <InfoRow label="Entitled" value={activeProfile.entitled} />
                      <InfoRow label="Bank Account" value={activeProfile.bankAccount} />
                      <InfoRow label="SWIFT Code" value={activeProfile.codeSwift} />
                    </Paper>
                  </Grid>

                  {/* Contact Info Card */}
                  <Grid item xs={12} md={5}>
                    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', height: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <ContactPhoneIcon sx={{ color: '#30368a', fontSize: 20 }} />
                        <Typography variant="subtitle1" fontWeight={700} color="#30368a">
                          Contact Information
                        </Typography>
                      </Box>
                      <InfoRow label="Email" value={activeProfile.email} />
                      <InfoRow label="Phone" value={activeProfile.phone} />
                      <InfoRow label="Website" value={activeProfile.website} />
                    </Paper>
                  </Grid>

                  {/* Terms & Conditions Card */}
                  <Grid item xs={12} md={7}>
                    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', height: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <GavelIcon sx={{ color: '#30368a', fontSize: 20 }} />
                        <Typography variant="subtitle1" fontWeight={700} color="#30368a">
                          Default Terms &amp; Conditions
                        </Typography>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          color: '#334155',
                          lineHeight: 1.65,
                          whiteSpace: 'pre-line',
                          bgcolor: '#f8fafc',
                          p: 2,
                          borderRadius: 2,
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        {activeProfile.termsCondition || 'No default terms & conditions configured.'}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              )
            )}

            {/* TAB 2: BRANCHES */}
            {tabIndex === 1 && (
              <BranchManagement embedded={true} />
            )}

            {/* TAB 3: LAYOUT & PRINT */}
            {tabIndex === 2 && hasLayoutAccess && (
              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0' }}>
                <LayoutTemplateManager />
              </Paper>
            )}

            {/* TAB 4: LOCALIZATION & TAX */}
            {tabIndex === (hasLayoutAccess ? 3 : 2) && (
              <LocalizationTaxSettings profile={activeProfile} onSaved={() => fetchProfile()} />
            )}
          </Container>
        </Box>
      </Box>

      {/* Modern Edit / Create Company Profile Modal */}
      <Dialog
        open={editModalOpen}
        onClose={() => !saving && setEditModalOpen(false)}
        maxWidth="md"
        fullWidth
        disableEnforceFocus
        disableRestoreFocus
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#30368a', color: 'white', py: 1.75 }}>
          <Typography variant="h6" fontWeight={700}>
            {editId ? 'Edit Company Profile' : 'Create Company Profile'}
          </Typography>
          <IconButton onClick={() => !saving && setEditModalOpen(false)} sx={{ color: 'white' }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleSubmitProfile}>
          <DialogContent dividers sx={{ pt: 2.5 }}>
            {/* Logo Upload Preview */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2.5, borderRadius: 2, bgcolor: '#f8fafc' }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <Box
                    sx={{
                      height: 96,
                      borderRadius: 2,
                      border: '1px dashed #cbd5e1',
                      bgcolor: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 1,
                    }}
                  >
                    {normalizeImageSrc(formData.logo) ? (
                      <img
                        src={normalizeImageSrc(formData.logo)}
                        alt="Logo Preview"
                        style={{ maxWidth: '100%', maxHeight: '80px', objectFit: 'contain' }}
                      />
                    ) : (
                      <Box sx={{ textAlign: 'center', color: '#94a3b8' }}>
                        <BusinessIcon sx={{ fontSize: 30, color: '#cbd5e1' }} />
                        <Typography variant="caption" display="block" fontWeight={600} color="#64748b" sx={{ fontSize: '0.68rem' }}>
                          Upload Your Company Logo
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Grid>
                <Grid item xs={12} sm={8}>
                  <Typography variant="subtitle2" fontWeight={700} color="#0f172a">
                    Company Logo
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                    PNG, JPG, WebP, or SVG. Automatically compressed and stored as a clean base64 image so it renders reliably on Web, Desktop, and Android.
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Button
                      component="label"
                      variant="contained"
                      size="small"
                      startIcon={<CloudUploadIcon />}
                      sx={{ bgcolor: '#30368a', textTransform: 'none', fontWeight: 700 }}
                    >
                      {formData.logo ? 'Replace Logo' : 'Upload Logo'}
                      <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
                    </Button>
                    {formData.logo && (
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<DeleteOutlineIcon />}
                        onClick={() => setFormData((prev) => ({ ...prev, logo: '' }))}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Reset to Default
                      </Button>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Paper>

            <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1.5 }}>
              Legal Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={12} sm={6}>
                <TextField label="Company Name" value={formData.companyName} onChange={handleFieldChange('companyName')} fullWidth required size="small" />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField label="RCCM" value={formData.rccm} onChange={handleFieldChange('rccm')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField label="ID NAT" value={formData.natId} onChange={handleFieldChange('natId')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Address" value={formData.address} onChange={handleFieldChange('address')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField label="Province" value={formData.province} onChange={handleFieldChange('province')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField label="Country" value={formData.country} onChange={handleFieldChange('country')} fullWidth size="small" />
              </Grid>
            </Grid>

            <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1.5 }}>
              Bank Details
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={12} sm={6}>
                <TextField label="Bank Name" value={formData.bankName} onChange={handleFieldChange('bankName')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Entitled" value={formData.entitled} onChange={handleFieldChange('entitled')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Bank Account" value={formData.bankAccount} onChange={handleFieldChange('bankAccount')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="SWIFT Code" value={formData.codeSwift} onChange={handleFieldChange('codeSwift')} fullWidth size="small" />
              </Grid>
            </Grid>

            <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1.5 }}>
              Contact Information &amp; Terms
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField label="Email" value={formData.email} onChange={handleFieldChange('email')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField label="Phone" value={formData.phone} onChange={handleFieldChange('phone')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField label="Website" value={formData.website} onChange={handleFieldChange('website')} fullWidth size="small" />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Default Terms & Conditions"
                  value={formData.termsCondition}
                  onChange={handleFieldChange('termsCondition')}
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setEditModalOpen(false)} disabled={saving} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
              sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700, px: 3 }}
            >
              {saving ? 'Saving...' : 'Save Company Profile'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </div>
  );
}

export default CompanyProfile;
