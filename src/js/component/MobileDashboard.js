import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../features/auth/authSlice';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  IconButton,
  Fab,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Avatar
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import BuildIcon from '@mui/icons-material/Build';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import InventoryIcon from '@mui/icons-material/Inventory';
import PeopleIcon from '@mui/icons-material/People';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import StorefrontIcon from '@mui/icons-material/Storefront';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import BadgeIcon from '@mui/icons-material/Badge';
import AssignmentIcon from '@mui/icons-material/Assignment';
import dayjs from 'dayjs';
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { canAccessModule } from '../utils/permissionUtils';
import { ENDPOINT_URL } from '../apiConfig';

function formatCurrency(val) {
  try {
    if (isNaN(val) || val === null || val === undefined) return '$ 0.00';
    return '$ ' + Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  } catch (e) {
    return '$ 0.00';
  }
}

// ── PURE SVG DONUT CHART (100% WEBVIEW CRASH-PROOF) ──
function SvgDonutChart({ data = [], size = 180, strokeWidth = 26, centerLabel = '2026 FY' }) {
  try {
    const validData = Array.isArray(data) ? data : [];
    const total = validData.reduce((sum, d) => sum + (Number(d.value) || 0), 0) || 1;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    let accumulatedLength = 0;

    return (
      <Box sx={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
          {validData.map((slice, i) => {
            const val = Number(slice.value) || 0;
            const strokeLength = (val / total) * circumference;
            const offset = -accumulatedLength;
            accumulatedLength += strokeLength;

            return (
              <circle
                key={slice.id ?? i}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={slice.color || '#CBD5E1'}
                strokeWidth={strokeWidth}
                strokeDasharray={`${Math.max(strokeLength - 2, 0)} ${circumference}`}
                strokeDashoffset={offset}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        <Box sx={{ position: 'absolute', textAlign: 'center', px: 1 }}>
          <Typography variant="caption" sx={{ color: '#30368a', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', display: 'block' }}>
            {centerLabel}
          </Typography>
        </Box>
      </Box>
    );
  } catch (e) {
    return <Box sx={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Chart Preview</Box>;
  }
}

class DashboardErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error('MobileDashboard Error Boundary Caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ color: '#EF4444', fontWeight: 700 }}>Dashboard Notice</Typography>
          <Typography variant="body2" sx={{ color: '#64748B', mt: 1 }}>Refreshing metrics...</Typography>
        </Box>
      );
    }
    return this.props.children;
  }
}

function parseItemDate(item) {
  if (!item) return null;
  const raw = item.invoiceDate || item.expenseDate || item.itemPurchaseDate || item.month || item.paymentDate || item.date || item.dateField || item.purchaseDate || item.createdAt;
  if (!raw) return null;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
      const [d, m, y] = trimmed.split('/');
      return dayjs(`${y}-${m}-${d}`);
    }
  }
  const parsed = dayjs(raw);
  return parsed.isValid() ? parsed : null;
}

function MobileDashboardContent() {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);

  const userName = user?.data?.userName || '';
  const userRole = user?.data?.role || '';
  const isSuperOrCEO = userRole === 'CEO' || userName === 'GG';

  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(dayjs());
  const [viewMode, setViewMode] = useState('monthly'); // 'monthly' | 'yearly'
  const [financialSummary, setFinancialSummary] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const selectedYear = selectedMonth.year();

  const [systemRate, setSystemRate] = useState(() => {
    try {
      const local = localStorage.getItem('Rate');
      if (local) {
        const parsed = JSON.parse(local);
        const selectedBranch = localStorage.getItem('selectedBranch') || 'HQ';
        const branchRate = parsed.find(r => r.branchId === selectedBranch) || parsed.find(r => r.branchId === 'HQ') || parsed[0];
        return Number(branchRate?.rate) > 10 ? Number(branchRate.rate) : 2800;
      }
    } catch (e) {}
    return 2800;
  });

  const [maintenanceStats, setMaintenanceStats] = useState({ open: 0, pending: 0, converted: 0 });

  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    grossRevenue: 0,
    cogs: 0,
    totalExpenses: 0,
    inventoryPurchases: 0,
    currentReceivables: 0,
    overdueReceivables: 0,
    cashIn: 0,
    cashOut: 0,
    netIncome: 0,
    netMarginPct: 0,
    recentInvoices: []
  });

  const [anchorEl, setAnchorEl] = useState(null);
  const [grantAccess, setGrantAccess] = useState([]);
  const [hasInspectionReport, setHasInspectionReport] = useState(false);
  const [hasTechDailyReport, setHasTechDailyReport] = useState(false);
  const fabMenuOpen = Boolean(anchorEl);

  useEffect(() => {
    let isMounted = true;
    const fetchAccess = async () => {
      if (!user?.data?.id) return;
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const userAccess = res?.data?.data?.find(
          (row) => row.userID === user?.data?.id || (row.employeeName || '').trim().toLowerCase() === (user?.data?.userName || '').trim().toLowerCase()
        );
        if (isMounted && userAccess) {
          const mods = Array.isArray(userAccess.modules) ? userAccess.modules : [];
          setGrantAccess(mods);
          const irMod = mods.find((m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'inspectionreport');
          setHasInspectionReport(irMod ? Boolean(irMod.access?.readM) : userAccess.inspectionReport === true);
          const tdrMod = mods.find((m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'techniciandailyreport');
          setHasTechDailyReport(Boolean(tdrMod?.access?.readM));
        }
      } catch (err) {
        console.error('Error loading grantAccess in MobileDashboard:', err);
      }
    };
    fetchAccess();
    return () => { isMounted = false; };
  }, [user]);

  // Fetch live system exchange rate
  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/rate`);
        const rateData = res?.data?.data;
        if (Array.isArray(rateData) && rateData.length > 0) {
          const selectedBranch = localStorage.getItem('selectedBranch') || 'HQ';
          const branchRate = rateData.find(r => r.branchId === selectedBranch) || rateData.find(r => r.branchId === 'HQ') || rateData[0];
          const fetchedRate = branchRate?.rate || rateData[0]?.rate;
          if (fetchedRate) setSystemRate(parseFloat(fetchedRate));
        }
      } catch (e) {}
    };
    fetchRate();
  }, []);

  // For non-CEO users: fetch operational maintenance orders count without financial data
  useEffect(() => {
    if (!isSuperOrCEO) {
      const fetchMaint = async () => {
        try {
          const res = await cachedGet(`${ENDPOINT_URL}/maintenance?summary=true`);
          const orders = Array.isArray(res?.data?.data) ? res.data.data : [];
          const activeBranch = localStorage.getItem('selectedBranch') || 'HQ';
          
          // If technician has specific assignment, filter to their assigned orders
          const userTechOrders = orders.filter(o => {
            if (!o) return false;
            const matchesBranch = !o.branchId || activeBranch === 'ALL' || o.branchId === activeBranch;
            if (!matchesBranch) return false;
            // If technician, scope to their assigned orders
            if (userName && userName !== 'GG') {
              const assigned = String(o.technicianAssign || '').trim().toLowerCase();
              const current = String(userName).trim().toLowerCase();
              if (assigned && assigned !== current) return false;
            }
            return true;
          });

          // Open: status === 'Open' and not converted
          const openCount = userTechOrders.filter(o => {
            const st = String(o.status || '').toLowerCase();
            const isConverted = o.Converted === true || o.Converted === 'true' || st === 'converted';
            return st === 'open' && !isConverted;
          }).length;

          // Pending: status === 'Pending' and not converted
          const pendingCount = userTechOrders.filter(o => {
            const st = String(o.status || '').toLowerCase();
            const isConverted = o.Converted === true || o.Converted === 'true' || st === 'converted';
            return st === 'pending' && !isConverted;
          }).length;

          // Converted / Closed: Converted or Close
          const convertedCount = userTechOrders.filter(o => {
            const st = String(o.status || '').toLowerCase();
            return o.Converted === true || o.Converted === 'true' || st === 'converted' || st === 'close';
          }).length;

          setMaintenanceStats({
            open: openCount,
            pending: pendingCount,
            converted: convertedCount,
          });
        } catch (e) {
          console.error('Error fetching maintenance stats in MobileDashboard:', e);
        }
      };
      fetchMaint();
    }
  }, [isSuperOrCEO, userName]);

  const canCreate = (mod) => canAccessModule(user?.data, grantAccess, mod, 'create');

  // ONLY fetch canonical executive financial summary for CEO or Superuser (Rule 171: 100% aligned with Desktop)
  useEffect(() => {
    if (!isSuperOrCEO) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchDashboardData = async () => {
      try {
        const activeBranch = localStorage.getItem('selectedBranch') || 'HQ';
        const [resSummary, resRecent] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/dashboard/financial-summary?year=${encodeURIComponent(selectedYear)}&branchId=${encodeURIComponent(activeBranch)}`).catch(() => ({ data: { data: null } })),
          cachedGet(`${ENDPOINT_URL}/invoice-Information?page=1&limit=5&branchId=${encodeURIComponent(activeBranch)}`).catch(() => ({ data: { itemI: [] } }))
        ]);

        if (!isMounted) return;

        if (resSummary?.data?.data) {
          setFinancialSummary(resSummary.data.data);
        }
        const latestList = Array.isArray(resRecent?.data?.itemI)
          ? resRecent.data.itemI
          : (Array.isArray(resRecent?.data?.data) ? resRecent.data.data : []);
        setRecentInvoices(latestList.slice(0, 5));
      } catch (err) {
        console.error('Error in mobile dashboard fetch:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboardData();
    return () => { isMounted = false; };
  }, [isSuperOrCEO, selectedYear]);

  // Project canonical financialSummary into Month or Year mode (identical to Desktop AdminHome.js)
  useEffect(() => {
    const mIdx = selectedMonth.month();
    const isMonthly = viewMode === 'monthly';
    const pnl = financialSummary?.pnl || {};
    const cash = financialSummary?.cashFlow || {};
    const bal = financialSummary?.balanceSheet || {};

    let netRevenue = 0;
    let grossRevenue = 0;
    let cogs = 0;
    let opex = 0;
    let netProfit = 0;
    let netMarginPct = 0;
    let cashIn = 0;
    let cashOut = 0;
    let inventoryPurchases = 0;
    let currentRec = 0;
    let overdueRec = 0;

    if (isMonthly) {
      netRevenue = Number(pnl.monthly?.netRevenue?.[mIdx]?.total) || 0;
      grossRevenue = Number(pnl.monthly?.grossRevenue?.[mIdx]?.total) || 0;
      cogs = Number(pnl.monthly?.cogs?.[mIdx]?.total) || 0;
      const dailyExp = Number(pnl.monthly?.dailyExpenses?.[mIdx]?.total) || 0;
      const payrollVal = Number(pnl.monthly?.payroll?.[mIdx]?.total) || 0;
      opex = dailyExp + payrollVal;
      netProfit = netRevenue - cogs - opex;
      netMarginPct = netRevenue > 0 ? (netProfit / netRevenue) * 100 : 0;
      cashIn = Number(cash.monthly?.cashIn?.[mIdx]?.total) || 0;
      cashOut = Number(cash.monthly?.cashOut?.[mIdx]?.total) || 0;
      inventoryPurchases = Number(bal.monthlyInventoryPurchases?.[mIdx]?.total) || 0;
      const mAr = (bal.monthlyAccountsReceivable || [])[mIdx] || {};
      currentRec = Number(mAr.current) || 0;
      overdueRec = Number(mAr.overdue) || 0;
    } else {
      netRevenue = Number(pnl.netRevenue) || 0;
      grossRevenue = Number(pnl.grossRevenue) || 0;
      cogs = Number(pnl.cogs) || 0;
      opex = Number(pnl.opex) || 0;
      netProfit = Number(pnl.netProfit) || (netRevenue - cogs - opex);
      netMarginPct = Number(pnl.netMarginPct) || (netRevenue > 0 ? (netProfit / netRevenue) * 100 : 0);
      cashIn = Number(cash.cashIn) || 0;
      cashOut = Number(cash.cashOut) || 0;
      inventoryPurchases = Number(bal.inventoryPurchasesYTD) || 0;
      currentRec = Number(bal.accountsReceivableCurrent) || 0;
      overdueRec = Number(bal.accountsReceivableOverdue) || 0;
    }

    setMetrics({
      totalRevenue: netRevenue,
      grossRevenue,
      cogs,
      totalExpenses: opex,
      inventoryPurchases,
      currentReceivables: currentRec,
      overdueReceivables: overdueRec,
      cashIn,
      cashOut,
      netIncome: netProfit,
      netMarginPct,
      recentInvoices
    });
  }, [financialSummary, recentInvoices, selectedMonth, viewMode]);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(dayjs().year());

  const monthsList = [
    { label: 'Jan', full: 'January', idx: 0 },
    { label: 'Feb', full: 'February', idx: 1 },
    { label: 'Mar', full: 'March', idx: 2 },
    { label: 'Apr', full: 'April', idx: 3 },
    { label: 'May', full: 'May', idx: 4 },
    { label: 'Jun', full: 'June', idx: 5 },
    { label: 'Jul', full: 'July', idx: 6 },
    { label: 'Aug', full: 'August', idx: 7 },
    { label: 'Sep', full: 'September', idx: 8 },
    { label: 'Oct', full: 'October', idx: 9 },
    { label: 'Nov', full: 'November', idx: 10 },
    { label: 'Dec', full: 'December', idx: 11 }
  ];

  const handleOpenPicker = () => {
    setPickerYear(selectedMonth.year());
    setPickerOpen(true);
  };

  const handleSelectMonth = (monthIdx) => {
    setSelectedMonth(dayjs().year(pickerYear).month(monthIdx).date(1));
    setViewMode('monthly');
    setPickerOpen(false);
  };

  const handleSelectYearly = () => {
    setSelectedMonth(dayjs().year(pickerYear).month(0).date(1));
    setViewMode('yearly');
    setPickerOpen(false);
  };

  const chartData = [
    { id: 0, value: Math.max(0, metrics.cogs), label: 'COGS', color: '#F59E0B' },
    { id: 1, value: Math.max(0, metrics.totalExpenses), label: 'OpEx', color: '#EF4444' },
    { id: 2, value: Math.max(0, metrics.netIncome), label: 'Net Profit', color: '#10B981' },
    { id: 3, value: Math.max(0, metrics.cashIn), label: 'Cash In', color: '#3B82F6' }
  ].filter(s => s.value > 0);
  const safeChartData = chartData.length > 0 ? chartData : [{ id: 0, value: 1, label: 'No Data', color: '#E2E8F0' }];

  const periodLabel = viewMode === 'monthly' ? selectedMonth.format('MMMM YYYY') : `${selectedMonth.year()} FY`;

  // ── NON-CEO / STANDARD STAFF DASHBOARD (STRICT GRANT ACCESS ENFORCEMENT) ──
  if (!isSuperOrCEO) {
    const activeBranch = localStorage.getItem('selectedBranch') || 'HQ';
    const permittedCards = [
      {
        module: 'Maintenance-Order',
        altModule: 'Maintenance',
        title: 'Maintenance & Orders',
        desc: 'Job cards, service orders & equipment repair',
        icon: <BuildIcon sx={{ fontSize: 26, color: '#D97706' }} />,
        path: '/MaintenanceOrderAdmin',
        color: '#FEF3C7',
        badge: maintenanceStats.open > 0 ? `${maintenanceStats.open} Open` : null
      },
      {
        module: 'Item',
        altModule: 'Store',
        title: 'Items & Store',
        desc: 'Stock catalog, parts inventory & items lookup',
        icon: <InventoryIcon sx={{ fontSize: 26, color: '#30368a' }} />,
        path: '/ItemViewAdmin',
        color: '#E0E7FF'
      },
      {
        module: 'Customer',
        title: 'Customers Directory',
        desc: 'Client records, contacts & statements',
        icon: <PeopleIcon sx={{ fontSize: 26, color: '#059669' }} />,
        path: '/CustomerViewAdmin',
        color: '#D1FAE5'
      },
      {
        module: 'Invoice',
        title: 'Invoices',
        desc: 'Invoicing records and client billings',
        icon: <ReceiptIcon sx={{ fontSize: 26, color: '#2563EB' }} />,
        path: '/InvoiceViewAdmin',
        color: '#DBEAFE'
      },
      {
        module: 'Estimate',
        title: 'Quotations',
        desc: 'Price estimations and client proposals',
        icon: <RequestQuoteIcon sx={{ fontSize: 26, color: '#7C3AED' }} />,
        path: '/EstimateViewAdmin',
        color: '#EDE9FE'
      },
      {
        module: 'Expenses',
        title: 'Daily Expenses',
        desc: 'Expense entries & petty cash requests',
        icon: <MonetizationOnIcon sx={{ fontSize: 26, color: '#DB2777' }} />,
        path: '/DailyExpenses',
        color: '#FCE7F3'
      },
      {
        module: 'Point-Of-Sell',
        title: 'Point of Sale (POS)',
        desc: 'Retail counter sales and shop receipts',
        icon: <StorefrontIcon sx={{ fontSize: 26, color: '#0D9488' }} />,
        path: '/ReportPos',
        color: '#CCFBF1'
      },
      {
        module: 'Project',
        title: 'Projects',
        desc: 'Field projects, tasks and phases',
        icon: <AccountTreeIcon sx={{ fontSize: 26, color: '#4F46E5' }} />,
        path: '/ProjectViewAdmin',
        color: '#EEF2FF'
      },
      {
        module: 'Self-Attendance',
        specialFlag: true,
        title: 'My Attendance (QR)',
        desc: 'Scan branch QR & GPS to check in / out',
        icon: <BadgeIcon sx={{ fontSize: 26, color: '#15803D' }} />,
        path: '/SelfAttendance',
        color: '#DCFCE7'
      },
      {
        module: 'Employee',
        title: 'Employees & Attendance',
        desc: 'Staff directory & work check-in',
        icon: <BadgeIcon sx={{ fontSize: 26, color: '#0284C7' }} />,
        path: '/EmployeeViewAdminAll',
        color: '#E0F2FE'
      },
      {
        module: 'Inspection-Report',
        specialFlag: hasInspectionReport,
        title: 'Inspection Reports',
        desc: 'Field site inspections & technical reports',
        icon: <AssignmentIcon sx={{ fontSize: 26, color: '#0F766E' }} />,
        path: '/InspectionReportView',
        color: '#CCFBF1'
      },
      {
        module: 'Technician-Daily-Report',
        specialFlag: hasTechDailyReport,
        title: 'Technician Daily Report',
        desc: 'Daily field job logs & progress photos',
        icon: <AssignmentIcon sx={{ fontSize: 26, color: '#1D4ED8' }} />,
        path: '/TechnicianDailyReportView',
        color: '#DBEAFE'
      }
    ].filter(c => Boolean(c.specialFlag) || canAccessModule(user?.data, grantAccess, c.module, 'read') || (c.altModule && canAccessModule(user?.data, grantAccess, c.altModule, 'read')));

    return (
      <Box sx={{ width: '100%', pb: 3, boxSizing: 'border-box' }}>
        {/* 1. STAFF PROFILE & BRANCH WELCOME */}
        <Card
          sx={{
            borderRadius: 4,
            backgroundColor: '#ffffff',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            mb: 2,
            p: 2.5
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              sx={{
                bgcolor: '#30368a',
                color: '#ffffff',
                fontWeight: 800,
                width: 52,
                height: 52,
                fontSize: '1.4rem'
              }}
            >
              {userName ? userName.charAt(0).toUpperCase() : 'U'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }} noWrap>
                Welcome, {userName || 'Staff Member'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.8, mt: 0.6, flexWrap: 'wrap' }}>
                <Chip
                  label={userRole || 'Staff'}
                  size="small"
                  sx={{ backgroundColor: '#EEF2FF', color: '#30368a', fontWeight: 700, fontSize: '0.75rem' }}
                />
                <Chip
                  label={`Branch: ${activeBranch}`}
                  size="small"
                  sx={{ backgroundColor: '#F1F5F9', color: '#64748B', fontWeight: 600, fontSize: '0.75rem' }}
                />
              </Box>
            </Box>
          </Box>
        </Card>

        {/* 2. TODAY'S SYSTEM EXCHANGE RATE */}
        <Card
          sx={{
            borderRadius: 3.5,
            backgroundColor: '#30368a',
            color: '#ffffff',
            boxShadow: '0 4px 16px rgba(48, 54, 138, 0.25)',
            mb: 2.5,
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <CurrencyExchangeIcon sx={{ fontSize: 28, color: '#60A5FA' }} />
            <Box>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600, display: 'block' }}>
                TODAY'S EXCHANGE RATE
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#ffffff', mt: 0.2 }}>
                $ 1 = FC {systemRate}
              </Typography>
            </Box>
          </Box>
          <Chip
            label="Standard Rate"
            size="small"
            sx={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#ffffff', fontWeight: 700, fontSize: '0.7rem' }}
          />
        </Card>

        {/* 3. ASSIGNED MAINTENANCE STATUS (if maintenance permitted) */}
        {(canAccessModule(user?.data, grantAccess, 'Maintenance', 'read') || canAccessModule(user?.data, grantAccess, 'Maintenance-Order', 'read')) && (
          <Card sx={{ borderRadius: 3.5, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', mb: 2.5, p: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssignmentIcon sx={{ color: '#F59E0B', fontSize: 20 }} /> Maintenance Orders Status
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={grantAccess.some(r => r.moduleName === "Maintenance" && r.access.readM) || isSuperOrCEO ? 4 : 6}>
                <Box sx={{ p: 1.2, backgroundColor: '#FEF3C7', borderRadius: 2.5, textAlign: 'center' }}>
                  <Typography variant="caption" sx={{ color: '#D97706', fontWeight: 700, fontSize: '0.75rem', display: 'block' }}>Open</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#92400E', mt: 0.2 }}>{maintenanceStats.open}</Typography>
                </Box>
              </Grid>
              <Grid item xs={grantAccess.some(r => r.moduleName === "Maintenance" && r.access.readM) || isSuperOrCEO ? 4 : 6}>
                <Box sx={{ p: 1.2, backgroundColor: '#EFF6FF', borderRadius: 2.5, textAlign: 'center' }}>
                  <Typography variant="caption" sx={{ color: '#2563EB', fontWeight: 700, fontSize: '0.75rem', display: 'block' }}>Pending</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E40AF', mt: 0.2 }}>{maintenanceStats.pending}</Typography>
                </Box>
              </Grid>
              {(grantAccess.some(r => r.moduleName === "Maintenance" && r.access.readM) || isSuperOrCEO) && (
                <Grid item xs={4}>
                  <Box sx={{ p: 1.2, backgroundColor: '#ECFDF5', borderRadius: 2.5, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#059669', fontWeight: 700, fontSize: '0.75rem', display: 'block' }}>Converted</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#065F46', mt: 0.2 }}>{maintenanceStats.converted}</Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Card>
        )}

        {/* 4. PERMITTED MODULES DIRECTORY */}
        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#64748B', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.8rem', px: 0.5 }}>
          Authorized Workspace Modules ({permittedCards.length})
        </Typography>

        <Grid container spacing={1.5}>
          {permittedCards.map((card, idx) => (
            <Grid item xs={12} sm={6} key={idx}>
              <Card
                onClick={() => navigate(card.path)}
                sx={{
                  borderRadius: 3.5,
                  backgroundColor: '#ffffff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  border: '1px solid #F1F5F9',
                  '&:active': { transform: 'scale(0.98)', backgroundColor: '#F8FAFC' }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.8, minWidth: 0, flex: 1 }}>
                  <Box sx={{ width: 48, height: 48, borderRadius: 3, backgroundColor: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {card.icon}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B', fontSize: '0.92rem' }} noWrap>
                        {card.title}
                      </Typography>
                      {card.badge && (
                        <Chip label={card.badge} size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, backgroundColor: '#FEF3C7', color: '#D97706' }} />
                      )}
                    </Box>
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.2 }} noWrap>
                      {card.desc}
                    </Typography>
                  </Box>
                </Box>
                <ArrowForwardIosIcon sx={{ fontSize: 14, color: '#94A3B8', ml: 1 }} />
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* 5. FLOATING ACTION BUTTON (FAB +) FILTERED TO AUTHORIZED CREATE ACTIONS */}
        {(canCreate('Invoice') || canCreate('Customer') || canCreate('Expenses') || canCreate('Maintenance')) && (
          <>
            <Fab
              color="primary"
              aria-label="add"
              onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{
                position: 'fixed',
                bottom: 75,
                right: 20,
                backgroundColor: '#30368a',
                '&:hover': { backgroundColor: '#202a5a' },
                boxShadow: '0 4px 16px rgba(48, 54, 138, 0.4)',
                zIndex: 1200
              }}
            >
              <AddIcon />
            </Fab>

            <Menu
              anchorEl={anchorEl}
              open={fabMenuOpen}
              onClose={() => setAnchorEl(null)}
              PaperProps={{
                sx: {
                  borderRadius: 3,
                  minWidth: 200,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
                }
              }}
            >
              {canCreate('Invoice') && (
                <MenuItem onClick={() => { setAnchorEl(null); navigate('/InvoiceForm'); }}>
                  <ListItemIcon><ReceiptIcon fontSize="small" sx={{ color: '#30368a' }} /></ListItemIcon>
                  <ListItemText primary="New Invoice" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
                </MenuItem>
              )}
              {canCreate('Customer') && (
                <MenuItem onClick={() => { setAnchorEl(null); navigate('/CustomerForm'); }}>
                  <ListItemIcon><PersonAddIcon fontSize="small" sx={{ color: '#10B981' }} /></ListItemIcon>
                  <ListItemText primary="New Customer" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
                </MenuItem>
              )}
              {canCreate('Expenses') && (
                <MenuItem onClick={() => { setAnchorEl(null); navigate('/DailyExpenseForm'); }}>
                  <ListItemIcon><ShoppingBagIcon fontSize="small" sx={{ color: '#EF4444' }} /></ListItemIcon>
                  <ListItemText primary="New Expense" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
                </MenuItem>
              )}
              {canCreate('Maintenance') && (
                <MenuItem onClick={() => { setAnchorEl(null); navigate('/MaintenanceFormView'); }}>
                  <ListItemIcon><BuildIcon fontSize="small" sx={{ color: '#F59E0B' }} /></ListItemIcon>
                  <ListItemText primary="New Maintenance" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
                </MenuItem>
              )}
            </Menu>
          </>
        )}
      </Box>
    );
  }

  // ── EXECUTIVE CEO DASHBOARD (WITH FINANCIAL METRICS & DONUT CHART) ──
  return (
    <Box sx={{ width: '100%', pb: 3, boxSizing: 'border-box' }}>
      {/* ── MONTH SELECTOR / DATE FILTER ── */}
      <Card
        sx={{
          borderRadius: 3.5,
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          mb: 1.5,
          p: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => setSelectedMonth(prev => prev.subtract(1, viewMode === 'monthly' ? 'month' : 'year'))}
            sx={{ color: '#30368a' }}
          >
            <ChevronLeftIcon />
          </IconButton>
          <Box
            onClick={handleOpenPicker}
            sx={{
              textAlign: 'center',
              minWidth: 120,
              cursor: 'pointer',
              px: 1,
              py: 0.5,
              borderRadius: 2,
              '&:active': { backgroundColor: '#F1F5F9' }
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B', fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
              {periodLabel} <ExpandMoreIcon sx={{ fontSize: 18, color: '#30368a' }} />
            </Typography>
            {!selectedMonth.isSame(dayjs(), viewMode === 'monthly' ? 'month' : 'year') && (
              <Typography
                variant="caption"
                onClick={(e) => { e.stopPropagation(); setSelectedMonth(dayjs()); setViewMode('monthly'); }}
                sx={{ color: '#30368a', fontWeight: 700, cursor: 'pointer', display: 'block', fontSize: '0.7rem' }}
              >
                Reset to Current
              </Typography>
            )}
          </Box>
          <IconButton
            size="small"
            onClick={() => setSelectedMonth(prev => prev.add(1, viewMode === 'monthly' ? 'month' : 'year'))}
            sx={{ color: '#30368a' }}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>

        {/* Toggle Mode: Monthly vs Yearly */}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Chip
            label="Month"
            size="small"
            onClick={() => setViewMode('monthly')}
            sx={{
              backgroundColor: viewMode === 'monthly' ? '#30368a' : '#F1F5F9',
              color: viewMode === 'monthly' ? '#ffffff' : '#64748B',
              fontWeight: 700,
              fontSize: '0.75rem',
              cursor: 'pointer'
            }}
          />
          <Chip
            label="Year"
            size="small"
            onClick={() => setViewMode('yearly')}
            sx={{
              backgroundColor: viewMode === 'yearly' ? '#30368a' : '#F1F5F9',
              color: viewMode === 'yearly' ? '#ffffff' : '#64748B',
              fontWeight: 700,
              fontSize: '0.75rem',
              cursor: 'pointer'
            }}
          />
        </Box>
      </Card>

      {/* ── 1. TOTAL RECEIVABLES & DONUT CHART (ZOHO STYLE) ── */}
      <Card
        sx={{
          borderRadius: 4,
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          mb: 2,
          overflow: 'hidden'
        }}
      >
        <CardContent sx={{ p: 2.5, pb: '16px !important' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Total Receivables
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.5 }}>
                {formatCurrency(metrics.currentReceivables + metrics.overdueReceivables)}
              </Typography>
            </Box>
            <Chip
              icon={<CalendarMonthIcon sx={{ fontSize: '15px !important', color: '#30368a !important' }} />}
              label={periodLabel}
              size="small"
              onClick={handleOpenPicker}
              sx={{
                backgroundColor: '#EEF2FF',
                color: '#30368a',
                fontWeight: 700,
                fontSize: '0.75rem',
                cursor: 'pointer',
                border: '1px solid #C7D2FE',
                '&:active': { transform: 'scale(0.96)' }
              }}
            />
          </Box>

          {/* Centered Pure SVG Donut Chart with Dynamic Period Label */}
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', my: 2.5 }}>
            <SvgDonutChart
              data={safeChartData}
              size={180}
              strokeWidth={26}
              centerLabel={viewMode === 'monthly' ? selectedMonth.format('MMM YYYY') : `${selectedMonth.year()} FY`}
            />
          </Box>

          {/* Split KPI Stat Card: [ Current ] vs [ Overdue ] */}
          <Box
            sx={{
              display: 'flex',
              border: '1px solid #E2E8F0',
              borderRadius: 3,
              overflow: 'hidden',
              mt: 1.5,
              backgroundColor: '#FAFAFA'
            }}
          >
            {/* Current */}
            <Box sx={{ flex: 1, p: 1.5, textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 700, fontSize: '0.8rem', display: 'block' }}>
                Current
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.2 }}>
                {formatCurrency(metrics.currentReceivables)}
              </Typography>
            </Box>

            {/* Overdue */}
            <Box sx={{ flex: 1, p: 1.5, textAlign: 'center' }}>
              <Typography variant="caption" sx={{ color: '#EF4444', fontWeight: 700, fontSize: '0.8rem', display: 'block' }}>
                Overdue
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.2 }}>
                {formatCurrency(metrics.overdueReceivables)}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* ── 2. QUICK KPI SUMMARY STATS (CANONICAL ACCRUAL P&L + CASH + STOCK PURCHASES) ── */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        <Grid item xs={6}>
          <Card sx={{ borderRadius: 3, p: 1.5, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Net Revenue (Excl. VAT)</Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#16A34A', mt: 0.5 }}>
              {formatCurrency(metrics.totalRevenue)}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card sx={{ borderRadius: 3, p: 1.5, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Direct Costs / COGS</Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#D97706', mt: 0.5 }}>
              {formatCurrency(metrics.cogs)}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card sx={{ borderRadius: 3, p: 1.5, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Operating Exp. (OpEx)</Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#DC2626', mt: 0.5 }}>
              {formatCurrency(metrics.totalExpenses)}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card sx={{ borderRadius: 3, p: 1.5, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
              Net Profit ({Number(metrics.netMarginPct || 0).toFixed(1)}%)
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: metrics.netIncome >= 0 ? '#2563EB' : '#DC2626', mt: 0.5 }}>
              {formatCurrency(metrics.netIncome)}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card sx={{ borderRadius: 3, p: 1.5, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>True Cash In</Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#059669', mt: 0.5 }}>
              {formatCurrency(metrics.cashIn)}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card sx={{ borderRadius: 3, p: 1.5, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Stock / Item Purchases</Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#7C3AED', mt: 0.5 }}>
              {formatCurrency(metrics.inventoryPurchases)}
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* ── 3. RECENT INVOICES CARD (ZOHO MOBILE LIST) ── */}
      <Card sx={{ borderRadius: 4, backgroundColor: '#ffffff', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', mb: 2 }}>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
            Recent Invoices
          </Typography>
          <IconButton size="small" onClick={() => navigate('/InvoiceViewAdmin')}>
            <ArrowForwardIosIcon sx={{ fontSize: 14, color: '#64748B' }} />
          </IconButton>
        </Box>

        <Box sx={{ p: 1 }}>
          {Array.isArray(metrics.recentInvoices) && metrics.recentInvoices.length > 0 ? (
            metrics.recentInvoices.map((inv, idx) => {
              if (!inv) return null;
              const amount = Number(inv.totalAmount || inv.totalInvoice || inv.total || 0);
              const invNum = inv.invoiceNumber || inv.invoiceNum || `INV-00${idx + 1}`;
              const client = inv.customerName?.customerName || inv.customerName || inv.clientName || 'Global Gate Client';
              return (
                <Box
                  key={inv._id || idx}
                  onClick={() => navigate(inv._id ? `/InvoiceViewAdminAll/${inv._id}` : '/InvoiceViewAdmin')}
                  sx={{
                    p: 1.5,
                    borderRadius: 2.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: '#F8FAFC' },
                    borderBottom: idx < metrics.recentInvoices.length - 1 ? '1px solid #F1F5F9' : 'none'
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1, pr: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }} noWrap>
                      {String(client)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                      {typeof invNum === 'number' ? `INV-${String(invNum).padStart(6, '0')}` : String(invNum)}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                      {formatCurrency(amount)}
                    </Typography>
                    {(() => {
                      const st = String(inv.status || 'SENT').toUpperCase();
                      let bg = '#EFF6FF';
                      let col = '#2563EB';
                      if (st === 'PAID') { bg = '#DCFCE7'; col = '#16A34A'; }
                      else if (st === 'PARTIALLY-PAID' || st === 'PARTIALLY PAID') { bg = '#FEF3C7'; col = '#D97706'; }
                      else if (st === 'OVERDUE' || st === 'VOID' || st === 'DECLINE') { bg = '#FEE2E2'; col = '#DC2626'; }
                      return (
                        <Chip label={st} size="small" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, backgroundColor: bg, color: col, mt: 0.3 }} />
                      );
                    })()}
                  </Box>
                </Box>
              );
            })
          ) : (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                No recent invoices recorded.
              </Typography>
            </Box>
          )}
        </Box>
      </Card>

      {/* ── 4. FLOATING ACTION BUTTON (FAB +) WITH QUICK CREATE MENU ── */}
      {(canCreate('Invoice') || canCreate('Customer') || canCreate('Expenses') || canCreate('Maintenance')) && (
        <>
          <Fab
            color="primary"
            aria-label="add"
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{
              position: 'fixed',
              bottom: 75,
              right: 20,
              backgroundColor: '#30368a',
              '&:hover': { backgroundColor: '#202a5a' },
              boxShadow: '0 4px 16px rgba(48, 54, 138, 0.4)',
              zIndex: 1200
            }}
          >
            <AddIcon />
          </Fab>

          <Menu
            anchorEl={anchorEl}
            open={fabMenuOpen}
            onClose={() => setAnchorEl(null)}
            PaperProps={{
              sx: {
                borderRadius: 3,
                minWidth: 200,
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
              }
            }}
          >
            {canCreate('Invoice') && (
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/InvoiceForm'); }}>
                <ListItemIcon><ReceiptIcon fontSize="small" sx={{ color: '#30368a' }} /></ListItemIcon>
                <ListItemText primary="New Invoice" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
              </MenuItem>
            )}
            {canCreate('Customer') && (
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/CustomerForm'); }}>
                <ListItemIcon><PersonAddIcon fontSize="small" sx={{ color: '#10B981' }} /></ListItemIcon>
                <ListItemText primary="New Customer" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
              </MenuItem>
            )}
            {canCreate('Expenses') && (
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/DailyExpenseForm'); }}>
                <ListItemIcon><ShoppingBagIcon fontSize="small" sx={{ color: '#EF4444' }} /></ListItemIcon>
                <ListItemText primary="New Expense" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
              </MenuItem>
            )}
            {canCreate('Maintenance') && (
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/MaintenanceFormView'); }}>
                <ListItemIcon><BuildIcon fontSize="small" sx={{ color: '#F59E0B' }} /></ListItemIcon>
                <ListItemText primary="New Maintenance" primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} />
              </MenuItem>
            )}
          </Menu>
        </>
      )}

      {/* ── 5. INTERACTIVE MONTH & YEAR PICKER MODAL ── */}
      <Dialog disableEnforceFocus disableRestoreFocus
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 4,
            width: '90%',
            maxWidth: 360,
            p: 1.5,
            backgroundColor: '#ffffff'
          }
        }}
      >
        <DialogTitle sx={{ p: 1, pb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton size="small" onClick={() => setPickerYear(y => y - 1)} sx={{ color: '#30368a' }}>
            <ChevronLeftIcon />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', fontSize: '1.15rem' }}>
            {pickerYear}
          </Typography>
          <IconButton size="small" onClick={() => setPickerYear(y => y + 1)} sx={{ color: '#30368a' }}>
            <ChevronRightIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 1 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
            {monthsList.map((m) => {
              const isSelected = selectedMonth.month() === m.idx && selectedMonth.year() === pickerYear && viewMode === 'monthly';
              const isCurrentMonth = dayjs().month() === m.idx && dayjs().year() === pickerYear;

              return (
                <Button
                  key={m.idx}
                  variant={isSelected ? 'contained' : 'outlined'}
                  onClick={() => handleSelectMonth(m.idx)}
                  sx={{
                    py: 1.2,
                    borderRadius: 3,
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    textTransform: 'none',
                    backgroundColor: isSelected ? '#30368a' : (isCurrentMonth ? '#EEF2FF' : 'transparent'),
                    color: isSelected ? '#ffffff' : (isCurrentMonth ? '#30368a' : '#334155'),
                    borderColor: isSelected ? '#30368a' : (isCurrentMonth ? '#C7D2FE' : '#E2E8F0'),
                    '&:hover': {
                      backgroundColor: isSelected ? '#202a5a' : '#F1F5F9',
                      borderColor: '#30368a'
                    }
                  }}
                >
                  {m.label}
                </Button>
              );
            })}
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 1, pt: 1.5, display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9' }}>
          <Button
            size="small"
            onClick={() => {
              setSelectedMonth(dayjs());
              setViewMode('monthly');
              setPickerOpen(false);
            }}
            sx={{ color: '#30368a', fontWeight: 700, textTransform: 'none' }}
          >
            This Month
          </Button>
          <Button
            size="small"
            onClick={handleSelectYearly}
            sx={{ color: '#64748B', fontWeight: 700, textTransform: 'none' }}
          >
            Full Year {pickerYear}
          </Button>
          <Button
            size="small"
            onClick={() => setPickerOpen(false)}
            sx={{ color: '#94A3B8', textTransform: 'none' }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function MobileDashboard() {
  return (
    <DashboardErrorBoundary>
      <MobileDashboardContent />
    </DashboardErrorBoundary>
  );
}

export default MobileDashboard;
