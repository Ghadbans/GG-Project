import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, selectCurrentTenant, logOut } from '../features/auth/authSlice';
import { handleUserLogout } from '../utils/authUtils';
import { canAccessModule } from '../utils/permissionUtils';
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { ENDPOINT_URL } from '../apiConfig';
import {
  Box,
  Drawer,
  Typography,
  IconButton,
  Avatar,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import InventoryIcon from '@mui/icons-material/Inventory';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ReceiptIcon from '@mui/icons-material/Receipt';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import EngineeringIcon from '@mui/icons-material/Engineering';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import BadgeIcon from '@mui/icons-material/Badge';
import StorefrontIcon from '@mui/icons-material/Storefront';
import BusinessIcon from '@mui/icons-material/Business';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from './NetworkLogoutIcon';
import pkg from '../../../package.json';

function MobileDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const currentTenant = useSelector(selectCurrentTenant);
  const hasSuperAdminAccess = Boolean(
    user?.data?.isSuperAdmin === true ||
    currentTenant?.isSuperAdmin === true ||
    (user?.data?.superAdminRole && user.data.superAdminRole !== 'none') ||
    (currentTenant?.superAdminRole && currentTenant.superAdminRole !== 'none')
  );

  const [salesOpen, setSalesOpen] = useState(true);
  const [storeOpen, setStoreOpen] = useState(true);
  const [maintenanceOpen, setMaintenanceOpen] = useState(true);
  const [techReportsOpen, setTechReportsOpen] = useState(true);
  const [grantAccess, setGrantAccess] = useState([]);
  const [hasInspectionReport, setHasInspectionReport] = useState(false);
  const [hasTechDailyReport, setHasTechDailyReport] = useState(false);

  useEffect(() => {
    const fetchAccess = async () => {
      if (!user?.data?.id) return;
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const userAccess = res?.data?.data?.find(
          (row) => row.userID === user?.data?.id || (row.employeeName || '').trim().toLowerCase() === (user?.data?.userName || '').trim().toLowerCase()
        );
        if (userAccess) {
          const mods = Array.isArray(userAccess.modules) ? userAccess.modules : [];
          setGrantAccess(mods);
          const irMod = mods.find((m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'inspectionreport');
          setHasInspectionReport(irMod ? Boolean(irMod.access?.readM) : userAccess.inspectionReport === true);
          const tdrMod = mods.find((m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'techniciandailyreport');
          setHasTechDailyReport(Boolean(tdrMod?.access?.readM));
        }
      } catch (err) {
        console.error('Error loading grantAccess in drawer:', err);
      }
    };
    if (open) {
      fetchAccess();
    }
  }, [open, user]);

  const userName = user?.data?.userName || 'GG ERP User';
  const userRole = user?.data?.role || 'Staff';

  const canAccess = (moduleName) => {
    return canAccessModule(user?.data, grantAccess, moduleName, 'read');
  };

  const handleNav = (path) => {
    navigate(path);
    onClose();
  };

  const handleLogout = () => {
    onClose();
    handleUserLogout(dispatch, navigate, user);
  };

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 290,
          maxWidth: '85vw',
          backgroundColor: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '4px 0 24px rgba(0,0,0,0.15)'
        }
      }}
    >
      {/* ── PROFILE HEADER ── */}
      <Box
        sx={{
          backgroundColor: '#30368a',
          color: '#ffffff',
          p: 2.5,
          pt: 3,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}
      >
        <IconButton
          onClick={onClose}
          size="small"
          sx={{ position: 'absolute', top: 12, right: 12, color: 'rgba(255,255,255,0.8)' }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <Avatar
            sx={{
              bgcolor: '#ffffff',
              color: '#30368a',
              fontWeight: 800,
              width: 46,
              height: 46,
              fontSize: '1.2rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
            }}
          >
            {userName.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2, color: '#ffffff' }} noWrap>
              {userName}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem' }} noWrap>
              Global Gate SARL • {userRole}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ── STRICT MODULE NAVIGATION TREE (FILTERED BY GRANT ACCESS) ── */}
      <Box sx={{ flex: 1, overflowY: 'auto', py: 1 }}>
        <List component="nav" dense disablePadding>
          {/* 1. Dashboard */}
          <ListItemButton onClick={() => handleNav('/AdminHome')} sx={{ py: 1, px: 2 }}>
            <ListItemIcon sx={{ minWidth: 38, color: '#30368a' }}>
              <DashboardIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Dashboard" primaryTypographyProps={{ fontSize: '0.9rem' }} />
          </ListItemButton>

          {/* 2. Customers */}
          {canAccess('Customer') && (
            <ListItemButton onClick={() => handleNav('/CustomerViewAdmin')} sx={{ py: 1, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                <PeopleIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Customers" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          )}

          {/* 3. Items / Store (Group: Items Catalog, Store Item Display + Image Search, Delivery Note) */}
          {(canAccess('Store') || canAccess('Item') || canAccess('Point-Of-Sell') || canAccess('Delivery-Note') || canAccess('Item-Out')) && (
            <>
              <ListItemButton onClick={() => setStoreOpen(!storeOpen)} sx={{ py: 1, px: 2 }}>
                <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                  <InventoryIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Items / Store" primaryTypographyProps={{ fontSize: '0.9rem' }} />
              </ListItemButton>
              <Collapse in={storeOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding dense>
                  {(canAccess('Store') || canAccess('Item')) && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/ItemViewAdmin')}>
                      <ListItemText primary="Items Catalog" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                  {(canAccess('Store') || canAccess('Item') || canAccess('Point-Of-Sell')) && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/StoreItemDisplay')}>
                      <ListItemIcon sx={{ minWidth: 30, color: '#94a3b8' }}>
                        <StorefrontIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Store Item Display" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                  {(canAccess('Delivery-Note') || canAccess('Item-Out') || canAccess('Store')) && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/DeliveryNoteViewAdmin')}>
                      <ListItemIcon sx={{ minWidth: 30, color: '#94a3b8' }}>
                        <ReceiptIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Delivery Note" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                </List>
              </Collapse>
            </>
          )}

          <Divider sx={{ my: 0.5 }} />

          {/* 4. Sales (Group: Quotations & Invoices) */}
          {(canAccess('Estimate') || canAccess('Invoice')) && (
            <>
              <ListItemButton onClick={() => setSalesOpen(!salesOpen)} sx={{ py: 1, px: 2 }}>
                <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                  <ShoppingCartIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Sales" primaryTypographyProps={{ fontSize: '0.9rem' }} />
              </ListItemButton>
              <Collapse in={salesOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding dense>
                  {canAccess('Estimate') && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/EstimateViewAdmin')}>
                      <ListItemIcon sx={{ minWidth: 30, color: '#94a3b8' }}>
                        <RequestQuoteIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Quotations" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                  {canAccess('Invoice') && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/InvoiceViewAdmin')}>
                      <ListItemIcon sx={{ minWidth: 30, color: '#94a3b8' }}>
                        <ReceiptIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Invoices" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                  {canAccess('Purchase') && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/PurchasesViewAdmin')}>
                      <ListItemIcon sx={{ minWidth: 30, color: '#94a3b8' }}>
                        <ShoppingCartIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Purchase Requests" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                </List>
              </Collapse>
            </>
          )}

          {/* 5. Payments */}
          {canAccess('Payment') && (
            <ListItemButton onClick={() => handleNav('/PaymentView')} sx={{ py: 1, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                <MonetizationOnIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Payments" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          )}

          {/* 6. Daily Expenses */}
          {canAccess('Expenses') && (
            <ListItemButton onClick={() => handleNav('/DailyExpenses')} sx={{ py: 1, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                <MonetizationOnIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Daily Expenses" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          )}

          {/* 6b. Finance (Exchange Rates, Bank & Mobile Money Accounts, POS Terminals) */}
          {canAccess('Rate') && (
            <ListItemButton onClick={() => handleNav('/RateViewAdmin')} sx={{ py: 1, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                <CurrencyExchangeIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Finance" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          )}

          {/* 7. Projects */}
          {canAccess('Project') && (
            <ListItemButton onClick={() => handleNav('/ProjectViewAdmin')} sx={{ py: 1, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                <AccountTreeIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Projects" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          )}

          <Divider sx={{ my: 0.5 }} />

          {/* Tech Reports Dropdown */}
          {(user?.data?.userName === 'GG' || hasInspectionReport || hasTechDailyReport) && (
            <>
              <ListItemButton onClick={() => setTechReportsOpen(!techReportsOpen)} sx={{ py: 1, px: 2 }}>
                <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                  <AssignmentIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Tech Reports" primaryTypographyProps={{ fontSize: '0.9rem' }} />
              </ListItemButton>
              <Collapse in={techReportsOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding dense>
                  {(user?.data?.userName === 'GG' || hasInspectionReport) && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/InspectionReportView')}>
                      <ListItemText primary="Inspection Reports" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                  {(user?.data?.userName === 'GG' || hasTechDailyReport) && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/TechnicianDailyReportView')}>
                      <ListItemText primary="Technician Daily Report" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                </List>
              </Collapse>
            </>
          )}

          {/* 8. Maintenance (Group: Job Cards, Maintenance Orders, Technician Store) */}
          {(canAccess('Maintenance') || canAccess('Maintenance-Order') || canAccess('Technician-Store')) && (
            <>
              <ListItemButton onClick={() => setMaintenanceOpen(!maintenanceOpen)} sx={{ py: 1, px: 2 }}>
                <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                  <EngineeringIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Maintenance" primaryTypographyProps={{ fontSize: '0.9rem' }} />
              </ListItemButton>
              <Collapse in={maintenanceOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding dense>
                  {canAccess('Maintenance') && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/MaintenanceViewAdmin')}>
                      <ListItemText primary="Job Cards & Maintenance" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                  {canAccess('Maintenance-Order') && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/MaintenanceOrderAdmin')}>
                      <ListItemText primary="Maintenance Orders" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                  {(canAccess('Technician-Store') || canAccess('Maintenance')) && (
                    <ListItemButton sx={{ pl: 6, py: 0.7 }} onClick={() => handleNav('/TechnicianStoreDisplay')}>
                      <ListItemIcon sx={{ minWidth: 30, color: '#94a3b8' }}>
                        <StorefrontIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Parts Catalog (Read-Only)" primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </ListItemButton>
                  )}
                </List>
              </Collapse>
            </>
          )}

          {/* My Attendance (Self-Service QR + GPS — available to all logged-in employees) */}
          <ListItemButton onClick={() => handleNav('/SelfAttendance')} sx={{ py: 1, px: 2 }}>
            <ListItemIcon sx={{ minWidth: 38, color: '#15803d' }}>
              <BadgeIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="My Attendance (QR)" primaryTypographyProps={{ fontSize: '0.9rem' }} />
          </ListItemButton>

          {/* 9. Employees */}
          {canAccess('Employee') && (
            <ListItemButton onClick={() => handleNav('/EmployeeViewAdminAll')} sx={{ py: 1, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                <BadgeIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Employees" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          )}

          {/* 10. Suppliers */}
          {canAccess('Supplier') && (
            <ListItemButton onClick={() => handleNav('/SupplierAdminView')} sx={{ py: 1, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 38, color: '#64748b' }}>
                <BusinessIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Suppliers" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          )}

          {/* Private Platform SaaS Super Admin Shortcut (Rule 228 — strictly Owner/Staff only) */}
          {hasSuperAdminAccess && (
            <>
              <Divider sx={{ my: 0.75 }} />
              <ListItemButton onClick={() => handleNav('/super-admin')} sx={{ py: 1, px: 2 }}>
                <ListItemIcon sx={{ minWidth: 38, color: '#30368a' }}>
                  <AdminPanelSettingsIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary="SaaS Super Admin"
                  primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 700, color: '#30368a' }}
                />
              </ListItemButton>
            </>
          )}
        </List>
      </Box>

      {/* ── BOTTOM LOGOUT & VERSION ── */}
      <Box sx={{ p: 1.5, borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, py: 0.5, px: 1 }}>
          <ListItemIcon sx={{ minWidth: 32, color: '#ef4444' }}>
            <LogoutIcon sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Logout" primaryTypographyProps={{ color: '#ef4444', fontWeight: 600, fontSize: '0.85rem' }} />
        </ListItemButton>
        <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.7rem', pr: 1 }}>
          v{pkg.version}
        </Typography>
      </Box>
    </Drawer>
  );
}

export default MobileDrawer;
