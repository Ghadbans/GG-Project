import SmartTextInput from '../../../component/SmartTextInput';
import React, { useCallback, useState, useEffect } from 'react';
import SideMaintenance2 from '../../../component/SideMaintenance2';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { Autocomplete, MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, FormLabel, RadioGroup, FormControlLabel, Radio, Checkbox, Input, OutlinedInput, InputAdornment, Modal, Backdrop, Fade, Box, Divider } from '@mui/material'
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
import { useNavigate } from 'react-router-dom';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Loader from '../../../component/Loader';
import Logout from '../../../component/NetworkLogoutIcon';
import { v4 } from 'uuid';
import dayjs from 'dayjs';
import Close from '@mui/icons-material/Close';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { useIsMobile } from '../../../utils/isMobile';
import { Button, Card } from '@mui/material';
import { notifyError } from '../../../utils/nonBlockingDialog';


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

function ItemForm() {
  const isMobile = useIsMobile();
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
        }
      } else {
        navigate('/');
      }
    }
    fetchUser()
  }, [dispatch]);
  const [unitInfo, setUnitInfo] = useState([]);
  const [typeItem, setTypeItem] = useState("Goods");
  const [isUsed, setIsUsed] = useState(false);
  const [itemName, setItemName] = useState("");

  const handleToggleUsed = (e) => {
    const checked = e.target.checked;
    setIsUsed(checked);
    if (checked) {
      const clean = itemName.replace(/Ⓤ/g, '').trim();
      setItemName(clean ? `${clean} Ⓤ` : 'Ⓤ');
    } else {
      setItemName(itemName.replace(/\s*Ⓤ\s*/g, ' ').trim());
    }
  };

  const handleItemNameChange = (e) => {
    const val = e.target.value;
    if (isUsed) {
      const clean = val.replace(/Ⓤ/g, '').replace(/\s+$/, '');
      if (clean.length > 0) {
        setItemName(`${clean} Ⓤ`);
      } else {
        setItemName('Ⓤ');
      }
    } else {
      setItemName(val);
    }
  };
  const [itemStore, setItemStore] = useState("");
  const [unit, setUnit] = useState({});
  const [itemUnit, setItemUnit] = useState('');
  const [itemDimension, setItemDimension] = useState("");
  const [itemWeight, setItemWeight] = useState("");
  const [itemCategory, setItemCategory] = useState("");
  const [itemNumber, setItemNumber] = useState(0);
  const [itemBrand, setItemBrand] = useState("");
  const [itemManufacturer, setItemManufacturer] = useState("");
  const [itemCostPrice, setItemCostPrice] = useState(0);
  const [itemSellingPrice, setItemSellingPrice] = useState(0);
  const [itemDescription, setItemDescription] = useState("");
  const [itemQuantity, setItemQuantity] = useState(0);
  const stockOnHand = itemQuantity;
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);
  const [itemCode, setItemCode] = useState([]);
  const [message, setMessage] = useState('')
  useEffect(() => {
    const handleFetchInitialData = async () => {
      try {
        const [resItemUnit, resCode] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/itemUnit`),
          axios.get(`${ENDPOINT_URL}/itemCode`)
        ]);
        setUnitInfo(resItemUnit.data.data || []);
        setItemCode(resCode.data.data || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    handleFetchInitialData();
  }, []);
  const [newCode, setNewCode] = useState("");
  useEffect(() => {
    itemCode.filter((row) => row.itemCategory === itemCategory)
      .map((row) => setNewCode(row.itemCode))
  }, [itemCategory])
  useEffect(() => {
    const fetchNumber = async () => {
      if (newCode) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-last-saved-item/${newCode}`)
          setItemNumber(res.data.itemUpc.itemNumber + 1)
        } catch (error) {
          console.error('Error fetching data:', error);
          setItemNumber(1)
        }
      }
    }
    fetchNumber()
  }, [newCode])
  const [openAutocomplete2, setOpenAutocomplete2] = useState(false);
  const [modalOpenLoading, setModalOpenLoading] = useState(false);
  const handleOpenOpenAutocomplete2 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete2(true);
  };
  const handleCloseOpenAutocomplete2 = () => {
    setOpenAutocomplete2(false);
    setModalOpenLoading(false)
  };
  const [openBack, setOpenBack] = useState(false);

  const handleOpenBack = (e) => {
    e.preventDefault()
    setOpenBack(true);
  };
  const handleCloseBack = () => {
    setOpenBack(false);
  };

  const handleOpenModal = () => {
    setModalOpenLoading(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };
  //open loading modal when submit is true
  const handleOpen = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  //open loading modal when error
  const handleError = () => {
    setErrorOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  //close loading modal
  const handleClose = () => {
    setLoadingOpenModal(false);
    window.location.reload(); // REMOVED: Full reload
    // Reset form or navigate as needed
    if (typeof setItemName === 'function') {
      setItemName("");
      setItemNumber(prev => prev + 1);
      // Reset other fields if necessary or just let the user add another
    }
  }
  const handleCloseAdd = () => {
    setLoadingOpenModal(false);
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  //Decision When loading finish
  const handleDecision = (decision) => {
    //Navigate Based on th Decision
    if (decision === 'previous') {
      window.history.back();
    } else if (decision === 'stay') {
      handleClose();
    }
  }
  const handleSubmitCategory = async (e) => {
    e.preventDefault();
    const data = {
      itemUnit
    }
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-itemUnit`, data);
      if (res) {
        handleOpenModal();
        setUnitInfo([...unitInfo, res.data.data])
      }
    } catch (error) {
      if (error) {
        notifyError('An error as Occur');
      }
    }
  }
  const handleCreateNotification = async (ReferenceInfo, ReferenceInfoCode, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: ReferenceInfoCode + '-' + ReferenceInfoNumber + ' / ' + itemName,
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
    setSaving('true')
    let finalItemName = itemName.trim();
    if (isUsed) {
      const clean = finalItemName.replace(/Ⓤ/g, '').trim();
      finalItemName = clean ? `${clean} Ⓤ` : 'Ⓤ';
    }
    const itemIsUsed = isUsed || finalItemName.includes('Ⓤ');
    const data = {
      _id: v4(),
      typeItem, itemName: finalItemName, itemStore, unit: unit.itemUnit
      , itemDimension,
      itemWeight, itemCategory, itemUpc: {
        itemNumber,
        newCode
      }, itemManufacturer,
      itemBrand, itemCostPrice,
      itemQuantity, itemSellingPrice, itemDescription,
      stockOnHand,
      isUsed: itemIsUsed,
      condition: itemIsUsed ? 'Used' : 'New',
      synced: false
    }
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-item`, data);
      if (res) {
        const ReferenceInfo = res.data.data._id
        const ReferenceInfoCode = res.data.data.itemUpc.newCode
        const ReferenceInfoNumber = res.data.data.itemUpc.itemNumber
        handleCreateNotification(ReferenceInfo, ReferenceInfoCode, ReferenceInfoNumber)
        // await db.itemSchema.add({ ...res.data.data, _id: res.data.data._id, synced: true })
        handleOpen();
      }
    } catch (error) {
      if (error) {
        setSaving('')
        handleError();
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const AutoPaper1 = useCallback(({ children, ...other }) => (

                        <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                          {children}
                          <div>
                            <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                              ADD NEW Unit
                            </button>
                          </div>
                        </Box>
                      ), [user?.data?.role]);

  if (isMobile) {
    return (
      <Box sx={{ width: '100%', minHeight: '100vh', backgroundColor: '#F8FAFC', pb: 'calc(90px + env(safe-area-inset-bottom, 0px))' }}>
        {/* Sticky Mobile Header */}
        <Box
          sx={{
            position: 'sticky', top: 0, zIndex: 1000, backgroundColor: '#30368a', color: '#ffffff', px: 2, pt: 'calc(10px + env(safe-area-inset-top, 0px))', pb: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton onClick={() => navigate(-1)} sx={{ color: '#ffffff', p: 0.5 }}>
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                New Item
              </Typography>
              <Typography variant="caption" sx={{ color: '#E0E7FF' }}>
                {itemName || 'Add Inventory Item'}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={handleSubmit}
            disabled={loading || saving === 'true'}
            sx={{
              backgroundColor: '#10B981',
              color: '#ffffff',
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 2,
              px: 2,
              '&:hover': { backgroundColor: '#059669' }
            }}
          >
            {saving === 'true' ? 'Saving...' : 'Save'}
          </Button>
        </Box>

        <Box sx={{ p: 2 }}>
          {/* Card 1: Item Details */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Item Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={isUsed}
                      onChange={handleToggleUsed}
                      sx={{
                        color: '#e65100',
                        '&.Mui-checked': { color: '#e65100' }
                      }}
                    />
                  }
                  label={
                    <span style={{ fontWeight: 700, fontSize: '13px', color: isUsed ? '#e65100' : '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>Used Item</span>
                      <span style={{ backgroundColor: '#fff3e0', color: '#e65100', border: '1px solid #ffe0b2', borderRadius: '4px', padding: '0 4px', fontSize: '11px' }}>Ⓤ</span>
                    </span>
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  size="small"
                  label="Item Name *"
                  value={itemName}
                  onChange={handleItemNameChange}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={itemCategory || ''}
                    label="Category"
                    onChange={(e) => setItemCategory(e.target.value)}
                  >
                    {itemCode.map((c) => (
                      <MenuItem key={c._id || c.itemCategory} value={c.itemCategory}>
                        {c.itemCategory}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Item Code / Suffix"
                  value={newCode ? `${newCode}-${itemNumber}` : ''}
                  InputProps={{ readOnly: true }}
                />
              </Grid>
              <Grid item xs={6}>
                <SmartTextInput fullWidth size="small" label="Brand" value={itemBrand} onChange={(val) => setItemBrand(val)} mode="upper" />
              </Grid>
              <Grid item xs={6}>
                <SmartTextInput fullWidth size="small" label="Manufacturer" value={itemManufacturer} onChange={(val) => setItemManufacturer(val)} mode="upper" />
              </Grid>
            </Grid>
          </Card>

          {/* Card 2: Pricing & Stock */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Pricing & Stock
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Cost Price ($)"
                  type="number"
                  value={itemCostPrice || ''}
                  onChange={(e) => setItemCostPrice(Number(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Selling Price ($)"
                  type="number"
                  value={itemSellingPrice || ''}
                  onChange={(e) => setItemSellingPrice(Number(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Initial Stock Qty"
                  type="number"
                  value={itemQuantity || ''}
                  onChange={(e) => setItemQuantity(Number(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Unit</InputLabel>
                  <Select
                    value={unit?.itemUnit || ''}
                    label="Unit"
                    onChange={(e) => {
                      const sel = unitInfo.find(u => u.itemUnit === e.target.value);
                      setUnit(sel || { itemUnit: e.target.value });
                    }}
                  >
                    {unitInfo.map((u) => (
                      <MenuItem key={u._id || u.itemUnit} value={u.itemUnit}>
                        {u.itemUnit}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                  label="Description / Specifications"
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                />
              </Grid>
            </Grid>
          </Card>

          {/* Bottom Save Button */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={loading || saving === 'true'}
            sx={{
              backgroundColor: '#30368a',
              color: '#ffffff',
              fontWeight: 800,
              py: 1.5,
              borderRadius: 3,
              boxShadow: '0 4px 14px rgba(48, 54, 138, 0.3)',
              textTransform: 'none',
              fontSize: '1rem',
              '&:hover': { backgroundColor: '#202a5a' }
            }}
          >
            {saving === 'true' ? 'Saving Item...' : 'Save Item'}
          </Button>
        </Box>

        {/* Loading Modal */}
        <Modal disableEnforceFocus disableRestoreFocus open={loadingOpenModal} onClose={handleClose}>
          <Box sx={{ ...style, width: '90%', maxWidth: 400, borderRadius: 4, textAlign: 'center', p: 3 }}>
            {loading ? <Loader /> : (
              <div>
                <CheckCircleIcon sx={{ color: 'green', fontSize: 48, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Item Saved Successfully</Typography>
                <Button fullWidth variant="contained" onClick={() => navigate('/ItemViewAdmin')} sx={{ mt: 2, backgroundColor: '#30368a', borderRadius: 2 }}>
                  Go to Store & Items
                </Button>
              </div>
            )}
          </Box>
        </Modal>

        {/* Error Modal */}
        <Modal disableEnforceFocus disableRestoreFocus open={ErrorOpenModal} onClose={handleCloseError}>
          <Box sx={{ ...style, width: '90%', maxWidth: 400, borderRadius: 4, textAlign: 'center', p: 3 }}>
            <CancelIcon sx={{ color: 'red', fontSize: 48, mb: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Error Occurred</Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mt: 1 }}>Please check required fields.</Typography>
            <Button fullWidth variant="outlined" onClick={handleCloseError} sx={{ mt: 2, borderRadius: 2 }}>
              Close
            </Button>
          </Box>
        </Modal>
      </Box>
    );
  }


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
              Add new Item
            </Typography>
            <IconButton onClick={handleOpenBack}>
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
            <SideMaintenance2 />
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
          <Container maxWidth="none" sx={{ mt: 4 }} >
            <div >
              <form onSubmit={handleSubmit}>
                <Grid container style={{ alignItems: 'center', padding: '20px' }} spacing={2} component={Paper}>
                  <Grid item xs={12}>
                    <FormControl>
                      <FormLabel>Type</FormLabel>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                        <RadioGroup
                          required
                          row
                          name="typeItem"
                          value={typeItem}
                          onChange={e => setTypeItem(e.target.value)}>
                          <FormControlLabel value='Goods' control={<Radio />} label="Goods" />
                          <FormControlLabel value='Services' control={<Radio />} label="Services" />
                        </RadioGroup>
                        {typeItem === 'Goods' && (
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={isUsed}
                                onChange={handleToggleUsed}
                                sx={{
                                  color: '#e65100',
                                  '&.Mui-checked': { color: '#e65100' }
                                }}
                              />
                            }
                            label={
                              <span style={{ fontWeight: 'bold', color: isUsed ? '#e65100' : '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span>Used Item</span>
                                <span style={{ backgroundColor: '#fff3e0', color: '#e65100', border: '1px solid #ffe0b2', borderRadius: '4px', padding: '1px 6px', fontSize: '13px' }}>Ⓤ</span>
                              </span>
                            }
                          />
                        )}
                      </Box>
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      required
                      id='itemName'
                      name='itemName'
                      value={itemName}
                      label='Item Name'
                      onChange={handleItemNameChange}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <SmartTextInput id="itemBrand" name="itemBrand" value={itemBrand} label="Item Brand" onChange={(val) => setItemBrand(val)} sx={{ width: "100%", backgroundColor: "white" }} mode="upper" />
                  </Grid>
                  <Grid item xs={4}>
                    <Autocomplete
                      id="unit"
                      options={unitInfo}
                      getOptionLabel={(Option) => Option.itemUnit.toUpperCase()}
                      onChange={(e, newValue) => setUnit(newValue)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                      PaperComponent={AutoPaper1}
                      renderInput={(params) => <TextField {...params} label="Unit" required />}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                      <InputLabel htmlFor='itemDimension'>Dimension</InputLabel>
                      <OutlinedInput
                        id='itemDimension'
                        name='itemDimension'
                        value={itemDimension}
                        type='number'
                        label='Dimension'
                        onChange={(e) => setItemDimension(e.target.value)}
                        startAdornment={<InputAdornment position='start'>M</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                      <InputLabel htmlFor='itemWeight'>Weight</InputLabel>
                      <OutlinedInput
                        id='itemWeight'
                        name='itemWeight'
                        value={itemWeight}
                        type='number'
                        label='Weight'
                        onChange={(e) => setItemWeight(e.target.value)}
                        startAdornment={<InputAdornment position='start'>Kg</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="unit">Category</InputLabel>
                      <Select
                        required
                        id="itemCategory"
                        value={itemCategory}
                        onChange={(e) => setItemCategory(e.target.value)}
                        name="itemCategory"
                        label="Category"
                      >
                        <MenuItem value="HA">HA (HA)</MenuItem>
                        <MenuItem value="ELECTRICITY">ELECTRICITY (EL)</MenuItem>
                        <MenuItem value="SOLAR SYSTEM">SOLAR SYSTEM (SS)</MenuItem>
                        <MenuItem value="IT">IT (IT)</MenuItem>
                        <MenuItem value="PLUMBING">PLUMBING (PL)</MenuItem>
                        <MenuItem value="ELECTRONIC">ELECTRONIC (ELN)</MenuItem>
                        <MenuItem value="FENCE ELECTRIC">FENCE ELECTRIC (FE)</MenuItem>
                        <MenuItem value="ACCESSORY">ACCESSORY (ACC)</MenuItem>
                        <MenuItem value="WELDING">WELDING (WLN)</MenuItem>
                        <MenuItem value="GENERATOR">GENERATOR (GA)</MenuItem>
                        <MenuItem value="TOOLS">TOOLS (TL)</MenuItem>
                        <MenuItem value="CONSTRUCTION">CONSTRUCTION (CTN)</MenuItem>
                        <MenuItem value="OTHERS">OTHERS (OT)</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                      <InputLabel htmlFor='itemNumber'>Item Number</InputLabel>
                      <OutlinedInput
                        required
                        type='number'
                        id='itemNumber'
                        value={String(itemNumber).padStart(6, '0')}
                        onChange={(e) => setItemNumber(e.target.value)}
                        startAdornment={<InputAdornment position="start">{newCode}-</InputAdornment>}
                        label="Item Number"
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      id='itemStore'
                      name='itemStore'
                      value={itemStore}
                      label='Store Name'
                      onChange={(e) => setItemStore(e.target.value)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>

                  <Grid item xs={4}>
                    <SmartTextInput id="itemManufacturer" name="itemManufacturer" value={itemManufacturer} label="Manufacturer" onChange={(val) => setItemManufacturer(val)} sx={{ width: "100%", backgroundColor: "white" }} mode="upper" />
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                      <InputLabel htmlFor='itemCostPrice'>Cost Unit Price</InputLabel>
                      <OutlinedInput
                        id='itemCostPrice'
                        name='itemCostPrice'
                        label='Cost Unit Price'
                        onChange={(e) => setItemCostPrice(e.target.value)}
                        startAdornment={<InputAdornment position='start'>$</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                      <InputLabel htmlFor='itemSellingPrice'>Selling Unit Price</InputLabel>
                      <OutlinedInput
                        id='itemSellingPrice'
                        name='itemSellingPrice'
                        label='Selling Unit Price'
                        onChange={(e) => setItemSellingPrice(e.target.value)}
                        startAdornment={<InputAdornment position='start'>$</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      id='itemDescription'
                      name='itemDescription'
                      multiline
                      rows={4}
                      value={itemDescription}
                      label='Item Description'
                      onChange={(e) => setItemDescription(e.target.value)}
                      sx={{ width: '50%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      type='number'
                      id='itemQuantity'
                      name='itemQuantity'
                      label='Quantity'
                      disabled
                      onChange={(e) => setItemQuantity(e.target.value)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      id='stockOnHand'
                      name='stockOnHand'
                      value={stockOnHand}
                      label='Stock Hand'
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    {
                      saving !== 'true' ? <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button> : <p className='btnCustomer6' style={{ width: '100%', textAlign: 'center' }}>Saving...</p>
                    }
                  </Grid>
                </Grid>
              </form>
            </div>
          </Container>
        </Box>
      </Box>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openBack}
        onClose={handleCloseBack}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseBack} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <Grid container sx={{ alignItems: 'center', padding: '15px' }} spacing={2}>
            <Grid item xs={12} sx={{ textAlign: 'center' }}>
              <Typography>Do you want to stop creating Item ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop creating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/ItemViewAdmin')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
            </Grid>
            <Grid item xs={6}>
              <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{ width: '100%' }}>No</button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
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
              <h2> Data Failed to Saved</h2>
              <span>{message}</span>
              <br />
              <button className='btnCustomer' onClick={handleCloseError}>
                Try Again
              </button>
            </div>
          )}
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openAutocomplete2}
        onClose={handleCloseOpenAutocomplete2}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseOpenAutocomplete2} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Create Unit
          </Typography>
          <form onSubmit={handleSubmitCategory}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  id='itemUnit'
                  name='itemUnit'
                  value={itemUnit}
                  label='Unit'
                  onChange={(e) => setItemUnit(e.target.value)}
                  sx={{ width: '100%', backgroundColor: 'white' }}
                />
              </Grid>
              <br />
              <Grid item xs={12}>
                <button className='btnCustomer6' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={modalOpenLoading}
        onClose={handleCloseOpenAutocomplete2}
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <div>
            {loading ? (<Loader />
            )
              : (
                <div style={{ justifyContent: 'center', textAlign: 'center' }}>
                  <p><CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} /></p>
                  <h2> Data successfully Saved</h2>
                  <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                    <button onClick={handleCloseOpenAutocomplete2} className='btnCustomer'>
                      Close
                    </button>
                  </div>
                </div>
              )}
          </div>
        </Box>
      </Modal>
    </div>
  )
}

export default ItemForm
