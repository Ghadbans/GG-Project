import { toast } from 'react-toastify';
import SmartTextInput from '../../../component/SmartTextInput';
import React, { useEffect, useState, useCallback } from 'react';
import SidebarDash1 from '../../../component/SidebarDash1';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { MenuItem, Grid, IconButton, Table, TableBody, TableCell, TableRow, TableHead, Paper, TableContainer, TextField, FormControl, InputLabel, Select, Typography, Autocomplete, styled, Modal, Backdrop, Fade, Box, OutlinedInput, InputAdornment, Divider, Checkbox, FormControlLabel } from '@mui/material'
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
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
import { Add, ArrowUpwardOutlined, DragIndicatorRounded, RemoveCircleOutline } from '@mui/icons-material';
import { v4 } from 'uuid';
import { useNavigate, useParams } from 'react-router-dom';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import ArrowBack from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Loader from '../../../component/Loader';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import CurrencyExchange from '@mui/icons-material/CurrencyExchange';
import MonetizationOn from '@mui/icons-material/MonetizationOn';
import Close from '@mui/icons-material/Close';
import ProjectFormView from '../ProjectView/ProjectFormView';
import ProjectFormView2 from '../ProjectView/ProjectFormView2';
import MessageAdminView from '../../MessageAdminView';
import BankAccountFeeSelector from '../../../component/BankAccountFeeSelector';
import { Alert } from '@mui/material';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { useIsMobile, isNativeMobile } from '../../../utils/isMobile';
import { Button, Card, Chip } from '@mui/material';
import { isDualCurrencyEmployee, hasMixedEmployeeCurrencies } from '../../../utils/employeeCurrencyUtils';
import { filterActiveEmployees } from '../../../utils/employeeStatusUtils';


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

