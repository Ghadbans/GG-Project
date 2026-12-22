import React, { useEffect, useMemo, useState } from 'react';
import './view.css';
import SideMaintenanceMenu from '../component/SideMaintenanceMenu';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import './PageView/Chartview.css'
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { NavLink, json, useNavigate } from 'react-router-dom';
import { Table, Modal, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Box, Autocomplete, TextField, Backdrop, Grid, Card, CardContent, CardMedia, Pagination, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { ENDPOINT_URL } from '../apiConfig';
import { normalizeImageDataUrl } from '../utils/formatUtils';
import { canUseItemImageSearch } from '../utils/permissionUtils';
import CatalogImageSearchControl from '../component/CatalogImageSearchControl';
import { Close } from '@mui/icons-material';
import { Add, MailOutline } from '@mui/icons-material';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Logout from '../component/NetworkLogoutIcon';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';
import { isNativeMobile, useIsMobile } from '../utils/isMobile';
import MobileCardList from '../component/MobileCardList';

import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const DeleteTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'red',
    color: 'white',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));

const EditTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'gray',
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
function PointOfSale() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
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
          dispatch(setUser({ userName: Name, role: Role, id: res.data.data._id }));
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      } else {
        navigate('/');
      }
    }
    fetchUser()
  }, [dispatch]);

  const [grantAccess, setGrantAccess] = useState([]);
  const [grantAccessDoc, setGrantAccessDoc] = useState(null);
  const [imageSearchResult, setImageSearchResult] = useState(null);
  useEffect(() => {
    const fetchNumber = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const matched = res.data?.data?.find(
          (row) => row.userID === user?.data?.id || (row.employeeName || '').trim().toLowerCase() === (user?.data?.userName || '').trim().toLowerCase()
        );
        if (matched) {
          setGrantAccessDoc(matched);
          setGrantAccess(Array.isArray(matched.modules) ? matched.modules : []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchNumber()
  }, [user])
  const allowImageSearch = canUseItemImageSearch(user?.data || user, grantAccessDoc);
  const customerInfoC = grantAccess.filter((row) => row.moduleName === "Customer" && row.access.createM === true);
  const customerInfoV = grantAccess.filter((row) => row.moduleName === "Customer" && row.access.viewM === true);
  const customerInfoU = grantAccess.filter((row) => row.moduleName === "Customer" && row.access.editM === true);
  const customerInfoD = grantAccess.filter((row) => row.moduleName === "Customer" && row.access.deleteM === true);
  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [open1, setOpen1] = React.useState(true);
  const toggleDrawer = () => {
    setOpen1(!open1);
  };
  const category = [
    { name: "HA" },
    { name: "ELECTRICITY" },
    { name: "SOLAR SYSTEM" },
    { name: "IT" },
    { name: "PLUMBING" },
    { name: "ELECTRONIC" },
    { name: "FENCE ELECTRIC" },
    { name: "ACCESSORY" },
    { name: "WELDING" },
    { name: "GENERATOR" },
    { name: "TOOLS" },
    { name: "WELDING" },
    { name: "CONSTRUCTION" },
    { name: "OTHERS" },
  ]
  const [item, SetItems] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);
  const [totalPages, setTotalPages] = useState(0);
  const [loadingData, setLoadingData] = useState(true);
  const [rate, setRate] = useState(0);

  const apiUrl = `${ENDPOINT_URL}/item`;

  const fetchItem = async () => {
    try {
      const resRate = await axios.get(`${ENDPOINT_URL}/rate`)
      resRate.data.data.map((row) => setRate(row.rate))
      const res = await axios.get(`${ENDPOINT_URL}/item-shop?page=${page}&limit=60&typeItem=Goods&search=${encodeURIComponent(debouncedSearch)}`)
      setTotalPages(res.data.totalPages)
      SetItems(res.data.items.filter((row) => row.typeItem === "Goods"))
      setLoadingData(false)
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false)
    }
  }

  useEffect(() => {
    fetchItem()
  }, [page, debouncedSearch])

  const handleRefreshSearch = () => {
    setImageSearchResult(null);
    fetchItem();
  };

  const handlePageChange = (e, newPage) => {
    setPage(newPage);
  }
  const handleSearchChange = (e) => {
    setImageSearchResult(null);
    setSearch(e.target.value);
    setPage(1)
  }
  const displayedItems = imageSearchResult ? imageSearchResult.matches : item;
  const [categoryValue, setCategoryValue] = useState('');

  const handleCategory = (category) => {
    setCategoryValue(category)
  }

  const [selectedItem, setSelectedItem] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const handleOpenModal = (idInfo) => {
    setSelectedItem(displayedItems.filter((row) => row._id === idInfo)[0]);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedItem(null);
  };

  const [cart, setCart] = useState([]);
  const [openCart, setOpenCart] = useState(false);
  const handleAddToCart = (item) => {
    setCart([...cart, item]);
  };

  const handleOpenCart = () => {
    setOpenCart(true);
  };

  const handleCloseCart = () => {
    setOpenCart(false);
  };

  const handleRemoveFromCart = (itemId) => {
    setCart(cart.filter(item => item._id !== itemId));
  };

  const handleCheckout = () => {
    navigate('/ShopPosForm', { state: { cart } });
    setOpenCart(false);
  };

  if (isMobile) {
    return loadingData ? (
      <div style={{ position: 'relative', top: '120px', textAlign: 'center' }}>
        <Loader />
      </div>
    ) : (
      <Box sx={{ width: '100%', py: 1 }}>
        {allowImageSearch && (
          <Box sx={{ px: 1.5, pb: 1, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <CatalogImageSearchControl
              allowed={allowImageSearch}
              source="parts-catalog"
              activeLabel={imageSearchResult?.detectedLabel || ''}
              activeCount={imageSearchResult?.matches?.length || 0}
              onMatchesFound={(res) => setImageSearchResult(res)}
              onClearMatches={() => setImageSearchResult(null)}
            />
          </Box>
        )}
        <MobileCardList
          type="tech_store"
          data={displayedItems}
          searchPlaceholder="Search technician catalog by name, code, brand..."
          searchValue={search}
          onSearchChange={(val) => {
            setImageSearchResult(null);
            setSearch(val);
          }}
          totalCount={displayedItems.length}
        />
      </Box>
    );
  }

  return (
    <div>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="absolute" open={open1} sx={{ backgroundColor: '#30368a' }}>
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
                ...(open1 && { display: 'none' }),
              }}
            >
              <MenuIcon />
            </IconButton>
            <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
                  Store Item Display
                </Typography>
            
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
            <IconButton color="inherit" onClick={handleLogout}>
              <Logout style={{ color: 'white' }} />
            </IconButton>

          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={open1} onMouseEnter={() => setOpen1(true)} onMouseLeave={() => setOpen1(false)}>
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
            <SideMaintenanceMenu />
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
          <Container maxWidth="none" sx={{ mt: 2 }}>
            {
              loadingData ? (
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              ) : isNativeMobile() ? (
                  <MobileCardList
                    type="tech_store"
                    data={item}
                    searchPlaceholder="Search technician catalog by name, code, brand..."
                    searchValue={search}
                    onSearchChange={setSearch}
                    totalCount={item.length}
                  />
                ) : (
                <div>
                  <Grid container spacing={2} component={Paper} sx={{ marginTop: '10px' }}>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <TextField
                          label="Search"
                          variant='outlined'
                          value={search}
                          onChange={handleSearchChange}
                        />
                        <CatalogImageSearchControl
                          allowed={allowImageSearch}
                          source="parts-catalog"
                          activeLabel={imageSearchResult?.detectedLabel || ''}
                          activeCount={imageSearchResult?.matches?.length || 0}
                          onMatchesFound={(res) => setImageSearchResult(res)}
                          onClearMatches={() => setImageSearchResult(null)}
                        />
                        <button onClick={handleRefreshSearch} className='btnCustomer2'>Refresh Search</button>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <div style={{ height: '540px', overflow: 'hidden', overflowY: 'scroll', padding: '10px' }}>
                        <Grid container spacing={2}>
                          {displayedItems?.map((row) => (
                            <Grid item xs={4} key={row._id}>
                              <Card>
                                <CardMedia
                                  component="img"
                                  image={normalizeImageDataUrl(row.data, row.contentType) || ''}
                                  sx={{ height: '200px', cursor: 'pointer', objectFit: 'contain', backgroundColor: '#f8fafc' }}
                                  onClick={() => handleOpenModal(row._id)}
                                />
                                <CardContent>
                                  <Typography variant="h6" component="div" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>
                                      {user?.data?.userName === 'GG' || String(user?.data?.role || '').toUpperCase() !== 'TECHNICIAN'
                                        ? (<><span data-prefix>FC </span>{((row.itemSellingPrice || 0) * rate)?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {(row.itemSellingPrice || 0)?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</>)
                                        : (<span style={{ fontSize: '13px', fontWeight: 700, color: (parseFloat(row.itemQuantity) || 0) > 0 ? '#15803d' : '#dc2626' }}>{(parseFloat(row.itemQuantity) || 0) > 0 ? 'In Stock' : 'Out of Stock'}</span>)}
                                    </span>
                                    <span>{(row.itemUpc?.newCode || '') + '-0' + (row.itemUpc?.itemNumber || '')}</span>
                                  </Typography>
                                  <Typography variant="h6" component="div" style={{ display: 'flex', justifyContent: 'space-between' }}><span>{(row.itemName || '').toUpperCase()}</span></Typography>
                                  <Typography variant="body2" color="text.secondary">Brand: {(row.itemBrand || '').toUpperCase()} | Dimension: {row.itemDimension || ''} | weight: {row.itemWeight || row.weight || ''}</Typography>
                                  <Typography variant="body2" color="text.secondary">Description:{(row.itemDescription || '').toUpperCase()}</Typography>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                                    {row.itemQuantity > 0 ? (
                                      <div></div>
                                    ) : <div></div>}
                                    <Typography variant="body2" color="text.secondary">Stock: {row.itemQuantity}</Typography>
                                  </div>
                                </CardContent>
                              </Card>
                            </Grid>
                          ))
                          } </Grid>

                      </div>
                      <div style={{ width: '100%', justifyContent: 'center', textAlign: 'center', padding: '5px' }}>
                        <Pagination
                          count={totalPages}
                          page={page}
                          onChange={handlePageChange}
                          color='primary'
                        />
                      </div>

                    </Grid>
                  </Grid>
                </div>
              )
            }


          </Container>
        </Box>
      </Box>
      {selectedItem && (
        <Dialog disableEnforceFocus disableRestoreFocus open={openModal} onClose={handleCloseModal}>
          <DialogTitle>{(selectedItem.itemName || '').toUpperCase()}</DialogTitle>
          <DialogContent>
            <Box display="flex" justifyContent="center" alignItems="center">
              <CardMedia
                component="img"
                image={normalizeImageDataUrl(selectedItem.data, selectedItem.contentType) || ''}
                sx={{ height: '100%', width: '80%', marginBottom: '20px', objectFit: 'contain' }}
              />
            </Box>
            {(user?.data?.userName === 'GG' || String(user?.data?.role || '').toUpperCase() !== 'TECHNICIAN') && (
              <Typography variant="h6">
                Price: FC {((selectedItem.itemSellingPrice || 0) * rate)?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {(selectedItem.itemSellingPrice || 0)?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary">
              Brand: {(selectedItem.itemBrand || '').toUpperCase()} | Dimension: {selectedItem.itemDimension || ''} | Unit: {(selectedItem.unit || 'PCS').toUpperCase()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Description: {(selectedItem.itemDescription || '').toUpperCase()}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseModal} color="primary">
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
      <Dialog disableEnforceFocus disableRestoreFocus open={openCart} onClose={handleCloseCart}>
        <DialogTitle>Shopping Cart</DialogTitle>
        <DialogContent>
          {cart.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Your cart is empty.
            </Typography>
          ) : (
            cart.map((item) => (
              <Box key={item._id} display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="body2" color="text.secondary">
                  {item.itemName.toUpperCase()} - FC {(item.itemSellingPrice * rate)?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {item.itemSellingPrice?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
                </Typography>
                <Button variant="contained" color="secondary" onClick={() => handleRemoveFromCart(item._id)}>
                  Remove
                </Button>
              </Box>
            ))
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCart} color="primary">
            Close
          </Button>
          <Button onClick={handleCheckout} color="primary" disabled={cart.length === 0}>
            Checkout
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default PointOfSale
