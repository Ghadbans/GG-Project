import SmartTextInput from '../../../component/SmartTextInput';
import React, { useCallback, useEffect, useState } from 'react'
import SideMaintenance2 from '../../../component/SideMaintenance2';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { Autocomplete, MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, FormLabel, RadioGroup, FormControlLabel, Radio, Checkbox, Input, OutlinedInput, InputAdornment, Modal, Backdrop, Fade, Box, Divider } from '@mui/material'
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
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
import { useNavigate, useParams } from 'react-router-dom';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Loader from '../../../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Logout from '../../../component/NetworkLogoutIcon';
import { Close, RemoveCircleOutline } from '@mui/icons-material';
import { v4 } from 'uuid';
import dayjs from 'dayjs';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { useIsMobile, isNativeMobile } from '../../../utils/isMobile';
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
const ViewTooltip = styled(({ className, ...props }) => (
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

function ItemFormUpdate() {
  const isMobile = useIsMobile();
  const { id } = useParams();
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
  const [unit1, setUnit1] = useState({});
  const [itemUnit, setItemUnit] = useState('');
  const [typeItem, setTypeItem] = useState("");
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
  const [unit, setUnit] = useState("");
  const [unit2, setUnit2] = useState("");
  const [itemDimension, setItemDimension] = useState("");
  const [itemWeight, setItemWeight] = useState("");
  const [itemBox, setItemBox] = useState("");
  const [itemCategory, setItemCategory] = useState("");
  const [itemCategory1, setItemCategory1] = useState("");
  const [itemNumber, setItemNumber] = useState(0);
  const [itemNumber1, setItemNumber1] = useState(0);
  const [itemBrand, setItemBrand] = useState("");
  const [itemManufacturer, setItemManufacturer] = useState("");
  const [itemCostPrice, setItemCostPrice] = useState(0);
  const [itemSellingPrice, setItemSellingPrice] = useState(0);
  const [itemDescription, setItemDescription] = useState("");
  const [qtyBuy, setQtyBuy] = useState(0);
  const [itemQuantity, setItemQuantity] = useState(0);
  const [stockOnHand, setStockOnHand] = useState(0);
  const [newCode, setNewCode] = useState("");
  const [indexId, setIndexID] = useState(0);
  const [newCode1, setNewCode1] = useState("");
  const [reason, setReason] = useState("");
  const [itemCode, setItemCode] = useState([]);
  useEffect(() => {
    const handleFetchInitialData = async () => {
      try {
        const [resItemUnit, resCode, resSingleItem] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/itemUnit`),
          axios.get(`${ENDPOINT_URL}/itemCode`),
          axios.get(`${ENDPOINT_URL}/get-item/${id}`)
        ]);

        setUnitInfo(resItemUnit.data.data || []);
        setItemCode(resCode.data.data || []);

        const itemData = resSingleItem.data.data;
        if (itemData) {
          setTypeItem(itemData.typeItem || "");
          const itName = itemData.itemName || "";
          setItemName(itName);
          setIsUsed(Boolean(itemData.isUsed || itName.includes('Ⓤ') || itemData.condition === 'Used'));
          setItemStore(itemData.itemStore || "");
          setUnit(itemData.unit || "");
          setUnit2(itemData.unit || "");
          setItemDimension(itemData.itemDimension || "");
          setItemWeight(itemData.itemWeight || "");
          setItemBox(itemData.itemBox || "");
          setItemCategory(itemData.itemCategory || "");
          setItemCategory1(itemData.itemCategory || "");
          if (itemData.itemUpc) {
            setItemNumber(itemData.itemUpc.itemNumber || 0);
            setItemNumber1(itemData.itemUpc.itemNumber || 0);
            setNewCode(itemData.itemUpc.newCode || "");
            setNewCode1(itemData.itemUpc.newCode || "");
          }
          setItemBrand(itemData.itemBrand || "");
          setItemManufacturer(itemData.itemManufacturer || "");
          setItemCostPrice(itemData.itemCostPrice || 0);
          setItemSellingPrice(itemData.itemSellingPrice || 0);
          setItemDescription(itemData.itemDescription || "");
          setItemQuantity(itemData.itemQuantity || 0);
          setStockOnHand(itemData.stockOnHand || 0);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    handleFetchInitialData();
  }, [id]);
  // Merged with initial fetch above.
  const total = Number(itemQuantity) + Number(qtyBuy);
  const total1 = Number(stockOnHand) + Number(qtyBuy);

  const [open1, setOpen1] = useState(false);

  const handleOpenUpdate = (e) => {
    e.preventDefault()
    setOpen1(true);
  };
  const handleCloseUpdate = () => {
    setOpen1(false);
  };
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
  useEffect(() => {
    itemCode.filter((row) => row.itemCategory === itemCategory)
      .map((row) => setNewCode(row.itemCode))
  }, [itemCategory])
  useEffect(() => {
    const fetchNumber = async () => {
      if (newCode !== newCode1) {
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
  {/** Loading Start */ }

  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);
  const handleOpenModal = () => {
    setModalOpenLoading(true);
    setOpenAutocomplete2(false);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };
  const handleOpen = () => {

    setLoadingOpenModal(true);
    setLoading(true);
    setOpen1(false);

    setTimeout(() => {
      setLoading(false);
    }, 1000)

  }
  const handleError = () => {
    setErrorOpenModal(true);
    setLoading(true);
    setOpen1(false);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleClose = () => {
    setLoadingOpenModal(false);
    if (isNativeMobile()) {
      navigate('/ItemViewAdmin');
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/ItemViewAdmin');
    }
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
    setOpen1(false);
  }
  {/** Loading End */ }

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

  const handleClear = (e) => {
    e.preventDefault()
    setItemNumber(itemNumber1);
    setNewCode(newCode1);
    setItemCategory(itemCategory1);
  }
  const handleClearUnits = (e) => {
    e.preventDefault()
    setUnit('');
  }
  const handleGiveUnits = (e) => {
    e.preventDefault()
    setUnit(unit2);
  }
  const [hideBack, setHideBack] = useState('');
  const [numberInfo, setNumberInfo] = useState({});
  const handleCreateComment = async (ReferenceInfoCode, ReferenceInfoNumber) => {
    const data = {
      idInfo: id,
      person: user.data.userName + ' Modify ' + ReferenceInfoCode + '-' + ReferenceInfoNumber,
      reason,
      dateNotification: new Date()
    };
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-notification/`, data)
      if (res) {
        setReason("");
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  }
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    let finalItemName = itemName.trim();
    if (isUsed) {
      const clean = finalItemName.replace(/Ⓤ/g, '').trim();
      finalItemName = clean ? `${clean} Ⓤ` : 'Ⓤ';
    }
    const itemIsUsed = isUsed || finalItemName.includes('Ⓤ');
    const data = {
      typeItem, itemName: finalItemName, itemStore, unit: unit1.itemUnit || unit, itemDimension,
      itemWeight, itemBox, itemManufacturer, itemCategory, updateS: false
      , itemBrand, itemCostPrice, itemUpc: {
        itemNumber,
        newCode
      },
      itemQuantity: total, itemSellingPrice, itemDescription, stockOnHand: total1,
      isUsed: itemIsUsed,
      condition: itemIsUsed ? 'Used' : 'New'
    };
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-item/${id}`, data)
      if (res) {
        const ReferenceInfoCode = res.data.data.itemUpc.newCode
        const ReferenceInfoNumber = res.data.data.itemUpc.itemNumber
        handleCreateComment(ReferenceInfoCode, ReferenceInfoNumber)
        handleOpen();
        // await db.itemSchema.update(indexId, { ...data, updateS: true })
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  }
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
                Edit Item
              </Typography>
              <Typography variant="caption" sx={{ color: '#E0E7FF' }}>
                {itemName || 'Update Item'}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={handleSubmitEdit}
            disabled={loading}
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
            {loading ? 'Saving...' : 'Save'}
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
                  label="Current Stock Qty"
                  type="number"
                  value={itemQuantity || ''}
                  onChange={(e) => setItemQuantity(Number(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Unit</InputLabel>
                  <Select
                    value={unit || ''}
                    label="Unit"
                    onChange={(e) => setUnit(e.target.value)}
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
            onClick={handleSubmitEdit}
            disabled={loading}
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
            {loading ? 'Saving Changes...' : 'Save Changes'}
          </Button>
        </Box>

        {/* Loading Modal */}
        <Modal disableEnforceFocus disableRestoreFocus open={loadingOpenModal} onClose={handleClose}>
          <Box sx={{ ...style, width: '90%', maxWidth: 400, borderRadius: 4, textAlign: 'center', p: 3 }}>
            {loading ? <Loader /> : (
              <div>
                <CheckCircleIcon sx={{ color: 'green', fontSize: 48, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Item Updated Successfully</Typography>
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
    <div>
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
              update Item
            </Typography>
            {
              hideBack === 'true' ?
                <IconButton>
                  <ArrowBack style={{ color: 'white' }} />
                </IconButton> :
                <IconButton onClick={handleOpenBack}>
                  <ArrowBack style={{ color: 'white' }} />
                </IconButton>
            }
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
            <div>
              <form onSubmit={handleOpenUpdate}>
                <Grid container style={{ alignItems: 'center', padding: '20px' }} spacing={2} component={Paper}>
                  <Grid item xs={12}>
                    <FormControl>
                      <FormLabel>Type</FormLabel>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                        <RadioGroup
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
                    {
                      unit !== '' ?
                        (
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <TextField
                              label='Unit'
                              value={unit}
                              sx={{ width: '100%', backgroundColor: 'white' }}
                            />
                            <ViewTooltip title="Clear" placement='bottom'>
                              <IconButton onClick={handleClearUnits}>
                                <RemoveCircleOutline style={{ color: '#202a5a' }} />
                              </IconButton>
                            </ViewTooltip>
                          </div>
                        )
                        : (
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <Autocomplete
                              id="unit"
                              options={unitInfo}
                              getOptionLabel={(Option) => Option.itemUnit.toUpperCase()}
                              onChange={(e, newValue) => setUnit1(newValue)}
                              sx={{ width: '100%', backgroundColor: 'white' }}
                              PaperComponent={AutoPaper1}
                              renderInput={(params) => <TextField {...params} label="Unit" required />}
                            />

                            <ViewTooltip title="Clear" placement='bottom'>
                              <IconButton onClick={handleGiveUnits}>
                                <RemoveCircleOutline style={{ color: '#202a5a' }} />
                              </IconButton>
                            </ViewTooltip>
                          </div>

                        )
                    }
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

                  <Grid item xs={4} style={{ display: 'flex' }}>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="unit">Category</InputLabel>
                      <Select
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
                    <ViewTooltip title="Clear" placement='bottom'>
                      <IconButton onClick={handleClear}>
                        <RemoveCircleOutline style={{ color: '#202a5a' }} />
                      </IconButton>
                    </ViewTooltip>
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                      <InputLabel htmlFor='itemNumber'>Item Number</InputLabel>
                      <OutlinedInput
                        type='number'
                        id='itemNumber'
                        value={String(itemNumber).padStart(6, '0')}
                        onChange={(e) => setItemNumber(e.target.value)}
                        startAdornment={<InputAdornment position="start">{newCode + '-'}</InputAdornment>}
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
                    {
                      user.data.role === 'CEO' ?
                        <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                          <InputLabel htmlFor='itemCostPrice'>Cost Unit Price</InputLabel>
                          <OutlinedInput
                            id='itemCostPrice'
                            name='itemCostPrice'
                            type='number'
                            value={itemCostPrice}
                            label='Cost Unit Price'
                            onChange={(e) => setItemCostPrice(e.target.value)}
                            startAdornment={<InputAdornment position='start'>$</InputAdornment>}
                          />
                        </FormControl> : null
                    }

                  </Grid>
                  <Grid item xs={6}>
                    {
                      user.data.role === 'CEO' ?
                        <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                          <InputLabel htmlFor='itemSellingPrice'>Selling Unit Price</InputLabel>
                          <OutlinedInput
                            id='itemSellingPrice'
                            name='itemSellingPrice'
                            type='number'
                            value={itemSellingPrice}
                            label='Selling Unit Price'
                            onChange={(e) => setItemSellingPrice(e.target.value)}
                            startAdornment={<InputAdornment position='start'>$</InputAdornment>}
                          />
                        </FormControl> : ''
                    }

                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      id='itemDescription'
                      name='itemDescription'
                      multiline
                      value={itemDescription}
                      rows={4}
                      label='Item Description'
                      onChange={(e) => setItemDescription(e.target.value)}
                      sx={{ width: '50%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button>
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
              <Typography>Do you want to stop updating Item ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop updating without saving, all your changes will be lost</span></p>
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
        open={open1}
        onClose={handleCloseUpdate}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseUpdate} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Reason Of Updating
          </Typography>
          <form onSubmit={handleSubmitEdit}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id='reason'
                  name='reason'
                  multiline
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  label='Comments'
                  sx={{ width: '100%', backgroundColor: 'white' }}
                />
              </Grid>
              <br />
              <Grid item xs={12}>
                <button type='submit' className='btnCustomer' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>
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
                <button type='button' onClick={handleClose} className='btnCustomer'>
                  Close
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

export default ItemFormUpdate
