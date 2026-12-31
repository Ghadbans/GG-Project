import React, { useEffect, useRef, useState } from 'react'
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
import { Add, Close, MailOutline } from '@mui/icons-material';
import dayjs from 'dayjs';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Logout from '../component/NetworkLogoutIcon';
import Image from '../img/no-data.png';
import Image1 from '../img/images.png'
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';

import { useReactToPrint } from 'react-to-print';
import LocalPrintshop from '@mui/icons-material/LocalPrintshop';
import PrintHeader from '../component/PrintHeader';
import PrintFooter from '../component/PrintFooter';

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
function ItemOutViewAdmin() {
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

  const ItemOInfoC = grantAccess.filter((row) => row.moduleName === "Item-Out" && row.access.createM === true);
  const ItemOInfoV = grantAccess.filter((row) => row.moduleName === "Item-Out" && row.access.viewM === true);
  const ItemOInfoU = grantAccess.filter((row) => row.moduleName === "Item-Out" && row.access.editM === true);
  const ItemOInfoD = grantAccess.filter((row) => row.moduleName === "Item-Out" && row.access.deleteM === true);

  const [itemOut, setItemOut] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);
  const [item, SetItems] = useState([])
  const [newPurchase, setNewPurchase] = useState([]);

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
  } = useModuleSearchState('itemOut');
  const limit = 100;
  const [totalPage, SetTotalPage] = useState(0);
  const [totalItemCount, setTotalItemCount] = useState(0);

  const fetchItems = async (page, searchTerm, filterField, filterValue) => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/itemOut-Information?page=${page + 1}&limit=${limit}&search=${encodeURIComponent(searchTerm.trim())}&filterField=${encodeURIComponent(filterField.trim())}&filterValue=${encodeURIComponent(filterValue.trim())}`);
      const formatDate = res.data.itemI.map((item) => ({
        ...item,
        id: item._id,
        dataField: dayjs(item.itemOutDate).format('DD/MM/YYYY'),
        referenceInfo: item.reference !== undefined ? item.reference?.referenceName : item.description,
        itemInfo: (item.itemsQtyArray || []).filter((row) => row.newItemOut > 0).map((row) => row.itemName ? (typeof row.itemName === 'object' ? (row.itemName.itemName || row.itemName.itemDescription || '') : row.itemName) : ''),
        itemDescriptionInfo: item.itemsQtyArray.filter((row) => row.newItemOut > 0).map((row) => row.itemDescription !== undefined ? row.itemDescription : '')
      }));
      SetTotalPage(Math.ceil(res.data.totalItem / limit));
      setTotalItemCount(res.data.totalItem || 0); // Ensure totalPage is correctly calculated
      setItemOut(formatDate);
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false);
    }
  };
  const handleRefreshSearch = () => {
    fetchItems(page, searchTerm, filterField, filterValue);
  };


  useEffect(() => {
    fetchItems(page, searchTerm, filterField, filterValue);
  }, [page, searchTerm, filterField, filterValue, filterOperator]);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const resItem = await cachedGet(`${ENDPOINT_URL}/item`);
        if (resItem?.data) {
          SetItems(resItem.data.data || resItem.data || []);
        }
      } catch (err) {
        console.error('Error fetching item catalog:', err);
      }
    };
    fetchCatalog();
  }, []);

  const handlePageChange = (newPage) => {
    setPage(newPage); // Update page state (convert to 0-based index)
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleFilterFieldChange = (event) => {
    setFilterField(event.target.value);
  };

  const handleFilterValueChange = (event) => {
    setFilterValue(event.target.value);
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
    localStorage.setItem('HiddenColumnsItemOut', JSON.stringify(newHidden))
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
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterItemOutTst'));
    if (storedQuick) {
      const searchTerm = storedQuick.quickFilterValues?.join(' ') || '';
      setSearchTerm(searchTerm);
      setFilterModel(storedQuick)
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsItemOut'))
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
          const res = await axios.get(`${ENDPOINT_URL}/get-itemOut/${idView}`)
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
  const handleOpen = (id) => {
    setOpen(true);
    setDeleteId(id)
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
  const [relatedNumber, setRelatedNumber] = useState(0)
  useEffect(() => {
    const fetchId = async () => {
      if (DeleteId !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-itemOut/${DeleteId}`)
          SetItemsQtyArray(res.data.data.itemsQtyArray);
          setReference(res.data.data.reference);
          setRelatedNumber(Number(res.data?.data?.outNumber || res.data?.outNumber || 0));
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    }
    fetchId()
  }, [DeleteId])
  //console.log(itemsQtyArray)
  const [projects, setProject] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [invoice, setInvoice] = useState([]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [purChaseResponse, maintenanceResponse, invoiceResponse] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/purchase?summary=true`),
          axios.get(`${ENDPOINT_URL}/maintenance?summary=true`),
          axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
        ])
        setProject(purChaseResponse.data.data);
        setMaintenance(maintenanceResponse.data.data);
        setInvoice(invoiceResponse.data.data)
      } catch (error) {
        console.log(error)
      }
    }
    fetchData()
  }, [])
  const [filteredInvoice, setFilteredInvoice] = useState([])
  const [invoiceId, setInvoiceId] = useState('')
  const [filteredProject, setFilteredProject] = useState([])
  const [projectId, setProjectId] = useState('')
  const [filteredMaintenance, setFilteredMaintenance] = useState([])
  const [serviceId, setServiceId] = useState('')

  useEffect(() => {
    setInvoiceId('');
    setProjectId('');
    setServiceId('');
    setFilteredInvoice([]);
    setFilteredProject([]);
    setFilteredMaintenance([]);
    
    invoice.filter((row) => row._id === reference?._id).map((row) => {
      setFilteredInvoice(row.items);
      setInvoiceId(row._id);
    });
    projects.filter((row) => row.projectName?._id === reference?._id).map((row) => {
      setFilteredProject(row.items);
      setProjectId(row._id);
    });
    maintenance.filter((row) => row._id === reference?._id).map((row) => {
      setFilteredMaintenance(row.items);
      setServiceId(row._id);
    });
  }, [invoice, projects, maintenance, reference])

  {/** getting all info end */ }
  {/** Update Info start */ }
  const handleUpdatePurchase = async () => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/get-purchase/${projectId}`);
      const currentPurchase = res.data.data;
      const result = currentPurchase.items.map((row) => {
        const relatedArray = itemsQtyArray.filter((Item) => parseFloat(Item.newItemOut) !== 0)
          .find((Item) => (Item.idRow && row.idRow ? Item.idRow === row.idRow : Item.itemName?._id && Item.itemName?._id === row.itemName?._id));
        if (relatedArray) {
          const infoOut = relatedArray.newItemOut > 0 ? parseFloat(relatedArray.newItemOut) : 0;
          const itemOut = Math.max(0, (parseFloat(row.itemOut) || 0) - infoOut);
          return {
            ...row, itemOut
          };
        }
        return row;
      })
      const data = {
        items: result
      };
      return await axios.put(`${ENDPOINT_URL}/update-purchase/${projectId}`, data)
    } catch (error) { console.error(error); }
  }
  const handleUpdateInvoice = async () => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/get-invoice/${invoiceId}`);
      const currentInvoice = res.data.data;
      const result = currentInvoice.items.map((row) => {
        const relatedArray = itemsQtyArray.filter((Item) => parseFloat(Item.newItemOut) !== 0)
          .find((Item) => Item.itemName?._id && Item.itemName?._id === row.itemName?._id)
        if (relatedArray) {
          const infoOut = relatedArray.newItemOut > 0 ? parseFloat(relatedArray.newItemOut) : 0
          const itemOut = (parseFloat(row.itemOut) || 0) - infoOut
          return {
            ...row, itemOut
          }
        }
        return row
      })
      const data = {
        items: result
      };
      return await axios.put(`${ENDPOINT_URL}/update-invoice/${invoiceId}`, data)
    } catch (error) { console.error(error); }
  }
  const handleUpdateMaintenance = async () => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/get-maintenance/${serviceId}`);
      const currentMaintenance = res.data.data;
      const result = currentMaintenance.items.map((row) => {
        const relatedArray = itemsQtyArray.filter((Item) => parseFloat(Item.newItemOut) !== 0)
          .find((Item) => Item.itemName?._id && Item.itemName?._id === row.itemName?._id)
        if (relatedArray) {
          const infoOut = relatedArray.newItemOut > 0 ? parseFloat(relatedArray.newItemOut) : 0
          const itemOut = (parseFloat(row.itemOut) || 0) - infoOut
          return {
            ...row, itemOut
          }
        }
        return row
      })
      const data = {
        items: result
      };
      return await axios.put(`${ENDPOINT_URL}/update-maintenance/${serviceId}`, data)
    } catch (error) { console.error(error); }
  }
  {/** Update Info end */ }
  {/** Delete Start */ }
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Deleted ' + ' O-' + relatedNumber,
      reason,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleQty = async () => {
    try {
      await axios.post(`${ENDPOINT_URL}/CalculateTotal`)
    } catch (error) {
      console.log(error)
    }
  }
  const handleDeleteUpdate = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/delete-itemOut/${DeleteId}`);
      if (res) {
        await handleCreateNotification();
        await handleQty()
        if (projectId) {
          await handleUpdatePurchase()
        } else if (invoiceId) {
          //Update Invoice
          await handleUpdateInvoice()
        } else if (serviceId) {
          await handleUpdateMaintenance()
        } else {
          console.log('no related');
        }
        handleCloseReasonDelete();
        handleDeleteOpenLoading();
      }
    }
    catch (error) {
      console.log('An error as occur in delete');
    }
  }
  {/** Delete End */ }
  const [open1, setOpen1] = React.useState(true);
  const toggleDrawer = () => {
    setOpen1(!open1);
  };
  const itemsArray = itemPurchaseView?.itemsQtyArray?.length < 5 ? [...itemPurchaseView.itemsQtyArray, ...Array(5 - itemPurchaseView.itemsQtyArray.length).fill({ itemName: '', itemDescription: '', newItemOut: '' })] : itemPurchaseView?.itemsQtyArray
  const columns = [
    { field: 'outNumber', headerName: '#', width: 90, renderCell: (params) => (<div> <span>O-0</span><span>{params.row.outNumber}</span> </div>) },
    { field: 'itemOutDate', headerName: 'Date', width: 100, type: 'date', valueGetter: (params) => new Date(params.row.itemOutDate), renderCell: (params) => dayjs(params.row.itemOutDate).format('DD/MM/YYYY') },
    { field: 'reason', headerName: 'Reason', width: 150 },
    { field: 'referenceInfo', headerName: 'Description', width: open1 ? 480 : 550 },
    { field: 'itemInfo', headerName: 'Item', width: open1 ? 80 : 130 },
    { field: 'itemDescriptionInfo', headerName: 'I-Description', width: open1 ? 80 : 130, renderCell: (params) => <span style={{ textTransform: 'uppercase' }}>{String(Array.isArray(params.value) ? params.value.join(', ') : (params.value || '')).toUpperCase()}</span> },
    {
      field: 'view', headerName: 'View', width: 50, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={ItemOInfoV.length === 0} onClick={() => handleOpenView(params.row._id)}>
              <VisibilityIcon style={{ color: '#202a5a' }} />
            </IconButton>
          </span>
        </ViewTooltip>
      )
    },
    {
      field: 'edit', headerName: 'Edit', width: 50, renderCell: (params) => (
        <EditTooltip title="Edit">
          <span>
            <IconButton disabled={ItemOInfoU.length === 0}>
              <NavLink to={`/ItemOutViewUpdate/${params.row._id}`} className='LinkName'>
                <EditIcon style={{ color: 'gray' }} />
              </NavLink>
            </IconButton>
          </span>
        </EditTooltip>

      )
    },
    {
      field: 'Delete', headerName: 'Delete', width: 50, renderCell: (params) => (
        <DeleteTooltip title="Delete">
          <span>                  <IconButton onClick={() => handleOpen(params.row._id)} disabled={ItemOInfoD.length === 0}>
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
    documentTitle: itemPurchaseView?.outNumber ? `Item-Out-O-${String(itemPurchaseView.outNumber).padStart(6, '0')}` : 'Item-Out',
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
              Item Out
            </Typography>
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
            <IconButton color="inherit" onClick={handleLogout}>
              <Logout style={{ color: 'white' }} />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={open1}>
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
                  <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                    <ViewTooltip>
                      <span>
                        <IconButton disabled={ItemOInfoC.length === 0}>
                          <NavLink to={'/ItemOutViewForm'} className='LinkName'>
                            <span className='btnCustomerAdding'>
                              <Add />
                            </span>
                          </NavLink>
                        </IconButton>
                      </span>
                    </ViewTooltip>
                    <button onClick={handleRefreshSearch} className='btnCustomer2'>Refresh Search</button>
                  </section>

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
                  <h2> Data successfully deleted</h2>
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
        <Box sx={{ ...style, width: 850 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseView} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <ViewTooltip title="Print" placement='left'>
            <IconButton onClick={handlePrint} style={{ position: 'relative', float: 'right' }}>
              <LocalPrintshop style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          {
            itemPurchaseView !== null ?
              <div>
                <Box hidden>
                  <div
                    ref={componentRef}
                    style={{
                      width: '100%',
                      padding: '10mm 12mm',
                      boxSizing: 'border-box',
                      color: '#0f172a',
                      fontFamily: 'Arial, Helvetica, sans-serif',
                      fontSize: '12px',
                      lineHeight: 1.4,
                      backgroundColor: '#ffffff',
                    }}
                  >
                    {/* Official Company Header */}
                    <div style={{ width: '100%', marginBottom: '10px', borderBottom: '2px solid #093170', paddingBottom: '8px' }}>
                      <PrintHeader branchId={itemPurchaseView.branchId || ''} />
                    </div>

                    {/* Voucher Title Banner */}
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 14px',
                        backgroundColor: '#093170',
                        color: '#ffffff',
                        borderRadius: '4px',
                        marginBottom: '16px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <span style={{ fontSize: '15px', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' }}>
                        ITEM OUT VOUCHER / BON DE SORTIE
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                        O-{String(itemPurchaseView.outNumber).padStart(6, '0')}
                      </span>
                    </div>

                    {/* Meta Information Box */}
                    <div
                      style={{
                        width: '100%',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        backgroundColor: '#f8fafc',
                        padding: '12px 16px',
                        marginBottom: '20px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                        <tbody>
                          <tr>
                            <td style={{ width: '14%', fontWeight: 'bold', color: '#475569', padding: '4px 0', verticalAlign: 'top' }}>
                              Date:
                            </td>
                            <td style={{ width: '36%', color: '#0f172a', padding: '4px 8px 4px 0', verticalAlign: 'top', fontWeight: '500' }}>
                              {dayjs(itemPurchaseView.itemOutDate).format('DD/MM/YYYY')}
                            </td>
                            <td style={{ width: '14%', fontWeight: 'bold', color: '#475569', padding: '4px 0', verticalAlign: 'top' }}>
                              Reason:
                            </td>
                            <td style={{ width: '36%', color: '#0f172a', padding: '4px 0', verticalAlign: 'top', fontWeight: '500', textTransform: 'capitalize' }}>
                              {itemPurchaseView.reason || '—'}
                            </td>
                          </tr>
                          <tr>
                            <td style={{ fontWeight: 'bold', color: '#475569', padding: '4px 0', verticalAlign: 'top' }}>
                              Reference:
                            </td>
                            <td style={{ color: '#0f172a', padding: '4px 8px 4px 0', verticalAlign: 'top', fontWeight: '600' }}>
                              {typeof itemPurchaseView.reference === 'object' && itemPurchaseView.reference !== null
                                ? (itemPurchaseView.reference.referenceName || itemPurchaseView.reference.name || '—')
                                : (itemPurchaseView.reference || '—')}
                            </td>
                            <td style={{ fontWeight: 'bold', color: '#475569', padding: '4px 0', verticalAlign: 'top' }}>
                              Issued By:
                            </td>
                            <td style={{ color: '#0f172a', padding: '4px 0', verticalAlign: 'top', fontWeight: '500' }}>
                              {itemPurchaseView.Create?.person || user?.data?.userName || '—'}
                            </td>
                          </tr>
                          {itemPurchaseView.description ? (
                            <tr>
                              <td style={{ fontWeight: 'bold', color: '#475569', padding: '4px 0', verticalAlign: 'top' }}>
                                Description:
                              </td>
                              <td colSpan={3} style={{ color: '#0f172a', padding: '4px 0', verticalAlign: 'top' }}>
                                {itemPurchaseView.description}
                              </td>
                            </tr>
                          ) : null}
                        </tbody>
                      </table>
                    </div>

                    {/* Items Table */}
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        marginBottom: '25px',
                        fontSize: '11.5px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <thead>
                        <tr style={{ backgroundColor: '#093170', color: '#ffffff' }}>
                          <th style={{ width: '6%', padding: '8px 10px', textAlign: 'center', border: '1px solid #093170', fontWeight: 'bold' }}>
                            #
                          </th>
                          <th style={{ width: '44%', padding: '8px 12px', textAlign: 'left', border: '1px solid #093170', fontWeight: 'bold' }}>
                            Item Name
                          </th>
                          <th style={{ width: '35%', padding: '8px 12px', textAlign: 'left', border: '1px solid #093170', fontWeight: 'bold' }}>
                            Description
                          </th>
                          <th style={{ width: '15%', padding: '8px 12px', textAlign: 'right', border: '1px solid #093170', fontWeight: 'bold' }}>
                            Qty
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {itemPurchaseView.itemsQtyArray
                          ?.filter((row) => parseFloat(row.newItemOut) > 0 || row.newDescription)
                          .map((row, i) => {
                            const itemId = row.itemName?._id || (typeof row.itemName === 'string' ? row.itemName : null);
                            const relatedUnit = itemId ? (item || []).find((Item1) => Item1._id === itemId) : null;
                            const rawName = typeof row.itemName === 'object' && row.itemName !== null
                              ? (row.itemName?.itemName || row.itemName?.itemDescription || '')
                              : String(row.itemName || '');
                            const brand = (relatedUnit?.itemBrand || row.itemName?.itemBrand || '').toString().trim().toUpperCase();
                            const displayName = brand ? `${rawName} (${brand})` : rawName;
                            const unitStr = (relatedUnit?.unit || row.itemName?.unit || '').toString().trim().toUpperCase();

                            if (row.newDescription) {
                              return (
                                <tr key={row.idRow || i} style={{ backgroundColor: '#e2e8f0', fontWeight: 'bold' }}>
                                  <td colSpan={4} style={{ padding: '7px 12px', border: '1px solid #cbd5e1', color: '#1e293b' }}>
                                    {row.newDescription}
                                  </td>
                                </tr>
                              );
                            }

                            return (
                              <tr key={row.idRow || i} style={{ backgroundColor: i % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                                <td style={{ padding: '7px 10px', textAlign: 'center', border: '1px solid #cbd5e1', color: '#64748b' }}>
                                  {i + 1}
                                </td>
                                <td style={{ padding: '7px 12px', textAlign: 'left', border: '1px solid #cbd5e1', fontWeight: '500', color: '#0f172a' }}>
                                  {displayName}
                                </td>
                                <td style={{ padding: '7px 12px', textAlign: 'left', border: '1px solid #cbd5e1', color: '#334155' }}>
                                  {row.itemDescription || '—'}
                                </td>
                                <td style={{ padding: '7px 12px', textAlign: 'right', border: '1px solid #cbd5e1', fontWeight: 'bold', color: '#093170' }}>
                                  {row.newItemOut} {unitStr}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                      <tfoot>
                        <tr style={{ backgroundColor: '#f1f5f9', fontWeight: 'bold' }}>
                          <td colSpan={3} style={{ padding: '9px 12px', textAlign: 'right', border: '1px solid #cbd5e1', color: '#334155' }}>
                            Total Items: {(itemPurchaseView.itemsQtyArray || []).filter((r) => parseFloat(r.newItemOut) > 0).length} | Total Quantity:
                          </td>
                          <td style={{ padding: '9px 12px', textAlign: 'right', border: '1px solid #cbd5e1', color: '#093170', fontSize: '13px' }}>
                            {(itemPurchaseView.itemsQtyArray || [])
                              .filter((row) => parseFloat(row.newItemOut) > 0)
                              .reduce((sum, r) => sum + (parseFloat(r.newItemOut) || 0), 0)
                              .toLocaleString()}
                          </td>
                        </tr>
                      </tfoot>
                    </table>

                    {/* Signatures Block */}
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: '35px',
                        marginBottom: '25px',
                        pageBreakInside: 'avoid',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          width: '45%',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          padding: '12px 14px',
                          backgroundColor: '#fafafa',
                          boxSizing: 'border-box',
                        }}
                      >
                        <p style={{ margin: '0 0 6px', fontWeight: 'bold', fontSize: '11px', color: '#1e293b', textTransform: 'uppercase' }}>
                          Store Manager / Responsable Dépôt
                        </p>
                        <div style={{ height: '55px', borderBottom: '1px dashed #94a3b8', marginBottom: '8px' }}></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#64748b' }}>
                          <span>Name & Signature:</span>
                          <span>Date: _____/_____/202___</span>
                        </div>
                      </div>

                      <div
                        style={{
                          width: '45%',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          padding: '12px 14px',
                          backgroundColor: '#fafafa',
                          boxSizing: 'border-box',
                        }}
                      >
                        <p style={{ margin: '0 0 6px', fontWeight: 'bold', fontSize: '11px', color: '#1e293b', textTransform: 'uppercase' }}>
                          Receiver / Destinataire
                        </p>
                        <div style={{ height: '55px', borderBottom: '1px dashed #94a3b8', marginBottom: '8px' }}></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#64748b' }}>
                          <span>Name & Signature:</span>
                          <span>Date: _____/_____/202___</span>
                        </div>
                      </div>
                    </div>

                    {/* Official Footer */}
                    <div style={{ width: '100%', marginTop: '30px', pageBreakInside: 'avoid' }}>
                      <PrintFooter branchId={itemPurchaseView.branchId || ''} />
                    </div>
                  </div>
                </Box>
                <Typography id="modal-modal-title" variant="h6" component="h2">
                  <span>{itemPurchaseView.Create?.person || ''} </span><span> Created O-{String(itemPurchaseView.outNumber).padStart(6, '0')}</span> on <span>{itemPurchaseView.Create?.dateComment || ''}</span>
                </Typography>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                  <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                    <Grid item xs={12}>
                      <Box sx={{ height: 600, width: '100%' }}>
                        <Table style={{ marginBottom: '5px' }}>
                          <TableBody>
                            <TableRow>
                              <TableCell>Out Date</TableCell>
                              <TableCell colSpan={3}>{dayjs(itemPurchaseView.itemOutDate).format('DD/MM/YYYY')}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Reason</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView.reason !== undefined ? itemPurchaseView.reason : ''}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Reference</TableCell>
                              <TableCell colSpan={3}>
                                {typeof itemPurchaseView.reference === 'object' && itemPurchaseView.reference !== null
                                  ? (itemPurchaseView.reference.referenceName || itemPurchaseView.reference.name || '')
                                  : (itemPurchaseView.reference || '')}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Description</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView.description !== undefined ? itemPurchaseView.description : ''}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                        <TableContainer sx={{ maxHeight: 400, marginBottom: '5px' }}>
                          <Table aria-label="collapsible table" stickyHeader>
                            <TableHead>
                              <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Item</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Qty</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {
                                itemPurchaseView.itemsQtyArray?.filter((row) => parseFloat(row.newItemOut) > 0 || row.newDescription)
                                  .map((row, i) => {
                                    const itemId = row.itemName?._id || (typeof row.itemName === 'string' ? row.itemName : null);
                                    const relatedUnit = itemId ? (item || []).find((Item1) => Item1._id === itemId) : null;
                                    const rawName = typeof row.itemName === 'object' && row.itemName !== null
                                      ? (row.itemName?.itemName || row.itemName?.itemDescription || '')
                                      : String(row.itemName || '');
                                    const brand = (relatedUnit?.itemBrand || row.itemName?.itemBrand || '').toString().trim().toUpperCase();
                                    const displayName = brand ? `${rawName} (${brand})` : rawName;
                                    const unitStr = (relatedUnit?.unit || row.itemName?.unit || '').toString().trim().toUpperCase();

                                    return (
                                      <TableRow key={row.idRow || i}>
                                        {
                                          row.newDescription ?
                                            <TableCell colSpan={4} sx={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>{row.newDescription}</TableCell>
                                            :
                                            <>
                                              <TableCell>{i + 1}</TableCell>
                                              <TableCell>{displayName}</TableCell>
                                              <TableCell>{row.itemDescription || '—'}</TableCell>
                                              <TableCell>{row.newItemOut} {unitStr}</TableCell>
                                            </>
                                        }

                                      </TableRow>
                                    )
                                  })
                              }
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
            Why do you want to delete: O-{relatedNumber}?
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
                <button type='submit' className='btnCustomer' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>

        </Box>
      </Modal>
    </div>
  )
}

export default ItemOutViewAdmin
