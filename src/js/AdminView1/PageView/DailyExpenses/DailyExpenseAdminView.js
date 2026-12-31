import React, { useEffect, useState, useRef, useMemo } from 'react'
import SidebarDash from '../../../component/SidebarDash';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { cachedGet, invalidateCache } from '../../../utils/apiCache';
import { Collapse, Grid, IconButton, styled, Table, TableHead, TableRow, TableCell, TableBody, FormControl, InputLabel, OutlinedInput, InputAdornment, Modal, Backdrop, Box, TextField, Paper, TableContainer, Card, CardContent, Divider, Tab, Chip, Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import Typography from '@mui/material/Typography';
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
import { resolvePosTerminalAccess } from '../../../utils/posTerminalAccess';
import { useNavigate } from 'react-router-dom'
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
import dayjs from 'dayjs';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Loader from '../../../component/Loader';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import DailyExpensesMonthlyChartView from './DailyExpensesMonthlyChartView';
import DailyCashModal, { computeDualCashSummary, inferCashAccountType, formatFC, formatUSD, parseCleanNumber } from './DailyCashModal';
import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';
import { Add, Close, Diversity1Rounded, DragIndicatorRounded, LocalPrintshop, VisibilityOutlined } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import DeleteIcon from '@mui/icons-material/Delete';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ReactToPrint, { useReactToPrint } from 'react-to-print';
import ArrowBack from '@mui/icons-material/ArrowBack';
import Edit from '@mui/icons-material/Edit';
import { v4 } from 'uuid';
import { error } from 'style';
import Delete from '@mui/icons-material/Delete';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import DailyRowDetailPanel from './DailyRowDetailPanel';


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
function DailyExpenseAdminView() {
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
  const [expenses, setExpenses] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [cash, setCash] = useState([]);
  const [rate, setRate] = useState(0);
  const [itemPurchaseInfo, setItemPurchase] = useState([]);
  const [purchaseOrder, setPurchaseOrder] = useState([]);
  const [payRoll, setPayRoll] = useState([]);
  const [payment, setPayment] = useState([]);
  const [posInfo, setPos] = useState([]);
  // startDate declared HERE (before any useEffect that uses it) and initialized
  // directly from localStorage so that the very first API fetch targets the correct
  // date — eliminating the race condition where an early fetch for "today" could
  // overwrite the later fetch for the stored past date.
  const [startDate, setStartDate] = useState(() => {
    try {
      const stored = localStorage.getItem('dateInfo');
      if (stored) return new Date(JSON.parse(stored));
    } catch (e) {}
    return dayjs().toDate();
  });
  const [cashDate, setCashDate] = useState("");
  const [returnFC, setReturnFC] = useState(0);
  const [returnUSD, setReturnUSD] = useState(0);
  const [totalCashInfo, setTotalCashInfo] = useState(0);
  const [amount, setAmount] = useState([]);
  // Payment-method scope filter for VIEW PER DAY (default: All Liquid Funds = Cash + Bank/Mobile Money)
  const [cashScope, setCashScope] = useState('ALL');
  // Rule 248: Expandable slide-down detail rows across all 5 VIEW PER DAY tables (collapsed on date change & hidden in print)
  const [expandedDailyRows, setExpandedDailyRows] = useState({});
  const toggleDailyRow = (rowKey) => {
    setExpandedDailyRows((prev) => ({ ...prev, [rowKey]: !prev[rowKey] }));
  };
  useEffect(() => {
    setExpandedDailyRows({});
  }, [startDate]);
  const [factorySales, setFactorySales] = useState([]);
  const [posTerminals, setPosTerminals] = useState([]);
  const [grantAccessDoc, setGrantAccessDoc] = useState(null);
  // Rule 169 / Rule 176: Auto-calculated, locked Bank & Mobile Money balances + same-day deposits/transfers
  const [bankBalances, setBankBalances] = useState([]);
  const [bankTransfers, setBankTransfers] = useState([]);

  const fetchCashData = async () => {
    try {
      const cashResponse = await cachedGet(`${ENDPOINT_URL}/cash`)
      setCash(cashResponse.data.data);
    } catch (error) {
      console.error('Error fetching cash data:', error);
    }
  }

  // Fetch static data in parallel using cachedGet + ?summary=true (Rule 157 perf upgrade)
  useEffect(() => {
    const fetchStaticData = async () => {
      try {
        const [resPO, expenseResponse, cashResponse, rateResponse, resPayRoll, resPos, resFactorySales, resPosTerms, resGA] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/purchaseOrder`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/expense?summary=true`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/cash`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/rate`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/payRoll`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/pos?summary=true`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/block-sales`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/pos-terminals?activeOnly=true`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/grantAccess`).catch(() => ({ data: { data: [] } })),
        ]);

        setFactorySales(Array.isArray(resFactorySales.data?.data) ? resFactorySales.data.data : []);
        setPosTerminals(Array.isArray(resPosTerms.data?.data) ? resPosTerms.data.data : []);
        const gaList = Array.isArray(resGA.data?.data) ? resGA.data.data : [];
        const matchedGA = gaList.find(
          (row) =>
            (user?.data?.id && String(row.userID) === String(user.data.id)) ||
            (user?.data?.userName && String(row.employeeName || '').trim().toUpperCase() === String(user.data.userName).trim().toUpperCase())
        ) || null;
        setGrantAccessDoc(matchedGA);

        setPurchaseOrder((resPO.data?.data || []).filter((row) => row.status && row.status === 'Purchase'));
        setExpenses(expenseResponse.data?.data || []);
        setCash(cashResponse.data?.data || []);
        (rateResponse.data?.data || []).forEach((row) => setRate(row.rate));
        setPayRoll((resPayRoll.data?.data || []).filter((row) => row.status !== undefined ? row.status === 'Paid' : null));
        setPos((resPos.data?.data || [])
          .filter((row) => !['void', 'voided', 'decline'].includes(String(row?.status || '').trim().toLowerCase()))
          .map((row) => ({
            ...row,
            amountTotalFc: (parseFloat(row?.totalFC) || 0) - (parseFloat(row?.creditFC) || 0),
            amountTotalUsd: (parseFloat(row?.totalUSD) || 0) - (parseFloat(row?.creditUsd) || 0),
            refundFC: parseFloat(row?.refundedCashFC) || 0,
            refundUSD: parseFloat(row?.refundedCashUSD) || 0
          })));
      } catch (error) {
        console.error('Error fetching static data:', error);
      }
    }
    fetchStaticData()
  }, [])

  // Fetch payment separately — re-fetch on window focus so that
  // payments created in another view appear immediately when returning here.
  const fetchPaymentData = React.useCallback(async () => {
    try {
      const resPayment = await cachedGet(`${ENDPOINT_URL}/payment`)
      setPayment(resPayment.data?.data?.filter((row) => row.modes !== 'Credit-Account'))
    } catch (error) {
      console.error('Error fetching payment data:', error);
    }
  }, [])

  useEffect(() => {
    fetchPaymentData()
    window.addEventListener('focus', fetchPaymentData)
    return () => window.removeEventListener('focus', fetchPaymentData)
  }, [fetchPaymentData])

  // Fetch item purchases for selected date — re-fetches whenever the selected date changes.
  // Uses ?targetDate= so the API returns only the records that had payments on that day.
  // startDate is always initialized (never null), so this fires on mount with today's date.
  const fetchItemPurchaseForDate = React.useCallback(async (date) => {
    try {
      const targetDateParam = dayjs(date).format('YYYY-MM-DD');
      const res = await axios.get(`${ENDPOINT_URL}/itemPurchase?targetDate=${targetDateParam}`);
      setItemPurchase(res.data?.data || []);
    } catch (error) {
      console.error('Error fetching item purchase data:', error);
      setItemPurchase([]);
    }
  }, []);

  useEffect(() => {
    fetchItemPurchaseForDate(startDate);
  }, [startDate, fetchItemPurchaseForDate]); // startDate is always defined (initialized at top)

  // Rule 169 & Rule 176: fetch auto-calculated bank balances + same-day deposits/transfers for the selected day
  useEffect(() => {
    let mounted = true;
    const loadBankBalances = async () => {
      const isoDay = dayjs(startDate).format('YYYY-MM-DD');
      try {
        const [balRes, trRes] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/bank-accounts/balances?date=${isoDay}&activeOnly=true`),
          axios.get(`${ENDPOINT_URL}/bank-transfers?date=${isoDay}&limit=100`).catch(() => ({ data: { data: [] } })),
        ]);
        if (mounted) {
          setBankBalances(Array.isArray(balRes.data?.data) ? balRes.data.data : []);
          setBankTransfers(Array.isArray(trRes.data?.data) ? trRes.data.data : []);
        }
      } catch (err) {
        if (mounted) {
          setBankBalances([]);
          setBankTransfers([]);
        }
      }
    };
    loadBankBalances();
    return () => { mounted = false; };
  }, [startDate, (payment || []).length, (expenses || []).length, (itemPurchaseInfo || []).length, (payRoll || []).length]);

  const itemPurchase = [];

  itemPurchaseInfo.forEach(row => {
    itemPurchase.push({
      _id: row._id,
      itemPurchaseNumber: 'IP-' + String(row.itemPurchaseNumber).padStart(5, '0'),
      itemPurchaseDate: row.itemPurchaseDate,
      projectName: row.projectName,
      manufacturer: row.manufacturer,
      manufacturerNumber: row.manufacturerNumber,
      description: row.description,
      totalFC: row.totalFC,
      total: row.total,
      amount: row.totalUSD !== undefined ? row.totalUSD : (row.totalUSD || (row.total / (row.rate || 1)) || 0)
    })
  })


  // startDate and related state moved to top of component — see declaration above.

  const handleChangeDate = (date) => {
    setStartDate(date)
    localStorage.setItem('dateInfo', JSON.stringify(date))
  }
  const endDate = startDate;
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
    list[i]['total'] = Math.round(((parseInt(list[i]['amountFC']) / list[i]['rate']) + list[i]['amountUsd']) * 100) / 100
    setAmount(list)
  }
  {/** Cash end */ }

  useEffect(() => {
    const headers = [];
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      headers.push(currentDate.toDateString());
      currentDate.setDate(currentDate.getDate() + 1);
    }
    setFilteredData(headers)
  }, [startDate, endDate])

  const [expensesFiltered, setExpensesFiltered] = useState([])
  // itemPurchaseFiltered computed via useMemo (synchronous) so it always
  // reflects the current startDate + itemPurchaseInfo without async timing gaps.
  const [payRollFiltered, setPayRollFiltered] = useState([])
  const [posFiltered, setPosFiltered] = useState([])
  // Expenses Filter
  useEffect(() => {
    const sDate = dayjs(startDate).format('YYYY-MM-DD');
    const eDate = dayjs(endDate).format('YYYY-MM-DD');
    const totalExpenses = expenses.filter((row) => {
      const ExpensesDate = dayjs(row.expenseDate).format('YYYY-MM-DD')
      return ExpensesDate >= sDate && ExpensesDate <= eDate
    })
    setExpensesFiltered(totalExpenses)
  }, [startDate, endDate, expenses])
  const itemPurchaseFiltered = React.useMemo(() => {
    if (!startDate || itemPurchaseInfo.length === 0) return [];
    const tgtStr = dayjs(startDate).format('YYYY-MM-DD');
    const results = [];
    itemPurchaseInfo.forEach((item) => {
      let paymentUSD = 0;
      let paymentFC = 0;
      const modesSet = new Set();
      if (item.payments && Array.isArray(item.payments) && item.payments.length > 0) {
        // Sum only the payments whose date matches the selected date (string comparison, timezone-safe)
        item.payments.forEach((pmt) => {
          if (dayjs(pmt.date).format('YYYY-MM-DD') === tgtStr) {
            const pmtMode = String(pmt.mode || pmt.paymentMethod || 'Cash').trim();
            const isBankPmt = pmtMode.toLowerCase().includes('bank') || pmtMode.toLowerCase().includes('transfer');
            if (cashScope === 'CASH' && isBankPmt) return;
            if (cashScope === 'BANK' && !isBankPmt) return;
            modesSet.add(pmtMode);
            paymentUSD += parseFloat(pmt.amount ?? 0) || 0;
            paymentFC  += parseFloat(pmt.amountFC ?? 0) || 0;
          }
        });
      } else {
        // Fallback: item has no payments array — only count if explicitly paid and in cash scope
        if (cashScope !== 'BANK' && (item.isPaid || item.status === 'Paid') && dayjs(item.itemPurchaseDate).format('YYYY-MM-DD') === tgtStr) {
          paymentUSD = parseFloat(item.totalUSD ?? item.total ?? 0) || 0;
          paymentFC  = parseFloat(item.totalFC ?? 0) || 0;
          modesSet.add('Cash');
        }
      }
      if (paymentUSD > 0 || paymentFC > 0) {
        results.push({ ...item, paymentId: item._id, paymentUSD, paymentFC, paymentModes: Array.from(modesSet).join(', '), paymentDate: item.itemPurchaseDate });
      }
    });
    return results;
  }, [startDate, itemPurchaseInfo, cashScope]);
  // Pay Roll Filter
  useEffect(() => {
    const sDate = dayjs(startDate).format('YYYY-MM-DD');
    const eDate = dayjs(endDate).format('YYYY-MM-DD');
    const totalExpenses = payRoll.filter((row) => {
      const ExpensesDate = dayjs(row.payDate).format('YYYY-MM-DD')
      return ExpensesDate >= sDate && ExpensesDate <= eDate
    })
    setPayRollFiltered(totalExpenses)
  }, [startDate, endDate, payRoll])

  // POS Filter (Rule 161: excludes Void/Decline & attributes dated refunds[] to refund day)
  useEffect(() => {
    const sDate = dayjs(startDate).format('YYYY-MM-DD');
    const eDate = dayjs(endDate).format('YYYY-MM-DD');
    const totalExpenses = [];
    (posInfo || []).forEach((row) => {
      const saleDate = dayjs(row.invoiceDate).format('YYYY-MM-DD');
      const isSaleInPeriod = saleDate >= sDate && saleDate <= eDate;
      let periodRefundFC = 0;
      let periodRefundUSD = 0;
      let hasRefundInPeriod = false;
      if (Array.isArray(row.refunds) && row.refunds.length > 0) {
        row.refunds.forEach((rf) => {
          const rDate = dayjs(rf?.date).format('YYYY-MM-DD');
          if (rDate >= sDate && rDate <= eDate) {
            hasRefundInPeriod = true;
            periodRefundFC += parseFloat(rf?.cashFC) || 0;
            periodRefundUSD += parseFloat(rf?.cashUSD) || 0;
          }
        });
      } else if (isSaleInPeriod) {
        periodRefundFC = parseFloat(row.refundFC) || 0;
        periodRefundUSD = parseFloat(row.refundUSD) || 0;
      }
      if (isSaleInPeriod || hasRefundInPeriod) {
        totalExpenses.push({
          ...row,
          amountTotalFc: isSaleInPeriod ? (parseFloat(row.amountTotalFc) || 0) : 0,
          amountTotalUsd: isSaleInPeriod ? (parseFloat(row.amountTotalUsd) || 0) : 0,
          refundFC: periodRefundFC,
          refundUSD: periodRefundUSD,
        });
      }
    });
    setPosFiltered(totalExpenses)
  }, [startDate, endDate, posInfo])


  const [open, setOpen] = useState(false);
  const [openStatus, setOpenStatus] = useState(false);
  const [openOption, setOpenOption] = useState(false);
  const [openNextDay, setOpenNextDay] = useState(false);
  const [viewId, setViewId] = useState(null);
  const [viewIdStatus, setViewIdStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpenView = (id) => {
    setOpen(true);
    setViewId(id)
  };
  const handleCloseView = () => {
    setOpen(false);
    setViewId(null);
  };
  const handleOpenViewOption = (id) => {
    setOpenOption(true);
    setViewIdStatus(id)
  };
  const handleCloseViewOption = () => {
    setOpenOption(false);
  };
  const handleOpenViewStatus = (id) => {
    setOpenStatus(true);
    setViewIdStatus(id)
  };
  const handleCloseViewStatus = () => {
    setOpenStatus(false);
  };
  const handleOpenViewNextDay = () => {
    setOpenNextDay(true);
    setOpenOption(false);
  };
  const handleCloseViewNextDay = () => {
    setOpenNextDay(false);
  };
  useEffect(() => {
    const fetchId = async () => {
      if (viewId !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-cash/${viewId}`)
          setCashDate(res.data.data.cashDate)
          setAmount(res.data.data.amount)
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchId()
  }, [viewId])
  const [statusInfo, setStatusInfo] = useState('');
  const [restInfoFC, setRestInfoFc] = useState(0);
  const [restInfoUSD, setRestInfoUSD] = useState(0);
  const [indexId, setIndexId] = useState(0);
  useEffect(() => {
    const fetchId = async () => {
      if (viewIdStatus !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-cash/${viewIdStatus}`)
          setCashDate(res.data.data.cashDate)
          setStatusInfo(res.data.data.status !== undefined ? res.data.data.status : '')
          setRestInfoFc(res.data.data.returnAmountFC !== undefined ? res.data.data.returnAmountFC : 0)
          setRestInfoUSD(res.data.data.returnAmountUSD !== undefined ? res.data.data.returnAmountUSD : 0)
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchId()
  }, [viewIdStatus])
  useEffect(() => {
    let sum = 0;
    amount.forEach(row => {
        sum += (parseFloat(row.total) || 0);
    });
    setTotalCashInfo(Math.round(sum * 100) / 100);
  }, [amount]);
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
  //close loading modal (in-place state refresh — no jarring full page reload)
  const handleClose = () => {
    setLoadingOpenModal(false);
    setOpen(false);
    setViewId(null);
    setOpenOption(false);
    setOpenStatus(false);
    setOpenNextDay(false);
    invalidateCache('/cash');
    fetchCashData(); // Refresh data explicitly
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  //Decision When loading finish
  const handleSubmitUpdate = async (e) => {
    e.preventDefault();
    const data = {
      cashDate, totalCash: totalCashInfo, amount: (amount || []).map(a => ({ ...a, note: (a.note !== undefined ? String(a.note).toUpperCase() : '') })), updateS: false
    }
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-cash/${viewId}`, data);
      if (res) {
        invalidateCache('/cash');
        await fetchCashData();
        handleOpen();
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  }
  const [filterTotal2, setFilterTotal2] = useState([])
  useEffect(() => {
    const sDate = dayjs(startDate).format('YYYY-MM-DD');
    const eDate = dayjs(endDate).format('YYYY-MM-DD');
    const totalExpenses = cash.filter((row) => {
      const ExpensesDate = dayjs(row.cashDate).format('YYYY-MM-DD')
      return ExpensesDate >= sDate && ExpensesDate <= eDate
    })
    setFilterTotal2(totalExpenses)
  }, [startDate, endDate, cash])

  const [filterTotalPayment, setFilterTotalPayment] = useState([])
  useEffect(() => {
    const sDate = dayjs(startDate).format('YYYY-MM-DD');
    const eDate = dayjs(endDate).format('YYYY-MM-DD');
    const totalExpenses = payment.filter((row) => {
      const ExpensesDate = dayjs(row.paymentDate).format('YYYY-MM-DD')
      return ExpensesDate >= sDate && ExpensesDate <= eDate
    })
    setFilterTotalPayment(totalExpenses)
  }, [startDate, endDate, payment])

  // Scoped views respecting Payment-Method Scope Filter ('ALL' | 'CASH' | 'BANK')
  const scopedExpensesFiltered = useMemo(() => {
    return (expensesFiltered || []).filter((row) => {
      const paidAcct = String(row?.paidFromAccountName || '').trim().toUpperCase();
      const isBankExpense =
        Boolean(row?.isAutoBankFee) ||
        (paidAcct && paidAcct !== 'PHYSICAL CASH BOX' && paidAcct !== 'CASH');
      if (cashScope === 'CASH') return !isBankExpense;
      if (cashScope === 'BANK') return isBankExpense;
      return true;
    });
  }, [expensesFiltered, cashScope]);

  const scopedPayRollFiltered = useMemo(() => {
    return cashScope === 'BANK' ? [] : (payRollFiltered || []);
  }, [payRollFiltered, cashScope]);

  const scopedPosFiltered = useMemo(() => {
    return cashScope === 'BANK' ? [] : (posFiltered || []);
  }, [posFiltered, cashScope]);

  const scopedFilterTotalPayment = useMemo(() => {
    return (filterTotalPayment || []).filter((row) => {
      const m = String(row?.modes || '').toLowerCase();
      const isBank = m.includes('bank') || m.includes('transfer') || m.includes('mobile') || m.includes('whish');
      if (cashScope === 'CASH') return !isBank;
      if (cashScope === 'BANK') return isBank;
      return true;
    });
  }, [filterTotalPayment, cashScope]);

  const filterCashRowByScope = (item) => {
    // Rule 169: manual Today's Cash rows never include Bank / Mobile Money (auto-calculated & locked below)
    const acctType = inferCashAccountType(item);
    if (cashScope === 'BANK') return false;
    return acctType !== 'Bank / Mobile Money';
  };

  const totalDay = (scopedExpensesFiltered || []).reduce((sum, row) => {
    const amt = parseFloat(row?.amount) || 0;
    const tot = parseFloat(row?.total) || 0;
    if (row?.isAutoBankFee && parseFloat(row?.bankFeeUSD) > 0 && amt > 0) {
      return Math.round((sum + parseFloat(row.bankFeeUSD)) * 100) / 100;
    }
    return amt === 0 ? Math.round((sum + tot) * 100) / 100 : sum;
  }, 0);
  const totalDayFC = (scopedExpensesFiltered || []).reduce((sum, row) => {
    const amt = parseFloat(row?.amount) || 0;
    return amt > 0 ? Math.round((sum + amt) * 100) / 100 : sum;
  }, 0);

  const getPaymentRowValues = (row) => {
    const isVoided = row.status === 'Voided';
    const isRefund = row.transactionType === 'Refund';

    // Voided payments have zero financial impact on cash and revenue
    if (isVoided) {
      return {
        grossFC: 0,
        grossUSD: 0,
        returnFC: 0,
        returnUSD: 0,
        netFC: 0,
        netUSD: 0,
        credit: 0,
        isVoided: true,
        isRefund
      };
    }

    // Credit-Account (Credit Applied) settles invoices without receiving new cash in hand today
    if (row.modes === 'Credit-Account') {
      return {
        grossFC: 0,
        grossUSD: 0,
        returnFC: 0,
        returnUSD: 0,
        netFC: 0,
        netUSD: 0,
        credit: 0,
        isVoided: false,
        isRefund: false,
        isCreditApplied: true
      };
    }

    const payFC = parseFloat(row.PaymentReceivedFC) || 0;
    const payUSD = parseFloat(row.PaymentReceivedUSD) || 0;
    const retFC = parseFloat(row.returnFC) || 0;
    const retUSD = parseFloat(row.returnUSD) || 0;
    const rem = parseFloat(row.remaining) || 0;
    const amt = parseFloat(row.amount) || 0;

    // Refund is cash disbursed back to customer: it reduces daily cash collections
    // Rule 160: Only fall back to `amt` for USD when BOTH payUSD and payFC are 0 (prevents double-deducting FC-only refunds)
    if (isRefund) {
      const refundFC = payFC > 0 ? payFC : 0;
      const refundUSD = payUSD > 0 ? payUSD : (refundFC > 0 ? 0 : (amt > 0 ? amt : 0));
      return {
        grossFC: -refundFC,
        grossUSD: -refundUSD,
        returnFC: 0,
        returnUSD: 0,
        netFC: -refundFC,
        netUSD: -refundUSD,
        credit: 0,
        isVoided: false,
        isRefund: true
      };
    }

    let grossUSD = payUSD;
    let grossFC = payFC;
    let credit = 0;
    let extraCreditCashUSD = 0;

    if (row.excessAction === 'Return') {
      if (row.modes === 'Cash' && amt > 0) {
        grossUSD = Math.max(payUSD + retUSD, amt);
        grossFC = payFC;
      } else {
        grossUSD = payUSD + retUSD;
        grossFC = payFC + retFC;
      }
      credit = 0;
    } else {
      if (row.reason === 'Customer Credit') {
        if (payUSD === 0 && payFC === 0) {
          grossUSD = rem > 0 ? rem : amt;
        } else {
          grossUSD = payUSD;
        }
        credit = rem > 0 ? rem : amt;
      } else {
        if (grossUSD === 0 && grossFC === 0 && amt > 0) {
          grossUSD = amt;
        }
        credit = rem;
        // Overpayment kept as credit (e.g. $2000 cash received for $1362.25 invoice -> $637.75 credit)
        // is physical cash in hand today even though invoice-applied gross is $1362.25.
        if (rem > 0) {
          extraCreditCashUSD = rem;
        }
      }
    }

    const netFC = grossFC - retFC;
    const netUSD = grossUSD + extraCreditCashUSD - retUSD;

    return {
      grossFC,
      grossUSD,
      returnFC: retFC,
      returnUSD: retUSD,
      netFC,
      netUSD,
      credit,
      isVoided: false,
      isRefund: false
    };
  };

  const totalGrossPaymentFC = scopedFilterTotalPayment.length > 0 ? scopedFilterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).grossFC, 0) : 0
  const totalGrossPaymentUSD = scopedFilterTotalPayment.length > 0 ? scopedFilterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).grossUSD, 0) : 0

  const totalReturnPaymentFC = scopedFilterTotalPayment.length > 0 ? scopedFilterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).returnFC, 0) : 0
  const totalReturnPaymentUSD = scopedFilterTotalPayment.length > 0 ? scopedFilterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).returnUSD, 0) : 0

  const totalPaymentFC1 = scopedFilterTotalPayment.length > 0 ? scopedFilterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).netFC, 0) : 0
  const totalPaymentUSD1 = scopedFilterTotalPayment.length > 0 ? scopedFilterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).netUSD, 0) : 0
  const totalPaymentUSDTotal = totalPaymentUSD1

  const totalGrossPosFC = scopedPosFiltered.length > 0 ? scopedPosFiltered.reduce((acc, row) => acc + (parseFloat(row.amountTotalFc) || 0), 0) : 0
  const totalGrossPosUSD = scopedPosFiltered.length > 0 ? scopedPosFiltered.reduce((acc, row) => acc + (parseFloat(row.amountTotalUsd) || 0), 0) : 0
  const totalRefundPosFC = scopedPosFiltered.length > 0 ? scopedPosFiltered.reduce((acc, row) => acc + (parseFloat(row.refundFC) || 0), 0) : 0
  const totalRefundPosUSD = scopedPosFiltered.length > 0 ? scopedPosFiltered.reduce((acc, row) => acc + (parseFloat(row.refundUSD) || 0), 0) : 0

  const totalPosFC = totalGrossPosFC - totalRefundPosFC
  const totalPosUSD = totalGrossPosUSD - totalRefundPosUSD

  const totalPaymentFC = totalPaymentFC1 + totalPosFC
  const totalPaymentUSD = totalPaymentUSD1 + totalPosUSD

  // Strict dual-currency Opening Cash totals (never drops USD on mixed rows, never merges FC/rate into USD)
  const openingCashSummary = useMemo(() => {
    const scopedRows = [];
    (filterTotal2 || []).forEach((doc) => {
      if (Array.isArray(doc.amount)) {
        doc.amount.forEach((item) => {
          if (filterCashRowByScope(item)) scopedRows.push(item);
        });
      }
    });
    const base = computeDualCashSummary(scopedRows);
    if (cashScope === 'CASH') return base;
    let bankFC = 0;
    let bankUSD = 0;
    (bankBalances || []).forEach((b) => {
      bankFC += parseFloat(b?.dayOpeningFC) || 0;
      bankUSD += parseFloat(b?.dayOpeningUSD) || 0;
    });
    bankFC = Math.round(bankFC * 100) / 100;
    bankUSD = Math.round(bankUSD * 100) / 100;
    return {
      totalFC: Math.round((base.totalFC + bankFC) * 100) / 100,
      totalUSD: Math.round((base.totalUSD + bankUSD) * 100) / 100,
      buckets: { ...base.buckets, bankMobile: { fc: bankFC, usd: bankUSD } },
    };
  }, [filterTotal2, cashScope, bankBalances]);

  // Rule 176: External Deposits & Physical Cash Box -> Bank Transfers reconciliation
  // - CASH_BOX transfers deduct Physical Cash Box (CASH & ALL scopes) and credit Bank (BANK & ALL scopes)
  // - EXTERNAL deposits credit Bank (BANK & ALL scopes) and leave Physical Cash Box (CASH scope) untouched
  const cashBoxTransferOutUSD = useMemo(
    () =>
      cashScope === 'BANK'
        ? 0
        : (bankTransfers || [])
            .filter((t) => t?.fundingSource === 'CASH_BOX')
            .reduce((sum, t) => Math.round((sum + (parseFloat(t?.amountUSD) || 0)) * 100) / 100, 0),
    [bankTransfers, cashScope]
  );
  const cashBoxTransferOutFC = useMemo(
    () =>
      cashScope === 'BANK'
        ? 0
        : (bankTransfers || [])
            .filter((t) => t?.fundingSource === 'CASH_BOX')
            .reduce((sum, t) => Math.round((sum + (parseFloat(t?.amountFC) || 0)) * 100) / 100, 0),
    [bankTransfers, cashScope]
  );
  const bankDepositInUSD = useMemo(
    () =>
      cashScope === 'CASH'
        ? 0
        : (bankTransfers || []).reduce(
            (sum, t) => Math.round((sum + (parseFloat(t?.amountUSD) || 0)) * 100) / 100,
            0
          ),
    [bankTransfers, cashScope]
  );
  const bankDepositInFC = useMemo(
    () =>
      cashScope === 'CASH'
        ? 0
        : (bankTransfers || []).reduce(
            (sum, t) => Math.round((sum + (parseFloat(t?.amountFC) || 0)) * 100) / 100,
            0
          ),
    [bankTransfers, cashScope]
  );

  const totalCashUSD = openingCashSummary.totalUSD;
  const totalCashFC = openingCashSummary.totalFC;
  const totalItemPurchase = itemPurchaseFiltered.length > 0 ? itemPurchaseFiltered.reduce((sum, row) => sum + (parseFloat(row.paymentUSD) || 0), 0) : 0
  const totalItemPurchaseFC = itemPurchaseFiltered.length > 0 ? itemPurchaseFiltered.reduce((sum, row) => sum + (parseFloat(row.paymentFC) || 0), 0) : 0
  const totalPayRollDaily = scopedPayRollFiltered.length > 0 ? scopedPayRollFiltered.reduce((sum, row) => Math.round((sum + (parseFloat(row.amountPayUSD) || 0)) * 100) / 100, 0) : 0
  const totalPayRollDailyFC = scopedPayRollFiltered.length > 0 ? scopedPayRollFiltered.reduce((sum, row) => Math.round((sum + (parseFloat(row.amountPayFC) || 0)) * 100) / 100, 0) : 0
  const totalExpensesFC = Number(totalDayFC) + Number(totalItemPurchaseFC) + Number(totalPayRollDailyFC) + Number(cashBoxTransferOutFC)

  const totalEnterFc = (isNaN(totalPaymentFC) ? 0 : totalPaymentFC) + Number(bankDepositInFC)

  const RemainingFC = isNaN((Number(totalCashFC) + Number(totalEnterFc)) - totalExpensesFC) ? 0 : parseFloat(((Number(totalCashFC) + Number(totalEnterFc)) - totalExpensesFC))
  const totalExpensesD = Number(totalDay) + Number(totalItemPurchase) + Number(totalPayRollDaily) + Number(cashBoxTransferOutUSD)

  const totalEnter = (isNaN(totalPaymentUSD) ? totalPaymentUSDTotal : totalPaymentUSD) + Number(bankDepositInUSD)

  const RemainingUSD = isNaN((Number(totalEnter) + Number(totalCashUSD)) - totalExpensesD) ? 0 : parseFloat(((Number(totalEnter) + Number(totalCashUSD)) - totalExpensesD))
  const returnAmountFC = Number(returnFC) + Number(restInfoFC)
  const returnAmountUSD = Number(returnUSD) + Number(restInfoUSD)
  const restFC = RemainingFC - returnAmountFC
  const restUSD = RemainingUSD - returnAmountUSD

  const [amount1, setAmount1] = useState([]);
  const addItem1 = () => {
    setAmount1([...amount1, {
      idRow: v4(),
      amountFC: 0,
      amountUsd: 0,
      rate: 0,
      total: 0,
      note: ''
    }]);
  }
  const deleteItem1 = idRow => {
    setAmount1(amount => amount.filter((Item) => Item.idRow !== idRow));
  };
    const handleChangeAmount1 = (e, i) => {
      const { name, value } = e.target;
      const list = [...amount1];
      list[i][name] = (name === 'amountFC' || name === 'amountUsd' || name === 'rate') ? value.replace(/,/g, '') : (name === 'note' ? (value || '').toUpperCase() : value);
      list[i]['rate'] = rate
    list[i]['total'] = Math.round(((parseFloat(list[i]['amountFC']) / list[i]['rate']) + parseFloat(list[i]['amountUsd'])) * 100) / 100
    setAmount1(list)
  }

  const handleSubmitUpdateReturn = async (e) => {
    e.preventDefault();
    let status = ''
    if (restFC === 0 && restUSD === 0) {
      status = 'Close'
    } else {
      status = 'Pending'
    }
    const data = {
      status,
      returnAmountFC,
      returnAmountUSD,
      RemainingAmountUSD: restUSD,
      RemainingAmountFC: restFC,
      totalCashFC,
      totalCashUSD,
      totalPaymentFC: totalEnterFc,
      totalPaymentUSD: totalEnter,
      totalPayRollDailyFC,
      totalExpensesFC: totalDayFC,
      totalExpensesUSD: totalDay,
      totalItemPurchaseUSD: totalItemPurchase,
      totalPayrollUSD: totalPayRollDaily, updateS: false
    }
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-cash/${viewIdStatus}`, data);
      if (res) {
        invalidateCache('/cash');
        await fetchCashData();
        handleOpen();
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [value3, setValue3] = React.useState('1');

  useEffect(() => {
    const result = localStorage.getItem('TabViewExpensesMonthlyInfo')
    if (result) {
      setValue3(result)
    }
  }, [])
  const handleChange3 = (event, newValue) => {
    const changeValue = newValue
    setValue3(changeValue);
    localStorage.setItem('TabViewExpensesMonthlyInfo', changeValue)
  };
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [search2, setSearch2] = useState("")
  const [debouncedSearch2, setDebouncedSearch2] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch2(search2), 300);
    return () => clearTimeout(handler);
  }, [search2]);

  useEffect(() => {
    const result = null; // localStorage.getItem('QuickFilterDailyExpensesAdminView')
    if (result) {
      setSearch(result)
    }
  }, [])
  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
//     localStorage.setItem('QuickFilterDailyExpensesAdminView', value)
  }

  const newArrayCash = useMemo(() => {
    const base = debouncedSearch2 !== '' ? cash.filter((row) =>
      (Array.isArray(row.amount) && row.amount.some((Item) => Item?.note && String(Item.note).toLowerCase().includes(debouncedSearch2.toLowerCase()))) ||
      dayjs(row.cashDate).format('DD/MM/YYYY').includes(debouncedSearch2)
    ) : cash;
    return [...(base || [])].sort((a, b) => new Date(b.cashDate) - new Date(a.cashDate));
  }, [cash, debouncedSearch2])

  const newArray = debouncedSearch !== '' ? scopedExpensesFiltered.filter((row) =>
    (row.expenseNumber ? String(row.expenseNumber).includes(debouncedSearch) : false) || (row.accountName ? String(row.accountName).toLowerCase().includes(debouncedSearch.toLowerCase()) : false) || ((row.expenseCategory?.expensesCategory || (typeof row.expenseCategory === 'string' ? row.expenseCategory : '')) ? String(row.expenseCategory?.expensesCategory || row.expenseCategory).toLowerCase().includes(debouncedSearch.toLowerCase()) : false) || (row.accountNameInfo?.name ? String(row.accountNameInfo.name).toLowerCase().includes(debouncedSearch.toLowerCase()) : false) || (Array.isArray(row.employeeName) ? row.employeeName.some((Item) => Item?.employee && String(Item.employee).toLowerCase().includes(debouncedSearch.toLowerCase())) : false)
  ) : scopedExpensesFiltered

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Daily_Cash_Report_${dayjs(startDate).format('YYYY-MM-DD')}`,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .no-print { display: none !important; } .print-only { display: block !important; } .daily-section-table { page-break-inside: auto; width: 100%; border-collapse: collapse; margin-bottom: 10px; } .daily-section-table thead { display: table-header-group; } .daily-section-table tr { page-break-inside: avoid; break-inside: avoid; } .daily-summary-card { page-break-inside: avoid !important; break-inside: avoid !important; } }`,
  });
  const RowCash = (props) => {
    const { row } = props;
    const [openRow, setOpenRow] = useState(false);
    const dual = computeDualCashSummary(row.amount);
    return (
      <>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }} hover>
          <TableCell sx={{ padding: '4px' }}>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpenRow(!openRow)}
            >
              {openRow ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell sx={{ padding: '6px', fontWeight: 600 }} component="th" scope="row">
            {dayjs(row.cashDate).format('DD/MM/YYYY')}
          </TableCell>
          <TableCell sx={{ padding: '6px' }}>
            {row.Create?.person || ''}
          </TableCell>
          <TableCell sx={{ padding: '6px', fontWeight: 700, color: '#1e3a8a' }}>
            {formatFC(dual.totalFC)}
          </TableCell>
          <TableCell sx={{ padding: '6px', fontWeight: 700, color: '#15803d' }}>
            {formatUSD(dual.totalUSD)}
          </TableCell>
          <TableCell sx={{ padding: '6px' }}>
            <Chip
              size="small"
              label={row.status === 'Close' ? 'Closed' : (row.status || 'Open')}
              sx={{
                fontWeight: 700,
                fontSize: '11px',
                bgcolor: row.status === 'Close' ? '#dcfce7' : (row.status === 'Pending' ? '#fef3c7' : '#e0f2fe'),
                color: row.status === 'Close' ? '#166534' : (row.status === 'Pending' ? '#92400e' : '#0369a1'),
              }}
            />
          </TableCell>
          <TableCell sx={{ padding: '4px' }} align="center">
            <EditTooltip title="Edit Today's Cash">
              <IconButton size="small" onClick={() => handleOpenView(row._id)}>
                <Edit fontSize="small" />
              </IconButton>
            </EditTooltip>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
            <Collapse in={openRow} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9' }}>
                      <th style={{ textAlign: 'left', padding: '5px 8px', border: '1px solid #cbd5e1' }}>Bucket</th>
                      <th style={{ textAlign: 'right', padding: '5px 8px', border: '1px solid #cbd5e1' }}>Amount (FC)</th>
                      <th style={{ textAlign: 'right', padding: '5px 8px', border: '1px solid #cbd5e1' }}>Amount ($)</th>
                      <th style={{ textAlign: 'left', padding: '5px 8px', border: '1px solid #cbd5e1' }}>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {
                      (Array.isArray(row.amount) ? row.amount : []).map((row1, idx) => {
                        const rowFc = parseCleanNumber(row1?.amountFC);
                        const rowUsd = (row1?.amountUsd !== undefined && row1?.amountUsd !== null && row1?.amountUsd !== '')
                          ? parseCleanNumber(row1.amountUsd)
                          : (rowFc === 0 ? parseCleanNumber(row1?.total) : 0);
                        return (
                          <tr key={row1.idRow || idx}>
                            <td style={{ textAlign: 'left', padding: '4px 8px', border: '1px solid #cbd5e1' }}>{inferCashAccountType(row1)}{inferCashAccountType(row1) === 'Bank / Mobile Money' ? ' 🔒 (legacy · auto-managed)' : ''}</td>
                            <td style={{ textAlign: 'right', padding: '4px 8px', border: '1px solid #cbd5e1' }}>{formatFC(rowFc)}</td>
                            <td style={{ textAlign: 'right', padding: '4px 8px', border: '1px solid #cbd5e1' }}>{formatUSD(rowUsd)}</td>
                            <td style={{ textAlign: 'left', padding: '4px 8px', border: '1px solid #cbd5e1' }}>{String(row1.note || '').toUpperCase()}</td>
                          </tr>
                        );
                      })
                    }
                  </tbody>
                </table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </>
    )
  }
  const Row = (props) => {
    const { row } = props;
    const [open, setOpen] = useState(true);
    const rowIsoDate = dayjs(row).format('YYYY-MM-DD');
    const scopeLabel =
      cashScope === 'CASH'
        ? 'Physical Cash Only'
        : cashScope === 'BANK'
        ? 'Bank / Mobile Money Only'
        : 'All Liquid Funds (Physical Cash + Bank / Mobile Money)';
    const cellStyle = { border: '1px solid #94a3b8', padding: '4px 6px', fontSize: '12px' };

    return (
      <>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell sx={{ padding: '1px' }}>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpen(!open)}
            >
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell sx={{ padding: '1px', fontWeight: 700 }} component="th" scope="row">
            {dayjs(row).format('DD/MM/YYYY')}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto">
              <Box sx={{ margin: 1 }}>

                <div ref={componentRef}>
                  {/* Print-Only Header & Date Banner */}
                  <div className="print-only" style={{ display: 'none', marginBottom: '10px' }}>
                    <PrintHeader branchId={filterTotal2[0]?.branchId || 'HQ'} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #1e3a8a', borderBottom: '1px solid #cbd5e1', padding: '6px 4px', marginTop: '6px', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '14px', color: '#1e3a8a' }}>
                        DAILY CASH &amp; EXPENSES REPORT — {dayjs(row).format('DD/MM/YYYY')}
                      </strong>
                      <span style={{ fontSize: '11.5px', color: '#475569' }}>
                        Scope: {scopeLabel}
                      </span>
                    </div>
                  </div>

                  {/* SECTION 1: CASH (Independent Table — eliminates repeated Cash header on page breaks) */}
                  <table className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#334155', marginBottom: '10px' }} aria-label="cash">
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid #94a3b8', textAlign: 'center', backgroundColor: '#0276aa', color: 'white', padding: '5px' }} colSpan={7}>Cash ({scopeLabel})</th>
                      </tr>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <th style={{ ...cellStyle, width: '60px' }}>#</th>
                        <th style={{ ...cellStyle, width: '140px' }}>Bucket</th>
                        <th style={cellStyle} colSpan={3}>Description</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total FC</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total $</th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        filterTotal2.map((row2) => (
                          dayjs(row2.cashDate).format('YYYY-MM-DD') === rowIsoDate ? (
                            (Array.isArray(row2.amount) ? row2.amount : [])
                              .filter(filterCashRowByScope)
                              .map((Item, i) => {
                                const rowFc = parseCleanNumber(Item?.amountFC);
                                const rowUsd = (Item?.amountUsd !== undefined && Item?.amountUsd !== null && Item?.amountUsd !== '')
                                  ? parseCleanNumber(Item.amountUsd)
                                  : (rowFc === 0 ? parseCleanNumber(Item?.total) : 0);
                                return (
                                  <tr key={`${row2._id}-${Item.idRow || i}`}>
                                    <td style={cellStyle}>{i + 1}</td>
                                    <td style={cellStyle}>{inferCashAccountType(Item)}</td>
                                    <td style={{ ...cellStyle, textTransform: 'uppercase' }} colSpan={3}>
                                      {Item.note !== undefined ? String(Item.note).toUpperCase() : ''}
                                    </td>
                                    <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(rowFc)}</td>
                                    <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(rowUsd)}</td>
                                  </tr>
                                );
                              })
                          ) : null
                        ))
                      }
                      {cashScope !== 'CASH' && (bankBalances || []).map((b, bi) => (
                        <tr key={`bank-auto-${b._id || bi}`} style={{ backgroundColor: '#faf5ff' }}>
                          <td style={cellStyle}>B{bi + 1}</td>
                          <td style={cellStyle}>Bank / Mobile Money</td>
                          <td style={{ ...cellStyle, textTransform: 'uppercase' }} colSpan={3}>
                            <strong>{b.name}</strong>
                            <span style={{ backgroundColor: '#ede9fe', color: '#5b21b6', padding: '1px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px' }}>
                              🔒 LOCKED · AUTO
                            </span>
                            <div className="no-print" style={{ fontSize: '10.5px', color: '#64748b', textTransform: 'none' }}>
                              Opening {formatUSD(b.dayOpeningUSD)} · In {formatUSD(b.dayInUSD)} · Out {formatUSD(b.dayOutUSD)} · Closing {formatUSD(b.dayClosingUSD)}
                              {(parseFloat(b.dayOpeningFC) || parseFloat(b.dayInFC) || parseFloat(b.dayOutFC)) ? ` | FC: ${formatFC(b.dayOpeningFC)} → ${formatFC(b.dayClosingFC)}` : ''}
                            </div>
                          </td>
                          <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(b.dayOpeningFC)}</td>
                          <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(b.dayOpeningUSD)}</td>
                        </tr>
                      ))}
                      <tr style={{ backgroundColor: '#f8fafc', fontWeight: 'bold' }}>
                        <td style={cellStyle} colSpan={5}>Daily Cash Total</td>
                        <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(totalCashFC)}</td>
                        <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(totalCashUSD)}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* SECTION 1B: BANK DEPOSITS & PHYSICAL CASH BOX TRANSFERS (Rule 176) */}
                  {(bankTransfers || []).length > 0 && (
                    <table className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#334155', marginBottom: '10px' }} aria-label="bank transfers">
                      <thead>
                        <tr>
                          <th style={{ border: '1px solid #94a3b8', backgroundColor: '#15803d', color: 'white', textAlign: 'center', padding: '5px' }} colSpan={7}>
                            Bank Deposits &amp; Cash Box Transfers
                          </th>
                        </tr>
                        <tr style={{ backgroundColor: '#f1f5f9' }}>
                          <th style={{ ...cellStyle, width: '90px' }}>Ref #</th>
                          <th style={{ ...cellStyle, width: '140px' }}>Source</th>
                          <th style={{ ...cellStyle, width: '120px' }}>Target Account</th>
                          <th style={cellStyle} colSpan={2}>Reference / Description</th>
                          <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total FC</th>
                          <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total $</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bankTransfers
                          .filter((t) => (cashScope === 'CASH' ? t.fundingSource === 'CASH_BOX' : true))
                          .map((t) => (
                            <tr key={t._id} style={{ backgroundColor: t.fundingSource === 'CASH_BOX' ? '#fffbeb' : '#f0fdf4' }}>
                              <td style={cellStyle}><strong>{t.transferNumber || 'DEP'}</strong></td>
                              <td style={cellStyle}>{t.fundingSource === 'CASH_BOX' ? 'Cash Box → Bank' : 'External Cash'}</td>
                              <td style={cellStyle}><strong>{t.toAccountName}</strong></td>
                              <td style={cellStyle} colSpan={2}>
                                {t.description || (t.fundingSource === 'CASH_BOX' ? 'Transfer from Physical Cash Box' : 'External Cash / Capital Injection')}
                                {((Number(t.feeUSD) || 0) > 0 || (Number(t.feeFC) || 0) > 0) && (
                                  <span style={{ color: '#b45309', marginLeft: '6px', fontSize: '11px' }}>
                                    (Fee: {(Number(t.feeUSD) || 0) > 0 ? formatUSD(t.feeUSD) : formatFC(t.feeFC)})
                                  </span>
                                )}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(t.amountFC || 0)}</td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(t.amountUSD || 0)}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  )}

                  {/* SECTION 2: EXPENSES (Independent Table) */}
                  <table className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#334155', marginBottom: '10px' }} aria-label="expenses">
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid #94a3b8', backgroundColor: '#ff5722', color: 'white', textAlign: 'center', padding: '5px' }} colSpan={7}>Expenses</th>
                      </tr>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <th style={cellStyle}>#</th>
                        <th style={cellStyle}>Category</th>
                        <th style={cellStyle}>Account</th>
                        <th style={cellStyle}>Account Name</th>
                        <th style={cellStyle}>Description</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total FC</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total $</th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        newArray.map((item) => {
                          if (dayjs(item.expenseDate).format('YYYY-MM-DD') !== rowIsoDate) return null;
                          const rowKey = `expense:${item._id}`;
                          const isExpanded = Boolean(expandedDailyRows[rowKey]);
                          return (
                            <React.Fragment key={item._id}>
                            <tr
                              onClick={() => toggleDailyRow(rowKey)}
                              style={{ cursor: 'pointer', backgroundColor: isExpanded ? '#eef2ff' : undefined }}
                            >
                              <td style={cellStyle}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <span className="no-print" style={{ display: 'inline-flex', color: '#30368a' }}>
                                    {isExpanded ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                                  </span>
                                  D-{String(item.expenseNumber).padStart(6, '0')}
                                </span>
                              </td>
                              <td style={cellStyle}>
                                {typeof item.expenseCategory === 'object' ? (item.expenseCategory?.expensesCategory || item.expenseCategory?.name || '') : (item.expenseCategory || '')}
                              </td>
                              <td style={cellStyle}>
                                {item.accountName}
                              </td>
                              <td style={cellStyle}>
                                {
                                  ['project', 'maintenance'].includes(String(item.accountName || '').toLowerCase()) && (
                                    item.accountNameInfo?.name
                                  )
                                }
                                {
                                  String(item.accountName || '').toLowerCase() === 'employee' && (
                                    Array.isArray(item.employeeName) && item.employeeName.length > 0 ? (
                                      <section>
                                        {
                                          item.employeeName.map((Item, idx) => (
                                            <p key={Item.idRow || Item.idInfo || idx} style={{ margin: 0 }}>
                                              <span>{Item.employee || Item.name || ''} </span> <span> $ {Item.total || 0}</span>
                                            </p>
                                          ))
                                        }
                                      </section>
                                    ) : (
                                      item.accountNameInfo?.name || (Array.isArray(item.employee) ? item.employee.join(', ') : item.employee) || ''
                                    )
                                  )
                                }
                              </td>
                              <td style={cellStyle}>
                                {item.description}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                {(parseFloat(item.amount) || 0) > 0 ? formatFC(item.amount) : formatFC(0)}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                {(parseFloat(item.amount) || 0) === 0 ? formatUSD(item.total) : formatUSD(0)}
                              </td>
                            </tr>
                            <DailyRowDetailPanel
                              type="expense"
                              item={item}
                              open={isExpanded}
                              colSpan={7}
                              formatUSD={formatUSD}
                              formatFC={formatFC}
                              rowFC={(parseFloat(item.amount) || 0) > 0 ? parseFloat(item.amount) : 0}
                              rowUSD={(parseFloat(item.amount) || 0) === 0 ? (parseFloat(item.total) || 0) : 0}
                            />
                            </React.Fragment>
                          );
                        })
                      }
                      <tr style={{ backgroundColor: '#f8fafc', fontWeight: 'bold' }}>
                        <td style={cellStyle} colSpan={5}>Daily Expenses Total</td>
                        <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(totalDayFC)}</td>
                        <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(totalDay)}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* SECTION 3: ITEM PURCHASE (Independent Table) */}
                  <table className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#334155', marginBottom: '10px' }} aria-label="item-purchase">
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid #94a3b8', backgroundColor: '#6573c3', color: 'white', textAlign: 'center', padding: '5px' }} colSpan={7}>Item Purchase</th>
                      </tr>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <th style={cellStyle}>#</th>
                        <th style={cellStyle} colSpan={3}>Description</th>
                        <th style={cellStyle}>Reference</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total FC</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total $</th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        itemPurchaseFiltered.map((item) => {
                          const rowKey = `itemPurchase:${item._id || item.paymentId}`;
                          const isExpanded = Boolean(expandedDailyRows[rowKey]);
                          return (
                            <React.Fragment key={item.paymentId}>
                            <tr
                              onClick={() => toggleDailyRow(rowKey)}
                              style={{ cursor: 'pointer', backgroundColor: isExpanded ? '#eef2ff' : undefined }}
                            >
                              <td style={cellStyle}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <span className="no-print" style={{ display: 'inline-flex', color: '#30368a' }}>
                                    {isExpanded ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                                  </span>
                                  IP-{String(item.itemPurchaseNumber).padStart(6, '0')}
                                </span>
                                {item.paymentModes && item.paymentModes.toLowerCase().includes('bank') && (
                                  <span style={{ backgroundColor: '#ede9fe', color: '#5b21b6', padding: '1px 5px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '5px' }}>
                                    BANK
                                  </span>
                                )}
                              </td>
                              <td style={cellStyle} colSpan={3}>
                                {item.projectName !== undefined ? item.projectName?.name : item.description}
                              </td>
                              <td style={cellStyle}>
                                {(item.manufacturer || '') + ' / ' + (item.manufacturerNumber || '')}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                {formatFC(item.paymentFC)}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                {formatUSD(item.paymentUSD)}
                              </td>
                            </tr>
                            <DailyRowDetailPanel
                              type="itemPurchase"
                              item={item}
                              open={isExpanded}
                              colSpan={7}
                              formatUSD={formatUSD}
                              formatFC={formatFC}
                              rowFC={parseFloat(item.paymentFC) || 0}
                              rowUSD={parseFloat(item.paymentUSD) || 0}
                            />
                            </React.Fragment>
                          );
                        })
                      }
                      <tr style={{ backgroundColor: '#f8fafc', fontWeight: 'bold' }}>
                        <td style={cellStyle} colSpan={5}>Daily Item Purchase Total</td>
                        <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(totalItemPurchaseFC)}</td>
                        <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(totalItemPurchase)}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* SECTION 4: PAYROLL (Independent Table) */}
                  <table className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#334155', marginBottom: '10px' }} aria-label="payroll">
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid #94a3b8', backgroundColor: '#ab003c', color: 'white', textAlign: 'center', padding: '5px' }} colSpan={7}>PayRoll</th>
                      </tr>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <th style={cellStyle}>#</th>
                        <th style={cellStyle} colSpan={3}>EmployeeName</th>
                        <th style={cellStyle}>Month</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total FC</th>
                        <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total $</th>
                      </tr>
                    </thead>
                    {
                      user.data.role === 'CEO' && (
                        <tbody>
                          {
                            scopedPayRollFiltered.map((item) => {
                              if (dayjs(item.payDate).format('YYYY-MM-DD') !== rowIsoDate) return null;
                              const rowKey = `payroll:${item._id}`;
                              const isExpanded = Boolean(expandedDailyRows[rowKey]);
                              return (
                                <React.Fragment key={item._id}>
                                <tr
                                  onClick={() => toggleDailyRow(rowKey)}
                                  style={{ cursor: 'pointer', backgroundColor: isExpanded ? '#eef2ff' : undefined }}
                                >
                                  <td style={cellStyle}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                      <span className="no-print" style={{ display: 'inline-flex', color: '#30368a' }}>
                                        {isExpanded ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                                      </span>
                                      P-{String(item.payNumber).padStart(6, '0')}
                                    </span>
                                  </td>
                                  <td style={cellStyle} colSpan={3}>
                                    {item.employeeName !== undefined ? item.employeeName.name : ''}
                                  </td>
                                  <td style={cellStyle}>
                                    {dayjs(item.month).format('MMMM/YYYY')}
                                  </td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>
                                    {formatFC(item.amountPayFC)}
                                  </td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>
                                    {formatUSD(item.amountPayUSD)}
                                  </td>
                                </tr>
                                <DailyRowDetailPanel
                                  type="payroll"
                                  item={item}
                                  open={isExpanded}
                                  colSpan={7}
                                  formatUSD={formatUSD}
                                  formatFC={formatFC}
                                  rowFC={parseFloat(item.amountPayFC) || 0}
                                  rowUSD={parseFloat(item.amountPayUSD) || 0}
                                />
                                </React.Fragment>
                              );
                            })
                          }
                          <tr style={{ backgroundColor: '#f8fafc', fontWeight: 'bold' }}>
                            <td style={cellStyle} colSpan={5}>Daily PayRoll Total</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(totalPayRollDailyFC)}</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(totalPayRollDaily)}</td>
                          </tr>
                        </tbody>
                      )
                    }
                  </table>

                  {/* SECTION 5: POS — Separate Dedicated Tables per Terminal (Rule 164 Grant Access Controlled) */}
                  {(() => {
                    const posAccess = resolvePosTerminalAccess({ user, grantAccessDoc, terminals: posTerminals });
                    const canRenderPos = user.data.role === 'CEO' || posAccess.canViewAllTerminals || Boolean(posAccess.assignedTerminal);
                    if (!canRenderPos) return null;

                    const dayPosRows = (scopedPosFiltered || []).filter(
                      (item) => dayjs(item.invoiceDate).format('YYYY-MM-DD') === rowIsoDate ||
                        (Array.isArray(item.refunds) && item.refunds.some((rf) => dayjs(rf.date).format('YYYY-MM-DD') === rowIsoDate))
                    );

                    // Build ordered list of terminals to render
                    const terminalMap = new Map();
                    const baseTerms = posAccess.canViewAllTerminals
                      ? (posTerminals.length > 0 ? posTerminals : [{ name: 'POS ONE', cashierName: '', isDefault: true }])
                      : (posAccess.assignedTerminal ? [posAccess.assignedTerminal] : []);

                    baseTerms.forEach((t) => {
                      const key = String(t.name || 'POS ONE').trim().toUpperCase();
                      terminalMap.set(key, {
                        name: key,
                        cashierName: String(t.cashierName || '').trim().toUpperCase(),
                        isDefault: Boolean(t.isDefault || key === 'POS ONE'),
                      });
                    });

                    if (posAccess.canViewAllTerminals) {
                      dayPosRows.forEach((item) => {
                        const key = String(item.posTerminalName || 'POS ONE').trim().toUpperCase();
                        if (!terminalMap.has(key)) {
                          terminalMap.set(key, {
                            name: key,
                            cashierName: String(item.cashierName || '').trim().toUpperCase(),
                            isDefault: key === 'POS ONE',
                          });
                        }
                      });
                    }

                    const terminalsToRender = Array.from(terminalMap.values());
                    let allGrossFC = 0;
                    let allGrossUSD = 0;
                    let allRefundFC = 0;
                    let allRefundUSD = 0;

                    return (
                      <>
                        {terminalsToRender.map((term) => {
                          const termItems = dayPosRows.filter((item) => {
                            const raw = String(item.posTerminalName || '').trim().toUpperCase();
                            if (raw === term.name) return true;
                            if (!raw && term.isDefault) return true;
                            return false;
                          });

                          const termGrossFC = termItems.reduce((s, it) => (
                            dayjs(it.invoiceDate).format('YYYY-MM-DD') === rowIsoDate ? s + (parseFloat(it.amountTotalFc) || 0) : s
                          ), 0);
                          const termGrossUSD = termItems.reduce((s, it) => (
                            dayjs(it.invoiceDate).format('YYYY-MM-DD') === rowIsoDate ? s + (parseFloat(it.amountTotalUsd !== undefined ? it.amountTotalUsd : it.amount) || 0) : s
                          ), 0);
                          const termRefundFC = termItems.reduce((s, it) => {
                            if (Array.isArray(it.refunds) && it.refunds.length > 0) {
                              return s + it.refunds
                                .filter((rf) => dayjs(rf.date).format('YYYY-MM-DD') === rowIsoDate)
                                .reduce((rs, rf) => rs + (parseFloat(rf.cashFC) || 0), 0);
                            }
                            return dayjs(it.invoiceDate).format('YYYY-MM-DD') === rowIsoDate ? s + (parseFloat(it.refundFC) || 0) : s;
                          }, 0);
                          const termRefundUSD = termItems.reduce((s, it) => {
                            if (Array.isArray(it.refunds) && it.refunds.length > 0) {
                              return s + it.refunds
                                .filter((rf) => dayjs(rf.date).format('YYYY-MM-DD') === rowIsoDate)
                                .reduce((rs, rf) => rs + (parseFloat(rf.cashUSD) || 0), 0);
                            }
                            return dayjs(it.invoiceDate).format('YYYY-MM-DD') === rowIsoDate ? s + (parseFloat(it.refundUSD) || 0) : s;
                          }, 0);
                          const termNetFC = termGrossFC - termRefundFC;
                          const termNetUSD = termGrossUSD - termRefundUSD;

                          allGrossFC += termGrossFC;
                          allGrossUSD += termGrossUSD;
                          allRefundFC += termRefundFC;
                          allRefundUSD += termRefundUSD;

                          const termHeader = term.cashierName ? `${term.name} (${term.cashierName})` : term.name;

                          return (
                            <table key={term.name} className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#334155', marginBottom: '10px' }} aria-label={`pos-${term.name}`}>
                              <thead>
                                <tr>
                                  <th style={{ border: '1px solid #94a3b8', backgroundColor: 'black', color: 'white', textAlign: 'center', padding: '5px' }} colSpan={7}>
                                    {termHeader}
                                  </th>
                                </tr>
                                <tr style={{ backgroundColor: '#f1f5f9' }}>
                                  <th style={cellStyle}>#</th>
                                  <th style={cellStyle} colSpan={4}>Customer</th>
                                  <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total FC</th>
                                  <th style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>Total $</th>
                                </tr>
                              </thead>
                              <tbody>
                                {termItems.filter((it) => dayjs(it.invoiceDate).format('YYYY-MM-DD') === rowIsoDate).map((item) => {
                                  const rowKey = `pos:${item._id}`;
                                  const isExpanded = Boolean(expandedDailyRows[rowKey]);
                                  return (
                                    <React.Fragment key={item._id}>
                                    <tr
                                      onClick={() => toggleDailyRow(rowKey)}
                                      style={{ cursor: 'pointer', backgroundColor: isExpanded ? '#eef2ff' : undefined }}
                                    >
                                      <td style={cellStyle}>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                          <span className="no-print" style={{ display: 'inline-flex', color: '#30368a' }}>
                                            {isExpanded ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                                          </span>
                                          S-{String(item.factureNumber).padStart(6, '0')}
                                        </span>
                                      </td>
                                      <td style={cellStyle} colSpan={4}>
                                        {item.customerName ? (item.customerName.Customer || item.customerName.customerName || (typeof item.customerName === 'string' ? item.customerName : '')) : ''}
                                        {(item.status === 'Refunded' || (item.refundFC > 0 || item.refundUSD > 0)) && (
                                          <span style={{ color: '#d32f2f', fontSize: '11px', marginLeft: '6px', fontWeight: 'bold' }}>
                                            ({item.status === 'Refunded' ? 'Refunded' : 'Partially-Refunded'})
                                          </span>
                                        )}
                                      </td>
                                      <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(item.amountTotalFc)}</td>
                                      <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(item.amountTotalUsd !== undefined ? item.amountTotalUsd : item.amount)}</td>
                                    </tr>
                                    <DailyRowDetailPanel
                                      type="pos"
                                      item={item}
                                      open={isExpanded}
                                      colSpan={7}
                                      formatUSD={formatUSD}
                                      formatFC={formatFC}
                                      rowFC={parseFloat(item.amountTotalFc) || 0}
                                      rowUSD={parseFloat(item.amountTotalUsd !== undefined ? item.amountTotalUsd : item.amount) || 0}
                                    />
                                    </React.Fragment>
                                  );
                                })}
                                <tr style={{ backgroundColor: '#fcfcfc', fontWeight: 'bold' }}>
                                  <td style={cellStyle} colSpan={5}>POS GROSS SALES TOTAL</td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(termGrossFC)}</td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(termGrossUSD)}</td>
                                </tr>
                                <tr style={{ backgroundColor: '#fff5f5', fontWeight: 'bold', color: '#d32f2f' }}>
                                  <td style={cellStyle} colSpan={5}>POS REFUND TOTAL (CASH RETURNED)</td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(-termRefundFC)}</td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(-termRefundUSD)}</td>
                                </tr>
                                <tr style={{ backgroundColor: '#f0f7ff', fontWeight: 'bold', color: '#1565c0' }}>
                                  <td style={cellStyle} colSpan={5}>POS RECEIVED TOTAL (NET CASH IN HAND)</td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(termNetFC)}</td>
                                  <td style={{ ...cellStyle, textAlign: 'right' }}>{formatUSD(termNetUSD)}</td>
                                </tr>
                              </tbody>
                            </table>
                          );
                        })}

                        {posAccess.canViewAllTerminals && terminalsToRender.length > 1 && (
                          <table className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#1e293b', marginBottom: '10px' }} aria-label="all-pos-terminals-total">
                            <tbody>
                              <tr style={{ backgroundColor: '#e0f2fe', fontWeight: 'bold', color: '#0c4a6e' }}>
                                <td style={cellStyle} colSpan={5}>ALL POS TERMINALS TOTAL (NET CASH IN HAND)</td>
                                <td style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>{formatFC(allGrossFC - allRefundFC)}</td>
                                <td style={{ ...cellStyle, width: '130px', textAlign: 'right' }}>{formatUSD(allGrossUSD - allRefundUSD)}</td>
                              </tr>
                            </tbody>
                          </table>
                        )}
                      </>
                    );
                  })()}

                  {/* SECTION 6: PAYMENT RECEIVED (Independent Table) */}
                  <table className="daily-section-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#334155', marginBottom: '12px' }} aria-label="payment-received">
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid #94a3b8', backgroundColor: '#202a5a', color: 'white', textAlign: 'center', padding: '5px' }} colSpan={7}>Payment Received</th>
                      </tr>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <th style={cellStyle}>#</th>
                        <th style={cellStyle}>Customer</th>
                        <th style={cellStyle}>Description</th>
                        <th style={cellStyle}>Reference</th>
                        <th style={{ ...cellStyle, width: '120px', textAlign: 'right' }}>Total FC</th>
                        <th style={{ ...cellStyle, width: '120px', textAlign: 'right' }}>Total $</th>
                        <th style={{ ...cellStyle, width: '100px', textAlign: 'right' }}>Credit</th>
                      </tr>
                    </thead>
                    {
                      user.data.role === 'CEO' && (
                        <tbody>
                          {
                            scopedFilterTotalPayment.map((item) => {
                              if (dayjs(item.paymentDate).format('YYYY-MM-DD') !== rowIsoDate) return null;
                              const rowKey = `payment:${item._id}`;
                              const isExpanded = Boolean(expandedDailyRows[rowKey]);
                              return (
                                <React.Fragment key={item._id}>
                                <tr
                                  onClick={() => toggleDailyRow(rowKey)}
                                  style={{ cursor: 'pointer', backgroundColor: isExpanded ? '#eef2ff' : undefined }}
                                >
                                  <td style={{ ...cellStyle, opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                      <span className="no-print" style={{ display: 'inline-flex', color: '#30368a' }}>
                                        {isExpanded ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                                      </span>
                                      PAY-{String(item.paymentNumber).padStart(6, '0')}
                                    </span>
                                    {String(item.modes || '').toLowerCase().includes('bank') && (
                                      <span style={{ backgroundColor: '#ede9fe', color: '#5b21b6', padding: '1px 5px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '5px' }}>
                                        BANK
                                      </span>
                                    )}
                                    {item.transactionType === 'Refund' && (
                                      <span style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px' }}>
                                        REFUND
                                      </span>
                                    )}
                                    {item.status === 'Voided' && (
                                      <span style={{ backgroundColor: '#f1f5f9', color: '#64748b', textDecoration: 'line-through', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px' }}>
                                        VOIDED
                                      </span>
                                    )}
                                    {item.status === 'Pending' && (
                                      <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px' }}>
                                        PENDING
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ ...cellStyle, opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                    {item.customerName ? (item.customerName.Customer || item.customerName.customerName || (typeof item.customerName === 'string' ? item.customerName : '')) : ''}
                                  </td>
                                  <td style={{ ...cellStyle, opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                    {item.modes !== undefined ? item.modes.toUpperCase() : ''}  {' | ' + (item.description || '')}
                                    {item.transactionType !== 'Refund' && item.status !== 'Voided' && (item.returnUSD > 0 || item.returnFC > 0) && (
                                      <div style={{ fontSize: '11px', color: '#c62828', fontWeight: 'bold' }}>
                                        Return Change: {item.returnUSD > 0 ? `${formatUSD(item.returnUSD)} ` : ''}{item.returnFC > 0 ? formatFC(item.returnFC) : ''}
                                      </div>
                                    )}
                                  </td>
                                  <td style={{ ...cellStyle, opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                    {item.TotalAmount?.map((Item, i) => (
                                      <p key={i} style={{ margin: 0 }}>
                                        <span>{Item.prefix || (item.reason === "Project" ? "P-" : "INV-")}{String(Item.Ref).padStart(6, '0')}:  {item.transactionType === 'Refund' ? '-' : ''}${Item.total !== undefined ? Item.total : 0}</span>
                                      </p>
                                    ))}
                                  </td>
                                  <td style={{ ...cellStyle, textAlign: 'right', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                    {item.status === 'Voided' ? (
                                      <span style={{ color: '#94a3b8', textDecoration: 'line-through' }}>FC 0.00</span>
                                    ) : item.transactionType === 'Refund' && getPaymentRowValues(item).grossFC < 0 ? (
                                      <span style={{ color: '#b91c1c', fontWeight: 'bold' }}>{formatFC(getPaymentRowValues(item).grossFC)}</span>
                                    ) : (
                                      formatFC(getPaymentRowValues(item).grossFC)
                                    )}
                                  </td>
                                  <td style={{ ...cellStyle, textAlign: 'right', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                    {item.status === 'Voided' ? (
                                      <span style={{ color: '#94a3b8', textDecoration: 'line-through' }}>$ 0.00</span>
                                    ) : item.transactionType === 'Refund' ? (
                                      <span style={{ color: '#b91c1c', fontWeight: 'bold' }}>{formatUSD(getPaymentRowValues(item).grossUSD)}</span>
                                    ) : (
                                      formatUSD(getPaymentRowValues(item).grossUSD)
                                    )}
                                  </td>
                                  <td style={{ ...cellStyle, textAlign: 'right', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                    {formatUSD(getPaymentRowValues(item).credit)}
                                  </td>
                                </tr>
                                <DailyRowDetailPanel
                                  type="payment"
                                  item={item}
                                  open={isExpanded}
                                  colSpan={7}
                                  formatUSD={formatUSD}
                                  formatFC={formatFC}
                                  rowFC={getPaymentRowValues(item).grossFC}
                                  rowUSD={getPaymentRowValues(item).grossUSD}
                                />
                                </React.Fragment>
                              );
                            })
                          }
                          <tr style={{ backgroundColor: '#fcfcfc', fontWeight: 'bold' }}>
                            <td style={cellStyle} colSpan={4}>Payment Received Gross Total</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(totalGrossPaymentFC)}</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }} colSpan={2}>{formatUSD(totalGrossPaymentUSD)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#fff5f5', fontWeight: 'bold', color: '#d32f2f' }}>
                            <td style={cellStyle} colSpan={4}>Payment Return Change Total (Cash Returned)</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(-totalReturnPaymentFC)}</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }} colSpan={2}>{formatUSD(-totalReturnPaymentUSD)}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0f7ff', fontWeight: 'bold', color: '#1565c0' }}>
                            <td style={cellStyle} colSpan={4}>Daily Payment Received Total (Net Collections)</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>{formatFC(totalPaymentFC1)}</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }} colSpan={2}>{formatUSD(totalPaymentUSD1)}</td>
                          </tr>
                        </tbody>
                      )
                    }
                  </table>
                  {
                    user.data.role === 'CEO' && (
                      <section className="daily-summary-card" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                        <Card sx={{ width: '600px', color: '#1e293b', marginBottom: '5px', border: '1px solid #94a3b8' }}>
                          <CardContent sx={{ justifyContent: 'center' }}>
                            <table style={{ marginBottom: '5px', borderCollapse: 'collapse', width: '100%' }}>
                              <thead>
                                <tr>
                                  <th colSpan={3} style={{ textAlign: 'center', fontSize: '18px', padding: '6px', backgroundColor: '#1e3a8a', color: '#ffffff' }}>
                                    Summary — {dayjs(row).format('DD/MM/YYYY')}
                                  </th>
                                </tr>
                                <tr style={{ backgroundColor: '#f1f5f9' }}>
                                  <th style={{ border: '1px solid #334155', padding: '5px' }}></th>
                                  <th style={{ border: '1px solid #334155', padding: '5px', textAlign: 'right' }}>Total (FC)</th>
                                  <th style={{ border: '1px solid #334155', padding: '5px', textAlign: 'right' }}>Total ($)</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>Cash</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatFC(totalCashFC)}</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(totalCashUSD)}</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>Total Expense</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatFC(totalDayFC)}</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(totalDay)}</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>Total Item Purchase</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatFC(totalItemPurchaseFC)}</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(totalItemPurchase)}</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>Total PayRoll</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatFC(totalPayRollDailyFC)}</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(totalPayRollDaily)}</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>Total Payment Received</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatFC(totalEnterFc)}</td>
                                  <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(totalEnter)}</td>
                                </tr>
                              </tbody>
                              {
                                filterTotal2.map((docRow) => (
                                  <tbody key={docRow._id}>
                                    {
                                      docRow.status === 'Close' ? (
                                        <>
                                          <tr>
                                            <td style={{ textAlign: 'left', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>Amount Return</td>
                                            <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatFC(docRow.returnAmountFC)}</td>
                                            <td style={{ textAlign: 'right', fontSize: '16px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(docRow.returnAmountUSD)}</td>
                                          </tr>
                                          <tr style={{ backgroundColor: '#f0fdf4', fontWeight: 'bold' }}>
                                            <td style={{ textAlign: 'left', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>Remaining (Closed)</td>
                                            <td style={{ textAlign: 'right', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>{formatFC(docRow.RemainingAmountFC)}</td>
                                            <td style={{ textAlign: 'right', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(docRow.RemainingAmountUSD)}</td>
                                          </tr>
                                        </>
                                      ) : (
                                        <tr style={{ backgroundColor: '#eff6ff', fontWeight: 'bold' }}>
                                          <td style={{ textAlign: 'left', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>Remaining</td>
                                          <td style={{ textAlign: 'right', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>{formatFC(RemainingFC)}</td>
                                          <td style={{ textAlign: 'right', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(RemainingUSD)}</td>
                                        </tr>
                                      )
                                    }
                                  </tbody>
                                ))
                              }
                              {filterTotal2.length === 0 && (
                                <tbody>
                                  <tr style={{ backgroundColor: '#eff6ff', fontWeight: 'bold' }}>
                                    <td style={{ textAlign: 'left', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>Remaining</td>
                                    <td style={{ textAlign: 'right', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>{formatFC(RemainingFC)}</td>
                                    <td style={{ textAlign: 'right', fontSize: '17px', padding: '6px', border: '1px solid #334155' }}>{formatUSD(RemainingUSD)}</td>
                                  </tr>
                                </tbody>
                              )}
                              <tbody className="no-print">
                                {
                                  filterTotal2.map((docRow) => (
                                    <tr key={docRow._id}>
                                      <td colSpan={3} style={{ paddingTop: '8px' }}>
                                        {
                                          docRow.status === 'Close' ? (
                                            <p style={{ width: '100%', textAlign: 'center', margin: 0, fontWeight: 'bold', color: '#166534' }}>Closed</p>
                                          ) : (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                              <button onClick={() => handleOpenViewStatus(docRow._id)} className='btnCustomer' style={{ width: '50%' }}>
                                                {docRow.status ? 'Edit Close-Out' : 'Cash Out'}
                                              </button>
                                              <button onClick={handleOpenViewNextDay} className='btnCustomer' style={{ width: '50%', backgroundColor: '#1e3a8a' }}>
                                                Carry Forward to Next Day
                                              </button>
                                            </div>
                                          )
                                        }
                                      </td>
                                    </tr>
                                  ))
                                }
                              </tbody>
                            </table>
                          </CardContent>
                        </Card>
                      </section>
                    )}

                  {/* Print-Only Footer */}
                  <div className="print-only" style={{ display: 'none', marginTop: '12px' }}>
                    <PrintFooter branchId={filterTotal2[0]?.branchId || 'HQ'} />
                  </div>
                </div>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </>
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
              Expenses Daily Information
            </Typography>
            <IconButton onClick={() => navigate('/DailyExpenses')}>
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
          <Container maxWidth="none" sx={{ mt: 0 }} >
            <Box sx={{ width: '100%' }}>
              <TabContext
                value={value3}
              >
                <Box sx={{ borderColor: 'divider' }}>
                  <TabList
                    onChange={handleChange3}
                    aria-label="lab API tabs example"
                    sx={{
                      '& .MuiTabs-indicator': {
                        backgroundColor: 'white',
                        height: '0px'
                      }
                    }}
                  >
                    <Tab
                      label="Overview"
                      value="1"
                      sx={{
                        '&.Mui-selected': {
                          color: 'white',
                          backgroundColor: 'gray',
                          borderRadius: '10px'
                        }, '&:hover': {
                          color: 'gray',
                          bgcolor: '#f2f2f2',
                          border: '1px solid gray',
                          borderRadius: '10px'
                        }
                      }}
                    />
                    {
                      user.data.role === 'CEO' && (
                        <Tab
                          label="Cash In"
                          value="2"
                          sx={{
                            '&.Mui-selected': {
                              color: 'white',
                              backgroundColor: 'gray',
                              borderRadius: '10px'
                            }, '&:hover': {
                              color: 'gray',
                              bgcolor: '#f2f2f2',
                              border: '1px solid gray',
                              borderRadius: '10px'
                            }
                          }}
                        />
                      )
                    }
                    <Tab
                      label="View Per Day"
                      value="3"
                      sx={{
                        '&.Mui-selected': {
                          color: 'white',
                          backgroundColor: 'gray',
                          borderRadius: '10px'
                        }, '&:hover': {
                          color: 'gray',
                          bgcolor: '#f2f2f2',
                          border: '1px solid gray',
                          borderRadius: '10px'
                        }
                      }}
                    />
                  </TabList>
                </Box>
                <TabPanel value="1" sx={{ backgroundColor: 'white' }}>
                  <div style={{ width: '100%', marginTop: '50px', marginBottom: '50px' }}>
                    <DailyExpensesMonthlyChartView />
                  </div>
                </TabPanel >
                <TabPanel value="2" sx={{ backgroundColor: 'white' }}>
                  <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                    <TextField
                      label='search'
                      id='search'
                      value={search2}
                      variant="standard"
                      onChange={(e) => setSearch2(e.target.value)}
                    />
                  </section>
                  <div style={{ width: '100%', marginTop: '10px', height: 'calc(100vh - 270px)', overflow: 'hidden', overflowY: "auto" }}>
                    <Table aria-label="collapsible table" size="small">
                      <TableHead>
                        <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                          <TableCell sx={{ padding: '6px', fontWeight: 700, width: 48 }}>#</TableCell>
                          <TableCell sx={{ padding: '6px', fontWeight: 700 }}>Date</TableCell>
                          <TableCell sx={{ padding: '6px', fontWeight: 700 }}>Created By</TableCell>
                          <TableCell sx={{ padding: '6px', fontWeight: 700 }}>Opening (FC)</TableCell>
                          <TableCell sx={{ padding: '6px', fontWeight: 700 }}>Opening ($)</TableCell>
                          <TableCell sx={{ padding: '6px', fontWeight: 700 }}>Status</TableCell>
                          <TableCell sx={{ padding: '6px', fontWeight: 700 }} align="center">Edit</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {newArrayCash.map((row, i) => (
                          <RowCash key={row._id || i} row={row} />
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabPanel>
                <TabPanel value="3" sx={{ backgroundColor: 'white' }}>
                  <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker', 'DatePicker']}>
                        <DatePicker
                          required
                          name='startDate'
                          label='Date'
                          value={dayjs(startDate)}
                          onChange={(date) => handleChangeDate(date)}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>

                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={cashScope}
                      onChange={(e, val) => { if (val) setCashScope(val); }}
                      aria-label="Payment method scope"
                    >
                      <ToggleButton value="ALL" sx={{ textTransform: 'none', fontWeight: 700, px: 1.5 }}>
                        All Liquid Funds
                      </ToggleButton>
                      <ToggleButton value="CASH" sx={{ textTransform: 'none', fontWeight: 700, px: 1.5 }}>
                        Physical Cash Only
                      </ToggleButton>
                      <ToggleButton value="BANK" sx={{ textTransform: 'none', fontWeight: 700, px: 1.5 }}>
                        Bank / Mobile Money
                      </ToggleButton>
                    </ToggleButtonGroup>

                    <PrintTooltip title="Print A4 Daily Cash Report">
                      <IconButton onClick={handlePrint}>
                        <LocalPrintshop />
                      </IconButton>
                    </PrintTooltip>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    {filteredData.map((row) => (
                      <div key={row}>
                        {
                          filterTotal2.map((row2) => (
                            <div key={row2._id}>
                              {
                                dayjs(row2.cashDate).format('YYYY-MM-DD') === dayjs(row).format('YYYY-MM-DD') ?
                                  <div style={{ display: 'flex', alignItems: 'center', textAlign: 'center', justifyContent: 'right' }}>
                                    <Typography><span style={{ color: '#1e3a8a', fontSize: '17px', fontWeight: 700 }}>Today&apos;s cash </span></Typography>
                                    <EditTooltip title="Edit Today's Cash" placement='right'>
                                      <span style={{ color: 'gray', fontSize: '20px' }}>
                                        <IconButton onClick={() => handleOpenView(row2._id)}  >
                                          <Edit />
                                        </IconButton>
                                      </span>
                                    </EditTooltip>
                                  </div>
                                  : ''
                              }
                            </div>
                          ))
                        }
                      </div>
                    ))}
                    <div>
                    </div>
                  </div>
                  {(() => {
                    const dayKey = dayjs(startDate).format('YYYY-MM-DD');
                    const daySales = (factorySales || []).filter((s) => dayjs(s.date).format('YYYY-MM-DD') === dayKey);
                    if (daySales.length === 0) return null;
                    const byAcc = {};
                    let paidTotal = 0;
                    let unpaidTotal = 0;
                    daySales.forEach((s) => {
                      const amt = parseFloat(s.totalAmount) || 0;
                      if (s.paymentStatus === 'Unpaid') {
                        unpaidTotal += amt;
                      } else {
                        paidTotal += amt;
                        const method = s.paymentMethod || 'Cash';
                        const acc = s.accountName || (method === 'Cash' ? 'Physical Cash' : method);
                        const label = `${method} (${acc})`;
                        byAcc[label] = (byAcc[label] || 0) + amt;
                      }
                    });
                    return (
                      <div style={{ background: '#f3e5f5', border: '1px solid #ce93d8', borderRadius: 6, padding: '8px 12px', marginBottom: 8, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                        <strong style={{ color: '#6a1b9a', fontSize: 13 }}>FACTORY Sales Cash Summary ({dayjs(startDate).format('DD/MM/YYYY')}, Reference Only):</strong>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#2e7d32' }}>Paid: ${paidTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        {unpaidTotal > 0 && (
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#ed6c02' }}>Unpaid: ${unpaidTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        )}
                        {Object.entries(byAcc).map(([k, v]) => (
                          <span key={k} style={{ fontSize: 12, background: '#fff', border: '1px solid #ce93d8', borderRadius: 12, padding: '2px 8px', fontWeight: 600 }}>
                            {k}: ${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        ))}
                      </div>
                    );
                  })()}
                  <Box sx={{ height: 'calc(100vh - 270px)', width: '100%', overflow: 'hidden' }}>
                    <TableContainer sx={{ maxHeight: 'calc(100vh - 270px)' }} >
                      {
                        filteredData.length > 0 ? (
                          <Table aria-label="collapsible table">
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ padding: '1px' }} />
                                <TableCell sx={{ padding: '1px' }}>Date</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {filteredData.map((row) => (
                                <Row key={row} row={row} />
                              ))}
                            </TableBody>
                          </Table>) : <h2 style={{ textAlign: 'center' }}>Select a Start Date And End Date To View Expenses</h2>
                      }
                    </TableContainer>
                  </Box>
                </TabPanel>
              </TabContext>
            </Box>
          </Container>
        </Box>
      </Box>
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
      <DailyCashModal
        open={open}
        onClose={handleCloseView}
        mode="edit"
        cashId={viewId}
        initialDate={startDate}
        dailyRate={rate}
        userName={user?.data?.userName || ''}
        allCashDocs={cash}
        onSaved={async () => {
          invalidateCache('/cash');
          await fetchCashData();
        }}
      />
      <Modal disableEnforceFocus disableRestoreFocus
        open={openOption}
        onClose={handleCloseViewOption}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseViewOption} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Grid container sx={{ alignItems: 'center', padding: '15px' }} spacing={2}>
            <Grid item xs={12} sx={{ textAlign: 'center' }}>
              <Typography>Do you want to take back the cash or send it to the next day ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"></span>select cash to take back or select next to make a new cash for the next day</p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={handleOpenViewStatus} className='btnCustomer' style={{ width: '100%' }}>Cash</button>
            </Grid>
            <Grid item xs={6}>
              <button type='submit' onClick={handleOpenViewNextDay} className='btnCustomer' style={{ width: '100%' }}>Next</button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openStatus}
        onClose={handleCloseViewStatus}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 1000 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseViewStatus} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Close the day
          </Typography>
          {
            statusInfo === 'Pending' ?
              (<form onSubmit={handleSubmitUpdateReturn}>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
                  <Grid item xs={12}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          name='cashDate'
                          label='Date'
                          value={dayjs(cashDate)}
                          onChange={(date) => setCashDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12}>
                    <table className='tableInfo10'>
                      <thead>
                        <tr>
                          <th></th>
                          <th>Total (FC)</th>
                          <th>Total ($)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Cash</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span><span>{totalCashFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span><span>{totalCashUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Total Expense</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{totalDayFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{totalDay.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Total Item Purchase</td>
                          <td style={{ textAlign: 'center', fontSize: '20px' }}>-</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{totalItemPurchase.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Total PayRoll</td>
                          <td style={{ textAlign: 'center', fontSize: '20px' }}>-</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{totalPayRollDaily.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Amount To Return</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{RemainingFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{RemainingUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Amount Received</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{restInfoFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{restInfoUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Return Amount</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>
                            <TextField
                              required
                              name='returnFC' id='returnFC'
                              onChange={(e) => setReturnFC(e.target.value)}
                              size="small"
                              sx={{ width: '150px', backgroundColor: 'white' }}
                            />
                          </td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>

                            <TextField
                              required
                              name='returnUSD' id='returnUSD'
                              onChange={(e) => setReturnUSD(e.target.value)}
                              size="small"
                              sx={{ width: '150px', backgroundColor: 'white' }}
                            />
                          </td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Different</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{restFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{restUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                      </tbody>
                    </table>
                  </Grid>
                  <Grid item xs={12}>
                    <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button>
                  </Grid>
                </Grid>
              </form>) :
              (<form onSubmit={handleSubmitUpdateReturn}>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
                  <Grid item xs={12}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          name='cashDate'
                          label='Date'
                          value={dayjs(cashDate)}
                          onChange={(date) => setCashDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12}>
                    <table className='tableInfo10'>
                      <thead>
                        <tr>
                          <th></th>
                          <th>Total (FC)</th>
                          <th>Total ($)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Cash</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span><span>{totalCashFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span><span>{totalCashUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Total Expense</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{totalDayFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{totalDay.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Total Item Purchase</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{totalItemPurchaseFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{totalItemPurchase.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Total PayRoll</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{totalPayRollDailyFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{totalPayRollDaily.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Total Payment Received</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>{totalEnterFc < 0 ? '-FC ' + Math.abs(totalEnterFc).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 'FC ' + totalEnterFc.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>{totalEnter < 0 ? '-$ ' + Math.abs(totalEnter).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '$ ' + totalEnter.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Amount To Return</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{RemainingFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{RemainingUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Return Amount</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>
                            <TextField
                              required
                              name='returnFC' id='returnFC'
                              onChange={(e) => setReturnFC(e.target.value)}
                              size="small"
                              sx={{ width: '150px', backgroundColor: 'white' }}
                            />
                          </td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>

                            <TextField
                              required
                              name='returnUSD' id='returnUSD'
                              onChange={(e) => setReturnUSD(e.target.value)}
                              size="small"
                              sx={{ width: '150px', backgroundColor: 'white' }}
                            />
                          </td>
                        </tr>
                        <tr>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}>Different</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>FC </span>{restFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                          <td style={{ textAlign: 'left', fontSize: '20px' }}><span>$ </span>{restUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                      </tbody>
                    </table>
                  </Grid>
                  <Grid item xs={12}>
                    <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button>
                  </Grid>
                </Grid>
              </form>)
          }

        </Box>
      </Modal>
      <DailyCashModal
        open={openNextDay}
        onClose={handleCloseViewNextDay}
        mode="create"
        initialDate={dayjs(startDate).add(1, 'day').toDate()}
        dailyRate={rate}
        userName={user?.data?.userName || ''}
        allCashDocs={cash}
        yesterdayRemaining={{
          fc: RemainingFC,
          usd: RemainingUSD,
          dateLabel: dayjs(startDate).format('DD/MM/YYYY'),
          source: 'Closing Remaining',
        }}
        onSaved={async () => {
          invalidateCache('/cash');
          await fetchCashData();
        }}
        onSwitchToEdit={(existingId) => {
          setOpenNextDay(false);
          handleOpenView(existingId);
        }}
      />
    </div>
  )
}

export default DailyExpenseAdminView
