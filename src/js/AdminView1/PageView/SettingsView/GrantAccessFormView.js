import React, { useEffect, useMemo, useState } from 'react'
import '../Chartview.css'
import SidebarDashE3 from '../../../component/SidebarDashE3'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { MenuItem, Grid, IconButton, Paper, Box, TextField, FormControl, InputLabel, InputAdornment, Typography, styled, Select, FormLabel, RadioGroup, FormControlLabel, Radio, Autocomplete, OutlinedInput, Modal, Backdrop, Fade, Input, Divider, Checkbox } from '@mui/material'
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
import { ENDPOINT_URL } from '../../../apiConfig';
import ArrowBack from '@mui/icons-material/ArrowBack';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Loader from '../../../component/Loader';
import Logout from '../../../component/NetworkLogoutIcon';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import { v4 } from 'uuid';
import { Add } from '@mui/icons-material';
import DeleteIcon from '@mui/icons-material/Delete';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { invalidateCache } from '../../../utils/apiCache';
import { notifyWarning } from '../../../utils/nonBlockingDialog';

const LightTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'red',
    color: 'white',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));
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
function GrantAccessFormView() {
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
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [account, setAccount] = useState([]);
  const accountOptions = useMemo(() => (Array.isArray(account) ? account : []), [account]);
  const [userName, setUserName] = useState('');
  const [userID, setUserId] = useState('');
  const [modules, setModules] = useState([
    { id: 1, moduleName: 'Customer', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 2, moduleName: 'Item', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 3, moduleName: 'Item-Out', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 4, moduleName: 'Item-Return', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 5, moduleName: 'Item-Purchase', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 6, moduleName: 'Estimate', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 7, moduleName: 'Invoice', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 8, moduleName: 'Payment', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 9, moduleName: 'Project', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 10, moduleName: 'Purchase', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 11, moduleName: 'Maintenance', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 12, moduleName: 'Expenses', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 13, moduleName: 'Rate', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 14, moduleName: 'Employee', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 15, moduleName: 'Pay-Roll', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 16, moduleName: 'Grant-Access', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 17, moduleName: 'Purchase-Order', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 18, moduleName: 'Point-Of-Sell', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 19, moduleName: 'Reports', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 20, moduleName: 'Block-Factory', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 21, moduleName: 'Block-Mixer', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 22, moduleName: 'Backup', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 23, moduleName: 'Fleet Management', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 24, moduleName: 'Layout-Print', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 25, moduleName: 'Supplier', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
      { id: 26, moduleName: 'Maintenance-Order', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 27, moduleName: 'Marketing', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 28, moduleName: 'Delivery-Note', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 29, moduleName: 'Inspection-Report', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
    { id: 30, moduleName: 'Technician-Daily-Report', access: { readM: false, createM: false, viewM: false, editM: false, deleteM: false } },
  ])
  const [branches, setBranches] = useState([]);
  const [branchesError, setBranchesError] = useState(false);
  const [costVisibility, setCostVisibility] = useState(false);
  const [notificationVisibility, setNotificationVisibility] = useState(false);
  const [messageVisibility, setMessageVisibility] = useState(false);
  const [backupVisibility, setBackupVisibility] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [whatsappInvoice, setWhatsappInvoice] = useState(false);
  const [invoiceSignStamp, setInvoiceSignStamp] = useState(false);
  const [posViewAllTerminals, setPosViewAllTerminals] = useState(false);
  const [manageBankAccounts, setManageBankAccounts] = useState(false);
  const [searchByImage, setSearchByImage] = useState(false);
  const [branchOptions, setBranchOptions] = useState([]);
  const memoBranchOptions = useMemo(() => (Array.isArray(branchOptions) ? branchOptions : []), [branchOptions]);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/companyProfile`);
        if (res.data && res.data.data && res.data.data.length > 0) {
          const profile = res.data.data[0];
          if (profile.branches && profile.branches.length > 0) {
            setBranchOptions(profile.branches.map(b => b.branchName));
          }
        }
      } catch (error) {
        console.error('Error fetching branches:', error);
      }
    };
    fetchBranches();
  }, []);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/employeeuser`)
        setAccount(res.data.data.reverse());
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchData()
  }, [])
  const handleChange = (newValue) => {
    const selectedOptions = account.find((option) => option === newValue)
    setUserName(selectedOptions?.employeeName);
    setUserId(selectedOptions?._id);
    const roleUpper = String(selectedOptions?.role || '').trim().toUpperCase();
    setPosViewAllTerminals(roleUpper === 'ADMIN' || roleUpper === 'CEO');
    setManageBankAccounts(roleUpper === 'ADMIN' || roleUpper === 'CEO');
    setSearchByImage(roleUpper === 'ADMIN' || roleUpper === 'CEO');
  }
  const handleCheckBox = (i, type) => {
    const updateModule = [...modules]
    updateModule[i].access[type] = !updateModule[i].access[type]
    setModules(updateModule)
  }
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
    window.location.reload;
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
  const handleCreateNotification = async (ReferenceInfo) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created Access For',
      reason: userName,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const [saving, setSaving] = useState('')
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (user.data.userName !== 'GG') {
      notifyWarning('Only GG can grant access.');
      return;
    }
    if (!Array.isArray(branches) || branches.length === 0) {
      setBranchesError(true);
      notifyWarning('Please assign at least one branch before saving.');
      return;
    }
    setBranchesError(false);
    const data = {
      employeeName: userName,
      userID,
      modules,
      branches,
      costVisibility,
      notificationVisibility,
      messageVisibility,
      backupVisibility,
      marketing,
      whatsappInvoice,
      invoiceSignStamp,
      posViewAllTerminals,
      manageBankAccounts,
      searchByImage
    };
    setSaving('true')
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-grantAccess`, data);
      if (res) {
        invalidateCache('/grantAccess');
        // Open Loading View
        const ReferenceInfo = res.data.data._id
        handleCreateNotification(ReferenceInfo)
        handleOpen();

      }
    } catch (error) {
      if (error) {
        setSaving('')
        handleError();
      }
    }
  };
  return (
    <div className='Homeemployee'>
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
              Grant Access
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
          <Container maxWidth="lg" sx={{ mt: 4 }} >
            <form onSubmit={handleSubmit}>
              <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2} component={Paper}>
                <Grid item xs={6}>
                  <Autocomplete
                    disableClearable
                    openOnFocus
                    autoHighlight
                    options={accountOptions}
                    getOptionLabel={(option) => option?.employeeName || ''}
                    renderOption={(props, option) => (<Box component="li" {...props} key={option._id || option.employeeName}>{option?.employeeName || ''}</Box>)}
                    renderInput={(params) => <TextField required {...params} label="User Name" />}
                    onChange={(e, newValue) => handleChange(newValue ? newValue : '')}
                    size="small"
                    sx={{ width: '100%', backgroundColor: 'white' }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <table className='tableInfo10'>
                    <tbody>
                      {
                        modules.map((row, i) => {
                          const hiddenModules = ['Admin', 'User', 'Role', 'Item-Category', 'Stock', 'Asset', 'Account'];
                          if (hiddenModules.includes(row.moduleName)) return null;
                          return (
                            <tr key={row.id}>
                              <td>{row.id}</td>
                              <td style={{ width: '300px' }}>
                                {row.moduleName === 'Estimate' ? 'Quotation' : row.moduleName === 'Rate' ? 'Finance' : row.moduleName}
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={row.access.readM}
                                      onChange={() => handleCheckBox(i, 'readM')}
                                    />
                                  }
                                  label='read'
                                />

                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={row.access.createM}
                                      onChange={() => handleCheckBox(i, 'createM')}
                                    />
                                  }
                                  label='Create'
                                />
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={row.access.viewM}
                                      onChange={() => handleCheckBox(i, 'viewM')}
                                    />
                                  }
                                  label='View'
                                />
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={row.access.editM}
                                      onChange={() => handleCheckBox(i, 'editM')}
                                    />
                                  }
                                  label='Edit'
                                />
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={row.access.deleteM}
                                      onChange={() => handleCheckBox(i, 'deleteM')}
                                    />
                                  }
                                  label='Delete'
                                />
                              </td>
                            </tr>
                          );
                        })
                      }
                    </tbody>
                  </table>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ border: branchesError ? '1px solid #d32f2f' : '1px solid #ccc', padding: 2, borderRadius: 1, mt: 2 }}>
                    <Typography variant="h6" sx={{ mb: 2, color: branchesError ? '#d32f2f' : 'inherit' }}>Assigned Branches: *</Typography>
                    <Autocomplete
                      multiple
                      options={memoBranchOptions}
                      value={branches}
                      onChange={(event, newValue) => {
                        setBranches(newValue);
                        if (Array.isArray(newValue) && newValue.length > 0) {
                          setBranchesError(false);
                        }
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          label="Select Branches"
                          error={branchesError}
                          helperText={branchesError ? 'Please assign at least one branch before saving.' : ''}
                        />
                      )}
                      sx={{ mb: 3 }}
                    />
                    
                    <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>Special Permissions:</Typography>
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={costVisibility}
                              onChange={(e) => setCostVisibility(e.target.checked)}
                            />
                          }
                          label={`View Costs/Rates: ${costVisibility ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={posViewAllTerminals}
                              onChange={(e) => setPosViewAllTerminals(e.target.checked)}
                            />
                          }
                          label={`View All POS Terminals & Reports: ${posViewAllTerminals ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={manageBankAccounts}
                              onChange={(e) => setManageBankAccounts(e.target.checked)}
                            />
                          }
                          label={`Manage Bank & Mobile Money Accounts & Balances: ${manageBankAccounts ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={searchByImage}
                              onChange={(e) => setSearchByImage(e.target.checked)}
                            />
                          }
                          label={`Search by Image (Catalog Camera / Upload): ${searchByImage ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={notificationVisibility}
                              onChange={(e) => setNotificationVisibility(e.target.checked)}
                            />
                          }
                          label={`Notification: ${notificationVisibility ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={messageVisibility}
                              onChange={(e) => setMessageVisibility(e.target.checked)}
                            />
                          }
                          label={`Msg: ${messageVisibility ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={backupVisibility}
                              onChange={(e) => setBackupVisibility(e.target.checked)}
                            />
                          }
                          label={`Backup: ${backupVisibility ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={marketing}
                              onChange={(e) => setMarketing(e.target.checked)}
                            />
                          }
                          label={`Marketing: ${marketing ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={whatsappInvoice}
                              onChange={(e) => setWhatsappInvoice(e.target.checked)}
                            />
                          }
                          label={`Send WhatsApp (Inv / Pay / Quote): ${whatsappInvoice ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={invoiceSignStamp}
                              onChange={(e) => setInvoiceSignStamp(e.target.checked)}
                            />
                          }
                          label={`Sign & Stamp Invoice: ${invoiceSignStamp ? 'Granted' : 'Denied'}`}
                        />
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  {
                    saving !== 'true' ? <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button> : <p className='btnCustomer6' style={{ width: '100%', textAlign: 'center' }}>Saving...</p>
                  }
                </Grid>
              </Grid>
            </form>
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
                <button onClick={() => handleDecision('stay')} className='btnCustomer'>
                  Add New
                </button>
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
              <h2 style={{ color: 'red' }}>Saving Failed</h2>
              <p><span className='txt1' style={{ color: 'red' }}>Note:</span><span className="txt2">Project name can only be created once for purchase</span></p>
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

export default GrantAccessFormView
