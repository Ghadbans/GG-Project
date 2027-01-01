import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';
import React, { useEffect, useState, useRef } from 'react'
import SideMaintenance from '../../../component/SideMaintenance';
import '../../view.css'
import '../Chartview.css'
import '../InvoiceView/AdminView.css'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import {   Collapse, MenuItem, Grid, IconButton, Table, TableBody, TableCell, TableRow, TableHead, Paper, TableContainer, TextField, FormControl, InputLabel, Select, Typography, Autocomplete, styled, Modal, Backdrop, Fade, Box, OutlinedInput, InputAdornment, Checkbox, LinearProgress, Stepper, Step, StepLabel, Button, Accordion, AccordionSummary, AccordionDetails, Tabs, Tab, Menu, Divider  } from '@mui/material'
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
import axios from 'axios'
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import { ENDPOINT_URL } from '../../../apiConfig';
import Image from '../../../img/images.png'
import EditIcon from '@mui/icons-material/Edit';
import IosShareIcon from '@mui/icons-material/IosShare';
import LocalPrintshopIcon from '@mui/icons-material/LocalPrintshop';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import SendIcon from '@mui/icons-material/Send';
import dayjs from 'dayjs';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import ReactToPrint, { useReactToPrint } from 'react-to-print';
import Loader from '../../../component/Loader';
import Close from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { EmailOutlined } from '@mui/icons-material';
import Phone from '@mui/icons-material/Phone';
import WebIcon from '@mui/icons-material/Web';
import Email from '@mui/icons-material/Email';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';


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
const PrintTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'white',
    color: 'black',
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
function PurchaseOrderInfoView() {
  let { id } = useParams();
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
  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  }
  const [purchase, setPurchase] = useState([])
  const [loadingData, setLoadingData] = useState(true);
  const [item, SetItems] = useState([])
  useEffect(() => {
    const fetchData = async () => {
      try {
        const selectedBranch = localStorage.getItem('selectedBranch') || 'HQ';
        const branchParam = selectedBranch ? `?branchId=${encodeURIComponent(selectedBranch)}` : '';
        const res = await axios.get(`${ENDPOINT_URL}/purchaseOrder${branchParam}`)
        const sortedList = (res.data?.data || []).sort((a, b) => (b.outNumber || 0) - (a.outNumber || 0));
        setPurchase(sortedList);
        const resItem = await axios.get(`${ENDPOINT_URL}/item`)
        SetItems(resItem.data.data)
        setLoadingData(false)
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoadingData(false)
      }
    }
    fetchData()
  }, [])
  const [purchaseNumber, setPurchaseNumber] = useState(0);
  const [filteredPurchase, setFilteredPurchase] = useState([])
  useEffect(() => {
    const fetchDataRelated = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-purchaseOrder/${id}`)
        setPurchaseNumber(Number(res.data?.data?.outNumber || res.data?.outNumber || 0));
        setFilteredPurchase(res.data.data.itemsQtyArray);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchDataRelated()
  }, [id])
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const componentRef = useRef();
  const componentRef2 = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: 'PO-' + String(purchaseNumber).padStart(6, '0'),
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { html, body { height: 100% !important; margin: 0 !important; padding: 0 !important; background: #fff !important; } .po-print-full-page { min-height: 268mm !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; box-sizing: border-box !important; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });
  const handlePrint2 = useReactToPrint({
    content: () => componentRef2.current,
    documentTitle: 'PO-' + String(purchaseNumber).padStart(6, '0'),
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { html, body { height: 100% !important; margin: 0 !important; padding: 0 !important; background: #fff !important; } .po-print-full-page { min-height: 268mm !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; box-sizing: border-box !important; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });
  const handleOpenPrint = () => {
    handlePrint()
    setAnchorEl(null);
  };
  const handleOpenPrint2 = () => {
    handlePrint2()
    setAnchorEl(null);
  };
  const [show, setShow] = useState(1);
  const handleShow = (e) => {
    setShow(e);
  }
  {/** Comments starts */ }
  const [show1, setShow1] = useState(1);
  const handleShow1 = (e) => {
    setShow1(e);
    setAnchorEl(null);
  }
  const [reason, setReason] = useState("");
  const [Comments1, setComments] = useState([]);
  const [notification, setNotification] = useState([]);
  useEffect(() => {
    const fetchComment = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/comment`)
        const resp = res.data?.data?.filter((row) => row.CommentInfo.idInfo === id)
        setComments(resp)
        const safeId = id && id !== 'null' && id !== 'undefined' ? id : '';
        const resNotification = safeId
          ? await axios.get(`${ENDPOINT_URL}/notification?idInfo=${encodeURIComponent(safeId)}`)
          : { data: { data: [] } };
        setNotification(Array.isArray(resNotification.data?.data) ? resNotification.data.data : [])
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchComment()
  }, [id])

  const CommentInfo =
  {
    idInfo: id,
    person: user.data.userName,
    reason
  }
  {/** Loading Start */ }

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
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  {/** Loading End */ }
  const dateComment = dayjs(Date.now());

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    const data = {
      CommentInfo,
      dateComment
    };
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-comment/`, data)
      if (res) {
        setReason("");
        handleOpen();
        const newData = res.data.data
        setComments([newData, ...Comments1])
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  }
  {/** Comments end */ }
  const [showRef, setShowRef] = useState(1)
  const handleShowRef = (e) => {
    setShowRef(e);
    setAnchorEl(null);
  }

  const [value, setValue] = useState(0);
  const [value2, setValue2] = useState(0);
  useEffect(() => {
    const selectedIndex = purchase.findIndex(row => row._id === id);
    if (selectedIndex !== -1) {
      setValue(selectedIndex)
    }
  }, [purchase, id])
  const handleChange = (e, newValue) => {
    setValue(newValue)
  }
  const handleChange2 = (e, newValue) => {
    setValue2(newValue)
  }

  const [search, setSearch] = useState('');
  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
  }
  const [search2, setSearch2] = useState('');
  const handleSearch2 = (e) => {
    const value = e.target.value
    setSearch2(value)
  }
  const newArray = search !== '' ? purchase.filter((row) => {
    const q = search.toLowerCase();
    const poStr = 'po-' + String(row.outNumber).padStart(6, '0').toLowerCase();
    const poNum = String(row.outNumber || '');
    return (
      poStr.includes(q) ||
      poNum.includes(q) ||
      (row.manufacturer && row.manufacturer.toLowerCase().includes(q)) ||
      (row.manufacturerNumber && String(row.manufacturerNumber).toLowerCase().includes(q)) ||
      (row.description && row.description.toLowerCase().includes(q)) ||
      (row.reason && row.reason.toLowerCase().includes(q)) ||
      (row.reference && row.reference.referenceName && row.reference.referenceName.toLowerCase().includes(q)) ||
      (row.itemsQtyArray && row.itemsQtyArray.some((Item) => 
        (Item.itemName && (typeof Item.itemName === 'object' ? (Item.itemName.itemName || Item.itemName.itemDescription || '') : Item.itemName).toLowerCase().includes(q)) ||
        (Item.itemBrand && Item.itemBrand.toLowerCase().includes(q)) ||
        (Item.itemDescription && Item.itemDescription.toLowerCase().includes(q)) ||
        (Item.newDescription && Item.newDescription.toLowerCase().includes(q))
      ))
    );
  }) : purchase

  const newArray2 = search2 !== '' ? filteredPurchase.filter((Item) => {
    const q = search2.toLowerCase();
    return (
      (Item.itemName && (typeof Item.itemName === 'object' ? (Item.itemName.itemName || Item.itemName.itemDescription || '') : Item.itemName).toLowerCase().includes(q)) ||
      (Item.itemBrand && Item.itemBrand.toLowerCase().includes(q)) ||
      (Item.itemDescription && Item.itemDescription.toLowerCase().includes(q)) ||
      (Item.newDescription && Item.newDescription.toLowerCase().includes(q))
    );
  }) : filteredPurchase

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
              Purchase Order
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
            <SideMaintenance />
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
          <Container maxWidth="none" sx={{ mt: 2 }} >
            {
              loadingData ? <div >
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div >
                  <Grid container spacing={2} >
                    {show1 === 1 ?
                      <Grid item xs={3}>
                        {show === 1 ? (
                          <div className='itemInfoContainer'>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', padding: '5px', alignItems: 'center' }}>
                                <Checkbox />
                                <Typography variant='h6'>All Purchase</Typography>
                              </div>
                              <div style={{ padding: '20px' }}>
                                <p className='btnCustomer1' onClick={() => handleShow(2)}>Filter</p>
                              </div>
                            </div>
                            <div style={{ height: 'calc(100vh - 170px)', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                              <Tabs
                                value={value}
                                onChange={handleChange}
                                orientation="vertical"
                                sx={{
                                  '& .MuiTabs-indicator': {
                                    backgroundColor: 'white',
                                    height: '0px'
                                  }
                                }}
                              >
                                {purchase?.map((row, index) => (
                                  <Tab
                                    key={index}
                                    label={'PO-' + String(row.outNumber).padStart(6, '0')}
                                    component={Link}
                                    to={`/PurchaseOrderInfoView/${row._id}`}
                                    sx={{
                                      '&.Mui-selected': {
                                        color: 'white',
                                        backgroundColor: '#30368a',
                                        borderRadius: '10px'
                                      }
                                    }}
                                  />
                                ))}
                              </Tabs>
                            </div>
                          </div>) : ''
                        }

                        {show === 2 ?
                          (<div className='itemInfoContainer'>
                            <Grid container style={{ alignItems: 'center', padding: '10px' }} spacing={3}>
                              <Grid item xs={10}>
                                <TextField
                                  label='search'
                                  id='search'
                                  value={search}
                                  variant="standard"
                                  onChange={handleSearch}
                                />
                              </Grid>
                              <Grid item xs={2}>
                                <ViewTooltip title="Close" placement='bottom'>
                                  <IconButton onClick={() => handleShow(1)} style={{ position: 'relative', float: 'right' }}>
                                    <Close style={{ color: '#30368a' }} />
                                  </IconButton>
                                </ViewTooltip>
                              </Grid>
                            </Grid>

                            <div style={{ height: 'calc(100vh - 125px)', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                              <Tabs
                                value={value2}
                                onChange={handleChange2}
                                orientation="vertical"
                                sx={{
                                  '& .MuiTabs-indicator': {
                                    backgroundColor: '#30368a'
                                  }
                                }}
                              >
                                {newArray?.map((row, index) => (
                                  <Tab
                                    key={index}
                                    label={'PO-' + String(row.outNumber).padStart(6, '0')}
                                    component={Link}
                                    to={`/PurchaseOrderInfoView/${row._id}`}
                                    sx={{
                                      '&.Mui-selected': {
                                        color: '#30368a'
                                      }
                                    }}
                                  />
                                ))}
                              </Tabs>
                            </div>
                          </div>)
                          : ''
                        }
                      </Grid> : null}
                    <Grid item xs={9}>
                      <div className='itemInfoContainer2'>
                        <div style={{ width: '100%', background: 'white' }}>
                          {purchase?.filter(row => row._id === id)?.map((row) => (
                            <div key={row._id}>
                              <header style={{ display: 'block', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                                  <section style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <Typography sx={{ fontWeight: 'bold', fontSize: '20px' }}>PO-{String(row.outNumber).padStart(6, '0')} {row.IpRelated && (<span> Reference: IP-{String(row.IpRelated.number).padStart(6, '0')}</span>)}</Typography>
                                    {(() => {
                                      const isDraftAiPo = String(row.status || '').trim().toLowerCase() === 'draft' && Boolean(row.Create?.actorAgentId);
                                      const agentRaw = String(row.Create?.actorAgentId || 'shanghai-supply').trim();
                                      const agentLabel = `${agentRaw.split(/[-_\s]+/)[0].toUpperCase()} (AI Agent)`;
                                      const flagged = Array.isArray(row.itemsQtyArray)
                                        ? row.itemsQtyArray.filter((it) => it && it.priceVarianceAlert === true)
                                        : [];
                                      const maxJump = flagged.reduce((mx, it) => Math.max(mx, Number(it.priceVariancePct) || 0), 0);
                                      return (
                                        <>
                                          {isDraftAiPo && (
                                            <Tooltip title={`Draft PO created by ${agentLabel} — requires CEO/Admin approval`}>
                                              <span style={{
                                                padding: '3px 9px',
                                                borderRadius: '10px',
                                                background: '#dbeafe',
                                                color: '#1e3a8a',
                                                border: '1px solid #93c5fd',
                                                fontSize: '11.5px',
                                                fontWeight: 800,
                                              }}>
                                                Draft AI PO
                                              </span>
                                            </Tooltip>
                                          )}
                                          {maxJump > 10 && (
                                            <Tooltip title={`Supplier price jump detected (+${maxJump.toFixed(1)}% vs historical itemCostPrice)`}>
                                              <span style={{
                                                padding: '3px 9px',
                                                borderRadius: '10px',
                                                background: '#fee2e2',
                                                color: '#b91c1c',
                                                border: '1px solid #fca5a5',
                                                fontSize: '11.5px',
                                                fontWeight: 800,
                                              }}>
                                                +{Math.round(maxJump)}% Price Jump
                                              </span>
                                            </Tooltip>
                                          )}
                                        </>
                                      );
                                    })()}
                                  </section>
                                  <section style={{ display: 'flex', alignItems: 'center' }}>
                                    <Button
                                      variant="contained"
                                      disableElevation
                                      onClick={handleOpenPrint}
                                      startIcon={<LocalPrintshopIcon />}
                                      sx={{
                                        bgcolor: '#30368a',
                                        fontWeight: 'bold',
                                        textTransform: 'none',
                                        mr: 1,
                                        '&:hover': {
                                          bgcolor: '#1e2460',
                                        }
                                      }}
                                    >
                                      Print
                                    </Button>
                                    <Button
                                      aria-controls={open ? 'demo-customized-menu' : undefined}
                                      aria-haspopup="true"
                                      aria-expanded={open ? 'true' : undefined}
                                      variant="contained"
                                      disableElevation
                                      onClick={handleClick}
                                      endIcon={<KeyboardArrowDownIcon />}
                                      sx={{
                                        bgcolor: 'gray', '&:hover': {
                                          color: 'gray',
                                          bgcolor: 'white',
                                          border: '1px solid gray',
                                        }
                                      }}
                                    >
                                      Options
                                    </Button>
                                    <Menu
                                      id="demo-customized-menu"
                                      MenuListProps={{
                                        'aria-labelledby': 'demo-customized-button',
                                      }}
                                      anchorEl={anchorEl}
                                      open={open}
                                      onClose={handleCloseMenu}
                                      TransitionComponent={Fade}
                                    >
                                      <MenuItem >
                                        <NavLink to={`/PurchaseUpdateOrder/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                          <EditIcon />
                                          <Typography>Edit</Typography>
                                        </NavLink>
                                      </MenuItem>
                                      <MenuItem onClick={handleOpenPrint} sx={{ display: 'flex', gap: '20px', color: 'gray' }}>
                                        <LocalPrintshopIcon />
                                        <span>Print Supplier Order (Qty Only / No Prices)</span>
                                      </MenuItem>
                                      <MenuItem onClick={handleOpenPrint2} sx={{ display: 'flex', gap: '20px', color: 'gray' }}>
                                        <LocalPrintshopIcon />
                                        <span>Print Full Order (With Prices & Totals)</span>
                                      </MenuItem>
                                      <Divider />
                                      <MenuItem onClick={() => handleShow1(2)}> <span style={{ color: 'gray' }}>Comments</span> </MenuItem>
                                      <MenuItem onClick={() => handleShow1(3)}> <span style={{ color: 'gray' }}>History</span></MenuItem>
                                      <Divider />
                                      <MenuItem>
                                        {row.Converted && row.Converted === true ? <span>Converted</span> :
                                          <NavLink to={`/ConvertPoToIP/${row._id}`} className='LinkName'>
                                            <span>
                                              Convert to Item Purchase
                                            </span>
                                          </NavLink>}
                                      </MenuItem>
                                    </Menu>
                                  </section>
                                </div>
                              </header>
                              <hr />
                              <div style={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto', width: '100%', background: 'white' }}>
                                <Box hidden >
                                  <div ref={componentRef} className='invoicedetails po-print-full-page' style={{ minHeight: '268mm', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box', background: '#fff' }}>
                                    <div>
                                      <div className='invoiceTest' style={{ height: 'auto', minHeight: '85px', borderBottom: '1.5px solid #1e3a8a', paddingBottom: '8px', marginBottom: '8px' }}>
                                        <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : ""} />
                                      </div>
                                      <p className='invoicehr' style={{ fontSize: '14px', margin: '6px 0 14px' }}>Purchase Order</p>
                                      <div className='content' style={{ marginBottom: '20px', position: 'relative' }}>
                                        <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                                          <address style={{ position: 'relative', lineHeight: 1.35, width: '60%', margin: 0 }}>
                                            <p style={{ margin: 0 }}>
                                              <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                                For
                                              </span>
                                              <br />
                                              <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#1e293b' }}>
                                                {row.reference !== undefined && row.reference !== null ? row.reference.referenceName + ' ' + row.description : row.description}
                                              </span>
                                            </p>
                                          </address>

                                          <table style={{ minWidth: "220px", width: "38%", fontSize: "11px", borderCollapse: "collapse", marginLeft: "auto", marginBottom: "10px" }}>
                                            <tbody>
                                              <tr>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155", width: "45%" }}>Order #</td>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "right", fontWeight: "bold", padding: "2px 4px", width: "55%" }}>PO-{String(row.outNumber).padStart(6, "0")}</td>
                                              </tr>
                                              <tr>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Date</td>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{dayjs(row.itemOutDate).format("DD/MM/YYYY")}</td>
                                              </tr>
                                              {row.manufacturer ? (
                                                <tr>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Manufacturer</td>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.manufacturer}</td>
                                                </tr>
                                              ) : null}
                                              {row.manufacturerNumber ? (
                                                <tr>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Reference</td>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.manufacturerNumber}</td>
                                                </tr>
                                              ) : null}
                                              {row.reason ? (
                                                <tr>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Subject</td>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.reason}</td>
                                                </tr>
                                              ) : null}
                                            </tbody>
                                          </table>
                                        </section>
                                        <section style={{}}>
                                          <table className="secondTable" style={{ width: "100%", fontSize: "11px", border: "1px solid #cbd5e1", borderCollapse: "collapse" }}>
                                            <thead>
                                              <tr style={{ backgroundColor: "#f1f5f9" }}>
                                                <th style={{ width: "5%", border: "1px solid #cbd5e1", padding: "7px 8px", textAlign: "center" }}>#</th>
                                                <th style={{ width: "35%", border: "1px solid #cbd5e1", padding: "7px 8px", textAlign: "left" }}>Item</th>
                                                <th style={{ width: "40%", border: "1px solid #cbd5e1", padding: "7px 8px", textAlign: "left" }}>Description</th>
                                                <th style={{ width: "10%", border: "1px solid #cbd5e1", padding: "7px 8px", textAlign: "right" }}>Qty Need</th>
                                                <th style={{ width: "10%", border: "1px solid #cbd5e1", padding: "7px 8px", textAlign: "right" }}>Qty Buy</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {newArray2?.map((Item, i) => {
                                                const relatedUnit = item.find((Item1) => Item1._id === Item.itemName?._id);
                                                const isBlankRow = Boolean(Item.newDescription && String(Item.newDescription).trim() !== "" && (!Item.itemName?._id || Item.itemName?.itemName === "empty" || !Item.itemName || (typeof Item.itemName === "string" ? Item.itemName.trim() === "" : !Item.itemName.itemName)));
                                                if (isBlankRow) {
                                                  return (
                                                    <tr key={Item.idRow || i}>
                                                      <td style={{ textAlign: "center", border: "1px solid #cbd5e1", padding: "7px 8px" }}>{i + 1}</td>
                                                      <td colSpan={4} style={{ textAlign: "center", fontWeight: "bold", border: "1px solid #cbd5e1", backgroundColor: "#f8f9fa", padding: "7px 8px" }}>{Item.newDescription}</td>
                                                    </tr>
                                                  );
                                                }
                                                const itemNameStr = Item.itemName ? (typeof Item.itemName === "object" ? (Item.itemName.itemName && Item.itemName.itemName !== "empty" ? Item.itemName.itemName.toUpperCase() : "") : String(Item.itemName).toUpperCase()) : "";
                                                const itemDescStr = Item.itemDescription ? String(Item.itemDescription).toUpperCase() : "";
                                                const brandStr = relatedUnit?.itemBrand ? `(${relatedUnit.itemBrand.toUpperCase()})` : "";
                                                const unitStr = relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : "";

                                                return (
                                                  <tr key={Item.idRow || i}>
                                                    <td style={{ textAlign: "center", border: "1px solid #cbd5e1", padding: "7px 8px" }}>{i + 1}</td>
                                                    <td style={{ textAlign: "left", border: "1px solid #cbd5e1", padding: "7px 8px" }}>
                                                      <span style={{ fontWeight: "600" }}>{itemNameStr}</span>
                                                    </td>
                                                    <td style={{ textAlign: "left", border: "1px solid #cbd5e1", padding: "7px 8px" }}>
                                                      <span>{itemDescStr} {brandStr}</span>
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "7px 8px" }}>
                                                      {Item.itemQty} {unitStr}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "7px 8px", fontWeight: "bold" }}>
                                                      {Item.qtyBuy} {unitStr}
                                                    </td>
                                                  </tr>
                                                );
                                              })}
                                            </tbody>
                                          </table>
                                        </section>
                                      </div>
                                    </div>

                                    {/* Bottom area: Signatures + Corporate PrintFooter pinned to bottom of A4 page */}
                                    <div style={{ marginTop: 'auto', paddingTop: '25px', pageBreakInside: 'avoid' }}>
                                      <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px', padding: '0 10px', pageBreakInside: 'avoid' }}>
                                        <div style={{ textAlign: 'left' }}>
                                          <p style={{ fontWeight: 'bold', margin: '0 0 2px', fontSize: '11px', color: '#1e293b' }}>Authorized By:</p>
                                          <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>GLOBAL GATE SARL - Purchasing</p>
                                          <div style={{ marginTop: '40px', borderBottom: '1px solid #94a3b8', width: '220px' }}></div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                          <p style={{ fontWeight: 'bold', margin: '0 0 2px', fontSize: '11px', color: '#1e293b' }}>Supplier Acknowledgment & Receipt:</p>
                                          <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>Name, Signature & Date</p>
                                          <div style={{ marginTop: '40px', borderBottom: '1px solid #94a3b8', width: '220px', marginLeft: 'auto' }}></div>
                                        </div>
                                      </section>
                                      <PrintFooter branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
                                    </div>
                                  </div>
                                </Box>
                                <Box hidden >
                                  <div ref={componentRef2} className='invoicedetails po-print-full-page' style={{ minHeight: '268mm', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box', background: '#fff' }}>
                                    <div>
                                      <div className='invoiceTest' style={{ height: 'auto', minHeight: '85px', borderBottom: '1.5px solid #1e3a8a', paddingBottom: '8px', marginBottom: '8px' }}>
                                        <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : ""} />
                                      </div>
                                      <p className='invoicehr' style={{ fontSize: '14px', margin: '6px 0 14px' }}>Purchase Order</p>
                                      <div className='content' style={{ marginBottom: '20px', position: 'relative' }}>
                                        <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                                          <address style={{ position: 'relative', lineHeight: 1.35, width: '60%', margin: 0 }}>
                                            <p style={{ margin: 0 }}>
                                              <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                                For
                                              </span>
                                              <br />
                                              <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#1e293b' }}>
                                                {row.reference !== undefined && row.reference !== null ? row.reference.referenceName + ' ' + row.description : row.description}
                                              </span>
                                            </p>
                                          </address>

                                          <table style={{ minWidth: "220px", width: "38%", fontSize: "11px", borderCollapse: "collapse", marginLeft: "auto", marginBottom: "10px" }}>
                                            <tbody>
                                              <tr>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155", width: "45%" }}>Order #</td>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "right", fontWeight: "bold", padding: "2px 4px", width: "55%" }}>PO-{String(row.outNumber).padStart(6, "0")}</td>
                                              </tr>
                                              <tr>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Date</td>
                                                <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{dayjs(row.itemOutDate).format("DD/MM/YYYY")}</td>
                                              </tr>
                                              {row.manufacturer ? (
                                                <tr>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Manufacturer</td>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.manufacturer}</td>
                                                </tr>
                                              ) : null}
                                              {row.manufacturerNumber ? (
                                                <tr>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Reference</td>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.manufacturerNumber}</td>
                                                </tr>
                                              ) : null}
                                              {row.reason ? (
                                                <tr>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Subject</td>
                                                  <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.reason}</td>
                                                </tr>
                                              ) : null}
                                            </tbody>
                                          </table>
                                        </section>
                                        <section style={{}}>
                                          <table className="secondTable" style={{ width: "100%", fontSize: "10px", border: "1px solid #cbd5e1", borderCollapse: "collapse" }}>
                                            <thead>
                                              <tr style={{ backgroundColor: "#f1f5f9" }}>
                                                <th style={{ width: "4%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "center" }}>#</th>
                                                <th style={{ width: "24%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "left" }}>Item</th>
                                                <th style={{ width: "8%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "right" }}>Qty Need</th>
                                                <th style={{ width: "8%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "right" }}>Qty Buy</th>
                                                <th style={{ width: "11%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "right" }}>Price($)</th>
                                                <th style={{ width: "13%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "right" }}>Amount Paid(FC)</th>
                                                <th style={{ width: "8%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "right" }}>Rate</th>
                                                <th style={{ width: "11%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "right" }}>Amount Paid($)</th>
                                                <th style={{ width: "13%", border: "1px solid #cbd5e1", padding: "6px 4px", textAlign: "right" }}>Total($)</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {newArray2?.map((Item, i) => {
                                                const relatedUnit = item.find((Item1) => Item1._id === Item.itemName?._id);
                                                const isBlankRow = Boolean(Item.newDescription && String(Item.newDescription).trim() !== "" && (!Item.itemName?._id || Item.itemName?.itemName === "empty" || !Item.itemName || (typeof Item.itemName === "string" ? Item.itemName.trim() === "" : !Item.itemName.itemName)));
                                                if (isBlankRow) {
                                                  return (
                                                    <tr key={Item.idRow || i}>
                                                      <td style={{ textAlign: "center", border: "1px solid #cbd5e1", padding: "5px 4px" }}>{i + 1}</td>
                                                      <td colSpan={8} style={{ textAlign: "center", fontWeight: "bold", border: "1px solid #cbd5e1", backgroundColor: "#f8f9fa", padding: "5px 4px" }}>{Item.newDescription}</td>
                                                    </tr>
                                                  );
                                                }
                                                const itemNameStr = Item.itemName ? (typeof Item.itemName === "object" ? (Item.itemName.itemName && Item.itemName.itemName !== "empty" ? Item.itemName.itemName.toUpperCase() : "") : String(Item.itemName).toUpperCase()) : "";
                                                const itemDescStr = Item.itemDescription ? String(Item.itemDescription).toUpperCase() : "";
                                                const brandStr = relatedUnit?.itemBrand ? `(${relatedUnit.itemBrand.toUpperCase()})` : "";
                                                const unitStr = relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : "";

                                                return (
                                                  <tr key={Item.idRow || i}>
                                                    <td style={{ textAlign: "center", border: "1px solid #cbd5e1", padding: "5px 4px" }}>{i + 1}</td>
                                                    <td style={{ textAlign: "left", border: "1px solid #cbd5e1", padding: "5px 4px" }}>
                                                      <span style={{ fontWeight: "600" }}>{itemNameStr}</span>
                                                      {itemDescStr ? (
                                                        <div style={{ fontSize: "9px", color: "#475569", textTransform: "uppercase" }}>
                                                          {itemDescStr} {brandStr}
                                                        </div>
                                                      ) : null}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "5px 4px" }}>
                                                      {Item.itemQty} {unitStr}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "5px 4px", fontWeight: "bold" }}>
                                                      {Item.qtyBuy} {unitStr}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "5px 4px" }}>
                                                      ${Item.itemRate !== undefined ? parseFloat(Item.itemRate).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : "0"}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "5px 4px" }}>
                                                      FC{Item.totalAmountFC !== undefined ? parseFloat(Item.totalAmountFC).toLocaleString() : "0"}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "5px 4px" }}>
                                                      {Item.Taux !== undefined ? parseFloat(Item.Taux).toLocaleString() : "0"}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "5px 4px", fontWeight: "600" }}>
                                                      ${parseFloat(Item.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "5px 4px", fontWeight: "bold" }}>
                                                      ${Item.fcConvertToUsdTotal !== undefined ? parseFloat(Item.fcConvertToUsdTotal).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : "0"}
                                                    </td>
                                                  </tr>
                                                );
                                              })}
                                            </tbody>
                                            <tfoot>
                                              <tr style={{ backgroundColor: "#f8fafc", fontWeight: "bold" }}>
                                                <td colSpan={5} style={{ border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "right" }}>Total</td>
                                                <td style={{ border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "right" }}>
                                                  FC{row.totalFC !== undefined ? parseFloat(row.totalFC).toLocaleString() : "0"}
                                                </td>
                                                <td style={{ border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "center" }}>-</td>
                                                <td style={{ border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "right" }}>
                                                  ${row.total !== undefined ? parseFloat(row.total).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : "0"}
                                                </td>
                                                <td style={{ border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "right" }}>
                                                  ${row.totalUSD !== undefined ? parseFloat(row.totalUSD).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : "0"}
                                                </td>
                                              </tr>
                                            </tfoot>
                                          </table>
                                        </section>
                                      </div>
                                    </div>

                                    {/* Bottom area: Signatures + Corporate PrintFooter pinned to bottom of A4 page */}
                                    <div style={{ marginTop: 'auto', paddingTop: '25px', pageBreakInside: 'avoid' }}>
                                      <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px', padding: '0 10px', pageBreakInside: 'avoid' }}>
                                        <div style={{ textAlign: 'left' }}>
                                          <p style={{ fontWeight: 'bold', margin: '0 0 2px', fontSize: '11px', color: '#1e293b' }}>Authorized By:</p>
                                          <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>GLOBAL GATE SARL - Purchasing</p>
                                          <div style={{ marginTop: '40px', borderBottom: '1px solid #94a3b8', width: '220px' }}></div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                          <p style={{ fontWeight: 'bold', margin: '0 0 2px', fontSize: '11px', color: '#1e293b' }}>Supplier Acknowledgment & Receipt:</p>
                                          <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>Name, Signature & Date</p>
                                          <div style={{ marginTop: '40px', borderBottom: '1px solid #94a3b8', width: '220px', marginLeft: 'auto' }}></div>
                                        </div>
                                      </section>
                                      <PrintFooter branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
                                    </div>
                                  </div>
                                </Box>
                                <Box sx={{ padding: '20px' }}>
                                  <div style={{ padding: '20px' }}>
                                    <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
                                    <hr /><p className='invoicehr'>Purchase Order</p>
                                    <article>
                                      <section style={{ display: 'flex', justifyContent: 'space-between', marginTop: '25px' }}>
                                        <address style={{ position: 'relative', lineHeight: 1.35, width: '60%' }}>
                                          <p style={{}}>
                                            <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                              For
                                            </span>
                                            <br />
                                            <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                              {row.reference !== undefined && row.reference !== null ? row.reference.referenceName + ' ' + row.description : row.description}
                                            </span>
                                          </p>
                                        </address>

                                                <table style={{ minWidth: "220px", width: "38%", fontSize: "11px", borderCollapse: "collapse", marginLeft: "auto", marginBottom: "10px" }}>
                                                  <tbody>
                                                    <tr>
                                                      <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155", width: "45%" }}>Order #</td>
                                                      <td style={{ backgroundColor: "white", border: "none", textAlign: "right", fontWeight: "bold", padding: "2px 4px", width: "55%" }}>PO-{String(row.outNumber).padStart(6, "0")}</td>
                                                    </tr>
                                                    <tr>
                                                      <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Date</td>
                                                      <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{dayjs(row.itemOutDate).format("DD/MM/YYYY")}</td>
                                                    </tr>
                                                    {row.manufacturer ? (
                                                      <tr>
                                                        <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Manufacturer</td>
                                                        <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.manufacturer}</td>
                                                      </tr>
                                                    ) : null}
                                                    {row.manufacturerNumber ? (
                                                      <tr>
                                                        <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Reference</td>
                                                        <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.manufacturerNumber}</td>
                                                      </tr>
                                                    ) : null}
                                                    {row.reason ? (
                                                      <tr>
                                                        <td style={{ backgroundColor: "white", border: "none", textAlign: "left", fontWeight: "bold", padding: "2px 4px", color: "#334155" }}>Subject</td>
                                                        <td style={{ backgroundColor: "white", border: "none", textAlign: "right", padding: "2px 4px" }}>{row.reason}</td>
                                                      </tr>
                                                    ) : null}
                                                  </tbody>
                                                </table>
                                      </section>
                                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', margin: '10px 0' }}>
                                        <TextField
                                          label='Search'
                                          id='search2'
                                          size='small'
                                          value={search2}
                                          variant="standard"
                                          onChange={handleSearch2}
                                        />
                                      </div>
                                      <table className="secondTable" style={{ fontSize: '90%', border: '1px solid #DDD' }}>
                                        <thead>
                                          <tr>
                                            <th style={{ width: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>N</th>
                                            <th style={{ width: '300px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Item</th>
                                            <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Qty Need</th>
                                            <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Qty Buy</th>
                                            <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Price($)</th>
                                            <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Amount Paid(FC)</th>
                                            <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Rate</th>
                                            <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Amount Paid($)</th>
                                            <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total($)</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {newArray2?.map((Item, i) => {
                                            const relatedUnit = item.find((Item1) => Item1._id === Item.itemName?._id)
                                            return (
                                              <tr key={Item.idRow}>
                                                {

                                                  (Boolean(Item.newDescription && String(Item.newDescription).trim() !== '' && (!Item.itemName || (typeof Item.itemName === 'string' ? Item.itemName.trim() === '' : !Item.itemName._id && !Item.itemName.itemName)))) ?
                                                    <>
                                                      <td style={{ textAlign: 'center' }}><span>{i + 1}</span></td>
                                                      <td colSpan={8} style={{ textAlign: 'center', border: '1px solid #DDD' }} align='center'>{Item.newDescription}</td>
                                                    </>

                                                    :
                                                    <>
                                                      <td style={{ textAlign: 'center', width: '30px' }}>{i + 1}</td>
                                                      <td style={{ width: '200px', borderLeft: '1px solid #DDD' }}>                <span hidden={Item.itemName ? (typeof Item.itemName === 'object' ? String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' : String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty') : false}>{Item.itemName ? (typeof Item.itemName === 'object' ? (Item.itemName.itemName ? Item.itemName.itemName.toUpperCase() : '') : String(Item.itemName).toUpperCase()) : ''}</span>
                                                        <br />
                                                        <span>{Item.itemDescription ? Item.itemDescription.toUpperCase() : ''}{relatedUnit?.itemBrand && String(relatedUnit.itemBrand).trim() !== '' ? ` (${relatedUnit.itemBrand.toUpperCase()})` : ''}</span></td>
                                                      <td style={{ textAlign: 'right', width: '30px', borderLeft: '1px solid #DDD' }}>{Item.itemQty} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</td>
                                                      <td style={{ textAlign: 'right', width: '30px', borderLeft: '1px solid #DDD' }}>{Item.qtyBuy} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</td>
                                                      <td style={{ textAlign: 'right', width: '80px', borderLeft: '1px solid #DDD' }}>{Item.itemRate !== undefined ? parseFloat(Item.itemRate).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                                      <td style={{ textAlign: 'right', width: '100px', borderLeft: '1px solid #DDD' }}>FC{Item.totalAmountFC !== undefined ? parseFloat(Item.totalAmountFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                                      <td style={{ textAlign: 'right', width: '100px', borderLeft: '1px solid #DDD' }}>{Item.Taux !== undefined ? parseFloat(Item.Taux).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                                      <td style={{ textAlign: 'right', width: '100px', borderLeft: '1px solid #DDD' }}>${parseFloat(Item.totalAmount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                      <td style={{ textAlign: 'right', width: '100px', borderLeft: '1px solid #DDD' }}>{Item.fcConvertToUsdTotal !== undefined ? parseFloat(Item.fcConvertToUsdTotal).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                                    </>
                                                }

                                              </tr>
                                            )
                                          })}
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <td colSpan={5} style={{ border: '1px solid #DDD' }} >Total </td>
                                            <td style={{ border: '1px solid #DDD', textAlign: 'right' }} >FC{row.totalFC !== undefined ? parseFloat(row.totalFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                            <td style={{ border: '1px solid #DDD', textAlign: 'center' }} >-</td>
                                            <td style={{ border: '1px solid #DDD', textAlign: 'right' }} >${row.total !== undefined ? row.total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                            <td style={{ border: '1px solid #DDD', textAlign: 'right' }} >${row.totalUSD !== undefined ? parseFloat(row.totalUSD).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                          </tr>
                                        </tbody>
                                      </table>
                                    </article>
                                    <div className='footerinvoice'>
                                      <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <span><Email /></span>
                                        <span>Contact@GlobalGate.Sarl</span>
                                      </p>
                                      <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <span><Phone /></span>
                                        <span>+243 827 722 222</span>
                                      </p>
                                      <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <span><WebIcon /></span>
                                        <span>www.GlobalGate.sarl</span>
                                      </p>
                                    </div>
                                  </div>
                                </Box>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Grid>
                    {show1 === 2 ?
                      <Grid item xs={3} >
                        <div className='itemInfoContainer'>
                          <div style={{ padding: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                              <p>COMMENTS</p>
                              <ViewTooltip title="Close" placement='left'>
                                <IconButton onClick={() => handleShow1(1)} style={{ position: 'relative', float: 'right' }}>
                                  <Close style={{ color: '#202a5a' }} />
                                </IconButton>
                              </ViewTooltip>
                            </div>
                            <form onSubmit={handleSubmitEdit}>
                              <Grid container style={{ alignItems: 'center' }} spacing={1}>
                                <Grid item xs={12}>
                                  <TextField
                                    required
                                    id='comments'
                                    name='comments'
                                    multiline
                                    rows={4}
                                    value={reason}
                                    onChange={(e) => {
      const target = e.target;
      const start = target && typeof target.selectionStart === 'number' ? target.selectionStart : null;
      const end = target && typeof target.selectionEnd === 'number' ? target.selectionEnd : null;
      setReason(target.value.toUpperCase());
      if (start !== null && target && typeof target.setSelectionRange === 'function') {
        if (typeof window !== 'undefined' && window.requestAnimationFrame) {
          window.requestAnimationFrame(() => {
            try { target.setSelectionRange(start, end); } catch (err) {}
          });
        }
        setTimeout(() => {
          try { target.setSelectionRange(start, end); } catch (err) {}
        }, 0);
      }
    }}
                                    label='Comments'
                                    sx={{ width: '100%', backgroundColor: 'white' }}
                                  />
                                </Grid>
                                <Grid item xs={12}>
                                  <button type='submit' style={{ width: '100%' }} className='btnCustomer6'>Save</button>
                                </Grid>
                              </Grid>

                            </form>
                            <hr />
                          </div>
                          <div style={{ height: '355px', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                            <div style={{ padding: '10px' }}>
                              <table style={{ width: '100%' }}>
                                <tbody>
                                  {Comments1.map((Item) => (
                                    <tr key={Item._id}>
                                      <td style={{ width: '100%', borderBottom: '1px solid black' }}>
                                        {Item.dateComment ? dayjs(Item.dateComment).format('DD/MM') : ''} {Item.CommentInfo.person + ': ' + Item.CommentInfo.reason}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </Grid> : ""}
                    {show1 === 3 ?
                      <Grid item xs={3}>
                        <div className='itemInfoContainer'>
                          <div style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                              <p>HISTORY</p>
                              <ViewTooltip title="Close" placement='bottom'>
                                <IconButton onClick={() => handleShow1(1)} style={{ position: 'relative', float: 'right' }}>
                                  <Close style={{ color: '#202a5a' }} />
                                </IconButton>
                              </ViewTooltip>
                            </div>
                            <br />

                          </div>
                          <div style={{ height: '518px', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                            <div style={{ padding: '10px' }}>
                              {
                                purchase.filter((row) => row._id === id)
                                  .map((row) => (
                                    <p key={row._id}>{row.Create ? (
                                      <span>{row.Create.dateComment} {row.Create.person} {row.Create.purchaseNumber}</span>
                                    ) : ''}</p>
                                  ))
                              }
                              {
                                notification.map((row) => (
                                  <p key={row._id}>
                                    <span>{row.person + ' on ' + dayjs(row.dateNotification).format('DD/MMMM')}: {row.reason}</span>
                                  </p>
                                ))
                              }
                            </div>
                          </div>
                        </div>
                      </Grid> : ""}
                  </Grid>
                </div>)}
          </Container>
        </Box>
      </Box>
    </div>
  )
}

export default PurchaseOrderInfoView
