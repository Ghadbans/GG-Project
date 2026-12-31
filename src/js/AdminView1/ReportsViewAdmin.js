import React, { useState, useEffect, useRef } from 'react';
import './view.css'
import SidebarDash from '../component/SidebarDash'
import {
  IconButton, styled, Typography, Box, TextField, Grid, Card,
  CardContent, Button, Divider, Stack, List, ListItemIcon,
  ListItemText, Collapse, Container, CssBaseline, Toolbar,
  ListSubheader, ListItemButton, Paper, CircularProgress, Chip
} from '@mui/material';
import {
  Assessment, MonetizationOn, Inventory, Groups, Engineering,
  Description, Receipt, LocalPrintshop, ExpandLess, ExpandMore,
  StarBorder, Person3Outlined, Logout, ChevronLeft, Menu as MenuIcon
} from '@mui/icons-material';
import MuiAppBar from '@mui/material/AppBar';
import MuiDrawer from '@mui/material/Drawer';
import { useDispatch, useSelector } from "react-redux";
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { computePurchaseOrderTotals } from '../utils/projectCostingUtils';
import { ENDPOINT_URL } from '../apiConfig';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';

dayjs.extend(customParseFormat);
import { useNavigate } from 'react-router-dom';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';
import ReactToPrint from 'react-to-print';
import Loader from '../component/Loader';
// Import existing report components
import RevenueExpensesAll from './PageView/DashboardInfo/RevenueExpensesAll';
import ItemReportInfo from './PageView/DashboardInfo/ItemReportInfo';
import MaintenanceReportInfo from './PageView/DashboardInfo/MaintenanceReportInfo';
import InvoiceReportInfo from './PageView/DashboardInfo/InvoiceReportInfo';
import PayRollReportInfo from './PageView/DashboardInfo/PayRollReportInfo';
import ProjectReportInfo from './PageView/DashboardInfo/ProjectReportInfo';
import DailyExpensesReportInfo from './PageView/DashboardInfo/DailyExpensesReportInfo';
import SalesByCustomerReport from './PageView/DashboardInfo/SalesByCustomerReport';
import POSAnalyticsReport from './PageView/DashboardInfo/POSAnalyticsReport';
import InventoryMovementReport from './PageView/DashboardInfo/InventoryMovementReport';
import InventoryValuationReport from './PageView/DashboardInfo/InventoryValuationReport';
import ARAgingReport from './PageView/DashboardInfo/ARAgingReport';
import SupplierReportInfo from './PageView/DashboardInfo/SupplierReportInfo';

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

