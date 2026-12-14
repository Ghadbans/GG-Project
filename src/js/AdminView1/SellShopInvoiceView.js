import PrintHeader from '../component/PrintHeader';
import PrintFooter from '../component/PrintFooter';
import React, { useEffect, useRef, useState, useMemo } from 'react'
import './view.css'
import './PageView/Chartview.css';
import SideShop from '../component/SideShop'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {  NavLink, useNavigate } from 'react-router-dom';
import {  Table, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Modal, Box, Grid, FormControl, InputLabel, Select, MenuItem, Backdrop, Autocomplete, TextField  } from '@mui/material';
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
import { renderStatusBadge } from '../utils/formatUtils';
import { ENDPOINT_URL } from '../apiConfig';
import { resolvePosTerminalAccess, ticketMatchesTerminal } from '../utils/posTerminalAccess';
import { Add, Close, MailOutline, Person2Outlined, PersonOffRounded, Print, Assignment as AssignmentIcon, PendingActions as PendingActionsIcon, EditNote as EditNoteIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SettingsBackupRestoreIcon from '@mui/icons-material/SettingsBackupRestore';
import PosRefundModal from './PageView/ShopPos/PosRefundModal';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Logout from '../component/NetworkLogoutIcon';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';
import { isNativeMobile } from '../utils/isMobile';

import { useReactToPrint } from 'react-to-print';
import { notifyWarning } from '../utils/nonBlockingDialog';


const RefundTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'orange',
    color: 'white',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));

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
function SellShopInvoiceView() {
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
  const [grantAccessDoc, setGrantAccessDoc] = useState(null);
  const [posTerminals, setPosTerminals] = useState([]);
  const [selectedTerminal, setSelectedTerminal] = useState('ALL');
  const [canViewAllTerminals, setCanViewAllTerminals] = useState(true);
  useEffect(() => {
    const fetchNumber = async () => {
      try {
        const [res, termRes] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/grantAccess`),
          axios.get(`${ENDPOINT_URL}/pos-terminals?activeOnly=true`).catch(() => ({ data: { data: [] } })),
        ]);
        const gaList = Array.isArray(res.data?.data) ? res.data.data : [];
        const matched = gaList.find(
          (row) =>
            (user?.data?.id && String(row.userID) === String(user.data.id)) ||
            (user?.data?.userName && String(row.employeeName || '').trim().toUpperCase() === String(user.data.userName).trim().toUpperCase())
        ) || null;
        setGrantAccessDoc(matched);
        if (matched?.modules) setGrantAccess(matched.modules);
        const terms = Array.isArray(termRes?.data?.data) ? termRes.data.data : [];
        const access = resolvePosTerminalAccess({ user, grantAccessDoc: matched, terminals: terms });
        setCanViewAllTerminals(access.canViewAllTerminals);
        setPosTerminals(access.visibleTerminals);
        if (access.isLocked) {
          setSelectedTerminal(access.assignedTerminal ? String(access.assignedTerminal.name || 'POS ONE').toUpperCase() : '__UNASSIGNED__');
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchNumber()
  }, [user])

  const InvoiceInfoC = grantAccess.filter((row) => row.moduleName === "Point-Of-Sell" && row.access.createM === true);
  const InvoiceInfoV = grantAccess.filter((row) => row.moduleName === "Point-Of-Sell" && row.access.viewM === true);
  const InvoiceInfoU = grantAccess.filter((row) => row.moduleName === "Point-Of-Sell" && row.access.editM === true);
  const InvoiceInfoD = grantAccess.filter((row) => row.moduleName === "Point-Of-Sell" && row.access.deleteM === true);

  {/** Get Invoice */ }
  const [invoice, setInvoice] = useState([]);
  const [hiddenRow, setHiddenRow] = useState([])

  const [openRefundModal, setOpenRefundModal] = useState(false);
  const [refundPosId, setRefundPosId] = useState(null);

  const handleOpenRefund = (id) => {
    setRefundPosId(id);
    setOpenRefundModal(true);
  };

  const handleCloseRefund = (success) => {
    setOpenRefundModal(false);
    setRefundPosId(null);
    if (success) {
      fetchData(); // refresh table
    }
  };
  const [hidden, setHidden] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [reason, setReason] = useState("");
  const [statusFilter, setStatusFilter] = useState('ALL');

  const terminalScopedInvoice = useMemo(() => {
    if (selectedTerminal === 'ALL') return invoice;
    if (selectedTerminal === '__UNASSIGNED__') return [];
    const matchedTerm = posTerminals.find((t) => String(t.name || '').trim().toUpperCase() === selectedTerminal);
    return (invoice || []).filter((item) => ticketMatchesTerminal(item, selectedTerminal, Boolean(matchedTerm?.isDefault)));
  }, [invoice, selectedTerminal, posTerminals]);

  const statusCounts = useMemo(() => {
    const counts = { all: 0, paid: 0, partiallyPaid: 0, draft: 0 };
    (terminalScopedInvoice || []).forEach(item => {
      counts.all += 1;
      const st = (item.status || '').toLowerCase().trim();
      if (st === 'paid') counts.paid += 1;
      else if (st === 'partially-paid' || st === 'partially paid') counts.partiallyPaid += 1;
      else if (st === 'draft') counts.draft += 1;
    });
    return counts;
  }, [terminalScopedInvoice]);

  const displayedInvoice = useMemo(() => {
    if (!statusFilter || statusFilter === 'ALL') return terminalScopedInvoice;
    return (terminalScopedInvoice || []).filter(item => {
      const st = (item.status || '').toLowerCase().trim();
      if (statusFilter === 'Paid') return st === 'paid';
      if (statusFilter === 'Partially-Paid') return st === 'partially-paid' || st === 'partially paid';
      if (statusFilter === 'Draft') return st === 'draft';
      return true;
    });
  }, [invoice, statusFilter]);

  const handleStatusClick = (statusKey) => {
    if (statusFilter.toLowerCase() === statusKey.toLowerCase() && statusKey !== 'ALL') {
      setStatusFilter('ALL');
    } else {
      setStatusFilter(statusKey);
    }
  };

  const handleRefreshSearch = () => {
    setStatusFilter('ALL');
    fetchData();
  };

  const fetchData = async () => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/pos?summary=true`)
      const formatDate = res.data.data.map((item) => ({
        ...item,
        id: item._id,
        dateField: dayjs(item.invoiceDate).format('DD/MM/YYYY'),
        time: dayjs(item.time).format('HH:mm'),
      }))
      setInvoice(formatDate);
      setLoadingData(false)
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false)
    }
  }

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
    fetchData();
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
    fetchData();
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
  const handleCreateNotificationOffline = async (ReferenceInfo, ReferenceInfoNumber, ReferenceInfoCustomer) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: 'S-' + ReferenceInfoNumber + ' For ' + ReferenceInfoCustomer,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const syncOff = async () => {
    // Online-only: syncOff logic removed
  }
  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    const fetchDataHidden = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/hidden`)
        setHiddenRow(res.data.data.map((row) => row.idRow))
        setHidden(res.data.data)
        localStorage.removeItem('Hidden')
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchDataHidden()
  }, [])
  const [openReasonDelete, setOpenReasonDelete] = useState(false);

  const handleOpenReasonDelete = (e) => {
    e.preventDefault()
    setOpenReasonDelete(true);
  };
  const handleCloseReasonDelete = () => {
    setOpenReasonDelete(false);
  };
  {/** End Get Invoice */ }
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

  const handleOpenUpdate = (id) => {
    setOpen1(true);
    setUpdateId(id);
  };
  const handleCloseUpdate = () => {
    setOpen1(false);
    setUpdateId(null);
  };
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: `
      @page {
        size: auto;
        margin: 0mm !important;
      }
      @media print {
        *, *::before, *::after {
          box-sizing: border-box !important;
          margin: 0;
          padding: 0;
        }
        html, body {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 !important;
          padding: 1mm 2mm !important;
          background: #ffffff !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif !important;
          font-size: 9.5px !important;
          line-height: 1.15 !important;
          color: #000000 !important;
        }
        .pos-receipt-table, table {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 auto !important;
          border-collapse: collapse !important;
          font-size: 9.5px !important;
          line-height: 1.15 !important;
          color: #000000 !important;
        }
        th, td {
          padding: 1.5px 2px !important;
          font-size: 9.5px !important;
          line-height: 1.15 !important;
          color: #000000 !important;
          vertical-align: top !important;
        }
        .col-num {
          width: 5% !important;
          text-align: left !important;
          padding-right: 2px !important;
        }
        .col-item {
          width: 37% !important;
          text-align: left !important;
          padding-right: 6px !important;
        }
        .col-qty {
          width: 16% !important;
          text-align: center !important;
          padding-right: 6px !important;
          white-space: nowrap !important;
        }
        .col-rate {
          width: 21% !important;
          text-align: right !important;
          padding-right: 8px !important;
          white-space: nowrap !important;
        }
        .col-total {
          width: 21% !important;
          text-align: right !important;
          white-space: nowrap !important;
        }
        thead th {
          font-size: 9.5px !important;
          font-weight: bold !important;
          line-height: 1.15 !important;
        }
        .pos-header-title {
          font-size: 11px !important;
          font-weight: bold !important;
          line-height: 1.2 !important;
        }
        .pos-header-sub {
          font-size: 8.5px !important;
          line-height: 1.1 !important;
          font-weight: normal !important;
        }
        .no-print, button, .MuiButtonBase-root {
          display: none !important;
        }
      }
    `
  })

  {/** delete multiple && all modal start */ }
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

  {/** Delete Function */ }
  const handleDelete = async () => {
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/delete-pos/${DeleteId}`);
      if (res) {
        handleDeleteOpenLoading();
      }
    } catch (error) {
      console.error(error);
    }
  };
  const [InvoiceDeleted, setInvoiceDeleted] = useState([])
  useEffect(() => {
    const fetchFunction = async () => {
      const deletePromises = selectedRows.map(async (idToDelete) => {
        return axios.get(`${ENDPOINT_URL}/get-pos/${idToDelete}`)
      })
      try {
        const res = await Promise.all(deletePromises);
        setInvoiceDeleted(res.map((row) => 'S-00' + row.data.data.factureNumber))
      } catch (error) {
        console.log(error)
      }
    }
    if (selectedRows && selectedRows.length > 0) {
      fetchFunction()
    } else {
      setInvoiceDeleted([])
    }
  }, [selectedRows])
  const [openView, setOpenView] = useState(false);
  const [idView, setIdView] = useState(null);
  const [posInvoice, setPosInvoice] = useState(null)
  const handleOpenView = (id) => {
    setOpenView(true);
    setIdView(id)
  }
  const handleCloseView = () => {
    setOpenView(false);
    setIdView(null);
    setPosInvoice(null);
    setSelectedRows([]);
  };

  useEffect(() => {
    const fetchData2 = async () => {
      if (idView !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-pos/${idView}`)
          setPosInvoice(res.data.data)
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchData2()
  }, [idView])

  const infoFromState = (selectedRows || []).map(id => {
    const found = (invoice || []).find(inv => inv._id === id || inv.id === id);
    return found?.factureNumber ? `S-00${found.factureNumber}` : '';
  }).filter(Boolean);
  const info = infoFromState.length > 0 ? infoFromState.join(', ') : (InvoiceDeleted.length > 0 ? InvoiceDeleted.join(', ') : (selectedRows.length > 0 ? `${selectedRows.length} invoice(s)` : ''));
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Deleted ' + (info || 'Invoice(s)'),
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
    const deletePromises = selectedRows.map(async (idToDelete) => {
      return axios.delete(`${ENDPOINT_URL}/delete-pos/${idToDelete}`)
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
      notifyWarning("Error deleting POS invoices. Please try again.");
    }
  }
  {/** End Delete Function */ }
  {/** Update Invoice Status start */ }
  const [invoiceN, setInvoiceN] = useState(0)
  useEffect(() => {
    const fetchId = async () => {
      if (updateId !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-pos/${updateId}`)
          setStatus(res.data.data.status);
          setInvoiceN(res.data.data.factureNumber);
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    }
    fetchId()
  }, [updateId]);
  const handleCreateComment = async () => {
    const data = {
      idInfo: updateId,
      person: user.data.userName,
      reason: status + ' INV-' + invoiceN,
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
      const res = await axios.put(`${ENDPOINT_URL}/update-pos/${updateId}`, data)
      if (res) {
        handleCreateComment();
        handleOpenLoading();
      }
    } catch (error) {
      console.error('Error making POST request:', error);
    }
  }
  {/** Update Invoice Status End */ }




  const handleHideRow = async (id) => {

    if (user.data.role === 'CEO') {
      try {
        if (hiddenRow.includes(id)) {
          setHiddenRow(hiddenRow.filter((row) => row !== id));
          const result = hidden.filter((row) => row.idRow === id)
            .map((row) => row._id)
          const hiddenId = result.toString()

          await axios.delete(`${ENDPOINT_URL}/delete-hidden/${hiddenId}`);
        } else {
          setHiddenRow([...hiddenRow, id]);
          await axios.post(`${ENDPOINT_URL}/create-hidden`, {
            idRow: id, hiddenByCEO: true
          })
        }
      } catch (error) {
        console.log(error)
      }
    }
  }

  const rowRenderer = (params) => {
    if (hiddenRow.includes(params.row._id)) {
      return null
    }
    return <div>{params.row[params.field]}</div>
  }
  const [filteredRows, setFilteredRows] = useState([])
  useEffect(() => {
    const Inv = (displayedInvoice || []).filter(row => !hiddenRow.includes(row._id))
    setFilteredRows(Inv)
  }, [displayedInvoice, hiddenRow])
  {/** search start */ }
  const [searchInvoice, setSearchInvoice] = useState("");
  useState(() => {
    const storedValue = localStorage.getItem('QuickFilterInvoice');
    if (storedValue) {
      setSearchInvoice(storedValue)
    }

  })
  const [filterModel, setFilterModel] = React.useState({
    items: [],
    quickFilterExcludeHiddenColumns: true,
    quickFilterValues: [],
  });
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});
  const handelHiddenColumn = (newHidden) => {
    setColumnVisibilityModel(newHidden)
    localStorage.setItem('HiddenColumnsInvoice', JSON.stringify(newHidden))
  }
  const handleFilter = (newModel) => {
    setFilterModel(newModel)

  }
  useEffect(() => {
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterInvoiceTst'));
    if (storedQuick) {
      setFilterModel(storedQuick)
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsInvoice'))
    if (storedColumns) {
      setColumnVisibilityModel(storedColumns)
    }

  }, [searchInvoice])
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  {/** search end */ }
  const columns = [
    { field: 'factureNumber', headerName: 'Invoice#', width: 100, renderCell: (params) => (<div> <span>S-00</span><span>{params.row.factureNumber}</span> </div>) },
    { field: 'customer', headerName: 'Customer Name', width: sideBar ? 180 : 300, valueGetter: (params) => (params.row?.customerName?.Customer || params.row?.customerName?.customerName || (typeof params.row?.customerName === 'string' ? params.row.customerName : '') || '').toUpperCase() },
    {
      field: 'status', headerName: 'Status', width: sideBar ? 100 : 150, renderCell: (params) => (
        renderStatusBadge(params.row.status)
      )
    },
    { field: 'dateField', headerName: 'Date', width: 150 },
    { field: 'totalInvoice', headerName: 'I-Amount', width: sideBar ? 150 : 200, renderCell: (params) => `FC${(parseFloat(params.row?.totalInvoice) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    { field: 'TotalAmountPaid', headerName: 'Total Paid', width: sideBar ? 220 : 230, renderCell: (params) => `FC${(parseFloat(params.row?.TotalAmountPaid) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} (${(parseFloat(params.row?.TotalAmountPaid || 0) / (Number(params.row?.rate) > 0 ? Number(params.row.rate) : 2800)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})` },
    { field: 'balanceDue', headerName: 'B-Due', width: sideBar ? 100 : 120, renderCell: (params) => `FC${Math.max(0, parseFloat(params.row?.balanceDue) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    {
      field: 'view', headerName: 'View', width: 50, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton onClick={() => handleOpenView(params.row._id)} hidden={InvoiceInfoV.length === 0}>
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
            <IconButton disabled={InvoiceInfoU.length === 0}>
              <NavLink to={`/ShopPosUpdateForm/${params.row._id}`} className='LinkName'>
                <EditIcon style={{ color: 'gray' }} />
              </NavLink>
            </IconButton>
          </span>
        </EditTooltip>

      )
    },
    
      {
        field: 'Refund', headerName: 'Refund', width: 60, renderCell: (params) => {
          const isGG = user?.data?.userName === 'GG' || user?.userName === 'GG';
          const isNotAllowed = InvoiceInfoU.length === 0 && !isGG;
          const isInvalidStatus = params.row.status === 'Draft' || params.row.status === 'Void' || params.row.status === 'Refunded';
          const isDisabled = isNotAllowed || isInvalidStatus;

          return (
            <RefundTooltip title={isNotAllowed ? "No Permission to Refund" : "Refund"}>
              <span>
                <IconButton 
                  onClick={() => handleOpenRefund(params.row._id)} 
                  disabled={isDisabled}
                >
                  <SettingsBackupRestoreIcon style={{ cursor: isDisabled ? 'default' : 'pointer', color: isDisabled ? 'lightgray' : 'orange' }} />
                </IconButton>
              </span>
            </RefundTooltip>
          );
        }
      },
      {
      field: 'Delete', headerName: 'Delete', width: 50, renderCell: (params) => (
        <DeleteTooltip title="Delete">
          <span>                                <IconButton onClick={() => handleOpen(params.row._id)} disabled={InvoiceInfoD.length === 0}>
            <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
          </IconButton>
          </span>
        </DeleteTooltip>
      )
    }
  ]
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
              Invoicing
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
            <SideShop />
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
            {/* Multi-POS Terminal Filter Bar (Rule 164: Locked for restricted cashiers) */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 0.75 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>POS Terminal:</Typography>
                <select
                  value={selectedTerminal}
                  disabled={!canViewAllTerminals}
                  onChange={(e) => { if (canViewAllTerminals) setSelectedTerminal(e.target.value); }}
                  style={{ height: '32px', padding: '0 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 700, fontSize: '12px', color: '#15803d', backgroundColor: '#f0fdf4' }}
                >
                  {canViewAllTerminals && <option value="ALL">All POS Terminals</option>}
                  {(posTerminals.length > 0 ? posTerminals : (canViewAllTerminals ? [{ name: 'POS ONE', cashierName: '' }] : [])).map((t) => (
                    <option key={t._id || t.name} value={String(t.name).toUpperCase()}>
                      {String(t.name).toUpperCase()}{t.cashierName ? ` (${t.cashierName})` : ''}{!canViewAllTerminals ? ' [Locked]' : ''}
                    </option>
                  ))}
                  {!canViewAllTerminals && posTerminals.length === 0 && (
                    <option value="__UNASSIGNED__">No POS Terminal Assigned</option>
                  )}
                </select>
              </Box>
            </Box>
            {/* Status Summary Filter Cards Grid */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(4, 1fr)',
                },
                gap: 1,
                mb: 0.75,
                mt: 0.25,
              }}
            >
              {[
                { key: 'ALL', label: 'ALL INVOICES', count: statusCounts.all, color: '#30368a', bgLight: '#eef2ff', icon: <AssignmentIcon sx={{ fontSize: 15, color: '#30368a' }} /> },
                { key: 'Paid', label: 'PAID', count: statusCounts.paid, color: '#2e7d32', bgLight: '#e8f5e9', icon: <CheckCircleIcon sx={{ fontSize: 15, color: '#2e7d32' }} /> },
                { key: 'Partially-Paid', label: 'PARTIALLY-PAID', count: statusCounts.partiallyPaid, color: '#fb8c00', bgLight: '#fff3e0', icon: <PendingActionsIcon sx={{ fontSize: 15, color: '#fb8c00' }} /> },
                { key: 'Draft', label: 'DRAFT', count: statusCounts.draft, color: '#78909c', bgLight: '#eceff1', icon: <EditNoteIcon sx={{ fontSize: 15, color: '#78909c' }} /> },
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
                <div  >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5, mt: 0.25 }}>
                    <Box>
                      {invoice.length > 0 && selectedRows.length > 1 && selectedRows.length < invoice.length && (
                        <button hidden={user.data.role !== 'CEO'} onClick={handleOpenAll} className='btnCustomer2'>Delete multiple</button>
                      )}
                      {invoice.length > 0 && selectedRows.length === invoice.length && (
                        <button onClick={handleOpenAll} hidden={user.data.role !== 'CEO'} className='btnCustomer2'>Delete all</button>
                      )}
                    </Box>
                    {!isNativeMobile() && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ViewTooltip>
                          <span>
                            <IconButton disabled={InvoiceInfoC.length === 0} size="small">
                              <NavLink to={'/ShopPosForm'} className='LinkName'>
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
                    {
                      user.data.role === 'CEO' ? (
                        <DataGrid
                          rows={displayedInvoice}
                            columns={columns}
                            slots={{ toolbar: GridToolbar }}
                            slotProps={{
                              toolbar: {
                                showQuickFilter: true,
                          quickFilterProps: { debounceMs: 500 },
                                printOptions: {
                                  disableToolbarButton: true
                                },
                              },
                            }}
                            onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
                            rowRenderer={rowRenderer}
                            checkboxSelection
                            disableColumnFilter
                            disableDensitySelector
                            rowSelectionModel={selectedRows}
                            filterModel={filterModel}
                            onFilterModelChange={(newModel) => handleFilter(newModel)}
                            columnVisibilityModel={columnVisibilityModel}
                            onColumnVisibilityModelChange={handelHiddenColumn}
                            sx={{ width: '100%', backgroundColor: 'white', padding: '10px' }}
                          />
                        ) : (
                          <DataGrid
                            rows={filteredRows}
                            columns={columns}
                            slots={{ toolbar: GridToolbar }}
                            slotProps={{
                              toolbar: {
                                showQuickFilter: true,
                          quickFilterProps: { debounceMs: 500 },
                                printOptions: {
                                  disableToolbarButton: true
                                },
                              },
                            }}
                            onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
                            rowRenderer={rowRenderer}
                            checkboxSelection
                            disableDensitySelector
                            rowSelectionModel={selectedRows}
                            filterModel={filterModel}
                            onFilterModelChange={(newModel) => handleFilter(newModel)}
                            columnVisibilityModel={columnVisibilityModel}
                            onColumnVisibilityModelChange={handelHiddenColumn}
                            sx={{ width: '100%', backgroundColor: 'white', padding: '10px' }}
                          />
                        )
                      }
                    </Box>

                </div>)
            }
          </Container>
        </Box>
      </Box>
      {/** Modal for Deciding to Delete Invoice Start */}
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
              <button onClick={handleDelete} className='btnCustomer2' style={{ width: '100%' }}>Delete</button>
            </Grid>
          </Grid>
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
                    defaultValue="Draft"
                  >
                    <MenuItem value="Draft">Draft</MenuItem>
                    <MenuItem value="Sent">Sent</MenuItem>
                    <MenuItem value="Decline">Decline</MenuItem>
                    <MenuItem value="Void">Void</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem disabled value="Partially-Paid">Partially-Paid</MenuItem>
                    <MenuItem value="Free of Charge">Free of Charge</MenuItem>
                    <MenuItem disabled value="Paid">Paid</MenuItem>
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
              selectedRows.length > 1 && selectedRows.length < invoice.length && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All selected rows will be deleted</p>
              )
            }
            {
              selectedRows.length === invoice.length && (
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
        <Box sx={{ ...style, width: 500, maxHeight: 700, overflow: 'hidden', overflowY: 'scroll' }}>
          <ViewTooltip title="Print" placement='left'>
            <IconButton onClick={handlePrint} style={{ position: 'relative', float: 'right' }}>
              <Print style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseView} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <br />
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {
              posInvoice && (
                <table className="pos-receipt-table" style={{ width: '100%', fontSize: '12px', color: 'black', margin: '0' }} ref={componentRef}>
                  <thead style={{ textAlign: 'center' }}>
                    <tr>
                      <th colSpan={5} className="pos-header-title" style={{ fontWeight: 'bold', textAlign: 'center' }}>GLOBAL GATE SARL</th>
                    </tr>
                    <tr>
                      <th colSpan={5} className="pos-header-sub" style={{ fontWeight: 'normal', textAlign: 'center' }}>
                        RCM CD/KWZ/RCCM/22-B-00317 <br />
                        ID NAT 14-H5300N11179P <br />
                        AVENUE SALONGO Q/INDUSTRIEL C/MANIKA <br />
                        KOLWEZI LUALABA <br />
                        DR CONGO <br />
                        <span style={{ fontWeight: 'bold' }}>Invoice</span>
                        {posInvoice?.status === 'Refunded' && (
                          <div style={{ color: 'red', fontWeight: 'bold', fontSize: '11px', marginTop: '2px' }}>*** REFUNDED ***</div>
                        )}
                        {posInvoice?.status === 'Partially-Refunded' && (
                          <div style={{ color: 'orange', fontWeight: 'bold', fontSize: '11px', marginTop: '2px' }}>*** PARTIALLY REFUNDED ***</div>
                        )}
                      </th>
                    </tr>
                    <tr>
                      <th colSpan={1} style={{ textAlign: 'left', fontWeight: 'normal' }}>Client:</th>
                      <th colSpan={4} style={{ textAlign: 'left', fontWeight: 'bold' }}>{posInvoice?.customerName?.customerName}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Invoice:</td>
                      <td>{posInvoice?.factureNumber}</td>
                      <td>Time:</td>
                      <td colSpan={2}>{dayjs(posInvoice?.time).format('HH:mm')} H</td>
                    </tr>
                    <tr>
                      <td>Date:</td>
                      <td>{dayjs(posInvoice?.invoiceDate).format('DD-MM-YYYY')}</td>
                      <td>User:</td>
                      <td colSpan={2}>{posInvoice?.Create}</td>
                    </tr>
                    <tr>
                      <th className="col-num" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', width: '5%', textAlign: 'left' }}>#</th>
                      <th className="col-item" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', width: '37%', textAlign: 'left' }}>Item</th>
                      <th className="col-qty" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', width: '16%', textAlign: 'center' }}>Qty</th>
                      <th className="col-rate" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', width: '21%', textAlign: 'right' }}>Rate</th>
                      <th className="col-total" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', width: '21%', textAlign: 'right' }}>Total</th>
                    </tr>
                    {posInvoice?.items?.map((row, i) => (
                      <tr key={row.idRow || i}>
                        <td className="col-num" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'left' }}>{i + 1}</td>
                        <td className="col-item" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'left' }}>
                          {(row.itemName?.itemName || row.itemName?.itemDescription || (typeof row.itemName === 'string' ? row.itemName : 'Item')).toUpperCase()}
                          {row.refundedQty > 0 && (
                            <div style={{ color: 'red', fontSize: '9px', fontStyle: 'italic' }}>
                              (Refunded: {row.refundedQty} {row.unit || ''})
                            </div>
                          )}
                        </td>
                        <td className="col-qty" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'center' }}>{row.itemQty} {row.unit}</td>
                        <td className="col-rate" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'right' }}>FC{parseFloat(row.itemRate || (row.itemAmount / (row.itemQty || 1)) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        <td className="col-total" style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'right' }}>FC{parseFloat(row.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                      </tr>
                    ))}
                    <tr>
                      <td style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD' }}></td>
                      <td style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD' }}>Total</td>
                      <td style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'right' }} colSpan={3}>FC{posInvoice?.totalInvoice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} (${(posInvoice?.subTotal / posInvoice?.rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</td>
                    </tr>
                    <tr>
                      <td></td>
                      <td></td>
                      <td></td>
                      <th colSpan={2} style={{ borderBottom: '1px solid #DDD', textAlign: 'center' }}>Tax Details</th>
                    </tr>
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right' }}>Gross Amount</td>
                      <th colSpan={3} style={{ textAlign: 'right' }}>FC{posInvoice?.subTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} (${(posInvoice?.subTotal / posInvoice?.rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</th>
                    </tr>
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right' }}>TVA @ 16%</td>
                      <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right' }}>FC{posInvoice?.tax?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} (${(posInvoice.tax !== undefined ? (posInvoice.tax / posInvoice?.rate) : 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</th>
                    </tr>
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right' }}>Total General</td>
                      <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right' }}>FC{posInvoice?.totalInvoice?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} (${(posInvoice.totalInvoice !== undefined ? (posInvoice.totalInvoice / posInvoice?.rate) : 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</th>
                    </tr>
                    {(posInvoice.status === 'Refunded' || posInvoice.status === 'Partially-Refunded' || (posInvoice.refundedAmountFC > 0)) && (
                      <tr>
                        <td colSpan={2} style={{ textAlign: 'right', color: 'red' }}>Total Refunded</td>
                        <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right', color: 'red' }}>
                          {(() => {
                            const refFC = parseFloat(posInvoice.refundedAmountFC) || (posInvoice.items || []).reduce((acc, it) => acc + ((parseFloat(it.itemRate) || (parseFloat(it.itemAmount)/(parseFloat(it.itemQty)||1)) || 0) * (parseFloat(it.refundedQty) || 0)), 0);
                            const refUSD = (refFC / (posInvoice.rate || 1)).toFixed(2);
                            return `FC ${refFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ ${refUSD.replace(/\B(?=(\d{3})+(?!\d))/g, ',')})`;
                          })()}
                        </th>
                      </tr>
                    )}
                    {(posInvoice.refundedCashFC > 0 || posInvoice.refundedCashUSD > 0) && (
                      <tr>
                        <td colSpan={2} style={{ textAlign: 'right', color: 'red' }}>Cash Refunded</td>
                        <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right', color: 'red' }}>
                          {(posInvoice.refundedCashFC > 0 ? ('FC ' + posInvoice.refundedCashFC?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) : '')} {posInvoice.refundedCashFC > 0 && posInvoice.refundedCashUSD > 0 ? ' & ' : ''} {posInvoice.refundedCashUSD > 0 ? '$ ' + posInvoice.refundedCashUSD?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                        </th>
                      </tr>
                    )}
                    {(posInvoice.totalFC > 0 || posInvoice.totalUSD > 0) && (
                      <tr>
                        <td colSpan={2} style={{ textAlign: 'right' }}>Amount Received</td>
                        <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right' }}>{(posInvoice.totalFC > 0 ? ('FC ' + posInvoice.totalFC?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) : '')} {posInvoice.totalFC > 0 && posInvoice.totalUSD > 0 ? ' & ' : ''} {posInvoice.totalUSD > 0 ? '$ ' + posInvoice.totalUSD?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}</th>
                      </tr>
                    )}
                    {posInvoice.TotalAmountPaid !== 0 && (
                      <tr>
                        <td colSpan={2} style={{ textAlign: 'right' }}>Amount Paid</td>
                        <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right' }}>FC{posInvoice?.TotalAmountPaid?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} (${(posInvoice.TotalAmountPaid !== undefined ? (posInvoice.TotalAmountPaid / posInvoice?.rate) : 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</th>
                      </tr>
                    )}
                    {(posInvoice.creditUsd > 0 || posInvoice.creditFC > 0) && (
                      <tr>
                        <td colSpan={2} style={{ textAlign: 'right' }}>Amount Return</td>
                        <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right' }}>{(posInvoice.creditFC > 0 ? ('FC ' + posInvoice.creditFC?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) : '')} {posInvoice.creditUsd > 0 && posInvoice.creditFC > 0 ? ' & ' : ''} {posInvoice.creditUsd > 0 ? '$ ' + posInvoice.creditUsd?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}</th>
                      </tr>
                    )}
                    <tr>
                      <td colSpan={5} style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD' }}>{posInvoice?.note}</td>
                    </tr>
                  </tbody>
                </table>
              )
            }
          </div>
        </Box>
      </Modal>
      {/** Modal for loading Delete Invoice End */}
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
            Why do you want to delete: {info || (selectedRows.length > 1 ? `${selectedRows.length} selected invoices` : 'this invoice')}?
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
      {/* Refund Modal */}
      <PosRefundModal 
        open={openRefundModal} 
        handleClose={handleCloseRefund} 
        posId={refundPosId} 
      />
    </div>
  )
}

export default SellShopInvoiceView
