import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';
import { useReactToPrint } from 'react-to-print';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Paper,
  Button,
  TextField,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Tooltip,
  MenuItem,
  CssBaseline,
  Toolbar,
  Divider,
  List,
  Grid,
  styled
} from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import MuiDrawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PrintIcon from '@mui/icons-material/Print';
import SearchIcon from '@mui/icons-material/Search';
import LinkIcon from '@mui/icons-material/Link';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import ClearIcon from '@mui/icons-material/Clear';
import { selectCurrentUser, logOut, setUser } from '../../../features/auth/authSlice';
import { ENDPOINT_URL } from '../../../apiConfig';
import { cachedGet } from '../../../utils/apiCache';
import { getTechnicianDailyReportPermissions } from '../../../utils/permissionUtils';
import { resolveInspectionPhotoUrl } from '../../../utils/inspectionPhotoUtils';
import { useIsMobile } from '../../../utils/isMobile';
import SidebarDashE2 from '../../../component/SidebarDashE2';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import MessageAdminView from '../../MessageAdminView';
import Logout from '../../../component/NetworkLogoutIcon';
import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';
import useLayoutConfig from '../../../hooks/useLayoutConfig';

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
  })
);

const STATUS_COLORS = {
  Completed: { bg: '#dcfce7', color: '#166534' },
  'In Progress': { bg: '#dbeafe', color: '#1d4ed8' },
  'Needs Follow-up / Parts': { bg: '#fef3c7', color: '#b45309' },
  Rescheduled: { bg: '#f3e8ff', color: '#7e22ce' }
};

function getLinkedTargetPath(category, recordId) {
  if (!recordId) return null;
  if (category === 'maintenance') return `/MaintenanceViewInformation/${recordId}`;
  if (category === 'project') return `/ProjectViewInformation/${recordId}`;
  if (category === 'invoice') return `/InvoiceViewAdminAll/${recordId}`;
  return null;
}

