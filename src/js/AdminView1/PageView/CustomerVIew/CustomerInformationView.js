import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';
import React, { useEffect, useState, useRef } from 'react'
import SidebarDash from '../../../component/SidebarDash';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import {   TableContainer, Checkbox, Menu, MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, FormLabel, RadioGroup, FormControlLabel, Radio, Input, OutlinedInput, InputAdornment, Modal, Backdrop, Fade, Box, Autocomplete, Table, TableBody, TableCell, TableRow, TableHead, Tabs, Tab, Button, Card, CardContent  } from '@mui/material'
import EditIcon from '@mui/icons-material/Edit';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { cachedGet } from '../../../utils/apiCache';
import { ENDPOINT_URL } from '../../../apiConfig';
import { useNavigate, NavLink, Link } from 'react-router-dom'
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import dayjs from 'dayjs';
import ReactToPrint, { useReactToPrint } from 'react-to-print';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import Loader from '../../../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Close from '@mui/icons-material/Close';
import ArrowBack from '@mui/icons-material/ArrowBack';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import Phone from '@mui/icons-material/Phone';
import WebIcon from '@mui/icons-material/Web';
import Email from '@mui/icons-material/Email';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import Image from '../../../img/images.png'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { TabContext, TabList, TabPanel } from '@mui/lab';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import LocalPrintshop from '@mui/icons-material/LocalPrintshop';
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver';
import { Cached, Explicit } from '@mui/icons-material';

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
const BlackTooltip = styled(({ className, ...props }) => (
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
function CustomerInformationView() {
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
  const customerInfoU = grantAccess.filter((row) => row.moduleName === "Customer" && row.access.editM === true);

  const [customer, setCustomer] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectOptions, setSelectOptions] = useState('')
  const apiUrl = `${ENDPOINT_URL}/customer`;
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/customer`)
        setCustomer(res.data.data.reverse());
        setLoadingData(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoadingData(false);
      }
    }
    fetchData()
  }, [])
  const [show, setShow] = useState(1);
  const handleShow = (e) => {
    setShow(e);
  }
  const [expanded, setExpanded] = React.useState(false);

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  {/** search && Tab */ }
  const [value, setValue] = useState(0);
  const [value2, setValue2] = useState(0);
  useEffect(() => {
    const selectedIndex = customer.findIndex(row => row._id === id);
    if (selectedIndex !== -1) {
      setValue(selectedIndex)
    }
  }, [customer, id])
  const handleChange3 = (e, newValue) => {
    setValue(newValue)
    setSelectOptions('');
  }
  const handleChange2 = (e, newValue) => {
    setValue2(newValue);
    setSelectOptions('');
  }
  const [search, setSearch] = useState('');
  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
  }
  const searchTokens = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const newArray = searchTokens.length > 0 ? customer.filter((row) => {
    const custType = (row.customerType || '').replace(/\s+/g, ' ').toLowerCase();
    const custName = (row.Customer || row.customerName || '').replace(/\s+/g, ' ').toLowerCase();
    const custEmail = (row.customerEmail || '').toLowerCase();
    const custDesc = (row.customerDescription || '').replace(/\s+/g, ' ').toLowerCase();
    return searchTokens.every(token => 
      custType.includes(token) || custName.includes(token) || custEmail.includes(token) || custDesc.includes(token)
    );
  }) : customer
  {/** search && Tab End */ }
  {/* Start Estimate Transaction Information */ }
  const [estimate, setEstimate] = useState([]);
  const [purchase, setPurchase] = useState([]);
  const [invoice, setInvoice] = useState([]);
  const [invoice1, setInvoice1] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [payment, setPayment] = useState([]);
  const [posHistory, setPosHistory] = useState([]);
  const [CustomerInfo, setCustomerInfo] = useState('')
  const getDisplayCustomerName = (cust) => {
    if (!cust) return '';
    if (typeof cust === 'string') return cust.toUpperCase();
    return (cust.Customer || cust.customerName || cust.customerFullName || cust.companyName || cust.name || '').toUpperCase();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-customer/${id}`);
        const custData = res.data?.data;
        const custName = custData?.Customer || custData?.customerName || '';
        setCustomerInfo(custName);

        const [estimateResponse, invoiceResponse, purChaseResponse, maintenanceResponse, resPayment, resPos] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/estimation?summary=true&customerId=${id}`),
          axios.get(`${ENDPOINT_URL}/invoice?summary=true&customerId=${id}`),
          axios.get(`${ENDPOINT_URL}/purchase?summary=true&customerId=${id}`),
          axios.get(`${ENDPOINT_URL}/maintenance?summary=true&customerId=${id}`),
          axios.get(`${ENDPOINT_URL}/payment?customerId=${id}`),
          axios.get(`${ENDPOINT_URL}/pos?summary=true&customerId=${id}`)
        ]);

        const estimates = estimateResponse.data?.data ? [...estimateResponse.data.data].reverse() : [];
        setEstimate(estimates);

        const invoices = invoiceResponse.data?.data ? [...invoiceResponse.data.data].reverse() : [];
        setInvoice(invoices);
        setInvoice1(invoices.filter((row) => ['sent', 'paid', 'partially-paid', 'pending'].includes(String(row.status || '').trim().toLowerCase())));

        const purchases = purChaseResponse.data?.data ? [...purChaseResponse.data.data].reverse() : [];
        setPurchase(purchases);

        const maintenances = maintenanceResponse.data?.data ? [...maintenanceResponse.data.data].reverse() : [];
        setMaintenance(maintenances);

        const allPayments = resPayment.data?.data || [];
        setPayment(allPayments);

        const posList = resPos.data?.data ? [...resPos.data.data].reverse() : [];
        setPosHistory(posList);
      } catch (error) {
        console.error('Error fetching customer view data:', error);
      }
    };
    fetchData();
  }, [id]);

  const parseStoredDateOrNow = (key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return new Date();
      const parsed = JSON.parse(raw);
      if (!parsed) return new Date();
      const d = new Date(parsed);
      return isNaN(d.getTime()) || d.getFullYear() < 2000 ? new Date() : d;
    } catch (_) {
      return new Date();
    }
  };
  const [startDate, setStartDate] = useState(() => parseStoredDateOrNow('StartDateStatement'));
  const [fromDate, setFromDate] = useState(() => parseStoredDateOrNow('FromDateStatement'));
  const [endDate, setEndDate] = useState(() => parseStoredDateOrNow('EndDateStatement'));


  const handleChangeDate = (date) => {
    setStartDate(date)
    localStorage.setItem('StartDateStatement', JSON.stringify(date))
  }
  const handleChangeDateFrom = (date) => {
    setFromDate(date)
    localStorage.setItem('FromDateStatement', JSON.stringify(date))
  }
  const handleChangeDateEnd = (date) => {
    setEndDate(date)
    localStorage.setItem('EndDateStatement', JSON.stringify(date))
  }
  {/** Year Statement start */ }
  const statement = [];
  invoice1.forEach(row => {
    const rawDefect = [row.invoiceDefect, row.invoiceSubject, row.defect, row.subject]
      .map(v => (v || '').toString().trim())
      .filter(v => v.length > 0 && v.toLowerCase() !== 'undefined' && v.toLowerCase() !== 'null');
    const defectInfo = rawDefect.length > 0 ? [...new Set(rawDefect)].join(' / ') : '';

    statement.push({
      type: 'Invoice',
      date: row.invoiceDate,
      number: row.invoiceNumber,
      defect: defectInfo,
      amount: parseFloat(row.totalInvoice || row.total || row.subTotal || 0),
      balance: parseFloat(row.balanceDue || 0),
      paidAmount: parseFloat(row.total || 0),
      due: row.invoiceDueDate || row.invoiceDate,
      status: row.status
    })
  })
  payment.forEach(row => {
    if (row.status === 'Voided') return;
    const isRefund = row.transactionType === 'Refund';
    const isCreditRefund = isRefund && row.reason === 'Customer Credit';
    const netPayment = parseFloat(row.amount || 0) - (isRefund ? 0 : parseFloat(row.remaining || 0));
    statement.push({
      type: isRefund ? 'Refund' : 'Payment',
      date: row.paymentDate,
      number: row.paymentNumber,
      numberArray: row.TotalAmount,
      defect: row.modes,
      payment: isCreditRefund ? 0 : (isRefund ? -netPayment : netPayment),
      displayAmount: isRefund ? -netPayment : netPayment,
      isCreditRefund,
      status: row.status || 'Cleared',
      credit: isRefund ? 0 : (parseFloat(row.remaining) || 0),
      transactionType: row.transactionType || 'Payment'
    });
  });
  posHistory.forEach(row => {
    const posSt = String(row.status || '').trim().toLowerCase();
    if (posSt === 'refunded' || posSt === 'void') return;
    const safePosRate = Number(row.rate || 0) > 0 ? Number(row.rate) : 2800;
    const usdAmount = Number(row.totalInvoice || 0) / safePosRate;
    statement.push({
      type: 'POS',
      date: row.invoiceDate || row.paymentDate,
      number: row.factureNumber,
      defect: 'POS Sale',
      amount: usdAmount,
      payment: posSt === 'paid' ? usdAmount : (Number(row.TotalAmountPaid || 0) / safePosRate),
      status: row.status
    })
  })
  let balanceDue = 0;

  const filteredStatement = statement.filter((row) => {
    const transactionYear = dayjs(row.date).format('YYYY')
    return transactionYear === dayjs(startDate).format('YYYY')
  })
  const [filteredData, setFilteredData] = useState([]);
  useEffect(() => {
    const headers = [];
    const currentDate = new Date(fromDate);
    while (currentDate <= endDate) {
      headers.push(currentDate.toDateString());
      currentDate.setDate(currentDate.getDate() + 1);
    }
    setFilteredData(headers)
  }, [fromDate, endDate])

  const previousYear = new Date(startDate).getFullYear() - 1;
  let prevBalance = 0;

  [...statement].sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0)).forEach(row => {
    let credit = 0
    const transaction = new Date(row.date).getFullYear()
    if (transaction <= previousYear) {
      if (row.type === 'Invoice') {
        prevBalance += parseFloat(row.amount)
      } else if (row.type === 'Payment') {
        prevBalance -= parseFloat(row.payment || 0)
      } else if (row.type === 'Refund' && !row.isCreditRefund) {
        prevBalance += Math.abs(parseFloat(row.payment || 0))
      } else if (row.type === 'POS') {
        prevBalance += parseFloat(row.amount)
        prevBalance -= parseFloat(row.payment || 0)
      }
    }
  })

  const transactionYears = new Date(startDate).getFullYear()
  const lastYearInfo = {
    type: '***Opening Balance***',
    date: new Date(transactionYears, 0, 1),
    number: '',
    numberArray: [],
    defect: '',
    amount: prevBalance,
    status: ''
  }

  const newStatementInfo = [lastYearInfo, ...filteredStatement]


  let credit1 = 0
  payment?.forEach((row) => {
    if (!row || row.status === 'Voided') return;
    if (row.transactionType === 'Refund') {
      if (row.reason === 'Customer Credit') {
        credit1 -= parseFloat(row.amount || 0);
      }
    } else if (row.modes === 'Credit') {
      const creditVal = (row.remaining !== undefined && row.remaining !== null) ? parseFloat(row.remaining) : parseFloat(row.amount || 0);
      if (creditVal > 0) credit1 += creditVal;
    } else if (row.modes === 'Credit-Account') {
      credit1 -= parseFloat(row.amount || 0);
    } else if (parseFloat(row.remaining || 0) > 0) {
      credit1 += parseFloat(row.remaining || 0);
    }
  });
  credit1 = Math.max(0, Math.round(credit1 * 100) / 100);
  if (credit1 < 0.01) credit1 = 0;
  const credit2 = credit1.toFixed(2);
  const totalAmountReceived = payment?.reduce((sum, row) => {
    if (row.status === 'Voided' || row.transactionType === 'Refund' || row.modes === 'Credit-Account') {
      return sum;
    }
    return sum + parseFloat(row.amount || 0);
  }, 0) || 0;
  const totalAmountReceivedFormatted = totalAmountReceived.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const [isCredit, setIsCredit] = useState('')

  const handleUpdateCredit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      const res = await axios.post(`${ENDPOINT_URL}/reconcile-customer-credit/${id}`)
      if (res) {
        setIsCredit('true')
        handleOpen();
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  };


  {/** Year Statement end */ }

  const [newStatement, setNewStatement] = useState([]);
  const [AllStatement, AllNewStatement] = useState([]);
  const [OutStandStatement, setOutStandNewStatement] = useState([]);
  const [customStatement, setCustomNewStatement] = useState([]);

  useEffect(() => {
    if (selectOptions === 'Year') {
      AllNewStatement([])
      setOutStandNewStatement([])
      setCustomNewStatement([])
      setNewStatement(newStatementInfo?.sort((a, b) => new Date(a.date) - new Date(b.date)))
    } else if (selectOptions === 'All') {
      setNewStatement([])
      setOutStandNewStatement([])
      setCustomNewStatement([])
      AllNewStatement(statement?.sort((a, b) => new Date(a.date) - new Date(b.date)))
    } else if (selectOptions === 'All Outstanding') {
      setNewStatement([])
      AllNewStatement([])
      setCustomNewStatement([])
      setOutStandNewStatement(statement.filter((row) => ['sent', 'partially-paid', 'pending'].includes(String(row.status || '').trim().toLowerCase())).sort((a, b) => new Date(a.date) - new Date(b.date)))
    } else if (selectOptions === 'Custom') {
      setNewStatement([])
      AllNewStatement([])
      setOutStandNewStatement([])
      setCustomNewStatement(statement.filter((row) => filteredData.find((Item) => dayjs(Item).format('DD/MM/YYYY') === dayjs(row.date).format('DD/MM/YYYY'))).sort((a, b) => new Date(a.date) - new Date(b.date)))
    } else {
      setNewStatement([])
      AllNewStatement([])
      setOutStandNewStatement([])
      setCustomNewStatement([])
    }
  }, [selectOptions, filteredData, startDate, invoice1, payment, posHistory])
  {/** total year Start */ }
  const [openingBalanceTotal, setOpeningBalanceTotal] = useState(0)
  const [InvoiceTotal, setInvoiceTotal] = useState(0)
  const [PaymentTotal, setPaymentTotal] = useState(0)
  const [totalBalance, setTotalBalance] = useState(0)

  useEffect(() => {
    if (selectOptions === 'Year') {
      const openingBalanceTotal1 = newStatement.length > 0 ? newStatement.filter((row) => row.type === '***Opening Balance***').reduce((sum, row) => sum + parseFloat(row.amount || 0), 0) : 0
      setOpeningBalanceTotal(openingBalanceTotal1)
      const InvoiceTotal1 = newStatement.length > 0 ? newStatement.filter((row) => row.type === 'Invoice' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.amount || 0), 0) : 0
      setInvoiceTotal(InvoiceTotal1)
      const PaymentTotal1 = newStatement.length > 0 ? newStatement.filter((row) => row.type === 'Payment' || row.type === 'Refund' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.payment || 0), 0) : 0
      setPaymentTotal(PaymentTotal1)
      const totalBalance1 = (openingBalanceTotal1 + InvoiceTotal1) - PaymentTotal1
      setTotalBalance(totalBalance1)
    } else if (selectOptions === 'All') {
      setOpeningBalanceTotal(0)
      const InvoiceTotal1 = AllStatement.length > 0 ? AllStatement.filter((row) => row.type === 'Invoice' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.amount || 0), 0) : 0
      setInvoiceTotal(InvoiceTotal1)
      const PaymentTotal1 = AllStatement.length > 0 ? AllStatement.filter((row) => row.type === 'Payment' || row.type === 'Refund' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.payment || 0), 0) : 0
      setPaymentTotal(PaymentTotal1)
      const openInvoiceBalanceTotal = AllStatement.length > 0
        ? AllStatement
            .filter((row) => (row.type === 'Invoice' || row.type === 'POS') && ['sent', 'partially-paid', 'pending'].includes(String(row.status || '').trim().toLowerCase()))
            .reduce((sum, row) => sum + parseFloat(row.balance !== undefined ? row.balance : (row.amount - (row.payment || 0))), 0)
        : 0
      const totalBalance1 = openInvoiceBalanceTotal - parseFloat(credit2 || 0)
      setTotalBalance(totalBalance1)
    } else if (selectOptions === 'All Outstanding') {
      setOpeningBalanceTotal(0)
      const InvoiceTotal1 = OutStandStatement.length > 0 ? OutStandStatement.filter((row) => row.type === 'Invoice' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.amount || 0), 0) : 0
      const InvoiceTotal2 = OutStandStatement.length > 0 ? OutStandStatement.filter((row) => row.type === 'Invoice' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.balance !== undefined ? row.balance : (row.amount - (row.payment || 0))), 0) : 0
      const InvoiceTotal3 = OutStandStatement.length > 0 ? OutStandStatement.filter((row) => row.type === 'Invoice' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.paidAmount !== undefined ? row.paidAmount : (row.payment || 0)), 0) : 0
      setInvoiceTotal(InvoiceTotal1)
      setPaymentTotal(InvoiceTotal3)
      setTotalBalance(InvoiceTotal2)
    } else if (selectOptions === 'Custom') {
      setOpeningBalanceTotal(0)
      const InvoiceTotal1 = customStatement.length > 0 ? customStatement.filter((row) => row.type === 'Invoice' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.amount || 0), 0) : 0
      setInvoiceTotal(InvoiceTotal1)
      const PaymentTotal1 = customStatement.length > 0 ? customStatement.filter((row) => row.type === 'Payment' || row.type === 'Refund' || row.type === 'POS').reduce((sum, row) => sum + parseFloat(row.payment || 0), 0) : 0
      setPaymentTotal(PaymentTotal1)
      const totalBalance1 = InvoiceTotal1 - PaymentTotal1
      setTotalBalance(totalBalance1)
    }
  }, [selectOptions, newStatement, AllStatement, OutStandStatement, customStatement, credit2])

  {/** total year end */ }

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: 'Statement For ' + CustomerInfo,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });
  const componentRef1 = useRef();

  const handlePrint1 = useReactToPrint({
    content: () => componentRef1.current,
    documentTitle: 'Statement For ' + CustomerInfo,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });

  const handleOpenPrint = () => {
    handlePrint()
    setAnchorEl(null);
  };
  const handleOpenPrint1 = () => {
    handlePrint1()
    setAnchorEl(null);
  };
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
        setComments(resp.reverse())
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
    if (isCredit === 'true') {
      window.location.reload()
    } else {
      setLoadingOpenModal(false);
    }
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
  const [customer2, SetCustomer2] = useState({})
  const [show2, setShow2] = useState(1);
  const handleShow2 = (e) => {
    setShow2(e);
  }
  const [value3, setValue3] = React.useState('1');

  useEffect(() => {
    const result = localStorage.getItem('TabPanelCustomerView')
    if (result) {
      setValue3(result)
    }
  })
  const handleChange4 = (event, newValue) => {
    const changeValue = newValue
    setValue3(changeValue);
    localStorage.setItem('TabPanelCustomerView', changeValue)
  };
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  let amount1 = 0
  const customRow = customStatement?.map((row, i) => {
    let credit = 0
    if (row.type === 'Invoice' || row.type === '***Opening Balance***') {
      amount1 += parseFloat(row.amount)
    } else if (row.type === 'Payment') {
      amount1 -= parseFloat(row.payment)
    } else if (row.type === 'Refund') {
      amount1 += Math.abs(parseFloat(row.payment))
    } else if (row.type === 'POS') {
      amount1 += parseFloat(row.amount)
      amount1 -= parseFloat(row.payment || 0)
    }
    return (
      <tr key={i}>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{dayjs(row.date).format('DD/MM/YYYY')}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>
          <span>{row.type === 'Invoice' && ((row.defect && row.defect.trim() && !row.defect.toLowerCase().includes('undefined') ? 'Ref ' + row.defect + ' ' : '') + 'INV-' + String(row.number).padStart(6, '0') + (row.due ? ' - due on ' + dayjs(row.due).format('DD MMMM YYYY') : ''))}</span>
          <span>{row.type === 'Payment' && (!row.numberArray || row.numberArray.length === 0) && row.credit > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.credit) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' In Advanced Payment (Credit) ')}</span>
          <span>{row.type === 'Payment' && row.numberArray && row.numberArray.length > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.payment) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' for payment of ' + row.numberArray.map((row2) => { const r = row2.Ref || row2.invoiceNumber || row2.number; return r ? 'INV-' + String(r).padStart(6, '0') : 'Invoice'; }).join(', ') + (row.defect && row.defect !== 'undefined' ? ' / Mode: ' + row.defect : ''))}</span>
          <span>{row.type === 'POS' && ('POS-' + String(row.number).padStart(6, '0') + (row.defect && row.defect !== 'undefined' ? ' - ' + row.defect : ''))}</span>
        </td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Invoice' || row.type === '***Opening Balance***' || row.type === 'POS' ? `$${(row.amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Payment' || row.type === 'POS' ? `$${(row.payment || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{`$${amount1.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
      </tr>
    )
  })
  let amount2 = 0
  const allStandingRow = OutStandStatement?.map((row, i) => {
    if (row.type === 'Invoice' || row.type === '***Opening Balance***') {
      amount2 += parseFloat(row.balance)
    } else if (row.type === 'Payment') {
      amount2 -= parseFloat(row.payment)
    } else if (row.type === 'Refund') {
      amount2 += Math.abs(parseFloat(row.payment))
    } else if (row.type === 'POS') {
      // For outstanding, POS is usually fully paid, so amount - payment = 0 if status is Paid.
      // If partially paid, balance should be row.amount - row.payment
      const posBalance = (row.amount || 0) - (row.payment || 0);
      amount2 += posBalance;
    }
    return (
      <tr key={i}>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{dayjs(row.date).format('DD/MM/YYYY')}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>
          <span>{row.type === 'Invoice' && ((row.defect && row.defect.trim() && !row.defect.toLowerCase().includes('undefined') ? 'Ref ' + row.defect + ' ' : '') + 'INV-' + String(row.number).padStart(6, '0') + (row.due ? ' - due on ' + dayjs(row.due).format('DD MMMM YYYY') : ''))}</span>
          <span>{row.type === 'Payment' && row.credit > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.credit) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' In Advanced Payment (Credit) ')}</span>
          <span>{row.type === 'Payment' && row.numberArray && row.numberArray.length > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.payment) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' for payment of ' + row.numberArray.map((row2) => { const r = row2.Ref || row2.invoiceNumber || row2.number; return r ? 'INV-' + String(r).padStart(6, '0') : 'Invoice'; }).join(', ') + (row.defect && row.defect !== 'undefined' ? ' / Mode: ' + row.defect : ''))}</span>
          <span>{row.type === 'POS' && ('POS-' + String(row.number).padStart(6, '0') + (row.defect && row.defect !== 'undefined' ? ' - ' + row.defect : ''))}</span>
        </td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Invoice' || row.type === '***Opening Balance***' || row.type === 'POS' ? `$${(row.amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Payment' || row.type === 'POS' ? `$${(row.payment || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `$${(row.paidAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{`$${amount2.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
      </tr>
    )
  })
  let amount3 = 0
  const allRow = AllStatement?.map((row, i) => {
    if (row.type === 'Invoice' || row.type === '***Opening Balance***') {
      amount3 += parseFloat(row.amount)
    } else if (row.type === 'Payment') {
      amount3 -= parseFloat(row.payment)
    } else if (row.type === 'Refund') {
      amount3 += Math.abs(parseFloat(row.payment))
    } else if (row.type === 'POS') {
      amount3 += parseFloat(row.amount)
      amount3 -= parseFloat(row.payment || 0)
    }
    return (
      <tr key={i}>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{dayjs(row.date).format('DD/MM/YYYY')}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>
          <span>{row.type === 'Invoice' && ((row.defect && row.defect.trim() && !row.defect.toLowerCase().includes('undefined') ? 'Ref ' + row.defect + ' ' : '') + 'INV-' + String(row.number).padStart(6, '0') + (row.due ? ' - due on ' + dayjs(row.due).format('DD MMMM YYYY') : ''))}</span>
          <span>{row.type === 'Payment' && row.credit > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.credit) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' In Advanced Payment (Credit) ')}</span>
          <span>{row.type === 'Payment' && row.numberArray && row.numberArray.length > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.payment) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' for payment of ' + row.numberArray.map((row2) => { const r = row2.Ref || row2.invoiceNumber || row2.number; return r ? 'INV-' + String(r).padStart(6, '0') : 'Invoice'; }).join(', ') + (row.defect && row.defect !== 'undefined' ? ' / Mode: ' + row.defect : ''))}</span>
          <span>{row.type === 'POS' && ('POS-' + String(row.number).padStart(6, '0') + (row.defect && row.defect !== 'undefined' ? ' - ' + row.defect : ''))}</span>
        </td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Invoice' || row.type === '***Opening Balance***' || row.type === 'POS' ? `$${(row.amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Payment' || row.type === 'POS' ? `$${(row.payment || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{`$${amount3.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
      </tr>
    )
  })
  let amount4 = 0
  const yearRow = newStatement?.map((row, i) => {
    let credit = 0
    if (row.type === 'Invoice' || row.type === '***Opening Balance***') {
      amount4 += parseFloat(row.amount)
    } else if (row.type === 'Payment') {
      amount4 -= parseFloat(row.payment)
    } else if (row.type === 'Refund') {
      amount4 += Math.abs(parseFloat(row.payment))
    } else if (row.type === 'POS') {
      amount4 += parseFloat(row.amount)
      amount4 -= parseFloat(row.payment || 0)
    }
    return (
      <tr key={i}>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{dayjs(row.date).format('DD/MM/YYYY')}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>
          <span>{row.type === 'Invoice' && ((row.defect && row.defect.trim() && !row.defect.toLowerCase().includes('undefined') ? 'Ref ' + row.defect + ' ' : '') + 'INV-' + String(row.number).padStart(6, '0') + (row.due ? ' - due on ' + dayjs(row.due).format('DD MMMM YYYY') : ''))}</span>
          <span>{row.type === 'Payment' && (!row.numberArray || row.numberArray.length === 0) && row.credit > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.credit) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' In Advanced Payment (Credit) ')}</span>
          <span>{row.type === 'Payment' && row.numberArray && row.numberArray.length > 0 && ('PAY-' + String(row.number).padStart(6, '0') + ' $' + (parseFloat(row.payment) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' for payment of ' + row.numberArray.map((row2) => { const r = row2.Ref || row2.invoiceNumber || row2.number; return r ? 'INV-' + String(r).padStart(6, '0') : 'Invoice'; }).join(', ') + (row.defect && row.defect !== 'undefined' ? ' / Mode: ' + row.defect : ''))}</span>
          <span>{row.type === 'POS' && ('POS-' + String(row.number).padStart(6, '0') + (row.defect && row.defect !== 'undefined' ? ' - ' + row.defect : ''))}</span>
        </td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Invoice' || row.type === '***Opening Balance***' || row.type === 'POS' ? `$${(row.amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Payment' || row.type === 'POS' ? `$${(row.payment || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{`$${amount4.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
      </tr>
    )
  })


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
              Customer View
            </Typography>
            <IconButton onClick={() => navigate('/CustomerViewAdmin')}>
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
          <Container maxWidth="none" sx={{ mt: 2 }} >
            {
              loadingData ? <div >
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div>
                  <Grid container spacing={2}>
                    {show1 === 1 ?
                      <Grid item xs={3}>
                        {
                          show2 === 1 ? (
                            <div className='itemInfoContainer'>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', padding: '5px', alignItems: 'center' }}>
                                  <Checkbox />
                                  <Typography variant='h6'>All Customer</Typography>
                                </div>
                                <div style={{ padding: '20px' }}>
                                  <p className='btnCustomer1' onClick={() => handleShow2(2)}>Filter</p>
                                </div>
                              </div>
                              <div style={{ height: 'calc(100vh - 170px)', overflow: 'hidden', overflowY: 'auto', width: '100%' }}>
                                <Tabs
                                  value={value}
                                  onChange={handleChange3}
                                  orientation="vertical"
                                  sx={{
                                    '& .MuiTabs-indicator': {
                                      backgroundColor: 'white',
                                      height: '0px'
                                    }
                                  }}
                                >
                                  {customer?.map((row, index) => (
                                    <Tab
                                      key={index}
                                      label={row.Customer ? row.Customer : ''}
                                      component={Link}
                                      to={`/CustomerInformationView/${row._id}`}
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
                            </div>
                          ) : ''
                        }
                        {
                          show2 === 2 ? (
                            <div className='itemInfoContainer'>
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
                                    <IconButton onClick={() => handleShow2(1)} style={{ position: 'relative', float: 'right' }}>
                                      <Close style={{ color: '#30368a' }} />
                                    </IconButton>
                                  </ViewTooltip>
                                </Grid>
                              </Grid>

                              <div style={{ height: 'calc(100vh - 170px)', overflow: 'hidden', overflowY: 'auto', width: '100%' }}>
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
                                      label={row.Customer ? row.Customer : ''}
                                      component={Link}
                                      to={`/CustomerInformationView/${row._id}`}
                                      sx={{
                                        '&.Mui-selected': {
                                          color: '#30368a'
                                        }
                                      }}
                                    />
                                  ))}
                                </Tabs>
                              </div>
                            </div>
                          ) : ''
                        }

                      </Grid> :
                      ""}
                    <Grid item xs={9}>
                      <div className='itemInfoContainer2'>
                        <div style={{ width: '100%', background: 'white' }}>

                          {customer?.filter(i => i._id === id)?.map((i) => (
                            <div key={i._id}>

                              <div className='itemInfoContainer2Head'>
                                <div>
                                  <Typography sx={{ fontWeight: 'bold' }}>{i.customerFullName ? i.customerFullName.toUpperCase() : i.companyName.toUpperCase()}</Typography>
                                </div>
                                <div>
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
                                    <MenuItem disabled={customerInfoU.length === 0}>
                                      <NavLink to={`/CustomerFormUpdate/${i._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                        <EditIcon />
                                        <Typography>Edit</Typography>
                                      </NavLink>
                                    </MenuItem>
                                    <Divider />
                                    <MenuItem onClick={handleOpenPrint} sx={{ display: 'flex', gap: '20px', color: 'gray' }}>
                                      <LocalPrintshop />
                                      <span>Print</span>
                                    </MenuItem>
                                    <MenuItem onClick={handleOpenPrint1} sx={{ display: 'flex', gap: '20px', color: 'gray' }}>
                                      <LocalPrintshop />
                                      <span>Print Payment</span>
                                    </MenuItem>
                                    <Divider />
                                    <MenuItem onClick={() => handleShow1(2)}> <span style={{ color: 'gray' }}>Comments</span> </MenuItem>
                                    <MenuItem onClick={() => handleShow1(3)}> <span style={{ color: 'gray' }}>History</span></MenuItem>
                                  </Menu>
                                </div>
                              </div>
                              <Box sx={{ width: '100%' }}>
                                <TabContext
                                  value={value3}
                                >
                                  <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                    <TabList onChange={handleChange4}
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
                                            bgcolor: 'white',
                                            border: '1px solid gray',
                                            borderRadius: '10px'
                                          }
                                        }}
                                      />
                                      <Tab
                                        label="Transaction"
                                        value="2"
                                        sx={{
                                          '&.Mui-selected': {
                                            color: 'white',
                                            backgroundColor: 'gray',
                                            borderRadius: '10px'
                                          }, '&:hover': {
                                            color: 'gray',
                                            bgcolor: 'white',
                                            border: '1px solid gray',
                                            borderRadius: '10px'
                                          }
                                        }}
                                      />
                                      <Tab
                                        label="Payment"
                                        value="3"
                                        sx={{
                                          '&.Mui-selected': {
                                            color: 'white',
                                            backgroundColor: 'gray',
                                            borderRadius: '10px'
                                          }, '&:hover': {
                                            color: 'gray',
                                            bgcolor: 'white',
                                            border: '1px solid gray',
                                            borderRadius: '10px'
                                          }
                                        }}
                                      />
                                      <Tab
                                        label="Statement"
                                        value="5"
                                        sx={{
                                          '&.Mui-selected': {
                                            color: 'white',
                                            backgroundColor: 'gray',
                                            borderRadius: '10px'
                                          }, '&:hover': {
                                            color: 'gray',
                                            bgcolor: 'white',
                                            border: '1px solid gray',
                                            borderRadius: '10px'
                                          }
                                        }}
                                      />
                                      <Tab label="POS History" value="6" />
                                    </TabList>
                                  </Box>
                                  <TabPanel value="1" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                    <Card>
                                      <CardContent>
                                        <table>
                                          <tbody>
                                            <tr>
                                              <td colSpan={2} style={{ textAlign: 'center' }}>Customer Contact</td>
                                            </tr>
                                            <tr>
                                              <td>Customer</td>
                                              <td>{i.customerFullName}</td>
                                            </tr>
                                            <tr>
                                              <td>Company Name</td>
                                              <td>{i.companyName}</td>
                                            </tr>
                                            <tr>
                                              <td>Email</td>
                                              <td>{i.customerEmail}</td>
                                            </tr>
                                            <tr>
                                              <td>Phone</td>
                                              <td>{i.customerCompanyPhone}</td>
                                            </tr>
                                            <tr>
                                              <td>Phone2</td>
                                              <td>{i.customerPhone}</td>
                                            </tr>
                                            <tr>
                                              <td>Billing Address</td>
                                              <td>{i.billingAddress.toUpperCase()}, <span>{i.billingCity.toUpperCase()}</span></td>
                                            </tr>
                                            <tr>
                                              <td>Shipping Address</td>
                                              <td>{i.shippingAddress.toUpperCase()}, <span>{i.shippingCity.toUpperCase()}</span></td>
                                            </tr>
                                          </tbody>
                                          <tbody>
                                            <tr>
                                              <td colSpan={2} style={{ textAlign: 'center' }}>Currency & Terms</td>
                                            </tr>
                                            <tr>
                                              <td>Currency</td>
                                              <td>{i.currency}</td>
                                            </tr>
                                            <tr>
                                              <td>Terms</td>
                                              <td>{i.paymentTerms}</td>
                                            </tr>
                                          </tbody>
                                        </table>
                                        <table style={{ marginBottom: '5px' }}>
                                          <tbody>
                                            <tr>
                                              <td style={{ textAlign: 'center' }}>Description</td>
                                            </tr>
                                            <tr>
                                              <td>
                                                <span>
                                                  <pre style={{ fontFamily: 'system-ui', color: 'black', fontSize: '15px' }}>{i.customerDescription.toUpperCase()}</pre>
                                                </span>
                                              </td>
                                            </tr>
                                          </tbody>
                                        </table>
                                      </CardContent>
                                    </Card>
                                  </TabPanel>
                                  <TabPanel value="2" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                    <Accordion expanded={expanded === 'panel1'} onChange={handleChange('panel1')} style={{ width: '100%' }}>
                                      <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                      >
                                        <Typography>Quotation</Typography>
                                      </AccordionSummary>
                                      <AccordionDetails>
                                        <div>
                                          {/** Quotation Table Start*/}
                                          <TableContainer>
                                            <Table>
                                              <TableHead >
                                                <TableRow>
                                                  <TableCell><Checkbox /></TableCell>
                                                  <TableCell align="center">Date</TableCell>
                                                  <TableCell align="center">Quotation#</TableCell>
                                                  <TableCell align="center">Customer</TableCell>
                                                  <TableCell align="center">Status</TableCell>
                                                  <TableCell align="center">Quotation Amount</TableCell>
                                                  <TableCell align="left">Action</TableCell>
                                                </TableRow>
                                              </TableHead>
                                              <TableBody>
                                                {estimate?.map((row) => (
                                                  <TableRow key={row._id}>
                                                    <TableCell><Checkbox /></TableCell>
                                                    <TableCell align="center">{dayjs(row.estimateDate).format('DD/MM/YYYY')}</TableCell>
                                                     <TableCell align="center">Q-{String(row.estimateNumber).padStart(6, '0')}</TableCell>
                                                    <TableCell align="center">{getDisplayCustomerName(row.customerName)}</TableCell>
                                                    <TableCell align="center">
                                                      <Typography
                                                        color={
                                                          row.status === "Draft"
                                                            ? "gray" : row.status === "Sent"
                                                              ? "blue" :
                                                              row.status === "Decline"
                                                                ? "red" :
                                                                row.status === "Approved"
                                                                  ? "#339ba5" :
                                                                  row.status === "Invoiced"
                                                                    ? "#6a1b9a" : "black"
                                                        }
                                                      >
                                                        {row.status}
                                                      </Typography></TableCell>
                                                    <TableCell align="center"> <span data-prefix>$</span> {parseFloat(row.subTotal || row.totalInvoice || row.total || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </TableCell>
                                                    <TableCell align="center" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                      <NavLink to={`/EstimateViewAdminAll/${row._id}`} className='LinkName'>
                                                        <ViewTooltip title="View">
                                                          <IconButton>
                                                            <VisibilityIcon style={{ color: '#202a5a' }} />
                                                          </IconButton>
                                                        </ViewTooltip>
                                                      </NavLink>
                                                      <EditTooltip title="Edit">
                                                        <span>
                                                          <IconButton disabled={row.status !== 'Draft'}>
                                                            <NavLink to={`/EstimateInvoiceFormUpdate/${row._id}`} className='LinkName'>
                                                              <EditIcon style={{ color: 'gray' }} />
                                                            </NavLink>
                                                          </IconButton>
                                                        </span>
                                                      </EditTooltip>
                                                    </TableCell>
                                                  </TableRow>
                                                ))}
                                              </TableBody>
                                            </Table>
                                          </TableContainer>
                                          {/** Quotation Table End */}
                                        </div>
                                      </AccordionDetails>
                                    </Accordion>
                                    <Accordion expanded={expanded === 'panel2'} onChange={handleChange('panel2')} style={{ width: '100%' }}>
                                      <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                      >
                                        <Typography>Purchase Request</Typography>
                                      </AccordionSummary>
                                      <AccordionDetails>
                                        <div>
                                          {/** Quotation Table Start*/}
                                          <TableContainer>
                                            <Table>
                                              <TableHead >
                                                <TableRow>
                                                  <TableCell><Checkbox /></TableCell>
                                                  <TableCell align="center">Date</TableCell>
                                                  <TableCell align="center">Purchase#</TableCell>
                                                  <TableCell align="center">Customer</TableCell>
                                                  <TableCell align="center">Status</TableCell>
                                                  <TableCell align="center">Purchase Amount</TableCell>
                                                  <TableCell align="left">Action</TableCell>
                                                </TableRow>
                                              </TableHead>
                                              <TableBody>
                                                {purchase?.map((row) => (
                                                  <TableRow key={row._id}>
                                                    <TableCell><Checkbox /></TableCell>
                                                    <TableCell align="center">{dayjs(row.purchaseDate).format('DD/MM/YYYY')}</TableCell>
                                                     <TableCell align="center">PUR-{String(row.purchaseNumber).padStart(6, '0')}</TableCell>
                                                    <TableCell align="center">{getDisplayCustomerName(row.customerName)}</TableCell>
                                                    <TableCell align="center">
                                                      <Typography
                                                        color={
                                                          row.statusInfo !== undefined && row.statusInfo === "Pending"
                                                            ? "gray" :
                                                            row.statusInfo !== undefined && row.statusInfo === "On-Going"
                                                              ? "blue" :
                                                              row.statusInfo !== undefined && row.statusInfo === "Stopped"
                                                                ? "red" :
                                                                row.statusInfo !== undefined && row.statusInfo === "Pending"
                                                                  ? "Orange" :
                                                                  row.statusInfo !== undefined && row.statusInfo === "Completed"
                                                                    ? "green" : "black"
                                                        }
                                                      >
                                                        {row.statusInfo !== undefined ? row.statusInfo : ''}
                                                      </Typography></TableCell>
                                                    <TableCell align="center"> <span data-prefix>$</span> {parseFloat(row.purchaseAmount1 || row.total || row.totalUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </TableCell>
                                                    <TableCell align="center" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                      <NavLink to={`/PurchasesViewAdminAll/${row._id}`} className='LinkName'>
                                                        <ViewTooltip title="View">
                                                          <IconButton>
                                                            <VisibilityIcon style={{ color: '#202a5a' }} />
                                                          </IconButton>
                                                        </ViewTooltip>
                                                      </NavLink>
                                                      <EditTooltip title="Edit">
                                                        <span>
                                                          <IconButton disabled={row.status !== 'On-Going'}>
                                                            <NavLink to={`/PurchaseFormUpdate/${row._id}`} className='LinkName'>
                                                              <EditIcon style={{ color: 'gray' }} />
                                                            </NavLink>
                                                          </IconButton>
                                                        </span>
                                                      </EditTooltip>
                                                    </TableCell>
                                                  </TableRow>
                                                ))}
                                              </TableBody>
                                            </Table>
                                          </TableContainer>
                                          {/** Quotation Table End */}
                                        </div>
                                      </AccordionDetails>
                                    </Accordion>
                                    <Accordion expanded={expanded === 'panel3'} onChange={handleChange('panel3')} style={{ width: '100%' }}>
                                      <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                      >
                                        <Typography>Maintenance</Typography>
                                      </AccordionSummary>
                                      <AccordionDetails>
                                        <div>
                                          {/** Quotation Table Start*/}
                                          <TableContainer>
                                            <Table>
                                              <TableHead >
                                                <TableRow>
                                                  <TableCell><Checkbox /></TableCell>
                                                  <TableCell align="center">Date</TableCell>
                                                  <TableCell align="center">Maintenance#</TableCell>
                                                  <TableCell align="center">Customer</TableCell>
                                                  <TableCell align="center">Status</TableCell>
                                                  <TableCell align="center">Maintenance Amount</TableCell>
                                                  <TableCell align="left">Action</TableCell>
                                                </TableRow>
                                              </TableHead>
                                              <TableBody>
                                                {maintenance?.map((row) => (
                                                  <TableRow key={row._id}>
                                                    <TableCell><Checkbox /></TableCell>
                                                    <TableCell align="center">{dayjs(row.serviceDate).format('DD/MM/YYYY')}</TableCell>
                                                     <TableCell align="center">M-{String(row.serviceNumber).padStart(6, '0')}</TableCell>
                                                    <TableCell align="center">{getDisplayCustomerName(row.customerName)}</TableCell>
                                                    <TableCell align="center">
                                                      <Typography
                                                        color={
                                                          row.status === "Open"
                                                            ? "blue" :
                                                            row.status === "Pending"
                                                              ? "#801313" :
                                                              row.status === "Reschedule"
                                                                ? "Orange" :
                                                                row.status === "Cancel"
                                                                  ? "red" :
                                                                  row.status === "Close"
                                                                    ? "green" : "black"
                                                        }
                                                      >
                                                        {row.status}
                                                      </Typography></TableCell>
                                                    <TableCell align="center"> <span data-prefix>$</span> {parseFloat(row.totalInvoice || row.total || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </TableCell>
                                                    <TableCell align="center" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                      <NavLink to={`/MaintenanceViewInformation/${row._id}`} className='LinkName'>
                                                        <ViewTooltip title="View">
                                                          <IconButton>
                                                            <VisibilityIcon style={{ color: '#202a5a' }} />
                                                          </IconButton>
                                                        </ViewTooltip>
                                                      </NavLink>
                                                      <EditTooltip title="Edit">
                                                        <span>
                                                          <IconButton disabled={row.status !== 'On-Going'}>
                                                            <NavLink to={`/MaintenanceUpdateView/${row._id}`} className='LinkName'>
                                                              <EditIcon style={{ color: 'gray' }} />
                                                            </NavLink>
                                                          </IconButton>
                                                        </span>
                                                      </EditTooltip>
                                                    </TableCell>
                                                  </TableRow>
                                                ))}
                                              </TableBody>
                                            </Table>
                                          </TableContainer>
                                          {/** Quotation Table End */}
                                        </div>
                                      </AccordionDetails>
                                    </Accordion>
                                    <Accordion expanded={expanded === 'panel4'} onChange={handleChange('panel4')} style={{ width: '100%' }}>
                                      <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                      >
                                        <Typography>Invoice</Typography>
                                      </AccordionSummary>
                                      <AccordionDetails>
                                        <div>
                                          {/** Invoice Table Start*/}
                                          <TableContainer>
                                            <Table>
                                              <TableHead >
                                                <TableRow>
                                                  <TableCell><Checkbox /></TableCell>
                                                  <TableCell align="center">Date</TableCell>
                                                  <TableCell align="center">Invoice #</TableCell>
                                                  <TableCell align="center">Customer</TableCell>
                                                  <TableCell align="center">Status</TableCell>
                                                  <TableCell align="center">Invoice Amount</TableCell>
                                                  <TableCell align="left">Action</TableCell>
                                                </TableRow>
                                              </TableHead>
                                              <TableBody>
                                                {invoice?.map((row) => (
                                                  <TableRow key={row._id}>
                                                    <TableCell><Checkbox /></TableCell>
                                                    <TableCell align="center">{dayjs(row.invoiceDate).format('DD/MM/YYYY')}</TableCell>
                                                     <TableCell align="center">INV-{String(row.invoiceNumber).padStart(6, '0')}</TableCell>
                                                    <TableCell >{getDisplayCustomerName(row.customerName)}</TableCell>
                                                    <TableCell align="center"> <Typography
                                                      color={
                                                        row.status === "Draft"
                                                          ? "gray" : row.status === "Sent"
                                                            ? "blue" :
                                                            row.status === "Decline"
                                                              ? "red" :
                                                              row.status === "Pending"
                                                                ? "#801313" :
                                                                row.status === "Paid"
                                                                  ? "#4caf50" :
                                                                  row.status === "Partially-Paid"
                                                                    ? "#fb8c00" : "black"
                                                      }
                                                    >
                                                      {row.status}
                                                    </Typography>
                                                    </TableCell>
                                                    <TableCell align="center"> <span data-prefix>$</span> {parseFloat(row.subTotal || row.totalInvoice || row.total || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </TableCell>
                                                    <TableCell align="center" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                      <NavLink to={`/InvoiceViewAdminAll/${row._id}`} className='LinkName'>
                                                        <ViewTooltip title="View">
                                                          <IconButton>
                                                            <VisibilityIcon style={{ color: '#202a5a' }} />
                                                          </IconButton>
                                                        </ViewTooltip>
                                                      </NavLink>
                                                      <EditTooltip title="Edit">
                                                        <span>
                                                          <IconButton disabled={row.status !== 'Draft'}>
                                                            <NavLink to={`/InvoiceFormUpdate/${row._id}`} className='LinkName'>
                                                              <EditIcon style={{ color: 'gray' }} />
                                                            </NavLink>
                                                          </IconButton>
                                                        </span>
                                                      </EditTooltip>
                                                    </TableCell>
                                                  </TableRow>
                                                ))}
                                              </TableBody>
                                            </Table>
                                          </TableContainer>
                                          {/** Invoice Table End */}
                                        </div>
                                      </AccordionDetails>
                                    </Accordion>
                                  </TabPanel>
                                  <TabPanel value="3" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                    <Box hidden>
                                      <table ref={componentRef1} className='invoicedetails'>
                                        <thead>
                                          <tr>
                                            <th></th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          <tr>
                                            <th style={{ borderBottom: '1px solid black' }}>
                                              <div className='invoiceTest'>
                                                <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : ""} />
                                              </div>
                                            </th>
                                          </tr>
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <td>
                                              <div>
                                                <p className='invoicehr'></p>
                                                <div className='content' style={{ marginBottom: '20px', position: 'relative' }}>
                                                  <table className="secondTable" style={{ width: '100%', fontSize: '70%', marginBottom: '5px', border: '1px solid #DDD', maxHeight: '400px', overflow: 'auto', pageBreakInside: 'auto'  }} >
  <thead>
    <tr>
      <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', verticalAlign: 'top', textAlign: 'left', paddingTop: '10px', paddingLeft: '10px' }}>
        <address style={{ position: 'relative', lineHeight: 1.35, width: '100%', margin: 0 }}>
                                                      <p style={{ margin: 0, padding: 0 }}>
                                                        <span style={{ fontWeight: 'bold', fontSize: '11px' }}>TO</span>
                                                        <br />
                                                        <span style={{ fontWeight: 'bold', fontSize: '15px' }}>
{(i.Customer || '').toUpperCase()}
</span>
                                                        <br />
                                                        <span style={{ fontSize: '11px', fontStyle: 'italic', fontWeight: 'normal' }}>
{(i.billingAddress || '').toUpperCase()}{i.billingAddress && i.billingCity ? ', ' : ''}{(i.billingCity || '').toUpperCase()}
</span>
                                                      </p>
                                                    </address>
      </th>
      <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', padding: 0, verticalAlign: 'top', paddingTop: '10px' }}>
        <table className="firstTable" style={{ position: 'relative', fontSize: '11px', width: '100%', right: '0', marginBottom: '10px', pageBreakInside: 'auto', borderCollapse: 'collapse' }}>
                                                      <thead>
                                                        <tr>
                                                          <th colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'left' }}>Payment Summary</th>
                                                        </tr>
                                                      </thead>
                                                      <tbody>
                                                        <tr>
                                                          <td colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'right' }}>
                                                            <span>
                                                              All Transaction
                                                            </span>
                                                          </td>
                                                        </tr>
                                                      </tbody>
                                                    </table>
      </th>
    </tr>
    <tr>
                                                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Mode</th>
                                                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Amount Received</th>
                                                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Amount Paid</th>
                                                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Credit</th>
                                                      </tr>
                                                    </thead>
                                                    <tbody>
                                                      {
                                                        payment.map((row) => {

                                                          return (
                                                            <tr key={row._id}>
                                                              <td style={{ textAlign: 'left' }}>PAY-{String(row.paymentNumber).padStart(6, '0')}</td>
                                                              <td style={{ textAlign: 'left', borderLeft: '1px solid #DDD' }}>{dayjs(row.paymentDate).format('DD/MM/YYYY')}</td>
                                                               <td style={{ textAlign: 'left', borderLeft: '1px solid #DDD' }}>
                                                                {row.modes === 'Credit-Account' ? (
                                                                  <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                                    CREDIT APPLIED
                                                                  </span>
                                                                ) : row.modes === 'Credit' ? (
                                                                  <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                                    CREDIT DEPOSIT
                                                                  </span>
                                                                ) : row.modes === 'Cash' ? (
                                                                  <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                                    CASH
                                                                  </span>
                                                                ) : row.modes === 'Bank Transfer' ? (
                                                                  <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                                    BANK TRANSFER
                                                                  </span>
                                                                ) : (
                                                                  <span style={{ backgroundColor: '#f1f5f9', color: '#334155', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                                    {row.modes?.toUpperCase()}
                                                                  </span>
                                                                )}
                                                              </td>
                                                              <td style={{ textAlign: 'left', borderLeft: '1px solid #DDD' }}>{(parseFloat(row.amount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                              <td style={{ textAlign: 'left', borderLeft: '1px solid #DDD' }}>
                                                                {row.TotalAmount?.map((Item, i) => {
                                                                  const relatedInvoice = invoice?.find((row1) => row1._id === Item.id)
                                                                  return (
                                                                    <p key={i}>
                                                                      <span>{row.reason === "Project" ? "P-" : "INV-"}{String(Item.Ref).padStart(6, '0')} / {relatedInvoice?.invoiceSubject?.toUpperCase()}:  ${Item.total}</span>
                                                                    </p>
                                                                  )
                                                                })}
                                                              </td>
                                                              <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD' }}>{(parseFloat(row.remaining) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                            </tr>
                                                          )
                                                        })
                                                      }
                                                    </tbody>
                                                    <tbody>
                                                      <tr>
                                                        <td colSpan={4}></td>
                                                        <td>Total Credit</td>
                                                        <td>${credit2 !== undefined ? credit2 : (i.credit !== undefined ? i.credit : 0)}</td>
                                                      </tr>
                                                      <tr>
                                                        <td colSpan={4}></td>
                                                        <td>Total Received</td>
                                                        <td>${totalAmountReceivedFormatted}</td>
                                                      </tr>
                                                    </tbody>
                                                  </table>
                                                </div>
                                              </div>
                                            </td>
                                          </tr>
                                        </tbody>
                                        <tfoot>
                                          <tr>
                                            <td>
                                              <div style={{ position: 'relative', marginTop: '20px' }}>
                                                <p hidden>...</p>
                                                <p hidden>...</p>
                                                <br />
                                                <PrintFooter branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />

                                              </div>
                                            </td>
                                          </tr>
                                        </tfoot>
                                      </table>
                                    </Box>
                                    <Card>
                                      <CardContent>
                                        <Card sx={{ position: 'relative', float: 'right', minWidth: '340px', backgroundColor: '#202a5a', color: 'white', marginBottom: '10px' }}>
                                          <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', py: '12px !important' }}>
                                            <Cached sx={{ cursor: 'pointer' }} onClick={handleUpdateCredit} />
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                              <Typography>Amount Received: ${totalAmountReceivedFormatted}</Typography>
                                              <Typography>Credit: ${credit2 !== undefined ? credit2 : (i.credit !== undefined ? i.credit : 0)}</Typography>
                                            </Box>
                                          </CardContent>
                                        </Card>
                                        <table className="secondTable" style={{ width: '100%', fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD'  }} >
                                          <thead>
                                            <tr>
                                              <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                              <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                              <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Mode</th>
                                              <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Amount Received</th>
                                              <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Amount Paid</th>
                                              <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Credit Balance</th>
                                              <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Action</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {
                                              payment.map((row) => {

                                                return (
                                                  <tr key={row._id}>
                                                    <td style={{ textAlign: 'left', width: '50px', opacity: row.status === 'Voided' ? 0.6 : 1 }}>
                                                      PAY-{String(row.paymentNumber).padStart(6, '0')}
                                                      {row.transactionType === 'Refund' && (
                                                        <span style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '2px 5px', borderRadius: '3px', fontSize: '9px', fontWeight: 'bold', marginLeft: '4px' }}>REFUND</span>
                                                      )}
                                                      {row.status === 'Voided' && (
                                                        <span style={{ backgroundColor: '#f1f5f9', color: '#64748b', textDecoration: 'line-through', padding: '2px 5px', borderRadius: '3px', fontSize: '9px', fontWeight: 'bold', marginLeft: '4px' }}>VOIDED</span>
                                                      )}
                                                      {row.status === 'Pending' && (
                                                        <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 5px', borderRadius: '3px', fontSize: '9px', fontWeight: 'bold', marginLeft: '4px' }}>PENDING</span>
                                                      )}
                                                    </td>
                                                    <td style={{ textAlign: 'left', width: '30px', borderLeft: '1px solid #DDD' }}>{dayjs(row.paymentDate).format('DD/MM/YYYY')}</td>
                                                    <td style={{ textAlign: 'left', width: '90px', borderLeft: '1px solid #DDD' }}>
                                                      {row.modes === 'Credit-Account' ? (
                                                        <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                          CREDIT APPLIED
                                                        </span>
                                                      ) : row.modes === 'Credit' ? (
                                                        <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                          CREDIT DEPOSIT
                                                        </span>
                                                      ) : row.modes === 'Cash' ? (
                                                        <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                          CASH
                                                        </span>
                                                      ) : row.modes === 'Bank Transfer' ? (
                                                        <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                          BANK TRANSFER
                                                        </span>
                                                      ) : (
                                                        <span style={{ backgroundColor: '#f1f5f9', color: '#334155', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block', whiteSpace: 'nowrap' }}>
                                                          {row.modes?.toUpperCase()}
                                                        </span>
                                                      )}
                                                    </td>
                                                    <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD' }}>
                                                      {row.modes === 'Credit-Account' ? (
                                                        <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>- (From Credit)</span>
                                                      ) : (
                                                        `$${(row.amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
                                                      )}
                                                    </td>
                                                    <td style={{ textAlign: 'left', width: '120px', borderLeft: '1px solid #DDD' }}>
                                                      {row.modes === 'Credit' && (!row.TotalAmount || row.TotalAmount.length === 0) ? (
                                                        <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>- (Unallocated)</span>
                                                      ) : (
                                                        row.TotalAmount?.map((Item, i) => {
                                                          const relatedInvoice = invoice?.find((row1) => row1._id === Item.id)
                                                          return (
                                                            <p key={i} style={{ margin: '2px 0' }}>
                                                              <span>{Item.prefix || (relatedInvoice?.ReferenceName2 || relatedInvoice?.invoicePurchase === 'Purchased' ? "P-" : (row.reason === "Project" ? "P-" : "INV-"))}{String(Item.Ref).padStart(6, '0')} / {relatedInvoice?.invoiceSubject?.toUpperCase()}:  ${Item.total}</span>
                                                            </p>
                                                          )
                                                        })
                                                      )}
                                                    </td>
                                                    <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD' }}>
                                                      {row.modes === 'Credit-Account' ? (
                                                        '$0.00'
                                                      ) : (
                                                        `$${(row.remaining !== undefined && row.remaining !== null ? row.remaining : (row.modes === 'Credit' ? row.amount : 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
                                                      )}
                                                    </td>
                                                    <td style={{ textAlign: 'left', width: '40px', borderLeft: '1px solid #DDD' }}>
                                                      <ViewTooltip title="View">
                                                        <span>
                                                          <IconButton disabled={user.data.role === 'User'}>
                                                            <NavLink to={`/PaymentInformationView/${row._id}`} className='LinkName'>
                                                              <VisibilityIcon style={{ color: '#202a5a' }} />
                                                            </NavLink>
                                                          </IconButton>
                                                        </span>
                                                      </ViewTooltip>
                                                    </td>
                                                  </tr>
                                                )
                                              })
                                            }
                                          </tbody>
                                        </table>
                                      </CardContent>
                                    </Card>
                                  </TabPanel>
                                  <TabPanel value="5" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                    <div style={{ marginBottom: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0px' }}>
                                      <FormControl>
                                        <InputLabel id="select">select</InputLabel>
                                        <Select
                                          id="selectOptions"
                                          value={selectOptions}
                                          onChange={(e) => setSelectOptions(e.target.value)}
                                          name="selectOptions"
                                          label="select"
                                        >
                                          <MenuItem value="Year">Year</MenuItem>
                                          <MenuItem value="Custom">Custom</MenuItem>
                                          <MenuItem value="All Outstanding">All Outstanding</MenuItem>
                                          <MenuItem value="All">All</MenuItem>
                                        </Select>
                                      </FormControl>
                                      {
                                        selectOptions === 'Year' && (
                                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                                            <DemoContainer components={['DatePicker', 'DatePicker']}>
                                              <DatePicker
                                                required
                                                name='startDate'
                                                value={dayjs(startDate)}
                                                onChange={(date) => handleChangeDate(date)}
                                                format='YYYY'
                                                label={'"year"'} views={['year']}
                                              />
                                            </DemoContainer>
                                          </LocalizationProvider>
                                        )
                                      }
                                      {
                                        selectOptions === 'Custom' && (
                                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                              <DemoContainer components={['DatePicker', 'DatePicker']}>
                                                <DatePicker
                                                  required
                                                  name='fromDate'
                                                  label='From Date'
                                                  value={dayjs(fromDate)}
                                                  onChange={(date) => handleChangeDateFrom(date)}
                                                  format='DD/MM/YYYY'
                                                />
                                              </DemoContainer>
                                            </LocalizationProvider>
                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                              <DemoContainer components={['DatePicker', 'DatePicker']}>
                                                <DatePicker
                                                  required
                                                  name='endDate'
                                                  label='To Date'
                                                  value={dayjs(endDate)}
                                                  onChange={(date) => handleChangeDateEnd(date)}
                                                  format='DD/MM/YYYY'
                                                />
                                              </DemoContainer>
                                            </LocalizationProvider>
                                          </div>
                                        )
                                      }
                                    </div>
                                    <Box hidden>
                                      <table ref={componentRef} className='invoicedetails'>
                                        <thead>
                                          <tr>
                                            <th></th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          <tr>
                                            <th style={{ borderBottom: '1px solid black' }}>
                                              <div className='invoiceTest'>
                                                <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : ""} />
                                              </div>
                                            </th>
                                          </tr>
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <td>
                                              <div>
                                                <p className='invoicehr'></p>
                                                <div className='content' style={{ marginBottom: '20px', position: 'relative' }}>
                                                  <table className="secondTable" style={{ width: '100%', fontSize: '70%', marginBottom: '5px', border: '1px solid #DDD', maxHeight: '400px', overflow: 'auto', pageBreakInside: 'auto'  }} >
  <thead>
    <tr>
      <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', verticalAlign: 'top', textAlign: 'left', paddingTop: '10px' }}>
        <address style={{ position: 'relative', lineHeight: 1.35, width: '40%' }}>
                                                      <p style={{ margin: 0, padding: 0 }}>
                                                        <span style={{ fontWeight: 'bold', fontSize: '11px' }}>TO</span>
                                                        <br />
                                                        <span style={{ fontWeight: 'bold', fontSize: '15px' }}>
{i.Customer.toUpperCase()}
</span>
                                                        <br />
                                                        <span style={{ fontSize: '11px', fontStyle: 'italic', fontWeight: 'normal' }}>
{i.billingAddress.toUpperCase()}, {i.billingCity.toUpperCase()}
</span>
                                                      </p>
                                                    </address>
      </th>
      <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', padding: 0, verticalAlign: 'top', paddingTop: '10px' }}>
        <table className="firstTable" style={{ position: 'relative', fontSize: '11px', width: '100%', right: '0', marginBottom: '10px', pageBreakInside: 'auto', borderCollapse: 'collapse' }}>
                                                      <thead>
                                                        <tr>
                                                          <th colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'left' }}>Statement of Accounts</th>
                                                        </tr>
                                                      </thead>
                                                      <tbody>
                                                        <tr>
                                                          <td colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'right' }}>
                                                            {
                                                              selectOptions === 'Year' && (<span>
                                                                {dayjs(new Date(transactionYears, 0, 1)).format('DD/MM/YYYY')} To {dayjs(new Date(transactionYears, 11, 31)).format('DD/MM/YYYY')}
                                                              </span>)
                                                            }
                                                            {
                                                              selectOptions === 'Custom' && (<span>
                                                                {dayjs(fromDate).format('DD/MM/YYYY')} To {dayjs(endDate).format('DD/MM/YYYY')}
                                                              </span>)
                                                            }
                                                            {
                                                              selectOptions === 'All' && (<span>
                                                                All Transaction
                                                              </span>)
                                                            }
                                                            {
                                                              selectOptions === 'All Outstanding' && (<span>
                                                                All Outstanding Invoice
                                                              </span>)
                                                            }
                                                          </td>
                                                        </tr>
                                                      </tbody>
                                                      <tbody style={{ fontWeight: 'normal' }}>
                                                        <tr>
                                                          <td colSpan={2} style={{ backgroundColor: '#e8f7fe', border: 'none', textAlign: 'left' }}>Account Summary</td>
                                                        </tr>
                                                        <tr>
                                                          <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Opening Balance</span></td>
                                                          <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right' }}><span >{`$${openingBalanceTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                        </tr>
                                                        <tr>
                                                          <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Invoiced Amount</span></td>
                                                          <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right' }}><span >{`$${InvoiceTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                        </tr>
                                                        <tr>
                                                          <td style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'left' }}><span >Amount Paid</span></td>
                                                          <td style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'right' }}><span >{`$${PaymentTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                        </tr>
                                                        <tr>
                                                          <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Balance Due</span></td>
                                                          <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right' }}><span >{`$${totalBalance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                        </tr>
                                                      </tbody>
                                                    </table>
      </th>
    </tr>
    <tr>
                                                          <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                                          <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Transaction</th>
                                                          <th style={{ width: '400px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                                                          <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Amount</th>
                                                          <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Payments</th>
                                                          <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Balance</th>
                                                        </tr>
                                                      </thead>
                                                      {
                                                        selectOptions === 'Year' && (
                                                          <tbody>
                                                            {yearRow}
                                                            <tr>
                                                              <td colSpan={3}></td>
                                                              <td colSpan={2}>Balance Due</td>
                                                              <td>{`$${amount4.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                            </tr>
                                                          </tbody>
                                                        )
                                                      }
                                                      {
                                                        selectOptions === 'All' && (
                                                          <tbody>
                                                            {allRow}
                                                            {parseFloat(credit2) > 0 && (
                                                              <tr>
                                                                <td colSpan={3}></td>
                                                                <td colSpan={2}>Available Credit</td>
                                                                <td>{`-$${parseFloat(credit2).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                              </tr>
                                                            )}
                                                            <tr>
                                                              <td colSpan={3}></td>
                                                              <td colSpan={2}>Balance Due</td>
                                                              <td>{`$${(amount3 - parseFloat(credit2)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                            </tr>
                                                          </tbody>
                                                        )
                                                      }
                                                      {
                                                        selectOptions === 'All Outstanding' && (
                                                          <tbody>
                                                            {allStandingRow}
                                                            <tr>
                                                              <td colSpan={3}></td>
                                                              <td colSpan={2}>Balance Due</td>
                                                              <td>{`$${amount2.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                            </tr>
                                                          </tbody>
                                                        )
                                                      }
                                                      {
                                                        selectOptions === 'Custom' && (
                                                          <tbody>
                                                            {customRow}
                                                            <tr>
                                                              <td colSpan={3}></td>
                                                              <td colSpan={2}>Balance Due</td>
                                                              <td>{`$${amount1.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                            </tr>
                                                          </tbody>
                                                        )
                                                      }

                                                    </table>
                                                </div>
                                              </div>
                                            </td>
                                          </tr>
                                        </tbody>
                                        <tfoot>
                                          <tr>
                                            <td>
                                              <div style={{ position: 'relative', marginTop: '20px' }}>
                                                <p hidden>...</p>
                                                <p hidden>...</p>
                                                <br />
                                                <PrintFooter branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />

                                              </div>
                                            </td>
                                          </tr>
                                        </tfoot>
                                      </table>
                                    </Box>
                                    <Box sx={{ padding: '20px' }}>
                                      <div style={{ padding: '20px' }}>
                                        <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
                                        <hr /><p className='invoicehr'></p>
                                        <article>
                                          <table className="secondTable" style={{ width: '100%', fontSize: '70%', marginBottom: '5px', border: '1px solid #DDD', maxHeight: '400px', overflow: 'auto', pageBreakInside: 'auto'  }} >
  <thead>
    <tr>
      <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', verticalAlign: 'top', textAlign: 'left', paddingTop: '10px' }}>
        <address style={{ position: 'relative', lineHeight: 1.35, width: '40%' }}>
                                              <p style={{ margin: 0, padding: 0 }}>
                                                <span style={{ fontWeight: 'bold', fontSize: '11px' }}>TO</span>
                                                <br />
                                                <span style={{ fontWeight: 'bold', fontSize: '15px' }}>
{i.Customer.toUpperCase()}
</span>
                                                <br />
                                                <span style={{ fontSize: '11px', fontStyle: 'italic', fontWeight: 'normal' }}>
{i.billingAddress.toUpperCase()}, {i.billingCity.toUpperCase()}
</span>
                                              </p>
                                            </address>
      </th>
      <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', padding: 0, verticalAlign: 'top', paddingTop: '10px' }}>
        <table className="firstTable" style={{ position: 'relative', fontSize: '11px', width: '100%', right: '0', marginBottom: '10px', pageBreakInside: 'auto', borderCollapse: 'collapse' }}>
                                              <thead>
                                                <tr>
                                                  <th colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'left' }}>Statement of Accounts</th>
                                                </tr>
                                              </thead>
                                              <tbody>
                                                <tr>
                                                  <td colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'right' }}>
                                                    {
                                                      selectOptions === 'Year' && (<span>
                                                        {dayjs(new Date(transactionYears, 0, 1)).format('DD/MM/YYYY')} To {dayjs(new Date(transactionYears, 11, 31)).format('DD/MM/YYYY')}
                                                      </span>)
                                                    }
                                                    {
                                                      selectOptions === 'Custom' && (<span>
                                                        {dayjs(fromDate).format('DD/MM/YYYY')} To {dayjs(endDate).format('DD/MM/YYYY')}
                                                      </span>)
                                                    }
                                                    {
                                                      selectOptions === 'All' && (<span>
                                                        All Transaction
                                                      </span>)
                                                    }
                                                    {
                                                      selectOptions === 'All Outstanding' && (<span>
                                                        All Outstanding Invoice
                                                      </span>)
                                                    }
                                                  </td>
                                                </tr>
                                              </tbody>
                                              <tbody style={{ fontWeight: 'normal' }}>
                                                <tr>
                                                  <td colSpan={2} style={{ backgroundColor: '#e8f7fe', border: 'none', textAlign: 'left' }}>Account Summary</td>
                                                </tr>
                                                <tr>
                                                  <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Opening Balance</span></td>
                                                  <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right' }}><span >{`$${openingBalanceTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                </tr>
                                                <tr>
                                                  <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Invoiced Amount</span></td>
                                                  <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right' }}><span >{`$${InvoiceTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                </tr>
                                                <tr>
                                                  <td style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'left' }}><span >Amount Paid</span></td>
                                                  <td style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'right' }}><span >{`$${PaymentTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                </tr>
                                                <tr>
                                                  <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Balance Due</span></td>
                                                  <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'right' }}><span >{`$${totalBalance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                                                </tr>
                                              </tbody>
                                            </table>
      </th>
    </tr>
    <tr>
                                                <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                                <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Transaction</th>
                                                <th style={{ width: '400px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                                                <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Amount</th>
                                                <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Payments</th>
                                                <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Balance</th>
                                              </tr>
                                            </thead>
                                            {
                                              selectOptions === 'Year' && (
                                                <tbody>
                                                  {yearRow}
                                                  <tr>
                                                    <td colSpan={3}></td>
                                                    <td colSpan={2}>Balance Due</td>
                                                    <td>{`$${amount4.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                  </tr>
                                                </tbody>
                                              )
                                            }
                                            {
                                              selectOptions === 'All' && (
                                                <tbody>
                                                  {allRow}
                                                  {parseFloat(credit2) > 0 && (
                                                    <tr>
                                                      <td colSpan={3}></td>
                                                      <td colSpan={2}>Available Credit</td>
                                                      <td>{`-$${parseFloat(credit2).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                    </tr>
                                                  )}
                                                  <tr>
                                                    <td colSpan={3}></td>
                                                    <td colSpan={2}>Balance Due</td>
                                                    <td>{`$${(amount3 - parseFloat(credit2)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                  </tr>
                                                </tbody>
                                              )
                                            }
                                            {
                                              selectOptions === 'All Outstanding' && (
                                                <tbody>
                                                  {allStandingRow}
                                                  <tr>
                                                    <td colSpan={3}></td>
                                                    <td colSpan={2}>Balance Due</td>
                                                    <td>{`$${amount2.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                  </tr>
                                                </tbody>
                                              )
                                            }
                                            {
                                              selectOptions === 'Custom' && (
                                                <tbody>
                                                  {customRow}
                                                  <tr>
                                                    <td colSpan={3}></td>
                                                    <td colSpan={2}>Balance Due</td>
                                                    <td>{`$${amount1.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                  </tr>
                                                </tbody>
                                              )
                                            }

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
                                  </TabPanel>
                                  <TabPanel value="6">
                                    {/* Grand Total Calculation and Display */}
                                    {
                                      (() => {
                                        const grandTotal = posHistory.reduce((sum, row) => {
                                          const usdAmount = row.rate > 0 ? (row.totalInvoice / row.rate) : 0;
                                          return sum + usdAmount;
                                        }, 0);

                                        return (
                                          <div style={{ padding: '10px', textAlign: 'right', backgroundColor: '#f5f5f5', borderRadius: '5px', marginBottom: '10px' }}>
                                            <Typography variant="h6" style={{ color: '#202a5a', fontWeight: 'bold' }}>
                                              Grand Total: ${(parseFloat(grandTotal) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                            </Typography>
                                          </div>
                                        )
                                      })()
                                    }
                                    <TableContainer component={Paper} style={{ boxShadow: 'none' }}>
                                      <Table>
                                        <TableHead>
                                          <TableRow>
                                            <TableCell>Date</TableCell>
                                            <TableCell>Invoice #</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell>Total (USD)</TableCell>
                                          </TableRow>
                                        </TableHead>
                                        <TableBody>
                                          {posHistory.length > 0 ? (
                                            posHistory.map((row) => {
                                              const usdAmount = row.rate > 0 ? (row.totalInvoice / row.rate) : 0;
                                              return (
                                                <TableRow key={row._id}>
                                                  <TableCell>{dayjs(row.invoiceDate).format('DD/MM/YYYY')}</TableCell>
                                                  <TableCell>{row.factureNumber}</TableCell>
                                                  <TableCell>
                                                    <span style={{
                                                      padding: '5px',
                                                      borderRadius: '5px',
                                                      backgroundColor: row.status === 'Paid' ? 'green' : row.status === 'Partially-Paid' ? 'orange' : 'red',
                                                      color: 'white'
                                                    }}>
                                                      {row.status}
                                                    </span>
                                                  </TableCell>
                                                  <TableCell>${(parseFloat(usdAmount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                                </TableRow>
                                              )
                                            })
                                          ) : (
                                            <TableRow>
                                              <TableCell colSpan={4} align="center">No POS History Found</TableCell>
                                            </TableRow>
                                          )}
                                        </TableBody>
                                      </Table>
                                    </TableContainer>
                                  </TabPanel>
                                </TabContext>
                              </Box>
                            </div>
                          ))}

                        </div>

                      </div>
                    </Grid>
                    {show1 === 2 ?
                      <Grid item xs={3}>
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
                </div>)
            }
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
              {
                isCredit === 'true' ?
                  <h2> Data Updated successfully</h2> :
                  <h2> Data Saved successfully</h2>
              }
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
    </div >
  )
}

export default CustomerInformationView
