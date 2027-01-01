import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import '../css/SidebarNew.scss';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PermIdentityIcon from '@mui/icons-material/PermIdentity';
import ListAltIcon from '@mui/icons-material/ListAlt';
import DescriptionIcon from '@mui/icons-material/Description';
import ReceiptIcon from '@mui/icons-material/Receipt';
import MovingIcon from '@mui/icons-material/Moving';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import EngineeringIcon from '@mui/icons-material/Engineering';
import {
  AccountBox,
  AssignmentInd,
  CurrencyExchange,
  ShoppingBagOutlined,
  Storefront,
} from '@mui/icons-material';
import RoomPreferencesIcon from '@mui/icons-material/RoomPreferences';
import {
  Box,
  Collapse,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Typography,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import StoreIcon from '@mui/icons-material/Store';
import Close from '@mui/icons-material/Close';
import CategoryIcon from '@mui/icons-material/Category';
import CampaignIcon from '@mui/icons-material/Campaign';
import AssignmentIcon from '@mui/icons-material/Assignment';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import GroupsIcon from '@mui/icons-material/Groups';
import PaymentIcon from '@mui/icons-material/Payment';
import ContactsIcon from '@mui/icons-material/Contacts';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import SideMaintenance from './SideMaintenance';
import SideMaintenanceMenu from './SideMaintenanceMenu';
import SideShop from './SideShop';
import SideBlockFactory from './SideBlockFactory';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentUser, selectCurrentTenant, setUser } from '../features/auth/authSlice';
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { ENDPOINT_URL } from '../apiConfig';
import pkg from '../../../package.json';

const isInstalledApp = typeof window !== 'undefined' && Boolean(
  window.electron ||
  (typeof navigator !== 'undefined' && /electron/i.test(navigator.userAgent)) ||
  (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) ||
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
);

const BLOCK_FACTORY_ROUTES = [
  '/FactoryProductsView',
  '/FactoryConfigView',
  '/FactoryProductionView',
  '/FactoryMixerView',
  '/FactoryDamageView',
  '/FactorySalesView',
  '/FactoryTrackingView',
  '/FactoryWorkerPaymentView',
  '/BlockConfigView',
  '/BlockProductionView',
  '/BlockMixerView',
  '/BlockDamageView',
  '/BlockSalesView',
  '/BlockTrackingView',
  '/WorkerPaymentView',
];

function resolveGroupForPath(pathname) {
  const p = String(pathname || '').toLowerCase();
  if (p === '/adminhome') return 'overview';
  if (
    p.startsWith('/customer') ||
    p.startsWith('/estimate') ||
    p.startsWith('/invoice') ||
    p.startsWith('/payment') ||
    p.startsWith('/pointofsale') ||
    p.startsWith('/sellshop') ||
    p.startsWith('/reportpos') ||
    p.startsWith('/marketing')
  ) {
    return 'sales';
  }
  if (
    p.startsWith('/item') ||
    p.startsWith('/supplier') ||
    p.startsWith('/storeitemdisplay') ||
    p.startsWith('/deliverynote') ||
    p.startsWith('/purchaseorder') ||
    p.startsWith('/factory') ||
    p.startsWith('/block') ||
    p.startsWith('/workerpayment')
  ) {
    return 'inventory';
  }
  if (
    p.startsWith('/project') ||
    p.startsWith('/purchase') ||
    p.startsWith('/maintenance') ||
    p.startsWith('/technicianstore') ||
    p.startsWith('/inspectionreport') ||
    p.startsWith('/techniciandailyreport') ||
    p.startsWith('/fleet')
  ) {
    return 'operations';
  }
  if (
    p.startsWith('/dailyexpense') ||
    p.startsWith('/expense') ||
    p.startsWith('/rate') ||
    p.startsWith('/report')
  ) {
    return 'finance';
  }
  if (
    p.startsWith('/tewm') ||
    p.startsWith('/employee') ||
    p.startsWith('/selfattendance') ||
    p.startsWith('/attendancekiosk') ||
    p.startsWith('/payroll')
  ) {
    return 'hr';
  }
  if (
    p.startsWith('/useraccount') ||
    p.startsWith('/rolepermission') ||
    p.startsWith('/grantaccess') ||
    p.startsWith('/settings') ||
    p.startsWith('/companyprofile') ||
    p.startsWith('/zaynhq') ||
    p.startsWith('/branchmanagement')
  ) {
    return 'admin';
  }
  return 'overview';
}

