import React, { useEffect, useState, useRef } from 'react';
import {  toast } from 'react-toastify';
import './view.css';
import SidebarDash from '../component/SidebarDash';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import './PageView/Chartview.css'
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { NavLink, useNavigate } from 'react-router-dom';
import {  Table, Modal, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Box, Autocomplete, TextField, Backdrop, Grid, Pagination, Chip  } from '@mui/material';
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
import { Add, Close, DragIndicatorRounded, MailOutline } from '@mui/icons-material';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Logout from '../component/NetworkLogoutIcon';
import dayjs from 'dayjs';
import Image from '../img/no-data.png';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { v4 } from 'uuid';
import CancelIcon from '@mui/icons-material/Cancel';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';
import { isNativeMobile, useIsMobile } from '../utils/isMobile';
import MobileCardList from '../component/MobileCardList';
import { useReactToPrint } from 'react-to-print';
import PrintHeader from '../component/PrintHeader';
import PrintFooter from '../component/PrintFooter';
import LocalPrintshop from '@mui/icons-material/LocalPrintshop';
import DailyCashModal from './PageView/DailyExpenses/DailyCashModal';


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
function DailyExpenses() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const hasTvaValue = (item) => {
    return !!(item.CheckTvA || item.checkTvA || item.CheckTva || item.hasTVA || item.tva || item.TVA);
  };
  const getTaxValue = (item) => {
    const tax = item.tax || item.taxAmount || item.vatAmount || item.TvaAmount || item.taxUSD || 0;
    if (tax > 0) return tax;
    if (hasTvaValue(item)) {
      return (Number(item.total || item.amount || 0) * 0.16);
    }
    return 0;
  };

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
          toast.error('Failed to fetch user data.');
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
        const res = await cachedGet(ENDPOINT_URL + '/grantAccess');
        res.data?.data?.filter((row) => row.userID === user.data.id)
          .map((row) => setGrantAccess(row.modules))
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchNumber()
  }, [user])
  const DailyEInfoC = grantAccess.filter((row) => row.moduleName === "Expenses" && row.access.createM === true);
  const DailyEInfoV = grantAccess.filter((row) => row.moduleName === "Expenses" && row.access.viewM === true);
  const DailyEInfoU = grantAccess.filter((row) => row.moduleName === "Expenses" && row.access.editM === true);
  const DailyEInfoD = grantAccess.filter((row) => row.moduleName === "Expenses" && row.access.deleteM === true);

  const [expenses, setExpenses] = useState([])
  const [loadingData, setLoadingData] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [open1, setOpen1] = useState(false);
  const [open2, setOpen2] = useState(false);
  const [expensesCategory, setExpensesCategory] = useState("");
  const [cashDate, setCashDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [relatedDate, setRelatedDate] = useState(null)
  const [cashNumber, setCashNumber] = useState(0);
  const [rate, setRate] = useState(0)
  const [totalCash, setTotalCash] = useState(0);
  const [amount, setAmount] = useState([]);
  const [reason, setReason] = useState("");
  const [newPurchase, setNewPurchase] = useState([]);
  const handleOpenOffline = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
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
  } = useModuleSearchState('expense');
  const limit = 100;
  const [totalPage, SetTotalPage] = useState(0);
  const [totalItemCount, setTotalItemCount] = useState(0);
  const fetchItems = async (page, searchTerm, filterField, filterValue, filterOp = filterOperator) => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/expense-Information?page=${page + 1}&limit=${limit}&search=${encodeURIComponent(searchTerm.trim())}&filterField=${encodeURIComponent(filterField.trim())}&filterOperator=${encodeURIComponent((filterOp || 'contains').trim())}&filterValue=${encodeURIComponent(filterValue.trim())}`);
      const formatDate = res.data.itemI.map((item) => ({
        ...item,
        id: item._id,
        dataField: dayjs(item.expenseDate).format('DD/MM/YYYY'),
        category: item.expenseCategory?.expensesCategory || item.expenseCategory || '',
        name: item.accountNameInfo?.name || '',
        employee: Array.isArray(item.employeeName) && item.employeeName.length > 0
          ? item.employeeName.map((row) => row.employee || row.name || (typeof row === 'string' ? row : '')).filter(Boolean).join(', ')
          : (typeof item.employee === 'string' ? item.employee : (item.accountNameInfo?.name || ''))
      }));
      SetTotalPage(Math.ceil(res.data.totalItem / limit));
      setTotalItemCount(res.data.totalItem); // Ensure totalPage is correctly calculated
      setExpenses(formatDate);
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch expenses.');
      setLoadingData(false);
    }
  };

  const handleRefreshSearch = () => {
    fetchItems(page, searchTerm, filterField, filterValue);
  };
  const fetchAndSaveData = async () => {
    try {
      const resRate = await axios.get(ENDPOINT_URL + '/rate')
      resRate.data.data.map((row) => setRate(row.rate))
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch daily rate.');
    }
  };

  useEffect(() => {
    fetchItems(page, searchTerm, filterField, filterValue);
    fetchAndSaveData();
  }, [page, searchTerm, filterField, filterValue, filterOperator]);

  const handlePageChange = (newPage) => {
    setPage(newPage); // Update page state (convert to 0-based index)
  };

  // Redundant mount /cash fetches removed (DailyCashModal loads fresh cash context lazily when opened)
  const Create = {
    person: user.data.userName,
    cashNumber: "C-00" + cashNumber,
    dateComment: dayjs(cashDate).format('DD/MM/YYYY')
  }
  {/** Cash start */ }
  const addItem = () => {
    setAmount([...amount, {
      idRow: v4(),
      amountFC: 0,
      amountUsd: 0,
      rate: 0,
      total: 0,
      note: ''
    }]);
  }
  const deleteItem = idRow => {
    setAmount(amount => amount.filter((Item) => Item.idRow !== idRow));
  };
    const handleChangeAmount = (e, i) => {
      const { name, value } = e.target;
      const list = [...amount];
      list[i][name] = (name === 'amountFC' || name === 'amountUsd' || name === 'rate') ? value.replace(/,/g, '') : (name === 'note' ? (value || '').toUpperCase() : value);
      list[i]['rate'] = rate
    list[i]['total'] = Math.round(((parseFloat(list[i]['amountFC'] || 0) / (parseFloat(list[i]['rate']) || 1)) + parseFloat(list[i]['amountUsd'] || 0)) * 100) / 100
    setAmount(list)
  }
  useEffect(() => {
    let sum = 0;
    amount.forEach(item => {
        sum += parseFloat(item.total) || 0;
    });
    setTotalCash(Math.round(sum * 100) / 100);
}, [amount]);
{/** Cash end */ }
  const handleOpenUpdate = () => {
    setOpen1(true);
  };
  const handleCloseUpdate = () => {
    setOpen1(false);
  };
  const handleOpenCash = () => {
    setOpen2(true);
  };
  const handleCloseCash = () => {
    setOpen2(false);
  };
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
  const [openReasonDelete, setOpenReasonDelete] = useState(false);

  const handleOpenReasonDelete = (e) => {
    e.preventDefault()
    setOpenReasonDelete(true);
  };
  const handleCloseReasonDelete = () => {
    setOpenReasonDelete(false);
  };

  const [open, setOpen] = useState(false);
  const [DeleteId, setDeleteId] = useState(null);
  const [modalOpenLoading, setModalOpenLoading] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);
  const handleOpen = (id) => {
    setOpen(true);
    setDeleteId(id)
  };
  const handleOpenModal = () => {
    setModalOpenLoading(true);
    setLoading(true);
    handleCloseReasonDelete()
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };
  const handleError = () => {
    setErrorOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  const handleClose = () => {
    setLoadingOpenModal(false);
    setOpen(false);
  };
  const handleCloseModal = () => {
    setModalOpenLoading(false);
    setSaving('');
    setExpensesCategory('');
    setOpen1(false);
    setOpen2(false);
    setOpen(false);
    fetchItems(page, searchTerm, filterField, filterValue);
    fetchAndSaveData();
  };
  const [saving, setSaving] = useState('')
  const handleSubmitCategory = async (e) => {
    e.preventDefault();
    setSaving('true')
    const data = {
      expensesCategory
    }
    try {
      const res = await axios.post(ENDPOINT_URL + '/create-expensesCategory', data);
      if (res) {
        invalidateCache('/expensesCategory');
        toast.success('Category created successfully.');
        handleOpenModal();
      }
    } catch (error) {
      setSaving('');
      toast.error(error?.response?.data?.message || 'Failed to create category.');
    }
  }
  const handleCreateNotification1 = async (ReferenceInfo, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: 'Todays Cash' + ' / Cash-' + ReferenceInfoNumber,
      dateNotification: new Date()
    }
    try {
      await axios.post(ENDPOINT_URL + '/create-notification', data)
    } catch (error) {
      console.error('Notification error:', error);
    }
  }
  const handleSubmitCash = async (e) => {
    e.preventDefault();
    setSaving('true')
    const data = {
      cashDate, cashNumber, rate, totalCash, amount: (amount || []).map(a => ({ ...a, note: (a.note !== undefined ? String(a.note).toUpperCase() : '') })), Create, synced: false
    }
    try {
      const res = await axios.post(ENDPOINT_URL + '/create-cash', data);
      if (res) {
        const ReferenceInfo = res.data.data._id
        const ReferenceInfoNumber = res.data.data.cashNumber
        handleCreateNotification1(ReferenceInfo, ReferenceInfoNumber)
        handleOpenModal();
      }
    } catch (error) {
      if (error) {
        setSaving('')
        handleError()
      }
    }
  }
  const [PurchaseDeleted, setPurchaseDeleted] = useState([])
  useEffect(() => {
    const fetchFunction = async () => {
      const deletePromises = selectedRows.map(async (idToDelete) => {
        return axios.get(`${ENDPOINT_URL}/get-expense/${idToDelete}`)
      })
      try {
        const res = await Promise.all(deletePromises);
        setPurchaseDeleted(res.map((row) => 'D-' + row.data.data.expenseNumber))
      } catch (error) {
        console.error('Fetch error:', error);
      }
    }
    if (selectedRows && selectedRows.length > 0) {
      fetchFunction()
    } else {
      setPurchaseDeleted([])
    }
  }, [selectedRows])
  const infoFromState = (selectedRows || []).map(id => {
    const found = (expenses || []).find(e => e._id === id || e.id === id);
    return found?.expenseNumber ? `D-${found.expenseNumber}` : '';
  }).filter(Boolean);
  const info = infoFromState.length > 0 ? infoFromState.join(', ') : (PurchaseDeleted.length > 0 ? PurchaseDeleted.join(', ') : (selectedRows.length > 0 ? `${selectedRows.length} expense(s)` : ''));
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Deleted ' + (info || 'Expense(s)'),
      reason,
      dateNotification: new Date()
    }
    try {
      await axios.post(ENDPOINT_URL + '/create-notification', data)
    } catch (error) {
      console.error('Notification error:', error);
    }
  }
   const handleDelete = async () => {
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/delete-expense/${DeleteId}`);
      if (res) {
        invalidateCache('/expense');
        // Optimistic UI: Remove from local state immediately
        setExpenses(prev => prev.filter(item => item._id !== DeleteId));
        setOpen(false);
        handleCloseReasonDelete();
        handleOpenModal();
      }
    } catch (error) {
      setOpen(false);
      toast.error(error?.response?.data?.message || 'Delete failed. Please try again.');
    }
  };
   const handleDeleteMany = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const autoFeeIds = new Set((expenses || []).filter(item => item.isAutoBankFee).map(item => item._id));
    const deletableIds = selectedRows.filter(id => !autoFeeIds.has(id));
    if (deletableIds.length === 0) {
      toast.warning('Auto-posted BANK FEES expenses cannot be deleted manually. Edit or delete their source transaction instead.');
      handleCloseReasonDelete();
      handleCloseAll();
      handleCloseMultiple();
      return;
    }
    if (deletableIds.length < selectedRows.length) {
      toast.info('Skipped auto-posted BANK FEES row(s) — managed by their source transactions.');
    }
    const deletePromises = deletableIds.map(async (idToDelete) => {
      return axios.delete(`${ENDPOINT_URL}/delete-expense/${idToDelete}`);
    });
    try {
      const res = await Promise.all(deletePromises);
      if (res) {
        invalidateCache('/expense');
        // Optimistic UI: Remove deleted rows from state
        setExpenses(prev => prev.filter(item => !deletableIds.includes(item._id)));
        handleCreateNotification();
        handleCloseReasonDelete();
        handleCloseAll();
        handleCloseMultiple();
        setSelectedRows([]);
        setReason('');
        handleOpenModal();
      }
    } catch (error) {
      console.error('Delete Many error:', error);
      toast.error(error?.response?.data?.message || 'Delete failed.');
    }
  };
  {/** search start */ }
  const [searchDailyExpenses, setSearchDailyExpenses] = useState("");
  useState(() => {
    const storedValue = localStorage.getItem('QuickFilterDailyExpenses');
    if (storedValue) {
      setSearchDailyExpenses(storedValue)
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
    localStorage.setItem('HiddenColumnsDailyExpenses', JSON.stringify(newHidden))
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
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterDailyExpensesTst'));
    if (storedQuick) {
      const searchTerm = storedQuick.quickFilterValues?.join(' ') || '';
      setSearchTerm(searchTerm);
      setFilterModel(storedQuick)
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsDailyExpenses'))
    if (storedColumns) {
      setColumnVisibilityModel(storedColumns)
    }

  }, [searchDailyExpenses])
  {/** search end */ }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [openView, setOpenView] = useState(false);
  const [idView, setIdView] = useState(null);
  const [expensesView, setExpensesView] = useState(null);
  const printExpenseRef = useRef(null);

  const handlePrintExpense = useReactToPrint({
    content: () => printExpenseRef.current,
    documentTitle: `Expense_D-${String(expensesView?.expenseNumber || 0).padStart(6, '0')}`,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .no-print { display: none !important; } }`,
  });

  const handleOpenView = (id) => {
    setOpenView(true);
    setIdView(id);
  };
  const handleCloseView = () => {
    setOpenView(false);
    setIdView(null);
    setExpensesView(null);
    setSelectedRows([]);
  };
  useEffect(() => {
    let isMounted = true;
    const fetchData2 = async () => {
      if (idView !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-expense/${idView}`);
          if (!isMounted) return;
          setExpensesView(res.data.data);
        } catch (error) {
          console.error('Fetch detail error:', error);
        }
      }
    };
    fetchData2();
    return () => { isMounted = false; };
  }, [idView]);
  const columns = [
    { field: 'expenseNumber', headerName: 'E-Number', width: 140, renderCell: (params) => ' D-' + String(params.row.expenseNumber).padStart(6, '0') },
    { field: 'dataField', headerName: 'Date', width: 80 },
    { field: 'category', headerName: 'Category', width: 150 },
    {
      field: 'paidFromAccountName',
      headerName: 'Paid From',
      width: 135,
      renderCell: (params) => {
        if (params.row.isAutoBankFee) {
          return (
            <Chip
              size="small"
              label={`AUTO FEE · ${params.row.paidFromAccountName || 'BANK'}`}
              sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 700, fontSize: '10.5px', height: 22 }}
            />
          );
        }
        const acct = String(params.row.paidFromAccountName || '').trim();
        const isBank = acct && acct.toLowerCase() !== 'physical cash box' && acct.toLowerCase() !== 'cash';
        return (
          <Chip
            size="small"
            label={isBank ? acct.toUpperCase() : 'Cash Box'}
            sx={{
              bgcolor: isBank ? '#ede9fe' : '#f1f5f9',
              color: isBank ? '#5b21b6' : '#475569',
              fontWeight: 600,
              fontSize: '11px',
              height: 22,
            }}
          />
        );
      },
    },
    { field: 'description', headerName: 'Description', width: sideBar ? 120 : 150 },
    { field: 'name', headerName: 'Project Name', width: sideBar ? 230 : 300 },
    { field: 'employee', headerName: 'Employee Name', width: sideBar ? 200 : 250 },
    { field: 'amount', headerName: 'TotalFC', width: 100, renderCell: (params) => `FC${(params.row.amount || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    { field: 'total', headerName: 'Total$', width: 100, renderCell: (params) => `$${(params.row.total || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    {
      field: 'view', headerName: 'View', width: 50, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={DailyEInfoV.length === 0} onClick={() => handleOpenView(params.row._id)}>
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
            <IconButton>
              <NavLink to={`/DailyExpenseUpdate/${params.row._id}`} className='LinkName' disabled={DailyEInfoU.length === 0}>
                <EditIcon style={{ color: 'gray' }} />
              </NavLink>
            </IconButton>
          </span>
        </EditTooltip>

      )
    },
    {
      field: 'Delete', headerName: 'Delete', width: 50, renderCell: (params) => {
        const isLockedByBankFee = Boolean(params.row.isAutoBankFee);
        const isLockedByPayroll = Boolean(params.row.deductedInPayrollId);
        const isLocked = isLockedByBankFee || isLockedByPayroll;
        const lockTitle = isLockedByBankFee
          ? 'Auto-posted BANK FEES — edit or delete the source transaction instead'
          : isLockedByPayroll
            ? `Already deducted in PaySlip PR-${String(params.row.deductedInPayrollNumber || '').padStart(6, '0')} — delete PaySlip first`
            : 'Delete';
        return (
          <DeleteTooltip title={lockTitle}>
            <span>
              <IconButton onClick={() => handleOpen(params.row._id)} disabled={DailyEInfoD.length === 0 || isLocked}>
                <DeleteIcon style={{ cursor: isLocked ? 'not-allowed' : 'pointer', color: isLocked ? '#cbd5e1' : 'red' }} />
              </IconButton>
            </span>
          </DeleteTooltip>
        );
      }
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
          type="expenses"
          data={expenses}
          searchPlaceholder="Search expenses by category, note, amount..."
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          page={page}
          totalCount={totalItemCount}
          onPageChange={setPage}
          loading={loadingData}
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
              Daily Expenses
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
          <Container maxWidth="none" sx={{ mt: 1 }} >
            {
              loadingData ? <div >
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div>
                  <section style={{ position: 'absolute', right: '10px', display: 'flex', alignItems: 'center', top: '60px' }}>
                    {expenses.length > 0 ? (
                      <section style={{ position: 'relative', float: 'left', margin: '10px' }}>
                        {
                          selectedRows.length > 1 && selectedRows.length < expenses.length && (
                            <button disabled={user.data.role !== 'CEO'} onClick={handleOpenAll} className='btnCustomer2'>Delete multiple</button>
                          )
                        }

                        {
                          selectedRows.length === expenses.length ? (
                            <button onClick={handleOpenAll} disabled={user.data.role !== 'CEO'} className='btnCustomer2'>Delete all</button>
                          ) : ''
                        }
                      </section>
                    )
                      : ''}
                    <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                      <ViewTooltip>
                        <span>
                          <IconButton disabled={DailyEInfoC.length === 0}>
                            <NavLink to={'/DailyExpenseForm'} className='LinkName'>
                              <span className='btnCustomerAdding'>
                                <Add />
                              </span>
                            </NavLink>
                          </IconButton>
                        </span>
                      </ViewTooltip>
                      <button onClick={handleRefreshSearch} className='btnCustomer2'>Refresh Search</button>
                    </section>
                  </section>

                  <div style={{ display: 'flex', gap: '5px' }}>
                    <NavLink to={'/DailyExpenseAdminView'} className='LinkName'>
                      <button className='btnCustomer' disabled={user.data.role !== 'CEO'}>Monthly Expenses</button>
                    </NavLink>
                    <button className='btnCustomer' onClick={handleOpenUpdate} disabled={user.data.role !== 'CEO'}>
                      Add Category
                    </button>
                    <button className='btnCustomer' onClick={handleOpenCash} disabled={user.data.role !== 'CEO'}>
                      Daily Cash
                    </button>
                    <NavLink to={'/CategoryViewDailyExpenses'} className='LinkName'>
                      <button className='btnCustomer'> View by Category</button>
                    </NavLink>
                  </div>
                  <br />

                  <Box sx={{ height: isNativeMobile() ? 'auto' : 600, width: '100%' }} >
                    {isNativeMobile() ? (
                      <MobileCardList
                        type="expenses"
                        data={expenses}
                        searchPlaceholder="Search expenses by category, note, amount..."
                        searchValue={searchTerm}
                        onSearchChange={setSearchTerm}
                        page={page}
                        totalCount={totalItemCount}
                        onPageChange={setPage}
                        loading={loadingData}
                      />
                    ) : (
                      <>
                        <DataGrid
                          paginationMode="server"
                          rowCount={totalItemCount}
                          paginationModel={{ page: page, pageSize: limit }}
                          onPaginationModelChange={(newModel) => handlePageChange(newModel.page)}
                          rows={expenses}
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
                          filterMode="server"
                          filterModel={filterModel}
                          rowSelectionModel={selectedRows}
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
          </Container></Box></Box>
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
              selectedRows.length > 1 && selectedRows.length < expenses.length && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All selected rows will be deleted</p>
              )
            }
            {
              selectedRows.length === expenses.length && (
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
                  <h2> Operation completed successfully</h2>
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
            Create Expenses Category
          </Typography>
          <form onSubmit={handleSubmitCategory}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  id='expensesCategory'
                  name='expensesCategory'
                  value={expensesCategory}
                  label='Expenses Category'
                  onChange={(e) => setExpensesCategory(e.target.value)}
                  sx={{ width: '100%', backgroundColor: 'white' }}
                />
              </Grid>
              <br />
              <Grid item xs={12}>
                {
                  saving !== 'true' ? <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button> : <p className='btnCustomer6' style={{ width: '100%', textAlign: 'center' }}>Saving...</p>
                }
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openView}
        onClose={handleCloseView}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{
          ...style,
          width: { xs: '95%', sm: 800, md: 850 },
          maxHeight: '90vh',
          overflowY: 'auto',
          '@media print': {
            position: 'static',
            top: 'auto',
            left: 'auto',
            transform: 'none',
            width: '100%',
            maxHeight: 'none',
            overflow: 'visible',
            boxShadow: 'none',
            border: 'none',
            p: 0,
            m: 0,
            backgroundColor: '#fff'
          }
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%', gap: 1, mb: 1, position: 'relative', zIndex: 1000, '@media print': { display: 'none' } }} className="no-print">
            <ViewTooltip title="Print Expense Voucher" placement='bottom'>
              <IconButton onClick={handlePrintExpense} style={{ zIndex: 1000 }}>
                <LocalPrintshop style={{ color: '#202a5a' }} />
              </IconButton>
            </ViewTooltip>
            <ViewTooltip title="Close" placement='bottom'>
              <IconButton onClick={handleCloseView} style={{ zIndex: 1000 }}>
                <Close style={{ color: '#202a5a' }} />
              </IconButton>
            </ViewTooltip>
          </Box>
          {
            expensesView !== null ?
              <div ref={printExpenseRef} style={{ padding: '0px 20px 0px 20px' }}>
                <Box sx={{ display: 'none', '@media print': { display: 'block', marginBottom: '20px' } }}>
                  <PrintHeader branchId={expensesView.branchId || ""} />
                </Box>
                <Box sx={{ borderBottom: '2px solid #202a5a', pb: 1, mb: 2 }}>
                  <Typography id="modal-modal-title" variant="h6" component="h2" sx={{ fontWeight: 'bold', color: '#202a5a' }}>
                    EXPENSE VOUCHER: D-{String(expensesView.expenseNumber || 0).padStart(6, '0')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                    Created by <strong>{expensesView.Create !== undefined ? expensesView.Create.person : ''}</strong> on {expensesView.Create?.dateComment || ''}
                  </Typography>
                </Box>
                <Grid container style={{ alignItems: 'center', padding: '0px' }} spacing={2}>
                  {
                    (String(expensesView.accountName || '').toLowerCase() === 'employee' || (Array.isArray(expensesView.employeeName) && expensesView.employeeName.length > 0)) ?
                      (
                        <Grid container style={{ alignItems: 'center', padding: '0px' }} spacing={2}>
                          <Grid item xs={12}>
                            <Box sx={{ width: '100%', '@media print': { height: 'auto', overflow: 'visible' } }}>
                              <Table style={{ marginBottom: '5px' }}>
                                <TableBody>
                                  <TableRow>
                                    <TableCell sx={{ textAlign: 'center', fontWeight: 'bold', backgroundColor: '#f0f4f8' }} colSpan={4}>
                                      {expensesView.reason === 'Project' ? (expensesView.accountNameInfo?.name || (typeof expensesView.accountNameInfo === 'string' ? expensesView.accountNameInfo : '') || '') : 'EMPLOYEE EXPENSE INFORMATION'}
                                    </TableCell>
                                  </TableRow>
                                  <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold', width: '25%' }}>Category</TableCell>
                                    <TableCell colSpan={3}>{typeof expensesView.expenseCategory === 'object' ? (expensesView.expenseCategory?.expensesCategory || expensesView.expenseCategory?.name || '') : (expensesView.expenseCategory || '')}</TableCell>
                                  </TableRow>
                                  <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Expense Date</TableCell>
                                    <TableCell colSpan={3}>{dayjs(expensesView.expenseDate).format('DD/MM/YYYY')}</TableCell>
                                  </TableRow>
                                  <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                    <TableCell colSpan={3}>{expensesView.description}</TableCell>
                                  </TableRow>
                                </TableBody>
                              </Table>
                              <TableContainer sx={{ maxHeight: 400, '@media print': { maxHeight: 'none', overflow: 'visible' } }}>
                                <Table aria-label="collapsible table" stickyHeader size="small">
                                  <TableHead>
                                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Employee</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Amount (FC)</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Rate</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Amount ($)</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {
                                      (Array.isArray(expensesView.employeeName) ? expensesView.employeeName : []).map((row) => (
                                        <TableRow key={row.idInfo}>
                                          <TableCell>{row.employee}</TableCell>
                                          <TableCell>FC{(row.amount || 0).toLocaleString()}</TableCell>
                                          <TableCell>{row.rate}</TableCell>
                                          <TableCell>${(row.total || 0).toLocaleString()}</TableCell>
                                        </TableRow>
                                      ))
                                    }
                                    <TableRow>
                                      <TableCell sx={{ fontWeight: 'bold' }}>TVA (16%)</TableCell>
                                      <TableCell>{hasTvaValue(expensesView) ? 'Yes' : 'No'}</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Tax</TableCell>
                                      <TableCell>${getTaxValue(expensesView).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                                    </TableRow>
                                    <TableRow sx={{ backgroundColor: '#f0f4f8' }}>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Total</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>FC{(expensesView.amount || 0).toLocaleString()}</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>-</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold', color: '#202a5a' }}>${(expensesView.total || 0).toLocaleString()}</TableCell>
                                    </TableRow>
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            </Box>
                          </Grid>
                        </Grid>
                      )
                      :
                      (
                        <Grid container style={{ alignItems: 'center', padding: '0px' }} spacing={2}>
                          <Grid item xs={12}>
                            <Box sx={{ width: '100%', '@media print': { height: 'auto', overflow: 'visible' } }}>
                              <Table style={{ marginBottom: '5px' }}>
                                <TableBody>
                                  <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold', width: '25%' }}>Expense Date</TableCell>
                                    <TableCell colSpan={3}>{dayjs(expensesView.expenseDate).format('DD/MM/YYYY')}</TableCell>
                                  </TableRow>
                                </TableBody>
                                {
                                  expensesView.accountName === 'Office' || expensesView.accountName === 'Home' ?
                                    (<TableBody>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                                        <TableCell colSpan={3}>{typeof expensesView.expenseCategory === 'object' ? (expensesView.expenseCategory?.expensesCategory || expensesView.expenseCategory?.name || '') : (expensesView.expenseCategory || '')}</TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Account</TableCell>
                                        <TableCell colSpan={3}>{expensesView.accountName}</TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                        <TableCell colSpan={3}>{expensesView.description}</TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Paid From</TableCell>
                                        <TableCell>{expensesView.paidFromAccountName || 'Physical Cash Box'}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Bank Fee</TableCell>
                                        <TableCell>
                                          {(Number(expensesView.bankFeeUSD || 0) > 0 || Number(expensesView.bankFeeFC || 0) > 0)
                                            ? `${Number(expensesView.bankFeeUSD || 0) > 0 ? `$${Number(expensesView.bankFeeUSD).toFixed(2)}` : ''}${Number(expensesView.bankFeeFC || 0) > 0 ? ` FC ${Number(expensesView.bankFeeFC).toLocaleString()}` : ''}`
                                            : '$0.00'}
                                        </TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>TVA (16%)</TableCell>
                                        <TableCell>{hasTvaValue(expensesView) ? 'Yes' : 'No'}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Tax</TableCell>
                                        <TableCell>${getTaxValue(expensesView).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                                      </TableRow>
                                      <TableRow sx={{ backgroundColor: '#f0f4f8' }}>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Amount</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>FC{(expensesView.amount || 0).toLocaleString()}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Rate: {expensesView.rate}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold', color: '#202a5a' }}>${(expensesView.total || 0).toLocaleString()}</TableCell>
                                      </TableRow>
                                    </TableBody>)
                                    :
                                    (<TableBody>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                                        <TableCell colSpan={3}>{typeof expensesView.expenseCategory === 'object' ? (expensesView.expenseCategory?.expensesCategory || expensesView.expenseCategory?.name || '') : (expensesView.expenseCategory || '')}</TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Account</TableCell>
                                        <TableCell colSpan={3}>{expensesView.accountName}</TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                        <TableCell colSpan={3}>{expensesView.description}</TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Paid From</TableCell>
                                        <TableCell>{expensesView.paidFromAccountName || 'Physical Cash Box'}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Bank Fee</TableCell>
                                        <TableCell>
                                          {(Number(expensesView.bankFeeUSD || 0) > 0 || Number(expensesView.bankFeeFC || 0) > 0)
                                            ? `${Number(expensesView.bankFeeUSD || 0) > 0 ? `$${Number(expensesView.bankFeeUSD).toFixed(2)}` : ''}${Number(expensesView.bankFeeFC || 0) > 0 ? ` FC ${Number(expensesView.bankFeeFC).toLocaleString()}` : ''}`
                                            : '$0.00'}
                                        </TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Project / Maintenance</TableCell>
                                        <TableCell colSpan={3}>{expensesView.accountNameInfo?.name || (typeof expensesView.accountNameInfo === 'string' ? expensesView.accountNameInfo : '') || ''}</TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>TVA (16%)</TableCell>
                                        <TableCell>{hasTvaValue(expensesView) ? 'Yes' : 'No'}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Tax</TableCell>
                                        <TableCell>${getTaxValue(expensesView).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                                      </TableRow>
                                      <TableRow sx={{ backgroundColor: '#f0f4f8' }}>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Amount</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>FC{(expensesView.amount || 0).toLocaleString()}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Rate: {expensesView.rate}</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold', color: '#202a5a' }}>${(expensesView.total || 0).toLocaleString()}</TableCell>
                                      </TableRow>
                                    </TableBody>)
                                }
                              </Table>
                            </Box>
                          </Grid>
                        </Grid>
                      )
                  }
                </Grid>
                <Box sx={{ display: 'none', '@media print': { display: 'block', mt: 4 } }}>
                  <Grid container spacing={3} sx={{ textAlign: 'center', pt: 3 }}>
                    <Grid item xs={4}>
                      <Box sx={{ borderTop: '1px solid #333', pt: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase', display: 'block' }}>Prepared By</Typography>
                        <Typography variant="body2">{expensesView.Create?.person || ''}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box sx={{ borderTop: '1px solid #333', pt: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase', display: 'block' }}>Verified By</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box sx={{ borderTop: '1px solid #333', pt: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase', display: 'block' }}>Approved By / Cashier</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
                <Box sx={{ display: 'none', '@media print': { display: 'block', marginTop: '20px' } }}>
                  <PrintFooter branchId={expensesView.branchId || ""} />
                </Box>
              </div>
              : null
          }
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
              <p><span className='txt1' style={{ color: 'red' }}>Note:</span><span className="txt2">Today's cash already being given</span></p>
              <button className='btnCustomer' onClick={handleCloseError}>
                Try Again
              </button>
            </div>
          )}
        </Box>
      </Modal>
      <DailyCashModal
        open={open2}
        onClose={handleCloseCash}
        mode="create"
        initialDate={cashDate}
        dailyRate={rate}
        userName={user?.data?.userName || ''}
        onSaved={() => {
          fetchItems(page, searchTerm, filterField, filterValue);
          fetchAndSaveData();
        }}
      />
      <Modal disableEnforceFocus disableRestoreFocus
        open={loadingOpenModal}
        onClose={handleCloseModal}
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
                <button onClick={handleCloseModal} className='btnCustomer'>
                  Close
                </button>
              </div>
            </div>
          )}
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
            Why do you want to delete: {info || (selectedRows.length > 1 ? `${selectedRows.length} selected expenses` : 'this expense')}?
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

export default DailyExpenses
