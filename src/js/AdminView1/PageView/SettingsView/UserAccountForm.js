import React, { useEffect, useMemo, useState } from 'react'
import '../Chartview.css'
import SidebarDashE3 from '../../../component/SidebarDashE3'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { MenuItem, Grid, IconButton, Paper, Box, TextField, FormControl, InputLabel, InputAdornment, Typography, styled, Select, FormLabel, RadioGroup, FormControlLabel, Radio, Autocomplete, OutlinedInput, Modal, Backdrop, Fade, Input, Divider, Button, Chip } from '@mui/material'
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import { useNavigate } from 'react-router-dom';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Container from '@mui/material/Container';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ENDPOINT_URL } from '../../../apiConfig';
import { filterActiveEmployees } from '../../../utils/employeeStatusUtils';
import ArrowBack from '@mui/icons-material/ArrowBack';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Loader from '../../../component/Loader';
import Logout from '../../../component/NetworkLogoutIcon';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { API_URL } from '../../../app/config';

const BlackTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: '#202a5a',
    color: 'white',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  pt: 2,
  px: 4,
  pb: 3,
};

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
  }),
);
function UserAccountForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
          const Name = res.data.data.employeeName;
          const Role = res.data.data.role;
          dispatch(setUser({ userName: Name, role: Role }));
        } catch (error) {
          console.error('Error fetching data:', error);
          dispatch(logOut())
        }
      } else {
        navigate('/');
      }
    }
    fetchUser()
  }, [dispatch])

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [showPassword, setShowPassword] = useState(false);

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const [employee, setEmployee] = useState([])
  const employeeOptions = useMemo(() => (Array.isArray(employee) ? employee : []), [employee]);
  useEffect(() => {
    const fetchE = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/employee`)
        setEmployee(filterActiveEmployees(res.data?.data));
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchE()
  }, [])
  const [employeeName, setEmployeeName] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState({ checking: false, available: null, message: '' });
  const [generatingUsername, setGeneratingUsername] = useState(false);
  const [employeeEmail, setEmployeeEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpen = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleError = () => {
    setErrorOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleClose = () => {
    setLoadingOpenModal(false);
    window.location.reload();
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  const handleDecision = (decision) => {
    //Navigate Based on th Decision
    if (decision === 'previous') {
      window.history.back();
    } else if (decision === 'stay') {
      handleClose();
    }
  }

  // Live global username availability check across ALL tenants
  useEffect(() => {
    const raw = String(loginUsername || '').trim();
    if (!raw) {
      setUsernameStatus({ checking: false, available: null, message: '' });
      return;
    }
    let cancelled = false;
    setUsernameStatus((prev) => ({ ...prev, checking: true }));
    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_URL}/auth/check-username`, { params: { username: raw } });
        if (!cancelled) {
          setUsernameStatus({
            checking: false,
            available: Boolean(res?.data?.available),
            message: res?.data?.message || (res?.data?.available ? 'Available' : 'Already taken — choose another'),
          });
        }
      } catch (err) {
        if (!cancelled) {
          setUsernameStatus({ checking: false, available: null, message: '' });
        }
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [loginUsername]);

  const handleAutoGenerateUsername = async (targetName = employeeName) => {
    if (!targetName || !String(targetName).trim()) {
      toast.warning('Please select an Employee first.');
      return;
    }
    setGeneratingUsername(true);
    try {
      const res = await axios.get(`${API_URL}/auth/suggest-username`, {
        params: { employeeName: targetName }
      });
      if (res?.data?.suggested) {
        setLoginUsername(res.data.suggested);
      }
    } catch (err) {
      toast.error('Failed to auto-generate username.');
    } finally {
      setGeneratingUsername(false);
    }
  };

  const handleChange = (newValue) => {
    const selectedOptions = employee.find((option) => option === newValue)
    const empName = selectedOptions?.employeeName || '';
    setEmployeeName(empName);
    setEmployeeEmail(selectedOptions?.employeeEmail || '');
    if (empName) {
      handleAutoGenerateUsername(empName);
    }
  }
  const register = async (employeeName, loginUsername, employeeEmail, password, role) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        employeeName,
        loginUsername: String(loginUsername || '').trim().toLowerCase(),
        employeeEmail,
        password,
        role
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Created User',
      reason: employeeName,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const [saving, setSaving] = useState('')
  const handleRegistration = async (e) => {
    e.preventDefault();
    if (usernameStatus.available === false) {
      toast.error('Login Username is already taken — choose another or click Auto-Generate.');
      return;
    }
    setSaving('true')
    try {
      const result = await register(employeeName, loginUsername, employeeEmail, password, role);

      if (result) {
        handleCreateNotification()
        handleOpen()
      }
    } catch (error) {
      if (error) {
        setSaving('')
        toast.error(error?.response?.data?.message || error?.message || "Data Failed to Saved");
      }
    }
  };
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  return (
    <div className='Homeemployee user-account-container no-uppercase'>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="absolute" open={sideBar} sx={{ backgroundColor: '#30368a' }}>
          <Toolbar
            sx={{
              pr: '24px', // keep right padding when drawer closed
            }}
          >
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
            <Typography
              component="h1"
              variant="h6"
              color="inherit"
              noWrap
              sx={{ flexGrow: 1 }}
            >
              Add new User
            </Typography>
            <IconButton onClick={() => navigate(-1)}>
              <ArrowBack style={{ color: 'white' }} />
            </IconButton>
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
            <Typography sx={{ marginLeft: '10px', marginRight: '10px' }}>{user.data.userName}</Typography>
            <IconButton color="inherit" onClick={handleLogout}>
              <Logout style={{ color: 'white' }} />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={sideBar} onMouseEnter={() => setSideBar(true)} onMouseLeave={() => setSideBar(false)}>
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
            <SidebarDashE3 />
          </List>
        </Drawer>
        <Box
          component="main"
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === 'light'
                ? theme.palette.grey[100]
                : theme.palette.grey[900],
            flexGrow: 1,
            width: '100%',
            height: '100vh',
            overflow: 'auto',
          }}
        >
          <Toolbar />
          <Container maxWidth="lg" sx={{ mt: 8 }} >
            <div>
              <form className="no-uppercase" autoComplete="off">
                <Grid container style={{ alignItems: 'center', padding: '160px' }} spacing={3} component={Paper}>
                  <Grid item xs={10}>
                    <Autocomplete
                      disableClearable
                      openOnFocus
                      autoHighlight
                      options={employeeOptions}
                      getOptionLabel={(option) => option?.employeeName || ''}
                      renderOption={(props, option) => (<Box component="li" {...props} key={option._id || option.employeeName}>{option?.employeeName || ''}</Box>)}
                      renderInput={(params) => <TextField {...params} label="Employee" inputProps={{ ...params.inputProps, style: { textTransform: 'none' } }} />}
                      onChange={(e, newValue) => handleChange(newValue ? newValue : '')}
                      size="small"
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <FormControl
                      size="small"
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    >
                      <InputLabel id="role">Role</InputLabel>
                      <Select
                        required
                        id="role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        name="role"
                        label="Role"
                      >
                        <MenuItem value="CEO">CEO</MenuItem>
                        <MenuItem value="Admin">Admin</MenuItem>
                        <MenuItem value="User">User</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                      <TextField
                        required
                        fullWidth
                        size="small"
                        name="loginUsername"
                        label="Login Username (Globally Unique)"
                        placeholder="e.g. boni.ilunga"
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value.toLowerCase().replace(/\s+/g, '.'))}
                        autoComplete="off"
                        inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }}
                        error={usernameStatus.available === false}
                        helperText={
                          usernameStatus.checking
                            ? 'Checking availability across all companies...'
                            : usernameStatus.available === true
                              ? 'Available'
                              : usernameStatus.available === false
                                ? (usernameStatus.message || 'Already taken — choose another')
                                : 'Used to log in directly without a Company Code.'
                        }
                        FormHelperTextProps={{
                          sx: {
                            color: usernameStatus.available === true ? '#15803d' : usernameStatus.available === false ? '#dc2626' : '#64748b',
                            fontWeight: usernameStatus.available !== null ? 700 : 400
                          }
                        }}
                        sx={{ backgroundColor: 'white' }}
                      />
                      <Button
                        type="button"
                        variant="outlined"
                        size="medium"
                        startIcon={<AutoFixHighIcon />}
                        disabled={generatingUsername || !employeeName}
                        onClick={() => handleAutoGenerateUsername(employeeName)}
                        sx={{ whiteSpace: 'nowrap', minHeight: 40, textTransform: 'none', borderColor: '#30368a', color: '#30368a' }}
                      >
                        {generatingUsername ? 'Generating...' : 'Auto-Generate'}
                      </Button>
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      value={employeeEmail}
                      onChange={(e) => setEmployeeEmail(e.target.value)}
                      name='employeeEmail'
                      label='Email'
                      type='email'
                      autoComplete='off'
                      inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }}
                      size="small"
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl
                      size="small"
                      sx={{ width: '100%', backgroundColor: 'white' }}
                      variant="outlined"
                    >
                      <InputLabel htmlFor="outlined-adornment-password">Password</InputLabel>
                      <Input
                        id="outlined-adornment-password"
                        name="newUserPassword"
                        className="no-uppercase"
                        autoComplete="new-password"
                        inputProps={{ 'data-password-field': 'true', autoComplete: 'new-password', style: { textTransform: 'none' } }}
                        style={{ textTransform: 'none' }}
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        endAdornment={
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={handleClickShowPassword}
                              onMouseDown={handleMouseDownPassword}
                              edge="end"
                            >
                              {showPassword ? <Visibility /> : <VisibilityOff />}
                            </IconButton>
                          </InputAdornment>
                        }
                        label="Password"
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    {
                      saving !== 'true' ? <button type='submit' onClick={handleRegistration} className='btnCustomer6' style={{ width: '100%' }}>Save</button> : <p className='btnCustomer6' style={{ width: '100%', textAlign: 'center' }}>Saving...</p>
                    }
                  </Grid>
                </Grid>
              </form>

            </div>
          </Container>
        </Box>
      </Box>
      <Modal disableEnforceFocus disableRestoreFocus
        open={loadingOpenModal}
        onClose={handleClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}
        >
          {loading ? (<Loader />
          ) : (
            <div style={{ justifyContent: 'center', textAlign: 'center' }}>
              <p><CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} /></p>
              <h2> Data Saved successfully</h2>
              <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                <button onClick={() => handleDecision('previous')} className='btnCustomer'>
                  Go Back
                </button>
              </div>
            </div>
          )}
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={ErrorOpenModal}
        onClose={handleCloseError}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}
        >
          {loading ? (<Loader />
          ) : (
            <div style={{ justifyContent: 'center', textAlign: 'center' }}>
              <p><CancelIcon style={{ color: 'red', height: '40px', width: '40px' }} /></p>
              <h2> Data Failed to Saved</h2>
              <button className='btnCustomer' onClick={handleCloseError}>
                Try Again
              </button>
            </div>
          )}
        </Box>
      </Modal>
    </div>
  )
}

export default UserAccountForm
