import PrintHeader from '../component/PrintHeader';
import PrintFooter from '../component/PrintFooter';
import React, { useEffect, useState, useRef } from 'react'
import './view.css'
import './PageView/Chartview.css';
import SideMaintenance from '../component/SideMaintenance'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {  NavLink, useNavigate } from 'react-router-dom';
import {  Table, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Modal, Box, Grid, FormControl, InputLabel, Select, MenuItem, Backdrop, Autocomplete, TextField, Collapse, Pagination  } from '@mui/material';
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
import { useModuleSearchState } from '../hooks/useModuleSearchState';
import { extractDataGridFilterParams } from '../utils/dataGridFilterUtils';
import { Add, Close, LocalPrintshop, MailOutline, Print } from '@mui/icons-material';
import dayjs from 'dayjs';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Logout from '../component/NetworkLogoutIcon';
import Image from '../img/no-data.png';
import Image2 from '../img/images.png';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import Phone from '@mui/icons-material/Phone';
import WebIcon from '@mui/icons-material/Web';
import Email from '@mui/icons-material/Email';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';

import ReactToPrint, { useReactToPrint } from 'react-to-print';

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
        overflowX: 'disabled',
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
function PurchaseOrderViewAdmin() {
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
  const [grantAccess, setGrantAccess] = useState([]);
  useEffect(() => {
    const fetchNumber = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        res.data?.data?.filter((row) => row.userID === user.data.id)
          .map((row) => setGrantAccess(row.modules))
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchNumber()
  }, [user])

  // console.log(grantAccess)

  const InvoiceInfoC = grantAccess.filter((row) => row.moduleName === "Purchase-Order" && row.access.createM === true);
  const InvoiceInfoV = grantAccess.filter((row) => row.moduleName === "Purchase-Order" && row.access.viewM === true);
  const InvoiceInfoU = grantAccess.filter((row) => row.moduleName === "Purchase-Order" && row.access.editM === true);
  const InvoiceInfoD = grantAccess.filter((row) => row.moduleName === "Purchase-Order" && row.access.deleteM === true);

  {/** Get Invoice */ }
  const [open1, setOpen1] = React.useState(true);
  const toggleDrawer = () => {
    setOpen1(!open1);
  };

  const [itemOut, setItemOut] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);
  const [newPurchase, setNewPurchase] = useState([]);
  const [item, SetItems] = useState([])

  const {
    searchTerm,
    setSearchTerm,
    filterField,
    setFilterField,
    filterOperator,
    setFilterOperator,
    filterValue,
    setFilterValue,
    page,
    setPage,
  } = useModuleSearchState('purchaseOrder');
  const limit = 100;
  const [totalPage, SetTotalPage] = useState(0);
  const [totalItemCount, setTotalItemCount] = useState(0);

  const fetchItems = async (page, searchTerm, filterField, filterValue) => {
    try {
      const selectedBranch = localStorage.getItem('selectedBranch') || 'HQ';
      const branchParam = selectedBranch ? `&branchId=${encodeURIComponent(selectedBranch)}` : '';
      const res = await axios.get(`${ENDPOINT_URL}/purchaseOrder-Information?page=${page + 1}&limit=${limit}&search=${encodeURIComponent(searchTerm.trim())}&filterField=${encodeURIComponent(filterField.trim())}&filterValue=${encodeURIComponent(filterValue.trim())}${branchParam}`);
      const formatDate = res.data.itemI.map((item) => ({
        ...item,
        id: item._id,
        dataField: dayjs(item.itemOutDate).format('DD/MM/YYYY'),
        referenceInfo: item.description !== undefined && item.description !== '' ? item.description : (item.reference !== undefined && item.reference !== null ? item.reference.referenceName : ''),
        itemInfo: (item.itemsQtyArray || []).map((row) => row.itemName ? (typeof row.itemName === 'object' ? (row.itemName.itemName || row.itemName.itemDescription || '') : row.itemName) : ''),
        itemDescriptionInfo: item.itemsQtyArray.map((row) => row.itemDescription !== undefined ? row.itemDescription : '')
      }));
      SetTotalPage(Math.ceil(res.data.totalItem / limit));
      setTotalItemCount(res.data.totalItem || 0); // Ensure totalPage is correctly calculated
      setItemOut(formatDate.sort((a,b) => b.outNumber - a.outNumber));
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false);
    }
  };

  const fetchAndSaveData = async () => {
    // try {
    //   const res = await axios.get(`${ENDPOINT_URL}/purchaseOrder`);
    //   // await db.purchaseOrder.clear(); // REMOVED: Destructive sync
    //   await db.purchaseOrder.bulkPut(res.data.data);
    //   console.log('Data saved to IndexedDB successfully');
    // } catch (error) {
    //   console.error('Error fetching and saving data:', error);
    // }
  };

  useEffect(() => {
    fetchItems(page, searchTerm, filterField, filterValue);
    fetchAndSaveData();
  }, [page, searchTerm, filterField, filterValue, filterOperator]);

  const handlePageChange = (newPage) => {
    setPage(newPage); // Update page state (convert to 0-based index)
  };
  {/** search start */ }
  const [filterModel, setFilterModel] = React.useState({
    items: [],
    quickFilterExcludeHiddenColumns: true,
    quickFilterValues: searchTerm ? searchTerm.split(/\s+/).filter(Boolean) : [],
  });
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});
  const handelHiddenColumn = (newHidden) => {
    setColumnVisibilityModel(newHidden)
    localStorage.setItem('HiddenColumnsPurchaseOrder', JSON.stringify(newHidden))
  }
  const handleFilter = (newModel) => {
    const { searchTerm: nextSearch, filterField: nextField, filterOperator: nextOp, filterValue: nextVal } = extractDataGridFilterParams(newModel);
    setSearchTerm(nextSearch);
    setFilterField(nextField);
    setFilterOperator(nextOp);
    setFilterValue(nextVal);
    setPage(0);
    setFilterModel(newModel);
  }
  useEffect(() => {
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterPurchaseOrderTst'));
    if (storedQuick) {
      setFilterModel(storedQuick)
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsPurchaseOrder'))
    if (storedColumns) {
      setColumnVisibilityModel(storedColumns)
    }
  }, [])
  {/** view start */ }
  const [openView, setOpenView] = useState(false);
  const [idView, setIdView] = useState(null);
  const [itemPurchaseView, setItemPurchaseView] = useState(null)
  const [reason, setReason] = useState("");
  const handleOpenView = (id) => {
    setOpenView(true);
    setIdView(id)
  }
  const handleCloseView = () => {
    setOpenView(false);
    setIdView(null);
    setItemPurchaseView(null);
    setSelectedRows([]);
  };
  useEffect(() => {
    const fetchData2 = async () => {
      if (idView !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-purchaseOrder/${idView}`)
          setItemPurchaseView(res.data.data)
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchData2()
  }, [idView])
  {/** view end */ }
  const [open, setOpen] = useState(false);
  const [DeleteId, setDeleteId] = useState(null)
  const [relatedNumber, setRelatedNumber] = useState(0)

  const handleOpen = (id, number) => {
    setOpen(true);
    setDeleteId(id)
    setRelatedNumber(number)
  };
  const handleClose = () => {
    setLoadingOpenModal(false);
    setOpen(false);
  };
  const [openReasonDelete, setOpenReasonDelete] = useState(false);

  const handleOpenReasonDelete = (e) => {
    e.preventDefault()
    setOpenReasonDelete(true);
  };
  const handleCloseReasonDelete = () => {
    setOpenReasonDelete(false);
  };
  {/** delete multiple && all modal end */ }
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [modalDeleteOpenLoading, setModalDeleteOpenLoading] = useState(false);
  {/** Loading Update View Start */ }
  const handleOpenLoading = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleCloseLoading = () => {
    setLoadingOpenModal(false);
    setLoading(false);
    fetchItems(page, searchTerm, filterField, filterValue);
  }
  {/** Loading Update View End */ }

  {/** Loading Delete View Start */ }
  const handleDeleteOpenLoading = () => {
    setModalDeleteOpenLoading(true);
    setLoading(true);
    handleClose();
    handleCloseReasonDelete();

    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleDeleteCloseLoading = () => {
    setModalDeleteOpenLoading(false);
    setLoading(false);
    fetchItems(page, searchTerm, filterField, filterValue);
  }
  {/** getting all info start */ }
  const [itemsQtyArray, SetItemsQtyArray] = useState([]);
  const [reference, setReference] = useState({})
  {/** Delete Start */ }
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Deleted ' + ' PO-' + relatedNumber,
      reason,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const [updateS, setUpdateS] = useState(false);

  const onStatusUpdate = async (e, idInfo) => {
    e.preventDefault();
    try {
      const data = {
        status: 'Purchase'
      }
      const res = await axios.put(`${ENDPOINT_URL}/update-purchaseOrder/${idInfo}`, data);
      if (res) {
        setUpdateS(true);
        handleDeleteOpenLoading();
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleDeleteUpdate = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/delete-purchaseOrder/${DeleteId}`);
      if (res) {
        handleDeleteOpenLoading();
        handleCreateNotification();
      }
    }
    catch (error) {
      console.log('An error as occur in delete');
    }
  }
  {/**     {field: 'status', headerName: 'Purchase', width:180, renderCell: (params)=> (<div>{params.row.status === 'Purchase'?<span>{params.row.status}</span>:<button onClick={(e)=>onStatusUpdate(e,params.row._id)} className='btnCustomer'>PURCHASE</button>}  </div>)  }, */ }

  const columns = [
    { field: 'outNumber', headerName: '#', minWidth: 100, flex: 0.8, renderCell: (params) => (<div> <span>PO-</span><span>{String(params.row.outNumber).padStart(6, '0')}</span> </div>) },
    { field: 'dataField', headerName: 'Date', minWidth: 100, flex: 1 },
    { field: 'manufacturer', headerName: 'Manufacturer', minWidth: 150, flex: 1.5 },
    { field: 'manufacturerNumber', headerName: 'Reference', minWidth: 120, flex: 1 },
    { field: 'reason', headerName: 'Reason', minWidth: 140, flex: 1.2 },
    { field: 'referenceInfo', headerName: 'Description', minWidth: 250, flex: 3 },
    { field: 'itemInfo', headerName: 'Item', minWidth: 100, flex: 1 },
    { field: 'itemDescriptionInfo', headerName: 'I-Description', minWidth: 120, flex: 1.2, renderCell: (params) => <span style={{ textTransform: 'uppercase' }}>{String(Array.isArray(params.value) ? params.value.join(', ') : (params.value || '')).toUpperCase()}</span> },
    {
      field: 'Converted', headerName: 'Status', minWidth: 200, flex: 1.4, renderCell: (params) => {
        const row = params.row || {};
        const statusLower = String(row.status || '').trim().toLowerCase();
        const agentId = row.actorAgentId || row.Create?.actorAgentId || '';
        const isDraftAiPo = statusLower === 'draft' && (Boolean(agentId) || Boolean(row.sourceQuoteId));
        const maxItemJump = Array.isArray(row.itemsQtyArray)
          ? row.itemsQtyArray.reduce((mx, it) => Math.max(mx, Number(it?.priceVariancePct || 0)), 0)
          : 0;
        const variancePct = Math.max(Number(row.priceVariancePct || 0), maxItemJump);
        const hasPriceJump = Boolean(row.priceVarianceAlert) || (Array.isArray(row.itemsQtyArray) && row.itemsQtyArray.some(it => Boolean(it?.priceVarianceAlert))) || variancePct > 10;
        const agentLabel = agentId ? String(agentId).split('-')[0].toUpperCase() + ' (AI Agent)' : 'AI Agent';
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', py: 0.25 }}>
            {row.Converted === true ? (
              <Typography sx={{ color: '#4caf50', fontSize: '0.82rem', fontWeight: 600 }}>Converted</Typography>
            ) : isDraftAiPo ? (
              <Tooltip title={'Draft PO created by ' + agentLabel + (row.sourceQuoteId ? ' from supplier quote' : '') + ' — requires human approval'}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 12, fontSize: '0.72rem', fontWeight: 700, backgroundColor: '#ede9fe', color: '#5b21b6', border: '1px solid #c4b5fd', lineHeight: 1.3 }}>
                  Draft AI PO
                </span>
              </Tooltip>
            ) : statusLower === 'draft' ? (
              <Typography sx={{ color: '#b45309', fontSize: '0.82rem', fontWeight: 600 }}>Draft</Typography>
            ) : (
              <Typography sx={{ color: '#801313', fontSize: '0.82rem', fontWeight: 600 }}>Open</Typography>
            )}
            {hasPriceJump && (
              <Tooltip title={'Supplier unit price jumped +' + (variancePct > 0 ? Math.round(variancePct) : '>10') + '% vs historical item cost price — review before approving'}>
                <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 7px', borderRadius: 12, fontSize: '0.70rem', fontWeight: 700, backgroundColor: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', lineHeight: 1.3 }}>
                  +{variancePct > 0 ? Math.round(variancePct) : '>10'}% Price Jump
                </span>
              </Tooltip>
            )}
          </Box>
        );
      }
    },
    {
      field: 'view', headerName: 'View', width: 60, minWidth: 60, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={InvoiceInfoV.length === 0}>
              <NavLink to={`/PurchaseOrderInfoView/${params.row._id}`} className='LinkName'>
                <VisibilityIcon style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>
      )
    },
    {
      field: 'edit', headerName: 'Edit', width: 60, minWidth: 60, renderCell: (params) => (
        <EditTooltip title="Edit">
          <span>
            <IconButton disabled={InvoiceInfoU.length === 0}>
              <NavLink to={`/PurchaseUpdateOrder/${params.row._id}`} className='LinkName'>
                <EditIcon style={{ color: 'gray' }} />
              </NavLink>
            </IconButton>
          </span>
        </EditTooltip>
      )
    },
    {
      field: 'Delete', headerName: 'Delete', width: 60, minWidth: 60, renderCell: (params) => (
        <DeleteTooltip title="Delete">
          <span>                  <IconButton onClick={() => handleOpen(params.row._id, params.row.outNumber)} disabled={InvoiceInfoD.length === 0}>
            <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
          </IconButton>
          </span>
        </DeleteTooltip>
      )
    },
  ]
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });
  return (
    <div className='Homeemployee'>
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
            <Typography
              component="h1"
              variant="h6"
              color="inherit"
              noWrap
              sx={{ flexGrow: 1 }}
            >
              Purchase Order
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
          <Container maxWidth="none" sx={{ mt: 1 }} >
            {
              loadingData ? <div >
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div>
                  <NavLink to="/PurchaseForm" className='ItemsName' disabled={InvoiceInfoC.length === 0} style={{ position: 'relative', float: 'right', margin: '10px' }}>
                    <Add className='btnCustomer' style={{ fontSize: '40px' }} />
                  </NavLink>

                  <Box sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                          paginationMode="server"
                          filterMode="server"
                          rowCount={totalItemCount}
                          paginationModel={{ page: page, pageSize: limit }}
                          onPaginationModelChange={(newModel) => handlePageChange(newModel.page)}
                      rows={itemOut}
                      columns={columns}
                      slots={{ toolbar: GridToolbar }}
                      onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
                      slotProps={{
                        toolbar: {
                          showQuickFilter: true,
                          quickFilterProps: { debounceMs: 500 },
                          printOptions: {
                            disableToolbarButton: true
                          },
                        },
                      }}
                      getRowClassName={(params) => {
                        return newPurchase.includes(params.row._id) ? 'new-Purchase' : ''
                      }}
                      checkboxSelection
                      disableDensitySelector
                      filterModel={filterModel}
                      rowSelectionModel={selectedRows}
                      onFilterModelChange={(newModel) => handleFilter(newModel)}
                      columnVisibilityModel={columnVisibilityModel}
                      onColumnVisibilityModelChange={handelHiddenColumn}
                      sx={{ width: '100%', backgroundColor: 'white', padding: '10px' }}
                    />
                    <Pagination count={totalPage} page={page + 1} onChange={(e, value) => setPage(value - 1)} color="primary" sx={{ position: 'relative', top: '-52px', display: 'flex', justifyContent: 'center', width: 'fit-content', margin: '0 auto' }} />
                  </Box>

                </div>)
            }
          </Container>
        </Box>
      </Box>
      <Modal disableEnforceFocus disableRestoreFocus
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
            <Grid item xs={12} style={{ width: '100%', textAlign: 'center' }}>
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Do you Want to delete?
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <button type='button' onClick={handleClose} className='btnCustomer' style={{ width: '100%' }}>Cancel</button>
            </Grid>
            <Grid item xs={6}>
              <button onClick={handleOpenReasonDelete} className='btnCustomer2' style={{ width: '100%' }}>Delete</button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={modalDeleteOpenLoading}
        onClose={handleDeleteCloseLoading}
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
                  {
                    updateS === true ? <h2> Data successfully Updated</h2> : <h2> Data successfully deleted</h2>
                  }
                  <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                    <button onClick={handleDeleteCloseLoading} className='btnCustomer'>
                      Close
                    </button>
                  </div>
                </div>
              )}
          </div>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openView}
        onClose={handleCloseView}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 1150 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseView} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          {
            itemPurchaseView !== null ?
              <div>
                <Box disabled>
                  <table ref={componentRef} className='invoicedetails'>
                    <thead>
                      <tr>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th style={{ borderBottom: '1px solid black' }}>
                          <PrintHeader branchId={localStorage.getItem('selectedBranch') || 'HQ'} />
                        </th>
                      </tr>
                    </tbody>
                    <tbody>
                      <tr>
                        <td>
                          <div>
                            <p className='invoicehr' style={{ fontSize: '14px' }}>Purchase Order</p>
                            <div className='content' style={{ marginBottom: '20px', position: 'relative' }}>
                              <section style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                <address style={{ position: 'relative', lineHeight: 1.35, width: '60%' }}>
                                  <p style={{}}>
                                    <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                      For
                                    </span>
                                    <br />
                                    <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                      {itemPurchaseView.reference !== undefined && itemPurchaseView.reference !== null ? itemPurchaseView.reference.referenceName : itemPurchaseView.description}
                                    </span>
                                  </p>
                                </address>

                                <table style={{ minWidth: '220px', width: '38%', fontSize: '11px', borderCollapse: 'collapse', marginLeft: 'auto', marginBottom: '10px' }}>
                                  <tbody>
                                    <tr>
                                      <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left', fontWeight: 'bold', padding: '2px 4px', color: '#334155', width: '45%' }}>Order #</td>
                                      <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right', fontWeight: 'bold', padding: '2px 4px', width: '55%' }}>PO-{String(itemPurchaseView.outNumber).padStart(6, '0')}</td>
                                    </tr>
                                    <tr>
                                      <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left', fontWeight: 'bold', padding: '2px 4px', color: '#334155' }}>Date</td>
                                      <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right', padding: '2px 4px' }}>{dayjs(itemPurchaseView.itemOutDate).format('DD/MM/YYYY')}</td>
                                    </tr>
                                    {itemPurchaseView.reason ? (
                                      <tr>
                                        <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left', fontWeight: 'bold', padding: '2px 4px', color: '#334155' }}>Subject</td>
                                        <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right', padding: '2px 4px' }}>{itemPurchaseView.reason}</td>
                                      </tr>
                                    ) : null}
                                  </tbody>
                                </table>
                              </section>
                              <section style={{}}>
                                <table className="secondTable" style={{ width: "100%", fontSize: "11px", marginBottom: "5px", border: "1px solid #cbd5e1", borderCollapse: "collapse", pageBreakInside: "auto" }}>
                                  <thead>
                                    <tr style={{ backgroundColor: "#f1f5f9" }}>
                                      <th style={{ width: "5%", border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "center" }}>#</th>
                                      <th style={{ width: "35%", border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "left" }}>Item</th>
                                      <th style={{ width: "40%", border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "left" }}>Description</th>
                                      <th style={{ width: "10%", border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "right" }}>Qty Need</th>
                                      <th style={{ width: "10%", border: "1px solid #cbd5e1", padding: "6px 8px", textAlign: "right" }}>Qty Buy</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {
                                      itemPurchaseView.itemsQtyArray.filter((row) => parseInt(row.newItemOut) !== 0 || row.newDescription !== undefined)
                                        .map((row, i) => {
                                          const relatedUnit = item.find((Item1) => Item1._id === row.itemName._id)
                                          return (
                                            <tr key={row.idRow}>
                                              {

                                                row.newDescription !== undefined ?
                                                  <>
                                                    <td style={{ textAlign: "center", border: "1px solid #cbd5e1", padding: "6px 8px" }}><span>{i + 1}</span></td>
                                                    <td colSpan={4} style={{ textAlign: "center", fontWeight: "bold", border: "1px solid #cbd5e1", backgroundColor: "#f8f9fa", padding: "6px 8px" }} align='center'>{row.newDescription}</td>
                                                  </>

                                                  :
                                                  <>
                                                    <td style={{ textAlign: "center", border: "1px solid #cbd5e1", padding: "6px 8px" }}>{i + 1}</td>
                                                    <td style={{ textAlign: "left", border: "1px solid #cbd5e1", padding: "6px 8px" }}>
                                                      <span style={{ fontWeight: "600" }}>{typeof row.itemName === 'object' ? (row.itemName?.itemName !== 'empty' ? row.itemName?.itemName : '') : (row.itemName || '')}</span>
                                                    </td>
                                                    <td style={{ textAlign: "left", border: "1px solid #cbd5e1", padding: "6px 8px" }}>
                                                      <span style={{ textTransform: "uppercase" }}>{String(row.itemDescription || '').toUpperCase()}</span>
                                                    </td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "6px 8px" }}>{row.itemQty} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</td>
                                                    <td style={{ textAlign: "right", border: "1px solid #cbd5e1", padding: "6px 8px", fontWeight: "bold" }}>{row.qtyBuy || ''}</td>
                                                  </>
                                              }

                                            </tr>
                                          )
                                        }
                                        )
                                    }
                                  </tbody>

                                </table>
                              </section>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr>
                        <td>
                          <div style={{ position: 'relative', marginTop: '20px' }}>
                            <p disabled>...</p>
                            <p disabled>...</p>
                            <br />
                            <PrintFooter branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />

                          </div>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </Box>

                <Typography id="modal-modal-title" variant="h6" component="h2" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>{itemPurchaseView.Create.person} Create PO-0{itemPurchaseView.outNumber} on {itemPurchaseView.Create.dateComment}</span>
                  <span>
                    <NavLink to={`/ConvertPoToIP/${itemPurchaseView._id}`} className='LinkName'>
                      <button className='btnCustomer'> Convert To I-Purchase</button>
                    </NavLink>
                  </span>
                  <PrintTooltip title="Print">
                    <IconButton onClick={handlePrint}>
                      <LocalPrintshop />
                    </IconButton>
                  </PrintTooltip>
                </Typography>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                  <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                    <Grid item xs={12}>
                      <Box sx={{ height: 600, width: '100%' }}>
                        <Table style={{ marginBottom: '5px' }}>
                          <TableBody>
                            <TableRow>
                              <TableCell>Purchase Order Date</TableCell>
                              <TableCell colSpan={3}>{dayjs(itemPurchaseView.itemOutDate).format('DD/MM/YYYY')}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Reason</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView.reason !== undefined ? itemPurchaseView.reason : ''}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Reference</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView.reference !== undefined && itemPurchaseView.reference !== null ? itemPurchaseView.reference.referenceName : ''}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Description</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView.description !== undefined ? itemPurchaseView.description : ''}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Manufacturer Info</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView !== undefined ? itemPurchaseView.manufacturer + ' / ' + itemPurchaseView.manufacturerNumber : ''}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                        <TableContainer sx={{ maxHeight: 380, marginBottom: '5px' }}>
                          <Table aria-label="collapsible table" stickyHeader>
                            <TableHead>
                              <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Item</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Qty Need</TableCell>
                                <TableCell>Qty Buy</TableCell>
                                <TableCell>Price($)</TableCell>
                                <TableCell>Amount Paid(FC)</TableCell>
                                <TableCell>Rate </TableCell>
                                <TableCell>Amount Paid($)</TableCell>
                                <TableCell>Total($)</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {
                                itemPurchaseView.itemsQtyArray.filter((row) => parseInt(row.newItemOut) !== 0 || row.newDescription !== undefined)
                                  .map((row, i) => {
                                    const relatedUnit = item.find((Item1) => Item1._id === row.itemName._id)
                                    return (
                                      <TableRow key={row.idRow}>
                                        {

                                          row.newDescription !== undefined ?
                                            <TableCell colSpan={9} align='center'>{row.newDescription}</TableCell>
                                            :
                                            <>
                                              <TableCell>{i + 1}</TableCell>
                                              <TableCell>{typeof row.itemName === 'object' ? (row.itemName?.itemName !== 'empty' ? row.itemName?.itemName : '') : (row.itemName || '')}</TableCell>
                                              <TableCell sx={{ textTransform: 'uppercase' }}>{String(row.itemDescription || '').toUpperCase()}</TableCell>
                                              <TableCell>{row.itemQty} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</TableCell>
                                              <TableCell>{row.qtyBuy} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</TableCell>
                                              <TableCell>{parseFloat(row.itemRate).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                              <TableCell>FC{row.totalAmountFC !== undefined ? parseFloat(row.totalAmountFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                              <TableCell>{row.Taux !== undefined ? parseFloat(row.Taux).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                              <TableCell>${parseFloat(row.totalAmount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                              <TableCell>{row.fcConvertToUsdTotal !== undefined ? parseFloat(row.fcConvertToUsdTotal).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                            </>
                                        }

                                      </TableRow>
                                    )
                                  }
                                  )
                              }
                              <TableRow>
                                <TableCell >Total</TableCell>
                                <TableCell colSpan={2} sx={{ textAlign: 'right' }}>FC{itemPurchaseView.totalFC !== undefined ? parseFloat(itemPurchaseView.totalFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                <TableCell colSpan={2} sx={{ textAlign: 'right' }}>${itemPurchaseView.total !== undefined ? itemPurchaseView.total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                <TableCell colSpan={2} sx={{ textAlign: 'right' }}>${itemPurchaseView.totalUSD !== undefined ? parseFloat(itemPurchaseView.totalUSD).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                              </TableRow>
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    </Grid>
                  </Grid>
                </Grid>
              </div>
              : null
          }

        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openReasonDelete}
        onClose={handleCloseReasonDelete}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseReasonDelete} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Why do you want to delete: PO-{relatedNumber}?
          </Typography>
          <form onSubmit={handleDeleteUpdate}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id='reason'
                  name='reason'
                  multiline
                  rows={4}
                  value={reason}
                  placeholder='Reason'
                  onChange={(e) => setReason(e.target.value)}
                  label='Reason'
                  sx={{ width: '100%', backgroundColor: 'white' }}
                />
              </Grid>
              <br />
              <Grid item xs={12}>
                <button type='submit' className='btnCustomer2' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>

        </Box>
      </Modal>
    </div>
  )
}
export default PurchaseOrderViewAdmin
