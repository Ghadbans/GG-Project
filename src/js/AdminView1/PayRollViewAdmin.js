import React, { useEffect, useState } from 'react'
import './view.css'
import './PageView/Chartview.css';
import SidebarDashE2 from '../component/SidebarDashE2'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { NavLink, useNavigate } from 'react-router-dom';
import { Table, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Modal, Box, Grid, FormControl, InputLabel, Select, MenuItem, Backdrop, Autocomplete, TextField, Chip, Button } from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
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
import { cachedGet, invalidateCache } from '../utils/apiCache';
import { ENDPOINT_URL } from '../apiConfig';
import { useModuleSearchState } from '../hooks/useModuleSearchState';
import { extractDataGridFilterParams } from '../utils/dataGridFilterUtils';
import { Add, Close, MailOutline, Person2Outlined, PersonOffRounded } from '@mui/icons-material';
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
import { useIsMobile } from '../utils/isMobile';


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
function PayRollViewAdmin() {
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

  const PRollInfoC = grantAccess.filter((row) => row.moduleName === "Pay-Roll" && row.access.createM === true);
  const PRollInfoV = grantAccess.filter((row) => row.moduleName === "Pay-Roll" && row.access.viewM === true);
  const PRollInfoU = grantAccess.filter((row) => row.moduleName === "Pay-Roll" && row.access.editM === true);
  const PRollInfoD = grantAccess.filter((row) => row.moduleName === "Pay-Roll" && row.access.deleteM === true);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [open1, setOpen1] = React.useState(true);
  const toggleDrawer = () => {
    setOpen1(!open1);
  };
  const [loadingData, setLoadingData] = useState(true);
  const [customer, setCustomer] = useState([]);
  const [searchCustomer, setSearchCustomer] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [reason, setReason] = useState("");
  useState(() => {
    const storedValue = localStorage.getItem('QuickFilterPayRoll');
    if (storedValue) {
      setSearchCustomer(storedValue)
    }

  })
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
  } = useModuleSearchState('payroll');
  const limit = 100;
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [totalPage, SetTotalPage] = useState(0);
  const [totalItemCount, setTotalItemCount] = useState(0);
  const [periodMode, setPeriodMode] = useState('month'); // 'month' | 'year' | 'all'
  const [selectedYear, setSelectedYear] = useState(() => dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState(() => dayjs().month() + 1); // 1-12
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'Paid' | 'UnPaid'
  const [kpiSummary, setKpiSummary] = useState({
    all: { count: 0, totalFC: 0, totalUSD: 0 },
    paid: { count: 0, totalFC: 0, totalUSD: 0 },
    unpaid: { count: 0, totalFC: 0, totalUSD: 0 },
  });

  const handlePrevPeriod = () => {
    if (periodMode === 'month') {
      if (selectedMonth === 1) {
        setSelectedMonth(12);
        setSelectedYear((y) => y - 1);
      } else {
        setSelectedMonth((m) => m - 1);
      }
      setPage(0);
    } else if (periodMode === 'year') {
      setSelectedYear((y) => y - 1);
      setPage(0);
    }
  };

  const handleNextPeriod = () => {
    if (periodMode === 'month') {
      if (selectedMonth === 12) {
        setSelectedMonth(1);
        setSelectedYear((y) => y + 1);
      } else {
        setSelectedMonth((m) => m + 1);
      }
      setPage(0);
    } else if (periodMode === 'year') {
      setSelectedYear((y) => y + 1);
      setPage(0);
    }
  };

  const handleStatusCardClick = (nextStatus) => {
    setStatusFilter((prev) => (prev === nextStatus && nextStatus !== 'ALL' ? 'ALL' : nextStatus));
    setPage(0);
  };

  const formatFC = (n) => {
    const num = parseFloat(n || 0);
    const abs = Math.abs(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return num < 0 ? `-FC ${abs}` : `FC ${abs}`;
  };
  const formatUSD = (n) => {
    const num = parseFloat(n || 0);
    const abs = Math.abs(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return num < 0 ? `-$${abs}` : `$${abs}`;
  };

  useEffect(() => {
    if (debouncedSearchTerm === searchTerm) return;
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(0);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);
  const fetchItems = async (
    pageArg = page,
    searchArg = debouncedSearchTerm,
    fieldArg = filterField,
    valueArg = filterValue,
    modeArg = periodMode,
    yearArg = selectedYear,
    monthArg = selectedMonth,
    statusArg = statusFilter
  ) => {
    try {
      const qs = new URLSearchParams({
        page: String(pageArg + 1),
        limit: String(limit),
        search: String(searchArg || '').trim(),
        filterField: String(fieldArg || '').trim(),
        filterOperator: String(filterOperator || 'contains').trim(),
        filterValue: String(valueArg || '').trim(),
        periodMode: String(modeArg || 'all'),
        year: String(yearArg || ''),
        month: String(monthArg || ''),
        status: String(statusArg || 'ALL'),
      });
      const res = await axios.get(`${ENDPOINT_URL}/payRoll-Information?${qs.toString()}`);
      const formatDate = (res.data?.itemI || []).map((item) => ({
        ...item,
        id: item._id,
      }));
      setCustomer(formatDate);
      SetTotalPage(res.data?.totalPages || 0);
      setTotalItemCount(res.data.totalItem || 0);
      if (res.data?.summary) {
        setKpiSummary(res.data.summary);
      }
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false);
    }
  }

  useEffect(() => {
    fetchItems(page, debouncedSearchTerm, filterField, filterValue, periodMode, selectedYear, selectedMonth, statusFilter);
  }, [page, debouncedSearchTerm, filterField, filterValue, filterOperator, periodMode, selectedYear, selectedMonth, statusFilter]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };
  const [modalOpenLoading, setModalOpenLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleOpenOffline = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleCreateNotificationOffline = async (ReferenceInfo, ReferenceInfoName, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: 'PaySlip For ' + (ReferenceInfoName || '') + ' / PR-' + ReferenceInfoNumber,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const syncOff = async () => {
    fetchItems(page, debouncedSearchTerm, filterField, filterValue);
  }
  

  const [openReasonDelete, setOpenReasonDelete] = useState(false);

  const handleOpenReasonDelete = (e) => {
    e.preventDefault()
    setOpenReasonDelete(true);
  };
  const handleCloseReasonDelete = () => {
    setOpenReasonDelete(false);
  };
  const [open, setOpen] = useState(false);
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
    setSelectedRows([])
  };
  const [DeleteId, setDeleteId] = useState(null);


  const handleOpen = (id) => {
    setOpen(true);
    setDeleteId(id)
  };
  const handleOpenModal = () => {
    setModalOpenLoading(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  const handleClose = () => {
    setLoadingOpenModal(false);
    setOpen(false);
  };
  const handleCloseModal = () => {
    setModalOpenLoading(false);
    setLoading(false);
    setOpen(false);
    setOpenDeleteAll(false);
    setOpenDeleteMultiple(false);
    setDeleteId(null);
    setSelectedRows([]);
    fetchItems(page, searchTerm, filterField, filterValue);
  };

  const handleDelete = async () => {
    handleClose();
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/delete-payRoll/${DeleteId}`);
      if (res) {
        invalidateCache('/payRoll');
        invalidateCache('/expense');
        handleOpenModal();
      }
    } catch (error) {
      console.log('try again');
    }
  };
  const [PayRollDeleted, setPayRollDeleted] = useState([])
  useEffect(() => {
    const fetchFunction = async () => {
      const deletePromises = selectedRows.map(async (idToDelete) => {
        return axios.get(`${ENDPOINT_URL}/get-payRoll/${idToDelete}`)
      })
      try {
        const res = await Promise.all(deletePromises);
        setPayRollDeleted(res.map((row) => 'PAY-' + row.data.data.payNumber + ' For ' + row.data.data.employeeName.name))
      } catch (error) {
        console.log(error)
      }
    }
    fetchFunction()
  }, [selectedRows])
  const related = PayRollDeleted.map(row => row)
  const info = related.toString()
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Deleted ' + info,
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
    e.preventDefault()
    handleCloseReasonDelete();
    const deletePromises = selectedRows.map(async (idToDelete) => {
      return axios.delete(`${ENDPOINT_URL}/delete-payRoll/${idToDelete}`)
    })
    try {
      const res = await Promise.all(deletePromises);
      if (res) {
        invalidateCache('/payRoll');
        invalidateCache('/expense');
        handleCreateNotification()
        handleOpenModal();
      }
    } catch (error) {
      console.log(error)
    }
  }

  const [open2, setOpen2] = useState(false);
  const [updateId, setUpdateId] = useState(null)
  const [status, setStatus] = useState("");

  const handleOpenUpdate = (id) => {
    setOpen2(true);
    setUpdateId(id);
  };
  const handleCloseUpdate = () => {
    setOpen2(false);
    setUpdateId(null);
  };
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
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
    setUpdateId(null);
    fetchItems(page, searchTerm, filterField, filterValue);
  }
  useEffect(() => {
    const fetchId = async () => {
      if (updateId !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-payRoll/${updateId}`)
          setStatus(res.data.data.status);
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    }
    fetchId()
  }, [updateId]);
  const handleSubmitUpdateStatus = async (e) => {
    e.preventDefault();
    const data = {
      status
    };
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-payRoll/${updateId}`, data)
      if (res) {
        handleOpenLoading();
      }
    } catch (error) {
      console.error('Error making POST request:', error);
    }
  }
  const [filterModel, setFilterModel] = React.useState({
    items: [],
    quickFilterExcludeHiddenColumns: true,
    quickFilterValues: searchTerm ? searchTerm.split(/\s+/).filter(Boolean) : [],
  });
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});

  const handelHiddenColumn = (newHidden) => {
    setColumnVisibilityModel(newHidden)
    localStorage.setItem('HiddenColumnsPayRoll', JSON.stringify(newHidden))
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
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterPayRollTst'));
    if (storedQuick) {
      setFilterModel(storedQuick)
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsPayRoll'))
    if (storedColumns) {
      setColumnVisibilityModel(storedColumns)
    }

  }, [searchCustomer])
  const columns = [
    { field: 'payNumber', headerName: '#', width: open1 ? 80 : 100 },
    { field: 'customer', headerName: 'Employee Name', width: open1 ? 200 : 320, valueGetter: (params) => params.row.employeeName.name.toUpperCase() },
    {
      field: 'status', headerName: 'Status', width: 100, renderCell: (params) =>
        <Typography
          color={
            params.row.status === "UnPaid"
              ? "blue" :
              params.row.status === "Paid"
                ? "#4caf50" : "black"
          }
        >
          {params.row.status !== undefined ? params.row.status : 'Undefined'}
        </Typography>
    },
    {
      field: 'payDate',
      headerName: 'Pay Date',
      width: 110,
      valueGetter: (params) => {
        const raw = params.row.payDate || params.row.payDay;
        return raw && dayjs(raw).isValid() ? dayjs(raw).format('DD/MM/YYYY') : (raw || '');
      },
    },
    {
      field: 'month',
      headerName: 'Month / Period',
      width: 145,
      valueGetter: (params) => {
        if (params.row.weekFrom && params.row.weekTo) {
          return `${dayjs(params.row.weekFrom).format('DD/MM')} - ${dayjs(params.row.weekTo).format('DD/MM/YY')}`;
        }
        return params.row.month && dayjs(params.row.month).isValid()
          ? dayjs(params.row.month).format('MMMM/YYYY')
          : (params.row.month || '');
      },
    },
    { field: 'daysW', headerName: 'Days Work', width: open1 ? 100 : 100 },
    { field: 'totalPaidDollars', headerName: 'Net Pay ($)', width: open1 ? 150 : 150, renderCell: (params) => `$${params.row.totalPaidDollars?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    { field: 'totalNet', headerName: 'Net Pay (FC)', width: open1 ? 160 : 180, renderCell: (params) => `FC${params.row.totalNet?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    {
      field: 'view', headerName: 'View', width: 50, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={PRollInfoV.length === 0}>
              <NavLink to={`/PayRollViewInformation/${params.row._id}`} className='LinkName'>
                <VisibilityIcon style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>
      )
    },
    {
      field: 'edit', headerName: 'Edit', width: 50, renderCell: (params) => (
        <EditTooltip title="Edit">
          <span>
            <IconButton disabled={PRollInfoU.length === 0}>
              <NavLink to={`/PayRollUpdateFormView/${params.row._id}`} className='LinkName'>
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
          <span>
            <IconButton onClick={() => handleOpen(params.row._id)} disabled={PRollInfoD.length === 0}>
              <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
            </IconButton>
          </span>
        </DeleteTooltip>
      )
    },
  ]
  if (isMobile) {
    return (
      <Box sx={{ p: 2, pb: 6 }}>
        <Paper sx={{ p: 3, borderRadius: 2.5, textAlign: 'center', borderLeft: '4px solid #30368a' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0f172a', mb: 0.5 }}>
            Payroll — Desktop / Web Module
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Payroll management is optimized for the Global Gate Desktop application and Web Portal.
          </Typography>
          <Button variant="contained" size="small" sx={{ bgcolor: '#30368a', textTransform: 'none' }} onClick={() => navigate('/AdminHome')}>
            Return to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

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
              Pay Roll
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
            <SidebarDashE2 />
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
              loadingData ? <div className='invoice'>
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div>
                  <div>
                    {/* Period Selector & New PaySlip Action Bar (Rule 174) */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 1,
                        mb: 1,
                        mt: 0.5,
                        backgroundColor: '#ffffff',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        px: 1.5,
                        py: 0.75,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <IconButton
                          size="small"
                          onClick={handlePrevPeriod}
                          disabled={periodMode === 'all'}
                          sx={{ border: '1px solid #cbd5e1', borderRadius: '6px', p: '3px' }}
                        >
                          <ChevronLeftIcon fontSize="small" />
                        </IconButton>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            fontSize: '14px',
                            color: '#1e293b',
                            minWidth: '150px',
                            textAlign: 'center',
                            letterSpacing: '0.4px',
                          }}
                        >
                          {periodMode === 'month'
                            ? dayjs(new Date(selectedYear, selectedMonth - 1, 1)).format('MMMM/YYYY').toUpperCase()
                            : periodMode === 'year'
                              ? `YEAR ${selectedYear}`
                              : 'ALL PERIODS'}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={handleNextPeriod}
                          disabled={periodMode === 'all'}
                          sx={{ border: '1px solid #cbd5e1', borderRadius: '6px', p: '3px' }}
                        >
                          <ChevronRightIcon fontSize="small" />
                        </IconButton>
                        <Box sx={{ display: 'flex', gap: 0.5, ml: 1 }}>
                          {[
                            { key: 'month', label: 'Month' },
                            { key: 'year', label: 'Year' },
                            { key: 'all', label: 'All' },
                          ].map((opt) => (
                            <Chip
                              key={opt.key}
                              size="small"
                              label={opt.label}
                              onClick={() => { setPeriodMode(opt.key); setPage(0); }}
                              sx={{
                                fontWeight: 700,
                                fontSize: '11.5px',
                                cursor: 'pointer',
                                bgcolor: periodMode === opt.key ? '#30368a' : '#f1f5f9',
                                color: periodMode === opt.key ? '#ffffff' : '#475569',
                                '&:hover': { bgcolor: periodMode === opt.key ? '#202a5a' : '#e2e8f0' },
                              }}
                            />
                          ))}
                        </Box>
                      </Box>

                      <ViewTooltip title="Create New PaySlip">
                        <span>
                          <IconButton disabled={PRollInfoC.length === 0} size="small">
                            <NavLink to={'/PayRollFormView'} className='LinkName'>
                              <span className='btnCustomerAdding'>
                                <Add />
                              </span>
                            </NavLink>
                          </IconButton>
                        </span>
                      </ViewTooltip>
                    </Box>

                    {/* 3 Invoice-Style Interactive KPI Filter Cards: ALL SLIPS, PAID, UNPAID (Rule 174) */}
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                        gap: 1.25,
                        mb: 1,
                      }}
                    >
                      {[
                        {
                          key: 'ALL',
                          label: 'ALL SLIPS',
                          count: kpiSummary.all.count,
                          fc: kpiSummary.all.totalFC,
                          usd: kpiSummary.all.totalUSD,
                          subtitle: 'Total Net Pay',
                          color: '#30368a',
                          bgLight: '#eef2ff',
                          icon: <AssignmentIcon sx={{ fontSize: 16, color: '#30368a' }} />,
                        },
                        {
                          key: 'Paid',
                          label: 'PAID',
                          count: kpiSummary.paid.count,
                          fc: kpiSummary.paid.totalFC,
                          usd: kpiSummary.paid.totalUSD,
                          subtitle: 'Total Paid',
                          color: '#16a34a',
                          bgLight: '#dcfce7',
                          icon: <CheckCircleIcon sx={{ fontSize: 16, color: '#16a34a' }} />,
                        },
                        {
                          key: 'UnPaid',
                          label: 'UNPAID',
                          count: kpiSummary.unpaid.count,
                          fc: kpiSummary.unpaid.totalFC,
                          usd: kpiSummary.unpaid.totalUSD,
                          subtitle: 'Remaining Unpaid Balance',
                          color: '#ea580c',
                          bgLight: '#ffedd5',
                          icon: <HourglassEmptyIcon sx={{ fontSize: 16, color: '#ea580c' }} />,
                        },
                      ].map((card) => {
                        const isSelected = statusFilter.toLowerCase() === card.key.toLowerCase();
                        return (
                          <Box
                            key={card.key}
                            onClick={() => handleStatusCardClick(card.key)}
                            sx={{
                              backgroundColor: '#ffffff',
                              borderRadius: '8px',
                              p: '8px 12px',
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
                                  fontSize: '10px',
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
                                  width: 24,
                                  height: 24,
                                  borderRadius: '6px',
                                  backgroundColor: card.bgLight,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {card.icon}
                              </Box>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                              <Typography sx={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', lineHeight: 1.15 }}>
                                {card.count} <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748b' }}>{card.count === 1 ? 'slip' : 'slips'}</span>
                              </Typography>
                              <Box sx={{ textAlign: 'right' }}>
                                <Typography sx={{ fontSize: '12.5px', fontWeight: 800, color: card.color, lineHeight: 1.2 }}>
                                  {formatFC(card.fc)}
                                </Typography>
                                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', lineHeight: 1.2 }}>
                                  {formatUSD(card.usd)} · {card.subtitle}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>

                    <Box sx={{ height: 'calc(100vh - 245px)', minHeight: 380, width: '100%' }}>
                        {customer.length > 0 ? (
                          <section style={{ position: 'relative', float: 'left', margin: '10px' }}>
                            {
                              selectedRows.length > 1 && selectedRows.length < customer.length && (
                                <button disabled={user.data.role !== 'CEO'} onClick={handleOpenAll} className='btnCustomer2'>Delete multiple</button>
                              )
                            }

                            {
                              selectedRows.length === customer.length ? (
                                <button onClick={handleOpenAll} disabled={user.data.role !== 'CEO'} className='btnCustomer2'>Delete all</button>
                              ) : ''
                            }
                          </section>
                        )
                          : ''}
                        <DataGrid
                          paginationMode="server"
                          rowCount={totalItemCount}
                          paginationModel={{ page: page, pageSize: limit }}
                          onPaginationModelChange={(newModel) => handlePageChange(newModel.page)}
                          rows={customer}
                          columns={columns}
                          checkboxSelection
                          disableDensitySelector
                          onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
                          slots={{ toolbar: GridToolbar }}
                          slotProps={{
                            toolbar: {
                              showQuickFilter: true,
                          quickFilterProps: { debounceMs: 500 },
                              printOptions: {
                                disableToolbarButton: true
                              }
                            },
                          }}
                          filterMode="server"
                          filterModel={filterModel}
                          onFilterModelChange={(newModel) => handleFilter(newModel)}
                          columnVisibilityModel={columnVisibilityModel}
                          onColumnVisibilityModelChange={handelHiddenColumn}
                          sx={{ width: '100%', backgroundColor: 'white', padding: '10px' }}
                        />
                      </Box>
                  </div>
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
          <div style={{ justifyContent: 'center', textAlign: 'center' }}>
            <h2>Do you want to Delete ?</h2>
            <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
              <button className='btnCustomer2' onClick={handleDelete}>
                Delete
              </button>
              <button className='btnCustomer' onClick={handleClose}>
                Cancel
              </button>
            </div>
          </div>
        </Box>
      </Modal>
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
              selectedRows.length > 1 && selectedRows.length < customer.length && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All selected rows will be deleted</p>
              )
            }
            {
              selectedRows.length === customer.length && (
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
      <Modal disableEnforceFocus disableRestoreFocus
        open={modalOpenLoading}
        onClose={handleCloseModal}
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
                    <button onClick={handleCloseModal} className='btnCustomer'>
                      Close
                    </button>
                  </div>
                </div>
              )}
          </div>
        </Box>
      </Modal>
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
      {/** Modal for Updating PayRoll Status End */}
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
            Why do you want to delete: {info}?
          </Typography>
          <form onSubmit={handleDeleteMany}>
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

export default PayRollViewAdmin