const DEFAULT_GROUP_STATE = {
  overview: true,
  sales: true,
  inventory: false,
  operations: false,
  finance: false,
  hr: false,
  admin: false,
};

function loadInitialGroupState(activeGroup) {
  try {
    const raw = sessionStorage.getItem('gg_sidebar_groups_open');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_GROUP_STATE, ...parsed, [activeGroup]: true };
      }
    }
  } catch (_) {}
  return { ...DEFAULT_GROUP_STATE, [activeGroup]: true };
}

function SidebarDash({ onView2, onView3, onView4, onView5, onView6, isSubmenu }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const isNestedSubmenu = Boolean(isSubmenu || onView2 || onView3 || onView4 || onView6);
  const isBlockFactoryRoute = BLOCK_FACTORY_ROUTES.includes(location.pathname);
  const isTechReportsRoute = /^\/(InspectionReport|TechnicianDailyReport)/i.test(location.pathname || '');
  const activeGroup = resolveGroupForPath(location.pathname);

  const [show1, setShow1] = useState(() => {
    if (onView3) return 3;
    if (onView4) return 4;
    if (onView5) return 5;
    if (onView6) return 6;
    if (isBlockFactoryRoute) return 5;
    return 1;
  });

  const [groupsOpen, setGroupsOpen] = useState(() => loadInitialGroupState(activeGroup));
  const [techReportsOpen, setTechReportsOpen] = useState(isTechReportsRoute);

  useEffect(() => {
    if (isBlockFactoryRoute) {
      setShow1(5);
    }
  }, [location.pathname, isBlockFactoryRoute]);

  useEffect(() => {
    if (isTechReportsRoute) {
      setTechReportsOpen(true);
    }
  }, [isTechReportsRoute]);

  useEffect(() => {
    setGroupsOpen((prev) => {
      if (prev[activeGroup]) return prev;
      const next = { ...prev, [activeGroup]: true };
      try {
        sessionStorage.setItem('gg_sidebar_groups_open', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  }, [activeGroup]);

  const toggleGroup = (key) => {
    setGroupsOpen((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        sessionStorage.setItem('gg_sidebar_groups_open', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  };

  const handleShow = (e) => {
    setShow1(e);
  };

  const handleNavClick = () => {
    setShow1(1);
    localStorage.removeItem('activeSidebarMenu');
    localStorage.removeItem('activeSidebarMenuE2');
  };

  useEffect(() => {
    localStorage.removeItem('activeSidebarMenu');
    localStorage.removeItem('activeSidebarMenuE2');
  }, []);

  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    if (user.data && user.data.id) {
      return;
    }

    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId && storesUserId !== 'null') {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`);
          const Name = res.data.data.employeeName;
          const Role = res.data.data.role;
          dispatch(setUser({ userName: Name, role: Role, id: res.data.data._id }));
        } catch (error) {
          console.error('Error fetching data:', error);
          setLoadingAccess(false);
          toast.error('Connection error. Please check your network.');
        }
      } else if (!user.data || !user.data.id) {
        navigate('/');
      }
    };
    fetchUser();
  }, [dispatch, user.data, navigate]);

  const [grantAccess, setGrantAccess] = useState([]);
  const [grantAccessDoc, setGrantAccessDoc] = useState(null);
  const [loadingAccess, setLoadingAccess] = useState(true);

  useEffect(() => {
    const fetchNumber = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const userAccess = res.data?.data?.find(
          (row) =>
            row.userID === user.data?.id ||
            (row.employeeName || '').trim().toLowerCase() === (user.data?.userName || '').trim().toLowerCase()
        );
        if (userAccess) {
          setGrantAccessDoc(userAccess);
          setGrantAccess(userAccess.modules || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Connection error. Please check your network.');
      } finally {
        setLoadingAccess(false);
      }
    };
    fetchNumber();
  }, [user]);

  const isGG = user.data?.userName === 'GG';
  const isCEO = user.data?.role === 'CEO';
  const isAdminRole = String(user.data?.role || '').trim().toUpperCase() === 'ADMIN';
  const currentTenant = useSelector(selectCurrentTenant);
  const hasSuperAdminAccess = Boolean(
    user?.data?.isSuperAdmin === true ||
    currentTenant?.isSuperAdmin === true ||
    (user?.data?.superAdminRole && user.data.superAdminRole !== 'none') ||
    (currentTenant?.superAdminRole && currentTenant.superAdminRole !== 'none')
  );

  const hasRead = (modName) =>
    grantAccess.some((row) => row.moduleName === modName && row.access?.readM === true);

  const customerAllowed = isGG || hasRead('Customer');
  const estimationAllowed = isGG || hasRead('Estimate');
  const invoiceAllowed = isGG || hasRead('Invoice');
  const paymentAllowed = isGG || hasRead('Payment');
  const dailyEAllowed = isGG || hasRead('Expenses');
  const projectAllowed = isGG || hasRead('Project');
  const purchaseAllowed = isGG || hasRead('Purchase');
  const maintenanceAllowed = isGG || hasRead('Maintenance') || hasRead('Maintenance-Order');
  const reportsAllowed = isGG || hasRead('Reports');
  const pRollAllowed = isGG || hasRead('Pay-Roll');
  const blockFactoryAllowed = isGG || hasRead('Block-Factory') || hasRead('Factory');
  const posAllowed = isGG || hasRead('Point-Of-Sell');
  const storeAllowed =
    isGG ||
    grantAccess.some(
      (row) =>
        ['Item', 'Supplier', 'Item-Out', 'Item-Return', 'Item-Purchase', 'Purchase-Order'].includes(row.moduleName) &&
        row.access?.readM === true
    );
  const rateAllowed = isGG || hasRead('Rate');
  const employeeAllowed = isGG || hasRead('Employee');
  const fleetAllowed = isGG || hasRead('Fleet Management');
  const hasMarketingAccess = isGG || Boolean(grantAccessDoc?.marketing) || hasRead('Marketing');

  const inspectionReportRow = grantAccess.find(
    (row) => String(row?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'inspectionreport'
  );
  const hasInspectionReportAccess =
    isGG || (inspectionReportRow ? Boolean(inspectionReportRow.access?.readM) : Boolean(grantAccessDoc?.inspectionReport));
  const techDailyReportRow = grantAccess.find(
    (row) => String(row?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'techniciandailyreport'
  );
  const hasTechDailyReportAccess = isGG || Boolean(techDailyReportRow?.access?.readM);
  const hasTechReportsAccess = hasInspectionReportAccess || hasTechDailyReportAccess;

  const activeStyle = { backgroundColor: '#30368a', color: 'white' };

  const renderGroupHeader = (groupKey, label) => {
    const isOpen = Boolean(groupsOpen[groupKey]);
    return (
      <ListItemButton
        onClick={() => toggleGroup(groupKey)}
        sx={{
          py: 0.55,
          px: 1.75,
          mt: groupKey === 'overview' ? 0.25 : 0.6,
          minHeight: 30,
          justifyContent: 'space-between',
          color: '#64748b',
          '&:hover': { backgroundColor: '#f1f5f9', color: '#30368a' },
        }}
      >
        <Typography
          variant="caption"
          noWrap
          sx={{
            fontWeight: 700,
            fontSize: '0.68rem',
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: 'inherit',
          }}
        >
          {label}
        </Typography>
        {isOpen ? (
          <ExpandLess sx={{ fontSize: 16, color: 'inherit', flexShrink: 0 }} />
        ) : (
          <ExpandMore sx={{ fontSize: 16, color: 'inherit', flexShrink: 0 }} />
        )}
      </ListItemButton>
    );
  };

  return (
    <>
      {show1 === 1 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 68px)' }}>
          <Box sx={{ flex: 1, pb: 1 }}>
            {/* 1. OVERVIEW */}
            {renderGroupHeader('overview', 'Overview')}
            <Collapse in={Boolean(groupsOpen.overview)} timeout="auto">
              <List component="div" disablePadding dense>
                <ListItemButton
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/AdminHome"
                  onClick={handleNavClick}
                  style={isActive('/AdminHome') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/AdminHome') ? activeStyle : null}>
                    <DashboardIcon />
                  </ListItemIcon>
                  <ListItemText primary="Dashboard" />
                </ListItemButton>
              </List>
            </Collapse>

            <Divider sx={{ my: 0.4, opacity: 0.6 }} />

            {/* 2. SALES & CLIENTS */}
            {renderGroupHeader('sales', 'Sales & Clients')}
            <Collapse in={Boolean(groupsOpen.sales)} timeout="auto">
              <List component="div" disablePadding dense>
                <ListItemButton
                  disabled={loadingAccess || !customerAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/CustomerViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/CustomerViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/CustomerViewAdmin') ? activeStyle : null}>
                    <PermIdentityIcon />
                  </ListItemIcon>
                  <ListItemText primary="Customer" />
                </ListItemButton>

                <ListItemButton
                  disabled={loadingAccess || !estimationAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/EstimateViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/EstimateViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/EstimateViewAdmin') ? activeStyle : null}>
                    <RequestQuoteIcon />
                  </ListItemIcon>
                  <ListItemText primary="Quotation" />
                </ListItemButton>

                <ListItemButton
                  disabled={loadingAccess || !invoiceAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/InvoiceViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/InvoiceViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/InvoiceViewAdmin') ? activeStyle : null}>
                    <DescriptionIcon />
                  </ListItemIcon>
                  <ListItemText primary="Invoice" />
                </ListItemButton>

                <ListItemButton
                  disabled={loadingAccess || !paymentAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/PaymentView"
                  onClick={handleNavClick}
                  style={isActive('/PaymentView') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/PaymentView') ? activeStyle : null}>
                    <MonetizationOnIcon />
                  </ListItemIcon>
                  <ListItemText primary="Payment" />
                </ListItemButton>

                {!(isNestedSubmenu || parseInt(onView4) === 2 || parseInt(onView4) === 4) && (
                  <ListItemButton
                    disabled={loadingAccess || !posAllowed}
                    sx={{ color: 'gray', py: 0.7 }}
                    onClick={() => handleShow(4)}
                  >
                    <ListItemIcon sx={{ color: 'gray' }}>
                      <Storefront />
                    </ListItemIcon>
                    <ListItemText primary="POS" />
                  </ListItemButton>
                )}

                {hasMarketingAccess && (
                  <ListItemButton
                    disabled={loadingAccess}
                    sx={{ color: 'gray', py: 0.7 }}
                    component={NavLink}
                    to="/MarketingViewAdmin"
                    onClick={handleNavClick}
                    style={isActive('/MarketingViewAdmin') ? activeStyle : null}
                  >
                    <ListItemIcon sx={{ color: 'gray' }} style={isActive('/MarketingViewAdmin') ? activeStyle : null}>
                      <CampaignIcon />
                    </ListItemIcon>
                    <ListItemText primary="Marketing" />
                  </ListItemButton>
                )}
              </List>
            </Collapse>

            <Divider sx={{ my: 0.4, opacity: 0.6 }} />

            {/* 3. INVENTORY & PRODUCTION */}
            {renderGroupHeader('inventory', 'Inventory & Production')}
            <Collapse in={Boolean(groupsOpen.inventory)} timeout="auto">
              <List component="div" disablePadding dense>
                {!(isNestedSubmenu || parseInt(onView3) === 2 || parseInt(onView3) === 3) && (
                  <ListItemButton
                    disabled={loadingAccess || !storeAllowed}
                    sx={{ color: 'gray', py: 0.7 }}
                    onClick={() => handleShow(3)}
                  >
                    <ListItemIcon sx={{ color: 'gray' }}>
                      <ListAltIcon />
                    </ListItemIcon>
                    <ListItemText primary="Store" />
                  </ListItemButton>
                )}

                {!isNestedSubmenu && (
                  <ListItemButton
                    disabled={loadingAccess || !blockFactoryAllowed}
                    sx={{ color: 'gray', py: 0.7 }}
                    onClick={() => handleShow(5)}
                  >
                    <ListItemIcon sx={{ color: 'gray' }}>
                      <CategoryIcon />
                    </ListItemIcon>
                    <ListItemText primary="FACTORY" />
                  </ListItemButton>
                )}
              </List>
            </Collapse>

            <Divider sx={{ my: 0.4, opacity: 0.6 }} />

            {/* 4. OPERATIONS & FIELD */}
            {renderGroupHeader('operations', 'Operations & Field')}
            <Collapse in={Boolean(groupsOpen.operations)} timeout="auto">
              <List component="div" disablePadding dense>
                <ListItemButton
                  disabled={loadingAccess || !projectAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/ProjectViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/ProjectViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/ProjectViewAdmin') ? activeStyle : null}>
                    <RoomPreferencesIcon />
                  </ListItemIcon>
                  <ListItemText primary="Project" />
                </ListItemButton>

                <ListItemButton
                  disabled={loadingAccess || !purchaseAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/PurchasesViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/PurchasesViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/PurchasesViewAdmin') ? activeStyle : null}>
                    <ReceiptIcon />
                  </ListItemIcon>
                  <ListItemText primary="Purchases Request" />
                </ListItemButton>

                {!(isNestedSubmenu || parseInt(onView6) === 6) && (
                  <ListItemButton
                    disabled={loadingAccess || !maintenanceAllowed}
                    sx={{ color: 'gray', py: 0.7 }}
                    onClick={() => handleShow(6)}
                  >
                    <ListItemIcon sx={{ color: 'gray' }}>
                      <EngineeringIcon />
                    </ListItemIcon>
                    <ListItemText primary="Maintenance" />
                  </ListItemButton>
                )}

                {hasTechReportsAccess && (
                  <>
                    <ListItemButton
                      disabled={loadingAccess}
                      sx={{ color: 'gray', py: 0.7 }}
                      onClick={() => setTechReportsOpen((prev) => !prev)}
                      style={isTechReportsRoute ? activeStyle : null}
                    >
                      <ListItemIcon sx={{ color: 'gray' }} style={isTechReportsRoute ? activeStyle : null}>
                        <AssignmentIcon />
                      </ListItemIcon>
                      <ListItemText primary="Tech Reports" />
                    </ListItemButton>
                    <Collapse in={techReportsOpen} timeout="auto" unmountOnExit>
                      <List component="div" disablePadding dense>
                        {hasInspectionReportAccess && (
                          <ListItemButton
                            disabled={loadingAccess}
                            sx={{ pl: 4, color: 'gray', py: 0.6 }}
                            component={NavLink}
                            to="/InspectionReportView"
                            onClick={handleNavClick}
                            style={/^\/InspectionReport/i.test(location.pathname || '') ? activeStyle : null}
                          >
                            <ListItemIcon
                              sx={{ minWidth: 34, color: 'gray' }}
                              style={/^\/InspectionReport/i.test(location.pathname || '') ? activeStyle : null}
                            >
                              <AssignmentIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary="Inspection Reports" />
                          </ListItemButton>
                        )}
                        {hasTechDailyReportAccess && (
                          <ListItemButton
                            disabled={loadingAccess}
                            sx={{ pl: 4, color: 'gray', py: 0.6 }}
                            component={NavLink}
                            to="/TechnicianDailyReportView"
                            onClick={handleNavClick}
                            style={/^\/TechnicianDailyReport/i.test(location.pathname || '') ? activeStyle : null}
                          >
                            <ListItemIcon
                              sx={{ minWidth: 34, color: 'gray' }}
                              style={/^\/TechnicianDailyReport/i.test(location.pathname || '') ? activeStyle : null}
                            >
                              <BuildCircleIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary="Technician Daily Report" />
                          </ListItemButton>
                        )}
                      </List>
                    </Collapse>
                  </>
                )}

                <ListItemButton
                  disabled={loadingAccess || !fleetAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/FleetViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/FleetViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/FleetViewAdmin') ? activeStyle : null}>
                    <DirectionsCarIcon />
                  </ListItemIcon>
                  <ListItemText primary="Fleet Management" />
                </ListItemButton>
              </List>
            </Collapse>

            <Divider sx={{ my: 0.4, opacity: 0.6 }} />

            {/* 5. FINANCE & ACCOUNTING */}
            {renderGroupHeader('finance', 'Finance & Accounting')}
            <Collapse in={Boolean(groupsOpen.finance)} timeout="auto">
              <List component="div" disablePadding dense>
                <ListItemButton
                  disabled={loadingAccess || !dailyEAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/DailyExpenses"
                  onClick={handleNavClick}
                  style={isActive('/DailyExpenses') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/DailyExpenses') ? activeStyle : null}>
                    <ShoppingBagOutlined />
                  </ListItemIcon>
                  <ListItemText primary="Daily Expenses" />
                </ListItemButton>

                <ListItemButton
                  disabled={loadingAccess || !rateAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/RateViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/RateViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/RateViewAdmin') ? activeStyle : null}>
                    <CurrencyExchange />
                  </ListItemIcon>
                  <ListItemText primary="Finance" />
                </ListItemButton>

                <ListItemButton
                  disabled={loadingAccess || !reportsAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/ReportsViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/ReportsViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/ReportsViewAdmin') ? activeStyle : null}>
                    <MovingIcon />
                  </ListItemIcon>
                  <ListItemText primary="Reports" />
                </ListItemButton>
              </List>
            </Collapse>

            <Divider sx={{ my: 0.4, opacity: 0.6 }} />

            {/* 6. HR & WORKFORCE */}
            {renderGroupHeader('hr', 'HR & Workforce')}
            <Collapse in={Boolean(groupsOpen.hr)} timeout="auto">
              <List component="div" disablePadding dense>
                <ListItemButton
                  disabled={loadingAccess || !employeeAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/TewmViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/TewmViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/TewmViewAdmin') ? activeStyle : null}>
                    <GroupsIcon />
                  </ListItemIcon>
                  <ListItemText primary="Employee" />
                </ListItemButton>

                <ListItemButton
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/SelfAttendance"
                  onClick={handleNavClick}
                  style={isActive('/SelfAttendance') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/SelfAttendance') ? activeStyle : null}>
                    <GroupsIcon />
                  </ListItemIcon>
                  <ListItemText primary="My Attendance" />
                </ListItemButton>

                <ListItemButton
                  disabled={loadingAccess || !pRollAllowed}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/PayRollViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/PayRollViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/PayRollViewAdmin') ? activeStyle : null}>
                    <PaymentIcon />
                  </ListItemIcon>
                  <ListItemText primary="PayRoll" />
                </ListItemButton>
              </List>
            </Collapse>

            <Divider sx={{ my: 0.4, opacity: 0.6 }} />

            {/* 7. ADMIN & SETTINGS */}
            {renderGroupHeader('admin', 'Admin & Settings')}
            <Collapse in={Boolean(groupsOpen.admin)} timeout="auto">
              <List component="div" disablePadding dense>
                <ListItemButton
                  disabled={!isCEO && !isGG}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/UserAccount"
                  onClick={handleNavClick}
                  style={isActive('/UserAccount') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/UserAccount') ? activeStyle : null}>
                    <AccountBox />
                  </ListItemIcon>
                  <ListItemText primary="User Account" />
                </ListItemButton>

                <ListItemButton
                  disabled={!isCEO && !isGG}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/RolePermission"
                  onClick={handleNavClick}
                  style={isActive('/RolePermission') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/RolePermission') ? activeStyle : null}>
                    <AssignmentInd />
                  </ListItemIcon>
                  <ListItemText primary="Grant Access" />
                </ListItemButton>

                <ListItemButton
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/SettingsViewAdmin"
                  onClick={handleNavClick}
                  style={isActive('/SettingsViewAdmin') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/SettingsViewAdmin') ? activeStyle : null}>
                    <ContactsIcon />
                  </ListItemIcon>
                  <ListItemText primary="User Profile" />
                </ListItemButton>

                <ListItemButton
                  disabled={!isCEO && !isGG}
                  sx={{ color: 'gray', py: 0.7 }}
                  component={NavLink}
                  to="/CompanyProfile"
                  onClick={handleNavClick}
                  style={isActive('/CompanyProfile') ? activeStyle : null}
                >
                  <ListItemIcon sx={{ color: 'gray' }} style={isActive('/CompanyProfile') ? activeStyle : null}>
                    <StoreIcon />
                  </ListItemIcon>
                  <ListItemText primary="Company Profile" />
                </ListItemButton>

                {(isCEO || isGG || isAdminRole || hasSuperAdminAccess) && (
                  <ListItemButton
                    sx={{ color: '#0369a1', py: 0.7 }}
                    component={NavLink}
                    to="/ZaynHQ"
                    onClick={handleNavClick}
                    style={isActive('/ZaynHQ') ? activeStyle : null}
                  >
                    <ListItemIcon sx={{ color: '#0369a1' }} style={isActive('/ZaynHQ') ? activeStyle : null}>
                      <SmartToyIcon />
                    </ListItemIcon>
                    <ListItemText primary="Zayn HQ" primaryTypographyProps={{ fontWeight: 700 }} />
                  </ListItemButton>
                )}

                {hasSuperAdminAccess && (
                  <ListItemButton
                    sx={{ color: '#30368a', py: 0.7 }}
                    component={NavLink}
                    to="/super-admin"
                    onClick={handleNavClick}
                    style={isActive('/super-admin') ? activeStyle : null}
                  >
                    <ListItemIcon sx={{ color: '#30368a' }} style={isActive('/super-admin') ? activeStyle : null}>
                      <AdminPanelSettingsIcon />
                    </ListItemIcon>
                    <ListItemText primary="SaaS Super Admin" primaryTypographyProps={{ fontWeight: 700 }} />
                  </ListItemButton>
                )}
              </List>
            </Collapse>
          </Box>

          <Box
            sx={{
              mt: 'auto',
              pt: 1.5,
              pb: 1.25,
              px: 1.5,
              fontSize: '0.7rem',
              color: 'lightgray',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            <span>Version: {pkg.version}</span>
            {!isInstalledApp && (
              <a
                href="https://api.globalgate.sarl/download"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#90caf9', textDecoration: 'none', fontSize: '0.68rem', fontWeight: 'bold' }}
                title="Download Mobile & Desktop Apps"
              >
                📲 Mobile & PC Apps
              </a>
            )}
          </Box>
        </Box>
      ) : null}

      {show1 === 3 ? (
        <div>
          <ListItemButton sx={{ color: 'gray' }} onClick={() => handleShow(1)}>
            <ListItemIcon sx={{ color: 'gray' }}>
              <Close />
            </ListItemIcon>
            <ListItemText primary="Close" />
          </ListItemButton>
          <Divider />
          <ListSubheader component="div" inset>
            Item Menu
          </ListSubheader>
          <SideMaintenance onView={3} isSubmenu={true} />
        </div>
      ) : null}

      {show1 === 4 ? (
        <div>
          <ListItemButton sx={{ color: 'gray' }} onClick={() => handleShow(1)}>
            <ListItemIcon sx={{ color: 'gray' }}>
              <Close />
            </ListItemIcon>
            <ListItemText primary="Close" />
          </ListItemButton>
          <Divider />
          <ListSubheader component="div" inset>
            POS Menu
          </ListSubheader>
          <SideShop onView={4} isSubmenu={true} />
        </div>
      ) : null}

      {show1 === 5 ? (
        <div>
          <ListItemButton sx={{ color: 'gray' }} onClick={() => handleShow(1)}>
            <ListItemIcon sx={{ color: 'gray' }}>
              <Close />
            </ListItemIcon>
            <ListItemText primary="Close" />
          </ListItemButton>
          <Divider />
          <ListSubheader component="div" inset>
            FACTORY Menu
          </ListSubheader>
          <SideBlockFactory grantAccess={grantAccess} user={user} />
        </div>
      ) : null}

      {show1 === 6 ? (
        <div>
          <ListItemButton sx={{ color: 'gray' }} onClick={() => handleShow(1)}>
            <ListItemIcon sx={{ color: 'gray' }}>
              <Close />
            </ListItemIcon>
            <ListItemText primary="Close" />
          </ListItemButton>
          <Divider />
          <ListSubheader component="div" inset>
            Maintenance Menu
          </ListSubheader>
          <SideMaintenanceMenu onView={6} isSubmenu={true} />
        </div>
      ) : null}
    </>
  );
}

export default SidebarDash;
