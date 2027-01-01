import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Toolbar,
  CssBaseline,
  Divider,
  Chip,
  Paper,
  Tooltip,
  styled,
} from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import MuiDrawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RefreshIcon from '@mui/icons-material/Refresh';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import LockIcon from '@mui/icons-material/Lock';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ENDPOINT_URL } from '../apiConfig';
import { selectCurrentUser, setUser } from '../features/auth/authSlice';
import SidebarDash from '../component/SidebarDash';
import Logout from '../component/NetworkLogoutIcon';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';

const ZAYN_OFFICE_URL = 'https://zayn-agent-production.up.railway.app/office';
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

function ZaynHQView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const [sideBar, setSideBar] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const webviewRef = useRef(null);

  const isElectron = Boolean(
    typeof window !== 'undefined' &&
      (window.electron?.isElectron ||
        window.electron?.openExternal ||
        window.electron?.updater ||
        window.electronAPI ||
        (typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent || '')))
  );

  const handleReloadOffice = () => {
    if (isElectron && webviewRef.current && typeof webviewRef.current.reload === 'function') {
      try {
        webviewRef.current.reload();
        return;
      } catch (_) {}
    }
    setIframeKey((k) => k + 1);
  };

  const handleOpenExternalBrowser = (e) => {
    if (isElectron && window.electron?.openExternal) {
      e.preventDefault();
      window.electron.openExternal(ZAYN_OFFICE_URL).catch(() => {});
    }
  };

  useEffect(() => {
    const storedUserId = localStorage.getItem('user');
    if (!storedUserId) {
      navigate('/');
      return;
    }
    if (!user?.data?.userName) {
      axios
        .get(`${ENDPOINT_URL}/get-employeeuser/${storedUserId}`)
        .then((res) => {
          const d = res.data?.data;
          if (d) {
            dispatch(setUser({ userName: d.employeeName, role: d.role, id: d._id }));
          }
        })
        .catch(() => {});
    }
  }, [dispatch, navigate, user?.data?.userName]);

  const roleUpper = String(user?.data?.role || '').trim().toUpperCase();
  const userNameUpper = String(user?.data?.userName || '').trim().toUpperCase();
  const isAuthorized = Boolean(
    userNameUpper === 'GG' ||
      roleUpper === 'CEO' ||
      roleUpper === 'ADMIN' ||
      user?.data?.isSuperAdmin === true
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', bgcolor: '#0f172a' }}>
      <CssBaseline />
      <AppBar position="absolute" open={sideBar} sx={{ bgcolor: '#093170' }}>
        <Toolbar sx={{ pr: '24px' }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={() => setSideBar(!sideBar)}
            sx={{ marginRight: '24px', ...(sideBar && { display: 'none' }) }}
          >
            <MenuIcon />
          </IconButton>
          <SmartToyIcon sx={{ mr: 1.2, color: '#93c5fd' }} />
          <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1, fontWeight: 700 }}>
            Zayn HQ — 3D Virtual AI Office
          </Typography>
          <Chip
            size="small"
            label="CEO / Admin Only"
            sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: '#e0f2fe', fontWeight: 700, mr: 1.5, display: { xs: 'none', sm: 'inline-flex' } }}
          />
          <Tooltip title="Reload Zayn HQ">
            <IconButton color="inherit" size="small" onClick={handleReloadOffice} sx={{ mr: 1 }}>
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Button
            component="a"
            href={ZAYN_OFFICE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenExternalBrowser}
            variant="outlined"
            size="small"
            endIcon={<OpenInNewIcon fontSize="small" />}
            sx={{
              color: '#ffffff',
              borderColor: 'rgba(255,255,255,0.5)',
              textTransform: 'none',
              fontWeight: 700,
              mr: 1.5,
              '&:hover': { borderColor: '#ffffff', bgcolor: 'rgba(255,255,255,0.12)' },
            }}
          >
            Open in Browser
          </Button>
          <NotificationVIewInfo />
          <MessageAdminView name={user?.data?.userName || ''} role={user?.data?.role || ''} />
          <Logout />
        </Toolbar>
      </AppBar>

      <Drawer variant="permanent" open={sideBar}>
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}>
          <IconButton onClick={() => setSideBar(!sideBar)}>
            <ChevronLeftIcon />
          </IconButton>
        </Toolbar>
        <Divider />
        <SidebarDash />
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          bgcolor: '#0f172a',
        }}
      >
        <Toolbar />
        {!isAuthorized ? (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
            <Paper sx={{ p: 4, maxWidth: 460, textAlign: 'center', borderRadius: '12px' }}>
              <LockIcon sx={{ fontSize: 44, color: '#dc2626', mb: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', mb: 1 }}>
                Restricted Access — Zayn HQ
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', mb: 2.5 }}>
                Zayn HQ 3D Virtual Office is strictly restricted to CEO and authorized Admin accounts.
              </Typography>
              <Button variant="contained" onClick={() => navigate('/AdminHome')} sx={{ bgcolor: '#093170', textTransform: 'none', fontWeight: 700 }}>
                Return to Dashboard
              </Button>
            </Paper>
          </Box>
        ) : (
          <Box sx={{ flex: 1, width: '100%', height: 'calc(100vh - 64px)', position: 'relative' }}>
            {isElectron ? (
              <webview
                ref={webviewRef}
                key={iframeKey}
                src={ZAYN_OFFICE_URL}
                partition="persist:zayn-hq"
                allowpopups="true"
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  display: 'flex',
                  backgroundColor: '#0f172a',
                }}
              />
            ) : (
              <iframe
                key={iframeKey}
                src={ZAYN_OFFICE_URL}
                title="Zayn HQ — 3D Virtual AI Office"
                allow="microphone; autoplay"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  display: 'block',
                  backgroundColor: '#0f172a',
                }}
              />
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default ZaynHQView;