function DailyExpenseUpdate() {
  const isMobile = useIsMobile();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const [sideBar, setSideBar] = useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [openAutocomplete2, setOpenAutocomplete2] = useState(false);
  const [modalOpenLoading, setModalOpenLoading] = useState(false);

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
  const [categories, setCategories] = useState([]);
  const [employee, setEmployee] = useState([]);
  const [project, setProject] = useState([]);
  const [project2, setProject2] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [inputValueMaintenance, setInputValueMaintenance] = React.useState('');
  const [accountNameInfo, setAccountNameInfo] = useState({});
  const [expenseCategory, setExpenseCategory] = useState({});
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [accountName, setAccountName] = useState('');
  const [amount, setAmount] = useState(0);
  const [rate, setRate] = useState(0);
  const [PayRate, setPayRate] = useState(0);
  const [isAutoBankFee, setIsAutoBankFee] = useState(false);
  const [sourceRef, setSourceRef] = useState(null);
  const [deductedInPayrollId, setDeductedInPayrollId] = useState('');
  const [deductedInPayrollNumber, setDeductedInPayrollNumber] = useState(null);
  const [total, setTotal] = useState(0);
  const [reason1, setReason1] = useState('');
  const [expenseNumber, setExpenseNumber] = useState(0);
  const [employeeName, setEmployeeName] = useState([]);
  const [projectName, setProjectName] = useState({});
  const [inputValueProject, setInputValueProject] = React.useState('');
  const [CheckTvA, setCheckTvA] = useState(false);
  const [paidFromMeta, setPaidFromMeta] = useState({ bankAccountId: '', bankAccountName: 'Physical Cash Box', bankFeeUSD: 0, bankFeeFC: 0, bankFeeSnapshot: null });
  const [tax, setTax] = useState(0);
  const [cash, setCash] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-expense/${id}`)
        setExpenseCategory(res.data.data.expenseCategory);
        setDescription(res.data.data.description);
        setExpenseDate(res.data.data.expenseDate);
        setAmount(res.data.data.amount);
        setRate(res.data.data.rate);
        setTotal(res.data.data.total);
        setExpenseNumber(Number(res.data?.data?.expenseNumber || res.data?.expenseNumber || 0));
        const rawAccount = res.data.data.accountName || '';
        const normalizedAccount =
          /^employee$/i.test(rawAccount) ? 'Employee' :
          /^office$/i.test(rawAccount) ? 'Office' :
          /^project$/i.test(rawAccount) ? 'Project' :
          /^maintenance$/i.test(rawAccount) ? 'Maintenance' :
          /^receivables$/i.test(rawAccount) ? 'Receivables' : rawAccount;
        setAccountName(normalizedAccount);
        setEmployeeName(Array.isArray(res.data.data.employeeName) ? res.data.data.employeeName : []);
        setAccountNameInfo(res.data.data.accountNameInfo);
        const rawReason = res.data.data.reason || '';
        const normalizedReason =
          /^office$/i.test(rawReason) ? 'Office' :
          /^project$/i.test(rawReason) ? 'Project' :
          /^maintenance$/i.test(rawReason) ? 'Maintenance' :
          /^none$/i.test(rawReason) ? 'None' : rawReason;
        setReason1(normalizedReason);
        const hasTva = res.data.data.CheckTvA || res.data.data.checkTvA || res.data.data.CheckTva || res.data.data.hasTVA || res.data.data.tva || false;
        setCheckTvA(hasTva);
        setIsAutoBankFee(Boolean(res.data.data.isAutoBankFee));
        setSourceRef(res.data.data.sourceRef || null);
        setDeductedInPayrollId(res.data.data.deductedInPayrollId || '');
        setDeductedInPayrollNumber(res.data.data.deductedInPayrollNumber || null);
        setPaidFromMeta({ bankAccountId: res.data.data.paidFromAccountId || '', bankAccountName: res.data.data.paidFromAccountName || 'Physical Cash Box', bankFeeUSD: res.data.data.bankFeeUSD || 0, bankFeeFC: res.data.data.bankFeeFC || 0, bankFeeSnapshot: res.data.data.bankFeeSnapshot || null });
        setTax(res.data.data.tax || (hasTva ? (Number(res.data?.data?.total || res.data?.total || 0)) * 0.16 : 0));
        setIsDataLoaded(true);
      } catch (error) {
        console.log(error)
      }
    }
    fetchData()
  }, [])
  {/** Category && Project Start */ }
  const handleClearCategory = () => {
    setExpenseCategory({
      _id: '',
      expensesCategory: ''
    })
  }
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectResponse, categoryResponse, employeeResponse, maintenanceResponse] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/projects`),
          axios.get(`${ENDPOINT_URL}/expensesCategory`),
          axios.get(`${ENDPOINT_URL}/employee`),
          axios.get(`${ENDPOINT_URL}/maintenance`)
        ]);

        const isOngoing = (st) => String(st || '').toLowerCase().replace(/[^a-z]/g, '') === 'ongoing';
        const isConverted = (m) => {
          if (!m) return false;
          if (m.Converted === true || m.Converted === 'true') return true;
          const s = String(m.status || '').toLowerCase().trim();
          return s === 'converted';
        };

        const ongoingProjects = (projectResponse.data?.data || []).filter((row) => isOngoing(row.status));
        setProject(ongoingProjects);
        setProject2(ongoingProjects);
        setCategories(categoryResponse.data.data || []);
        setEmployee(employeeResponse.data.data || []);

        const activeMaintenance = (maintenanceResponse.data?.data || []).filter((row) => !isConverted(row));
        setMaintenance(activeMaintenance);
      } catch (error) {
        console.log(error)
      }
    }
    fetchData()
  }, [])
  useEffect(() => {
    const fetchData = async () => {
      try {
        const cashResponse = await axios.get(`${ENDPOINT_URL}/cash`)
        setCash(cashResponse.data?.data?.filter((row) => dayjs(row.cashDate).format('DD/MM/YYYY') === dayjs(expenseDate).format('DD/MM/YYYY'))
          .map((row) => row.status));
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchData()
  }, [expenseDate]);
  const filterCash = cash.map((row) => row).toString();
  useEffect(() => {
    const fetchPayRate = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/paymentRate`);
        (res.data?.data || []).forEach((row) => {
          if (row?.paymentRate) setPayRate(parseFloat(row.paymentRate) || 0);
        });
      } catch (err) {
        console.error('Error fetching paymentRate:', err);
      }
    };
    fetchPayRate();
  }, []);
  const handleOpenOpenAutocomplete2 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete2(true);
  };
  const handleCloseOpenAutocomplete2 = () => {
    setOpenAutocomplete2(false);
    setModalOpenLoading(false)
  };

  {/** Category && Project End */ }

  {/** Employee Start */ }
  const preservedEmployeeTokens = (Array.isArray(employeeName) ? employeeName : []).flatMap((r) => [r?.idRow, r?.employee, r?.employeeId]);
  const filterEmployee = filterActiveEmployees(employee, preservedEmployeeTokens)
  const addItem = () => {
    setEmployeeName([...(Array.isArray(employeeName) ? employeeName : []), {
      idInfo: v4(),
      idRow: "",
      employee: "",
      employeeId: "",
      description: "",
      amount: 0,
      rate: PayRate || rate,
      total: 0,
      currency: "FC",
    }]);
  }
  const handleChangeEmployee = (e, i) => {
    const { name, value } = e.target;
    const list = [...(Array.isArray(employeeName) ? employeeName : [])];
    const row = { ...list[i], [name]: value };
    const isDual = isDualCurrencyEmployee(row, employee);
    const effectiveEmpRate = PayRate || rate || 1;
    if (!row.rate || parseFloat(row.rate) === 0) {
      row.rate = effectiveEmpRate;
    }
    const currentRate = parseFloat(row.rate || effectiveEmpRate);
    if (name === 'total' && isDual) {
      // Rule 173: Pure USD input for AL GHADBAN (637) — do not convert to Francs
      row.amount = 0;
      row.currency = 'USD';
    } else if (name === 'amount' || name === 'rate') {
      const currentAmount = parseFloat(row.amount || 0);
      row.total = (currentRate > 0) ? Math.round((currentAmount / currentRate) * 100) / 100 : 0;
      row.currency = 'FC';
    }
    list[i] = row;
    setEmployeeName(list);
  }
  const handleChange = (idInfo, newValue) => {
    const selectedOptions = employee.find((option) => option === newValue)
    setEmployeeName(employeeName => employeeName.map((row) => row.idInfo === idInfo ? {
      ...row,
      idRow: selectedOptions?._id,
      employee: selectedOptions?.employeeName,
      employeeId: selectedOptions?.employeeId || '',
      rate: row.rate || rate
    } : row));
  }
  const handleShowAutocomplete = (idInfo) => {
    setEmployeeName(employeeName => employeeName.map((row) => row.idInfo === idInfo ? {
      ...row,
      idRow: '',
      employee: "",
      employeeId: '',
      description: '',
      amount: 0,
      rate: rate,
      total: 0,
      currency: 'FC',
    } : row))
  }
  const deleteItem = idInfo => {
    setEmployeeName(employeeName => employeeName.filter((Item) => Item.idInfo !== idInfo));
  };
  useEffect(() => {
    // Only run this if we are in Employee mode
        // Only run this if we are in Employee mode
    if (accountName !== 'Employee') return;
    const list = Array.isArray(employeeName) ? employeeName : [];
    if (list.length === 0) return;

    const sum = list.reduce((acc, row) => acc + (parseFloat(row.total) || 0), 0);
    const result = Math.round(sum * 100) / 100;
    setTotal(result);
    setTax(CheckTvA ? result * 0.16 : 0);

    const sum1 = list.reduce((acc, row) => acc + (parseFloat(row.amount) || 0), 0);
    const result1 = Math.round(sum1 * 100) / 100;
    setAmount(result1);
  }, [employeeName, CheckTvA, accountName]); // Added missing dependencies
  {/** Employee End */ }

  {/** Total Function Start */ }
  const handleAccountChange = (e) => {
    setAccountName(e.target.value)
    setAccountNameInfo({
      _id: "",
      name: ""
    });
    setTotal(0);
    setAmount(0)
    setEmployeeName([])
  }
  const handleChangeReason = (e) => {
    setReason1(e.target.value)
    setAccountNameInfo({
      _id: "",
      name: ""
    });
  }
  useEffect(() => {
    if (!isDataLoaded) return;
    if (accountName === 'Employee') return;
    // Only calculate total from amount/rate if amount is provided
    if (amount > 0) {
      const currentRate = parseFloat(rate || 1);
      const newTotal = (currentRate > 0) ? (parseFloat(amount || 0) / currentRate) : 0;
      const result = Math.round(newTotal * 100) / 100;
      setTotal(result);
      setTax(CheckTvA ? Math.round(result * 0.16 * 100) / 100 : 0);
    } else {
      // If amount is 0 (manual USD entry), still update the tax based on the current total
      // But only if total is actually a number
      const currentTotal = parseFloat(total) || 0;
      setTax(CheckTvA ? currentTotal * 0.16 : 0);
    }
  }, [amount, rate, total, CheckTvA, isDataLoaded, accountName]);
  {/** Total Function End */ }

  {/** account info start */ }
  const handleChangeProject = (newValue) => {
    const selectedOptions = project.find((option) => option === newValue)
    setAccountNameInfo({
      _id: selectedOptions?._id,
      name: selectedOptions?.projectName
    });
  }
  const handleChangeMaintenance = (newValue) => {
    const selectedOptions = maintenance.find((option) => option === newValue);
    if (selectedOptions) {
      setAccountNameInfo({
        _id: selectedOptions._id,
        name: `M-${String(selectedOptions.serviceNumber || 0).padStart(6, '0')} - ${selectedOptions.customerName?.customerName || ''}`
      });
    } else {
      setAccountNameInfo({
        _id: "",
        name: ""
      });
    }
  };
  const handleClearAccountName = () => {
    setAccountNameInfo({
      _id: "",
      name: ""
    });
  }
  {/** account info end */ }

  {/** Reason Modal start */ }

  const [open2, setOpen2] = useState(false);

  const handleOpenUpdateReason = (e) => {
    e.preventDefault()
    setOpen2(true);
  };
  const handleCloseUpdateReason = () => {
    setOpen2(false);
  };
  const [reason, setReason] = useState("");
  const dateComment = new Date()
  {/** Reason Modal end */ }

  {/** Loading Start */ }
  const [openBack, setOpenBack] = useState(false);

  const handleOpenBack = (e) => {
    e.preventDefault()
    setOpenBack(true);
  };
  const handleCloseBack = () => {
    setOpenBack(false);
  };
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpen = () => {

    setLoadingOpenModal(true);
    setLoading(true);
    setOpen2(false);
    setTimeout(() => {
      setLoading(false);
    }, 500)

  }
  const handleError = () => {
    setErrorOpenModal(true);
    setLoading(true);
    setOpen2(false);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleClose = () => {
    setLoadingOpenModal(false);
    if (isNativeMobile()) {
      navigate('/DailyExpenses');
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/DailyExpenses');
    }
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  {/** Loading End */ }
  const [hideBack, setHideBack] = useState('');
  const handleCreateComment = async () => {
    const data = {
      idInfo: id,
      person: user.data.userName + ' Modify EXPENSE ',
      reason: 'D-' + String(expenseNumber).padStart(6, '0') + ' ' + reason,
      dateNotification: dateComment
    };
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (String(accountName || '').toLowerCase() === 'employee' && hasMixedEmployeeCurrencies(employeeName)) {
      toast.error('Please enter FC and USD expenses for AL GHADBAN in separate expense entries so Cash Box & Bank totals stay accurate.');
      return;
    }
    const data = {
      expenseCategory, accountName,
      description,
      expenseDate: expenseDate ? (expenseDate.toDate ? expenseDate.toDate() : (expenseDate.$d ? expenseDate.$d : new Date(expenseDate))) : new Date(),
      amount,
      employeeName,
      CheckTvA,
      paidFromAccountId: paidFromMeta.bankAccountId || '',
      paidFromAccountName: paidFromMeta.bankAccountName || 'Physical Cash Box',
      bankFeeUSD: Number(paidFromMeta.bankFeeUSD) || 0,
      bankFeeFC: Number(paidFromMeta.bankFeeFC) || 0,
      bankFeeSnapshot: paidFromMeta.bankFeeSnapshot || null,
      checkTvA: CheckTvA,
      CheckTva: CheckTvA,
      hasTVA: CheckTvA,
      tva: CheckTvA,
      TVA: CheckTvA,
      tax: CheckTvA ? Number(total) * 0.16 : 0,
      taxAmount: CheckTvA ? Number(total) * 0.16 : 0,
      vatAmount: CheckTvA ? Number(total) * 0.16 : 0,
      TvaAmount: CheckTvA ? Number(total) * 0.16 : 0,
      taxUSD: CheckTvA ? Number(total) * 0.16 : 0,
      rate, total, accountNameInfo, reason: reason1, updateS: false
    }
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-expense/${id}`, data);
      if (res) {
        handleCreateComment();
        handleOpen();
      }
    } catch (error) {
      if (error) {
        toast.error(error?.response?.data?.message || 'Error updating expense. Please try again.');
        handleError();
      }
    }
  }

  const AutocompletePaper_1 = useCallback(({ children, ...other }) => (

                              <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                {children}
                                <div>
                                  <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                    ADD NEW CATEGORY
                                  </button>
                                </div>
                              </Box>
                            ), [user?.data?.role]);

  if (isMobile) {
    return (
      <Box sx={{ width: '100%', minHeight: '100vh', backgroundColor: '#F8FAFC', pb: 'calc(90px + env(safe-area-inset-bottom, 0px))' }}>
        {/* Sticky Mobile Header */}
        <Box
          sx={{
            position: 'sticky', top: 0, zIndex: 1000, backgroundColor: '#30368a', color: '#ffffff', px: 2, pt: 'calc(10px + env(safe-area-inset-top, 0px))', pb: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton onClick={() => navigate(-1)} sx={{ color: '#ffffff', p: 0.5 }}>
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                Edit Daily Expense
              </Typography>
              <Typography variant="caption" sx={{ color: '#E0E7FF' }}>
                EXP-{String(expenseNumber || 1).padStart(6, '0')}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={handleSubmit}
            disabled={loading}
            sx={{
              backgroundColor: '#10B981',
              color: '#ffffff',
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 2,
              px: 2,
              '&:hover': { backgroundColor: '#059669' }
            }}
          >
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </Box>

        <Box sx={{ p: 2 }}>
          {/* Card 1: Expense Details */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Expense Overview
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth size="small">
                  <InputLabel>Expense Category *</InputLabel>
                  <Select
                    value={expenseCategory?.expensesCategory || ''}
                    label="Expense Category *"
                    onChange={(e) => {
                      const sel = categories.find(c => c.expensesCategory === e.target.value);
                      setExpenseCategory(sel || { expensesCategory: e.target.value });
                    }}
                  >
                    {categories.map((c) => (
                      <MenuItem key={c._id || c.expensesCategory} value={c.expensesCategory}>
                        {c.expensesCategory}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Expense Date"
                    value={expenseDate ? dayjs(expenseDate) : null}
                    onChange={(date) => setExpenseDate(date)}
                    slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                    format="DD/MM/YYYY"
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Amount (FC)"
                  type="number"
                  value={amount || ''}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    setAmount(val);
                  }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Amount ($)"
                  type="number"
                  value={total || ''}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    setAmount(0);
                    setTotal(val);
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <SmartTextInput fullWidth multiline rows={3} size="small" label="Description / Purpose" value={description} onChange={(val) => setDescription(val)} mode="upper" />
              </Grid>
            </Grid>
          </Card>

          {/* Bottom Save Button */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={loading || filterCash === 'Close'}
            sx={{
              backgroundColor: '#30368a',
              color: '#ffffff',
              fontWeight: 800,
              py: 1.5,
              borderRadius: 3,
              boxShadow: '0 4px 14px rgba(48, 54, 138, 0.3)',
              textTransform: 'none',
              fontSize: '1rem',
              '&:hover': { backgroundColor: '#202a5a' }
            }}
          >
            {loading ? 'Saving Changes...' : 'Save Changes'}
          </Button>
        </Box>

        {/* Loading Modal */}
        <Modal disableEnforceFocus disableRestoreFocus open={loadingOpenModal} onClose={handleClose}>
          <Box sx={{ ...style, width: '90%', maxWidth: 400, borderRadius: 4, textAlign: 'center', p: 3 }}>
            {loading ? <Loader /> : (
              <div>
                <CheckCircleIcon sx={{ color: 'green', fontSize: 48, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Expense Updated Successfully</Typography>
                <Button fullWidth variant="contained" onClick={() => navigate('/DailyExpenses')} sx={{ mt: 2, backgroundColor: '#30368a', borderRadius: 2 }}>
                  Go to Expenses
                </Button>
              </div>
            )}
          </Box>
        </Modal>

        {/* Error Modal */}
        <Modal disableEnforceFocus disableRestoreFocus open={ErrorOpenModal} onClose={handleCloseError}>
          <Box sx={{ ...style, width: '90%', maxWidth: 400, borderRadius: 4, textAlign: 'center', p: 3 }}>
            <CancelIcon sx={{ color: 'red', fontSize: 48, mb: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Error Occurred</Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mt: 1 }}>Please check required fields.</Typography>
            <Button fullWidth variant="outlined" onClick={handleCloseError} sx={{ mt: 2, borderRadius: 2 }}>
              Close
            </Button>
          </Box>
        </Modal>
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
              update Expenses
            </Typography>
            {
              hideBack === 'true' ?
                <IconButton>
                  <ArrowBack style={{ color: 'white' }} />
                </IconButton> :
                <IconButton onClick={handleOpenBack}>
                  <ArrowBack style={{ color: 'white' }} />
                </IconButton>}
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
            <SidebarDash1 />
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
          <Container maxWidth="none" sx={{ mt: 4 }} >
            <div>
              <form onSubmit={handleOpenUpdateReason}>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2} component={Paper}>
                  {deductedInPayrollId && (
                    <Grid item xs={12}>
                      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#fff7ed', border: '1px solid #fdba74', color: '#9a3412', fontSize: '13px', fontWeight: 600 }}>
                        Payroll Deduction Lock: This employee expense was already deducted in PaySlip PR-{String(deductedInPayrollNumber || '').padStart(6, '0')}. Modifying its amount may cause a mismatch with that PaySlip unless you also recalculate the PaySlip.
                      </Box>
                    </Grid>
                  )}
                  <Grid item xs={12}>
                    {
                      expenseCategory.expensesCategory !== '' ?
                        (<div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <Typography sx={{ fontSize: '20px' }}><span style={{ fontWeight: 'bold' }}> Category: </span> {expenseCategory.expensesCategory}</Typography>
                          <BlackTooltip title="Clear" placement='right'>
                            <IconButton onClick={handleClearCategory} style={{ position: 'relative', float: 'right' }}>
                              <RemoveCircleOutline style={{ color: '#202a5a' }} />
                            </IconButton>
                          </BlackTooltip>
                        </div>)
                        : (
                          <Autocomplete
                            id="expensesCategory"
                            options={categories}
                            getOptionLabel={(Option) => Option.expensesCategory}
                            onChange={(e, newValue) => setExpenseCategory(newValue)}
                            sx={{ width: '100%', backgroundColor: 'white' }}
                            PaperComponent={AutocompletePaper_1}
                            renderInput={(params) => <TextField {...params} label="Category" required />}
                          />
                        )
                    }
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="accountName">Account Name</InputLabel>
                      <Select
                        required
                        id="accountName"
                        value={accountName}
                        onChange={(e) => handleAccountChange(e)}
                        name="accountName"
                        label="Account Name"
                      >
                        <MenuItem value="Office">Office</MenuItem>
                        <MenuItem value="Project">Project</MenuItem>
                        <MenuItem value="Maintenance">Maintenance</MenuItem>
                        <MenuItem value="Employee">Employee</MenuItem>
                        {accountName === 'Receivables' && (
                          <MenuItem value="Receivables" disabled>Receivables (Legacy)</MenuItem>
                        )}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                      <InputLabel htmlFor="expenseNumber">Expense Number</InputLabel>
                      <OutlinedInput
                        disabled
                        id='expenseNumber'
                        name='expenseNumber'
                        label='Expense Number'
                        value={String(expenseNumber).padStart(6, '0')}
                        startAdornment={<InputAdornment position="start">D-</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          required
                          name='expenseDate'
                          label='Date'
                          value={dayjs(expenseDate)}
                          onChange={(date) => setExpenseDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  {
                    String(accountName || '').toLowerCase() === 'employee' ?
                      <>
                        <Grid item xs={12}>
                          <FormControl sx={{ width: '100%' }}>
                            <InputLabel id="reason">Reason</InputLabel>
                            <Select
                              required
                              id="reason"
                              value={reason1}
                              onChange={(e) => handleChangeReason(e)}
                              name="reason"
                              label="Reason"
                            >
                              <MenuItem value="Office">Office</MenuItem>
                              <MenuItem value="Project">Project</MenuItem>
                              <MenuItem value="Maintenance">Maintenance</MenuItem>
                              <MenuItem value="None">None</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                          <SmartTextInput name="description" id="description" label="Expense Description" value={description} multiline maxRows={5} onChange={(val) => setDescription(val)} sx={{ width: "100%", backgroundColor: "white" }} mode="upper" />
                        </Grid>

                        {
                          reason1 === "Project" ?
                            <Grid item xs={12}>
                              {
                                accountNameInfo.name !== "" ?
                                  <div style={{ display: 'flex', gap: '75px' }}>
                                    <TextField
                                      label='Project'
                                      value={accountNameInfo.name}
                                      sx={{ width: '100%', backgroundColor: 'white' }}
                                    />
                                    <BlackTooltip title="Clear" placement='right'>
                                      <IconButton onClick={handleClearAccountName} style={{ position: 'relative', float: 'right' }}>
                                        <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                      </IconButton>
                                    </BlackTooltip>
                                  </div>
                                  :
                                  <div>
                                    {
                                      user.data.role === 'CEO' ?
                                        <Autocomplete
                                          options={project}
                                          getOptionLabel={(option) => option?.projectName ? (typeof option.projectName === 'string' ? option.projectName.toUpperCase() : String(option.projectName).toUpperCase()) : ''}
                                          renderOption={(props, option) => {
                                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                                            const pNum = option?.projectNumber ? `P-${String(option.projectNumber).padStart(6, '0')}` : '';
                                            const pName = option?.projectName || '';
                                            const desc = option?.description || '';
                                            const parts = [pNum, cust, pName, desc].filter(Boolean);
                                            return <Box {...props}>{parts.join(' | ')}</Box>;
                                          }}
                                          renderInput={(params) => <TextField {...params} label="Project Name" />}
                                          onChange={(e, newValue) => handleChangeProject(newValue ? newValue : '')}
                                          inputValue={inputValueProject}
                                          onInputChange={(event, newInputValue) => {
                                            setInputValueProject(newInputValue);
                                          }}
                                          filterOptions={(options, { inputValue }) => {
                                            const lower = (inputValue || '').trim().toLowerCase();
                                            if (!lower) return options;
                                            return options.filter((option) => {
                                              if (!option) return false;
                                              const cust = (option.customerName?.customerName || (typeof option.customerName === 'string' ? option.customerName : '') || '').toLowerCase();
                                              const pName = (option.projectName || '').toLowerCase();
                                              const desc = (option.description || '').toLowerCase();
                                              const pNum = option.projectNumber ? `p-${String(option.projectNumber).padStart(6, '0')}`.toLowerCase() : '';
                                              const pNumRaw = String(option.projectNumber || '');
                                              return cust.includes(lower) || pName.includes(lower) || desc.includes(lower) || pNum.includes(lower) || pNumRaw.includes(lower);
                                            });
                                          }}
                                          sx={{ width: '100%', backgroundColor: 'white' }}
                                        />
                                        : <Autocomplete
                                          options={project2}
                                          getOptionLabel={(option) => option?.projectName ? (typeof option.projectName === 'string' ? option.projectName.toUpperCase() : String(option.projectName).toUpperCase()) : ''}
                                          renderOption={(props, option) => {
                                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                                            const pNum = option?.projectNumber ? `P-${String(option.projectNumber).padStart(6, '0')}` : '';
                                            const pName = option?.projectName || '';
                                            const desc = option?.description || '';
                                            const parts = [pNum, cust, pName, desc].filter(Boolean);
                                            return <Box {...props}>{parts.join(' | ')}</Box>;
                                          }}
                                          renderInput={(params) => <TextField {...params} label="Project Name" />}
                                          onChange={(e, newValue) => handleChangeProject(newValue ? newValue : '')}
                                          inputValue={inputValueProject}
                                          onInputChange={(event, newInputValue) => {
                                            setInputValueProject(newInputValue);
                                          }}
                                          filterOptions={(options, { inputValue }) => {
                                            const lower = (inputValue || '').trim().toLowerCase();
                                            if (!lower) return options;
                                            return options.filter((option) => {
                                              if (!option) return false;
                                              const cust = (option.customerName?.customerName || (typeof option.customerName === 'string' ? option.customerName : '') || '').toLowerCase();
                                              const pName = (option.projectName || '').toLowerCase();
                                              const desc = (option.description || '').toLowerCase();
                                              const pNum = option.projectNumber ? `p-${String(option.projectNumber).padStart(6, '0')}`.toLowerCase() : '';
                                              const pNumRaw = String(option.projectNumber || '');
                                              return cust.includes(lower) || pName.includes(lower) || desc.includes(lower) || pNum.includes(lower) || pNumRaw.includes(lower);
                                            });
                                          }}
                                          sx={{ width: '100%', backgroundColor: 'white' }}
                                        />
                                    }
                                  </div>

                              }
                            </Grid> : null
                        }
                        {
                          reason1 === "Maintenance" ?
                            <Grid item xs={12}>
                              {
                                accountNameInfo.name !== "" ?
                                  <div style={{ display: 'flex', gap: '75px' }}>
                                    <TextField
                                      label='Maintenance'
                                      value={accountNameInfo.name}
                                      sx={{ width: '100%', backgroundColor: 'white' }}
                                    />
                                    <BlackTooltip title="Clear" placement='right'>
                                      <IconButton onClick={handleClearAccountName} style={{ position: 'relative', float: 'right' }}>
                                        <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                      </IconButton>
                                    </BlackTooltip>
                                  </div>
                                  :
                                  <div>
                                    <Autocomplete
                                      options={maintenance}
                                      getOptionLabel={(option) => `M-${String(option?.serviceNumber || 0).padStart(6, '0')} - ${option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || ''}`}
                                      renderOption={(props, option) => {
                                        const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                                        const sNum = `M-${String(option?.serviceNumber || 0).padStart(6, '0')}`;
                                        const desc = option?.itemDescriptionInfo || option?.model || '';
                                        const parts = [cust, sNum, desc].filter(Boolean);
                                        return <Box {...props}>{parts.join(' | ')}</Box>;
                                      }}
                                      onChange={(e, newValue) => handleChangeMaintenance(newValue ? newValue : '')}
                                      inputValue={inputValueMaintenance}
                                      onInputChange={(event, newInputValue) => {
                                        setInputValueMaintenance(newInputValue);
                                      }}
                                      filterOptions={(options, { inputValue }) => {
                                        return options.filter(
                                          (option) =>
                                            (option.customerName?.customerName && option.customerName.customerName.toLowerCase().includes(inputValue.toLowerCase())) ||
                                            (`M-${String(option.serviceNumber || 0).padStart(6, '0')}`).toLowerCase().includes(inputValue.toLowerCase()) ||
                                            (option.model && option.model.toLowerCase().includes(inputValue.toLowerCase())) ||
                                            (option.itemDescriptionInfo && option.itemDescriptionInfo.toLowerCase().includes(inputValue.toLowerCase()))
                                        );
                                      }}
                                      renderInput={(params) => <TextField {...params} label="Maintenance Order" />}
                                      sx={{ width: '100%', backgroundColor: 'white' }}
                                    />
                                  </div>
                              }
                            </Grid> : null
                        }
                        <Grid item xs={12}>
                          <div>
                            <Grid container>
                              <Grid item xs={11}>
                                <table className='tableInfo10'>
                                  <thead>
                                    <tr>
                                      <th>#</th>
                                      <th>Employee Name</th>
                                      <th>Amount FC</th>
                                      <th>Rate</th>
                                      <th>Total</th>
                                      <th>Action</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {
                                      employeeName ?
                                        (Array.isArray(employeeName) ? employeeName : []).map((row, i) => {
                                          const isDualRow = isDualCurrencyEmployee(row, employee);
                                          return (
                                          <tr key={row.idInfo}>
                                            <td><DragIndicatorRounded /></td>
                                            <td style={{ height: '100px' }} >
                                              {
                                                row.employee !== '' ? (
                                                  (
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                      <div >
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                          <Typography sx={{ fontSize: '20px', fontWeight: 'bold' }}>{row.employee ? row.employee : ''}</Typography>
                                                          {isDualRow && (
                                                            <Chip
                                                              size="small"
                                                              label="Dual-Currency (FC / USD)"
                                                              sx={{ bgcolor: '#dcfce7', color: '#166534', fontWeight: 700, fontSize: '11px', height: '22px' }}
                                                            />
                                                          )}
                                                        </div>
                                                        <TextField
                                                          name='description' id='description'
                                                          value={row.description}
                                                          multiline
                                                          rows={3}
                                                          placeholder='Description'
                                                          onChange={(e) => handleChangeEmployee(e, i)}
                                                          size="small"
                                                          disabled={user.data.role === 'User'}
                                                          sx={{ width: '440px', backgroundColor: 'white', fontSize: 12 }}
                                                        />
                                                      </div>
                                                      <div>
                                                        <BlackTooltip title="Clear" placement='top'>

                                                          <IconButton onClick={() => handleShowAutocomplete(row.idInfo)} style={{ position: 'relative', float: 'right' }}>
                                                            <RemoveCircleOutline style={{ color: '#202a5a' }} />

                                                          </IconButton>
                                                        </BlackTooltip>
                                                      </div>
                                                    </div>)
                                                ) : (
                                                  <div style={{ display: 'flex', alignItems: 'center' }}>
                                                    <Autocomplete
                                                      disableClearable
                                                      options={filterEmployee}
                                                      getOptionLabel={(option) => option.employeeName.toUpperCase()}
                                                      renderOption={(props, option) => (<Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>{option.employeeName.toUpperCase()}</Box>)}
                                                      renderInput={(params) =>
                                                        <TextField multiline
                                                          rows={4} {...params} required
                                                        />}
                                                      onChange={(e, newValue) => handleChange(row.idInfo, newValue)}
                                                      size="small"
                                                      sx={{ width: '470px', backgroundColor: 'white' }}
                                                    />
                                                  </div>
                                                )
                                              }
                                            </td>
                                            <td>
                                              <TextField
                                                name='amount' id='amount'
                                                value={row.amount}
                                                onChange={(e) => handleChangeEmployee(e, i)}
                                                size="small"
                                                sx={{ width: '100px', backgroundColor: 'white' }}
                                              />
                                            </td>
                                            <td>
                                              <TextField
                                                disabled
                                                name='rate' id='rate'
                                                value={row.rate || rate}
                                                onChange={(e) => handleChangeEmployee(e, i)}
                                                size="small"
                                                sx={{ width: '100px', backgroundColor: 'white' }}
                                              />
                                            </td>
                                            <td>
                                              <TextField
                                                disabled={!isDualRow}
                                                name='total' id='total'
                                                type={isDualRow ? 'number' : 'text'}
                                                value={row.total}
                                                onChange={(e) => handleChangeEmployee(e, i)}
                                                size="small"
                                                placeholder={isDualRow ? 'USD $' : ''}
                                                sx={{ width: '100px', backgroundColor: isDualRow ? '#f0fdf4' : 'white' }}
                                              />
                                            </td>
                                            <td hidden id='amountTotalInvoice1'>{row.amount}</td>
                                            <td hidden id='amountTotalInvoice'>{row.total}</td>
                                            <td>
                                              <LightTooltip title="Delete" sx={{}}>
                                                <IconButton onClick={() => deleteItem(row.idInfo)} >
                                                  <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                </IconButton>
                                              </LightTooltip>
                                            </td>
                                          </tr>
                                        );
                                        })
                                        : ''
                                    }
                                    <tr>
                                      <td colSpan={2} style={{ textAlign: 'center' }}>
                                        Total
                                      </td>
                                      <td>
                                        <TextField
                                          id='amount'
                                          name='amount'
                                          type='number'
                                          label='Total FC'
                                          InputLabelProps={{ shrink: true }}
                                          size="small"
                                          value={amount}
                                          sx={{ width: '200px', backgroundColor: 'white' }}
                                        />
                                      </td>
                                      <td style={{ textAlign: 'center' }}>
                                        -
                                      </td>
                                      <td>
                                        <TextField
                                          id='total'
                                          name='total'
                                          type='number'
                                          label='Total $'
                                          InputLabelProps={{ shrink: true }}
                                          size="small"
                                          value={total}
                                          sx={{ width: '200px', backgroundColor: 'white' }}
                                        />
                                      </td>
                                    </tr>
                                    <tr>
                                      <td colSpan={2} style={{ textAlign: 'center' }}>
                                        VAT (16%)
                                      </td>
                                      <td>
                                        <Checkbox checked={CheckTvA} disabled />
                                      </td>
                                      <td style={{ textAlign: 'center' }}>
                                        -
                                      </td>
                                      <td>
                                        <TextField
                                          disabled
                                          label='Tax $'
                                          InputLabelProps={{ shrink: true }}
                                          size="small"
                                          value={tax.toFixed(2)}
                                          sx={{ width: '200px', backgroundColor: 'white' }}
                                        />
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </Grid>
                              <Grid item xs={1}>
                                <div style={{ position: 'fixed', zIndex: '1' }}>
                                  <BlackTooltip title="Add" placement="bottom">
                                    <IconButton onClick={addItem} >
                                      <Add className='btn1' style={{ fontSize: '40px' }} />
                                    </IconButton>
                                  </BlackTooltip>
                                </div>

                              </Grid>
                            </Grid>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                            <FormControlLabel control={<Checkbox checked={CheckTvA} onChange={(e) => setCheckTvA(e.target.checked)} />} label="TVA (16%)" />
                          </div>

                        </Grid>
                      </>
                      : (
                        <>
                          {
                            accountName === 'Project' ? (
                              <Grid item xs={12}>
                                {
                                  accountNameInfo ?
                                    <div>
                                      {
                                        accountNameInfo.name !== "" ?
                                          <div style={{ display: 'flex', gap: '75px' }}>
                                            <TextField
                                              label='Project'
                                              value={accountNameInfo.name ? accountNameInfo.name : ''}
                                              sx={{ width: '100%', backgroundColor: 'white' }}
                                            />
                                            <BlackTooltip title="Clear" placement='right'>
                                              <IconButton onClick={handleClearAccountName} style={{ position: 'relative', float: 'right' }}>
                                                <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                              </IconButton>
                                            </BlackTooltip>
                                          </div>
                                          :
                                          <div>
                                            {
                                              user.data.role === 'CEO' ?
                                                (<Autocomplete
                                                  options={project}
                                                  getOptionLabel={(option) => option?.projectName ? (typeof option.projectName === 'string' ? option.projectName.toUpperCase() : String(option.projectName).toUpperCase()) : ''}
                                                  renderOption={(props, option) => {
                                                    const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                                                    const pNum = option?.projectNumber ? `P-${String(option.projectNumber).padStart(6, '0')}` : '';
                                                    const pName = option?.projectName || '';
                                                    const desc = option?.description || '';
                                                    const parts = [pNum, cust, pName, desc].filter(Boolean);
                                                    return <Box {...props}>{parts.join(' | ')}</Box>;
                                                  }}
                                                  onChange={(e, newValue) => handleChangeProject(newValue ? newValue : '')}
                                                  inputValue={inputValueProject}
                                                  onInputChange={(event, newInputValue) => {
                                                    setInputValueProject(newInputValue);
                                                  }}
                                                  filterOptions={(options, { inputValue }) => {
                                                    const lower = (inputValue || '').trim().toLowerCase();
                                                    if (!lower) return options;
                                                    return options.filter((option) => {
                                                      if (!option) return false;
                                                      const cust = (option.customerName?.customerName || (typeof option.customerName === 'string' ? option.customerName : '') || '').toLowerCase();
                                                      const pName = (option.projectName || '').toLowerCase();
                                                      const desc = (option.description || '').toLowerCase();
                                                      const pNum = option.projectNumber ? `p-${String(option.projectNumber).padStart(6, '0')}`.toLowerCase() : '';
                                                      const pNumRaw = String(option.projectNumber || '');
                                                      return cust.includes(lower) || pName.includes(lower) || desc.includes(lower) || pNum.includes(lower) || pNumRaw.includes(lower);
                                                    });
                                                  }}
                                                  renderInput={(params) => <TextField {...params} label="Project Name" />}
                                                  sx={{ width: '100%', backgroundColor: 'white' }}
                                                />)
                                                : (<Autocomplete
                                                   options={project2}
                                                   getOptionLabel={(option) => option?.projectName ? (typeof option.projectName === 'string' ? option.projectName.toUpperCase() : String(option.projectName).toUpperCase()) : ''}
                                                   renderOption={(props, option) => {
                                                     const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                                                     const pNum = option?.projectNumber ? `P-${String(option.projectNumber).padStart(6, '0')}` : '';
                                                     const pName = option?.projectName || '';
                                                     const desc = option?.description || '';
                                                     const parts = [pNum, cust, pName, desc].filter(Boolean);
                                                     return <Box {...props}>{parts.join(' | ')}</Box>;
                                                   }}
                                                   renderInput={(params) => <TextField {...params} label="Project Name" />}
                                                   onChange={(e, newValue) => handleChangeProject(newValue ? newValue : '')}
                                                   inputValue={inputValueProject}
                                                   onInputChange={(event, newInputValue) => {
                                                     setInputValueProject(newInputValue);
                                                   }}
                                                   filterOptions={(options, { inputValue }) => {
                                                     const lower = (inputValue || '').trim().toLowerCase();
                                                     if (!lower) return options;
                                                     return options.filter((option) => {
                                                       if (!option) return false;
                                                       const cust = (option.customerName?.customerName || (typeof option.customerName === 'string' ? option.customerName : '') || '').toLowerCase();
                                                       const pName = (option.projectName || '').toLowerCase();
                                                       const desc = (option.description || '').toLowerCase();
                                                       const pNum = option.projectNumber ? `p-${String(option.projectNumber).padStart(6, '0')}`.toLowerCase() : '';
                                                       const pNumRaw = String(option.projectNumber || '');
                                                       return cust.includes(lower) || pName.includes(lower) || desc.includes(lower) || pNum.includes(lower) || pNumRaw.includes(lower);
                                                     });
                                                   }}
                                                   sx={{ width: '100%', backgroundColor: 'white' }}
                                                 />)
                                            }
                                          </div>
                                      }
                                    </div>
                                    : ''
                                }
                              </Grid>
                            ) : null
                          }
                          {
                            accountName === 'Maintenance' ? (
                              <Grid item xs={12}>
                                {
                                  accountNameInfo ?
                                    <div>
                                      {
                                        accountNameInfo.name !== "" ?
                                          <div style={{ display: 'flex', gap: '75px' }}>
                                            <TextField
                                              label='Maintenance'
                                              value={accountNameInfo.name ? accountNameInfo.name : ''}
                                              sx={{ width: '100%', backgroundColor: 'white' }}
                                            />
                                            <BlackTooltip title="Clear" placement='right'>
                                              <IconButton onClick={handleClearAccountName} style={{ position: 'relative', float: 'right' }}>
                                                <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                              </IconButton>
                                            </BlackTooltip>
                                          </div>
                                          :
                                          <div>
                                            <Autocomplete
                                              options={maintenance}
                                              getOptionLabel={(option) => `M-${String(option.serviceNumber || 0).padStart(6, '0')} - ${option.customerName?.customerName || ''}`}
                                              renderOption={(props, option) => (
                                                <Box {...props}>
                                                  {option.customerName?.customerName} | M-{String(option.serviceNumber || 0).padStart(6, '0')} | {option.itemDescriptionInfo || option.model || ''}
                                                </Box>
                                              )}
                                              onChange={(e, newValue) => handleChangeMaintenance(newValue ? newValue : '')}
                                              inputValue={inputValueMaintenance}
                                              onInputChange={(event, newInputValue) => {
                                                setInputValueMaintenance(newInputValue);
                                              }}
                                              filterOptions={(options, { inputValue }) => {
                                                return options.filter(
                                                  (option) =>
                                                    (option.customerName?.customerName && option.customerName.customerName.toLowerCase().includes(inputValue.toLowerCase())) ||
                                                    (`M-${String(option.serviceNumber || 0).padStart(6, '0')}`).toLowerCase().includes(inputValue.toLowerCase()) ||
                                                    (option.model && option.model.toLowerCase().includes(inputValue.toLowerCase())) ||
                                                    (option.itemDescriptionInfo && option.itemDescriptionInfo.toLowerCase().includes(inputValue.toLowerCase()))
                                                );
                                              }}
                                              renderInput={(params) => <TextField {...params} label="Maintenance Order" />}
                                              sx={{ width: '100%', backgroundColor: 'white' }}
                                            />
                                          </div>
                                      }
                                    </div>
                                    : ''
                                }
                              </Grid>
                            ) : null
                          }
                          <Grid item xs={12}>
                            <SmartTextInput
                              name='description'
                              id='description'
                              label='Expense Description'
                              value={description}
                              multiline
                              maxRows={5}
                              onChange={(val) => setDescription(val)}
                              sx={{ width: '100%', backgroundColor: 'white' }}
                              mode='upper'
                            />
                          </Grid>
                          <Grid item xs={3}>
                            <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                              <InputLabel htmlFor='amount'>Amount</InputLabel>
                              <OutlinedInput
                                required
                                id='amount'
                                name='amount'
                                type='number'
                                label='Amount'
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                startAdornment={<InputAdornment position='start'>Fc</InputAdornment>}
                              />
                            </FormControl>
                          </Grid>
                          <Grid item xs={3}>
                            <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                              <InputLabel htmlFor='rate'>Rate</InputLabel>
                              <OutlinedInput
                                id='rate'
                                name='rate'
                                type='number'
                                label='Rate'
                                value={rate}
                                startAdornment={<InputAdornment position='start'><CurrencyExchange /></InputAdornment>}
                              />
                            </FormControl>
                          </Grid>
                          <Grid item xs={3}>
                            <FormControl sx={{ width: '100%', backgroundColor: 'white' }} >
                              <InputLabel htmlFor='total'>Total</InputLabel>
                              <OutlinedInput
                                id='total'
                                name='total'
                                type='number'
                                label='Total'
                                value={total}
                                onChange={(e) => setTotal(e.target.value)}
                                startAdornment={<InputAdornment position='start'><MonetizationOn /></InputAdornment>}
                              />
                            </FormControl>
                          </Grid>
                          <Grid item xs={3} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FormControlLabel control={<Checkbox checked={CheckTvA} onChange={(e) => setCheckTvA(e.target.checked)} />} label="TVA (16%)" />
                          </Grid>
                        </>
                      )
                  }
                  <Grid item xs={12}>
                    <BankAccountFeeSelector
                      direction="withdrawal"
                      allowCashDefault={true}
                      label="Paid From Account (Optional - defaults to Physical Cash Box)"
                      grossUSD={parseFloat(amount || 0) === 0 ? parseFloat(total || 0) : 0}
                      grossFC={parseFloat(amount || 0)}
                      selectedAccountId={paidFromMeta.bankAccountId}
                      selectedAccountName={paidFromMeta.bankAccountName}
                      bankFeeUSD={paidFromMeta.bankFeeUSD}
                      bankFeeFC={paidFromMeta.bankFeeFC}
                      onChange={setPaidFromMeta}
                    />
                  </Grid>
                  {isAutoBankFee && (
                    <Grid item xs={12}>
                      <Alert severity="warning">
                        <strong>Auto-Posted BANK FEES Expense (Read-Only):</strong> This record is managed automatically by{' '}
                        <strong>{sourceRef?.number || sourceRef?.type || 'its source transaction'}</strong>. Edit or delete the source transaction instead to keep bank balances reconciled.
                      </Alert>
                    </Grid>
                  )}
                  {!isAutoBankFee && filterCash === 'Close' && (
                    <Grid item xs={12}>
                      <Alert severity="info">
                        <strong>Cash Day Closed:</strong> Daily Cash for {dayjs(expenseDate).format('DD/MM/YYYY')} is closed (<code>Close</code>). Editing expenses on a closed day is locked.
                      </Alert>
                    </Grid>
                  )}
                  {!isAutoBankFee && filterCash !== 'Close' && (
                    <Grid item xs={12}>
                      <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button>
                    </Grid>
                  )}
                </Grid>
              </form>
            </div>
          </Container>
        </Box>
      </Box>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openBack}
        onClose={handleCloseBack}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseBack} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <Grid container sx={{ alignItems: 'center', padding: '15px' }} spacing={2}>
            <Grid item xs={12} sx={{ textAlign: 'center' }}>
              <Typography>Do you want to stop updating daily expense ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop updating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/DailyExpenses')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
            </Grid>
            <Grid item xs={6}>
              <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{ width: '100%' }}>No</button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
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
      <Modal disableEnforceFocus disableRestoreFocus
        open={open2}
        onClose={handleCloseUpdateReason}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseUpdateReason} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Reason Of Updating
          </Typography>
          <form onSubmit={handleSubmit}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id='reason'
                  name='reason'
                  multiline
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  label='Comments'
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

export default DailyExpenseUpdate
