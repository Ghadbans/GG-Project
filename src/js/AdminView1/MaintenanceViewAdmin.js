import React, { useEffect, useState } from 'react'
import ConfirmDeleteModal from '../component/ConfirmDeleteModal';
import './view.css'
import './PageView/Chartview.css';
import SidebarDash from '../component/SidebarDash'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {  NavLink, useNavigate } from 'react-router-dom';
import {  Table, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Modal, Box, Grid, FormControl, InputLabel, Select, MenuItem, Backdrop, Autocomplete, TextField, Pagination  } from '@mui/material';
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
import { Add, Close, MailOutline, Assignment as AssignmentIcon, Build as BuildIcon, HourglassEmpty as HourglassEmptyIcon, EventRepeat as EventRepeatIcon, Cancel as CancelIcon, ReceiptLong as ReceiptIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Logout from '../component/NetworkLogoutIcon';
import Image from '../img/no-data.png';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';
import { isNativeMobile, useIsMobile } from '../utils/isMobile';
import MobileCardList from '../component/MobileCardList';
import { renderStatusBadge } from '../utils/formatUtils';
import { notifyError, notifyWarning } from '../utils/nonBlockingDialog';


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
function MaintenanceViewAdmin() {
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

  const isOwner = user?.data?.userName === 'GG';
  const MaintenanceInfoC = grantAccess.filter((row) => (row.moduleName === "Maintenance" || row.moduleName === "Maintenance-Order") && row.access.createM === true);
  const MaintenanceInfoV = grantAccess.filter((row) => (row.moduleName === "Maintenance" || row.moduleName === "Maintenance-Order") && row.access.viewM === true);
  const MaintenanceInfoU = grantAccess.filter((row) => (row.moduleName === "Maintenance" || row.moduleName === "Maintenance-Order") && row.access.editM === true);
  const MaintenanceInfoD = grantAccess.filter((row) => (row.moduleName === "Maintenance" || row.moduleName === "Maintenance-Order") && row.access.deleteM === true);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [maintenance, setMaintenance] = useState([]);
  const [newPurchase, setNewPurchase] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const {
    searchTerm,
    setSearchTerm,
    filterField,
    setFilterField,
    filterOperator,
    setFilterOperator,
    filterValue,
    setFilterValue,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
  } = useModuleSearchState('maintenance');
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    open: 0,
    pending: 0,
    pendingVerification: 0,
    close: 0,
    converted: 0,
    reschedule: 0,
    cancel: 0
  });
  const limit = isMobile ? 30 : 100;
  const [totalPage, SetTotalPage] = useState(0);
  const [totalItemCount, setTotalItemCount] = useState(0);

  const fetchItems = async (page, searchTerm, filterField, filterValue, statusFilter, filterOp = filterOperator) => {
    try {
      const statusParam = statusFilter && statusFilter !== 'ALL' ? `&status=${encodeURIComponent(statusFilter)}` : '';
      const res = await axios.get(`${ENDPOINT_URL}/maintenance-Information?page=${page + 1}&limit=${limit}&search=${encodeURIComponent((searchTerm || '').trim())}&filterField=${encodeURIComponent((filterField || '').trim())}&filterOperator=${encodeURIComponent((filterOp || 'contains').trim())}&filterValue=${encodeURIComponent((filterValue || '').trim())}${statusParam}`);
      const formatDate = (res.data.itemI || []).map((item) => {
        const isConverted = (item.status === 'Close' && (item.Converted === true || item.Converted === 'true')) || item.status === 'Converted' || (item.Converted === true || item.Converted === 'true');
        const rawNum = String(item.serviceNumber || '').replace(/^M-0*/i, '');
        return {
          ...item,
          id: item._id,
          status: isConverted ? 'Converted' : item.status,
          serviceNumber: "M-00" + rawNum,
          dateField: dayjs(item.serviceDate).format('DD/MM/YYYY'),
          visit: dayjs(item.visitDate).format('DD/MM/YYYY'),
        };
      });
      SetTotalPage(Math.ceil(res.data.totalItem / limit));
      setTotalItemCount(res.data.totalItem || 0); // Ensure totalPage is correctly calculated
      if (res.data.statusCounts) {
        setStatusCounts(res.data.statusCounts);
      }
      setMaintenance(formatDate);
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false);
    }
  };
  const handleRefreshSearch = () => {
    fetchItems(page, searchTerm, filterField, filterValue, statusFilter);
  };

  useEffect(() => {
    fetchItems(page, searchTerm, filterField, filterValue, statusFilter, filterOperator);
  }, [page, searchTerm, filterField, filterValue, statusFilter, filterOperator]);

  const handleStatusClick = (statusKey) => {
    if (statusFilter.toLowerCase() === statusKey.toLowerCase() && statusKey !== 'ALL') {
      setStatusFilter('ALL');
    } else {
      setStatusFilter(statusKey);
    }
    setPage(0);
  };



  const handlePageChange = (newPage) => {
    setPage(newPage); // Update page state (convert to 0-based index)
  };




  const [loading, setLoading] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [modalDeleteOpenLoading, setModalDeleteOpenLoading] = useState(false);
  {/** Loading Update View Start */ }
  const handleOpenLoading = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    handleCloseUpdate();
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleCloseLoading = () => {
    setLoadingOpenModal(false);
    setLoading(false);
    fetchItems(page, searchTerm, filterField, filterValue, statusFilter);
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
    fetchItems(page, searchTerm, filterField, filterValue, statusFilter);
  }

  const handleOpenOffline = () => {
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
  const [open1, setOpen1] = useState(false);
  const [updateId, setUpdateId] = useState(null)
  const [status, setStatus] = useState("");
  const [action, setAction] = useState("");
  const [reason, setReason] = useState("");
  const [invoiceN, setInvoiceN] = useState(0)
  {/** Update Invoice Status start */ }
  useEffect(() => {
    if (updateId !== null) {
      axios.get(`${ENDPOINT_URL}/get-maintenance/${updateId}`)
        .then(res => {
          // get the response data here
          setStatus(res.data.data.status);
          setAction(res.data.data.action);
          setInvoiceN(res.data.data.serviceNumber);
        })
        .catch(error => {
          // Handle errors
          console.error('Error fetching data:', error);
        });
    }
  }, [updateId]);
  const handleCreateComment = async () => {
    const data = {
      idInfo: updateId,
      person: user.data.userName,
      reason: status + ' M-' + invoiceN,
      dateNotification: new Date()
    };
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification/`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleSubmitUpdateStatus = async (e) => {
    e.preventDefault();
    const data = {
      status
    };
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-maintenance/${updateId}`, data)
      if (res) {
        handleOpenLoading();
        handleCreateComment();
      }
    } catch (error) {
      console.error('Error making POST request:', error);
    }
  }
  {/** Update Invoice Status End */ }
  const handleOpenUpdate = (id) => {
    const target = maintenance.find(m => m._id === id);
    if (target) {
      const isConverted = (target.status === 'Close' && (target.Converted === true || target.Converted === 'true')) || target.status === 'Converted' || (target.Converted === true || target.Converted === 'true');
      if (isConverted) {
        return;
      }
    }
    setOpen1(true);
    setUpdateId(id);
  };
  const handleCloseUpdate = () => {
    setOpen1(false);
    setUpdateId(null);
  };
  const [selectedRows, setSelectedRows] = useState([]);
  const [openDeleteMultiple, setOpenDeleteMultiple] = useState(false);

  const handleOpenMultiple = () => {
    setOpenDeleteMultiple(true);
  };
  const handleCloseMultiple = () => {
    setOpenDeleteMultiple(false);
  };
  const [openDeleteAll, setOpenDeleteAll] = useState(false);

  const handleOpenAll = () => {
    setOpenDeleteAll(true);
  };
  const handleCloseAll = () => {
    setOpenDeleteAll(false);
  };
  const [openReasonDelete, setOpenReasonDelete] = useState(false);

  const handleOpenReasonDelete = (e) => {
    e.preventDefault()
    setOpenReasonDelete(true);
  };
  const handleCloseReasonDelete = () => {
    setOpenReasonDelete(false);
  };

  const handleDelete = async () => {
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/delete-maintenance/${DeleteId}`);
      if (res) {
        setOpen(false);
        handleDeleteOpenLoading();
      }
    } catch (error) {
      notifyError("try again");
    }
  };
  const [MaintenanceDeleted, setMaintenanceDeleted] = useState([])
  useEffect(() => {
    const fetchFunction = async () => {
      const deletePromises = selectedRows.map(async (idToDelete) => {
        return axios.get(`${ENDPOINT_URL}/get-maintenance/${idToDelete}`)
      })
      try {
        const res = await Promise.all(deletePromises);
        setMaintenanceDeleted(res.map((row) => 'M-' + row.data.data.serviceNumber))
      } catch (error) {
        console.log(error)
      }
    }
    if (selectedRows && selectedRows.length > 0) {
      fetchFunction()
    } else {
      setMaintenanceDeleted([])
    }
  }, [selectedRows])
  const infoFromState = (selectedRows || []).map(id => {
    const found = maintenance.find(m => m._id === id || m.id === id);
    return found?.serviceNumber || '';
  }).filter(Boolean);
  const info = infoFromState.length > 0 ? infoFromState.join(', ') : (MaintenanceDeleted.length > 0 ? MaintenanceDeleted.join(', ') : (selectedRows.length > 0 ? `${selectedRows.length} record(s)` : ''));
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Deleted ' + (info || 'Maintenance record(s)'),
      reason,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleDeleteMany = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    const input = document.getElementById("confirmDeleteBulk");
    if (input && input.value !== "DELETE") {
      notifyWarning("Please type DELETE to confirm");
      return;
    }
    const deletePromises = selectedRows.map(async (idToDelete) => {
      return axios.delete(`${ENDPOINT_URL}/delete-maintenance/${idToDelete}`)
    })
    try {
      const res = await Promise.all(deletePromises);
      if (res) {
        handleCreateNotification();
        setOpenReasonDelete(false);
        setOpenDeleteAll(false);
        setOpenDeleteMultiple(false);
        setSelectedRows([]);
        setReason('');
        handleDeleteOpenLoading();
      }
    } catch (error) {
      console.log(error);
      notifyWarning("Error deleting records. Please try again.");
    }
  }
  {/** search start */ }
  const [searchMaintenance, setSearchMaintenance] = useState("");
  useState(() => {
    const storedValue = localStorage.getItem('QuickFilterMaintenance');
    if (storedValue) {
      setSearchMaintenance(storedValue)
    }

  })
  const [filterModel, setFilterModel] = React.useState({
    items: [],
    quickFilterExcludeHiddenColumns: true,
    quickFilterValues: searchTerm ? searchTerm.split(/\s+/).filter(Boolean) : [],
  });
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});
  const handelHiddenColumn = (newHidden) => {
    setColumnVisibilityModel(newHidden)
    localStorage.setItem('HiddenColumnsMaintenance', JSON.stringify(newHidden))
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
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterMaintenanceTst'));
    if (storedQuick) {
      const searchTerm = storedQuick.quickFilterValues?.join(' ') || '';
      setSearchTerm(searchTerm);
      setFilterModel(storedQuick)
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsMaintenance'))
    if (storedColumns) {
      setColumnVisibilityModel(storedColumns)
    }

  }, [searchMaintenance])
  {/** search end */ }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const columns = [
    { field: 'serviceNumber', headerName: 'Service#', width: 110 },
    { field: 'customer', headerName: 'Customer Name', width: sideBar ? 180 : 220, valueGetter: (params) => (params.row?.customerName?.Customer || params.row?.customerName?.customerName || (typeof params.row?.customerName === 'string' ? params.row.customerName : '') || '') },
    { field: 'brand', headerName: 'Item Brand', width: sideBar ? 100 : 140, },
    {
      field: 'status', headerName: 'Status', width: 155, renderCell: (params) => {
        const isConverted = (params.row.status === 'Close' && (params.row.Converted === true || params.row.Converted === 'true')) || params.row.status === 'Converted' || (params.row.Converted === true || params.row.Converted === 'true');
        const displayStatus = isConverted ? 'Converted' : params.row.status;
        if (!isConverted && String(displayStatus || '').trim().toLowerCase() === 'pending verification') {
          const agentRaw = String(params.row?.closureRequestedByAgentId || 'beirut-ops').trim();
          const agentLabel = `${agentRaw.split(/[-_\s]+/)[0].toUpperCase()} (AI Agent)`;
          const photoCount = Array.isArray(params.row?.fieldEvidence) ? params.row.fieldEvidence.length : 0;
          return (
            <Tooltip title={`Requested by ${agentLabel} · ${photoCount} field photo(s) attached — ready for supervisor/office review`}>
              <span style={{
                display: 'inline-block',
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '10.5px',
                fontWeight: 800,
                backgroundColor: '#fef3c7',
                color: '#1e3a8a',
                border: '1px solid #f59e0b',
                whiteSpace: 'nowrap',
              }}>
                Pending Verification
              </span>
            </Tooltip>
          );
        }
        return renderStatusBadge(displayStatus);
      }
    },
    { field: 'defectDescription', headerName: 'Defect', width: sideBar ? 130 : 150 },
    { field: 'itemDescriptionInfo', headerName: 'I-Description', width: sideBar ? 130 : 150, renderCell: (params) => <span style={{ textTransform: 'uppercase' }}>{String(Array.isArray(params.value) ? params.value.join(', ') : (params.value || '')).toUpperCase()}</span> },
    {
      field: 'technicianAssign',
      headerName: 'Technician',
      width: 130,
      valueGetter: (params) => {
        const raw = params.row?.technicianAssign || '';
        return typeof raw === 'object' && raw !== null ? (raw.employeeName || raw.name || '') : String(raw);
      }
    },
    { field: 'dateField', headerName: 'Service Date', width: 120 },
    { field: 'action', headerName: 'Action', width: 70, renderCell: (params) => { params.row.action !== undefined ? params.row.action : '' } },
    {
      field: 'view', headerName: 'View', width: 40, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={MaintenanceInfoV.length === 0}>
              <NavLink to={`/MaintenanceViewInformation/${params.row._id}`} className='LinkName'>
                <VisibilityIcon style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>

      )
    },
    {
      field: 'edit', headerName: 'Edit', width: 40, renderCell: (params) => {
        const isConverted = (params.row.status === 'Close' && (params.row.Converted === true || params.row.Converted === 'true')) || params.row.status === 'Converted' || (params.row.Converted === true || params.row.Converted === 'true');
        return (
          <EditTooltip title={isConverted ? "Cannot edit or change status of converted maintenance order until linked invoice is deleted" : "Edit"}>
            <span>
              <IconButton onClick={() => handleOpenUpdate(params.row._id)} disabled={isConverted || (!isOwner && MaintenanceInfoU.length === 0)}>
                <EditIcon style={{ color: (isConverted || (!isOwner && MaintenanceInfoU.length === 0)) ? 'lightgray' : 'gray' }} />
              </IconButton>
            </span>
          </EditTooltip>
        );
      }
    },
    {
      field: 'Delete', headerName: 'Delete', width: 40, renderCell: (params) => (
        <DeleteTooltip title="Delete">
          <span>                                <IconButton onClick={handleOpenAll} disabled={!isOwner && MaintenanceInfoD.length === 0}>
            <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
          </IconButton>
          </span>
        </DeleteTooltip>
      )
    },
  ]

  if (isMobile) {
    return loadingData ? (
      <div style={{ position: 'relative', top: '120px', textAlign: 'center' }}>
        <Loader />
      </div>
    ) : (
      <Box sx={{ width: '100%', py: 1 }}>
        <MobileCardList
          type="maintenance"
          data={maintenance}
          searchPlaceholder="Search job cards, clients, brands, defects..."
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          page={page}
          totalCount={totalItemCount}
          onPageChange={setPage}
          loading={loadingData}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusClick}
          statusCounts={statusCounts}
        />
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
              Maintenance
            </Typography>
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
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
            <SidebarDash />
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
          <Container maxWidth="none" sx={{ mt: 0.5, px: { xs: 1, sm: 2 } }} >
            {/* Status Summary Filter Cards Grid */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(3, 1fr)',
                  md: 'repeat(4, 1fr)',
                  lg: 'repeat(7, 1fr)',
                },
                gap: 1,
                mb: 0.75,
                mt: 0.25,
              }}
            >
              {[
                { key: 'ALL', label: 'ALL ORDERS', count: statusCounts.all, color: '#30368a', bgLight: '#eef2ff', icon: <AssignmentIcon sx={{ fontSize: 15, color: '#30368a' }} /> },
                { key: 'Open', label: 'OPEN', count: statusCounts.open, color: '#1976d2', bgLight: '#e3f2fd', icon: <BuildIcon sx={{ fontSize: 15, color: '#1976d2' }} /> },
                { key: 'Pending', label: 'PENDING', count: statusCounts.pending, color: '#ed6c02', bgLight: '#fff3e0', icon: <HourglassEmptyIcon sx={{ fontSize: 15, color: '#ed6c02' }} /> },
                { key: 'Pending Verification', label: 'PENDING VERIFICATION', count: statusCounts.pendingVerification || 0, color: '#b45309', bgLight: '#fef3c7', icon: <CheckCircleIcon sx={{ fontSize: 15, color: '#1e3a8a' }} /> },
                { key: 'Close', label: 'CLOSED', count: statusCounts.close, color: '#2e7d32', bgLight: '#e8f5e9', icon: <CheckCircleIcon sx={{ fontSize: 15, color: '#2e7d32' }} /> },
                { key: 'Converted', label: 'CONVERTED', count: statusCounts.converted, color: '#00838f', bgLight: '#e0f7fa', icon: <ReceiptIcon sx={{ fontSize: 15, color: '#00838f' }} /> },
                { key: 'Reschedule', label: 'RESCHEDULE', count: statusCounts.reschedule, color: '#9c27b0', bgLight: '#f3e5f5', icon: <EventRepeatIcon sx={{ fontSize: 15, color: '#9c27b0' }} /> },
                { key: 'Cancel', label: 'CANCEL', count: statusCounts.cancel, color: '#d32f2f', bgLight: '#ffebee', icon: <CancelIcon sx={{ fontSize: 15, color: '#d32f2f' }} /> },
              ].map((card) => {
                const isSelected = statusFilter.toLowerCase() === card.key.toLowerCase();
                return (
                  <Box
                    key={card.key}
                    onClick={() => handleStatusClick(card.key)}
                    sx={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      p: '6px 10px',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      border: isSelected ? `2px solid ${card.color}` : '1px solid #e2e8f0',
                      boxShadow: isSelected
                        ? `0 4px 12px -2px ${card.color}33, 0 2px 4px -1px rgba(0, 0, 0, 0.06)`
                        : '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
                      transform: isSelected ? 'translateY(-1px)' : 'none',
                      transition: 'all 0.15s ease-in-out',
                      '&:hover': {
                        boxShadow: `0 4px 10px -2px ${card.color}25, 0 2px 4px -1px rgba(0, 0, 0, 0.06)`,
                        transform: 'translateY(-1px)',
                        borderColor: card.color,
                      },
                    }}
                  >
                    {/* Top Active Highlight Bar */}
                    {isSelected && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '3px',
                          backgroundColor: card.color,
                        }}
                      />
                    )}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.25 }}>
                      <Typography
                        sx={{
                          fontSize: '9.5px',
                          fontWeight: 700,
                          letterSpacing: '0.4px',
                          color: isSelected ? card.color : '#64748b',
                          textTransform: 'uppercase',
                        }}
                      >
                        {card.label}
                      </Typography>
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          backgroundColor: card.bgLight,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {card.icon}
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                      <Typography
                        sx={{
                          fontSize: '16px',
                          fontWeight: 800,
                          color: isSelected ? card.color : '#1e293b',
                          lineHeight: 1.1,
                        }}
                      >
                        {(card.count || 0).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
            {
              loadingData ? <div >
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5, mt: 0.25 }}>
                    <Box>
                      {maintenance.length > 0 && selectedRows.length > 1 && selectedRows.length < maintenance.length && (
                        <button disabled={user.data.role !== 'CEO'} onClick={handleOpenAll} className='btnCustomer2'>Delete multiple</button>
                      )}
                      {maintenance.length > 0 && selectedRows.length === maintenance.length && (
                        <button onClick={handleOpenAll} disabled={user.data.role !== 'CEO'} className='btnCustomer2'>Delete all</button>
                      )}
                    </Box>
                    {!isNativeMobile() && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ViewTooltip>
                          <span>
                            <IconButton disabled={!isOwner && MaintenanceInfoC.length === 0} size="small">
                              <NavLink to={'/MaintenanceFormView'} className='LinkName'>
                                <span className='btnCustomerAdding'>
                                  <Add sx={{ fontSize: 18 }} />
                                </span>
                              </NavLink>
                            </IconButton>
                          </span>
                        </ViewTooltip>
                        <button onClick={handleRefreshSearch} className='btnCustomer2' style={{ height: '32px', lineHeight: '32px', padding: '0 12px' }}>Refresh Search</button>
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ height: isNativeMobile() ? 'auto' : 'calc(100vh - 200px)', minHeight: 380, width: '100%' }}>
                    {isNativeMobile() ? (
                      <MobileCardList
                        type="maintenance"
                        data={maintenance}
                        searchPlaceholder="Search job cards, clients, brands, defects..."
                        searchValue={searchTerm}
                        onSearchChange={setSearchTerm}
                        page={page}
                        totalCount={totalItemCount}
                        onPageChange={setPage}
                        loading={loadingData}
                        statusFilter={statusFilter}
                        onStatusFilterChange={handleStatusClick}
                        statusCounts={statusCounts}
                      />
                    ) : (
                      <>
                        <DataGrid
                          paginationMode="server"
                          filterMode="server"
                          rowCount={totalItemCount}
                          paginationModel={{ page: page, pageSize: limit }}
                          onPaginationModelChange={(newModel) => handlePageChange(newModel.page)}
                          rows={maintenance}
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
                          rowSelectionModel={selectedRows}
                          filterModel={filterModel}
                          onFilterModelChange={(newModel) => handleFilter(newModel)}
                          columnVisibilityModel={columnVisibilityModel}
                          onColumnVisibilityModelChange={handelHiddenColumn}
                          sx={{ width: '100%', backgroundColor: 'white', padding: '10px' }}
                        />
                        <Pagination count={totalPage} page={page + 1} onChange={(e, value) => setPage(value - 1)} color="primary" sx={{ position: 'relative', top: '-52px', display: 'flex', justifyContent: 'center', width: 'fit-content', margin: '0 auto' }} />
                      </>
                    )}
                  </Box>

                </div>)
            }
          </Container>
        </Box>
      </Box>
      <ConfirmDeleteModal open={open} handleClose={handleClose} handleDelete={handleDelete} itemName={maintenance.find(m => m._id === DeleteId)?.serviceNumber || "this maintenance record"} />
      <Modal disableEnforceFocus disableRestoreFocus
        open={openDeleteMultiple}
        onClose={handleCloseMultiple}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <div style={{ justifyContent: 'center', textAlign: 'center' }}>
            <h2>Do you want to Delete ?</h2>
            <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All selected rows will be deleted</p>
            <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
              <button className='btnCustomer2' onClick={handleDeleteMany}>
                Delete
              </button>
              <button className='btnCustomer' onClick={handleCloseMultiple}>
                Cancel
              </button>
            </div>
          </div>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openDeleteAll}
        onClose={handleCloseAll}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <div style={{ justifyContent: 'center', textAlign: 'center' }}>
            <h2>Do you want to Delete ?</h2>
            {
              selectedRows.length === 1 && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> Selected rows will be deleted</p>
              )
            }
            {
              selectedRows.length > 1 && selectedRows.length < maintenance.length && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All selected rows will be deleted</p>
              )
            }
            {
              selectedRows.length === maintenance.length && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All rows will be deleted</p>
              )
            }
            <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
              <button className='btnCustomer2' onClick={handleOpenReasonDelete}>
                Delete
              </button>
              <button className='btnCustomer' onClick={handleCloseAll}>
                Cancel
              </button>
            </div>
          </div>
        </Box>
      </Modal>

      {/** Modal for Deciding to Delete Invoice End */}
      {/** Modal for Updating Invoice Status Start */}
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
            Update Estimate Status
          </Typography>
          <form onSubmit={handleSubmitUpdateStatus}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <FormControl sx={{ width: '100%' }}>
                  <InputLabel id="status">Status</InputLabel>
                  <Select
                    required
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    name="status"
                    label="status"
                    defaultValue="Open"
                  >
                    <MenuItem value="Open">Open</MenuItem>
                    <MenuItem value="Reschedule">Reschedule</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Cancel">Cancel</MenuItem>
                    <MenuItem disabled={action === undefined || action === 'Carry-In'} value="Close">Close</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <br />
              <Grid item xs={12}>
                <button className='btnCustomer' style={{ width: '100%' }}>Update</button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
      {/** Modal for Updating Invoice Status End */}
      {/** Modal for loading Update Status Start */}
      <Modal disableEnforceFocus disableRestoreFocus
        open={loadingOpenModal}
        onClose={handleCloseLoading}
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
                <button onClick={handleCloseLoading} className='btnCustomer'>
                  Close
                </button>
              </div>
            </div>
          )}
        </Box>
      </Modal>
      {/** Modal for loading Update Status End */}
      {/** Modal for loading Delete Invoice Start */}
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
        open={openReasonDelete}
        onClose={handleCloseReasonDelete}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <ViewTooltip title="Close" placement="left">
            <IconButton onClick={handleCloseReasonDelete} style={{ position: "relative", float: "right" }}>
              <Close style={{ color: "#202a5a" }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Why do you want to delete: {info || (selectedRows.length > 1 ? `${selectedRows.length} selected orders` : 'this maintenance order')}?
          </Typography>
          <form onSubmit={handleDeleteMany}>
            <Grid container style={{ alignItems: "center", padding: "15px" }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id="reason"
                  name="reason"
                  multiline
                  rows={2}
                  value={reason}
                  placeholder="Reason"
                  onChange={(e) => setReason(e.target.value)}
                  label="Reason"
                  sx={{ width: "100%", backgroundColor: "white" }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" sx={{ mb: 1, mt: 1 }}>
                  Type <span style={{ color: "red", fontWeight: "bold" }}>DELETE</span> to confirm bulk action:
                </Typography>
                <TextField fullWidth size="small" placeholder="Type DELETE here" id="confirmDeleteBulk" autoFocus />
              </Grid>
              <Grid item xs={12}>
                <button
                  type="submit"
                  className="btnCustomer"
                  style={{ width: "100%" }}
                  onClick={(e) => {
                    const input = document.getElementById("confirmDeleteBulk");
                    if (input && input.value !== "DELETE") {
                      e.preventDefault();
                      notifyWarning("Please type DELETE to confirm");
                    }
                  }}
                >
                  Confirm Bulk Delete
                </button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
    </div>
  )
}

export default MaintenanceViewAdmin