const fmtUsd = (val) => {
  const n = Number(val);
  const safe = Number.isFinite(n) ? n : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}$${Math.abs(safe).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const KPICard = ({ title, value, subtitle, icon, color }) => (
  <Card sx={{ height: '100%', boxShadow: 3, borderLeft: `5px solid ${color}` }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography color="textSecondary" gutterBottom variant="overline" sx={{ fontSize: '0.7rem', fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#0f172a' }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.25 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box sx={{ color: color }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const ReportSection = ({ title, icon, items, open, onToggle, activeReport, onSelect }) => (
  <Box sx={{ mb: 2 }}>
    <ListItemButton onClick={onToggle} sx={{ borderRadius: 1, mb: 0.5, backgroundColor: open ? 'rgba(48, 54, 138, 0.04)' : 'transparent' }}>
      <ListItemIcon sx={{ color: '#30368a' }}>{icon}</ListItemIcon>
      <ListItemText primary={title} sx={{ fontWeight: 'bold' }} />
      {open ? <ExpandLess /> : <ExpandMore />}
    </ListItemButton>
    <Collapse in={open} timeout="auto" unmountOnExit>
      <List component="div" disablePadding>
        {items.map((item, index) => (
          <ListItemButton
            key={index}
            sx={{ pl: 4, borderRadius: 1, backgroundColor: activeReport === item.id ? 'rgba(48, 54, 138, 0.1)' : 'transparent' }}
            onClick={() => onSelect(item.id)}
          >
            <ListItemIcon>
              <StarBorder fontSize="small" color={activeReport === item.id ? "primary" : "inherit"} />
            </ListItemIcon>
            <ListItemText primary={item.label} sx={{ color: activeReport === item.id ? '#30368a' : 'inherit' }} />
          </ListItemButton>
        ))}
      </List>
    </Collapse>
  </Box>
);

function ReportsViewAdmin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const componentRef = useRef();

  const [sideBar, setSideBar] = useState(true);
  const [openSection, setOpenSection] = useState('financials');
  const [activeReport, setActiveReport] = useState('revenue');
  const [data, setData] = useState({
    items: [],
    invoices: [],
    expenses: [],
    payroll: [],
    payments: [],
    itemPurchases: [],
    maintenance: [],
    projects: [],
    pos: [],
    itemOut: [],
    suppliers: [],
    customers: []
  });
  const [loadingData, setLoadingData] = useState(true);
  const [financialSummary, setFinancialSummary] = useState(null);
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [subReportPeriodMode, setSubReportPeriodMode] = useState(null);

  useEffect(() => {
    setSubReportPeriodMode(null);
  }, [activeReport]);

  const yearFilterOverrideLabel = React.useMemo(() => {
    if (activeReport === 'ar_aging' || activeReport === 'supplier_payables') {
      return 'All Years (Live Balances)';
    }
    if (subReportPeriodMode === 'All') {
      return 'All Years (All Time)';
    }
    if (subReportPeriodMode === 'Custom') {
      return 'Multi-Year (Custom Range)';
    }
    return null;
  }, [activeReport, subReportPeriodMode]);
  const isYearFilterOverridden = Boolean(yearFilterOverrideLabel);

  const availableYears = React.useMemo(() => {
    const years = new Set([String(new Date().getFullYear())]);
    const getYear = (date) => {
      if (!date) return null;
      let d = dayjs(date, ['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY/MM/DD'], true);
      if (!d.isValid()) d = dayjs(date);
      return d.isValid() ? d.format('YYYY') : null;
    };

    data.invoices.forEach(i => { const y = getYear(i.invoiceDate || i.dateInvoice || i.date); if (y) years.add(y); });
    data.expenses.forEach(e => { const y = getYear(e.expenseDate); if (y) years.add(y); });
    data.payroll.forEach(p => { const y = getYear(p.month); if (y) years.add(y); });
    data.pos.forEach(p => { const y = getYear(p.invoiceDate || p.paymentDate); if (y) years.add(y); });

    const finalYears = Array.from(years).sort((a, b) => Number(b) - Number(a));
    return [...finalYears, 'All'];
  }, [data]);

  useEffect(() => {
    let active = true;
    const yearParam = selectedYear === 'All' ? 'ALL' : selectedYear;
    const branchId = localStorage.getItem('selectedBranch') || 'HQ';
    cachedGet(`${ENDPOINT_URL}/dashboard/financial-summary?year=${encodeURIComponent(yearParam)}&branchId=${encodeURIComponent(branchId)}`)
      .then(res => {
        if (active && res?.data?.data) {
          setFinancialSummary(res.data.data);
        }
      })
      .catch(err => console.error('Report Center financial summary error:', err));
    return () => { active = false; };
  }, [selectedYear]);

  const canonicalStats = React.useMemo(() => {
    const pnl = financialSummary?.pnl || {};
    const cash = financialSummary?.cashFlow || {};
    const bs = financialSummary?.balanceSheet || {};
    const invValFallback = (data.items || [])
      .filter(item => String(item.typeItem || '').toLowerCase() === 'goods')
      .reduce((sum, item) => sum + (Math.max(0, Number(item.itemQuantity || 0)) * Math.max(0, Number(item.itemCostPrice || 0))), 0);
    return {
      netRevenue: Number(pnl.netRevenue || 0),
      grossRevenue: Number(pnl.grossRevenue || 0),
      cogs: Number(pnl.cogs || 0),
      opex: Number(pnl.opex || 0),
      totalCosts: Number(pnl.cogs || 0) + Number(pnl.opex || 0),
      netProfit: Number(pnl.netProfit || 0),
      netMarginPct: Number(pnl.netMarginPct || 0),
      cashIn: Number(cash.cashIn || 0),
      cashOut: Number(cash.cashOut || 0),
      netCashFlow: Number(cash.netCashFlow || 0),
      inventoryValue: bs.inventoryValue !== undefined ? Number(bs.inventoryValue) : invValFallback
    };
  }, [financialSummary, data.items]);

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
  }, [dispatch, navigate]);

  const [grantAccess, setGrantAccess] = useState([]);
  const [isFetchingAccess, setIsFetchingAccess] = useState(true);

  useEffect(() => {
    if (user?.data?.id) {
      const fetchNumber = async () => {
        try {
          const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
          const userAccess = res.data?.data?.filter((row) => row.userID === user.data.id);
          if (userAccess.length > 0) {
            setGrantAccess(userAccess[0].modules);
          }
        } catch (error) {
          console.error('Error fetching access:', error);
        } finally {
          setIsFetchingAccess(false);
        }
      };
      fetchNumber();
    } else {
      // If user is not yet loaded into Redux, keep it loading
      setIsFetchingAccess(true);
    }
  }, [user]);

  const hasAccess = user?.data?.userName === 'GG' || user?.data?.role === 'CEO' || grantAccess.some(m => m.moduleName === 'Reports' && m.access.readM);

  useEffect(() => {
    if (isFetchingAccess) return;
    if (!hasAccess) {
      setLoadingData(false);
      return;
    }
    const fetchAllData = async () => {
      try {
        setLoadingData(true);
        const [
          resItems, resInvoices, resExpenses, resPayroll,
          resPayments, resItemPurchases, resMaintenance, resProjects,
          resPos, resItemOut, resItemReturn, resSuppliers, resCustomers, resPurchases
        ] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/item`),
          cachedGet(`${ENDPOINT_URL}/invoice?summary=true`),
          cachedGet(`${ENDPOINT_URL}/expense?summary=true`),
          cachedGet(`${ENDPOINT_URL}/payRoll`),
          cachedGet(`${ENDPOINT_URL}/payment`),
          cachedGet(`${ENDPOINT_URL}/itemPurchase?summary=true`),
          cachedGet(`${ENDPOINT_URL}/maintenance?summary=true`),
          cachedGet(`${ENDPOINT_URL}/projects`),
          cachedGet(`${ENDPOINT_URL}/pos?summary=true`),
          cachedGet(`${ENDPOINT_URL}/itemOut`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/itemReturn`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/Supplier`),
          cachedGet(`${ENDPOINT_URL}/customer`),
          cachedGet(`${ENDPOINT_URL}/purchase?summary=true`).catch(() => ({ data: { data: [] } }))
        ]);

        const rawInvoices = resInvoices.data?.data || [];
        const rawExpenses = resExpenses.data?.data || [];

        // Pre-index maps for O(N) enrichment instead of O(P * E) / O(PU * I) nested scans
        const invoiceByRef2 = new Map();
        const invoicesByProjectId = new Map();
        for (const inv of rawInvoices) {
          if (!inv) continue;
          const invSt = String(inv.status || '').trim().toLowerCase();
          if (['draft', 'decline', 'declined', 'void', 'voided', 'free of charge', 'cancelled', 'canceled'].includes(invSt)) continue;
          if (inv.ReferenceName2 && !invoiceByRef2.has(String(inv.ReferenceName2))) {
            invoiceByRef2.set(String(inv.ReferenceName2), inv);
          }
          const directProjId = inv.projectId ? String(inv.projectId) : (inv.Ref?._id ? String(inv.Ref._id) : '');
          if (directProjId) {
            if (!invoicesByProjectId.has(directProjId)) invoicesByProjectId.set(directProjId, []);
            invoicesByProjectId.get(directProjId).push(inv);
          }
        }
        const expensesByProjectId = new Map();
        for (const e of rawExpenses) {
          const pid = e?.accountNameInfo?._id ? String(e.accountNameInfo._id) : '';
          if (!pid) continue;
          if (!expensesByProjectId.has(pid)) expensesByProjectId.set(pid, []);
          expensesByProjectId.get(pid).push(e);
        }
        const rawItemsList = resItems.data?.data || [];
        const catalogItemMap = {};
        rawItemsList.forEach(it => {
          if (it && it._id) catalogItemMap[String(it._id)] = it;
        });
        const rawPurchases = (resPurchases.data?.data || []).map(row => ({
          ...row,
          // Rule 254: Canonical project costing (billed IP USD -> PR UNIT PRICE -> catalog itemCostPrice)
          infoCost: computePurchaseOrderTotals(row, { itemMap: catalogItemMap }).poTotalCostOut,
          RelatedInvoice: invoiceByRef2.get(String(row._id))
        }));
        const purchasesByProjectId = new Map();
        for (const p of rawPurchases) {
          // Rule 253: Prefer canonical projectId before legacy projectName._id
          const pid = p?.projectId
            ? String(p.projectId)
            : (p?.projectName?._id ? String(p.projectName._id) : (typeof p?.projectName === 'string' ? p.projectName : ''));
          if (!pid) continue;
          if (!purchasesByProjectId.has(pid)) purchasesByProjectId.set(pid, []);
          purchasesByProjectId.get(pid).push(p);
        }
        const enrichedProjects = (resProjects.data?.data || []).map(row => {
          const pid = String(row._id);
          const relatedExpenses = expensesByProjectId.get(pid) || [];
          const relatedPurchase = purchasesByProjectId.get(pid) || [];
          // Deduplicate invoices linked via purchase.RelatedInvoice OR direct inv.projectId
          const seenInvIds = new Set();
          const projectInvoices = [];
          relatedPurchase.forEach(p => {
            if (p.RelatedInvoice && !seenInvIds.has(String(p.RelatedInvoice._id))) {
              seenInvIds.add(String(p.RelatedInvoice._id));
              projectInvoices.push(p.RelatedInvoice);
            }
          });
          (invoicesByProjectId.get(pid) || []).forEach(inv => {
            if (!seenInvIds.has(String(inv._id))) {
              seenInvIds.add(String(inv._id));
              projectInvoices.push(inv);
            }
          });
          return {
            ...row,
            id: row._id,
            expenses: relatedExpenses,
            relatedPurchase,
            relatedInvoices: projectInvoices,
            totalSell: projectInvoices.reduce((s, inv) => s + (parseFloat(inv?.totalInvoice) || 0), 0),
            totalExpenses: relatedExpenses.reduce((s, i) => s + (parseFloat(i.total) || 0), 0),
            totalItemCost: relatedPurchase.reduce((s, i) => s + (parseFloat(i.infoCost) || 0), 0)
          };
        });
        const enrichedMaintenance = (resMaintenance.data?.data || []).map(row => ({
          ...row,
          id: row._id,
          technicianAssign: typeof row.technicianAssign === 'object' && row.technicianAssign !== null
            ? (row.technicianAssign.employeeName || row.technicianAssign.name || '')
            : String(row.technicianAssign || '').trim(),
          infoSell: (parseFloat(row.subTotal) || 0) || (row.items || []).reduce((sum, it) => sum + (parseFloat(it.itemAmount) || (parseFloat(it.itemQty || 0) * parseFloat(it.itemRate || 0)) || 0), 0),
          infoCost: (row.items || []).reduce((sum, it) => sum + ((parseFloat(it.itemOut !== undefined ? it.itemOut : (it.itemQty || 0)) * parseFloat(it.itemCost !== undefined ? it.itemCost : (it.costPrice || it.itemCostPrice || 0))) || 0), 0)
        }));

        const fetchedData = {
          items: resItems.data?.data || [],
          invoices: rawInvoices,
          expenses: rawExpenses,
          payroll: resPayroll.data?.data || [],
          payments: resPayments.data?.data || [],
          itemPurchases: resItemPurchases.data?.data || [],
          maintenance: enrichedMaintenance,
          projects: enrichedProjects,
          pos: resPos.data?.data || [],
          itemOut: Array.isArray(resItemOut.data?.data) ? resItemOut.data.data : (Array.isArray(resItemOut.data) ? resItemOut.data : []),
          itemReturn: Array.isArray(resItemReturn.data?.data) ? resItemReturn.data.data : (Array.isArray(resItemReturn.data) ? resItemReturn.data : []),
          suppliers: resSuppliers.data?.data || [],
          customers: resCustomers.data?.data || []
        };

        setData(fetchedData);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoadingData(false);
      }
    };
    fetchAllData();
  }, [hasAccess, isFetchingAccess]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }

  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };

  const handleToggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  const activeReportLabel = () => {
    const allItems = [
      { id: 'revenue', label: 'Revenue Centrals' },
      { id: 'item_report', label: 'Item Inventory' },
      { id: 'stock_val', label: 'Inventory Valuation' },
      { id: 'maintenance', label: 'Maintenance Analysis' },
      { id: 'projects', label: 'Project Profitability' },
      { id: 'payroll', label: 'Payroll Summary' },
      { id: 'daily_exp', label: 'Daily Expenses' },
      { id: 'sales_customer', label: 'Sales by Customer' },
      { id: 'pos_analysis', label: 'POS Sales Analysis' },
      { id: 'inventory_movement', label: 'Inventory Movement' },
      { id: 'ar_aging', label: 'A/R Aging Report' },
      { id: 'supplier_payables', label: 'Supplier Payables' }
    ];
    return allItems.find(i => i.id === activeReport)?.label || 'Report';
  };

  return (
    <div className='Homeemployee'>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="absolute" open={sideBar} sx={{ backgroundColor: '#30368a' }}>
          <Toolbar sx={{ pr: '24px' }}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="open drawer"
              onClick={toggleDrawer}
              sx={{ marginRight: '36px', ...(sideBar && { display: 'none' }) }}
            >
              <MenuIcon />
            </IconButton>
            <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
              Professional Report Center
            </Typography>
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
            <IconButton color="inherit" onClick={handleLogout}>
              <Logout style={{ color: 'white' }} />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={sideBar} onMouseEnter={() => setSideBar(true)} onMouseLeave={() => setSideBar(false)}>
          <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}>
            <IconButton onClick={toggleDrawer}>
              <ChevronLeft />
            </IconButton>
          </Toolbar>
          <Divider />
          <List sx={{ height: '700px' }}>
            <SidebarDash />
          </List>
        </Drawer>
        <Box component="main" sx={{ backgroundColor: '#f4f5f7', flexGrow: 1, height: '100vh', overflow: 'auto' }}>
          <Toolbar />
          <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            {isFetchingAccess ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                <CircularProgress />
              </Box>
            ) : !hasAccess ? (
              <Box sx={{ textAlign: 'center', mt: 10 }}>
                <Typography variant="h4" color="error">Access Denied</Typography>
                <Typography variant="body1">You do not have permission to view the Professional Report Center. Please contact GG for access.</Typography>
              </Box>
            ) : (
              <>
                {/* KPI Section */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#30368a' }}>
                    Performance Overview
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {isYearFilterOverridden && (
                      <Chip
                        size="small"
                        color="primary"
                        variant="outlined"
                        label={yearFilterOverrideLabel}
                        sx={{ fontWeight: 600, backgroundColor: '#eef2ff' }}
                      />
                    )}
                    <TextField
                      select
                      size="small"
                      label={isYearFilterOverridden ? 'Year (Overridden)' : 'Filter by Year'}
                      value={selectedYear}
                      disabled={isYearFilterOverridden}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      SelectProps={{ native: true }}
                      sx={{ width: 165 }}
                    >
                      {availableYears.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </TextField>
                  </Box>
                </Box>

                <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                      title="Net Revenue (Excl. VAT)"
                      value={fmtUsd(canonicalStats.netRevenue)}
                      subtitle={`Gross Billed: ${fmtUsd(canonicalStats.grossRevenue)}`}
                      icon={<MonetizationOn fontSize="large" />}
                      color="#16a34a"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                      title="COGS & Operating Exp."
                      value={fmtUsd(canonicalStats.totalCosts)}
                      subtitle={`COGS: ${fmtUsd(canonicalStats.cogs)} · OpEx: ${fmtUsd(canonicalStats.opex)}`}
                      icon={<Receipt fontSize="large" />}
                      color="#dc2626"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                      title="Net Profit (Accrual)"
                      value={fmtUsd(canonicalStats.netProfit)}
                      subtitle={`Net Margin: ${canonicalStats.netMarginPct.toFixed(1)}%`}
                      icon={<Assessment fontSize="large" />}
                      color={canonicalStats.netProfit >= 0 ? '#2563eb' : '#dc2626'}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                      title="Inventory Value (Stock)"
                      value={fmtUsd(canonicalStats.inventoryValue)}
                      subtitle={`Cash Flow: ${fmtUsd(canonicalStats.netCashFlow)} (In ${fmtUsd(canonicalStats.cashIn)})`}
                      icon={<Inventory fontSize="large" />}
                      color="#ed6c02"
                    />
                  </Grid>
                </Grid>

                {/* Main Content */}
                <Grid container spacing={3}>
                  <Grid item xs={12} md={3}>
                    <Card sx={{ boxShadow: 2 }}>
                      <CardContent sx={{ p: 0 }}>
                        <ListSubheader component="div" sx={{ py: 2, fontWeight: 'bold', fontSize: '1rem', backgroundColor: '#fff', color: '#30368a' }}>
                          Operational Reports
                        </ListSubheader>
                        <Divider />
                        <List sx={{ p: 1 }}>
                          <ReportSection
                            title="Financials"
                            icon={<MonetizationOn />}
                            open={openSection === 'financials'}
                            onToggle={() => handleToggleSection('financials')}
                            activeReport={activeReport}
                            onSelect={setActiveReport}
                            items={[
                              { id: 'revenue', label: 'Revenue Centrals' },
                              { id: 'daily_exp', label: 'Daily Expenses' },
                              { id: 'sales_customer', label: 'Sales by Customer' },
                              { id: 'ar_aging', label: 'A/R Aging View' },
                              { id: 'supplier_payables', label: 'Supplier Payables' }
                            ]}
                          />
                          <ReportSection
                            title="Inventory"
                            icon={<Inventory />}
                            open={openSection === 'inventory'}
                            onToggle={() => handleToggleSection('inventory')}
                            activeReport={activeReport}
                            onSelect={setActiveReport}
                            items={[
                              { id: 'item_report', label: 'Item Inventory' },
                              { id: 'stock_val', label: 'Stock Valuation' },
                              { id: 'inventory_movement', label: 'Movement Analysis' }
                            ]}
                          />
                          <ReportSection
                            title="Projects & Ops"
                            icon={<Engineering />}
                            open={openSection === 'ops'}
                            onToggle={() => handleToggleSection('ops')}
                            activeReport={activeReport}
                            onSelect={setActiveReport}
                            items={[
                              { id: 'maintenance', label: 'Maintenance' },
                              { id: 'projects', label: 'Project Info' },
                              { id: 'pos_analysis', label: 'POS Analysis' }
                            ]}
                          />
                          <ReportSection
                            title="HR & Payroll"
                            icon={<Groups />}
                            open={openSection === 'hr'}
                            onToggle={() => handleToggleSection('hr')}
                            activeReport={activeReport}
                            onSelect={setActiveReport}
                            items={[
                              { id: 'payroll', label: 'Payroll summary' }
                            ]}
                          />
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={9}>
                    <Card sx={{ height: '100%', minHeight: '650px', boxShadow: 2 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Description fontSize="small" /> {activeReportLabel()}
                          </Typography>
                          <Stack direction="row" spacing={1}>
                            <ReactToPrint
                              trigger={() => (
                                <Button variant="outlined" startIcon={<LocalPrintshop />} size="small">
                                  Print Report
                                </Button>
                              )}
                              content={() => componentRef.current}
                            />
                          </Stack>
                        </Box>
                        <Divider sx={{ mb: 2 }} />

                        <Box sx={{ p: 1, backgroundColor: '#fff', minHeight: '550px' }} ref={componentRef}>
                          {loadingData ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: 2 }}>
                              <CircularProgress size={48} sx={{ color: '#30368a' }} />
                              <Typography variant="body2" color="textSecondary">Loading report data...</Typography>
                            </Box>
                          ) : (
                            <>
                              {activeReport === 'revenue' && (
                                <RevenueExpensesAll
                                  onMonth=""
                                  selectedYear={selectedYear === 'All' ? null : new Date(Number(selectedYear), 0, 1)}
                                  onPayment={data.payments}
                                  onPayRoll={data.payroll}
                                  onItemPurChase={data.itemPurchases}
                                  onExpenses={data.expenses}
                                  allInvoices={data.invoices}
                                  posInvoice={data.pos}
                                  customers={data.customers}
                                  financialSummary={financialSummary}
                                  onPeriodModeChange={setSubReportPeriodMode}
                                />
                              )}
                              {activeReport === 'item_report' && (
                                <ItemReportInfo
                                  onMonth="Category"
                                  onItem={data.items}
                                />
                              )}
                              {activeReport === 'maintenance' && (
                                <MaintenanceReportInfo
                                  onMonth="All"
                                  selectedYear={selectedYear}
                                  onMaintenance={data.maintenance}
                                  onPeriodModeChange={setSubReportPeriodMode}
                                />
                              )}
                              {activeReport === 'daily_exp' && (
                                <DailyExpensesReportInfo
                                  onMonth=""
                                  selectedYear={selectedYear === 'All' ? null : new Date(Number(selectedYear), 0, 1)}
                                  onExpenses={data.expenses}
                                  onPeriodModeChange={setSubReportPeriodMode}
                                />
                              )}
                              {activeReport === 'ar_aging' && (
                                <ARAgingReport onInvoice={data.invoices} onPayment={data.payments} customers={data.customers} />
                              )}
                              {activeReport === 'payroll' && (
                                <PayRollReportInfo
                                  onMonth=""
                                  selectedYear={selectedYear === 'All' ? null : new Date(Number(selectedYear), 0, 1)}
                                  onPayRoll={data.payroll}
                                  onPeriodModeChange={setSubReportPeriodMode}
                                />
                              )}
                              {activeReport === 'projects' && (
                                <ProjectReportInfo
                                  onMonth="Revenue"
                                  onProjectName={selectedYear === 'All' ? data.projects : data.projects.filter(p => dayjs(p.visitDate || p.startDate || p.createdAt).format('YYYY') === selectedYear)}
                                  onPayment={data.payments}
                                />
                              )}
                              {activeReport === 'stock_val' && (
                                <InventoryValuationReport items={data.items} />
                              )}
                              {activeReport === 'sales_customer' && (
                                <SalesByCustomerReport
                                  selectedYear={selectedYear}
                                  onInvoice={data.invoices}
                                  onPos={data.pos}
                                  onPayment={data.payments}
                                  customers={data.customers}
                                  onPeriodModeChange={setSubReportPeriodMode}
                                />
                              )}
                              {activeReport === 'pos_analysis' && (
                                <POSAnalyticsReport
                                  selectedYear={selectedYear}
                                  onPos={data.pos}
                                  onPeriodModeChange={setSubReportPeriodMode}
                                />
                              )}
                              {activeReport === 'inventory_movement' && (
                                <InventoryMovementReport
                                  selectedYear={selectedYear}
                                  onInventoryIn={data.itemPurchases}
                                  onInventoryOut={data.itemOut}
                                  onInventoryReturn={data.itemReturn}
                                  onPos={data.pos}
                                  onPeriodModeChange={setSubReportPeriodMode}
                                />
                              )}
                              {activeReport === 'supplier_payables' && (
                                <SupplierReportInfo onSuppliers={data.suppliers} onItemPurchase={data.itemPurchases} />
                              )}
                            </>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </>
            )}
          </Container>
        </Box>
      </Box>
    </div>
  );
}

export default ReportsViewAdmin;
