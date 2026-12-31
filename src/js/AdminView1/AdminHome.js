import React, { useEffect, useState } from 'react'
import './view.css'
import SidebarDash from '../component/SidebarDash'
import ProductionQuantityLimitsIcon from '@mui/icons-material/ProductionQuantityLimits';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import { IconButton, Paper, TextField, Typography, styled, Backdrop, Modal, Box, Grid, Card, CardContent, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { ENDPOINT_URL } from '../apiConfig';
import useCurrencyConfig from '../hooks/useCurrencyConfig';
import Loader from '../component/Loader';
import { useNavigate, NavLink } from 'react-router-dom';
import { isNativeMobile, useIsMobile } from '../utils/isMobile';
import MobileDashboard from '../component/MobileDashboard';
import Logout from '../component/NetworkLogoutIcon';
import { AccountBalance, AddCard, BackHandOutlined, Close, GroupAdd, GroupOutlined, GroupRemove, MailOutline, NotificationAdd, Person2Sharp, PersonAddDisabled, PriceChange, Receipt, Sell, ShoppingBagOutlined, ShoppingCart, Square, Storefront } from '@mui/icons-material';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import {
  LineChart, LinePlot,
  MarkPlot,
  lineElementClasses,
  markElementClasses,
} from '@mui/x-charts/LineChart';
import { PieChart } from '@mui/x-charts/PieChart';
import MonetizationOn from '@mui/icons-material/MonetizationOn';
import Store from '@mui/icons-material/Store';
import Payment from '@mui/icons-material/Payment';
import { DataGrid } from '@mui/x-data-grid';
import dayjs from 'dayjs';
import { Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineSeparator, timelineItemClasses } from '@mui/lab';
import { axisClasses } from '@mui/x-charts';
import Visibility from '@mui/icons-material/Visibility';
import RevenueExpensesAll from './PageView/DashboardInfo/RevenueExpensesAll';
import PaymentReportInf from './PageView/DashboardInfo/PaymentReportInf';
import DailyExpensesReportInfo from './PageView/DashboardInfo/DailyExpensesReportInfo';
import ItemPurchaseReportInfo from './PageView/DashboardInfo/ItemPurchaseReportInfo';
import PayRollReportInfo from './PageView/DashboardInfo/PayRollReportInfo';
import MaintenanceReportInfo from './PageView/DashboardInfo/MaintenanceReportInfo';
import ProjectReportInfo from './PageView/DashboardInfo/ProjectReportInfo';
import InvoiceReportInfo from './PageView/DashboardInfo/InvoiceReportInfo';
import ItemReportInfo from './PageView/DashboardInfo/ItemReportInfo';
import PosReportInvoice from './PageView/DashboardInfo/PosReportInvoice';
import VatAccountView from './PageView/DashboardInfo/VatAccountView';
import NotificationReportInfo from './PageView/DashboardInfo/NotificationReportInfo';
import DashboardAuditDrilldown from './PageView/DashboardInfo/DashboardAuditDrilldown';
import { handleUserLogout } from '../utils/authUtils';
import { notifyError } from '../utils/nonBlockingDialog';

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
import './Dashboard.css';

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
const pData1 = [2400, 1398, 9800, 3908, 4800, 3800, 4300];
const xLabels1 = [
  'Page A',
  'Page B',
  'Page C',
  'Page D',
  'Page E',
  'Page F',
  'Page G',
];

const uData = [4000, 3000, 2000, 2780, 1890, 2390, 3490];
const pData = [2400, 1398, 9800, 3908, 4800, 3800, 4300];
const xLabels = [
  'Page A',
  'Page B',
  'Page C',
  'Page D',
  'Page E',
  'Page F',
  'Page G',
];
function AdminHome() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { primary, rateLabels, formatSecondary } = useCurrencyConfig();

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

  // ── BACKUP BEFORE LOGOUT ────────────────────────────────────────
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupDone, setBackupDone] = useState(false);
  const [hasBackupAccess, setHasBackupAccess] = useState(false);
  const [backupProgress, setBackupProgress] = useState({ done: 0, total: 0, phase: '' });

  // Check backup access: GG = god mode, everyone else needs Grant Access
  useEffect(() => {
    const checkBackupAccess = async () => {
      try {
        // localStorage 'user' stores a plain userId string (not JSON)
        const userId = localStorage.getItem('user');
        if (!userId) return;

        // Get userName from Redux store (not localStorage)
        const userName = user?.data?.userName || '';

        // GG account always has backup access (God mode)
        if (userName === 'GG') {
          setHasBackupAccess(true);
          return;
        }

        // For all others: check Grant Access special permission
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const myAccess = res?.data?.data?.slice().reverse().find(
          a => a.userID === userId
        );

        if (myAccess) {
          setHasBackupAccess(myAccess.backupVisibility === true);
        } else {
          setHasBackupAccess(false);
        }
      } catch (e) {
        console.log('Backup access check error:', e.message);
      }
    };
    if (user?.data?.userName) {
      checkBackupAccess();
    }
  }, [user?.data?.userName]);

  const doLogout = () => {
    handleUserLogout(dispatch, navigate, user?.data);
  };

  const handleLogout = () => {
    if (hasBackupAccess) {
      setBackupDone(false);
      setBackupDialogOpen(true);
    } else {
      doLogout();
    }
  };

  const handleDownloadBackup = async () => {
    setBackupLoading(true);
    setBackupProgress({ done: 0, total: 0, phase: 'Connecting...' });
    const encoder = new TextEncoder();
    try {
      const BASE = `${ENDPOINT_URL}/backup-export`;

      // Step 1: Get collection list (fast — no data)
      const listRes = await axios.get(BASE, { timeout: 30000 });
      const { collections, exportedAt } = listRes.data;
      setBackupProgress({ done: 0, total: collections.length, phase: 'Downloading...' });

      // Step 2: Fetch collections with controlled concurrency (4 at a time) to prevent ERR_INSUFFICIENT_RESOURCES
      let doneCount = 0;
      const results = new Array(collections.length);
      let nextIdx = 0;
      const CONCURRENCY = 4;
      const worker = async () => {
        while (nextIdx < collections.length) {
          const i = nextIdx++;
          const colName = collections[i];
          const r = await axios.get(`${BASE}?col=${encodeURIComponent(colName)}`, { timeout: 180000 });
          doneCount++;
          setBackupProgress(p => ({ ...p, done: doneCount }));
          results[i] = { colName, docs: r.data.data || [] };
        }
      };
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, collections.length) }, worker));

      // Step 3: Build JSON as Blob byte-chunks (avoids V8 string length limit)
      setBackupProgress({ done: collections.length, total: collections.length, phase: 'Building file...' });
      const chunks = [];
      chunks.push(encoder.encode(
        `{"exportedAt":"${exportedAt}","database":"globalgatedb","totalCollections":${collections.length},"data":{`
      ));
      let firstCol = true;
      for (const { colName, docs } of results) {
        if (!firstCol) chunks.push(encoder.encode(','));
        firstCol = false;
        chunks.push(encoder.encode(`"${colName}":`));
        chunks.push(encoder.encode(JSON.stringify(docs)));
      }
      chunks.push(encoder.encode('}}'));

      // Step 4: Create Blob and trigger download
      const blob = new Blob(chunks, { type: 'application/json' });
      const url  = URL.createObjectURL(blob);
      const now  = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const a = document.createElement('a');
      a.href     = url;
      a.download = `GlobalGate_Backup_${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);

      setBackupDone(true);
      setBackupLoading(false);
      setTimeout(() => { doLogout(); }, 2000);

    } catch (err) {
      setBackupLoading(false);
      setBackupProgress({ done: 0, total: 0, phase: '' });
      const serverMsg = err?.response?.data?.error || err.message;
      notifyError('Backup failed: ' + serverMsg);
    }
  };
  // ────────────────────────────────────────────────────────────────
  const [payment1, setPayment] = useState([]);
  const [payRoll, setPayRoll] = useState([]);
  const [itemPurchaseInfo, setItemPurchase] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [item, setItem] = useState([]);
  const [category, setCategory] = useState([]);
  const [invoice, setInvoice] = useState([]);
  const [allInvoices, setAllInvoices] = useState([]);
  const [posInvoice, setPosInvoice] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [relatedMaintenance, setRelatedMaintenance] = useState([]);
  const [employee, setEmployee] = useState([]);
  const [employeeAttendance, setAttendance] = useState([]);
  const [notification, setNotification] = useState([]);
  const [purchase, setPurchase] = useState([]);
  const [project, setProject] = useState([]);
  const [customer, setCustomer] = useState([]);
  const [customer1, setCustomer1] = useState([]);
  const [itemsValue, setItemValue] = useState([]);
  const [purchaseOrder, setPurchaseOrder] = useState([]);
  const [systemRate, setSystemRate] = useState(() => {
    try {
      const local = localStorage.getItem('Rate');
      if (local) {
        const rateData = JSON.parse(local);
        const selectedBranch = localStorage.getItem('selectedBranch') || 'HQ';
        const branchRate = rateData.find(r => r.branchId === selectedBranch) || rateData.find(r => r.branchId === 'HQ') || rateData[0];
        const fetchedRate = branchRate?.rate || rateData[0]?.rate;
        if (fetchedRate != null && fetchedRate !== 0) return parseFloat(fetchedRate);
      }
    } catch (e) {}
    return '...'; // Show loading dots instead of 1 so it doesn't flash falsely
  });
  const [date, setDate] = useState(() => {
    const date1 = new Date()
    return date1
  });
  const [periodMode, setPeriodMode] = useState('yearly'); // 'yearly' | 'monthly'
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(() => dayjs().month());
  const [periodPickerOpen, setPeriodPickerOpen] = useState(false);
  const [periodPickerYear, setPeriodPickerYear] = useState(() => dayjs().year());
  const [financialSummary, setFinancialSummary] = useState(null);
  const [chartTab, setChartTab] = useState('pnl'); // 'pnl' | 'cashflow'
  const [auditMetric, setAuditMetric] = useState('netRevenue');
  const [auditMonth, setAuditMonth] = useState('');
  const [focusPosRecord, setFocusPosRecord] = useState(null);
  const [opsScope, setOpsScope] = useState('year'); // 'year' | 'all'
  const mainChartContainerRef = React.useRef(null);
  const [mainChartWidth, setMainChartWidth] = useState(740);

  useEffect(() => {
    const el = mainChartContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        if (w > 320) setMainChartWidth(w);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      // Use cachedGet so repeated dashboard visits reuse cached data instead of re-downloading
      const safeGet = (url) => cachedGet(url).catch(err => {
        console.error(`Error fetching ${url}:`, err);
        return { data: { data: [] } };
      });

      if (!user.data.role) return;


        
        const fetchRateWithRetry = async (retries = 3) => {
          for (let i = 0; i < retries; i++) {
            try {
              const res = await cachedGet(`${ENDPOINT_URL}/rate`);
              if (res.data && res.data.data && res.data.data.length > 0) {
                return res.data.data;
              }
            } catch (err) {
              await new Promise(r => setTimeout(r, 1000));
            }
          }
          return null;
        };

        fetchRateWithRetry().then(apiRateData => {
          let rateData = apiRateData;
          if (!rateData || rateData.length === 0) {
            try {
              const local = localStorage.getItem('Rate');
              if (local) rateData = JSON.parse(local);
            } catch(e) {}
          }
          if (rateData && rateData.length > 0) {
            const selectedBranch = localStorage.getItem('selectedBranch') || 'HQ';
            const branchRate = rateData.find(r => r.branchId === selectedBranch) || rateData.find(r => r.branchId === 'HQ') || rateData[0];
            const fetchedRate = branchRate?.rate || rateData[0]?.rate;
            setSystemRate(fetchedRate != null && fetchedRate !== 0 ? parseFloat(fetchedRate) : 1);
          }
        });

      if (user.data.role !== 'CEO') {
        try {
          const [resEmployee, resAttendance] = await Promise.all([
            cachedGet(`${ENDPOINT_URL}/employee`),
            cachedGet(`${ENDPOINT_URL}/employeeattendance`)
          ]);
          setEmployee([...(resEmployee.data?.data || [])].reverse());
          const todayISO = dayjs().format('YYYY-MM-DD');
          setAttendance(resAttendance.data?.data?.filter((row) => dayjs(row.timeIn).format('YYYY-MM-DD') === todayISO && (row.observation === 'P' || row.observation === 'S' || row.observation === 'A' || row.observation === 'H')));
          return;
        } catch (error) {
          console.error('Error fetching non-CEO data:', error);
          return;
        }
      }

      try {
        const targetYear = dayjs(date).format('YYYY');
        const activeBranch = localStorage.getItem('selectedBranch') || 'HQ';
        cachedGet(`${ENDPOINT_URL}/dashboard/financial-summary?year=${encodeURIComponent(targetYear)}&branchId=${encodeURIComponent(activeBranch)}`)
          .then(resFin => {
            if (resFin?.data?.data) {
              setFinancialSummary(resFin.data.data);
            }
          })
          .catch(err => console.error('Error fetching dashboard financial summary:', err));

        safeGet(`${ENDPOINT_URL}/customer`).then(resCustomer => {
          const mappedCustomers = resCustomer.data.data.map(item => ({
            ...item,
            id: item._id,
            Customer: item.Customer || item.customerName || item.customerFullName || item.companyName || 'No Customer Name'
          }));
          setCustomer(mappedCustomers.filter(row => parseFloat(row.credit || 0) > 0));
          setCustomer1(mappedCustomers);
        });

        safeGet(`${ENDPOINT_URL}/expense?summary=true`).then(resExpenses => {
          setExpenses(resExpenses.data?.data?.filter(row => dayjs(row.expenseDate).format('YYYY') === dayjs(date).format('YYYY')).map(row => ({
            ...row,
            expenseNumber: row.expenseNumber.toString().padStart(6, '0')
          })));
        });

        safeGet(`${ENDPOINT_URL}/itemPurchase?summary=true`).then(resItemPurchase => {
          setItemPurchase(resItemPurchase.data?.data?.filter(row => dayjs(row.itemPurchaseDate).format('YYYY') === dayjs(date).format('YYYY')).map(row => ({
            ...row,
            itemPurchaseNumber: row.itemPurchaseNumber.toString().padStart(6, '0')
          })));
        });

        safeGet(`${ENDPOINT_URL}/payRoll`).then(resPayRoll => {
          setPayRoll(resPayRoll.data?.data?.filter(row => dayjs(row.month).format('YYYY') === dayjs(date).format('YYYY')).map(row => ({
            ...row,
            payNumber: (row.payNumber || "").toString().padStart(6, '0')
          })));
        });

        safeGet(`${ENDPOINT_URL}/payment`).then(resPayment => {
          setPayment(resPayment.data?.data?.filter(row => dayjs(row.paymentDate).format('YYYY') === dayjs(date).format('YYYY')));
        });


        safeGet(`${ENDPOINT_URL}/pos?summary=true`).then(resPosInvoice => {
          setPosInvoice(resPosInvoice.data?.data?.filter(row => String(row.status || '').toLowerCase() === 'paid').map(row => ({
            ...row,
            id: row._id,
            factureNumber: 'S-' + (row.factureNumber || "").toString().padStart(6, '0'),
            dateField: dayjs(row.invoiceDate).format('DD/MM/YYYY'),
            infoSell: Math.round(((row.TotalAmountPaid - (row.tax || 0)) / (row.rate || (!isNaN(systemRate) ? systemRate : 1))) * 100) / 100,
            infoCost: ((row.items || []).reduce((sum, ITem) => sum + ((ITem?.itemQty || 0) * (ITem?.itemCost || 0)), 0)) / (row.rate || (!isNaN(systemRate) ? systemRate : 1))
          })).reverse());
        });

        safeGet(`${ENDPOINT_URL}/item`).then(resItem => {
          const ItemInfo = (resItem?.data?.data || []).map(item => ({
            ...item,
            id: item._id,
            ItemNumber: item.itemUpc?.newCode 
              ? `${item.itemUpc.newCode}-${(item.itemUpc.itemNumber ?? '').toString().padStart(6, '0')}`
              : (item.itemCode || item.code || item.ItemNumber || '')
          }));
          setItem(ItemInfo.reverse());
        });

        safeGet(`${ENDPOINT_URL}/itemCode`).then(resCode => {
          setCategory(resCode.data.data);
        });

        Promise.all([
          safeGet(`${ENDPOINT_URL}/invoice?summary=true`),
          safeGet(`${ENDPOINT_URL}/purchase?summary=true`)
        ]).then(([resInvoice, resPurchase]) => {
          const rawInvoicesList = resInvoice?.data?.data || [];
          const invoiceByRef2 = new Map();
          for (const inv of rawInvoicesList) {
            if (inv && inv.ReferenceName2 && !invoiceByRef2.has(String(inv.ReferenceName2))) {
              invoiceByRef2.set(String(inv.ReferenceName2), inv);
            }
          }
          const processedInvoices = rawInvoicesList.map(row => ({
            ...row,
            id: row._id,
            invoiceNumber: 'INV-' + (row.invoiceNumber || "").toString().padStart(6, '0'),
            dateField: dayjs(row.invoiceDate).format('DD/MM/YYYY'),
            infoSell: row.totalInvoice,
            infoCost: (row.items || []).reduce((sum, ITem) => sum + ((ITem?.itemOut || 0) * (ITem?.itemCost || 0)), 0),
          })).reverse();
          setAllInvoices(processedInvoices);
          setInvoice(processedInvoices.filter(row => String(row.status || '').toLowerCase() === 'paid'));

          setPurchase((resPurchase?.data?.data || []).map(row => ({
            ...row,
            infoCost: (row.items || []).reduce((sum, ITem) => sum + ((ITem?.itemOut || 0) * (ITem?.itemCost || 0)), 0),
            RelatedInvoice: invoiceByRef2.get(String(row._id))
          })));
        });

        safeGet(`${ENDPOINT_URL}/maintenance?summary=true`).then(resMaintenance => {
          setMaintenance(resMaintenance.data?.data?.filter(row => String(row.status || '').toLowerCase() === 'close').map(row => ({
            ...row,
            id: row._id,
            maintenanceNumber: "M-" + (row.maintenanceNumber || row.serviceNumber || "").toString().padStart(6, '0'),
            dateField: dayjs(row.serviceDate).format('DD/MM/YYYY'),
            infoSell: (parseFloat(row.subTotal) || 0) || (row.items || []).reduce((sum, ITem) => sum + (parseFloat(ITem.itemAmount) || (parseFloat(ITem.itemQty || 0) * parseFloat(ITem.itemRate || 0)) || 0), 0),
            infoCost: (row.items || []).reduce((sum, ITem) => sum + ((parseFloat(ITem.itemOut !== undefined ? ITem.itemOut : (ITem.itemQty || 0)) * parseFloat(ITem.itemCost !== undefined ? ITem.itemCost : (ITem.costPrice || ITem.itemCostPrice || 0))) || 0), 0),
          })).reverse());
          setRelatedMaintenance(resMaintenance.data.data);
        });

        safeGet(`${ENDPOINT_URL}/projects`).then(resProject => {
          setProject(resProject.data?.data?.filter(row => String(row.status || '').toLowerCase() === 'completed').map(row => ({
            ...row,
            id: row._id,
            projectNumber: "P-" + (row.projectNumber || "").toString().padStart(6, '0'),
          })));
        });

        safeGet(`${ENDPOINT_URL}/employee`).then(resEmployee => {
          setEmployee(resEmployee.data.data.reverse());
        });

        safeGet(`${ENDPOINT_URL}/employeeattendance`).then(resAttendance => {
          const todayISO = dayjs().format('YYYY-MM-DD');
          setAttendance(resAttendance.data?.data?.filter(row => dayjs(row.timeIn).format('YYYY-MM-DD') === todayISO && (row.observation === 'P' || row.observation === 'S' || row.observation === 'A' || row.observation === 'H')));
        });

        safeGet(`${ENDPOINT_URL}/notification`).then(resNotification => {
          const todayISO = dayjs().format('YYYY-MM-DD');
          const todayList = (resNotification.data?.data || []).filter(row => 
            dayjs(row.dateNotification).format('YYYY-MM-DD') === todayISO
          );
          setNotification(todayList);
        });

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    fetchAll();
  }, [date, user.data.role, dispatch]);

  const fetchValue = async (scopeOverride) => {
    try {
      const effectiveScope = scopeOverride || opsScope;
      const activeBranch = localStorage.getItem('selectedBranch') || 'HQ';
      const yearPart = effectiveScope === 'year' ? `&year=${encodeURIComponent(dayjs(date).format('YYYY'))}` : '';
      const resItemOutItemReturn = await cachedGet(`${ENDPOINT_URL}/item-usage?branchId=${encodeURIComponent(activeBranch)}${yearPart}`);
      setItemValue((resItemOutItemReturn.data || []).map((item) => {
        const qty = Number(item.balanceQty) || 0;
        const sell = Number(item.Sell) || 0;
        const cost = Number(item.Cost) || 0;
        const totalRevenue = item.totalRevenue !== undefined ? Number(item.totalRevenue) : Math.round(qty * sell * 100) / 100;
        const totalCost = item.totalCost !== undefined ? Number(item.totalCost) : Math.round(qty * cost * 100) / 100;
        const netProfit = item.netProfit !== undefined ? Number(item.netProfit) : Math.round((totalRevenue - totalCost) * 100) / 100;
        const marginPct = item.marginPct !== undefined ? Number(item.marginPct) : (totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 10000) / 100 : 0);
        return {
          ...item,
          id: item.itemId,
          ItemNumber: item.itemUpc?.newCode
            ? `${item.itemUpc.newCode}-${String(item.itemUpc.itemNumber ?? '').padStart(6, '0')}`
            : (item.itemCode || item.code || item.ItemNumber || ''),
          balanceQty: qty,
          Sell: sell,
          Cost: cost,
          totalRevenue,
          totalCost,
          netProfit,
          marginPct
        };
      }));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (user?.data?.role === 'CEO') {
      fetchValue(opsScope);
    }
  }, [date, opsScope, user?.data?.role]);
  const payment = [];

  payment1.forEach(row => {
    payment.push({
      _id: row._id,
      paymentNumber: 'PAY-' + row.paymentNumber.toString().padStart(6, '0'),
      customerName: row.customerName,
      paymentDate: row.paymentDate,
      TotalAmount: row.TotalAmount,
      description: row.description,
      PaymentReceivedFC: row.PaymentReceivedFC,
      PaymentReceivedUSD: row.PaymentReceivedUSD,
      remaining: row.remaining,
      amount: row.amount,
      bankCharge: row.bankCharge,
      modes: row.modes,
      tax: row.tax || 0,
      status: row.status || 'Paid',
      transactionType: row.transactionType || 'Invoice',
      paymentMethod: row.paymentMethod || 'Bank Transfer'
    })
  })
  posInvoice.forEach(row => {
    payment.push({
      _id: row._id,
      paymentNumber: row.factureNumber,
      customerName: row.customerName,
      paymentDate: row.invoiceDate,
      TotalAmount: [],
      description: "Shop",
      PaymentReceivedFC: 0,
      PaymentReceivedUSD: 0,
      remaining: 0,
      amount: row.TotalAmountPaid / row.rate,
      bankCharge: 0,
      modes: "",
      tax: row.TaxUSd || 0,
      status: row.status || 'Paid',
      transactionType: 'POS',
      paymentMethod: row.totalPaymentMethod === "Cash" ? "Cash" : "POS"
    })
  })

  const itemPurchase = [];

  itemPurchaseInfo.forEach(row => {
    itemPurchase.push({
      _id: row._id,
      itemPurchaseNumber: 'IP-' + row.itemPurchaseNumber.toString().padStart(6, '0'),
      itemPurchaseDate: row.itemPurchaseDate,
      projectName: row.projectName,
      manufacturer: row.manufacturer,
      manufacturerNumber: row.manufacturerNumber,
      description: row.description,
      totalFC: row.totalFC,
      total: row.total,
      amount: row.totalUSD !== undefined ? row.totalUSD : row.total,
      payments: row.payments || [],
      status: row.status || 'Paid',
      tax: row.tax || 0
    })
  })



  const selectedYearStr = dayjs(date).format('YYYY');
  const matchesOpsYear = (rawDate) => {
    if (opsScope === 'all') return true;
    if (!rawDate) return false;
    return dayjs(rawDate).format('YYYY') === selectedYearStr;
  };

  const scopedMaintenance = (maintenance || []).filter((row) => matchesOpsYear(row.serviceDate));
  const scopedPosInvoice = (posInvoice || []).filter((row) => matchesOpsYear(row.invoiceDate));

  const projectWithAll = (project || []).map((row) => {
    const relatedExpenses = (expenses || []).filter((row2) => row2.accountNameInfo !== undefined ? row2.accountNameInfo?._id === row._id : null)
    const relatedPurchase = (purchase || []).filter((row3) => row3.projectName?._id === row._id || row3.projectName === row._id)
    return ({
      ...row,
      expenses: relatedExpenses,
      relatedPurchase,
      totalSell: (relatedPurchase || []).filter((item) => item.RelatedInvoice !== undefined).reduce((sum, item) => sum + (parseFloat(item.RelatedInvoice?.totalInvoice) || 0), 0),
      totalExpenses: (relatedExpenses || []).reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0),
      totalItemCost: (relatedPurchase || []).reduce((sum, item) => sum + (parseFloat(item.infoCost) || 0), 0)
    })
  }).filter((row) => {
    if (opsScope === 'all') return true;
    const pDate = row.visitDate || row.startDate || row.createdAt || row.relatedPurchase?.[0]?.RelatedInvoice?.invoiceDate;
    return matchesOpsYear(pDate);
  });
  const filterInvoice = (invoice || []).filter((row) =>
    !(purchase || []).some((Item) => Item._id === row.ReferenceName2) &&
    !(relatedMaintenance || []).some((Item2) => Item2.ReferenceName === row._id && Item2._id === row.ReferenceName) &&
    matchesOpsYear(row.invoiceDate)
  )

  const totalSellInvoice = filterInvoice.length > 0 ? filterInvoice.reduce((sum, item) => sum + (parseFloat(item.infoSell) || 0), 0) : 0
  const totalCostInvoice = filterInvoice.length > 0 ? filterInvoice.reduce((sum, item) => sum + (parseFloat(item.infoCost) || 0), 0) : 0
  const invoiceRevenue = totalSellInvoice - totalCostInvoice

  const totalPOSSellInvoice = scopedPosInvoice.length > 0 ? scopedPosInvoice.reduce((sum, item) => sum + (parseFloat(item.infoSell) || 0), 0) : 0
  const totalPOSCostInvoice = scopedPosInvoice.length > 0 ? scopedPosInvoice.reduce((sum, item) => sum + (parseFloat(item.infoCost) || 0), 0) : 0
  const invoicePOSRevenue = totalPOSSellInvoice - totalPOSCostInvoice

  const projectCostInfo = projectWithAll.length > 0 ? projectWithAll.reduce((acc, row) => { return acc + (row.relatedPurchase || []).reduce((sum, item) => sum + (parseFloat(item.infoCost) || 0), 0) }, 0) : 0
  const projectExpensesInfo = projectWithAll.length > 0 ? projectWithAll.reduce((acc, row) => { return acc + (row.expenses || []).reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0) }, 0) : 0
  const projectSellInfo = projectWithAll.length > 0 ? projectWithAll.reduce((acc, row) => { return acc + (row.relatedPurchase || []).filter((item) => item.RelatedInvoice !== undefined).reduce((sum, item) => sum + (parseFloat(item.RelatedInvoice?.totalInvoice) || 0), 0) }, 0) : 0
  const projectRevenue = projectSellInfo - (projectCostInfo + projectExpensesInfo)

  const totalMaintenanceRevenue = scopedMaintenance.length > 0 ? scopedMaintenance.reduce((sum, row) => sum + (parseFloat(row.infoSell) || 0), 0) : 0
  const totalMaintenanceCost = scopedMaintenance.length > 0 ? scopedMaintenance.reduce((sum, row) => sum + (parseFloat(row.infoCost) || 0), 0) : 0
  const totalMaintenanceLaborFees = scopedMaintenance.reduce((sum, row) => sum + (parseFloat(row.totalLaborFeesGenerale) || 0), 0)
  const totalMaintenanceOperatingGain = totalMaintenanceRevenue - totalMaintenanceCost - totalMaintenanceLaborFees


  const monthsOfYear = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  //Month Payment Start
  const TotalMonthPayment = payment ? payment.filter(item => {
    if (item.status === 'Voided') return false;
    
    // Business Rule: Advanced Payment (Credit) does not count as Cash In until applied to an invoice
    const isAdvancedPayment = (item.transactionType !== 'POS') && (item.TotalAmount?.length === 0 || !item.TotalAmount) && (parseFloat(item.remaining || item.credit || 0) > 0);
    if (isAdvancedPayment) return false;

    return dayjs(item.paymentDate).format('YYYY') === dayjs(date).format('YYYY');
  }).reduce((acc, item) => {
    const month = dayjs(item.paymentDate).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, amount: 0 }
    }
    
    // Business Rule: Use sum of applied amounts (TotalAmount) instead of gross amount (item.amount)
    // to ensure 'Credit' (unapplied balance) is not counted in Cash In.
    const appliedTotal = (Array.isArray(item.TotalAmount) && item.TotalAmount.length > 0) 
      ? item.TotalAmount.reduce((s, it) => s + parseFloat(it?.total || it?.amount || 0), 0)
      : parseFloat(item.amount || 0);

    const val = isFinite(appliedTotal) ? appliedTotal : 0;
    acc[month].amount += item.transactionType === 'Refund' ? -val : val;
    return acc;
  }, {}) : ''
  const newMonthArrayPayment = (Object.entries(TotalMonthPayment).map(([month, total]) => ({
    month: total.month, total: parseFloat((total.amount || 0).toFixed(2))
  })))
  const sortArrayByMonthPayment = newMonthArrayPayment.sort((a, b) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })


  //Month Payment End
  //Daily Expenses Start
  const TotalMonthDailyExpenses = expenses ? expenses.filter(item => dayjs(item.expenseDate).format('YYYY') === dayjs(date).format('YYYY')).reduce((acc, item) => {
    const month = dayjs(item.expenseDate).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, total: 0 }
    }
    acc[month].total += parseFloat(item.total)
    return acc
  }, {}) : ''
  const newMonthArrayDailyExpenses = (Object.entries(TotalMonthDailyExpenses).map(([month, total]) => ({
    month: total.month, total: parseFloat((total.total || 0).toFixed(2))
  })))
  const sortArrayByMonthDailyExpenses = newMonthArrayDailyExpenses.sort((a, b) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })
  const totalDailyExpenses = sortArrayByMonthDailyExpenses.reduce((sum, row) => sum + row.total, 0)


  //Daily Expenses End
  //PayRoll Start
  const TotalMonthPayRoll = payRoll ? payRoll.filter(item => dayjs(item.month).format('YYYY') === dayjs(date).format('YYYY')).reduce((acc, item) => {
    const month = dayjs(item.month).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, totalPaidDollars: 0 }
    }
    acc[month].totalPaidDollars += parseFloat(item.totalPaidDollars)
    return acc
  }, {}) : ''
  const newMonthArrayPayRoll = (Object.entries(TotalMonthPayRoll).map(([month, total]) => ({
    month: total.month, total: parseFloat(total.totalPaidDollars.toFixed(2))
  })))
  const sortArrayByMonthPayRoll = newMonthArrayPayRoll.sort((a, b) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })
  const totalPayRoll = sortArrayByMonthPayRoll.reduce((sum, row) => sum + row.total, 0);
  //PayRoll End
  //Item Purchase Start
  const TotalMonthItemPurchase = itemPurchase ? itemPurchase.filter(item => dayjs(item.itemPurchaseDate).format('YYYY') === dayjs(date).format('YYYY')).reduce((acc, item) => {
    const month = dayjs(item.itemPurchaseDate).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, total: 0 }
    }
    acc[month].total += parseFloat(item.totalUSD || item.total || item.amount || 0);
    return acc
  }, {}) : ''
  const newMonthArrayItemPurchase = (Object.entries(TotalMonthItemPurchase).map(([month, total]) => ({
    month: total.month, total: parseFloat(total.total.toFixed(2))
  })))
  const sortArrayByMonth = newMonthArrayItemPurchase.sort((a, b) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })
  const totalItemPurchase = sortArrayByMonth.reduce((sum, row) => sum + row.total, 0);

  const TotalMonthPaidItemPurchase = itemPurchase ? itemPurchase.reduce((acc, item) => {
    const hasPayments = (item.payments || []).length > 0;
    if (hasPayments) {
      item.payments.forEach(p => {
        if (dayjs(p.date).format('YYYY') !== dayjs(date).format('YYYY')) return;
        const month = dayjs(p.date).format('MMMM');
        if (!acc[month]) {
          acc[month] = { month, total: 0 }
        }
        const rateToUse = parseFloat(p.rate || (!isNaN(systemRate) ? systemRate : 1));
        const pAmount = parseFloat(p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / rateToUse)) || 0);
        acc[month].total += pAmount;
      });
    } else if (item.status === 'PAID' || item.status === 'Paid') {
      // Legacy Fallback for older records with no payment log
      if (dayjs(item.itemPurchaseDate).format('YYYY') === dayjs(date).format('YYYY')) {
        const month = dayjs(item.itemPurchaseDate).format('MMMM');
        if (!acc[month]) {
          acc[month] = { month, total: 0 }
        }
        acc[month].total += parseFloat(item.amount || 0);
      }
    }
    return acc;
  }, {}) : {}
  const newMonthArrayPaidItemPurchase = (Object.entries(TotalMonthPaidItemPurchase).map(([month, total]) => ({
    month: total.month, total: parseFloat(total.total.toFixed(2))
  })))
  const sortArrayByMonthPaidItemPurchase = newMonthArrayPaidItemPurchase.sort((a, b) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })


  // VAT Calculations
  const getVatValue = (item) => {
    const hasTva = item.CheckTvA || item.checkTvA || item.CheckTva || item.hasTVA || item.tva || item.TVA;
    const tax = item.tax || item.taxAmount || item.vatAmount || item.TvaAmount || item.taxUSD || 0;
    if (tax > 0) return tax;
    if (hasTva) {
      const totalVal = item.totalUSD !== undefined ? item.totalUSD : item.total !== undefined ? item.total : item.amount;
      return (Number(totalVal) * 0.16);
    }
    return 0;
  };
  const vatCollectedPayments = (payment || []).filter(p => p.status !== 'Voided').reduce((sum, p) => sum + getVatValue(p), 0);
  const vatCollectedInvoices = (allInvoices || [])
    .filter(inv => String(inv.status || '').toLowerCase() === 'paid')
    .reduce((sum, inv) => {
      const invVat = getVatValue(inv);
      if (invVat <= 0) return sum;
      const paymentRecordedVat = (payment || []).some(
        p => p.status !== 'Voided' && (p.invoiceNumber === inv.invoiceName || p.ReferenceNumber === inv.invoiceName) && getVatValue(p) > 0
      );
      return paymentRecordedVat ? sum : sum + invVat;
    }, 0);
  const vatCollectedPos = (posInvoice || []).reduce((sum, p) => {
    const posTax = Number(p.tax || 0);
    if (posTax <= 0) return sum;
    const posRate = Number(p.rate) > 10 ? Number(p.rate) : (Number(financialSummary?.exchangeRate) > 10 ? Number(financialSummary.exchangeRate) : 2800);
    return sum + (posTax / posRate);
  }, 0);
  const vatCollected = vatCollectedPayments + vatCollectedInvoices + vatCollectedPos;
  const vatPaidExpenses = (expenses || []).reduce((sum, e) => sum + getVatValue(e), 0);
  const vatPaidPurchases = (itemPurchase || []).filter(p => p.status !== 'Voided').reduce((sum, p) => sum + getVatValue(p), 0);
  const vatPaid = vatPaidExpenses + vatPaidPurchases;
  const netVat = vatCollected - vatPaid;

  // Credit Accounts Calculations (monthly net credit activity in the selected year)
  const monthlyCreditChanges = monthsOfYear.reduce((acc, month) => {
    acc[month] = 0;
    return acc;
  }, {});

  if (payment) {
    payment.forEach(item => {
      if (item.status === 'Voided') return;
      if (dayjs(item.paymentDate).format('YYYY') !== dayjs(date).format('YYYY')) return; // Filter by selected year
      const monthName = dayjs(item.paymentDate).format('MMMM');
      if (item.modes === 'Credit' || (item.modes === 'Cash' && parseFloat(item.remaining || 0) > 0) || (item.modes === 'Bank Transfer' && parseFloat(item.remaining || 0) > 0)) {
        monthlyCreditChanges[monthName] += parseFloat(item.remaining || 0);
      } else if (item.modes === 'Credit-Account') {
        monthlyCreditChanges[monthName] -= parseFloat(item.amount || 0);
      }
    });
  }

  // Monthly credit accounts for each month of the selected year:
  const sortArrayByMonthCreditAccounts = monthsOfYear.map(month => {
    const val = monthlyCreditChanges[month] || 0;
    return { month, total: parseFloat(val.toFixed(2)) };
  });

  const totalCreditAccounts = Object.values(monthlyCreditChanges).reduce((sum, val) => sum + val, 0);

  // --- Synchronized Financial Metrics (Phase 74) ---

  // 1. REVENUE (Accrual Basis - Total Invoice Amount)
  const TotalMonthAllInvoices = allInvoices ? allInvoices.filter(item => item.status && !['Draft', 'Decline', 'Void', 'Free of Charge'].includes(item.status) && dayjs(item.invoiceDate).format('YYYY') === dayjs(date).format('YYYY')).reduce((acc, item) => {
    const month = dayjs(item.invoiceDate).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, total: 0 }
    }
    acc[month].total += parseFloat(item.totalInvoice || 0)
    return acc
  }, {}) : {}
  const TotalMonthPOS = posInvoice ? posInvoice.filter(item => dayjs(item.invoiceDate).format('YYYY') === dayjs(date).format('YYYY')).reduce((acc, item) => {
    const month = dayjs(item.invoiceDate).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, total: 0 }
    }
    acc[month].total += parseFloat((item.totalInvoice || item.TotalAmountPaid || 0) / (item.rate || (!isNaN(systemRate) ? systemRate : 1)))
    return acc
  }, {}) : {}

  const mergedRevenueArrays = (arr1, arr2) => {
    const merged = {};
    Object.values(arr1).forEach(item => {
      if (!merged[item.month]) { merged[item.month] = { ...item, total: 0 } }
      merged[item.month].total += parseFloat(item.total)
    });
    Object.values(arr2).forEach(item => {
      if (!merged[item.month]) { merged[item.month] = { ...item, total: 0 } }
      merged[item.month].total += parseFloat(item.total)
    });
    return Object.values(merged);
  }

  const sortArrayByMonthRevenue = mergedRevenueArrays(TotalMonthAllInvoices, TotalMonthPOS)
    .sort((a, b) => {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      return months.indexOf(a.month) - months.indexOf(b.month)
    })
  const totalRevenue = sortArrayByMonthRevenue.reduce((sum, row) => sum + (parseFloat(row.total) || 0), 0)

  // 2. CASH REVENUE (For Net Income - Total Payments Received)
  const TotalMonthAllPayments = allInvoices ? allInvoices.filter(item => item.status && !['Draft', 'Decline', 'Void', 'Free of Charge'].includes(item.status) && dayjs(item.invoiceDate).format('YYYY') === dayjs(date).format('YYYY')).reduce((acc, item) => {
    const month = dayjs(item.invoiceDate).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, total: 0 }
    }
    acc[month].total += parseFloat(item.total || 0)
    return acc
  }, {}) : {}
  const TotalMonthPOSCash = posInvoice ? posInvoice.filter(item => dayjs(item.invoiceDate).format('YYYY') === dayjs(date).format('YYYY')).reduce((acc, item) => {
    const month = dayjs(item.invoiceDate).format('MMMM');
    if (!acc[month]) {
      acc[month] = { month, total: 0 }
    }
    acc[month].total += parseFloat(item.TotalAmountPaid / (item.rate || (!isNaN(systemRate) ? systemRate : 1)))
    return acc
  }, {}) : {}

  const sortArrayByMonthCashRevenueNet = mergedRevenueArrays(TotalMonthAllPayments, TotalMonthPOSCash)
    .sort((a, b) => {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      return months.indexOf(a.month) - months.indexOf(b.month)
    })
  const totalCashRevenueForNet = sortArrayByMonthCashRevenueNet.reduce((sum, row) => sum + row.total, 0)

  // 3. EXPENSES (Accrual) and CASH OUT (Cash Basis)
  const mergeArrays = (arr1, arr2, arr3) => {
    const merged = {};
    [arr1, arr2, arr3].forEach(arr => {
      arr.forEach(item => {
        if (!merged[item.month]) {
          merged[item.month] = { ...item, total: 0 }
        }
        merged[item.month].total += parseFloat(item.total)
      })
    })
    return Object.values(merged)
  }
  const mergedArray = mergeArrays(sortArrayByMonthDailyExpenses, sortArrayByMonthPayRoll, sortArrayByMonth)
  const sortArrayByMonthTotalExpensesAll = mergedArray.sort((a, b) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })
  const totalExpenses = sortArrayByMonthTotalExpensesAll.reduce((sum, row) => sum + (parseFloat(row.total) || 0), 0);

  const mergedArrayCashOut = mergeArrays(sortArrayByMonthDailyExpenses, sortArrayByMonthPayRoll, sortArrayByMonthPaidItemPurchase)
  const sortArrayByMonthTotalCashOutAll = mergedArrayCashOut.sort((a, b) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })
  const totalCashOut = sortArrayByMonthTotalCashOutAll.reduce((sum, row) => sum + (parseFloat(row.total) || 0), 0);

  // 4. FINAL SUMS
  const netIncome = totalRevenue - totalExpenses; // Accrual-basis Net Income

  const TotalMonthPaymentStandard = sortArrayByMonthPayment.reduce((acc, item) => {
    acc[item.month] = item;
    return acc;
  }, {});
  // Cash In = Dashboard Payment Collection (already includes POS Shop Payments)
  const sortArrayByMonthCashIn = sortArrayByMonthPayment;
  const totalCashIn = sortArrayByMonthCashIn.reduce((sum, row) => sum + (parseFloat(row.total) || 0), 0);
  const grossCashFlow = totalCashIn - totalCashOut;

  // --- Normalizing arrays for Line Chart ---
  const normalizeSortArrayByMonthRevenue = monthsOfYear.map((moth) => {
    const related = sortArrayByMonthRevenue.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })
  const normalizeSortArrayByMonthTotalExpensesAllChart = monthsOfYear.map((moth) => {
    const related = sortArrayByMonthTotalExpensesAll.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })
  const normalizeSortArrayByMonthCashRevenueNetChart = monthsOfYear.map((moth) => {
    const related = sortArrayByMonthCashRevenueNet.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })
  const normalizeSortArrayByMonthCashInChart = monthsOfYear.map((moth) => {
    const related = sortArrayByMonthCashIn.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })
  const normalizeSortArrayByMonthCashOutChart = monthsOfYear.map((moth) => {
    const related = sortArrayByMonthTotalCashOutAll.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })
  const normalizeSortArrayByMonthDailyExpensesChart = monthsOfYear.map((moth) => {
    const related = sortArrayByMonthDailyExpenses.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })
  const normalizeSortArrayByMonthItemPurchaseChart = monthsOfYear.map((moth) => {
    const related = sortArrayByMonth.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })
  const normalizeSortArrayByMonthPayRollChart = monthsOfYear.map((moth) => {
    const related = sortArrayByMonthPayRoll.find((row) => row.month === moth)
    return { month: moth, total: related ? related.total : 0 }
  })

  // Data mapping for Pie Chart & Cards
  const data = [
    { label: 'Revenue', value: totalRevenue, color: 'green' },
    { label: 'Expenses', value: totalExpenses, color: 'red' },
    { label: 'Net Income', value: netIncome, color: 'blue' },
    { label: 'Cash In', value: totalCashIn, color: 'lightgreen' },
    { label: 'Cash Out', value: totalCashOut, color: 'lightcoral' },
    { label: 'Gross Cash Flow', value: grossCashFlow, color: 'orange' },
    { label: 'Credit Accounts', value: totalCreditAccounts, color: '#0d47a1' },
  ];
  const data2 = [
    { label: 'Total Sell', value: Math.max(0, totalMaintenanceRevenue) },
    { label: 'Total Cost', value: Math.max(0, totalMaintenanceCost) },
    { label: 'Labor Fees', value: Math.max(0, totalMaintenanceLaborFees) },
    { label: 'Operating Gain', value: Math.max(0, totalMaintenanceOperatingGain) },
  ];
  const data3 = [
    { label: 'Total Sell', value: projectSellInfo },
    { label: 'Total Expenses', value: projectExpensesInfo },
    { label: 'Total Item Cost', value: projectCostInfo },
    { label: 'Total Gain', value: projectRevenue },
  ];
  const data4 = [
    { label: 'Total Sell', value: totalSellInvoice },
    { label: 'Total Cost', value: totalCostInvoice },
    { label: 'Revenue', value: invoiceRevenue },
  ];
  const data5 = [
    { label: 'Total Sell', value: totalPOSSellInvoice },
    { label: 'Total Cost', value: totalPOSCostInvoice },
    { label: 'Revenue', value: invoicePOSRevenue },
  ];

  const palette = ['green', 'red', 'blue', 'lightgreen', 'lightcoral', 'orange', '#0d47a1'];
  const palette2 = ['blue', 'red', 'orange', 'green'];
  const palette3 = ['blue', 'red', '#643047', 'green'];
  const palette1 = ['green', 'red', 'blue', 'lightgreen', 'lightcoral', 'orange', '#0d47a1'];

  //ItemPurchase End
  const totalItem = item.filter((row) => row.typeItem === 'Goods')
  const totalOut = item.filter((row) => row.itemQuantity === 0)

  const Employed = employee.filter((row) => row.status === "Employed" || row.status === "Suspended")
  const EmployedFired = employee.filter((row) => row.status === "Fired")
  const EmployedResign = employee.filter((row) => row.status === "Resign")

  const [open, setOpen] = React.useState(true);
  const toggleDrawer = () => {
    setOpen(!open);
  };
  const columnsItemOut = [
    { field: 'ItemNumber', headerName: '#', width: 95 },
    { field: 'itemName', headerName: 'Item Name', width: 210, renderCell: (params) => String(params.row?.itemName || '').toUpperCase() },
    { field: 'balanceQty', headerName: 'Qty Sold', width: 90, renderCell: (params) => (Number(params.row?.balanceQty) || 0).toFixed(2) },
    { field: 'Sell', headerName: 'Sell Rate', width: 95, renderCell: (params) => fmtUsd(params.row?.Sell) },
    { field: 'Cost', headerName: 'Cost Rate', width: 95, renderCell: (params) => fmtUsd(params.row?.Cost) },
    { field: 'totalRevenue', headerName: 'Total Revenue', width: 120, renderCell: (params) => fmtUsd(params.row?.totalRevenue) },
    { field: 'totalCost', headerName: 'Total Cost', width: 115, renderCell: (params) => fmtUsd(params.row?.totalCost) },
    {
      field: 'netProfit',
      headerName: 'Net Profit',
      width: 115,
      renderCell: (params) => {
        const profit = Number(params.row?.netProfit) || 0;
        const loss = profit < 0 || ((Number(params.row?.Cost) || 0) >= (Number(params.row?.Sell) || 0) && (Number(params.row?.Cost) || 0) > 0);
        return <span style={{ fontWeight: 700, color: loss ? '#dc2626' : '#059669' }}>{fmtUsd(profit)}</span>;
      }
    },
    {
      field: 'marginPct',
      headerName: 'Margin %',
      width: 95,
      renderCell: (params) => {
        const pct = Number(params.row?.marginPct) || 0;
        const loss = pct <= 0 || ((Number(params.row?.Cost) || 0) >= (Number(params.row?.Sell) || 0) && (Number(params.row?.Cost) || 0) > 0);
        return (
          <span style={{
            padding: '2px 8px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '11.5px',
            backgroundColor: loss ? '#fee2e2' : '#dcfce7',
            color: loss ? '#b91c1c' : '#15803d'
          }}>
            {pct.toFixed(1)}%
          </span>
        );
      }
    },
    {
      field: 'view',
      headerName: 'View',
      width: 55,
      renderCell: (params) => (
        <ViewTooltip title="Open Item in Store">
          <span>
            <IconButton size="small" component={NavLink} to={`/ItemInformationVIew/${params.row.id}`}>
              <Visibility style={{ color: '#202a5a', fontSize: 18 }} />
            </IconButton>
          </span>
        </ViewTooltip>
      )
    }
  ]
  const columnMaintenance = [
    { field: 'serviceNumber', headerName: 'Service#', width: 80 },
    { field: 'dateField', headerName: 'Service Date', width: 100 },
    { field: 'customer', headerName: 'Customer Name', width: open ? 200 : 260, valueGetter: (params) => params.row?.customerName?.Customer || params.row?.customerName?.customerName || (typeof params.row?.customerName === 'string' ? params.row.customerName : 'No Customer') },
    { field: 'defectDescription', headerName: 'Defect', width: open ? 130 : 200 },
    { field: 'infoSell', headerName: 'Total Sell', width: 130, renderCell: (params) => fmtUsd(params.row?.infoSell) },
    { field: 'infoCost', headerName: 'Total Cost', width: 130, renderCell: (params) => fmtUsd(params.row?.infoCost) },
    { field: 'totalLaborFeesGenerale', headerName: 'Labor Fees', width: 130, renderCell: (params) => fmtUsd(params.row?.totalLaborFeesGenerale) },
    {
      field: 'revenue',
      headerName: 'Operating Gain',
      width: 140,
      renderCell: (params) => {
        const gain = (parseFloat(params.row?.infoSell) || 0) - (parseFloat(params.row?.infoCost) || 0) - (parseFloat(params.row?.totalLaborFeesGenerale) || 0);
        return <span style={{ fontWeight: 700, color: gain >= 0 ? '#059669' : '#dc2626' }}>{fmtUsd(gain)}</span>;
      }
    },
    {
      field: 'view', headerName: 'View', width: 50, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={user.data.role === 'User'}>
              <NavLink to={`/MaintenanceViewInformation/${params.row._id}`} className='LinkName'>
                <Visibility style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>

      )
    }
  ]
  const columnProject = [
    { field: 'customer', headerName: 'Customer Name', width: open ? 200 : 240, valueGetter: (params) => params.row?.customerName?.Customer || params.row?.customerName?.customerName || (typeof params.row?.customerName === 'string' ? params.row.customerName : 'No Customer') },
    { field: 'projectName', headerName: 'Project Name', width: open ? 200 : 240 },
    { field: 'description', headerName: 'Description', width: open ? 150 : 240 },
    { field: 'sell', headerName: 'Total Sell', width: 150, renderCell: (params) => params.row.relatedPurchase?.map((item) => item.RelatedInvoice ? 'INV-' + item.RelatedInvoice.invoiceNumber + ' / $' + (parseFloat(item.RelatedInvoice.totalInvoice) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0) },
    { field: 'cost', headerName: 'Total Item Cost', width: 150, renderCell: (params) => params.row.relatedPurchase?.map((item) => 'PUR-' + item.purchaseNumber + ' / $' + (parseFloat(item.infoCost) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) },
    { field: 'totalExpenses', headerName: 'Total Expenses', width: 150, renderCell: (params) => `$${(parseFloat(params.row?.totalExpenses) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    { field: 'Gain', headerName: 'Revenue', width: 100, renderCell: (params) => params.row.relatedPurchase?.map((item) => item.RelatedInvoice ? '$' + (parseFloat(parseFloat(item.RelatedInvoice.totalInvoice || 0) - (Number(item.infoCost || 0) + Number(params.row?.totalExpenses || 0))) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0) },
    {
      field: 'view', headerName: 'View', width: 50, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={user.data.role === 'User'}>
              <NavLink to={`/ProjectInfo/${params.row._id}`} className='LinkName'>
                <Visibility style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>

      )
    }
  ]
  const columnInvoice = [
    { field: 'invoiceNumber', headerName: 'Invoice#', width: 80 },
    { field: 'dateField', headerName: 'Invoice Date', width: 100 },
    { field: 'customer', headerName: 'Customer Name', width: open ? 200 : 260, valueGetter: (params) => params.row?.customerName?.Customer || params.row?.customerName?.customerName || (typeof params.row?.customerName === 'string' ? params.row.customerName : '') },
    { field: 'invoiceSubject', headerName: 'Defect', width: open ? 130 : 200 },
    { field: 'total', headerName: 'A-Paid', width: 150, renderCell: (params) => `$${(parseFloat(params.row?.total) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    { field: 'infoSell', headerName: 'Total Sell', width: 150, renderCell: (params) => `$${(parseFloat(params.row?.infoSell) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    { field: 'infoCost', headerName: 'Total Cost', width: 150, renderCell: (params) => `$${(parseFloat(params.row?.infoCost) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    { field: 'revenue', headerName: 'Revenue', width: 150, renderCell: (params) => `$${((parseFloat(params.row?.infoSell) || 0) - (parseFloat(params.row?.infoCost) || 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    {
      field: 'view', headerName: 'View', width: 50, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={user.data.role === 'User'}>
              <NavLink to={`/InvoiceViewAdminAll/${params.row._id}`} className='LinkName'>
                <Visibility style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>
      )
    }
  ]
  const columnPOSInvoice = [
    { field: 'factureNumber', headerName: 'Invoice#', width: 95 },
    { field: 'dateField', headerName: 'Invoice Date', width: 100 },
    { field: 'time', headerName: 'Time', width: 85, valueGetter: (params) => dayjs(params.row.invoiceDate).format('HH:mm') },
    { field: 'customer', headerName: 'Customer Name', width: open ? 220 : 240, valueGetter: (params) => params.row?.customerName?.Customer || params.row?.customerName?.customerName || (typeof params.row?.customerName === 'string' ? params.row.customerName : '') },
    { field: 'totalInvoice', headerName: 'Invoice Amount', width: 135, renderCell: (params) => fmtUsd((parseFloat(params.row?.totalInvoice) || 0) / (parseFloat(params.row?.rate) > 0 ? parseFloat(params.row.rate) : 2800)) },
    { field: 'infoSell', headerName: 'Total Paid', width: 130, renderCell: (params) => fmtUsd(params.row?.infoSell) },
    { field: 'infoCost', headerName: 'Total Cost', width: 130, renderCell: (params) => fmtUsd(params.row?.infoCost) },
    { field: 'revenue', headerName: 'Revenue', width: 130, renderCell: (params) => fmtUsd((parseFloat(params.row?.infoSell) || 0) - (parseFloat(params.row?.infoCost) || 0)) },
    {
      field: 'view',
      headerName: 'View',
      width: 55,
      renderCell: (params) => (
        <ViewTooltip title="Open in POS Report (Item Cost / Sell Breakdown)">
          <span>
            <IconButton
              size="small"
              onClick={() => {
                setFocusPosRecord({
                  _id: params.row._id,
                  reference: params.row.factureNumber,
                  date: params.row.invoiceDate
                });
                setInfoName('Revenue');
                setShowInfo(11);
              }}
            >
              <Visibility style={{ color: '#202a5a', fontSize: 18 }} />
            </IconButton>
          </span>
        </ViewTooltip>
      )
    }
  ]
  const columnCustomer = [
    { field: 'customer', headerName: 'Customer Name', width: open ? 160 : 220, valueGetter: (params) => params.row.Customer },
    { field: 'credit', headerName: 'Credit', width: 100, renderCell: (params) => `$${params.row.credit?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` },
    {
      field: 'view', headerName: 'View', width: 40, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={user.data.role === 'User'}>
              <NavLink to={`/CustomerInformationView/${params.row._id}`} className='LinkName'>
                <Visibility style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>
      )
    }
  ]
  const [monthAllRevenueExpenses, setMonthAllRevenueExpenses] = useState('');
  const [showInfo, setShowInfo] = useState(1);
  const [infoName, setInfoName] = useState('')
  const [metricType, setMetricType] = useState('All');
  const handleClick = (e, monthI, type = 'All') => {
    setShowInfo(e)
    if (monthI && monthI.axisValue) {
      setMonthAllRevenueExpenses(monthI.axisValue)
    }
    if (monthI) {
      setInfoName(monthI)
    }
    setMetricType(type)
  }

  const selectedYearNum = dayjs(date).year();
  const isMonthlyMode = periodMode === 'monthly';
  const activeMonthName = isMonthlyMode ? (monthsOfYear[selectedMonthIdx] || '') : '';
  const activePeriodLabel = isMonthlyMode
    ? `${monthsOfYear[selectedMonthIdx] || 'January'} ${selectedYearNum}`
    : `Year ${selectedYearNum}`;

  const syncYearIfChanged = (nextYear) => {
    if (nextYear !== selectedYearNum) {
      setDate(dayjs().year(nextYear).month(0).date(1).toDate());
    }
  };

  const handlePrevPeriod = () => {
    if (isMonthlyMode) {
      if (selectedMonthIdx === 0) {
        setSelectedMonthIdx(11);
        syncYearIfChanged(selectedYearNum - 1);
      } else {
        setSelectedMonthIdx(selectedMonthIdx - 1);
      }
    } else {
      syncYearIfChanged(selectedYearNum - 1);
    }
  };

  const handleNextPeriod = () => {
    if (isMonthlyMode) {
      if (selectedMonthIdx === 11) {
        setSelectedMonthIdx(0);
        syncYearIfChanged(selectedYearNum + 1);
      } else {
        setSelectedMonthIdx(selectedMonthIdx + 1);
      }
    } else {
      syncYearIfChanged(selectedYearNum + 1);
    }
  };

  const handleOpenPeriodPicker = () => {
    setPeriodPickerYear(selectedYearNum);
    setPeriodPickerOpen(true);
  };

  const handleSelectPeriodMonth = (mIdx) => {
    setSelectedMonthIdx(mIdx);
    setPeriodMode('monthly');
    syncYearIfChanged(periodPickerYear);
    setPeriodPickerOpen(false);
  };

  const handleSelectPeriodYear = () => {
    setPeriodMode('yearly');
    syncYearIfChanged(periodPickerYear);
    setPeriodPickerOpen(false);
  };

  const openAuditDrilldown = (metric, monthName) => {
    setAuditMetric(metric);
    setAuditMonth(monthName !== undefined ? (monthName || '') : activeMonthName);
    setShowInfo(16);
  };

  const fmtUsd = (v) => {
    const n = Number(v);
    const safe = Number.isFinite(n) ? n : 0;
    const sign = safe < 0 ? '-' : '';
    return `${sign}$${Math.abs(safe).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const zeroMonthly = shortMonths.map((s, idx) => ({ month: monthsOfYear[idx], shortMonth: s, total: 0 }));

  const cfoPnl = financialSummary?.pnl || {
    netRevenue: 0, grossRevenue: 0, cogs: 0, grossProfit: 0, grossMarginPct: 0,
    dailyExpenses: 0, dailyExpensesGross: 0, payroll: 0, opex: 0, netProfit: 0, netMarginPct: 0,
    monthly: {
      netRevenue: zeroMonthly, grossRevenue: zeroMonthly, cogs: zeroMonthly, dailyExpenses: zeroMonthly,
      payroll: zeroMonthly, opex: zeroMonthly, netProfit: zeroMonthly
    }
  };
  const cfoCash = financialSummary?.cashFlow || {
    cashIn: 0, creditApplied: 0, cashOut: 0, supplierPayments: 0, dailyExpensesCash: 0, payrollCash: 0, netCashFlow: 0,
    monthly: {
      cashIn: zeroMonthly, creditApplied: zeroMonthly, cashOut: zeroMonthly,
      supplierPayments: zeroMonthly, dailyExpensesCash: zeroMonthly, payrollCash: zeroMonthly, netCashFlow: zeroMonthly
    }
  };
  const cfoBalance = financialSummary?.balanceSheet || {
    accountsReceivable: 0, accountsReceivableCurrent: 0, accountsReceivableOverdue: 0, accountsReceivableCount: 0,
    accountsPayable: 0, accountsPayableCount: 0,
    customerCreditLiability: 0, customerCreditCount: 0,
    inventoryPurchasesYTD: 0, inventoryPurchasesCount: 0,
    monthlyInventoryPurchases: zeroMonthly,
    monthlyAccountsReceivable: zeroMonthly.map((m) => ({ ...m, current: 0, overdue: 0, count: 0 })),
    monthlyAccountsPayable: zeroMonthly.map((m) => ({ ...m, count: 0 }))
  };
  const cfoVat = financialSummary?.vat || {
    collected: 0, paid: 0, netVat: 0, status: 'Due',
    monthly: { collected: zeroMonthly, paid: zeroMonthly }
  };
  const cfoServicesCustom = financialSummary?.servicesAndCustom || {
    revenue: 0, cost: 0, grossProfit: 0, marginPct: 0,
    lineCount: 0, invoiceCount: 0,
    serviceRevenue: 0, serviceCost: 0, serviceLineCount: 0,
    customRevenue: 0, customCost: 0, customLineCount: 0
  };

  // Canonical Active Period Projection (Year vs Selected Month — Rule 171)
  const activePnl = (() => {
    if (!isMonthlyMode) return cfoPnl;
    const m = cfoPnl.monthly || {};
    const netRev = Number(m.netRevenue?.[selectedMonthIdx]?.total) || 0;
    const grossRev = Number(m.grossRevenue?.[selectedMonthIdx]?.total) || 0;
    const cogsVal = Number(m.cogs?.[selectedMonthIdx]?.total) || 0;
    const gpVal = netRev - cogsVal;
    const dailyExp = Number(m.dailyExpenses?.[selectedMonthIdx]?.total) || 0;
    const payrollVal = Number(m.payroll?.[selectedMonthIdx]?.total) || 0;
    const opexVal = dailyExp + payrollVal;
    const netProfitVal = gpVal - opexVal;
    return {
      ...cfoPnl,
      netRevenue: netRev,
      grossRevenue: grossRev,
      cogs: cogsVal,
      grossProfit: gpVal,
      grossMarginPct: netRev > 0 ? (gpVal / netRev) * 100 : 0,
      dailyExpenses: dailyExp,
      payroll: payrollVal,
      opex: opexVal,
      netProfit: netProfitVal,
      netMarginPct: netRev > 0 ? (netProfitVal / netRev) * 100 : 0
    };
  })();

  const activeCash = (() => {
    if (!isMonthlyMode) return cfoCash;
    const m = cfoCash.monthly || {};
    return {
      ...cfoCash,
      cashIn: Number(m.cashIn?.[selectedMonthIdx]?.total) || 0,
      creditApplied: Number(m.creditApplied?.[selectedMonthIdx]?.total) || 0,
      cashOut: Number(m.cashOut?.[selectedMonthIdx]?.total) || 0,
      supplierPayments: Number(m.supplierPayments?.[selectedMonthIdx]?.total) || 0,
      dailyExpensesCash: Number(m.dailyExpensesCash?.[selectedMonthIdx]?.total) || 0,
      payrollCash: Number(m.payrollCash?.[selectedMonthIdx]?.total) || 0,
      netCashFlow: Number(m.netCashFlow?.[selectedMonthIdx]?.total) || 0
    };
  })();

  const activeBalance = (() => {
    if (!isMonthlyMode) return cfoBalance;
    const mAr = (cfoBalance.monthlyAccountsReceivable || [])[selectedMonthIdx] || { total: 0, current: 0, overdue: 0, count: 0 };
    const mAp = (cfoBalance.monthlyAccountsPayable || [])[selectedMonthIdx] || { total: 0, count: 0 };
    const mInvPur = (cfoBalance.monthlyInventoryPurchases || [])[selectedMonthIdx] || { total: 0 };
    return {
      ...cfoBalance,
      accountsReceivable: Number(mAr.total) || 0,
      accountsReceivableCurrent: Number(mAr.current) || 0,
      accountsReceivableOverdue: Number(mAr.overdue) || 0,
      accountsReceivableCount: Number(mAr.count) || 0,
      accountsPayable: Number(mAp.total) || 0,
      accountsPayableCount: Number(mAp.count) || 0,
      inventoryPurchasesYTD: Number(mInvPur.total) || 0
    };
  })();

  const activeVat = (() => {
    if (!isMonthlyMode) return cfoVat;
    const col = Number(cfoVat.monthly?.collected?.[selectedMonthIdx]?.total) || 0;
    const pd = Number(cfoVat.monthly?.paid?.[selectedMonthIdx]?.total) || 0;
    const net = col - pd;
    return {
      ...cfoVat,
      collected: col,
      paid: pd,
      netVat: net,
      status: net >= 0 ? 'Due' : 'Credit'
    };
  })();

  const executiveDonutData = chartTab === 'pnl'
    ? [
        { label: 'COGS', value: Math.max(0, activePnl.cogs), color: '#f59e0b' },
        { label: 'Daily Expenses', value: Math.max(0, activePnl.dailyExpenses), color: '#dc2626' },
        { label: 'Payroll', value: Math.max(0, activePnl.payroll), color: '#2563eb' },
        { label: 'Net Profit', value: Math.max(0, activePnl.netProfit), color: '#16a34a' },
      ].filter(s => s.value > 0)
    : [
        { label: 'True Cash In', value: Math.max(0, activeCash.cashIn), color: '#059669' },
        { label: 'Daily Exp. Out', value: Math.max(0, activeCash.dailyExpensesCash), color: '#dc2626' },
        { label: 'Supplier Paid', value: Math.max(0, activeCash.supplierPayments), color: '#7c3aed' },
        { label: 'Payroll Paid', value: Math.max(0, activeCash.payrollCash), color: '#2563eb' },
      ].filter(s => s.value > 0);
  const safeExecutiveDonutData = executiveDonutData.length > 0
    ? executiveDonutData
    : [{ label: 'No Data', value: 1, color: '#e2e8f0' }];

  if (isMobile) {
    return <MobileDashboard />;
  }

  return (
    <div className='Homeemployee'>
      {user.loading ? (<div style={{
        position: 'relative',
        top: '40%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        boxShadow: 24,
        width: 400,
        textAlign: 'center',
        backgroundColor: 'white',
        boxShadow: 24,
      }}>
        <div style={{ padding: '5px' }}>
          <Loader />
        </div>
      </div>) : isMobile ? (
        <MobileDashboard />
      ) : (
        <div className='Homeemployee'>
          <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar position="absolute" open={open} sx={{ backgroundColor: '#30368a' }}>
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
                    ...(open && { display: 'none' }),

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
                  Dashboard
                </Typography>
                <NotificationVIewInfo />
                <MessageAdminView name={user.data.userName} role={user.data.role} />
                <IconButton color="inherit" onClick={handleLogout} title="Logout">
                  <Logout style={{ color: 'white' }} />
                </IconButton>

                {/* ── BACKUP BEFORE LOGOUT DIALOG ─────────────────── */}
                {backupDialogOpen && (
                  <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)',
                    zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <div style={{
                      background: 'linear-gradient(135deg, #1a1f3a 0%, #252b4a 100%)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '20px', padding: '40px 48px', maxWidth: '440px', width: '90%',
                      boxShadow: '0 25px 60px rgba(0,0,0,0.5)', textAlign: 'center', color: 'white'
                    }}>
                      {/* Icon */}
                      <div style={{
                        width: '72px', height: '72px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #4f8ef7, #7c4dff)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 24px', fontSize: '32px',
                        boxShadow: '0 8px 24px rgba(79,142,247,0.4)'
                      }}>💾</div>

                      {backupDone ? (
                        <>
                          <h2 style={{ margin: '0 0 10px', fontSize: '22px', color: '#4ade80' }}>✅ Backup Downloaded!</h2>
                          <p style={{ margin: '0 0 24px', color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
                            Logging you out now...
                          </p>
                        </>
                      ) : (
                        <>
                          <h2 style={{ margin: '0 0 10px', fontSize: '22px', fontWeight: 700 }}>Backup Before Logout?</h2>
                          <p style={{ margin: '0 0 28px', color: 'rgba(255,255,255,0.65)', fontSize: '14px', lineHeight: 1.6 }}>
                            Do you want to download a full database backup before logging out?
                          </p>

                          {backupLoading ? (
                            <div style={{ color: '#4f8ef7', fontSize: '15px', padding: '12px 0', textAlign: 'center' }}>
                              <div style={{
                                width: '36px', height: '36px', border: '3px solid rgba(79,142,247,0.3)',
                                borderTop: '3px solid #4f8ef7', borderRadius: '50%',
                                animation: 'spin 1s linear infinite', margin: '0 auto 10px'
                              }} />
                              <div style={{ fontWeight: 600, marginBottom: '6px' }}>
                                {backupProgress.phase || 'Preparing backup...'}
                              </div>
                              {backupProgress.total > 0 && (
                                <>
                                  <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', marginBottom: '8px' }}>
                                    {backupProgress.done} / {backupProgress.total} collections
                                  </div>
                                  <div style={{ width: '200px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', margin: '0 auto' }}>
                                    <div style={{
                                      width: `${Math.round((backupProgress.done / backupProgress.total) * 100)}%`,
                                      height: '100%', background: 'linear-gradient(90deg,#4f8ef7,#7c4dff)',
                                      borderRadius: '3px', transition: 'width 0.3s'
                                    }} />
                                  </div>
                                </>
                              )}
                            </div>
                          ) : (
                            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
                              {/* YES - Download Backup */}
                              <button onClick={handleDownloadBackup} style={{
                                background: 'linear-gradient(135deg, #4f8ef7, #7c4dff)',
                                border: 'none', borderRadius: '12px', color: 'white',
                                padding: '13px 28px', fontSize: '15px', fontWeight: 600,
                                cursor: 'pointer', boxShadow: '0 4px 16px rgba(79,142,247,0.4)',
                                transition: 'transform 0.15s',
                              }}
                              onMouseEnter={e => e.target.style.transform='scale(1.05)'}
                              onMouseLeave={e => e.target.style.transform='scale(1)'}>
                                💾 Yes, Download
                              </button>

                              {/* NO - Just Logout */}
                              <button onClick={doLogout} style={{
                                background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
                                borderRadius: '12px', color: 'rgba(255,255,255,0.8)',
                                padding: '13px 28px', fontSize: '15px', fontWeight: 600,
                                cursor: 'pointer', transition: 'transform 0.15s',
                              }}
                              onMouseEnter={e => e.target.style.transform='scale(1.05)'}
                              onMouseLeave={e => e.target.style.transform='scale(1)'}>
                                No, Logout
                              </button>

                              {/* Cancel */}
                              <button onClick={() => setBackupDialogOpen(false)} style={{
                                background: 'transparent', border: 'none',
                                color: 'rgba(255,255,255,0.4)', fontSize: '22px',
                                cursor: 'pointer', position: 'absolute', top: '16px', right: '16px',
                                lineHeight: 1
                              }}>✕</button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                )}
                {/* ─────────────────────────────────────────────────── */}
              </Toolbar>
            </AppBar>
            <Drawer variant="permanent" open={open} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
              <Toolbar
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  px: [1]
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
              <Container maxWidth="none" sx={{ mt: 4 }}>
                <div >
                  {user.data.role === 'CEO' ?
                    <div style={{ width: '100%' }}>
                      {
                        showInfo === 1 ?
                          <Grid container spacing={3}>
                            {/* Top Section: Main Multi-Line Financial Chart (Accrual P&L vs. Cash Flow) */}
                            <Grid item xs={12} lg={8}>
                              <Card sx={{ width: '100%', borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2.5, backgroundColor: '#ffffff' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '1.35rem', fontWeight: 'bold', color: '#0f172a' }}>
                                      {chartTab === 'pnl' ? 'Accrual Profit & Loss Performance' : 'Cash Flow Statement Performance'}
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.84rem', color: '#64748b' }}>
                                      {chartTab === 'pnl'
                                        ? 'Monthly Net Revenue (excl. VAT), matched COGS, Operating Expenses (Daily + Payroll), and Net Profit'
                                        : 'Monthly True Cash In (excl. Credit-Account offsets), True Cash Out (incl. prior-year supplier bills paid), and Net Cash Flow'}
                                    </Typography>
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Button
                                      size="small"
                                      variant={chartTab === 'pnl' ? 'contained' : 'outlined'}
                                      onClick={() => setChartTab('pnl')}
                                      sx={{ textTransform: 'none', borderRadius: '20px', fontWeight: 700, fontSize: '12px', px: 2 }}
                                    >
                                      Accrual P&amp;L
                                    </Button>
                                    <Button
                                      size="small"
                                      variant={chartTab === 'cashflow' ? 'contained' : 'outlined'}
                                      onClick={() => setChartTab('cashflow')}
                                      sx={{ textTransform: 'none', borderRadius: '20px', fontWeight: 700, fontSize: '12px', px: 2 }}
                                    >
                                      Cash Flow
                                    </Button>
                                    <span
                                      onClick={handleOpenPeriodPicker}
                                      style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: isMonthlyMode ? '#30368a' : '#e0e7ff', color: isMonthlyMode ? '#ffffff' : '#3730a3', cursor: 'pointer' }}
                                    >
                                      {activePeriodLabel}
                                    </span>
                                  </div>
                                </div>
                                {isMonthlyMode && (
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1, px: 1.5, py: 0.75, borderRadius: 2, backgroundColor: '#eef2ff', border: '1px solid #c7d2fe' }}>
                                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#30368a' }}>
                                      Active Month Highlighted: {activePeriodLabel} ({shortMonths[selectedMonthIdx]})
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: '#1e293b' }}>
                                      {chartTab === 'pnl'
                                        ? `Rev: ${fmtUsd(activePnl.netRevenue)} · COGS: ${fmtUsd(activePnl.cogs)} · OpEx: ${fmtUsd(activePnl.opex)} · Net Profit: ${fmtUsd(activePnl.netProfit)}`
                                        : `Cash In: ${fmtUsd(activeCash.cashIn)} · Cash Out: ${fmtUsd(activeCash.cashOut)} · Net Flow: ${fmtUsd(activeCash.netCashFlow)}`}
                                    </Typography>
                                  </Box>
                                )}
                                <div ref={mainChartContainerRef} style={{ width: '100%', overflowX: 'auto' }}>
                                  <LineChart
                                    width={Math.max(mainChartWidth, 640)}
                                    height={340}
                                    margin={{ top: 50, right: 24, bottom: 32, left: 68 }}
                                    series={chartTab === 'pnl' ? [
                                      { data: cfoPnl.monthly.netRevenue.map((row) => row.total), label: 'Net Revenue', id: 'revId', color: '#16a34a' },
                                      { data: cfoPnl.monthly.cogs.map((row) => row.total), label: 'COGS', id: 'cogsId', color: '#f59e0b' },
                                      { data: cfoPnl.monthly.opex.map((row) => row.total), label: 'Operating Exp.', id: 'opexId', color: '#dc2626' },
                                      { data: cfoPnl.monthly.netProfit.map((row) => row.total), label: 'Net Profit', id: 'netId', color: '#2563eb' },
                                    ] : [
                                      { data: cfoCash.monthly.cashIn.map((row) => row.total), label: 'True Cash In', id: 'cashInId', color: '#059669' },
                                      { data: cfoCash.monthly.cashOut.map((row) => row.total), label: 'True Cash Out', id: 'cashOutId', color: '#e11d48' },
                                      { data: cfoCash.monthly.netCashFlow.map((row) => row.total), label: 'Net Cash Flow', id: 'netCashId', color: '#d97706' },
                                    ]}
                                    xAxis={[{
                                      scaleType: 'point',
                                      data: shortMonths.map((m, idx) => (isMonthlyMode && idx === selectedMonthIdx ? `[${m}]` : m)),
                                      tickLabelInterval: () => true
                                    }]}
                                    onAxisClick={(e, axisData) => {
                                      const cleanedVal = String(axisData?.axisValue || '').replace(/^\[|\]$/g, '');
                                      const idx = shortMonths.indexOf(cleanedVal);
                                      const fullMonth = idx >= 0 ? monthsOfYear[idx] : '';
                                      openAuditDrilldown(chartTab === 'pnl' ? 'netProfit' : 'netCashFlow', fullMonth);
                                    }}
                                  />
                                </div>
                              </Card>
                            </Grid>

                            {/* Top Section: Executive Summary (True P&L + Cash Flow Separation) */}
                            <Grid item xs={12} lg={4}>
                              <Card sx={{ width: '100%', height: '100%', minHeight: '430px', borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2.5, backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                <div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                                    <Typography sx={{ fontSize: '1.15rem', fontWeight: 'bold', color: '#0f172a' }}>Executive Summary</Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                      <Chip
                                        label="Month"
                                        size="small"
                                        onClick={() => setPeriodMode('monthly')}
                                        sx={{
                                          backgroundColor: isMonthlyMode ? '#30368a' : '#f1f5f9',
                                          color: isMonthlyMode ? '#ffffff' : '#64748b',
                                          fontWeight: 700,
                                          fontSize: '0.72rem',
                                          height: 24,
                                          cursor: 'pointer'
                                        }}
                                      />
                                      <Chip
                                        label="Year"
                                        size="small"
                                        onClick={() => setPeriodMode('yearly')}
                                        sx={{
                                          backgroundColor: !isMonthlyMode ? '#30368a' : '#f1f5f9',
                                          color: !isMonthlyMode ? '#ffffff' : '#64748b',
                                          fontWeight: 700,
                                          fontSize: '0.72rem',
                                          height: 24,
                                          cursor: 'pointer'
                                        }}
                                      />
                                    </Box>
                                  </div>
                                  {/* Interactive < Month YYYY > Period Bar matching Mobile */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      backgroundColor: '#f8fafc',
                                      border: '1px solid #e2e8f0',
                                      borderRadius: '10px',
                                      px: 0.5,
                                      py: 0.3,
                                      mb: 1
                                    }}
                                  >
                                    <IconButton size="small" onClick={handlePrevPeriod} sx={{ color: '#30368a' }} aria-label="Previous Period">
                                      <ChevronLeftIcon fontSize="small" />
                                    </IconButton>
                                    <Box
                                      onClick={handleOpenPeriodPicker}
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 0.4,
                                        cursor: 'pointer',
                                        px: 1.2,
                                        py: 0.3,
                                        borderRadius: 1.5,
                                        '&:hover': { backgroundColor: '#eef2ff' }
                                      }}
                                    >
                                      <Typography sx={{ fontSize: '0.86rem', fontWeight: 800, color: '#1e293b' }}>
                                        {activePeriodLabel}
                                      </Typography>
                                      <ExpandMoreIcon sx={{ fontSize: 17, color: '#30368a' }} />
                                    </Box>
                                    <IconButton size="small" onClick={handleNextPeriod} sx={{ color: '#30368a' }} aria-label="Next Period">
                                      <ChevronRightIcon fontSize="small" />
                                    </IconButton>
                                  </Box>
                                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', my: 0.5 }}>
                                    <PieChart
                                      series={[
                                        {
                                          paddingAngle: 3,
                                          innerRadius: 38,
                                          outerRadius: 62,
                                          data: safeExecutiveDonutData,
                                        },
                                      ]}
                                      colors={safeExecutiveDonutData.map(d => d.color)}
                                      margin={{ top: 5, bottom: 5, left: 5, right: 5 }}
                                      width={185}
                                      height={140}
                                      legend={{ hidden: true }}
                                    />
                                  </div>
                                  <Divider sx={{ my: 1 }} />
                                  <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', mb: 0.5 }}>
                                    Accrual Profit &amp; Loss ({activePeriodLabel})
                                  </Typography>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '10px' }}>
                                    {[
                                      { label: 'Net Revenue (Excl. VAT)', sub: `Gross Billed (Incl. VAT): ${fmtUsd(activePnl.grossRevenue)}`, value: activePnl.netRevenue, color: '#16a34a', bg: '#dcfce7', metric: 'netRevenue' },
                                      { label: 'Direct Costs / COGS', value: activePnl.cogs, color: '#d97706', bg: '#fef3c7', metric: 'cogs' },
                                      { label: 'Operating Expenses (OpEx)', value: activePnl.opex, color: '#dc2626', bg: '#fee2e2', metric: 'opex' },
                                      { label: `Net Profit (${Number(activePnl.netMarginPct || 0).toFixed(1)}% Margin)`, value: activePnl.netProfit, color: activePnl.netProfit >= 0 ? '#2563eb' : '#dc2626', bg: '#dbeafe', metric: 'netProfit' },
                                    ].map((row) => (
                                      <div
                                        key={row.label}
                                        onClick={() => openAuditDrilldown(row.metric)}
                                        style={{
                                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                          padding: '5px 10px', borderRadius: '8px', cursor: 'pointer',
                                          transition: 'all 0.2s', backgroundColor: '#f8fafc',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = row.bg}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                      >
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                            <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: row.color }} />
                                            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>{row.label}</span>
                                          </div>
                                          {row.sub && (
                                            <span style={{ fontSize: '10.5px', color: '#64748b', marginLeft: '16px' }}>{row.sub}</span>
                                          )}
                                        </div>
                                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: row.color, whiteSpace: 'nowrap' }}>
                                          {fmtUsd(row.value)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                  <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', mb: 0.5 }}>
                                    Cash Flow Statement ({activePeriodLabel})
                                  </Typography>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    {[
                                      { label: 'True Cash In', value: activeCash.cashIn, color: '#059669', bg: '#d1fae5', metric: 'cashIn' },
                                      { label: 'True Cash Out', value: activeCash.cashOut, color: '#e11d48', bg: '#ffe4e6', metric: 'cashOut' },
                                      { label: 'Net Cash Flow', value: activeCash.netCashFlow, color: activeCash.netCashFlow >= 0 ? '#059669' : '#dc2626', bg: '#fef3c7', metric: 'netCashFlow' },
                                    ].map((row) => (
                                      <div
                                        key={row.label}
                                        onClick={() => openAuditDrilldown(row.metric)}
                                        style={{
                                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                          padding: '5px 10px', borderRadius: '8px', cursor: 'pointer',
                                          transition: 'all 0.2s', backgroundColor: '#f8fafc',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = row.bg}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                      >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                          <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: row.color }} />
                                          <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>{row.label}</span>
                                        </div>
                                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: row.color, whiteSpace: 'nowrap' }}>
                                          {fmtUsd(row.value)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </Card>
                            </Grid>

                            {/* 4 Synchronized 12-Month Sparkline KPI Cards (Jan-Dec) */}
                            {[
                              { title: 'True Cash In (Liquidity)', value: activeCash.cashIn, color: '#059669', bg: '#d1fae5', shadow: 'rgba(16, 185, 129, 0.2)', data: cfoCash.monthly.cashIn, metric: 'cashIn', icon: <MonetizationOn sx={{ color: '#059669', fontSize: '24px' }} /> },
                              { title: 'Daily Expenses (OpEx)', value: activePnl.dailyExpenses, color: '#dc2626', bg: '#fee2e2', shadow: 'rgba(239, 68, 68, 0.2)', data: cfoPnl.monthly.dailyExpenses, metric: 'dailyExpenses', icon: <ShoppingBagOutlined sx={{ color: '#dc2626', fontSize: '24px' }} /> },
                              { title: 'Inventory / Stock Purchases', value: activeBalance.inventoryPurchasesYTD, color: '#7c3aed', bg: '#f3e8ff', shadow: 'rgba(124, 58, 237, 0.2)', data: cfoBalance.monthlyInventoryPurchases, metric: 'inventoryPurchases', icon: <ShoppingCart sx={{ color: '#7c3aed', fontSize: '24px' }} /> },
                              { title: 'Payroll Expenses', value: activePnl.payroll, color: '#2563eb', bg: '#dbeafe', shadow: 'rgba(37, 99, 235, 0.2)', data: cfoPnl.monthly.payroll, metric: 'payrollAccrual', icon: <Payment sx={{ color: '#2563eb', fontSize: '24px' }} /> },
                            ].map((kpi) => (
                              <Grid item xs={12} sm={6} lg={3} key={kpi.metric}>
                                <Card
                                  sx={{
                                    borderRadius: '16px',
                                    boxShadow: '0 4px 15px -2px rgba(0,0,0,0.05)',
                                    border: '1px solid #e2e8f0',
                                    p: 2,
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': { transform: 'translateY(-3px)', boxShadow: `0 8px 25px -4px ${kpi.shadow}` }
                                  }}
                                  onClick={() => openAuditDrilldown(kpi.metric)}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                    <div>
                                      <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{kpi.title}</Typography>
                                      <Typography sx={{ fontSize: '1.35rem', fontWeight: 'bold', color: kpi.color, mt: 0.5 }}>
                                        {fmtUsd(kpi.value)}
                                      </Typography>
                                    </div>
                                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: kpi.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                      {kpi.icon}
                                    </div>
                                  </div>
                                  <LineChart
                                    dataset={kpi.data}
                                    xAxis={[{ scaleType: 'point', data: shortMonths, tickLabelInterval: () => true }]}
                                    series={[{ dataKey: 'total', area: false, color: kpi.color, label: kpi.title }]}
                                    margin={{ top: 10, right: 12, bottom: 20, left: 12 }}
                                    height={95}
                                    slotProps={{ legend: { hidden: true } }}
                                    sx={{
                                      [`& .${lineElementClasses.root}`]: { stroke: kpi.color, strokeWidth: 2 },
                                      [`& .${markElementClasses.root}`]: { r: 2.5 },
                                      [`.${axisClasses.left}`]: { display: 'none' },
                                      [`.${axisClasses.bottom} .${axisClasses.tickLabel}`]: { fontSize: '9px', fill: '#64748b' },
                                    }}
                                  />
                                </Card>
                              </Grid>
                            ))}

                            {/* Row 3: Working Capital & Balance Sheet KPI Cards */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px', marginBottom: '4px' }}>
                                <AccountBalance sx={{ color: '#0f172a', fontSize: '24px' }} />
                                <Typography sx={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a' }}>
                                  Working Capital &amp; Balance Sheet {isMonthlyMode ? `(${activePeriodLabel})` : ''}
                                </Typography>
                              </div>
                            </Grid>
                            {[
                              { title: 'Accounts Receivable (AR)', subtitle: `${activeBalance.accountsReceivableCount} unpaid client invoice(s)${isMonthlyMode ? ` in ${activePeriodLabel}` : ''}`, value: activeBalance.accountsReceivable, color: '#0284c7', bg: '#e0f2fe', metric: 'accountsReceivable' },
                              { title: 'Accounts Payable (AP)', subtitle: `${activeBalance.accountsPayableCount} unpaid supplier bill(s)${isMonthlyMode ? ` in ${activePeriodLabel}` : ''}`, value: activeBalance.accountsPayable, color: '#b45309', bg: '#fef3c7', metric: 'accountsPayable' },
                              { title: 'Customer Credit Liability', subtitle: `${cfoBalance.customerCreditCount} live canonical balance(s)`, value: cfoBalance.customerCreditLiability, color: '#0d47a1', bg: '#e0e7ff', metric: 'customerCredit' },
                              { title: isMonthlyMode ? `Credit-Account Offsets (${shortMonths[selectedMonthIdx]})` : 'Credit-Account Offsets (YTD)', subtitle: 'Non-cash credit applied to invoices', value: activeCash.creditApplied, color: '#475569', bg: '#f1f5f9', metric: 'creditApplied' },
                            ].map((wc) => (
                              <Grid item xs={12} sm={6} lg={3} key={wc.metric}>
                                <Card
                                  onClick={() => openAuditDrilldown(wc.metric)}
                                  sx={{
                                    borderRadius: '14px',
                                    boxShadow: '0 4px 15px -2px rgba(0,0,0,0.04)',
                                    border: '1px solid #e2e8f0',
                                    borderLeft: `4px solid ${wc.color}`,
                                    p: 2,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 20px -4px rgba(0,0,0,0.1)' }
                                  }}
                                >
                                  <Typography sx={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{wc.title}</Typography>
                                  <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, color: wc.color, mt: 0.5 }}>{fmtUsd(wc.value)}</Typography>
                                  <Typography sx={{ fontSize: '0.75rem', color: '#64748b', mt: 0.25 }}>{wc.subtitle}</Typography>
                                </Card>
                              </Grid>
                            ))}

                            {/* Section: Accounting & Taxes */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px', marginBottom: '8px' }}>
                                <AccountBalance sx={{ color: '#0f172a', fontSize: '26px' }} />
                                <Typography sx={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>Accounting &amp; Taxes</Typography>
                              </div>
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 15px -2px rgba(0,0,0,0.05)',
                                  border: '1px solid #e2e8f0',
                                  p: 2.5,
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 20px -2px rgba(0,0,0,0.1)' }
                                }}
                                onClick={() => handleClick(15, 'All')}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                      <AccountBalance sx={{ color: '#ffffff', fontSize: '26px' }} />
                                    </div>
                                    <div>
                                      <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a' }}>VAT Statement Account ({activePeriodLabel})</Typography>
                                      <Typography sx={{ fontSize: '0.82rem', color: '#64748b' }}>
                                        Collected (TVA +): {fmtUsd(activeVat.collected)} · Paid (TVA -): {fmtUsd(activeVat.paid)}
                                      </Typography>
                                    </div>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <span style={{
                                      display: 'inline-block',
                                      padding: '6px 14px',
                                      borderRadius: '20px',
                                      fontWeight: 'bold',
                                      fontSize: '14px',
                                      backgroundColor: activeVat.netVat >= 0 ? '#dbeafe' : '#fee2e2',
                                      color: activeVat.netVat >= 0 ? '#1d4ed8' : '#b91c1c'
                                    }}>
                                      {fmtUsd(Math.abs(activeVat.netVat))} ({activeVat.status})
                                    </span>
                                  </div>
                                </div>
                              </Card>
                            </Grid>

                            {/* Interactive Month / Year Picker Dialog (matches Mobile) */}
                            <Dialog disableEnforceFocus disableRestoreFocus
                              open={periodPickerOpen}
                              onClose={() => setPeriodPickerOpen(false)}
                              fullWidth
                              maxWidth="xs"
                              PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}
                            >
                              <DialogTitle sx={{ pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <IconButton size="small" onClick={() => setPeriodPickerYear((y) => y - 1)} sx={{ color: '#30368a' }}>
                                  <ChevronLeftIcon />
                                </IconButton>
                                <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e293b' }}>
                                  {periodPickerYear}
                                </Typography>
                                <IconButton size="small" onClick={() => setPeriodPickerYear((y) => y + 1)} sx={{ color: '#30368a' }}>
                                  <ChevronRightIcon />
                                </IconButton>
                              </DialogTitle>
                              <DialogContent sx={{ pt: 1 }}>
                                <Grid container spacing={1}>
                                  {shortMonths.map((label, idx) => {
                                    const isSel = isMonthlyMode && selectedYearNum === periodPickerYear && selectedMonthIdx === idx;
                                    return (
                                      <Grid item xs={4} key={label}>
                                        <Button
                                          fullWidth
                                          variant={isSel ? 'contained' : 'outlined'}
                                          onClick={() => handleSelectPeriodMonth(idx)}
                                          sx={{
                                            borderRadius: 2,
                                            py: 1,
                                            fontWeight: 700,
                                            textTransform: 'none',
                                            backgroundColor: isSel ? '#30368a' : 'transparent',
                                            borderColor: isSel ? '#30368a' : '#e2e8f0',
                                            color: isSel ? '#ffffff' : '#334155',
                                            '&:hover': {
                                              backgroundColor: isSel ? '#202a5a' : '#f1f5f9',
                                              borderColor: '#30368a'
                                            }
                                          }}
                                        >
                                          {label}
                                        </Button>
                                      </Grid>
                                    );
                                  })}
                                </Grid>
                                <Button
                                  fullWidth
                                  variant={!isMonthlyMode && selectedYearNum === periodPickerYear ? 'contained' : 'outlined'}
                                  onClick={handleSelectPeriodYear}
                                  sx={{
                                    mt: 2,
                                    borderRadius: 2,
                                    py: 1,
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    backgroundColor: !isMonthlyMode && selectedYearNum === periodPickerYear ? '#30368a' : 'transparent',
                                    borderColor: '#30368a',
                                    color: !isMonthlyMode && selectedYearNum === periodPickerYear ? '#ffffff' : '#30368a'
                                  }}
                                >
                                  Full Year ({periodPickerYear})
                                </Button>
                              </DialogContent>
                              <DialogActions>
                                <Button onClick={() => setPeriodPickerOpen(false)} sx={{ color: '#64748b', fontWeight: 700 }}>
                                  Close
                                </Button>
                              </DialogActions>
                            </Dialog>
                            <Grid item xs={12} md={6}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 15px -2px rgba(0,0,0,0.05)',
                                  border: '1px solid #e2e8f0',
                                  borderLeft: '4px solid #0284c7',
                                  p: 2.5,
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 20px -2px rgba(0,0,0,0.1)' }
                                }}
                                onClick={() => openAuditDrilldown('servicesAndCustom')}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '1.05rem', fontWeight: 'bold', color: '#0f172a' }}>
                                      Services &amp; Custom Work Profitability ({dayjs(date).format('YYYY')})
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b', mt: 0.25 }}>
                                      Billed: {fmtUsd(cfoServicesCustom.revenue)} · IP-Backed Cost: {fmtUsd(cfoServicesCustom.cost)} ({cfoServicesCustom.invoiceCount} inv / {cfoServicesCustom.lineCount} lines)
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.75rem', color: '#475569', mt: 0.25 }}>
                                      Services: {fmtUsd(cfoServicesCustom.serviceRevenue)} (Cost {fmtUsd(cfoServicesCustom.serviceCost)}) · Custom/Manual: {fmtUsd(cfoServicesCustom.customRevenue)} (Cost {fmtUsd(cfoServicesCustom.customCost)})
                                    </Typography>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, color: cfoServicesCustom.grossProfit >= 0 ? '#16a34a' : '#dc2626' }}>
                                      {fmtUsd(cfoServicesCustom.grossProfit)}
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#0369a1' }}>
                                      Margin {Number(cfoServicesCustom.marginPct || 0).toFixed(1)}%
                                    </Typography>
                                  </div>
                                </div>
                              </Card>
                            </Grid>

                            {/* Section: Inventory & Customers */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', marginBottom: '8px' }}>
                                <Store sx={{ color: '#0f172a', fontSize: '26px' }} />
                                <Typography sx={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>Inventory & Customers</Typography>
                              </div>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 15px -2px rgba(0,0,0,0.05)',
                                  border: '1px solid #e2e8f0',
                                  p: 2.5,
                                  cursor: 'pointer',
                                  '&:hover': { transform: 'translateY(-2px)' }
                                }}
                                onClick={() => handleClick(10, 'Category')}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Active Store Inventory</Typography>
                                    <Typography sx={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#0284c7', mt: 0.5 }}>{totalItem.length} Items</Typography>
                                  </div>
                                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Store sx={{ color: '#0284c7', fontSize: '24px' }} />
                                  </div>
                                </div>
                              </Card>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 15px -2px rgba(0,0,0,0.05)',
                                  border: '1px solid #e2e8f0',
                                  p: 2.5,
                                  cursor: 'pointer',
                                  '&:hover': { transform: 'translateY(-2px)' }
                                }}
                                onClick={() => handleClick(10, 'Out of Stock')}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Out of Stock</Typography>
                                    <Typography sx={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#dc2626', mt: 0.5 }}>{totalOut.length} Items</Typography>
                                  </div>
                                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <ProductionQuantityLimitsIcon sx={{ color: '#dc2626', fontSize: '24px' }} />
                                  </div>
                                </div>
                              </Card>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 15px -2px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', p: 2.5 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Customer Directory</Typography>
                                    <Typography sx={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#059669', mt: 0.5 }}>{customer1.length} Accounts</Typography>
                                  </div>
                                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Person2Sharp sx={{ color: '#059669', fontSize: '24px' }} />
                                  </div>
                                </div>
                              </Card>
                            </Grid>

                            <Grid item xs={12} lg={8}>
                              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2, backgroundColor: '#ffffff' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                                  <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a' }}>
                                    Inventory Valuation &amp; Profitability ({opsScope === 'year' ? `Year ${selectedYearStr}` : 'All-Time'})
                                  </Typography>
                                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                    <Button size="small" variant={opsScope === 'year' ? 'contained' : 'outlined'} onClick={() => setOpsScope('year')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>
                                      Year {selectedYearStr}
                                    </Button>
                                    <Button size="small" variant={opsScope === 'all' ? 'contained' : 'outlined'} onClick={() => setOpsScope('all')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>
                                      All-Time
                                    </Button>
                                  </div>
                                </div>
                                <TableContainer sx={{ height: '380px', width: '100%', borderRadius: '8px' }}>
                                  <DataGrid
                                    rows={itemsValue}
                                    columns={columnsItemOut}
                                    sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f8fafc', fontWeight: 'bold' } }}
                                  />
                                </TableContainer>
                              </Card>
                            </Grid>
                            <Grid item xs={12} lg={4}>
                              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2, backgroundColor: '#ffffff' }}>
                                <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', mb: 1.5 }}>Customer Balances</Typography>
                                <TableContainer sx={{ height: '380px', width: '100%', borderRadius: '8px' }}>
                                  <DataGrid
                                    rows={customer}
                                    columns={columnCustomer}
                                    sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f8fafc', fontWeight: 'bold' } }}
                                  />
                                </TableContainer>
                              </Card>
                            </Grid>

                            {/* Section: Maintenance */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '16px', marginBottom: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <PriceChange sx={{ color: '#0f172a', fontSize: '26px' }} />
                                  <Typography sx={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>Maintenance Operations ({opsScope === 'year' ? `Year ${selectedYearStr}` : 'All-Time'})</Typography>
                                </div>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <Button size="small" variant={opsScope === 'year' ? 'contained' : 'outlined'} onClick={() => setOpsScope('year')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>Year {selectedYearStr}</Button>
                                  <Button size="small" variant={opsScope === 'all' ? 'contained' : 'outlined'} onClick={() => setOpsScope('all')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>All-Time</Button>
                                </div>
                              </div>
                            </Grid>
                            <Grid item xs={12} lg={4}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)',
                                  border: '1px solid #e2e8f0',
                                  p: 2.5,
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  cursor: 'pointer'
                                }}
                                onClick={() => handleClick(7, 'All')}
                              >
                                <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', mb: 1 }}>Maintenance Breakdown</Typography>
                                <PieChart
                                  series={[{ paddingAngle: 4, innerRadius: 42, outerRadius: 68, data: data2 }]}
                                  colors={palette2}
                                  margin={{ top: 5, bottom: 5, left: 5, right: 5 }}
                                  width={200}
                                  height={160}
                                  legend={{ hidden: true }}
                                />
                              </Card>
                            </Grid>
                            <Grid item xs={12} lg={8}>
                              <Grid container spacing={2}>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(7, 'Sell')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Total Sell</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2563eb' }}>${totalMaintenanceRevenue?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(7, 'Cost')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Total Cost</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#dc2626' }}>${totalMaintenanceCost?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(7, 'Labor')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Labor Fees</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#d97706' }}>${totalMaintenanceLaborFees?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(7, 'Revenue')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Operating Gain (Sell - Cost - Labor)</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: totalMaintenanceOperatingGain >= 0 ? '#059669' : '#dc2626' }}>{fmtUsd(totalMaintenanceOperatingGain)}</Typography>
                                  </Card>
                                </Grid>
                              </Grid>
                            </Grid>
                            <Grid item xs={12}>
                              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2, backgroundColor: '#ffffff' }}>
                                <TableContainer sx={{ height: '400px', width: '100%', borderRadius: '8px' }}>
                                  <DataGrid
                                    rows={scopedMaintenance}
                                    columns={columnMaintenance}
                                    sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f8fafc', fontWeight: 'bold' } }}
                                  />
                                </TableContainer>
                              </Card>
                            </Grid>

                            {/* Section: Project */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '16px', marginBottom: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <Sell sx={{ color: '#0f172a', fontSize: '26px' }} />
                                  <Typography sx={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>Project Management ({opsScope === 'year' ? `Year ${selectedYearStr}` : 'All-Time'})</Typography>
                                </div>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <Button size="small" variant={opsScope === 'year' ? 'contained' : 'outlined'} onClick={() => setOpsScope('year')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>Year {selectedYearStr}</Button>
                                  <Button size="small" variant={opsScope === 'all' ? 'contained' : 'outlined'} onClick={() => setOpsScope('all')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>All-Time</Button>
                                </div>
                              </div>
                            </Grid>
                            <Grid item xs={12} lg={4}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)',
                                  border: '1px solid #e2e8f0',
                                  p: 2.5,
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  cursor: 'pointer'
                                }}
                                onClick={() => handleClick(8, 'Revenue')}
                              >
                                <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', mb: 1 }}>Projects Performance</Typography>
                                <PieChart
                                  series={[{ paddingAngle: 4, innerRadius: 42, outerRadius: 68, data: data3 }]}
                                  colors={palette3}
                                  margin={{ top: 5, bottom: 5, left: 5, right: 5 }}
                                  width={200}
                                  height={160}
                                  legend={{ hidden: true }}
                                />
                              </Card>
                            </Grid>
                            <Grid item xs={12} lg={8}>
                              <Grid container spacing={2}>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(8, 'Sell')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Total Sell</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2563eb' }}>${projectSellInfo?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(8, 'Expenses')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Project Expenses</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#dc2626' }}>${projectExpensesInfo?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(8, 'Item Cost')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Direct Item Cost</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#7c3aed' }}>${projectCostInfo?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={6}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(8, 'Revenue')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Net Project Profit</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#059669' }}>${projectRevenue?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                              </Grid>
                            </Grid>
                            <Grid item xs={12}>
                              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2, backgroundColor: '#ffffff' }}>
                                <TableContainer sx={{ height: '400px', width: '100%', borderRadius: '8px' }}>
                                  <DataGrid
                                    rows={projectWithAll}
                                    columns={columnProject}
                                    sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f8fafc', fontWeight: 'bold' } }}
                                  />
                                </TableContainer>
                              </Card>
                            </Grid>

                            {/* Section: Invoices */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '16px', marginBottom: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <Receipt sx={{ color: '#0f172a', fontSize: '26px' }} />
                                  <Typography sx={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>Commercial Invoices ({opsScope === 'year' ? `Year ${selectedYearStr}` : 'All-Time'})</Typography>
                                </div>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <Button size="small" variant={opsScope === 'year' ? 'contained' : 'outlined'} onClick={() => setOpsScope('year')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>Year {selectedYearStr}</Button>
                                  <Button size="small" variant={opsScope === 'all' ? 'contained' : 'outlined'} onClick={() => setOpsScope('all')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>All-Time</Button>
                                </div>
                              </div>
                            </Grid>
                            <Grid item xs={12} lg={4}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)',
                                  border: '1px solid #e2e8f0',
                                  p: 2.5,
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  cursor: 'pointer'
                                }}
                                onClick={() => handleClick(9, 'Revenue')}
                              >
                                <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', mb: 1 }}>Invoices Overview</Typography>
                                <PieChart
                                  series={[{ paddingAngle: 4, innerRadius: 42, outerRadius: 68, data: data4 }]}
                                  colors={palette}
                                  margin={{ top: 5, bottom: 5, left: 5, right: 5 }}
                                  width={200}
                                  height={160}
                                  legend={{ hidden: true }}
                                />
                              </Card>
                            </Grid>
                            <Grid item xs={12} lg={8}>
                              <Grid container spacing={2}>
                                <Grid item xs={4}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(9, 'Sell')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Total Sell</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2563eb' }}>${totalSellInvoice?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={4}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(9, 'Cost')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Total Cost</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#dc2626' }}>${totalCostInvoice?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={4}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(9, 'Revenue')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Net Invoice Margin</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#059669' }}>${invoiceRevenue?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                              </Grid>
                            </Grid>
                            <Grid item xs={12}>
                              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2, backgroundColor: '#ffffff' }}>
                                <TableContainer sx={{ height: '400px', width: '100%', borderRadius: '8px' }}>
                                  <DataGrid
                                    rows={filterInvoice}
                                    columns={columnInvoice}
                                    sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f8fafc', fontWeight: 'bold' } }}
                                  />
                                </TableContainer>
                              </Card>
                            </Grid>

                            {/* Section: Point of Sale (Shop) */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '16px', marginBottom: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <Storefront sx={{ color: '#0f172a', fontSize: '26px' }} />
                                  <Typography sx={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>Point of Sale (Shop) ({opsScope === 'year' ? `Year ${selectedYearStr}` : 'All-Time'})</Typography>
                                </div>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <Button size="small" variant={opsScope === 'year' ? 'contained' : 'outlined'} onClick={() => setOpsScope('year')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>Year {selectedYearStr}</Button>
                                  <Button size="small" variant={opsScope === 'all' ? 'contained' : 'outlined'} onClick={() => setOpsScope('all')} sx={{ textTransform: 'none', borderRadius: '16px', fontSize: '11.5px', py: 0.25 }}>All-Time</Button>
                                </div>
                              </div>
                            </Grid>
                            <Grid item xs={12} lg={4}>
                              <Card
                                sx={{
                                  borderRadius: '16px',
                                  boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)',
                                  border: '1px solid #e2e8f0',
                                  p: 2.5,
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  cursor: 'pointer'
                                }}
                                onClick={() => handleClick(11, 'All')}
                              >
                                <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', mb: 1 }}>POS Overview</Typography>
                                <PieChart
                                  series={[{ paddingAngle: 4, innerRadius: 42, outerRadius: 68, data: data5 }]}
                                  colors={palette}
                                  margin={{ top: 5, bottom: 5, left: 5, right: 5 }}
                                  width={200}
                                  height={160}
                                  legend={{ hidden: true }}
                                />
                              </Card>
                            </Grid>
                            <Grid item xs={12} lg={8}>
                              <Grid container spacing={2}>
                                <Grid item xs={4}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(11, 'Sell')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Total Sell</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2563eb' }}>${totalPOSSellInvoice?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={4}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(11, 'Cost')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Total Cost</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#dc2626' }}>${totalPOSCostInvoice?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                                <Grid item xs={4}>
                                  <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', p: 2, cursor: 'pointer' }} onClick={() => handleClick(11, 'Revenue')}>
                                    <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>Net POS Margin</Typography>
                                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#059669' }}>${invoicePOSRevenue?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Typography>
                                  </Card>
                                </Grid>
                              </Grid>
                            </Grid>
                            <Grid item xs={12}>
                              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', p: 2, backgroundColor: '#ffffff' }}>
                                <TableContainer sx={{ height: '400px', width: '100%', borderRadius: '8px' }}>
                                  <DataGrid
                                    rows={scopedPosInvoice}
                                    columns={columnPOSInvoice}
                                    sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f8fafc', fontWeight: 'bold' } }}
                                  />
                                </TableContainer>
                              </Card>
                            </Grid>

                            {/* Section: Human Resources (Employee) */}
                            <Grid item xs={12}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', marginBottom: '8px' }}>
                                <GroupOutlined sx={{ color: '#0f172a', fontSize: '26px' }} />
                                <Typography sx={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#0f172a' }}>Human Resources</Typography>
                              </div>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Card sx={{ borderRadius: '16px', border: '1px solid #e2e8f0', p: 2.5 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Active Personnel</Typography>
                                    <Typography sx={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#0284c7', mt: 0.5 }}>{Employed && Employed.length} Active</Typography>
                                  </div>
                                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <GroupOutlined sx={{ color: '#0284c7', fontSize: '24px' }} />
                                  </div>
                                </div>
                              </Card>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Card sx={{ borderRadius: '16px', border: '1px solid #e2e8f0', p: 2.5 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Resigned Staff</Typography>
                                    <Typography sx={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#d97706', mt: 0.5 }}>{EmployedResign && EmployedResign.length}</Typography>
                                  </div>
                                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <PersonAddDisabled sx={{ color: '#d97706', fontSize: '24px' }} />
                                  </div>
                                </div>
                              </Card>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Card sx={{ borderRadius: '16px', border: '1px solid #e2e8f0', p: 2.5 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Dismissed / Fired</Typography>
                                    <Typography sx={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#dc2626', mt: 0.5 }}>{EmployedFired && EmployedFired.length}</Typography>
                                  </div>
                                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <GroupRemove sx={{ color: '#dc2626', fontSize: '24px' }} />
                                  </div>
                                </div>
                              </Card>
                            </Grid>

                            <Grid item xs={12} lg={4}>
                              <Card 
                                sx={{ 
                                  borderRadius: '16px', 
                                  border: '1px solid #e2e8f0', 
                                  p: 2, 
                                  height: '400px', 
                                  backgroundColor: '#ffffff',
                                  transition: 'all 0.2s ease',
                                  '&:hover': {
                                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.08)',
                                    borderColor: '#93c5fd'
                                  }
                                }}
                              >
                                <div 
                                  onClick={() => handleClick(12, '')} 
                                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, cursor: 'pointer' }}
                                >
                                  <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 1, '&:hover': { color: '#2563eb' } }}>
                                    HR Announcements
                                  </Typography>
                                  <ViewTooltip title="Open Full Notification & Activity Report">
                                    <IconButton size="small" sx={{ color: '#2563eb', backgroundColor: '#eff6ff', '&:hover': { backgroundColor: '#dbeafe' } }}>
                                      <Visibility sx={{ fontSize: '18px' }} />
                                    </IconButton>
                                  </ViewTooltip>
                                </div>
                                <Divider sx={{ my: 1 }} />
                                <div style={{ height: '320px', overflowY: 'auto', paddingRight: '6px' }}>
                                  {notification && notification.length > 0 ? (
                                    notification.map((row) => {
                                      const isLogout = (row.person || '').toLowerCase().includes('logged out');
                                      const isLogin = (row.person || '').toLowerCase().includes('logged in');
                                      const dotColor = isLogout ? 'warning' : (isLogin ? 'success' : 'primary');
                                      return (
                                        <Timeline key={row._id} sx={{ [`& .${timelineItemClasses.root}:before`]: { flex: 0, padding: 0 } }}>
                                          <TimelineItem>
                                            <TimelineSeparator>
                                              <TimelineDot color={dotColor} sx={{ p: '4px' }} />
                                              <TimelineConnector />
                                            </TimelineSeparator>
                                            <TimelineContent sx={{ py: '4px', px: 1.5 }}>
                                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                                <Typography sx={{ fontSize: '12.5px', fontWeight: 'bold', color: '#0f172a' }}>
                                                  {row.person}
                                                </Typography>
                                                <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: '#475569', backgroundColor: '#f1f5f9', px: 0.8, py: 0.2, borderRadius: '4px', whiteSpace: 'nowrap' }}>
                                                  {row.dateNotification ? dayjs(row.dateNotification).format('HH:mm') : ''}
                                                </Typography>
                                              </div>
                                              <Typography sx={{ fontSize: '11.5px', color: '#64748b', mt: 0.25, lineHeight: 1.35 }}>
                                                {row.reason}
                                              </Typography>
                                            </TimelineContent>
                                          </TimelineItem>
                                        </Timeline>
                                      );
                                    })
                                  ) : (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '260px', color: '#94a3b8' }}>
                                      <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>No announcements recorded for today</Typography>
                                    </Box>
                                  )}
                                </div>
                              </Card>
                            </Grid>
                            <Grid item xs={12} lg={8}>
                              <Card sx={{ borderRadius: '16px', border: '1px solid #e2e8f0', p: 2, height: '400px', backgroundColor: '#ffffff' }}>
                                <Typography sx={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', mb: 1 }}>Today's Employee Attendance</Typography>
                                <TableContainer sx={{ height: '320px', width: '100%', borderRadius: '8px' }}>
                                  <Table size="small">
                                    <TableHead>
                                      <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                                        <TableCell sx={{ fontWeight: 'bold' }}>#</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Staff Name</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Check-In Time</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Remarks / Observation</TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      {employeeAttendance?.map((row, i) => (
                                        <TableRow key={row._id} hover>
                                          <TableCell>{i + 1}</TableCell>
                                          <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                                          <TableCell>{dayjs(row.timeIn).format('HH:mm')} AM</TableCell>
                                          <TableCell>{row.observation}</TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </TableContainer>
                              </Card>
                            </Grid>
                          </Grid> : ''
                      }
                      {
                        showInfo === 2 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <RevenueExpensesAll
                              onMonth={monthAllRevenueExpenses}
                              onPayment={payment}
                              onPayRoll={payRoll}
                              onItemPurChase={itemPurchase}
                              onExpenses={expenses}
                              allInvoices={allInvoices}
                              posInvoice={posInvoice}
                              type={metricType}
                              selectedYear={date}
                              customers={customer1}
                            />
                          </div> : ''
                      }
                      {
                        showInfo === 3 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <PaymentReportInf
                              onMonth={monthAllRevenueExpenses}
                              onPayment={payment}
                              selectedYear={date}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 4 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <DailyExpensesReportInfo
                              onMonth={monthAllRevenueExpenses}
                              onExpenses={expenses}
                              selectedYear={date}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 5 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <ItemPurchaseReportInfo
                              onMonth={monthAllRevenueExpenses}
                              onItemPurChase={itemPurchase}
                              selectedYear={date}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 6 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <PayRollReportInfo
                              onMonth={monthAllRevenueExpenses}
                              onPayRoll={payRoll}
                              selectedYear={date}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 7 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <MaintenanceReportInfo
                              onMonth={infoName}
                              onMaintenance={maintenance}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 8 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <ProjectReportInfo
                              onMonth={infoName}
                              onProjectName={projectWithAll}
                              onPayment={payment}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 9 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <InvoiceReportInfo
                              onMonth={infoName}
                              onInvoice={filterInvoice}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 11 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close
                                onClick={() => {
                                  if (focusPosRecord) {
                                    setFocusPosRecord(null);
                                    setShowInfo(16);
                                  } else {
                                    handleClick(1, '');
                                  }
                                }}
                                className='btnCustomer'
                                style={{ fontSize: '40px' }}
                              />
                            </section>
                            <PosReportInvoice
                              onMonth={infoName}
                              onInvoice={posInvoice}
                              focusPos={focusPosRecord}
                              onClearFocusPos={() => setFocusPosRecord(null)}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 10 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <ItemReportInfo
                              onMonth={infoName}
                              onItem={item}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 12 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <NotificationReportInfo
                              onMonth={infoName}
                              onNotification={notification}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 15 ?
                          <div>
                            <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                              <Close onClick={() => handleClick(1, '')} className='btnCustomer' style={{ fontSize: '40px' }} />
                            </section>
                            <VatAccountView
                              payments={payment}
                              expenses={expenses}
                              allInvoices={allInvoices}
                              posInvoices={posInvoice}
                              itemPurchase={itemPurchase}
                              selectedYear={dayjs(date).format('YYYY')}
                              onAction={setShowInfo}
                            />
                          </div>
                          : ''
                      }
                      {
                        showInfo === 16 ?
                          <div>
                            <DashboardAuditDrilldown
                              metric={auditMetric}
                              year={parseInt(dayjs(date).format('YYYY'), 10)}
                              initialMonth={auditMonth}
                              onBack={() => setShowInfo(1)}
                              onOpenPosReport={(row) => {
                                setFocusPosRecord(row);
                                setInfoName('Revenue');
                                setShowInfo(11);
                              }}
                            />
                          </div>
                          : ''
                      }
                    </div>
                    : (
                      <div>
                        <div className='projectSection1'>
                          <div className='projectSectionAdminView' style={{ justifyContent: 'center', textAlign: 'center', marginLeft: '260px', top: '30%', position: 'absolute' }}>
                            <h2>Welcome {user.data.userName}</h2>
                            <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                              <section style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <h2> {rateLabels.dailyRateLabel}: {primary.symbol} 1 = {formatSecondary(systemRate)} </h2>
                                <CurrencyExchangeIcon />
                              </section>
                            </div>
                          </div>
                        </div>
                      </div>)}

                </div>
              </Container>

            </Box>
          </Box>
        </div >)
      }
    </div >
  )
}

export default AdminHome
