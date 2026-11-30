import React, { useEffect, useState, useRef, useMemo } from 'react'
import SidebarDash from '../../../component/SidebarDash';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { cachedGet, invalidateCache } from '../../../utils/apiCache';
import { Collapse, Grid, IconButton, styled, Table, TableHead, TableRow, TableCell, TableBody, FormControl, InputLabel, OutlinedInput, InputAdornment, Modal, Backdrop, Box, TextField, Paper, TableContainer, Card, CardContent, Divider, Tab } from '@mui/material';
import Typography from '@mui/material/Typography';
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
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

  const fetchCashData = async () => {
    try {
      const cashResponse = await cachedGet(`${ENDPOINT_URL}/cash`)
      setCash(cashResponse.data.data);
    } catch (error) {
      console.error('Error fetching cash data:', error);
    }
  }

  // Fetch static data once on mount (expenses, payroll, POS, rates, etc.)
  useEffect(() => {
    const fetchStaticData = async () => {
      try {
        const resPO = await cachedGet(`${ENDPOINT_URL}/purchaseOrder`)
        setPurchaseOrder(resPO.data?.data?.filter((row) => row.status && row.status === 'Purchase'));
        const expenseResponse = await cachedGet(`${ENDPOINT_URL}/expense`)
        setExpenses(expenseResponse.data.data);
        await fetchCashData();
        const rateResponse = await cachedGet(`${ENDPOINT_URL}/rate`)
        rateResponse.data.data.map((row) => setRate(row.rate))
        const resPayRoll = await cachedGet(`${ENDPOINT_URL}/payRoll`)
        setPayRoll(resPayRoll.data?.data?.filter((row) => row.status !== undefined ? row.status === 'Paid' : null))
        const resPos = await cachedGet(`${ENDPOINT_URL}/pos`)
        setPos(resPos.data.data.map((row) => ({
          ...row,
          amountTotalFc: row.totalFC - row.creditFC,
          amountTotalUsd: row.totalUSD - row.creditUsd,
          refundFC: parseFloat(row.refundedCashFC) || 0,
          refundUSD: parseFloat(row.refundedCashUSD) || 0
        })))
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
      if (item.payments && Array.isArray(item.payments) && item.payments.length > 0) {
        // Sum only the payments whose date matches the selected date (string comparison, timezone-safe)
        item.payments.forEach((pmt) => {
          if (dayjs(pmt.date).format('YYYY-MM-DD') === tgtStr) {
            paymentUSD += parseFloat(pmt.amount ?? 0);
            paymentFC  += parseFloat(pmt.amountFC ?? 0);
          }
        });
      } else {
        // Fallback: item has no payments array — use item totals if created on target date
        if (dayjs(item.itemPurchaseDate).format('YYYY-MM-DD') === tgtStr) {
          paymentUSD = parseFloat(item.totalUSD ?? item.total ?? 0);
          paymentFC  = parseFloat(item.totalFC ?? 0);
        }
      }
      if (paymentUSD > 0 || paymentFC > 0) {
        results.push({ ...item, paymentId: item._id, paymentUSD, paymentFC, paymentDate: item.itemPurchaseDate });
      }
    });
    return results;
  }, [startDate, itemPurchaseInfo]);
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

  // POS Filter
  useEffect(() => {
    const sDate = dayjs(startDate).format('YYYY-MM-DD');
    const eDate = dayjs(endDate).format('YYYY-MM-DD');
    const totalExpenses = posInfo.filter((row) => {
      const ExpensesDate = dayjs(row.invoiceDate).format('YYYY-MM-DD')
      return ExpensesDate >= sDate && ExpensesDate <= eDate
    })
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
  //close loading modal
  const handleClose = () => {
    setLoadingOpenModal(false);
    window.location.reload();
    setOpen(false);
    setOpenOption(false);
    setOpenStatus(false);
    setOpenNextDay(false);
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

    const totalDay = (expensesFiltered || []).reduce((sum, row) => {
    const amt = parseFloat(row?.amount) || 0;
    const tot = parseFloat(row?.total) || 0;
    return amt === 0 ? Math.round((sum + tot) * 100) / 100 : sum;
  }, 0);
  const totalDayFC = (expensesFiltered || []).reduce((sum, row) => {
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
    if (isRefund) {
      const refundUSD = payUSD > 0 ? payUSD : (amt > 0 ? amt : 0);
      const refundFC = payFC > 0 ? payFC : 0;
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

  const totalGrossPaymentFC = filterTotalPayment.length > 0 ? filterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).grossFC, 0) : 0
  const totalGrossPaymentUSD = filterTotalPayment.length > 0 ? filterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).grossUSD, 0) : 0

  const totalReturnPaymentFC = filterTotalPayment.length > 0 ? filterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).returnFC, 0) : 0
  const totalReturnPaymentUSD = filterTotalPayment.length > 0 ? filterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).returnUSD, 0) : 0

  const totalPaymentFC1 = filterTotalPayment.length > 0 ? filterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).netFC, 0) : 0
  const totalPaymentUSD1 = filterTotalPayment.length > 0 ? filterTotalPayment.reduce((acc, row) => acc + getPaymentRowValues(row).netUSD, 0) : 0
  const totalPaymentUSDTotal = totalPaymentUSD1

  const totalGrossPosFC = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.amountTotalFc) || 0), 0) : 0
  const totalGrossPosUSD = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.amountTotalUsd) || 0), 0) : 0
  const totalRefundPosFC = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.refundFC) || 0), 0) : 0
  const totalRefundPosUSD = posFiltered.length > 0 ? posFiltered.reduce((acc, row) => acc + (parseFloat(row.refundUSD) || 0), 0) : 0

  const totalPosFC = totalGrossPosFC - totalRefundPosFC
  const totalPosUSD = totalGrossPosUSD - totalRefundPosUSD

  const totalPaymentFC = totalPaymentFC1 + totalPosFC
  const totalPaymentUSD = totalPaymentUSD1 + totalPosUSD



  const totalCashUSD = filterTotal2.length > 0 ? filterTotal2.reduce((acc, row) => {
    return acc + (Array.isArray(row.amount) ? row.amount : []).filter(item => parseFloat(item.amountFC) === 0).reduce((sum, item) => Math.round((sum + parseFloat(item.total)) * 100) / 100, 0)
  }, 0) : 0
  const totalCashFC = filterTotal2.length > 0 ? filterTotal2.reduce((acc, row) => {
    return acc + (Array.isArray(row.amount) ? row.amount : []).filter(item => parseFloat(item.amountFC) !== 0).reduce((sum, item) => Math.round((sum + parseFloat(item.amountFC)) * 100) / 100, 0)
  }, 0) : 0
  const totalItemPurchase = itemPurchaseFiltered.length > 0 ? itemPurchaseFiltered.reduce((sum, row) => sum + (parseFloat(row.paymentUSD) || 0), 0) : 0
  const totalItemPurchaseFC = itemPurchaseFiltered.length > 0 ? itemPurchaseFiltered.reduce((sum, row) => sum + (parseFloat(row.paymentFC) || 0), 0) : 0
  const totalPayRollDaily = payRollFiltered.length > 0 ? payRollFiltered.reduce((sum, row) => Math.round((sum + parseFloat(row.amountPayUSD)) * 100) / 100, 0) : 0
  const totalPayRollDailyFC = payRollFiltered.length > 0 ? payRollFiltered.reduce((sum, row) => Math.round((sum + parseFloat(row.amountPayFC)) * 100) / 100, 0) : 0
  const totalExpensesFC = Number(totalDayFC) + Number(totalItemPurchaseFC) + Number(totalPayRollDailyFC)

  const totalEnterFc = isNaN(totalPaymentFC) ? 0 : totalPaymentFC

  const RemainingFC = isNaN((Number(totalCashFC) + Number(totalEnterFc)) - totalExpensesFC) ? 0 : parseFloat(((Number(totalCashFC) + Number(totalEnterFc)) - totalExpensesFC))
  const totalExpensesD = Number(totalDay) + Number(totalItemPurchase) + Number(totalPayRollDaily)

  const totalEnter = isNaN(totalPaymentUSD) ? totalPaymentUSDTotal : totalPaymentUSD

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

  const newArrayCash = useMemo(() => debouncedSearch2 !== '' ? cash.filter((row) =>
    Array.isArray(row.amount) && row.amount.some((Item) => Item?.note && String(Item.note).toLowerCase().includes(debouncedSearch2.toLowerCase())) ||
    dayjs(row.cashDate).format('DD/MM/YYYY').includes(debouncedSearch2)
  ) : cash, [cash, debouncedSearch2])

  const newArray = debouncedSearch !== '' ? expensesFiltered.filter((row) =>
    (row.expenseNumber ? String(row.expenseNumber).includes(debouncedSearch) : false) || (row.accountName ? String(row.accountName).toLowerCase().includes(debouncedSearch.toLowerCase()) : false) || ((row.expenseCategory?.expensesCategory || (typeof row.expenseCategory === 'string' ? row.expenseCategory : '')) ? String(row.expenseCategory?.expensesCategory || row.expenseCategory).toLowerCase().includes(debouncedSearch.toLowerCase()) : false) || (row.accountNameInfo?.name ? String(row.accountNameInfo.name).toLowerCase().includes(debouncedSearch.toLowerCase()) : false) || (Array.isArray(row.employeeName) ? row.employeeName.some((Item) => Item?.employee && String(Item.employee).toLowerCase().includes(debouncedSearch.toLowerCase())) : false)
  ) : expensesFiltered

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });
  const RowCash = (props) => {
    const { row } = props;
    const [open, setOpen] = useState(true);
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
          <TableCell sx={{ padding: '1px' }} component="th" scope="row">
            {dayjs(row.cashDate).format('DD/MM/YYYY')}
          </TableCell>
          <TableCell>
            {row.Create.person}
          </TableCell>
          <TableCell>
            {(parseFloat(row.totalCash) || 0).toFixed(2)}.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto">
              <Box sx={{ margin: 1 }}>
                <table>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}>Amount Fc</th>
                      <th style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}>Rate</th>
                      <th style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}>Amount Usd</th>
                      <th style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {
                      row.amount?.map((row1, i) => (
                        <tr key={row1.idRow}>
                          <td style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}> FC {row1.amountFC}</td>
                          <td style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}>{row1.rate}</td>
                          <td style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}>$ {row1.total}</td>
                          <td style={{ textAlign: 'left', fontSize: '13px', border: '1px solid black' }}> {row1.note}</td>
                        </tr>
                      ))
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
          <TableCell sx={{ padding: '1px' }} component="th" scope="row">
            {dayjs(row).format('DD/MM/YYYY')}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto">
              <Box sx={{ margin: 1 }}>

                <div ref={componentRef}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', color: 'gray' }} size="small" aria-label="purchases">
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid gray', textAlign: 'center', backgroundColor: '#0276aa', color: 'white' }} colSpan={7}>Cash</th>
                      </tr>
                      <tr>
                        <th style={{ border: '1px solid gray' }}>#</th>
                        <th style={{ border: '1px solid gray' }} colSpan={4}>Description</th>
                        <th style={{ border: '1px solid gray' }}>Total FC</th>
                        <th style={{ border: '1px solid gray' }}>Total $</th>
                      </tr>
                    </thead>
                    {
                      filterTotal2.map((row2) => (
                        <tbody key={row2._id}>
                          {
                            dayjs(row2.cashDate).format('DD/MM') === dayjs(row).format('DD/MM') ?
                              <>
                                {
                                  row2.amount?.map((Item, i) => (
                                    <tr key={Item.idRow}>
                                      <td style={{ border: '1px solid gray', width: '100px' }}>{i + 1}</td>
                                      <td style={{ border: '1px solid gray', width: '100px', textTransform: 'uppercase' }} colSpan={4}>{Item.note !== undefined ? String(Item.note).toUpperCase() : ''}</td>
                                      {
                                        parseFloat(Item.amountFC) !== 0 ?
                                          <>
                                            <td style={{ border: '1px solid gray', width: '100px' }}>FC {Item.amountFC?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                            <td style={{ border: '1px solid gray', width: '100px' }}>$ 0</td>
                                          </>
                                          :
                                          <>
                                            <td style={{ border: '1px solid gray', width: '100px' }}>FC 0</td>
                                            <td style={{ border: '1px solid gray', width: '100px' }}>$ {Item.total?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                          </>
                                      }
                                    </tr>
                                  ))
                                }
                              </>
                              : null
                          }
                        </tbody>))
                    }
                    <tbody>
                      <tr>
                        <td style={{ border: '1px solid gray', width: '100px' }} colSpan={4}> Daily Cash Total</td>
                        <td style={{ border: '1px solid gray', width: '120px' }} colSpan={2}>FC {totalCashFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        <td style={{ border: '1px solid gray', width: '120px' }}>$ {totalCashUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                      </tr>
                    </tbody>
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid gray', backgroundColor: '#ff5722', color: 'white', textAlign: 'center' }} colSpan={7}>Expenses</th>
                      </tr>
                      <tr>
                        <th style={{ border: '1px solid gray' }}>#</th>
                        <th style={{ border: '1px solid gray' }}>Category</th>
                        <th style={{ border: '1px solid gray' }}>Account</th>
                        <th style={{ border: '1px solid gray' }}>Account Name</th>
                        <th style={{ border: '1px solid gray' }}>Description</th>
                        <th style={{ border: '1px solid gray' }}>Total FC</th>
                        <th style={{ border: '1px solid gray' }}>Total $</th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        newArray.map((item) =>
                          <tr key={item._id}>
                            {
                              dayjs(item.expenseDate).format('DD/MM') === dayjs(row).format('DD/MM') ? (
                                <>
                                  <td style={{ border: '1px solid gray' }}>
                                    D-{String(item.expenseNumber).padStart(6, '0')}
                                  </td>
                                  <td style={{ border: '1px solid gray' }}>
                                    {typeof item.expenseCategory === 'object' ? (item.expenseCategory?.expensesCategory || item.expenseCategory?.name || '') : (item.expenseCategory || '')}
                                  </td>
                                  <td style={{ border: '1px solid gray' }}>
                                    {item.accountName}
                                  </td>
                                  <td style={{ border: '1px solid gray' }}>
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
                                                <p key={Item.idRow || Item.idInfo || idx}>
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
                                  <td style={{ border: '1px solid gray' }}>
                                    {item.description}
                                  </td>
                                  <td style={{ border: '1px solid gray' }}>
                                    <span>FC </span>{(parseFloat(item.amount) || 0) > 0 ? (parseFloat(item.amount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
                                  </td>
                                  <td style={{ border: '1px solid gray' }}>
                                    <span>$ </span>{(parseFloat(item.amount) || 0) === 0 ? (parseFloat(item.total) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00'}
                                  </td>
                                </>
                              )
                                : null
                            }
                          </tr>
                        )
                      }
                      <tr>
                        <td style={{ border: '1px solid gray' }} colSpan={4}>Daily Expenses Total</td>
                        <td style={{ border: '1px solid gray', width: '100px' }} colSpan={2}><span>FC </span><span >{totalDayFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                        <td style={{ border: '1px solid gray', width: '100px' }}><span>$ </span><span >{totalDay.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                      </tr>
                    </tbody>
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid gray', backgroundColor: '#6573c3', color: 'white', textAlign: 'center' }} colSpan={7}>Item Purchase</th>
                      </tr>
                      <tr>
                        <th style={{ border: '1px solid gray' }}>#</th>
                        <th style={{ border: '1px solid gray' }} colSpan={3}>Description</th>
                        <th style={{ border: '1px solid gray' }}>Reference</th>
                        <th style={{ border: '1px solid gray' }}>Total FC</th>
                        <th style={{ border: '1px solid gray' }}>Total $</th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        itemPurchaseFiltered.map((item) =>
                          <tr key={item.paymentId}>
                            <td style={{ border: '1px solid gray' }}>
                               IP-{String(item.itemPurchaseNumber).padStart(6, '0')}
                            </td>
                            <td style={{ border: '1px solid gray' }} colSpan={3}>
                              {item.projectName !== undefined ? item.projectName?.name : item.description}
                            </td>
                            <td style={{ border: '1px solid gray' }}>
                              {item.manufacturer + ' / ' + item.manufacturerNumber}
                            </td>
                            <td style={{ border: '1px solid gray' }}>
                              <span>FC </span> {item.paymentFC !== undefined ? parseFloat(item.paymentFC).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}
                            </td>
                            <td style={{ border: '1px solid gray' }}>
                              <span>$ </span>{item.paymentUSD !== undefined ? parseFloat(item.paymentUSD).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}
                            </td>
                          </tr>
                        )
                      }
                      <tr>
                        <td style={{ border: '1px solid gray' }} colSpan={4}>Daily Item Purchase Total</td>
                        <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center' }} colSpan={2}><span>FC </span>{totalItemPurchaseFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        <td style={{ border: '1px solid gray', width: '100px' }}><span>$ </span><span >{totalItemPurchase.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                      </tr>
                    </tbody>
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid gray', backgroundColor: '#ab003c', color: 'white', textAlign: 'center' }} colSpan={7}>PayRoll</th>
                      </tr>
                      <tr>
                        <th style={{ border: '1px solid gray' }}>#</th>
                        <th style={{ border: '1px solid gray' }} colSpan={3}>EmployeeName</th>
                        <th style={{ border: '1px solid gray' }}>Month</th>
                        <th style={{ border: '1px solid gray' }}>Total FC</th>
                        <th style={{ border: '1px solid gray' }}>Total $</th>
                      </tr>
                    </thead>
                    {
                      user.data.role === 'CEO' && (
                        <tbody>
                          {
                            payRollFiltered.map((item) =>
                              <tr key={item._id}>
                                {
                                  dayjs(item.payDate).format('DD/MM') === dayjs(row).format('DD/MM') ? (
                                    <>
                                      <td style={{ border: '1px solid gray' }}>
                                        P-{String(item.payNumber).padStart(6, '0')}
                                      </td>
                                      <td style={{ border: '1px solid gray' }} colSpan={3}>
                                        {item.employeeName !== undefined ? item.employeeName.name : ''}
                                      </td>
                                      <td style={{ border: '1px solid gray' }}>
                                        {dayjs(item.month).format('MMMM/YYYY')}
                                      </td>
                                      <td style={{ border: '1px solid gray' }}>
                                        <span>FC </span>{item.amountPayFC !== undefined ? item.amountPayFC.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}
                                      </td>
                                      <td style={{ border: '1px solid gray' }}>
                                        <span>$ </span>{item.amountPayUSD !== undefined ? item.amountPayUSD.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}
                                      </td>
                                    </>
                                  )
                                    : null
                                }
                              </tr>
                            )
                          }
                          <tr>
                            <td style={{ border: '1px solid gray' }} colSpan={4}>Daily PayRoll Total</td>
                            <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center' }} colSpan={2}><span>FC </span><span >{totalPayRollDailyFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            <td style={{ border: '1px solid gray', width: '100px' }}><span>$ </span><span >{totalPayRollDaily.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          </tr>
                        </tbody>
                      )
                    }

                    <thead>
                      <tr>
                        <th style={{ border: '1px solid gray', backgroundColor: 'black', color: 'white', textAlign: 'center' }} colSpan={7}>POS</th>
                      </tr>
                      <tr>
                        <th style={{ border: '1px solid gray' }}>#</th>
                        <th style={{ border: '1px solid gray' }} colSpan={4}>Customer</th>
                        <th style={{ border: '1px solid gray' }}>Total FC</th>
                        <th style={{ border: '1px solid gray' }}>Total $</th>
                      </tr>
                    </thead>
                    {
                      user.data.role === 'CEO' && (
                        <tbody>
                          {
                            posFiltered.map((item) =>
                              <tr key={item._id}>
                                {
                                  dayjs(item.invoiceDate).format('DD/MM') === dayjs(row).format('DD/MM') ? (
                                    <>
                                      <td style={{ border: '1px solid gray' }}>
                                        S-{String(item.factureNumber).padStart(6, '0')}
                                      </td>
                                      <td style={{ border: '1px solid gray' }} colSpan={4}>
                                        {item.customerName ? (item.customerName.Customer || item.customerName.customerName || (typeof item.customerName === 'string' ? item.customerName : '')) : ''}
                                        {(item.status === 'Refunded' || (item.refundFC > 0 || item.refundUSD > 0)) && (
                                          <span style={{ color: '#d32f2f', fontSize: '11px', marginLeft: '6px', fontWeight: 'bold' }}>
                                            ({item.status === 'Refunded' ? 'Refunded' : 'Partially-Refunded'})
                                          </span>
                                        )}
                                      </td>
                                      <td style={{ border: '1px solid gray' }}>
                                        <span>FC </span>{item.amountTotalFc !== undefined ? (parseFloat(item.amountTotalFc) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}
                                      </td>
                                      <td style={{ border: '1px solid gray' }}>
                                        <span>$ </span>{item.amountTotalUsd !== undefined ? (parseFloat(item.amountTotalUsd) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : (parseFloat(item.amount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                      </td>
                                    </>
                                  )
                                    : null
                                }
                              </tr>
                            )
                          }
                          <tr style={{ backgroundColor: '#fcfcfc' }}>
                            <td style={{ border: '1px solid gray', fontWeight: 'bold' }} colSpan={5}>POS Gross Sales Total</td>
                            <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center', fontWeight: 'bold' }}><span>FC </span><span>{isNaN(totalGrossPosFC) ? '0.00' : totalGrossPosFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            <td style={{ border: '1px solid gray', width: '100px', fontWeight: 'bold' }}><span>$ </span><span>{isNaN(totalGrossPosUSD) ? '0.00' : totalGrossPosUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          </tr>
                          <tr style={{ backgroundColor: '#fff5f5' }}>
                            <td style={{ border: '1px solid gray', color: '#d32f2f', fontWeight: 'bold' }} colSpan={5}>POS Refund Total (Cash Returned)</td>
                            <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center', color: '#d32f2f', fontWeight: 'bold' }}><span>-FC </span><span>{isNaN(totalRefundPosFC) ? '0.00' : totalRefundPosFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            <td style={{ border: '1px solid gray', width: '100px', color: '#d32f2f', fontWeight: 'bold' }}><span>-$ </span><span>{isNaN(totalRefundPosUSD) ? '0.00' : totalRefundPosUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0f7ff' }}>
                            <td style={{ border: '1px solid gray', fontWeight: 'bold' }} colSpan={5}>POS Received Total (Net Cash in Hand)</td>
                            <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center', fontWeight: 'bold', color: '#1565c0' }}><span>FC </span><span>{isNaN(totalPosFC) ? '0.00' : totalPosFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            <td style={{ border: '1px solid gray', width: '100px', fontWeight: 'bold', color: '#1565c0' }}><span>$ </span><span>{isNaN(totalPosUSD) ? '0.00' : totalPosUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          </tr>
                        </tbody>
                      )
                    }
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid gray', backgroundColor: '#202a5a', color: 'white', textAlign: 'center' }} colSpan={7}>Payment Received</th>
                      </tr>
                      <tr>
                        <th style={{ border: '1px solid gray' }}>#</th>
                        <th style={{ border: '1px solid gray' }}>Customer</th>
                        <th style={{ border: '1px solid gray' }}>Description</th>
                        <th style={{ border: '1px solid gray' }}>Reference</th>
                        <th style={{ border: '1px solid gray' }}>Total FC</th>
                        <th style={{ border: '1px solid gray' }}>Total $</th>
                        <th style={{ border: '1px solid gray' }}>Credit</th>
                      </tr>
                    </thead>
                    {
                      user.data.role === 'CEO' && (
                        <tbody>
                          {
                            filterTotalPayment.map((item) =>
                              <tr key={item._id}>
                                {
                                  dayjs(item.paymentDate).format('DD/MM') === dayjs(row).format('DD/MM') ? (
                                    <>
                                      <td style={{ border: '1px solid gray', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                        PAY-{String(item.paymentNumber).padStart(6, '0')}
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
                                      <td style={{ border: '1px solid gray', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                        {item.customerName ? (item.customerName.Customer || item.customerName.customerName || (typeof item.customerName === 'string' ? item.customerName : '')) : ''}
                                      </td>
                                      <td style={{ border: '1px solid gray', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                        {item.modes !== undefined ? item.modes.toUpperCase() : ''}  {' | ' + (item.description || '')}
                                        {item.transactionType !== 'Refund' && item.status !== 'Voided' && (item.returnUSD > 0 || item.returnFC > 0) && (
                                          <div style={{ fontSize: '11px', color: '#c62828', fontWeight: 'bold' }}>
                                            Return Change: {item.returnUSD > 0 ? `${(parseFloat(item.returnUSD) || 0).toFixed(2)} ` : ''}{item.returnFC > 0 ? `FC ${item.returnFC.toLocaleString()}` : ''}
                                          </div>
                                        )}
                                      </td>
                                      <td style={{ border: '1px solid gray', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                        {item.TotalAmount?.map((Item, i) => (
                                          <p key={i}>
                                            <span>{Item.prefix || (item.reason === "Project" ? "P-" : "INV-")}{String(Item.Ref).padStart(6, '0')}:  {item.transactionType === 'Refund' ? '-' : ''}${Item.total !== undefined ? Item.total : 0}</span>
                                          </p>
                                        ))}
                                      </td>
                                      <td style={{ border: '1px solid gray', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                        {item.status === 'Voided' ? (
                                          <span style={{ color: '#94a3b8', textDecoration: 'line-through' }}>FC 0.00</span>
                                        ) : item.transactionType === 'Refund' && getPaymentRowValues(item).grossFC < 0 ? (
                                          <span style={{ color: '#b91c1c', fontWeight: 'bold' }}>-FC {Math.abs(getPaymentRowValues(item).grossFC).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
                                        ) : (
                                          <><span>FC </span>{getPaymentRowValues(item).grossFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</>
                                        )}
                                      </td>
                                      <td style={{ border: '1px solid gray', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                        {item.status === 'Voided' ? (
                                          <span style={{ color: '#94a3b8', textDecoration: 'line-through' }}>$ 0.00</span>
                                        ) : item.transactionType === 'Refund' ? (
                                          <span style={{ color: '#b91c1c', fontWeight: 'bold' }}>-$ {Math.abs(getPaymentRowValues(item).grossUSD).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
                                        ) : item.modes === 'Credit-Account' ? (
                                          <span style={{ color: '#3730a3', fontWeight: 'bold' }}>$ {(parseFloat(item.PaymentReceivedUSD || item.amount || 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
                                        ) : (
                                          <><span>$ </span>{getPaymentRowValues(item).grossUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</>
                                        )}
                                      </td>
                                      <td style={{ border: '1px solid gray', opacity: item.status === 'Voided' ? 0.6 : 1 }}>
                                        <span>$ </span>{getPaymentRowValues(item).credit.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                      </td>
                                    </>
                                  )
                                    : null
                                }
                              </tr>
                            )
                          }
                          <tr style={{ backgroundColor: '#fcfcfc' }}>
                            <td style={{ border: '1px solid gray', fontWeight: 'bold' }} colSpan={4}>Payment Received Gross Total</td>
                            <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center', fontWeight: 'bold' }}><span>FC </span><span>{isNaN(totalGrossPaymentFC) ? '0.00' : totalGrossPaymentFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            <td style={{ border: '1px solid gray', width: '100px', fontWeight: 'bold' }} colSpan={2}><span>$ </span><span>{isNaN(totalGrossPaymentUSD) ? '0.00' : totalGrossPaymentUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          </tr>
                          <tr style={{ backgroundColor: '#fff5f5' }}>
                            <td style={{ border: '1px solid gray', color: '#d32f2f', fontWeight: 'bold' }} colSpan={4}>Payment Return Change Total (Cash Returned)</td>
                            <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center', color: '#d32f2f', fontWeight: 'bold' }}><span>-FC </span><span>{isNaN(totalReturnPaymentFC) ? '0.00' : totalReturnPaymentFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            <td style={{ border: '1px solid gray', width: '100px', color: '#d32f2f', fontWeight: 'bold' }} colSpan={2}><span>-$ </span><span>{isNaN(totalReturnPaymentUSD) ? '0.00' : totalReturnPaymentUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          </tr>
                          <tr style={{ backgroundColor: '#f0f7ff' }}>
                            <td style={{ border: '1px solid gray', fontWeight: 'bold' }} colSpan={4}>Daily Payment Received Total (Net Cash in Hand)</td>
                            <td style={{ border: '1px solid gray', width: '100px', textAlign: 'center', fontWeight: 'bold', color: '#1565c0' }}><span>{totalPaymentFC1 < 0 ? '-FC ' + Math.abs(totalPaymentFC1).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 'FC ' + totalPaymentFC1.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            <td style={{ border: '1px solid gray', width: '100px', fontWeight: 'bold', color: '#1565c0' }} colSpan={2}><span>{totalPaymentUSD1 < 0 ? '-$ ' + Math.abs(totalPaymentUSD1).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '$ ' + totalPaymentUSD1.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          </tr>
                        </tbody>
                      )
                    }
                  </table>
                  {
                    user.data.role === 'CEO' && (
                      <section style={{ position: 'relative', float: 'right', marginBottom: '5px' }}>
                        <Card sx={{ width: '600px', color: 'gray', marginBottom: '5px' }}>
                          <CardContent sx={{ justifyContent: 'center' }}>
                            <table style={{ marginBottom: '5px', borderCollapse: 'collapse', width: '100%' }}>
                              <thead>
                                <tr>
                                  <th colSpan={3} style={{ textAlign: 'center', fontSize: '20px' }}>Summary</th>
                                </tr>
                                <tr>
                                  <th></th>
                                  <th style={{ border: '1px solid black' }}>Total (FC)</th>
                                  <th style={{ border: '1px solid black' }}>Total ($)</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Cash</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>FC </span><span>{totalCashFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>$ </span><span>{totalCashUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Total Expense</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>FC </span>{totalDayFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>$ </span>{totalDay.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Total Item Purchase</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>FC </span>{totalItemPurchaseFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>$ </span>{totalItemPurchase.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Total PayRoll</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>FC </span>{totalPayRollDailyFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>$ </span>{totalPayRollDaily.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Total Payment Received</td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>{totalEnterFc < 0 ? '-FC ' + Math.abs(totalEnterFc).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 'FC ' + totalEnterFc.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                  <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>{totalEnter < 0 ? '-$ ' + Math.abs(totalEnter).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '$ ' + totalEnter.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                </tr>
                              </tbody>
                              {
                                filterTotal2.map((row) => (
                                  <tbody key={row._id}>
                                    {
                                      row.status !== undefined || row.status === 'Closed' ?
                                        <tr>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Amount Return</td>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>FC </span>{row.returnAmountFC !== undefined ? (parseFloat(row.returnAmountFC) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>$ </span>{row.returnAmountUSD !== undefined ? (parseFloat(row.returnAmountUSD) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                        </tr>
                                        : null
                                    }
                                  </tbody>
                                ))
                              }
                              {
                                filterTotal2.map((row) => (
                                  <tbody key={row._id}>
                                    {
                                      row.status !== undefined || row.status === 'Closed' ?
                                        <tr>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Remaining</td>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>FC </span>{row.RemainingAmountFC !== undefined ? (parseFloat(row.RemainingAmountFC) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>$ </span>{row.RemainingAmountUSD !== undefined ? (parseFloat(row.RemainingAmountUSD) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                        </tr>
                                        :
                                        <tr>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}>Remaining</td>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>{RemainingFC < 0 ? '-FC ' + Math.abs(RemainingFC).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 'FC ' + RemainingFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                          <td style={{ textAlign: 'left', fontSize: '20px', border: '1px solid black' }}><span>{RemainingUSD < 0 ? '-$ ' + Math.abs(RemainingUSD).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '$ ' + RemainingUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                        </tr>
                                    }
                                  </tbody>
                                ))
                              }
                              <tbody>
                                {
                                  filterTotal2.map((row) => (
                                    <tr key={row._id}>
                                      <td colSpan={3}>
                                        {
                                          row.status !== undefined ?
                                            <>
                                              {
                                                row.status !== 'Close' ?
                                                  <button onClick={() => handleOpenViewStatus(row._id)} className='btnCustomer' style={{ width: '100%' }}>Edit</button>
                                                  :
                                                  <p style={{ width: '100%', textAlign: 'center' }}>Closed</p>
                                              }
                                            </>
                                            :
                                            <>
                                              <button onClick={() => handleOpenViewStatus(row._id)} className='btnCustomer' style={{ width: '100%' }}>Cash Out</button>
                                            </>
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
                    <Table aria-label="collapsible table">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ padding: '1px' }}>#</TableCell>
                          <TableCell sx={{ padding: '1px' }}>Date</TableCell>
                          <TableCell sx={{ padding: '1px' }}>Created By</TableCell>
                          <TableCell sx={{ padding: '1px' }}>Total</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {newArrayCash.map((row, i) => (
                          <RowCash key={i} row={row} />
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabPanel>
                <TabPanel value="3" sx={{ backgroundColor: 'white' }}>
                  <div style={{ marginBottom: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0px' }}>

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
                    <PrintTooltip title="Print">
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
                                dayjs(row2.cashDate).format('DD/MM') === dayjs(row).format('DD/MM') ?
                                  <div style={{ display: 'flex', alignItems: 'center', textAlign: 'center', justifyContent: 'right' }}>
                                    <Typography><span style={{ color: 'gray', fontSize: '20px' }}>Today's cash </span></Typography>
                                    <EditTooltip title="Edit" placement='right'>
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
      <Modal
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
      <Modal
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
      <Modal
        open={open}
        onClose={handleCloseView}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 1000 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseView} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Today's Cash
          </Typography>
          <form onSubmit={handleSubmitUpdate}>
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
              <Grid item xs={11}>
                <TableContainer sx={{ height: 200, width: '100%', padding: '10px', overflowX: 'hidden' }}>
                  <table className='tableInfo10'>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Amount FC</th>
                        <th>Rate</th>
                        <th>Total $</th>
                        <th>Note</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        amount ?
                          amount.map((row, i) => (
                            <tr key={row.idRow}>
                              <td><DragIndicatorRounded /></td>
                              <td>
                                {
                                  row.amountFC !== 0 && row.total !== 0 ?
                                    (
                                      <TextField
                                        required={row.amountFC === 0 && row.total === 0}
                                        name='amountFC' id='amountFC'
                                        onChange={(e) => handleChangeAmount(e, i)}
                                        value={row.amountFC}
                                        size="small"
                                        sx={{ width: '130px', backgroundColor: 'white' }}
                                      />
                                    )
                                    : (
                                      <TextField
                                        required
                                        name='amountFC' id='amountFC'
                                        onChange={(e) => handleChangeAmount(e, i)}
                                        size="small"
                                        sx={{ width: '130px', backgroundColor: 'white' }}
                                      />
                                    )
                                }
                              </td>
                              <td>
                                <TextField
                                  disabled
                                  name='rate' id='rate'
                                  value={row.rate}
                                  onChange={(e) => handleChangeAmount(e, i)}
                                  size="small"
                                  sx={{ width: '100px', backgroundColor: 'white' }}
                                />
                              </td>
                              <td>
                                <TextField
                                  required
                                  name='amountUsd' id='amountUsd'
                                  value={row.amountUsd}
                                  onChange={(e) => handleChangeAmount(e, i)}
                                  size="small"
                                  sx={{ width: '100px', backgroundColor: 'white' }}
                                />
                              </td>
                              <td hidden id='amountTotalInvoice'>{row.total}</td>
                              <td>
                                <TextField
                                  name='note' id='note'
                                  value={row.note !== undefined ? row.note : ''}
                                  onChange={(e) => handleChangeAmount(e, i)}
                                  size="small"
                                  sx={{ width: '300px', backgroundColor: 'white' }}
                                />
                              </td>
                              <td>
                                <LightTooltip title="Delete">
                                  <IconButton onClick={() => deleteItem(row.idRow)} >
                                    <Delete style={{ cursor: 'pointer', color: 'red' }} />
                                  </IconButton>
                                </LightTooltip>
                              </td>
                            </tr>
                          ))
                          : ''
                      }
                      <tr>
                        <td colSpan={3}>Total</td>
                        <td>{totalCashInfo}</td>
                      </tr>
                    </tbody>
                  </table>
                </TableContainer>

              </Grid>
              <Grid item xs={1}>
                <ViewTooltip title="Add" placement="bottom">
                  <IconButton onClick={addItem} >
                    <Add className='btn1' style={{ fontSize: '40px' }} />
                  </IconButton>
                </ViewTooltip>
              </Grid>
              <br />
              <Grid item xs={12}>
                <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
      <Modal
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
      <Modal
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
      <Modal
        open={openNextDay}
        onClose={handleCloseViewNextDay}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 1000 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseViewNextDay} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Today's Cash
          </Typography>
          <form>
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
              <Grid item xs={11}>
                <TableContainer sx={{ height: 200, width: '100%', padding: '10px', overflowX: 'hidden' }}>
                  <table className='tableInfo10'>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Amount FC</th>
                        <th>Rate</th>
                        <th>Total $</th>
                        <th>Note</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        amount1 ?
                          amount1.map((row, i) => (
                            <tr key={row.idRow}>
                              <td><DragIndicatorRounded /></td>
                              <td>
                                <TextField
                                  required
                                  name='amountFC' id='amountFC'
                                  value={row.amountFC}
                                  onChange={(e) => handleChangeAmount1(e, i)}
                                  size="small"
                                  sx={{ width: '130px', backgroundColor: 'white' }}
                                />
                              </td>
                              <td>
                                <TextField
                                  disabled
                                  name='rate' id='rate'
                                  value={row.rate}
                                  onChange={(e) => handleChangeAmount1(e, i)}
                                  size="small"
                                  sx={{ width: '100px', backgroundColor: 'white' }}
                                />
                              </td>
                              <td>
                                <TextField
                                  required
                                  name='amountUsd' id='amountUsd'
                                  value={row.amountUsd}
                                  onChange={(e) => handleChangeAmount1(e, i)}
                                  size="small"
                                  sx={{ width: '100px', backgroundColor: 'white' }}
                                />
                              </td>
                              <td hidden id='amountTotalInvoice'>{row.total}</td>
                              <td>
                                <TextField
                                  name='note' id='note'
                                  value={row.note}
                                  onChange={(e) => handleChangeAmount1(e, i)}
                                  size="small"
                                  sx={{ width: '300px', backgroundColor: 'white' }}
                                />
                              </td>
                              <td>
                                <LightTooltip title="Delete">
                                  <IconButton onClick={() => deleteItem1(row.idRow)} >
                                    <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                  </IconButton>
                                </LightTooltip>
                              </td>
                            </tr>
                          ))
                          : ''
                      }
                      <tr>
                        <td colSpan={3}>
                          Total
                        </td>
                        <td><span>$</span></td>
                      </tr>
                    </tbody>
                  </table>
                </TableContainer>

              </Grid>
              <Grid item xs={1}>
                <ViewTooltip title="Add" placement="bottom">
                  <IconButton onClick={addItem1} >
                    <Add className='btn1' style={{ fontSize: '40px' }} />
                  </IconButton>
                </ViewTooltip>
              </Grid>
              <br />
              <Grid item xs={12}>
                <button className='btnCustomer6' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
    </div>
  )
}

export default DailyExpenseAdminView