function TechnicianDailyReportView() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const user = useSelector(selectCurrentUser);

  const [openDrawer, setOpenDrawer] = useState(true);
  const [grantAccessDoc, setGrantAccessDoc] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Strictly follow the top-bar active branch (Rule 199)
  const readTopBarBranch = () => {
    const saved = localStorage.getItem('selectedBranch');
    return saved && saved !== 'ALL' && saved !== 'All' ? saved : 'HQ';
  };
  const [activeBranch, setActiveBranch] = useState(readTopBarBranch);

  // Filters
  const [dateFilter, setDateFilter] = useState('');
  const [technicianFilter, setTechnicianFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const onStorage = (e) => {
      if (!e || e.key === 'selectedBranch') {
        setActiveBranch(readTopBarBranch());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Preview, Print & Delete state
  const [selectedReport, setSelectedReport] = useState(null);
  const [printTargets, setPrintTargets] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { buildPrintPageStyle } = useLayoutConfig();
  // Always-mounted printable ref (Rule 197: never inside conditional Dialog/TabPanel)
  const printRef = useRef(null);

  const triggerPrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: printTargets.length === 1
      ? `Technician-Daily-Report-${printTargets[0].reportCode}`
      : `Technician-Daily-Reports-${dayjs().format('YYYY-MM-DD')}`,
    pageStyle: buildPrintPageStyle({
      extraCss: `
        .tdr-print-root { display: block !important; height: auto !important; max-height: none !important; overflow: visible !important; }
        .tdr-print-card { page-break-inside: avoid !important; break-inside: avoid !important; }
        .tdr-print-entry { page-break-inside: avoid !important; break-inside: avoid !important; }
      `,
    })
  });

  // Hydrate Redux user if needed
  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    if (storesUserId && !user?.data?.id) {
      axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
        .then((res) => {
          const d = res?.data?.data;
          if (d) dispatch(setUser({ userName: d.employeeName, role: d.role, id: d._id }));
        })
        .catch(() => {});
    }
  }, [dispatch, user?.data?.id]);

  // Load Grant Access
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const storedUserId = localStorage.getItem('user');
        const grantRes = await cachedGet(`${ENDPOINT_URL}/grantAccess`).catch(() => ({ data: { data: [] } }));
        const list = grantRes?.data?.data || [];
        const matched = list.find(
          (row) =>
            row.userID === (user?.data?.id || storedUserId) ||
            (row.employeeName || '').trim().toLowerCase() === (user?.data?.userName || '').trim().toLowerCase()
        );
        setGrantAccessDoc(matched || null);
      } catch (err) {
        console.error('Error loading TDR view metadata:', err);
      }
    };
    fetchMeta();
  }, [user?.data?.id, user?.data?.userName]);

  const tdrPerms = useMemo(
    () => getTechnicianDailyReportPermissions(user?.data || user, grantAccessDoc),
    [user, grantAccessDoc]
  );

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (dateFilter) params.set('date', dateFilter);
      if (technicianFilter.trim()) params.set('technicianName', technicianFilter.trim());
      if (activeBranch) params.set('branch', activeBranch);
      if (categoryFilter && categoryFilter !== 'all') params.set('linkedModule', categoryFilter);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      params.set('limit', '100');

      const res = await axios.get(`${ENDPOINT_URL}/technician-daily-reports?${params.toString()}`);
      const rawList = Array.isArray(res?.data?.data) ? res.data.data : [];
      if (tdrPerms.canViewAll) {
        setReports(rawList);
      } else {
        const myId = String(user?.data?.id || localStorage.getItem('user') || '').trim();
        const myNameLower = String(user?.data?.userName || '').trim().toLowerCase();
        setReports(rawList.filter((r) => {
          if (!r) return false;
          if (myId && r.createdByUserId && String(r.createdByUserId).trim() === myId) return true;
          if (myId && r.technicianId && String(r.technicianId).trim() === myId) return true;
          if (myNameLower && String(r.createdBy || '').trim().toLowerCase() === myNameLower) return true;
          if (myNameLower && String(r.technicianName || '').trim().toLowerCase() === myNameLower) return true;
          return false;
        }));
      }
    } catch (err) {
      console.error('Error fetching Technician Daily Reports:', err);
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [dateFilter, technicianFilter, activeBranch, categoryFilter, searchTerm, tdrPerms.canViewAll, user?.data?.id, user?.data?.userName]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchReports]);

  const handlePrintSingle = (report) => {
    setPrintTargets([report]);
    setTimeout(() => triggerPrint(), 120);
  };

  const handlePrintAllFiltered = () => {
    if (!reports.length) return;
    setPrintTargets(reports);
    setTimeout(() => triggerPrint(), 120);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget?._id) return;
    try {
      setDeleting(true);
      await axios.delete(`${ENDPOINT_URL}/technician-daily-reports/${deleteTarget._id}`);
      setReports((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      console.error('Error deleting TDR:', err);
    } finally {
      setDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setDateFilter('');
    setTechnicianFilter('');
    setCategoryFilter('all');
    setSearchTerm('');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/');
  };

  const mainContent = (
    <Container maxWidth="xl" sx={{ py: isMobile ? 1.5 : 3 }}>
      {/* Header Row */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <BuildCircleIcon sx={{ color: '#30368a', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b', lineHeight: 1.2 }}>
              Technician Daily Reports
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Daily field job logs linked to Maintenance (M-), Projects (P-), Invoices (INV-), and Other tasks
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {!tdrPerms.canViewAll && (
            <Chip
              label="My Reports Only"
              size="small"
              sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 700 }}
            />
          )}
          {tdrPerms.canView && reports.length > 0 && (
            <Button variant="outlined" size="small" startIcon={<PrintIcon />} onClick={handlePrintAllFiltered}>
              Print Filtered ({reports.length})
            </Button>
          )}
          {tdrPerms.canCreate && (
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#23286b' } }}
              onClick={() => navigate('/TechnicianDailyReportForm')}
            >
              New Daily Report
            </Button>
          )}
        </Box>
      </Box>

      {/* Filter Bar */}
      <Paper sx={{ p: 2, mb: 2.5, borderRadius: 2 }}>
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              label="Date"
              type="date"
              size="small"
              fullWidth
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          {tdrPerms.canViewAll && (
            <Grid item xs={12} sm={6} md={2.5}>
              <TextField
                label="Technician"
                size="small"
                fullWidth
                placeholder="Name..."
                value={technicianFilter}
                onChange={(e) => setTechnicianFilter(e.target.value)}
              />
            </Grid>
          )}
          <Grid item xs={12} sm={6} md={2.5}>
            <TextField
              select
              label="Category"
              size="small"
              fullWidth
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <MenuItem value="all">All Categories</MenuItem>
              <MenuItem value="maintenance">Maintenance (M-)</MenuItem>
              <MenuItem value="project">Project (P-)</MenuItem>
              <MenuItem value="invoice">Invoice (INV-)</MenuItem>
              <MenuItem value="other">Others</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={9} md={4}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search TDR-#, M-#, P-#, INV-#, client, work..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ startAdornment: <SearchIcon sx={{ color: '#94a3b8', mr: 0.5, fontSize: 19 }} /> }}
            />
          </Grid>
          <Grid item xs={12} sm={3} md={1}>
            <Button
              size="small"
              variant="text"
              color="inherit"
              startIcon={<ClearIcon />}
              onClick={handleClearFilters}
              fullWidth
            >
              Reset
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Registry: Stacked Cards on Mobile, Table on Desktop */}
      {isMobile ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pb: 3 }}>
          {loading ? (
            <Box sx={{ py: 5, textAlign: 'center' }}>
              <CircularProgress size={28} />
            </Box>
          ) : reports.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                No Technician Daily Reports found for the current filters.
              </Typography>
            </Paper>
          ) : (
            reports.map((report) => {
              const entryList = Array.isArray(report.entries) ? report.entries : [];
              return (
                <Paper key={report._id} sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid #30368a' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#30368a' }}>
                      {report.reportCode}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      {report.reportDate ? dayjs(report.reportDate).format('DD/MM/YYYY') : '-'}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
                    {report.technicianName}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mb: 1.25 }}>
                    {entryList.map((entry, eIdx) => {
                      const targetPath = getLinkedTargetPath(entry.category, entry.linkedRecordId);
                      const stColor = STATUS_COLORS[entry.progressStatus] || STATUS_COLORS['In Progress'];
                      return (
                        <Box key={eIdx} sx={{ bgcolor: '#f8fafc', p: 1, borderRadius: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', mb: 0.4 }}>
                            {entry.linkedRecordNumber ? (
                              <Chip
                                icon={<LinkIcon sx={{ fontSize: 13 }} />}
                                label={`Linked: ${entry.linkedRecordNumber}`}
                                size="small"
                                clickable={Boolean(targetPath)}
                                onClick={targetPath ? () => navigate(targetPath) : undefined}
                                sx={{ bgcolor: '#eef2ff', color: '#30368a', fontWeight: 600, fontSize: '0.7rem', height: 22 }}
                              />
                            ) : (
                              <Chip label="Other" size="small" sx={{ height: 20, fontSize: '0.68rem' }} />
                            )}
                            <Chip
                              label={entry.progressStatus || 'In Progress'}
                              size="small"
                              sx={{ bgcolor: stColor.bg, color: stColor.color, fontWeight: 600, fontSize: '0.68rem', height: 20 }}
                            />
                          </Box>
                          {entry.customerName && (
                            <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', color: '#334155' }}>
                              {entry.customerName}
                            </Typography>
                          )}
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {entry.workDone}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, borderTop: '1px solid #f1f5f9', pt: 0.75 }}>
                    {tdrPerms.canView && (
                      <>
                        <IconButton size="small" color="primary" onClick={() => setSelectedReport(report)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => handlePrintSingle(report)}>
                          <PrintIcon fontSize="small" />
                        </IconButton>
                      </>
                    )}
                    {tdrPerms.canEdit && (
                      <IconButton size="small" onClick={() => navigate(`/TechnicianDailyReportForm/${report._id}`)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                    {tdrPerms.canDelete && (
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(report)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                </Paper>
              );
            })
          )}
        </Box>
      ) : (
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: '#30368a' }}>
            <TableRow>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Report #</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Date</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Technician</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Branch</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Jobs & Linked Documents</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }} align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : reports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 5, color: '#64748b' }}>
                  No Technician Daily Reports found for the current filters.
                </TableCell>
              </TableRow>
            ) : (
              reports.map((report) => {
                const entryList = Array.isArray(report.entries) ? report.entries : [];
                return (
                  <TableRow key={report._id} hover>
                    <TableCell sx={{ fontWeight: 700, color: '#30368a', whiteSpace: 'nowrap' }}>
                      {report.reportCode}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {report.reportDate ? dayjs(report.reportDate).format('DD/MM/YYYY') : '-'}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{report.technicianName}</TableCell>
                    <TableCell>
                      <Chip label={report.branch || report.branchId || 'HQ'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, py: 0.5 }}>
                        {entryList.map((entry, eIdx) => {
                          const targetPath = getLinkedTargetPath(entry.category, entry.linkedRecordId);
                          const stColor = STATUS_COLORS[entry.progressStatus] || STATUS_COLORS['In Progress'];
                          return (
                            <Box key={eIdx} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                              {entry.linkedRecordNumber ? (
                                <Chip
                                  icon={<LinkIcon sx={{ fontSize: 14 }} />}
                                  label={`Linked: ${entry.linkedRecordNumber}`}
                                  size="small"
                                  clickable={Boolean(targetPath)}
                                  onClick={targetPath ? () => navigate(targetPath) : undefined}
                                  sx={{
                                    bgcolor: '#eef2ff',
                                    color: '#30368a',
                                    fontWeight: 600,
                                    fontSize: '0.73rem',
                                    height: 22
                                  }}
                                />
                              ) : (
                                <Chip label="Other" size="small" sx={{ height: 22, fontSize: '0.72rem' }} />
                              )}
                              {entry.customerName && (
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#334155' }}>
                                  {entry.customerName}
                                </Typography>
                              )}
                              <Chip
                                label={entry.progressStatus || 'In Progress'}
                                size="small"
                                sx={{
                                  bgcolor: stColor.bg,
                                  color: stColor.color,
                                  fontWeight: 600,
                                  fontSize: '0.7rem',
                                  height: 20
                                }}
                              />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                              >
                                {entry.workDone}
                              </Typography>
                            </Box>
                          );
                        })}
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {tdrPerms.canView && (
                        <>
                          <Tooltip title="View Details">
                            <IconButton size="small" color="primary" onClick={() => setSelectedReport(report)}>
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Print A4 Report">
                            <IconButton size="small" onClick={() => handlePrintSingle(report)}>
                              <PrintIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                      {tdrPerms.canEdit && (
                        <Tooltip title="Edit Report">
                          <IconButton size="small" onClick={() => navigate(`/TechnicianDailyReportForm/${report._id}`)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {tdrPerms.canDelete && (
                        <Tooltip title="Delete Report">
                          <IconButton size="small" color="error" onClick={() => setDeleteTarget(report)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      )}

      {/* Detail Preview Dialog */}
      <Dialog
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        maxWidth="md"
        fullWidth
        disableEnforceFocus
        disableRestoreFocus
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#30368a', color: '#fff' }}>
          <span>
            {selectedReport?.reportCode} — {selectedReport?.technicianName} ({selectedReport?.reportDate ? dayjs(selectedReport.reportDate).format('DD/MM/YYYY') : ''})
          </span>
          <Button
            size="small"
            variant="contained"
            startIcon={<PrintIcon />}
            sx={{ bgcolor: '#fff', color: '#30368a', '&:hover': { bgcolor: '#f1f5f9' } }}
            onClick={() => selectedReport && handlePrintSingle(selectedReport)}
          >
            Print A4
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          {selectedReport && (
            <Box>
              <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                <Chip label={`Branch: ${selectedReport.branch || selectedReport.branchId || 'HQ'}`} size="small" />
                <Chip label={`Technician: ${selectedReport.technicianName}`} size="small" />
                <Chip label={`Entries: ${(selectedReport.entries || []).length}`} size="small" />
              </Box>
              {(selectedReport.entries || []).map((entry, idx) => {
                const targetPath = getLinkedTargetPath(entry.category, entry.linkedRecordId);
                return (
                  <Paper key={idx} variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                      <Chip label={`Job #${idx + 1}`} size="small" sx={{ bgcolor: '#30368a', color: '#fff' }} />
                      {entry.linkedRecordNumber ? (
                        <Chip
                          icon={<LinkIcon sx={{ fontSize: 14 }} />}
                          label={`Linked: ${entry.linkedRecordNumber}`}
                          size="small"
                          clickable={Boolean(targetPath)}
                          onClick={targetPath ? () => { setSelectedReport(null); navigate(targetPath); } : undefined}
                          color="primary"
                          variant="outlined"
                        />
                      ) : (
                        <Chip label="Other" size="small" />
                      )}
                      {entry.customerName && (
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {entry.customerName}
                        </Typography>
                      )}
                      <Chip label={entry.progressStatus || 'In Progress'} size="small" />
                    </Box>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 1 }}>
                      {entry.workDone}
                    </Typography>
                    {entry.materialsNote && (
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                        <strong>Materials Note:</strong> {entry.materialsNote}
                      </Typography>
                    )}
                    {Array.isArray(entry.photos) && entry.photos.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                        {entry.photos.map((url, pIdx) => (
                          <img
                            key={pIdx}
                            src={resolveInspectionPhotoUrl(url)}
                            alt={`Photo ${pIdx + 1}`}
                            style={{ width: 110, height: 110, objectFit: 'cover', borderRadius: 6, border: '1px solid #cbd5e1' }}
                          />
                        ))}
                      </Box>
                    )}
                  </Paper>
                );
              })}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedReport(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        disableEnforceFocus
        disableRestoreFocus
      >
        <DialogTitle>Delete Daily Report?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to delete <strong>{deleteTarget?.reportCode}</strong>? Parent Maintenance, Project, and Invoice records will not be affected.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleDeleteConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Always-Mounted Printable Multi-Page A4 Container (Rule 197) */}
      <Box sx={{ display: 'none', '@media print': { display: 'block' } }}>
        <div ref={printRef} className="tdr-print-root" style={{ padding: '4mm', backgroundColor: '#ffffff', color: '#0f172a' }}>
          <PrintHeader />
          <div style={{ textAlign: 'center', marginBottom: 14, borderBottom: '2px solid #30368a', paddingBottom: 6 }}>
            <h2 style={{ margin: 0, color: '#30368a', fontSize: 18 }}>TECHNICIAN DAILY REPORT</h2>
            <div style={{ fontSize: 11, color: '#475569' }}>
              Printed: {dayjs().format('DD/MM/YYYY HH:mm')} • Total Reports: {printTargets.length}
            </div>
          </div>

          {printTargets.map((rep) => (
            <div
              key={rep._id}
              className="tdr-print-card"
              style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: 12, marginBottom: 14 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 8, fontSize: 12 }}>
                <div><strong>{rep.reportCode}</strong> — {rep.technicianName}</div>
                <div>Date: <strong>{rep.reportDate ? dayjs(rep.reportDate).format('DD/MM/YYYY') : '-'}</strong> | Branch: <strong>{rep.branch || rep.branchId || 'HQ'}</strong></div>
              </div>

              {(rep.entries || []).map((entry, eIdx) => (
                <div
                  key={eIdx}
                  className="tdr-print-entry"
                  style={{ padding: '6px 0', borderBottom: eIdx < (rep.entries || []).length - 1 ? '1px dashed #cbd5e1' : 'none', fontSize: 11.5 }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>
                    Job #{eIdx + 1}: {entry.linkedRecordNumber ? `Linked: ${entry.linkedRecordNumber}` : 'Other'}
                    {entry.customerName ? ` — ${entry.customerName}` : ''} [{entry.progressStatus || 'In Progress'}]
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', marginBottom: 4 }}>{entry.workDone}</div>
                  {entry.materialsNote && (
                    <div style={{ fontSize: 10.5, color: '#475569', marginBottom: 4 }}>
                      <strong>Materials Note:</strong> {entry.materialsNote}
                    </div>
                  )}
                  {Array.isArray(entry.photos) && entry.photos.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                      {entry.photos.map((url, pIdx) => (
                        <img
                          key={pIdx}
                          src={resolveInspectionPhotoUrl(url)}
                          alt={`Report ${rep.reportCode} Photo ${pIdx + 1}`}
                          style={{ width: 120, height: 95, objectFit: 'cover', borderRadius: 4, border: '1px solid #cbd5e1' }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}

          <PrintFooter />
        </div>
      </Box>
    </Container>
  );

  if (isMobile) {
    return mainContent;
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="absolute" open={openDrawer} sx={{ backgroundColor: '#30368a' }}>
        <Toolbar sx={{ pr: '24px' }}>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => setOpenDrawer(!openDrawer)}
            sx={{ marginRight: '36px', ...(openDrawer && { display: 'none' }) }}
          >
            <MenuIcon />
          </IconButton>
          <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
            TECH REPORTS — Technician Daily Report
          </Typography>
          <NotificationVIewInfo />
          <MessageAdminView name={user?.data?.userName} role={user?.data?.role} />
          <Typography sx={{ marginLeft: '10px', marginRight: '10px' }}>{user?.data?.userName}</Typography>
          <IconButton color="inherit" onClick={handleLogout}>
            <Logout style={{ color: 'white' }} />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" open={openDrawer}>
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}>
          <IconButton onClick={() => setOpenDrawer(!openDrawer)}>
            <ChevronLeftIcon />
          </IconButton>
        </Toolbar>
        <Divider />
        <List sx={{ height: '700px' }}>
          <SidebarDashE2 />
        </List>
      </Drawer>
      <Box component="main" sx={{ backgroundColor: '#f4f6f8', flexGrow: 1, minHeight: '100vh', overflow: 'auto' }}>
        <Toolbar />
        {mainContent}
      </Box>
    </Box>
  );
}

export default TechnicianDailyReportView;
