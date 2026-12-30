import React, { useState, useEffect } from 'react';
import './view.css';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LockResetIcon from '@mui/icons-material/LockReset';
import DesktopWindowsIcon from '@mui/icons-material/DesktopWindows';
import AndroidIcon from '@mui/icons-material/Android';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import BusinessIcon from '@mui/icons-material/Business';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import {
  IconButton,
  styled,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Chip,
  Divider,
  Container,
  List,
  CssBaseline,
  Toolbar,
  Alert,
  InputAdornment,
  Avatar,
  CircularProgress,
} from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import MuiDrawer from '@mui/material/Drawer';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import { API_BASE_URL, ENDPOINT_URL } from '../apiConfig';
import { selectCurrentUser, setUser } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';
import Logout from '../component/NetworkLogoutIcon';
import SidebarDashE2 from '../component/SidebarDashE2';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';
import { handleUserLogout } from '../utils/authUtils';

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

function SettingsViewAdmin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  const [sideBar, setSideBar] = useState(true);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [submittingPwd, setSubmittingPwd] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState({ type: '', message: '' });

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
          console.error('Error fetching user profile:', error);
        }
      } else {
        navigate('/');
      }
    };
    fetchUser();
  }, [dispatch, navigate]);

  const handleLogout = () => {
    handleUserLogout(dispatch, navigate, user);
  };

  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdFeedback({ type: '', message: '' });

    if (!oldPassword.trim() || !newPassword.trim()) {
      setPwdFeedback({ type: 'error', message: 'Please enter both your current password and a new password.' });
      return;
    }
    if (newPassword.length < 6) {
      setPwdFeedback({ type: 'error', message: 'New password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdFeedback({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    setSubmittingPwd(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/passwordreset`, {
        oldPassword,
        newPassword,
      });
      const msg = res?.data?.message || 'Password updated successfully!';
      setPwdFeedback({ type: 'success', message: msg });
      toast.success(msg);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const errMsg = err?.response?.data?.message || 'Failed to update password. Please check your current password.';
      setPwdFeedback({ type: 'error', message: errMsg });
      toast.error(errMsg);
    } finally {
      setSubmittingPwd(false);
    }
  };

  const activeBranch = localStorage.getItem('selectedBranch') || 'HQ';
  const displayName = user?.data?.userName || localStorage.getItem('currentUserName') || 'User';
  const displayRole = user?.data?.role || 'USER';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U';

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
              onClick={toggleDrawer}
              sx={{
                marginRight: '36px',
                ...(sideBar && { display: 'none' }),
              }}
            >
              <MenuIcon />
            </IconButton>
            <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
              User Profile
            </Typography>
            <NotificationVIewInfo />
            <MessageAdminView name={displayName} role={displayRole} />
            <IconButton color="inherit" onClick={handleLogout} title="Logout">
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
          <Toolbar
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              px: [1],
            }}
          >
            <IconButton onClick={toggleDrawer}>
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
            backgroundColor: (theme) =>
              theme.palette.mode === 'light' ? '#f4f6fb' : theme.palette.grey[900],
            flexGrow: 1,
            width: '100%',
            height: '100vh',
            overflow: 'auto',
          }}
        >
          <Toolbar />
          <Container maxWidth="lg" sx={{ py: 3 }}>
            <Grid container spacing={3}>
              {/* Personal Profile Card */}
              <Grid item xs={12} md={5}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: '1px solid #e2e8f0',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
                      <Avatar
                        sx={{
                          width: 64,
                          height: 64,
                          bgcolor: '#30368a',
                          fontSize: 24,
                          fontWeight: 700,
                        }}
                      >
                        {initials}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="h6" fontWeight={700} color="#0f172a" noWrap>
                          {displayName}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                          <Chip
                            icon={<VerifiedUserIcon sx={{ fontSize: 15 }} />}
                            label={displayRole}
                            size="small"
                            sx={{
                              bgcolor: '#eef2ff',
                              color: '#30368a',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                            }}
                          />
                          <Chip
                            icon={<BusinessIcon sx={{ fontSize: 15 }} />}
                            label={`Branch: ${activeBranch}`}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                          />
                        </Box>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5, fontWeight: 700, letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                      Account Summary
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 1.2, fontSize: '0.9rem' }}>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>Username</Typography>
                      <Typography variant="body2" color="#0f172a" fontWeight={600}>{displayName}</Typography>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>Role</Typography>
                      <Typography variant="body2" color="#0f172a">{displayRole}</Typography>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>Active Branch</Typography>
                      <Typography variant="body2" color="#0f172a">{activeBranch}</Typography>
                    </Box>
                  </Box>

                  <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #e2e8f0' }}>
                    <Typography variant="subtitle2" color="#30368a" fontWeight={700} sx={{ mb: 1.5 }}>
                      Desktop &amp; Mobile Apps
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                      <Button
                        component="a"
                        href={`${API_BASE_URL}/download/windows`}
                        variant="contained"
                        startIcon={<DesktopWindowsIcon />}
                        fullWidth
                        sx={{
                          bgcolor: '#30368a',
                          '&:hover': { bgcolor: '#202a5a' },
                          textTransform: 'none',
                          fontWeight: 700,
                          borderRadius: 2,
                          py: 1.1,
                        }}
                      >
                        Download Windows App (.exe)
                      </Button>
                      <Button
                        component="a"
                        href={`${API_BASE_URL}/download/android`}
                        variant="outlined"
                        startIcon={<AndroidIcon />}
                        fullWidth
                        sx={{
                          borderColor: '#16a34a',
                          color: '#15803d',
                          '&:hover': { borderColor: '#15803d', bgcolor: '#f0fdf4' },
                          textTransform: 'none',
                          fontWeight: 700,
                          borderRadius: 2,
                          py: 1.1,
                        }}
                      >
                        Download Android App (.apk)
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              </Grid>

              {/* Change Password Card */}
              <Grid item xs={12} md={7}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1 }}>
                    <LockResetIcon sx={{ color: '#30368a', fontSize: 26 }} />
                    <Typography variant="h6" fontWeight={700} color="#0f172a">
                      Change Password
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Update your personal login password. Changes take effect immediately across Desktop, Web, and Android.
                  </Typography>

                  {pwdFeedback.message && (
                    <Alert severity={pwdFeedback.type || 'info'} sx={{ mb: 2, borderRadius: 2 }}>
                      {pwdFeedback.message}
                    </Alert>
                  )}

                  <Box component="form" autoComplete="off" className="no-uppercase" onSubmit={handlePasswordChange} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      label="Current Password"
                      name="currentPassword"
                      type={showPasswords ? 'text' : 'password'}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      fullWidth
                      required
                      autoComplete="current-password"
                      inputProps={{ 'data-password-field': 'true', style: { textTransform: 'none' } }}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPasswords((v) => !v)} edge="end" size="small">
                              {showPasswords ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      label="New Password"
                      name="newPassword"
                      type={showPasswords ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      fullWidth
                      required
                      helperText="Minimum 6 characters"
                      autoComplete="new-password"
                      inputProps={{ 'data-password-field': 'true', style: { textTransform: 'none' } }}
                    />
                    <TextField
                      label="Confirm New Password"
                      name="confirmNewPassword"
                      type={showPasswords ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      fullWidth
                      required
                      autoComplete="new-password"
                      inputProps={{ 'data-password-field': 'true', style: { textTransform: 'none' } }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={submittingPwd}
                        startIcon={submittingPwd ? <CircularProgress size={16} color="inherit" /> : <AccountCircleIcon />}
                        sx={{
                          bgcolor: '#30368a',
                          '&:hover': { bgcolor: '#202a5a' },
                          textTransform: 'none',
                          fontWeight: 700,
                          px: 3,
                          py: 1.1,
                          borderRadius: 2,
                        }}
                      >
                        {submittingPwd ? 'Updating...' : 'Update Password'}
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Container>
        </Box>
      </Box>
    </div>
  );
}

export default SettingsViewAdmin;
