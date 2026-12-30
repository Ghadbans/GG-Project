import PrintHeader from '../../../component/PrintHeader';
import { CoverLetterPrintBlock } from '../../../component/CoverLetterSection';
import PrintFooter from '../../../component/PrintFooter';
import PrintBankDetails from '../../../component/PrintBankDetails';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import SidebarDash from '../../../component/SidebarDash';
import '../../view.css';
import '../Chartview.css';
import '../InvoiceView/AdminView.css'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { Collapse, MenuItem, Grid, IconButton, Table, TableBody, TableCell, TableRow, TableHead, Paper, TableContainer, TextField, FormControl, InputLabel, Select, Typography, Autocomplete, styled, Modal, Backdrop, Fade, Box, OutlinedInput, InputAdornment, Checkbox, FormControlLabel, LinearProgress, Stepper, Step, StepLabel, Button, Accordion, AccordionSummary, AccordionDetails, Card, CardContent, Tabs, Tab, Menu, Divider, Chip } from '@mui/material'
import EngineeringIcon from '@mui/icons-material/Engineering';
import AssignProjectTechniciansDialog from './AssignProjectTechniciansDialog';
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
import { useNavigate, NavLink, useParams, Link, useOutletContext } from 'react-router-dom';
import dayjs from 'dayjs';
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
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import EditIcon from '@mui/icons-material/Edit';
import IosShareIcon from '@mui/icons-material/IosShare';
import LocalPrintshopIcon from '@mui/icons-material/LocalPrintshop';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import SendIcon from '@mui/icons-material/Send';
import DocumentAttachmentsModal from '../../../component/DocumentAttachmentsModal';
import ProjectPhase from './ProjectPhase';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ReactToPrint, { useReactToPrint } from 'react-to-print';
import Loader from '../../../component/Loader';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import WebIcon from '@mui/icons-material/Web';
import Image from '../../../img/images.png'
import Close from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import Visibility from '@mui/icons-material/Visibility';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';

import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver';
import { Explicit, Preview } from '@mui/icons-material';
import { v4 } from 'uuid';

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
    color: 'black',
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
function ProjectViewInformation() {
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

  const [show, setShow] = useState(1);
  const handleShow = (e) => {
    setShow(e);
  }
  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [project, setProject] = useState([]);
  const [project2, setProject2] = useState({})
  const [hidden, setHidden] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingTab, setLoadingTab] = useState(false);
  const [item, SetItems] = useState([])
  const [openAttachments, setOpenAttachments] = useState(false);
  const [attachmentCount, setAttachmentCount] = useState(0);
  const [assignTechDialogProject, setAssignTechDialogProject] = useState(null);

  useEffect(() => {
    if (id) {
      axios.get(`${ENDPOINT_URL}/attachments/${id}`)
        .then(res => {
          setAttachmentCount(res.data?.count || (res.data?.data || []).length || 0);
        })
        .catch(() => {});
    }
  }, [id]);


  // Priority Data (Initial Load)
  const [loadingBase, setLoadingBase] = useState(true);

  // Priority Data (Initial Load)
  const fetchPriorityData = async () => {
    try {
      setLoadingBase(true);
      const [resProjects, resProjectSpec, resHidden] = await Promise.all([
        axios.get(`${ENDPOINT_URL}/projects`),
        axios.get(`${ENDPOINT_URL}/get-projects/${id}`),
        axios.get(`${ENDPOINT_URL}/hidden`)
      ]);

      const pSpec = resProjectSpec.data?.data || {};
      setProject2(pSpec);

      const rawList = Array.isArray(resProjects.data?.data) ? resProjects.data.data.slice() : [];
      // Rule 237: Always ensure the requested project `_id` from get-projects/:id is present
      // (prevents white screen if branch filter or duplicate projectNumber omits it from /projects)
      if (pSpec && pSpec._id && !rawList.some((p) => String(p._id) === String(pSpec._id))) {
        rawList.unshift(pSpec);
      }

      const formatDate = rawList
        .map((p) => ({
          ...p,
          id: p._id,
          visitField: dayjs(p.visitDate).format('DD/MM/YYYY'),
          startField: dayjs(p.startDate).format('DD/MM/YYYY'),
        }))
        .sort((a, b) => {
          const numDiff = (Number(b?.projectNumber) || 0) - (Number(a?.projectNumber) || 0);
          if (numDiff !== 0) return numDiff;
          return String(b?._id || '').localeCompare(String(a?._id || ''));
        });
      setProject(formatDate);
      
      const pNum = pSpec.projectNumber || 0;
      const pName = pSpec.projectName || '';
      const rawCust = pSpec.customerName;
      const custStr = typeof rawCust === 'string' ? rawCust : (rawCust?.customerName || rawCust?.name || rawCust?.Customer || '');

      setProjectNumber(pNum);
      setProjectName(pName);
      setCustomerName1(custStr.replace(/\s+/g, '_').replace(/\./g, ''));
      setHidden(resHidden.data?.data || []);

      setLoadingBase(false);
      setLoadingData(false);

      // Load all other data in background with resolved project values
      fetchDetailedData(id, pNum, pName, custStr);
    } catch (error) {
      console.error('Error fetching priority data:', error);
      setLoadingBase(false);
      setLoadingData(false);
      fetchDetailedData(id, projectNumber, projectName, '');
    }
  };

  const fetchDetailedData = async (targetId = id, targetPNum = projectNumber, targetPName = projectName, targetCustName = '') => {
    try {
      const [resAllItems] = await Promise.all([
        axios.get(`${ENDPOINT_URL}/item?summary=true`)
      ]);
      SetItems(resAllItems.data?.data || []);

      await Promise.all([
        fetchInvoicesAndPurchases(targetId, targetPNum, targetPName, targetCustName),
        fetchExpenses(targetId, targetPName),
        fetchPayments(targetId),
        fetchTimelineAndStaff(targetId),
        fetchItemsMovement(targetId, targetPNum, targetPName)
      ]);
    } catch (error) {
      console.error('Error fetching detailed data:', error);
    }
  };

  // Tab-Specific Loaders
  const isCleanId = (v) => {
    const s = String(v || '').trim();
    return Boolean(s && s.toLowerCase() !== 'null' && s.toLowerCase() !== 'undefined');
  };

  const fetchInvoicesAndPurchases = async (targetId = id, targetPNum = projectNumber, targetPName = projectName, targetCustName = '') => {
    try {
      const safeTargetId = isCleanId(targetId) ? String(targetId).trim() : '';
      const pIdQuery = safeTargetId ? `&projectId=${encodeURIComponent(safeTargetId)}` : '';
      const pNameQuery = targetPName ? `&projectName=${encodeURIComponent(targetPName)}` : '';
      const pNumQuery = targetPNum ? `&projectNumber=${targetPNum}` : '';
      const resPurchases = await axios.get(`${ENDPOINT_URL}/purchase?summary=true${pIdQuery}${pNameQuery}${pNumQuery}`);
      // Rule 180: Strict 1-to-1 project isolation — reject any PO whose explicit projectName._id belongs to another project
      const rawPurchases = resPurchases.data?.data || [];
      const relatedPurchases = rawPurchases.filter((po) => {
        if (!po) return false;
        const poProjId = String(
          typeof po.projectName === 'object' && po.projectName !== null
            ? (po.projectName._id || '')
            : (typeof po.projectName === 'string' && /^[a-f0-9]{24}$/i.test(po.projectName.trim()) ? po.projectName.trim() : '')
        ).trim();
        if (poProjId && /^[a-f0-9]{24}$/i.test(poProjId) && safeTargetId) {
          return poProjId === safeTargetId;
        }
        return true;
      });
      const projectPurchaseIds = [...new Set(relatedPurchases.map(p => p._id).map(v => String(v || '').trim()).filter(isCleanId))];
      const linkedInvoiceAndRefIds = [...new Set(
        relatedPurchases
          .flatMap(p => [p.ReferenceName2, p.ReferenceName])
          .map(v => (typeof v === 'object' && v !== null ? v._id : v))
          .map(v => String(v || '').trim())
          .filter(v => isCleanId(v) && /^[a-f0-9]{24}$/i.test(v))
      )];
      const projectPurchaseNames = [...new Set(
        relatedPurchases
          .flatMap(p => [
            p.purchaseName,
            p.purchaseNumber !== undefined && p.purchaseNumber !== null ? `PUR-${String(p.purchaseNumber).padStart(6, '0')}` : null,
            p.purchaseNumber !== undefined && p.purchaseNumber !== null ? `PUR-00${p.purchaseNumber}` : null
          ])
          .map(v => String(v || '').trim())
          .filter(isCleanId)
      )];

      // Filter Invoices: linked via Purchase ID, Purchase's ReferenceName2/ReferenceName (Invoice/Quotation ID), Purchase Name, or directly via Project ID / Project Name
      const pIdsQuery = projectPurchaseIds.length > 0 ? `&purchaseIds=${encodeURIComponent(projectPurchaseIds.join(','))}` : '';
      const invIdsQuery = linkedInvoiceAndRefIds.length > 0 ? `&invoiceIds=${encodeURIComponent(linkedInvoiceAndRefIds.join(','))}` : '';
      const pNamesQuery = projectPurchaseNames.length > 0 ? `&purchaseNames=${encodeURIComponent(projectPurchaseNames.join(','))}` : '';
      const resInvoices = await axios.get(`${ENDPOINT_URL}/invoice?summary=true${pIdQuery}${pIdsQuery}${invIdsQuery}${pNamesQuery}${pNameQuery}${pNumQuery}`);
      // Rule 238: Strict projectId isolation WITHOUT falsely rejecting Quotation/Purchase ReferenceName._id links
      const rawInvoices = resInvoices.data?.data || [];
      const normTargetCust = String(targetCustName || '').trim().toLowerCase();
      const relatedInvoices = rawInvoices.filter((inv) => {
        if (!inv) return false;
        const explicitProjId = String(
          inv.projectId ||
          (typeof inv.projectName === 'object' && inv.projectName !== null ? inv.projectName._id : '') ||
          ''
        ).trim();
        if (explicitProjId && /^[a-f0-9]{24}$/i.test(explicitProjId) && safeTargetId) {
          return explicitProjId === safeTargetId;
        }
        // Linked directly via a Purchase Request belonging to this project
        const refId1 = String(typeof inv.ReferenceName2 === 'object' && inv.ReferenceName2 !== null ? inv.ReferenceName2._id : inv.ReferenceName2 || '').trim();
        const refId2 = String(typeof inv.ReferenceName === 'object' && inv.ReferenceName !== null ? inv.ReferenceName._id : inv.ReferenceName || '').trim();
        if (
          projectPurchaseIds.includes(refId1) ||
          projectPurchaseIds.includes(refId2) ||
          linkedInvoiceAndRefIds.includes(String(inv._id))
        ) {
          return true;
        }
        // Legacy fallback when projectId is missing: require same customer so two clients sharing a duplicate projectNumber never cross-contaminate
        if (normTargetCust) {
          const invCust = String(
            typeof inv.customerName === 'string'
              ? inv.customerName
              : (inv.customerName?.Customer || inv.customerName?.customerName || inv.customerName?.companyName || inv.customerName?.name || '')
          ).trim().toLowerCase();
          if (invCust && invCust !== normTargetCust) {
            return false;
          }
        }
        return true;
      });

      // Rule 238 + Rule 240: Recover any linked Purchase Requests referenced by linked invoices via normalized PUR-XXXXX tokens (e.g. PUR-00159 == PUR-000159)
      let finalRelatedPurchases = relatedPurchases.slice();
      const existingPurNums = new Set(
        finalRelatedPurchases.map((p) => Number(p?.purchaseNumber)).filter((n) => Number.isFinite(n) && n > 0)
      );
      const invRefPurNums = new Set();
      const purTokenRegex = /(?:^|[^A-Za-z0-9])PUR-0*([1-9][0-9]*)(?![0-9])/gi;
      for (const inv of relatedInvoices) {
        const haystacks = [inv?.ReferenceName, inv?.ReferenceName2, inv?.invoicePurchase, inv?.invoiceSubject];
        for (const h of haystacks) {
          const str = typeof h === 'string' ? h : '';
          if (!str) continue;
          purTokenRegex.lastIndex = 0;
          let m;
          while ((m = purTokenRegex.exec(str)) !== null) {
            const num = parseInt(m[1], 10);
            if (Number.isFinite(num) && num > 0 && !existingPurNums.has(num)) {
              invRefPurNums.add(num);
            }
          }
        }
      }
      if (invRefPurNums.size > 0) {
        try {
          const extraRes = await axios.get(
            `${ENDPOINT_URL}/purchase?summary=true${pIdQuery}&purchaseNumbers=${encodeURIComponent([...invRefPurNums].join(','))}`
          );
          const extraList = (extraRes.data?.data || []).filter((po) => {
            if (!po || !po._id) return false;
            if (finalRelatedPurchases.some((existing) => String(existing._id) === String(po._id))) return false;
            const explicitPoProjId = String(
              po.projectId ||
              (typeof po.projectName === 'object' && po.projectName !== null ? po.projectName._id : '') ||
              ''
            ).trim();
            if (explicitPoProjId && /^[a-f0-9]{24}$/i.test(explicitPoProjId) && safeTargetId && explicitPoProjId !== safeTargetId) {
              return false;
            }
            if (normTargetCust) {
              const poCust = String(
                typeof po.customerName === 'string'
                  ? po.customerName
                  : (po.customerName?.Customer || po.customerName?.customerName || po.customerName?.companyName || po.customerName?.name || '')
              ).trim().toLowerCase();
              if (poCust && poCust !== normTargetCust) return false;
            }
            return true;
          });
          if (extraList.length > 0) {
            finalRelatedPurchases = [...finalRelatedPurchases, ...extraList];
          }
        } catch (_) {}
      }

      const allProjectItems = finalRelatedPurchases.flatMap((row) => (row.items || []).map((Item) => ({
        ...Item,
        totalCostOut: getRowCostOut(Item, Number(Item.itemOut) || 0, Number(Item.totalGenerale) || 0, Number(Item.itemCost) || 0)
      })));

      setItem(allProjectItems);
      setPurchase(finalRelatedPurchases);
      setInvoice(relatedInvoices.map(row => ({ ...row, id: row._id })));
    } catch (error) {
      console.error('Error fetching Invoices/Purchases:', error);
    }
  };

  const fetchExpenses = async (targetId = id, targetPName = projectName) => {
    try {
      const pNameQuery = targetPName ? `&projectName=${encodeURIComponent(targetPName)}` : '';
      const [resExpCat, resExpenses] = await Promise.all([
        axios.get(`${ENDPOINT_URL}/expensesCategory`),
        axios.get(`${ENDPOINT_URL}/expense?summary=true&projectId=${targetId}${pNameQuery}`)
      ]);
      setCategories(resExpCat.data?.data || []);
      // Rule 180: Strict 1-to-1 project isolation for Daily Expenses (never mix expenses from another project's _id)
      const safeExpTargetId = isCleanId(targetId) ? String(targetId).trim() : '';
      const rawExpenses = (resExpenses.data?.data || []).filter((row) => {
        const expProjId = String(
          typeof row?.accountNameInfo === 'object' && row?.accountNameInfo !== null
            ? (row.accountNameInfo._id || '')
            : (typeof row?.accountNameInfo === 'string' && /^[a-f0-9]{24}$/i.test(row.accountNameInfo.trim()) ? row.accountNameInfo.trim() : '')
        ).trim();
        if (expProjId && /^[a-f0-9]{24}$/i.test(expProjId) && safeExpTargetId) {
          return expProjId === safeExpTargetId;
        }
        return true;
      });
      setExpensesInfo(rawExpenses.map((row) => ({
        _id: row._id,
        category: row.expenseCategory?.expensesCategory || (typeof row.expenseCategory === 'string' ? row.expenseCategory : ''),
        total: row.total,
        date: row.expenseDate,
        expenseNumber: row.expenseNumber,
        description: row.description
      })));
    } catch (error) { console.error('Error fetching Expenses:', error); }
  };

  const fetchPayments = async (targetId = id) => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/payment?projectId=${targetId}`);
      setAdvances(res.data?.data || []);
    } catch (error) { console.error('Error fetching Payments:', error); }
  };

const cleanStr = (str) => String(str || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');

const isEmptyBoxItem = (row) => {
  const nameStr = typeof row?.itemName === 'string' ? row.itemName : row?.itemName?.itemName;
  return !row?.itemName || !row?.itemName?._id || String(nameStr || '').trim() === '' || String(nameStr || '').trim().toLowerCase() === 'empty';
};

const getRowCostOut = (row, netOutQty, totalBuy, unitCost) => {
  if (isEmptyBoxItem(row)) {
    const qtyCost = (parseFloat(row.itemQty) || 0) * (parseFloat(row.itemCost) || 0);
    if (qtyCost > 0) return qtyCost;
    if (Number(row.totalCost) > 0) return Number(row.totalCost);
    return totalBuy > 0 ? totalBuy : 0;
  }
  return (netOutQty || 0) * (unitCost || 0);
};

const isItemMatch = (item1, item2) => {
  if (!item1 || !item2) return false;
  
  // 1. Authoritative idRow match:
  // When line items are generated or converted from a document, they share the unique idRow UUID.
  const rowId1 = String(item1.idRow || '').trim();
  const rowId2 = String(item2.idRow || '').trim();
  // Rule 162: Only short-circuit TRUE on matching idRow; when fresh v4() UUIDs differ
  // on manual Item Out / Item Return / Item Purchase rows, fall through to catalog _id/name matching.
  if (rowId1 && rowId2 && rowId1 === rowId2) {
    return true;
  }
  
  const id1 = String(item1.itemName?._id || (typeof item1.itemName === 'string' && item1.itemName !== 'empty' && item1.itemName.length === 24 ? item1.itemName : '') || '');
  const id2 = String(item2.itemName?._id || (typeof item2.itemName === 'string' && item2.itemName !== 'empty' && item2.itemName.length === 24 ? item2.itemName : '') || '');
  
  const rawName1 = typeof item1.itemName === 'string' ? item1.itemName : (item1.itemName?.itemName || '');
  const rawName2 = typeof item2.itemName === 'string' ? item2.itemName : (item2.itemName?.itemName || '');
  const name1 = cleanStr(rawName1);
  const name2 = cleanStr(rawName2);

  // If both have catalog ObjectIds and they differ, no match
  if (id1 && id2 && id1 !== 'empty' && id2 !== 'empty' && id1 !== id2) {
    return false;
  }

  // If both have names and they differ, no match
  if (name1 && name2 && name1 !== 'empty' && name2 !== 'empty' && name1 !== name2) {
    return false;
  }

  const desc1 = cleanStr(item1.itemDescription || item1.newDescription || '');
  const desc2 = cleanStr(item2.itemDescription || item2.newDescription || '');

  // 2. If both items have descriptions, description is essential to distinguish separate tasks/services
  if (desc1 && desc2) {
    if (desc1 === desc2) return true;
    if (desc1.length >= 4 && desc2.length >= 4) {
      if (desc1.includes(desc2) || desc2.includes(desc1)) return true;
    }
    // Descriptions are present and completely different - they are distinct line items
    return false;
  }

  // 3. Rate/cost comparison for duplicate/service disambiguation when one has no description
  const rate1 = parseFloat(item1.itemRate || item1.cost || item1.itemCost || 0);
  const cost2 = parseFloat(item2.itemCost || item2.itemRate || item2.cost || 0);
  if (rate1 > 0 && cost2 > 0 && Math.abs(rate1 - cost2) < 0.01 && (id1 === id2 || name1 === name2)) {
    return true;
  }

  // 4. Fallback for catalog items without distinct descriptions
  if (id1 && id2 && id1 !== 'empty' && id2 !== 'empty' && id1 === id2) {
    return true;
  }
  if (name1 && name2 && name1 !== 'empty' && name2 !== 'empty' && name1 === name2) {
    return true;
  }

  // 5. Custom non-catalog empty items fallback
  if (desc1 && desc2) {
    if (desc1 === desc2) return true;
    if (desc1.length >= 5 && desc2.length >= 5 && (desc1.includes(desc2) || desc2.includes(desc1))) return true;
  }

  return false;
};

  const fetchItemsMovement = async (targetId = id, targetPNum = projectNumber, targetPName = projectName) => {
    try {
      const pNameQuery = targetPName ? `&projectName=${encodeURIComponent(targetPName)}` : '';
      const pNumQuery = targetPNum ? `&projectNumber=${encodeURIComponent(targetPNum)}` : '';
      const [resOut, resReturn, resPrec] = await Promise.all([
        axios.get(`${ENDPOINT_URL}/itemOut?projectId=${targetId}${pNameQuery}`),
        axios.get(`${ENDPOINT_URL}/itemReturn?projectId=${targetId}${pNameQuery}`),
        axios.get(`${ENDPOINT_URL}/itemPurchase?projectId=${targetId}${pNameQuery}${pNumQuery}`)
      ]);

      // Rule 180: Strict 1-to-1 project isolation on Item Out / Item Return / Item Purchase movements
      const isMatchingProjectOrPurchase = (row) => {
        if (!row) return false;
        const safeTarget = String(targetId || '').trim();
        const refId = String(row.reference?._id || row.reference || row.POID || row.projectName?._id || row.projectName || '').trim();
        if (refId && /^[a-f0-9]{24}$/i.test(refId)) {
          return Boolean(safeTarget && refId === safeTarget);
        }

        const pName = targetPName || '';
        const pNum = Number(targetPNum) || 0;

        const rowPName = String(row.projectName?.projectName || row.projectName?.name || (typeof row.projectName === 'string' ? row.projectName : '') || '').trim();
        if (pName && rowPName && cleanStr(rowPName) === cleanStr(pName)) return true;

        // Legacy fallback ONLY with explicit `P-000XXX` / `P-XXX` prefix (never bare numeric suffix or `PUR-XXX` or substring match)
        const rawDesc = String(row.description || rowPName || '');
        if (pNum > 0 && new RegExp(`(^|[^A-Za-z0-9])P-0*${pNum}(?![0-9])`, 'i').test(rawDesc)) {
          return true;
        }
        return false;
      };

      const matchedOut = (resOut.data?.data || []).filter(isMatchingProjectOrPurchase)
        .map(row => ({ ...row, outNumber: "O-" + String(row.outNumber).padStart(6, '0'), type: 'Item Out' }));

      const matchedReturn = (resReturn.data?.data || []).filter(isMatchingProjectOrPurchase)
        .map(row => ({ ...row, outNumber: "R-" + String(row.outNumber).padStart(6, '0'), type: 'Item return' }));

      const matchedPurchase = (resPrec.data?.data || []).filter(isMatchingProjectOrPurchase)
        .map(row => ({
          ...row,
          outNumber: "IP-" + String(row.itemPurchaseNumber || '').padStart(6, '0'),
          type: 'Item Purchase',
          itemOutDate: row.itemPurchaseDate,
          itemsQtyArray: (row.items || []).map(it => ({
            ...it,
            newItemOut: parseFloat(it.itemQty || 0),
            totalAmount: parseFloat(it.totalAmountUSD || it.totalAmount || (parseFloat(it.itemQty || 0) * (parseFloat(it.itemRate || it.cost || 0))))
          }))
        }));

      setItemOut(matchedOut);
      setItemReturn(matchedReturn);
      setItemPurchase(matchedPurchase);
    } catch (error) { console.error('Error fetching Item Movement:', error); }
  };

  const fetchTimelineAndStaff = async (targetId = id) => {
    try {
      const [resNotif, resPlaning] = await Promise.all([
        axios.get(`${ENDPOINT_URL}/notification?idInfo=${targetId}`),
        axios.get(`${ENDPOINT_URL}/planing?projectId=${targetId}`)
      ]);
      setNotification(resNotif.data?.data || []);
      setPlaningInfo((resPlaning.data?.data || []).map((row) => ({
        ...row,
        totalWorkDay: parseFloat(Number(row.dayPayUSd || 0) * Number(row.workNumber || 0)).toFixed(2)
      })));
    } catch (error) { console.error('Error fetching Timeline/Staff:', error); }
  };

  // Maps for optimized lookups
  const itemMap = React.useMemo(() => {
    const map = {};
    item.forEach(i => { map[i._id] = i; });
    return map;
  }, [item]);

  useEffect(() => {
    fetchPriorityData();
  }, [id]);

  const [projectNumber, setProjectNumber] = useState("");
  const [projectName, setProjectName] = useState("");
  const [customerName1, setCustomerName1] = useState("");

  const [purchase, setPurchase] = useState([])
  const [items, setItem] = useState([])
  const [itemOut, setItemOut] = useState([]);
  const [itemReturn, setItemReturn] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [invoice, setInvoice] = useState([]);
  const [expensesInfo, setExpensesInfo] = useState([]);
  const [itemPurchase, setItemPurchase] = useState([]);
  const [planingInfo, setPlaningInfo] = useState([]);
  const [categories, setCategories] = useState([]);
  const [notification, setNotification] = useState([]);
  const [advances, setAdvances] = useState([]);

  // Rule 162 & Rule 190: Project-level canonical material cost rollup directly from (Item Out - Item Return)
  // per catalog item + direct non-stock/service Item Purchase lines (eliminates multi-PR double-counting,
  // includes ad-hoc outs, and isolates multi-variant / Services rows sharing one catalog _id by idRow/description).
  const totalGeneralOutCost = useMemo(() => {
    const costByKey = new Map();
    const round2 = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;

    // Identify catalog _ids that appear across multiple distinct PR rows (different cost/description)
    // or belong to Services so each subcontracted/custom line keeps its own unit cost & quantity bucket.
    const prRowsByCatalogId = new Map();
    (items || []).forEach((row) => {
      const id = row?.itemName && typeof row.itemName === 'object' ? String(row.itemName._id || '').trim() : '';
      if (!id || id.length !== 24) return;
      if (!prRowsByCatalogId.has(id)) prRowsByCatalogId.set(id, []);
      prRowsByCatalogId.get(id).push(row);
    });

    const multiVariantIds = new Set();
    prRowsByCatalogId.forEach((rows, id) => {
      const catItem = itemMap[id];
      const isService = String(catItem?.typeItem || '').trim().toLowerCase() === 'services';
      if (isService) {
        multiVariantIds.add(id);
        return;
      }
      if (rows.length > 1) {
        const distinctCosts = new Set(rows.map((r) => round2(parseFloat(r?.itemCost) || 0)));
        const distinctDescs = new Set(rows.map((r) => cleanStr(r?.itemDescription || r?.newDescription || '')).filter(Boolean));
        if (distinctCosts.size > 1 || distinctDescs.size > 1) {
          multiVariantIds.add(id);
        }
      }
    });

    const getKey = (entry) => {
      const id = entry?.itemName && typeof entry.itemName === 'object' ? String(entry.itemName._id || '').trim() : '';
      if (id && id.length === 24) {
        if (multiVariantIds.has(id)) {
          const candidatePrRows = prRowsByCatalogId.get(id) || [];
          const matchedPr = candidatePrRows.find((prRow) => isItemMatch(entry, prRow));
          if (matchedPr) {
            const prRowKey = String(matchedPr.idRow || '').trim() || cleanStr(matchedPr.itemDescription || matchedPr.newDescription || '');
            if (prRowKey) return `id:${id}|row:${prRowKey}`;
          }
          const entryRowKey = String(entry?.idRow || '').trim();
          const entryDescKey = cleanStr(entry?.itemDescription || entry?.newDescription || '');
          if (entryDescKey) return `id:${id}|ds:${entryDescKey}`;
          if (entryRowKey) return `id:${id}|row:${entryRowKey}`;
        }
        return `id:${id}`;
      }
      const nm = cleanStr(typeof entry?.itemName === 'string' ? entry.itemName : (entry?.itemName?.itemName || ''));
      if (nm && nm !== 'empty') return `nm:${nm}`;
      const ds = cleanStr(entry?.itemDescription || entry?.newDescription || '');
      return ds ? `ds:${ds}` : '';
    };

    // Index unit cost from PR items and Item catalog
    const unitCostByKey = new Map();
    (items || []).forEach((row) => {
      const k = getKey(row);
      const c = parseFloat(row?.itemCost) || 0;
      if (k && c > 0 && !unitCostByKey.has(k)) unitCostByKey.set(k, c);
    });

    const hasProjectOutMovements = (itemOut || []).length > 0 || (itemReturn || []).length > 0;
    if (hasProjectOutMovements) {
      const netQtyByKey = new Map();
      (itemOut || []).forEach((io) => {
        (io.itemsQtyArray || []).forEach((it) => {
          const k = getKey(it);
          const q = parseFloat(it?.newItemOut || 0);
          if (!k || !(q > 0)) return;
          netQtyByKey.set(k, (netQtyByKey.get(k) || 0) + q);
          const c = parseFloat(it?.itemCost || 0);
          if (c > 0 && !unitCostByKey.has(k)) unitCostByKey.set(k, c);
        });
      });
      (itemReturn || []).forEach((ir) => {
        (ir.itemsQtyArray || []).forEach((it) => {
          const k = getKey(it);
          const q = parseFloat(it?.newItemOut || 0);
          if (!k || !(q > 0)) return;
          netQtyByKey.set(k, (netQtyByKey.get(k) || 0) - q);
        });
      });
      // Add direct Item Purchase unit costs as fallback and count service/ad-hoc purchases not in Item Out
      const purchaseTotalByKey = new Map();
      const purchaseQtyByKey = new Map();
      (itemPurchase || []).forEach((ip) => {
        (ip.itemsQtyArray || ip.items || []).forEach((it) => {
          const k = getKey(it);
          const q = parseFloat(it?.newItemOut || it?.itemQty || 0);
          const tot = parseFloat(it?.totalAmount || it?.totalAmountUSD || (q * (parseFloat(it?.itemRate || it?.cost || 0))) || 0);
          if (!k) return;
          purchaseTotalByKey.set(k, (purchaseTotalByKey.get(k) || 0) + tot);
          purchaseQtyByKey.set(k, (purchaseQtyByKey.get(k) || 0) + q);
          if (q > 0 && tot > 0 && !unitCostByKey.has(k)) {
            unitCostByKey.set(k, tot / q);
          }
        });
      });

      let total = 0;
      netQtyByKey.forEach((rawQty, k) => {
        const netQ = Math.max(0, rawQty);
        if (netQ > 0) {
          const uCost = unitCostByKey.get(k) || 0;
          total += round2(netQ * uCost);
          costByKey.set(k, true);
        }
      });
      // Include direct service / non-stock Item Purchases that never go through Item Out
      purchaseTotalByKey.forEach((tot, k) => {
        if (!costByKey.has(k) && tot > 0 && !k.startsWith('id:')) {
          total += round2(tot);
        }
      });
      return round2(total);
    }

    // Legacy fallback when project has no Item Out/Return docs yet
    return round2((items || []).reduce((sum, row) => {
      const legacyOut = parseFloat(row?.itemOut) || 0;
      const uCost = parseFloat(row?.itemCost) || 0;
      const tBuy = parseFloat(row?.totalGenerale) || 0;
      return sum + round2(getRowCostOut(row, legacyOut, tBuy, uCost) || 0);
    }, 0));
  }, [items, itemOut, itemReturn, itemPurchase, itemMap]);

  // Rule 179: Per-Purchase-Order subtotal helper (strictly that PO's own items: Total-Need, Total-Buy, Total-Cost)
  const computePurchaseCardSubtotals = (poRow) => {
    const visibleItems = (poRow?.items || []).filter(
      (Item) =>
        parseFloat(Item.itemQty) >= 0 ||
        parseFloat(Item.itemBuy) > 0 ||
        parseFloat(Item.itemOut) > 0 ||
        Boolean(Item.newDescription && String(Item.newDescription).trim() !== '')
    );
    const hasOutMovements = (itemOut || []).length > 0 || (itemReturn || []).length > 0;
    let poTotalNeed = 0;
    let poTotalBuy = 0;
    let poTotalCostOut = 0;

    visibleItems.forEach((Item) => {
      const isSectionHeader = Boolean(
        Item.newDescription &&
        String(Item.newDescription).trim() !== '' &&
        (!Item.itemName || (typeof Item.itemName === 'string' ? Item.itemName.trim() === '' : !Item.itemName._id && !Item.itemName.itemName))
      );
      if (isSectionHeader) return;

      poTotalNeed += Number((parseFloat(Item.itemQty || 0) * parseFloat(Item.itemCost || 0)) || Item.totalCost || 0);

      const matchedPurchases = (itemPurchase || []).flatMap((ip) =>
        (ip.itemsQtyArray || ip.items || [])
          .filter((it) => isItemMatch(it, Item))
          .map((it) => ({
            qty: parseFloat(it.newItemOut || it.itemQty || 0),
            total: parseFloat(it.totalAmount || it.totalAmountUSD || (parseFloat(it.newItemOut || it.itemQty || 0) * (parseFloat(it.itemRate || it.cost || 0))) || 0)
          }))
      );
      const totalBoughtQty = matchedPurchases.reduce((s, p) => s + p.qty, 0);
      const totalBoughtCost = matchedPurchases.reduce((s, p) => s + p.total, 0);
      const buyQty = totalBoughtQty > 0 ? totalBoughtQty : (parseFloat(Item.itemBuy) || 0);
      const totalBuy = totalBoughtCost > 0 ? totalBoughtCost : (parseFloat(Item.totalGenerale) || (buyQty * (parseFloat(Item.itemCost) || 0)));
      poTotalBuy += totalBuy;

      const matchedOutQty = (itemOut || []).flatMap((io) => (io.itemsQtyArray || []).filter((it) => isItemMatch(it, Item)))
        .reduce((s, it) => s + parseFloat(it.newItemOut || 0), 0);
      const matchedReturnQty = (itemReturn || []).flatMap((ir) => (ir.itemsQtyArray || []).filter((it) => isItemMatch(it, Item)))
        .reduce((s, it) => s + parseFloat(it.newItemOut || 0), 0);
      const netOutQty = hasOutMovements ? Math.max(0, matchedOutQty - matchedReturnQty) : (parseFloat(Item.itemOut) || 0);
      const unitCost = parseFloat(Item.itemCost) || (buyQty > 0 ? totalBuy / buyQty : 0);
      poTotalCostOut += Math.round((((getRowCostOut(Item, netOutQty, totalBuy, unitCost) || 0) + Number.EPSILON)) * 100) / 100;
    });

    return {
      poTotalNeed: poTotalNeed > 0 ? poTotalNeed : (parseFloat(poRow?.purchaseAmount1) || 0),
      poTotalBuy: poTotalBuy > 0 ? poTotalBuy : (parseFloat(poRow?.purchaseAmount2) || 0),
      poTotalCostOut: Math.round((poTotalCostOut + Number.EPSILON) * 100) / 100
    };
  };

  const newOutR = [...itemPurchase, ...itemOut, ...itemReturn];

  const formatDate2 = newOutR.map((row) => ({
    ...row,
    itemsQtyArray: (row.itemsQtyArray || []).filter((Item) => parseFloat(Item.newItemOut) > 0)
  })).filter(row => row.itemsQtyArray.length > 0);

  const relatedItemPurchases = itemPurchase.length > 0 ? itemPurchase.reduce((acc, row) => {
    row.items.filter((item) => parseFloat(item.itemQty) >= 0 && item.itemName._id !== undefined).forEach((item) => {
      const ItemName = item.itemName.itemName;
      const Id = item.itemName._id;
      const description = item.itemDescription;
      if (!acc[Id]) {
        acc[Id] = { ItemName, Id, description, total: 0 }
      }
      acc[Id].total += parseFloat(item.itemQty)
    });
    return acc
  }, {}) : null
  const relatedItemPurchases2 = itemPurchase.length > 0 ? itemPurchase.reduce((acc, row) => {
    row.items.filter((item) => parseFloat(item.itemQty) >= 0 && item.itemName._id === undefined).forEach((item) => {
      const ItemName = item.itemName.itemName;
      const Id = item.itemName._id;
      const description = item.itemDescription;
      // Capture price from the item purchase - fix property names and fallback
      const rate = parseFloat(item.itemRate) || 0;
      const cost = parseFloat(item.cost) || parseFloat(item.itemRate) || 0;

      if (!acc[description]) {
        acc[description] = { ItemName, Id, description, total: 0, rate: rate, cost: cost }
      } else {
        // Simple update to latest price
        acc[description].rate = rate;
        acc[description].cost = cost;
      }
      acc[description].total += parseFloat(item.itemQty)
    });
    return acc
  }, {}) : null

  const relatedItemPurchasesArray = relatedItemPurchases !== null ? Object.keys(relatedItemPurchases).map((row) => relatedItemPurchases[row]) : []
  const relatedItemPurchasesArray2 = relatedItemPurchases2 !== null ? Object.keys(relatedItemPurchases2).map((row) => relatedItemPurchases2[row]) : []

  const allItemPurchase = [...relatedItemPurchasesArray, ...relatedItemPurchasesArray2]
  //console.log(allItemPurchase)

  const purchaseInfo = purchase.map((PreviewPurchase) => {
    const updatedPurchase = { ...PreviewPurchase }
    // Fix: Filter itemPurchase to only include records that match the current purchase number
    const currentItemPurchases = itemPurchase.filter(ip => ip.itemPurchaseNumber === PreviewPurchase.purchaseNumber);
    const localRelated = currentItemPurchases.reduce((acc, row) => {
      row.items.filter((item) => parseFloat(item.itemQty) >= 0 && item.itemName._id !== undefined).forEach((item) => {
        const ItemName = item.itemName.itemName;
        const Id = item.itemName._id;
        const description = item.itemDescription;
        if (!acc[Id]) {
          acc[Id] = { ItemName, Id, description, total: 0 }
        }
        acc[Id].total += parseFloat(item.itemQty)
      });
      return acc
    }, {});
    const localRelated2 = currentItemPurchases.reduce((acc, row) => {
      row.items.filter((item) => parseFloat(item.itemQty) >= 0 && item.itemName._id === undefined).forEach((item) => {
        const ItemName = item.itemName.itemName;
        const Id = item.itemName._id;
        const description = item.itemDescription;
        const rate = parseFloat(item.itemRate) || 0;
        const cost = parseFloat(item.cost) || parseFloat(item.itemRate) || 0;
        if (!acc[description]) {
          acc[description] = { ItemName, Id, description, total: 0, rate: rate, cost: cost }
        } else {
          acc[description].rate = rate;
          acc[description].cost = cost;
        }
        acc[description].total += parseFloat(item.itemQty)
      });
      return acc
    }, {});
    const localAll = [...Object.values(localRelated), ...Object.values(localRelated2)];
    localAll?.forEach((row2) => {
      const existingItem = updatedPurchase.items?.findIndex(
        (itemI) => row2.Id ? itemI.itemName._id === row2.Id : itemI.itemDescription === row2.description
      )
      if (existingItem > -1) {
        updatedPurchase.items[existingItem].itemBuy = row2.total
        // Update costs and rates for manual items if available from actual purchases
        if (!row2.Id) {
          updatedPurchase.items[existingItem].itemCost = row2.cost;
          updatedPurchase.items[existingItem].itemRate = row2.rate;
          updatedPurchase.items[existingItem].totalAmount = Math.round((row2.rate * updatedPurchase.items[existingItem].itemQty) * 100) / 100;
          updatedPurchase.items[existingItem].itemAmount = updatedPurchase.items[existingItem].totalAmount; // Simplified, assuming no discount change
          updatedPurchase.items[existingItem].totalGenerale = Math.round((row2.cost * row2.total) * 100) / 100;
        }
      } else {
        const itemDetails = itemMap[row2.Id]
        const rate = row2.Id ? (itemDetails?.itemSellingPrice || 0) : row2.rate;
        const cost = row2.Id ? (itemDetails?.itemCostPrice || 0) : row2.cost;
        updatedPurchase.items.push({
          idRow: v4(),
          itemName: {
            _id: row2.Id || "",
            itemName: row2.ItemName
          },
          itemDescription: row2.description,
          itemDiscount: 0,
          itemQty: row2.total,
          itemRate: rate,
          itemCost: cost,
          totalAmount: Math.round((row2.total * rate) * 100) / 100,
          discount: 0,
          percentage: 0,
          itemAmount: Math.round((row2.total * rate) * 100) / 100,
          totalCost: Math.round((row2.total * cost) * 100) / 100,
          totalGenerale: Math.round((cost * row2.total) * 100) / 100,
          itemBuy: row2.total,
          itemWeight: "",
          stock: itemDetails?.itemQuantity || 0,
          itemOut: 0,
          newItemOut: 0,
        })
      }
    })
    // Recalculate purchase amounts after all items are updated
    updatedPurchase.purchaseAmount1 = updatedPurchase.items?.reduce((sum, item) => sum + (parseFloat(item.totalCost) || 0), 0) || 0;
    updatedPurchase.purchaseAmount2 = updatedPurchase.items?.reduce((sum, item) => sum + (parseFloat(item.totalGenerale) || 0), 0) || 0;

    return updatedPurchase
  })


  const related = itemOut.length > 0 ? itemOut.reduce((acc, row) => {
    (row.itemsQtyArray || []).filter((item) => parseFloat(item.newItemOut) > 0).forEach((item) => {
      const ItemName = item.itemName?.itemName || item.itemName;
      const Id = String(item.itemName?._id || item.itemName || '');
      if (!acc[Id]) {
        acc[Id] = { ItemName, Id, total: 0 }
      }
      acc[Id].total += parseFloat(item.newItemOut)
    });
    return acc
  }, {}) : null

  const relatedReturn = itemReturn.length > 0 ? itemReturn.reduce((acc, row) => {
    (row.itemsQtyArray || []).filter((item) => parseFloat(item.newItemOut) > 0).forEach((item) => {
      const ItemName1 = item.itemName?.itemName || item.itemName;
      const Id1 = String(item.itemName?._id || item.itemName || '');
      if (!acc[Id1]) {
        acc[Id1] = { ItemName1, Id1, total1: 0 }
      }
      acc[Id1].total1 += parseFloat(item.newItemOut)
    });
    return acc
  }, {}) : null

  const newAllOutReturn = related !== null ? Object.values(related).map(({ ItemName, Id, total }) => {
    const related1 = relatedReturn !== null ? Object.values(relatedReturn).find(({ Id1 }) => String(Id1) === String(Id)) : null
    return ({
      ItemName,
      Id,
      total: related1 ? total - related1.total1 : total
    })
  }) : null

  const relatedPurchase = purchase.map((row) => ({
    ...row,
    items: (row.items || []).map((Item) => {
      const itemIdStr = String(Item.itemName?._id || Item.itemName || '');
      const newAllOutReturnInfo = newAllOutReturn !== null ? newAllOutReturn.find((Item1) => String(Item1.Id) === itemIdStr) : null
      return ({
        ...Item,
        itemOut: newAllOutReturnInfo ? newAllOutReturnInfo.total : (Item.itemOut || 0)
      })
    })
  }))
  useEffect(() => {
    const totalPerDay = {};
    expensesInfo.forEach((item) => {
      const { category, total } = item;
      if (totalPerDay[category]) {
        totalPerDay[category] += parseFloat(total)
      } else {
        totalPerDay[category] = parseFloat(total);
      }
    });
    setExpenses(totalPerDay)
  }, [categories, expensesInfo])

  const planingObject = planingInfo?.reduce((acc, item) => {
    const id = item.employeeID;
    const name = item.employeeName;
    const dayPay = item.dayPayUSd;
    if (!acc[id]) {
      acc[id] = { id, name, dayPay, workD: 0, total: 0 }
    }
    acc[id].total += parseFloat(item.totalWorkDay)
    acc[id].workD += parseFloat(item.workNumber)
    return acc
  }, {})
  const totalAmount2 = Object.keys(planingObject).map((row) => planingObject[row])

  const [totalAmount, setTotalAmount] = useState(0);
  const [totalAmountPlaning, setTotalAmountPlaning] = useState(0);
  useEffect(() => {
    const totalAmount1 = Object.keys(expenses).reduce((sum, row) => sum + parseFloat(expenses[row]), 0)
    setTotalAmount(totalAmount1)
    const totalPayRoll = totalAmount2?.reduce((sum, row) => sum + row.total, 0);
    setTotalAmountPlaning(totalPayRoll)
  }, [expenses, totalAmount2])

  const totalAdvances = advances.reduce((sum, pay) => {
    const projectAmt = pay.TotalAmount?.filter(item => item.id === id).reduce((s, i) => s + parseFloat(i.total), 0) || 0
    return sum + projectAmt
  }, 0)
  const [show2, setShow2] = useState(1);
  const handleShow2 = (e) => {
    setShow2(e);
  }
  const filteredRows = project.filter(row => !hidden.some((row2) => row2.idRow === row._id))

  {/** Search start */ }
  const [value, setValue] = useState(0);
  const [value2, setValue2] = useState(0);
  useEffect(() => {
    const selectedIndex = project.findIndex(row => row._id === id);
    if (selectedIndex !== -1) {
      setValue(selectedIndex)
    }
  }, [project, id])
  useEffect(() => {
    const selectedIndex = filteredRows.findIndex(row => row._id === id);
    if (selectedIndex !== -1) {
      setValue(selectedIndex)
    }
  }, [filteredRows, id])

  const handleChange = (e, newValue) => {
    setValue(newValue)
  }
  const handleChange2 = (e, newValue) => {
    setValue2(newValue)
  }
  const [search, setSearch] = useState('');
  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
  }
  const getPName = (r) => (typeof r?.projectName === 'object' && r?.projectName !== null ? (r.projectName.projectName || r.projectName.name || '') : String(r?.projectName || ''));
  const newArray = search !== '' ? project.filter((row) =>
    getPName(row).toLowerCase().includes(search.toLowerCase()) ||
    (row.projectNumber !== undefined && row.projectNumber !== null ? row.projectNumber.toString().includes(search) : false) ||
    (row.description ? row.description.toLowerCase().includes(search.toLowerCase()) : false) ||
    (typeof row.customerName === 'string' ? row.customerName : (row.customerName?.Customer || row.customerName?.customerName || '')).toLowerCase().includes(search.toLowerCase())
  ) : project
  const newArray2 = search !== '' ? filteredRows.filter((row) =>
    getPName(row).toLowerCase().includes(search.toLowerCase()) ||
    (row.description ? row.description.toLowerCase().includes(search.toLowerCase()) : false) ||
    (row.projectNumber !== undefined && row.projectNumber !== null ? row.projectNumber.toString().includes(search) : false) ||
    (typeof row.customerName === 'string' ? row.customerName : (row.customerName?.Customer || row.customerName?.customerName || '')).toLowerCase().includes(search.toLowerCase())
  ) : filteredRows

  {/** Search end */ }
  {/** Comments starts */ }
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };
  const [anchorEl1, setAnchorEl1] = React.useState(null);
  const [activePurchaseId, setActivePurchaseId] = React.useState(null);
  const open1 = Boolean(anchorEl1);
  const handleClick2 = (event, purchaseId) => {
    setAnchorEl1(event.currentTarget);
    setActivePurchaseId(purchaseId);
  };
  const handleCloseMenu2 = () => {
    setAnchorEl1(null);
    setActivePurchaseId(null);
  };

  const [show1, setShow1] = useState(1);
  const handleShow1 = (e) => {
    setShow1(e);
    setAnchorEl(null);
  }


  const [reason, setReason] = useState("");
  const [Comments1, setComments] = useState([]);
  useEffect(() => {
    const fetchComment = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/comment?idInfo=${id}`)
        const resp = res.data?.data || []
        setComments(resp.reverse())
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
    window.location.reload();
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  {/** Loading End */ }
  const dateComment = dayjs(Date.now());
  const [synchro, setSynchro] = useState('false')
  const handleSynced = async (e) => {
    e.preventDefault()
    const updatePurchase = relatedPurchase.map((row) => {
      return axios.put(`${ENDPOINT_URL}/update-purchase/${row._id}`, {
        items: row.items
      })
    })
    try {
      await Promise.all(updatePurchase);
      setSynchro('true')
      handleOpen();
    } catch (error) {
      console.log('An error as occur');
    }
  }
  const updateForItemBuy = async (e) => {
    e.preventDefault()
    const saveAttendance = purchaseInfo.map((row) => {
      return axios.put(`${ENDPOINT_URL}/update-purchase/${row._id}`, row)
    })
    try {
      await Promise.all(saveAttendance);
      setSynchro('true')
      handleOpen();
    } catch (error) {
      console.log('An error as occur');
    }
  }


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
  {/** Comments end */ }

  const [printCoverLetter, setPrintCoverLetter] = useState(false);
  useEffect(() => {
    const activeProj = (project || []).find((r) => r._id === id);
    const carriedPur = (purchase || []).find((p) => p && p.attachedLetter && String(p.attachedLetter).trim());
    const hasLetter = Boolean((activeProj?.attachedLetter && String(activeProj.attachedLetter).trim()) || carriedPur?.attachedLetter);
    const shouldInclude = Boolean((activeProj?.includeLetter || carriedPur?.includeLetter) && hasLetter);
    setPrintCoverLetter(shouldInclude);
  }, [id, project, purchase]);
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: 'P-' + String(projectNumber).padStart(6, '0') + ' For ' + customerName1 + ' (' + projectName + ')',
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });
  const [printData, setPrintData] = useState(null);

  useEffect(() => {
    if (printData) {
      handlePrint();
    }
  }, [printData]);

  const handleOpenPrint = (data) => {
    setPrintData(data);
    setAnchorEl1(null);
  };
  const [value3, setValue3] = React.useState('1');

  useEffect(() => {
    const result = localStorage.getItem('TabProjectView')
    if (result) {
      setValue3(result)
    }
  })
  const handleChange3 = (event, newValue) => {
    const changeValue = newValue
    setValue3(changeValue);
    localStorage.setItem('TabProjectView', changeValue)
  };
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };

  const data1 = purchase.map((row) => ({
    number: 'PUR-' + String(row.purchaseNumber).padStart(6, '0'),
    customer: typeof row.customerName === 'string' ? row.customerName : (row.customerName?.Customer || row.customerName?.customerName || ''),
    projectName: row.projectName?.projectName || row.projectName?.name || (typeof row.projectName === 'string' ? row.projectName : '') || '',
    purchaseDate: dayjs(row.purchaseDate).format('DD/MM/YYYY'),
  }))
  const data5 = items.map((Item, i) => {
    return ({
      no: i + 1,
      item: Item.itemName?.itemName || (typeof Item.itemName === 'string' ? Item.itemName : ''),
      itemDescription: Item.itemDescription,
      itemQty: Item.itemQty,
      itemCost: '$' + Item.itemCost,
      totalCost: '$' + Item.totalCost,
      itemBuy: Item.itemBuy,
      totalGenerale: '$' + Item.totalGenerale,
      itemOut: Item.itemOut,
      totalCost1: '$' + parseFloat(Item.itemOut * Item.itemCost).toFixed(2),
    })
  })
  const data7 = purchase.map((row) => ({
    no: '',
    no1: 'SubTotal',
    description: '',
    laborQty: '',
    adjustmentNumber: '',
    purchaseAmount1: '$' + row.purchaseAmount1,
    purchaseAmount2: '$' + row.purchaseAmount2,
    purchaseAmount3: '$' + totalGeneralOutCost,
  }))

  const data8 = expensesInfo.map((Item, i) => {
    return ({
      no: 'D-' + String(Item.expenseNumber).padStart(6, '0'),
      date: dayjs(Item.date).format('DD-MMMM-YYYY'),
      category: Item.category,
      description: Item.description,
      itemCost: "",
      totalCost: "",
      itemBuy: "",
      totalGenerale: "",
      itemOut: "",
      totalCost1: '$' + Item.total,
    })
  })

  const data9 = Object.keys(expenses)?.map((row) => ({
    no: '',
    no1: `${row} Total`,
    description: '',
    laborQty: '',
    adjustmentNumber: '',
    purchaseAmount1: '',
    purchaseAmount2: '',
    purchaseAmount3: '$' + expenses[row].toFixed(2),
  }))
  const data10 = [
    {
      no: '',
      no1: 'sub Total',
      description: '',
      laborQty: '',
      adjustmentNumber: '',
      purchaseAmount1: '',
      purchaseAmount2: '',
      purchaseAmount3: '$' + totalAmount.toFixed(2),
    }
  ]
  const data11 = [
    {
      no: '',
      no1: 'Total General',
      description: '',
      laborQty: '',
      adjustmentNumber: '',
      purchaseAmount1: '',
      purchaseAmount2: '',
      purchaseAmount3: '$' + parseFloat(totalAmount + totalGeneralOutCost + totalAmountPlaning).toFixed(2),
    }]

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const workSheet = workbook.addWorksheet('Sheet1');
    const columns1 = [
      { header: "#", key: 'number', width: 20 },
      { header: "Customer Name", key: 'customer', width: 20 },
      { header: "Project Name", key: 'projectName', width: 20 },
      { header: "Date", key: 'purchaseDate', width: 20 },
    ];
    const columns5 = [
      { header: "#", key: 'no', width: 20 },
      { header: "Item", key: 'item', width: 20 },
      { header: "Item Description", key: 'itemDescription', width: 20 },
      { header: "Qty", key: 'itemQty', width: 20 },
      { header: "Rate", key: 'itemCost', width: 20 },
      { header: "Total Cost", key: 'totalCost', width: 20 },
      { header: "Buy", key: 'itemBuy', width: 20 },
      { header: "Total Buy", key: 'totalGenerale', width: 20 },
      { header: "Qty Out", key: 'itemOut', width: 20 },
      { header: "Total Cost", key: 'totalCost1', width: 20 },
    ];
    const columns6 = [
      { header: "#", key: 'no', width: 20 },
      { header: "Date", key: 'date', width: 20 },
      { header: "Category", key: 'category', width: 20 },
      { header: "Description", key: 'description', width: 20 },
      { header: "", key: 'itemCost', width: 20 },
      { header: "", key: 'totalCost', width: 20 },
      { header: "", key: 'itemBuy', width: 20 },
      { header: "", key: 'totalGenerale', width: 20 },
      { header: "", key: 'itemOut', width: 20 },
      { header: "Total Cost", key: 'totalCost1', width: 20 },
    ];

    workSheet.addRow([]);
    workSheet.addRow(columns1.map(col => col.header));
    data1.forEach(item => {
      workSheet.addRow([item.number, item.customer, item.projectName, item.purchaseDate])
    });
    workSheet.addRow([]);
    workSheet.addRow(['Item']);
    workSheet.addRow(columns5.map(col => col.header))
    data5.forEach(item => {
      workSheet.addRow([item.no, item.item, item.itemDescription, item.itemQty, item.itemCost, item.totalCost, item.itemBuy, item.totalGenerale, item.itemOut, item.totalCost])
    });
    workSheet.addRow([]);
    data7.forEach(item => {
      workSheet.addRow([item.no, item.no1, item.description, item.laborQty, item.adjustmentNumber, item.purchaseAmount1, item.purchaseAmount2, item.purchaseAmount3])
    });
    workSheet.addRow([]);
    workSheet.addRow(['Expenses']);
    workSheet.addRow(columns6.map(col => col.header))
    data8.forEach(item => {
      workSheet.addRow([item.no, item.date, item.category, item.description, item.itemCost, item.totalCost, item.itemBuy, item.totalGenerale, item.itemOut, item.totalCost1])
    });
    workSheet.addRow([]);
    data9.forEach(item => {
      workSheet.addRow([item.no, item.no1, item.description, item.laborQty, item.adjustmentNumber, item.purchaseAmount1, item.purchaseAmount2, item.purchaseAmount3])
    });
    data10.forEach(item => {
      workSheet.addRow([item.no, item.no1, item.description, item.laborQty, item.adjustmentNumber, item.purchaseAmount1, item.purchaseAmount2, item.purchaseAmount3])
    });
    workSheet.addRow([]);
    data11.forEach(item => {
      workSheet.addRow([item.no, item.no1, item.description, item.laborQty, item.adjustmentNumber, item.purchaseAmount1, item.purchaseAmount2, item.purchaseAmount3])
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const bold = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(bold, `${'P-' + String(projectNumber).padStart(6, '0') + ' For ' + customerName1 + ' (' + projectName + ')'}.xlsx`)
  }

  const handleExportCategoryExcel = async (category, list, projectName) => {
    const workbook = new ExcelJS.Workbook();
    const workSheet = workbook.addWorksheet('Sheet1');
    const columns = [
      { header: "#", key: 'no', width: 20 },
      { header: "Date", key: 'date', width: 20 },
      { header: "Category", key: 'category', width: 20 },
      { header: "Description", key: 'description', width: 60 },
      { header: "Total", key: 'total', width: 20 },
    ];

    workSheet.addRow([]);
    workSheet.addRow([`Category: ${category}`]);
    workSheet.addRow([`Project: ${projectName}`]);
    workSheet.addRow([]);
    workSheet.addRow(columns.map(col => col.header));

    list.forEach((item, i) => {
      workSheet.addRow([
        item.expenseNumber ? `D-${String(item.expenseNumber).padStart(6, '0')}` : i + 1,
        dayjs(item.date).format('DD-MMMM-YYYY'),
        item.category,
        item.description,
        (parseFloat(item.total) || 0).toFixed(2)
      ]);
    });

    workSheet.addRow([]);
    const total = list.reduce((sum, item) => sum + parseFloat(item.total), 0);
    workSheet.addRow(['', '', '', 'Total', total.toFixed(2)]);

    const buffer = await workbook.xlsx.writeBuffer();
    const bold = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(bold, `${category}_Expenses_${projectName.replace(/\s+/g, '_')}.xlsx`);
  }

  const handleExportEmployeeExcel = async (list, projectName) => {
    const workbook = new ExcelJS.Workbook();
    const workSheet = workbook.addWorksheet('Sheet1');
    const columns = [
      { header: "Name", key: 'name', width: 30 },
      { header: "Days Works", key: 'workD', width: 20 },
      { header: "Total Pay Day", key: 'dayPay', width: 20 },
      { header: "Total Pay", key: 'total', width: 20 },
    ];

    workSheet.addRow([]);
    workSheet.addRow([`Category: Employee Expenses`]);
    workSheet.addRow([`Project: ${projectName}`]);
    workSheet.addRow([]);
    workSheet.addRow(columns.map(col => col.header));

    list.forEach((item) => {
      workSheet.addRow([
        item.name,
        `${item.workD} days`,
        (parseFloat(item.dayPay) || 0).toFixed(2),
        (parseFloat(item.total) || 0).toFixed(2)
      ]);
    });

    workSheet.addRow([]);
    const grandTotal = list.reduce((sum, item) => sum + parseFloat(item.total), 0);
    workSheet.addRow(['', '', 'Total', grandTotal.toFixed(2)]);

    const buffer = await workbook.xlsx.writeBuffer();
    const bold = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(bold, `Employee_Expenses_${projectName.replace(/\s+/g, '_')}.xlsx`);
  }

  function Row3(props) {
    const { row } = props;
    const { index } = props;
    const { relatedUnit } = props;
    const [open, setOpen] = React.useState(false);

    const matchingMovements = formatDate2?.filter((row1) => 
      row1.itemsQtyArray?.some((Item) => isItemMatch(Item, row))
    ) || [];

    if (Boolean(row.newDescription && String(row.newDescription).trim() !== '' && (!row.itemName || (typeof row.itemName === 'string' ? row.itemName.trim() === '' : !row.itemName._id && !row.itemName.itemName)))) {
      return (
        <tr style={{ '& > *': { borderBottom: 'unset' } }}>
          <td style={{ textAlign: 'center', border: '1px solid #DDD' }}><span>{index + 1}</span></td>
          <td style={{ textAlign: 'center', border: '1px solid #DDD' }} colSpan={8}>{row.newDescription}</td>
        </tr>
      );
    }

    const matchedPurchases = (itemPurchase || []).flatMap(ip => 
      (ip.itemsQtyArray || ip.items || []).filter(it => isItemMatch(it, row)).map(it => ({
        qty: parseFloat(it.newItemOut || it.itemQty || 0),
        total: parseFloat(it.totalAmount || it.totalAmountUSD || (parseFloat(it.newItemOut || it.itemQty || 0) * (parseFloat(it.itemRate || it.cost || 0))) || 0)
      }))
    );
    const totalBoughtQty = matchedPurchases.reduce((sum, p) => sum + p.qty, 0);
    const totalBoughtCost = matchedPurchases.reduce((sum, p) => sum + p.total, 0);

    const buyQty = totalBoughtQty > 0 ? totalBoughtQty : (parseFloat(row.itemBuy) || 0);
    const totalBuy = totalBoughtCost > 0 ? totalBoughtCost : (parseFloat(row.totalGenerale) || (buyQty * (parseFloat(row.itemCost) || 0)));

    const matchedOutQty = (itemOut || []).flatMap(io => (io.itemsQtyArray || []).filter(it => isItemMatch(it, row)))
      .reduce((sum, it) => sum + parseFloat(it.newItemOut || 0), 0);
    const matchedReturnQty = (itemReturn || []).flatMap(ir => (ir.itemsQtyArray || []).filter(it => isItemMatch(it, row)))
      .reduce((sum, it) => sum + parseFloat(it.newItemOut || 0), 0);
    const hasOutMovements = (itemOut || []).length > 0 || (itemReturn || []).length > 0;
    const netOutQty = hasOutMovements ? Math.max(0, matchedOutQty - matchedReturnQty) : (parseFloat(row.itemOut) || 0);

    const unitCost = parseFloat(row.itemCost) || (buyQty > 0 ? totalBuy / buyQty : 0);
    const totalCostOut = getRowCostOut(row, netOutQty, totalBuy, unitCost);

    return (
      <React.Fragment>
        <tr style={{ '& > *': { borderBottom: 'unset' } }}>
          <td style={{ width: '10px', textAlign: 'center', border: '1px solid #DDD', cursor: 'pointer' }} onClick={() => setOpen(!open)}>
            <span>{index + 1}</span>
          </td>
          <td style={{ width: '300px', textAlign: 'left', border: '1px solid #DDD' }} align="left">
            <span hidden={Boolean(!row.itemName || String(typeof row.itemName === 'string' ? row.itemName : row.itemName?.itemName).trim().toLowerCase() === 'empty')}>{row.itemName?.itemName || (typeof row.itemName === 'string' && row.itemName.toLowerCase() !== 'empty' ? row.itemName : '')}</span>
            <br />
            <span>{row.itemDescription} {relatedUnit?.itemBrand ? `( ${String(relatedUnit.itemBrand).toUpperCase()} )` : ''} </span>
          </td>
          <td style={{ border: '1px solid #DDD' }} align="left">{row.itemQty} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</td>
          <td style={{ border: '1px solid #DDD' }} align="left">{row.itemCost}</td>
          <td style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{ Number((parseFloat(row.itemQty || 0) * parseFloat(row.itemCost || 0)) || row.totalCost || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }</span></td>
          <td style={{ border: '1px solid #DDD' }} align="left">{buyQty}</td>
          <td style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{ Number(totalBuy || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }</span></td>
          <td style={{ border: '1px solid #DDD' }} align="left"><span>{netOutQty} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</span></td>
          <td style={{ border: '1px solid #DDD' }} align="left"><span>{ Number(totalCostOut || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }</span></td>
        </tr>
        {matchingMovements.length > 0 && (
          <tr>
            <td style={{ textAlign: 'left', border: '1px solid #DDD', paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
              <Collapse in={open} timeout="auto" unmountOnExit>
                <Box sx={{ margin: 1 }}>
                  <Typography gutterBottom component="div" sx={{ fontWeight: 'bold', fontSize: '13px', color: '#202a5a' }}>
                    Item Movement Info (Purchase, Out & Return)
                  </Typography>
                  <table className="secondTable">
                    <thead>
                      <tr>
                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Type</th>
                        <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        matchingMovements.map((row1, index1) => {
                          const matchingItem = row1.itemsQtyArray.find((Item1) => isItemMatch(Item1, row));
                          const isReturn = (row1.type || '').toLowerCase().includes('return');
                          const isPurchase = (row1.type || '').toLowerCase().includes('purchase') || (row1.type || '').toLowerCase().includes('buy');
                          const badgeColor = isReturn ? { bg: '#ffebee', text: '#c62828', sign: '-' } 
                            : isPurchase ? { bg: '#e8f5e9', text: '#2e7d32', sign: '+' } 
                            : { bg: '#e3f2fd', text: '#1565c0', sign: '+' };
                          const badgeLabel = isReturn ? 'Item Return' : isPurchase ? 'Item Purchase' : 'Item Out';

                          return (
                            <tr key={index1}>
                              <td style={{ border: '1px solid #DDD' }}>{row1.outNumber}</td>
                              <td style={{ border: '1px solid #DDD' }}>{dayjs(row1.itemOutDate || row1.date).format('DD/MM/YYYY-HH:mm')}</td>
                              <td style={{ border: '1px solid #DDD' }}>
                                <span style={{ 
                                  padding: '2px 8px', 
                                  borderRadius: '4px', 
                                  fontSize: '11px', 
                                  fontWeight: 'bold', 
                                  backgroundColor: badgeColor.bg, 
                                  color: badgeColor.text 
                                }}>
                                  {badgeLabel}
                                </span>
                              </td>
                              <td style={{ border: '1px solid #DDD', fontWeight: 'bold', color: badgeColor.text }}>
                                <span>{badgeColor.sign}{matchingItem?.newItemOut || 0}</span>
                              </td>
                            </tr>
                          );
                        })
                      }
                    </tbody>
                  </table>
                </Box>
              </Collapse>
            </td>
          </tr>
        )}
      </React.Fragment>
    );
  }
  function Row(props) {
    const { row } = props;
    const { index } = props;
    const [open, setOpen] = React.useState(false);

    const componentRef = useRef();
    const handlePrintLocal = useReactToPrint({
      content: () => componentRef.current,
    });

    const categoryList = expensesInfo.filter((row1) => row1.category === row);

    return (
      <React.Fragment>
        <tr style={{ '& > *': { borderBottom: 'unset' } }}>
          <td style={{ textAlign: 'left', border: '1px solid #DDD', cursor: 'pointer' }} onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <span>{index + 1}</span>}

          </td>
          <td colSpan={4} align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>{row}</td>
          <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{expenses[row].toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
        </tr>
        <tr>
          <td style={{ textAlign: 'left', border: '1px solid #DDD', paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography gutterBottom component="div">
                    Expenses Info
                  </Typography>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <IconButton size="small" onClick={() => handleExportCategoryExcel(row, categoryList, projectName)} title="Export to Excel">
                      <Explicit sx={{ color: 'green' }} />
                    </IconButton>
                    <IconButton size="small" onClick={handlePrintLocal} title="Print PDF">
                      <LocalPrintshopIcon sx={{ color: 'gray' }} />
                    </IconButton>
                  </div>
                </div>
                <table style={{ marginBottom: '5px' }} ref={componentRef}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'center', border: '1px solid #DDD' }}>#</th>
                      <th style={{ textAlign: 'left', border: '1px solid #DDD' }}>Date</th>
                      <th style={{ textAlign: 'left', border: '1px solid #DDD' }}>Category</th>
                      <th style={{ textAlign: 'left', border: '1px solid #DDD' }}>Description</th>
                      <th style={{ textAlign: 'right', border: '1px solid #DDD' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {
                      expensesInfo.filter((row1) => row1.category === row).map((row1) => (
                        <tr key={row1._id}>
                          <td style={{ textAlign: 'center', border: '1px solid #DDD' }}>D-{String(row1.expenseNumber).padStart(6, '0')}</td>
                          <td style={{ textAlign: 'left', border: '1px solid #DDD' }}>{dayjs(row1.date).format('DD-MMMM-YYYY')}</td>
                          <td style={{ textAlign: 'left', border: '1px solid #DDD' }}>{row1.category}</td>
                          <td style={{ textAlign: 'left', border: '1px solid #DDD' }}>{row1.description}</td>
                          <td style={{ textAlign: 'right', border: '1px solid #DDD' }}>{row1.total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                      ))
                    }
                    <tr>
                      <td style={{ textAlign: 'right', border: '1px solid #DDD' }} colSpan={4}>Total</td>
                      <td colSpan={2} style={{ textAlign: 'right', border: '1px solid #DDD' }}><span>$</span><span>{expenses[row].toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            </Collapse>
          </td>
        </tr>
      </React.Fragment>
    );
  }
  function Row2(props) {
    const [open, setOpen] = React.useState(false);

    const componentRef = useRef();
    const handlePrintLocal = useReactToPrint({
      content: () => componentRef.current,
    });

    return (
      <React.Fragment>
        <tr style={{ '& > *': { borderBottom: 'unset' } }}>
          <td style={{ textAlign: 'left', border: '1px solid #DDD', cursor: 'pointer' }} onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <span>1</span>}
          </td>
          <td colSpan={4} align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>Employee</td>
          <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{totalAmountPlaning.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
        </tr>
        <tr>
          <td style={{ textAlign: 'left', border: '1px solid #DDD', paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography gutterBottom component="div">
                    Expenses Info
                  </Typography>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <IconButton size="small" onClick={() => handleExportEmployeeExcel(totalAmount2, projectName)} title="Export to Excel">
                      <Explicit sx={{ color: 'green' }} />
                    </IconButton>
                    <IconButton size="small" onClick={handlePrintLocal} title="Print PDF">
                      <LocalPrintshopIcon sx={{ color: 'gray' }} />
                    </IconButton>
                  </div>
                </div>
                <table style={{ marginBottom: '5px' }} ref={componentRef}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', border: '1px solid #DDD' }}>Name</th>
                      <th style={{ textAlign: 'left', border: '1px solid #DDD' }}>Days Works</th>
                      <th style={{ textAlign: 'left', border: '1px solid #DDD' }}>Total Pay Day</th>
                      <th style={{ textAlign: 'left', border: '1px solid #DDD' }}>Total Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {
                      totalAmount2?.map((row, i) => (
                        <tr key={i}>
                          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>{row.name}</td>
                          <td style={{ border: '1px solid #DDD' }} align="left"><span></span><span>{row.workD} days</span></td>
                          <td style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{(parseFloat(row.dayPay) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                          <td style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{(parseFloat(row.total) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </Box>
            </Collapse>
          </td>
        </tr>
      </React.Fragment>
    );
  }

  const { handleShow1: layoutHandleShow1 } = useOutletContext();

  return (
    <Grid container spacing={2}>
      <Grid item xs={show1 === 1 ? 12 : 9}>
        <div className='itemInfoContainer2'>
          <div style={{ width: '100%', background: 'white' }}>
            {loadingBase ? (
              <div style={{ position: 'relative', top: '120px' }}>
                <Loader />
              </div>
            ) : (
              <div>
                {(project.filter(i => String(i._id) === String(id)).length > 0
                  ? project.filter(i => String(i._id) === String(id))
                  : (project2 && String(project2._id) === String(id) ? [project2] : []))
                  .map((row) => (
                    <div key={row._id}>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <Typography sx={{ fontWeight: 'bold', fontSize: '20px' }}> {'P-' + String(row.projectNumber).padStart(6, '0')} | {typeof row.projectName === 'object' && row.projectName !== null ? (row.projectName.projectName || row.projectName.name || '') : String(row.projectName || '')}</Typography>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Tooltip title="Attachments">
                            <IconButton
                              onClick={() => setOpenAttachments(true)}
                              sx={{
                                color: attachmentCount > 0 ? '#1976d2' : '#64748b',
                                bgcolor: attachmentCount > 0 ? '#eff6ff' : '#f1f5f9',
                                border: attachmentCount > 0 ? '1px solid #93c5fd' : '1px solid #cbd5e1',
                                borderRadius: '6px',
                                p: '6px',
                                '&:hover': { bgcolor: '#e2e8f0' }
                              }}
                            >
                              <Badge badgeContent={attachmentCount} color="primary" max={99}>
                                <AttachFileIcon sx={{ fontSize: '20px' }} />
                              </Badge>
                            </IconButton>
                          </Tooltip>
                          {((row.attachedLetter && String(row.attachedLetter).trim()) || (purchase || []).some((p) => p?.attachedLetter && String(p.attachedLetter).trim())) && (
                            <FormControlLabel
                              sx={{ mr: 1, bgcolor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', px: 1, py: '1px' }}
                              control={
                                <Checkbox
                                  size="small"
                                  checked={printCoverLetter}
                                  onChange={(e) => setPrintCoverLetter(e.target.checked)}
                                  sx={{ color: '#30368a', '&.Mui-checked': { color: '#30368a' }, p: '3px' }}
                                />
                              }
                              label={<Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#30368a', whiteSpace: 'nowrap' }}>Attach / Print Optional Cover Letter</Typography>}
                            />
                          )}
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
                            <MenuItem>
                              <NavLink to={`/ProjectUpdateView/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                <EditIcon />
                                <Typography>Edit</Typography>
                              </NavLink>
                            </MenuItem>
                            <MenuItem
                              onClick={() => {
                                handleCloseMenu();
                                setOpenAttachments(true);
                              }}
                              sx={{ display: 'flex', gap: '20px', color: 'gray' }}
                            >
                              <AttachFileIcon />
                              <span>Attachments {attachmentCount > 0 ? `(${attachmentCount})` : ''}</span>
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
                            <TabList onChange={handleChange3}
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
                                label="Invoice"
                                value="2"
                                sx={{
                                  '&.Mui-selected': {
                                    color: 'white',
                                    backgroundColor: 'gray',
                                    borderRadius: '10px'
                                  },
                                  '&:hover': {
                                    color: 'gray',
                                    bgcolor: 'white',
                                    border: '1px solid gray',
                                    borderRadius: '10px'
                                  }
                                }}
                              />
                              <Tab
                                label="Purchase"
                                value="3"
                                sx={{
                                  '&.Mui-selected': {
                                    color: 'white',
                                    backgroundColor: 'gray',
                                    borderRadius: '10px'
                                  },
                                  '&:hover': {
                                    color: 'gray',
                                    bgcolor: 'white',
                                    border: '1px solid gray',
                                    borderRadius: '10px'
                                  }
                                }}
                              />
                              <Tab
                                label="Advances"
                                value="4"
                                sx={{
                                  '&.Mui-selected': {
                                    color: 'white',
                                    backgroundColor: 'gray',
                                    borderRadius: '10px'
                                  },
                                  '&:hover': {
                                    color: 'gray',
                                    bgcolor: 'white',
                                    border: '1px solid gray',
                                    borderRadius: '10px'
                                  }
                                }}
                              />
                            </TabList>
                          </Box>
                          <TabPanel value="1" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                            {loadingTab && <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 1 }} />}
                            <div>
                              <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                                <Grid item xs={12}>
                                  <Card>
                                    <CardContent sx={{ textAlign: 'center' }}>
                                      <Typography sx={{ fontSize: '20px' }}>{typeof row.projectName === 'object' && row.projectName !== null ? (row.projectName.projectName || row.projectName.name || '') : String(row.projectName || '')}</Typography>
                                    </CardContent>
                                    <CardContent sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                      <table style={{ fontSize: '20px' }}>
                                        <tbody>
                                          <tr>
                                            <th align='left'>Visit Date</th>
                                            <td>{dayjs(row.visitDate).format('DD/MM/YYYY')}</td>
                                          </tr>
                                          <tr>
                                            <th align='left'>Start Date</th>
                                            <td>{dayjs(row.startDate).format('DD/MM/YYYY')}</td>
                                          </tr>
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <th align='left'>Project Number</th>
                                            <td>P-{String(row.projectNumber).padStart(6, '0')}</td>
                                          </tr>
                                          <tr>
                                            <th align='left'>Status</th>
                                            <td><Typography
                                              color={
                                                row.status === "Pending"
                                                  ? "gray" : row.status === "On-Going"
                                                    ? "blue" :
                                                    row.status === "Stopped"
                                                      ? "red" :
                                                      row.status === "Pending"
                                                        ? "Orange" :
                                                        row.status === "Completed"
                                                          ? "green" : "black"
                                              }
                                            >
                                              {row.status}
                                            </Typography></td>
                                          </tr>
                                          <tr>
                                            <th align='left' style={{ verticalAlign: 'top', paddingTop: '8px' }}>Assigned Technicians</th>
                                            <td style={{ paddingTop: '8px' }}>
                                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                                                {Array.isArray(row.assignedTechnicians) && row.assignedTechnicians.length > 0 ? (
                                                  row.assignedTechnicians.map((t, idx) => (
                                                    <Chip
                                                      key={t.employeeId || t.employeeName || idx}
                                                      label={t.employeeName}
                                                      size="small"
                                                      sx={{ bgcolor: '#e0e7ff', color: '#1e3a8a', fontWeight: 600 }}
                                                    />
                                                  ))
                                                ) : (
                                                  <Typography variant="body2" color="text.secondary">
                                                    Unassigned
                                                  </Typography>
                                                )}
                                                <Button
                                                  size="small"
                                                  variant="outlined"
                                                  startIcon={<EngineeringIcon fontSize="small" />}
                                                  onClick={() => setAssignTechDialogProject(row)}
                                                  sx={{ ml: 0.5, textTransform: 'none', borderColor: '#30368a', color: '#30368a' }}
                                                >
                                                  Assign
                                                </Button>
                                              </Box>
                                            </td>
                                          </tr>
                                        </tbody>
                                      </table>
                                      <Card sx={{ width: '450px', minHeight: '190px' }}>

                                        <CardContent style={{ position: 'relative', justifyContent: 'center', top: '20px' }}>
                                          <table style={{ width: '100%', color: 'gray', fontSize: '20px' }}>
                                            <tbody>
                                              <tr>
                                                <th style={{ textAlign: 'left', width: '200px' }}>Budget</th>
                                                <td ><span data-prefix>$</span><span >{parseFloat(row.budget || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                              <tr>
                                                <th style={{ textAlign: 'left', width: '200px' }}>Material Expense</th>
                                                <td ><span data-prefix>$</span><span >{parseFloat(totalGeneralOutCost).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                              <tr>
                                                <th style={{ textAlign: 'left', width: '200px' }}>Labour Expense</th>
                                                <td ><span data-prefix>$</span><span >{parseFloat(totalAmountPlaning).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                              <tr>
                                                <th style={{ textAlign: 'left', width: '200px' }}>Overhead Expense</th>
                                                <td ><span data-prefix>$</span><span >{parseFloat(totalAmount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                              <tr style={{ borderBottom: '1px solid black' }}>
                                                <th style={{ textAlign: 'left', width: '200px' }}>Total Expense</th>
                                                <td ><span data-prefix>$</span><span className='InvoiceTotal '>{parseFloat(totalAmount + totalGeneralOutCost + totalAmountPlaning).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                              {
                                                invoice && invoice.length > 0 ? (() => {
                                                  const totalInvoicedRevenue = invoice.reduce((s, r) => s + (parseFloat(r.subTotal || r.totalInvoice) || 0), 0);
                                                  const projectNetProfit = totalInvoicedRevenue - (totalAmount + totalGeneralOutCost + totalAmountPlaning);
                                                  return (
                                                    <tr>
                                                      <th style={{ textAlign: 'left', width: '200px' }}>Invoiced Net Profit ({invoice.length} Inv)</th>
                                                      <td><span data-prefix>$</span><span className='InvoiceTotal '>{projectNetProfit.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                                    </tr>
                                                  );
                                                })() : ''
                                              }
                                              <tr style={{ borderBottom: '1px solid black' }}>
                                                <th style={{ textAlign: 'left', width: '200px' }}>Advances Received</th>
                                                <td ><span data-prefix>$</span><span className='InvoiceTotal '>{parseFloat(totalAdvances).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                              <tr style={{ borderBottom: '1px solid black' }}>
                                                <th style={{ textAlign: 'left', width: '200px' }}>Balance Remaining</th>
                                                <td ><span data-prefix>$</span><span className='InvoiceTotal '>{parseFloat(row.budget !== undefined ? row.budget - (totalAmount + totalGeneralOutCost + totalAmountPlaning) : 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                            </tbody>
                                          </table>
                                        </CardContent>
                                      </Card>
                                    </CardContent>
                                    <CardContent>
                                      <table style={{ fontSize: '20px' }}>
                                        <tbody>
                                          <tr>
                                            <th style={{ textAlign: 'left', width: '200px' }}>Customer Name</th>
                                            <td style={{ textAlign: 'left' }}>{typeof row.customerName === 'string' ? row.customerName : (row.customerName?.Customer || row.customerName?.customerName || '')}</td>
                                          </tr>
                                        </tbody>
                                      </table>
                                    </CardContent>
                                    <CardContent>
                                      <table style={{ fontSize: '20px' }}>
                                        <tbody>
                                          <tr>
                                            <th style={{ textAlign: 'left', width: '200px' }}>Description</th>
                                            <td style={{ textAlign: 'left' }}>{row.description}</td>
                                          </tr>
                                        </tbody>
                                      </table>
                                    </CardContent>
                                    <CardContent sx={{ borderTop: '1px solid #f1f5f9', pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <AttachFileIcon sx={{ color: '#64748b' }} />
                                        <Box>
                                          <Typography sx={{ fontWeight: 700, fontSize: '16px', color: '#1e293b' }}>
                                            Project Attachments & Documents
                                          </Typography>
                                          <Typography variant="body2" sx={{ color: '#64748b' }}>
                                            {attachmentCount > 0 ? `${attachmentCount} file(s) attached` : 'No files attached yet'}
                                          </Typography>
                                        </Box>
                                      </Box>
                                      <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<AttachFileIcon />}
                                        onClick={() => setOpenAttachments(true)}
                                        sx={{ textTransform: 'none', borderRadius: '6px', borderColor: '#cbd5e1', color: '#334155' }}
                                      >
                                        {attachmentCount > 0 ? 'Manage Attachments' : 'Attach Files'}
                                      </Button>
                                    </CardContent>
                                  </Card>
                                </Grid>

                              </Grid>
                            </div>
                          </TabPanel>
                          <TabPanel value="2" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                            {loadingTab && <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 1 }} />}
                            <div>
                              {invoice && invoice.length > 0 ?
                                invoice.map((row) => (
                                  <div key={row._id} className='invoicedetails'>

                                    <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
                                    <hr /><p className='invoicehr'>Invoice</p>
                                    <article>
                                      <section style={{ display: 'flex', justifyContent: 'space-between', marginTop: '25px' }}>
                                        <address style={{ lineHeight: 1.35, width: '60%' }}>
                                          <p >Bill To<br />
                                            <span style={{ fontWeight: 'bold' }}>{typeof row.customerName === 'string' ? row.customerName : (row.customerName?.Customer || row.customerName?.customerName || '')}</span>
                                            <br />
                                            {typeof row.customerName === 'object' && (row.customerName?.billingAddress || row.customerName?.billingCity) ? `${row.customerName?.billingAddress || ''}, ${row.customerName?.billingCity || ''}` : ''}
                                          </p>
                                        </address>

                                        <table className="firstTable" style={{ position: 'relative', fontSize: '80%', left: '83px' }}>
                                          <tbody>
                                            <tr>
                                              <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Invoice #</span></th>
                                              <td style={{ backgroundColor: 'white', border: 'none' }}><span >INV-{String(row.invoiceNumber).padStart(6, '0')}</span></td>
                                            </tr>
                                            <tr>
                                              <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Date</span></th>
                                              <td style={{ backgroundColor: 'white', border: 'none' }}><span >{dayjs(row.invoiceDate).format('DD/MM/YYYY')}</span></td>
                                            </tr>
                                            <tr>
                                              <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Subject</span></th>
                                              <td style={{ backgroundColor: 'white', border: 'none' }}><span>{row.invoiceSubject}</span></td>
                                            </tr>
                                            <tr>
                                              <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Defect</span></th>
                                              <td style={{ backgroundColor: 'white', border: 'none' }}><span>{row.invoiceDefect}</span></td>
                                            </tr>
                                          </tbody>
                                        </table>
                                      </section>

                                      <table className="secondTable" style={{ fontSize: '80%' }}>
                                        <thead>
                                          <tr>
                                            <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                            <th style={{ padding: '10px', textAlign: 'center', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Item</th>
                                            <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Description</th>
                                            <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Quantity</th>
                                            <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Rate</th>
                                            <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Discount</th>
                                            <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Total</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {row.items?.map((Item, i) => {
                                            if (Boolean(Item.newDescription && String(Item.newDescription).trim() !== '' && (!Item.itemName?._id || Item.itemName?.itemName === 'empty' || !Item.itemName || (typeof Item.itemName === 'string' ? Item.itemName.trim() === '' : !Item.itemName.itemName)))) {
                                              return (
                                                <tr key={Item.idRow}>
                                                  <td style={{ padding: '10px', textAlign: 'center', border: '1px solid #DDD' }}><span>{i + 1}</span></td>
                                                  <td colSpan={6} style={{ padding: '10px', textAlign: 'center', border: '1px solid #DDD' }}><span>{Item.newDescription}</span></td>
                                                </tr>
                                              )
                                            }
                                            const relatedUnit = item.find((Item1) => Item1._id === Item.itemName?._id || Item1._id === Item.itemName)
                                            return (
                                              <tr key={Item.idRow}>
                                                <td style={{ padding: '10px', textAlign: 'center', border: '1px solid #DDD' }}><span>{i + 1}</span></td>
                                                <td style={{ padding: '10px', border: '1px solid #DDD' }}><span>{Item.itemName?.itemName || (typeof Item.itemName === 'string' ? Item.itemName : '')}</span></td>
                                                <td style={{ padding: '10px', textAlign: 'left', border: '1px solid #DDD' }}><span>{Item.itemDescription}</span></td>
                                                <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD' }}><span>{Item.itemQty} {relatedUnit?.unit ? String(relatedUnit.unit).toUpperCase() : ''}</span></td>
                                                <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD' }}><span data-prefix>$</span><span>{Item.itemRate}</span></td>
                                                <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD' }}><span data-prefix>%</span><span>{Item.itemDiscount}</span></td>
                                                <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #DDD' }}><span data-prefix>$</span><span>{Item.itemAmount}</span></td>
                                              </tr>
                                            )
                                          })}
                                        </tbody>
                                      </table>
                                      <span style={{ float: 'left' }}>
                                        <p>{row.note}</p>
                                      </span>
                                      <table className="firstTable" style={{ fontSize: '80%' }}>
                                        <tbody>
                                          <tr style={{ borderBottom: '1px solid black' }}>
                                            <th style={{ textAlign: 'center' }}>
                                              <span> Sub Total</span>
                                              {!(row.CheckTvA || Number(row.tax || 0) > 0) && <><br /><span className='txt1'>(Tax Excluded)</span></>}
                                            </th>
                                            <td style={{ textAlign: 'right' }}><span data-prefix>$</span><span>{(parseFloat(row.subTotal) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                          </tr>
                                          {
                                            row.shipping ?
                                              (
                                                <tr style={{ borderBottom: '1px solid black' }}>
                                                  <th style={{ textAlign: 'center' }}><span>Shipping</span></th>
                                                  <td style={{ textAlign: 'right' }}><span data-prefix>$</span><span>{(parseFloat(row.shipping) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                                </tr>
                                              )
                                              : ''
                                          }
                                          {
                                            row.adjustmentNumber ?
                                              (
                                                <tr style={{ borderBottom: '1px solid black' }}>
                                                  <th style={{ textAlign: 'center' }}>{row.adjustment}</th>
                                                  <td style={{ textAlign: 'right' }}><span data-prefix>$</span><span>{(parseFloat(row.adjustmentNumber) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                                </tr>
                                              )
                                              : ''
                                          }
                                          <tr style={{ borderBottom: '1px solid black' }}>
                                            <th style={{ textAlign: 'center' }}><span >Total</span></th>
                                            <td style={{ textAlign: 'right' }}><span data-prefix>$</span><span >{(parseFloat(row.totalInvoice) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                          </tr>
                                          {
                                            row.total ? (
                                              <tr style={{ borderBottom: '1px solid black' }}>
                                                <th style={{ textAlign: 'center' }}><span >Amount Paid</span></th>
                                                <td style={{ textAlign: 'right' }}><span data-prefix>$</span><span >{(parseFloat(row.total) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                              </tr>
                                            ) : ''
                                          }
                                          <tr style={{ borderBottom: '1px solid black' }}>
                                            <th style={{ textAlign: 'center', color: '#2f81b7' }}><span >Balance Due</span></th>
                                            <td style={{ textAlign: 'right', color: '#2f81b7' }}><span data-prefix>$</span><span>{(parseFloat(row.balanceDue) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                          </tr>
                                          <tr>
                                            <th style={{ textAlign: 'center' }}><span >Total In Words</span></th>
                                            <td style={{ textAlign: 'left' }}><span>{row.totalW}</span></td>
                                          </tr>
                                        </tbody>
                                      </table>
                                      <section style={{ float: 'left', marginTop: '20px', fontSize: '80%' }}>
                                        <PrintBankDetails branchId={localStorage.getItem('selectedBranch') || 'HQ'} />
                                      </section>
                                      <span style={{ textAlign: 'left' }}>
                                        <address style={{ lineHeight: 1.30 }}>
                                          <p style={{ fontWeight: 'bold' }}>Terms & Conditions</p>
                                          <p style={{ fontSize: '12px' }}>
                                            {
                                              row.terms
                                            }
                                          </p>
                                        </address>
                                      </span>
                                    </article>
                                    <span className='footerinvoice'>
                                      <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <span><EmailIcon /></span>
                                        <span>Global@gmail.com</span>
                                      </p>
                                      <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <span><PhoneIcon /></span>
                                        <span>+243 827 722 222</span>
                                      </p>
                                      <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <span><WebIcon /></span>
                                        <span>www.GlobalGate.sarl</span>
                                      </p>
                                    </span>
                                  </div>
                                )) : (
                                  <Box sx={{ p: 4, textAlign: 'center', color: '#64748b' }}>
                                    <Typography variant="body1" fontWeight={600}>No Invoices linked to this project yet.</Typography>
                                  </Box>
                                )
                              }
                            </div>
                          </TabPanel>
                          <TabPanel value="3" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                            {loadingTab && <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 1 }} />}
                            <div >
                              {/* Rule 238: Linked Purchase Requests Summary Table */}
                              <Box sx={{ mb: 2, p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }} data-testid="project-linked-purchase-requests">
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                  <Typography sx={{ fontWeight: 700, fontSize: '14px', color: '#202a5a', textTransform: 'uppercase' }}>
                                    Linked Purchase Requests ({purchaseInfo.length})
                                  </Typography>
                                </Box>
                                {purchaseInfo.length === 0 ? (
                                  <Typography variant="body2" color="text.secondary">
                                    No Purchase Requests linked to this project yet.
                                  </Typography>
                                ) : (
                                  <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0' }}>
                                    <Table size="small">
                                      <TableHead>
                                        <TableRow sx={{ bgcolor: '#e8f7fe' }}>
                                          <TableCell sx={{ fontWeight: 700 }}>Purchase #</TableCell>
                                          <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                                          <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                          <TableCell sx={{ fontWeight: 700 }} align="right">Items</TableCell>
                                          <TableCell sx={{ fontWeight: 700 }} align="right">Requested (Need)</TableCell>
                                          <TableCell sx={{ fontWeight: 700 }} align="right">Total Buy</TableCell>
                                          <TableCell sx={{ fontWeight: 700 }} align="right">Total Cost</TableCell>
                                          <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {purchaseInfo.map((po) => {
                                          const poSub = computePurchaseCardSubtotals(po);
                                          const purCode = po.purchaseName || `PUR-${String(po.purchaseNumber || '').padStart(6, '0')}`;
                                          return (
                                            <TableRow key={`pr-summary-${po._id}`} hover>
                                              <TableCell sx={{ fontWeight: 700, color: '#202a5a' }}>{purCode}</TableCell>
                                              <TableCell>{po.purchaseDate ? dayjs(po.purchaseDate).format('DD/MM/YYYY') : '—'}</TableCell>
                                              <TableCell>
                                                <Chip size="small" label={po.status || 'Draft'} sx={{ fontWeight: 600, fontSize: '11px' }} />
                                              </TableCell>
                                              <TableCell align="right">{Array.isArray(po.items) ? po.items.length : 0}</TableCell>
                                              <TableCell align="right" sx={{ fontWeight: 600 }}>${poSub.poTotalNeed.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                              <TableCell align="right">${poSub.poTotalBuy.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                              <TableCell align="right">${poSub.poTotalCostOut.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                              <TableCell align="center">
                                                <Button component={NavLink} to={`/PurchasesViewAdminAll/${po._id}`} size="small" sx={{ textTransform: 'none', fontWeight: 600, minWidth: 0, mr: 0.5 }}>
                                                  View
                                                </Button>
                                                <Button component={NavLink} to={`/PurchaseFormUpdate/${po._id}`} size="small" sx={{ textTransform: 'none', color: '#475569', minWidth: 0 }}>
                                                  Edit
                                                </Button>
                                              </TableCell>
                                            </TableRow>
                                          );
                                        })}
                                      </TableBody>
                                    </Table>
                                  </TableContainer>
                                )}
                              </Box>
                              {purchaseInfo?.map((row) => (
                                <div key={row._id}>

                                  <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div>
                                      <Typography><span style={{ fontWeight: 'bold' }}>REFERENCE: </span>PUR-{String(row.purchaseNumber).padStart(6, '0')}</Typography>
                                    </div>
                                    <div>
                                      <Button
                                        id={`project-purchase-button-${row._id}`}
                                        aria-controls={open1 && activePurchaseId === row._id ? `project-purchase-menu-${row._id}` : undefined}
                                        aria-haspopup="true"
                                        aria-expanded={open1 && activePurchaseId === row._id ? 'true' : undefined}
                                        variant="contained"
                                        disableElevation
                                        onClick={(e) => handleClick2(e, row._id)}
                                        endIcon={<KeyboardArrowDownIcon />}
                                        sx={{
                                          bgcolor: 'gray', '&:hover': {
                                            color: 'gray',
                                            bgcolor: 'white',
                                            border: '1px solid gray',
                                          }
                                        }}
                                      >
                                        More...
                                      </Button>
                                      <Menu
                                        id={`project-purchase-menu-${row._id}`}
                                        MenuListProps={{
                                          'aria-labelledby': `project-purchase-button-${row._id}`,
                                        }}
                                        anchorEl={anchorEl1}
                                        open={open1 && activePurchaseId === row._id}
                                        onClose={handleCloseMenu2}
                                        TransitionComponent={Fade}
                                        anchorOrigin={{
                                          vertical: 'bottom',
                                          horizontal: 'right',
                                        }}
                                        transformOrigin={{
                                          vertical: 'top',
                                          horizontal: 'right',
                                        }}
                                      >
                                        <MenuItem onClick={handleCloseMenu2}>
                                          <span style={{ color: 'gray' }}>Purchase Reference</span>
                                        </MenuItem>
                                        <Divider />
                                        <MenuItem>
                                          <NavLink to={`/PurchaseFormUpdate/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                            <EditIcon />
                                            <Typography>Edit</Typography>
                                          </NavLink>
                                        </MenuItem>
                                        <MenuItem>
                                          <NavLink to={`/PurchasesViewAdminAll/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                            <Visibility />
                                            <Typography>View</Typography>
                                          </NavLink>
                                        </MenuItem>
                                        <MenuItem onClick={() => handleOpenPrint(row)} sx={{ display: 'flex', gap: '20px', color: 'gray' }}>
                                          <LocalPrintshopIcon />
                                          <span>Print</span>
                                        </MenuItem>
                                        <MenuItem onClick={exportToExcel} sx={{ display: 'flex', gap: '20px', color: 'gray' }}>
                                          <Explicit />
                                          <span>Export to Excel</span>
                                        </MenuItem>
                                        <Divider />
                                        <MenuItem disabled={row.status === 'Invoiced' || row.status === 'Make'}>
                                          {(row.status === 'Invoiced' || row.status === 'Make') ? (
                                            <span style={{ color: '#94a3b8' }}>Already Invoiced (Locked)</span>
                                          ) : (
                                            <NavLink to={`/ConvertToInvoice/${row._id}`} className='LinkName' style={{ color: 'gray' }}>
                                              <span>Convert To Invoice</span>
                                            </NavLink>
                                          )}
                                        </MenuItem>
                                        <MenuItem>
                                          <NavLink
                                            to="/DeliveryNoteForm"
                                            state={{ reason: 'Project', referenceId: id }}
                                            className='LinkName'
                                            style={{ color: '#202a5a', fontWeight: 600 }}
                                          >
                                            <span>Create Delivery Note</span>
                                          </NavLink>
                                        </MenuItem>
                                      </Menu>
                                    </div>
                                  </header>
                                  <hr />
                                  {/**  */}

                                  <Box sx={{ padding: '20px' }}>
                                    <div>
                                      <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
                                      <hr /><p className='invoicehr'>Purchase</p>
                                      <article>
                                        <section style={{ display: 'flex', justifyContent: 'space-between', marginTop: '25px' }}>
                                          <address style={{ position: 'relative', lineHeight: 1.35, width: '60%' }}>
                                            <span style={{ fontWeight: 'bold' }}>{String(row.projectName?.projectName || row.projectName?.name || (typeof row.projectName === "string" ? row.projectName : "") || "").toUpperCase()}</span>
                                          </address>
                                          <table className="firstTable" style={{ position: 'relative', fontSize: '80%', left: '83px' }}>
                                            <tbody>
                                              <tr>
                                                <th colSpan={2} style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}>
                                                  {
                                                    newAllOutReturn && newAllOutReturn.length > 0 && (
                                                      <button onClick={handleSynced} className='btnCustomer'>sync</button>
                                                    )
                                                  }
                                                </th>
                                                <th colSpan={2} style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}>
                                                  {allItemPurchase && allItemPurchase.length > 0 && (
                                                    <button onClick={updateForItemBuy} className='btnCustomer'>IPU</button>
                                                  )}
                                                </th>
                                              </tr>
                                              <tr>
                                                <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Pur #</span></th>
                                                <td style={{ backgroundColor: 'white', border: 'none' }}><span >PUR-{String(row.purchaseNumber).padStart(6, '0')}</span></td>
                                              </tr>
                                              <tr>
                                                <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Date</span></th>
                                                <td style={{ backgroundColor: 'white', border: 'none' }}><span >{dayjs(row.purchaseDate).format('DD/MM/YYYY')}</span></td>
                                              </tr>
                                            </tbody>
                                          </table>
                                        </section>
                                        <table className="secondTable" style={{ fontSize: '100%' }}>
                                          <thead>
                                            <tr>
                                              <td colSpan={9} style={{ border: '1px solid #DDD', textAlign: 'center' }} >Items</td>
                                            </tr>
                                            <tr>
                                              <th style={{ width: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>N</th>
                                              <th style={{ width: '300px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Item</th>
                                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Qty</th>
                                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Unit Price</th>
                                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total-Need</th>
                                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Buy</th>
                                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total-Buy</th>
                                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">I-Out</th>
                                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total-Cost</th>
                                            </tr>
                                          </thead>

                                          <tbody>
                                            {row.items?.filter(Item => parseFloat(Item.itemQty) >= 0 || parseFloat(Item.itemBuy) > 0 || parseFloat(Item.itemOut) > 0 || Boolean(Item.newDescription && String(Item.newDescription).trim() !== '')).map((Item, i) => {
                                              const relatedUnit = itemMap[Item.itemName?._id]
                                              return (
                                                <Row3 key={i} row={Item} index={i} relatedUnit={relatedUnit} />
                                              )
                                            })}
                                          </tbody>
                                          <tbody>
                                            {(() => {
                                              const poSub = computePurchaseCardSubtotals(row);
                                              return (
                                                <tr style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>
                                                  <td colSpan={3} style={{ border: '1px solid #DDD' }} align="left">SubTotal </td>
                                                  <td colSpan={2} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{poSub.poTotalNeed.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                                  <td colSpan={2} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{poSub.poTotalBuy.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                                  <td colSpan={2} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{poSub.poTotalCostOut.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                                </tr>
                                              );
                                            })()}
                                          </tbody>
                                        </table>
                                      </article>
                                      <div className='footerinvoice'>
                                        <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                          <span><EmailIcon /></span>
                                          <span>Global@gmail.com</span>
                                        </p>
                                        <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                          <span><PhoneIcon /></span>
                                          <span>+243 827 722 222</span>
                                        </p>
                                        <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                          <span><WebIcon /></span>
                                          <span>www.GlobalGate.sarl</span>
                                        </p>
                                      </div>
                                    </div>
                                  </Box>
                                  {/** */}
                                  {/* Purchase View Create End */}
                                </div>
                              ))}
                              {/* Rule 179: Consolidated Project-Level Daily Expenses, Employee Costs & Combined Total Generale (rendered ONCE per project) */}
                              {(purchaseInfo.length > 0 || Object.keys(expenses).length > 0 || totalAmountPlaning > 0) && (
                                <Box sx={{ padding: '20px', mt: 2, borderTop: '2px solid #e2e8f0' }} data-testid="project-purchase-consolidated-summary">
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <Typography sx={{ fontWeight: 'bold', fontSize: '15px', color: '#202a5a', textTransform: 'uppercase' }}>
                                      Project Consolidated Summary — Materials, Daily Expenses &amp; Employee Costs
                                    </Typography>
                                    {purchaseInfo.length > 0 && (
                                      <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#475569', backgroundColor: '#f1f5f9', px: 1.5, py: 0.5, borderRadius: '6px' }}>
                                        {purchaseInfo.length} Purchase Order{purchaseInfo.length > 1 ? 's' : ''} Combined
                                      </Typography>
                                    )}
                                  </div>
                                  <table className="secondTable" style={{ fontSize: '100%' }}>
                                    <tbody>
                                      <tr style={{ backgroundColor: '#e8f7fe', fontWeight: 'bold' }}>
                                        <td colSpan={5} style={{ border: '1px solid #DDD' }} align="left">
                                          Materials Total-Cost {purchaseInfo.length > 1 ? `(All ${purchaseInfo.length} Purchase Orders)` : ''}
                                        </td>
                                        <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left">
                                          <span>$</span><span>{totalGeneralOutCost.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
                                        </td>
                                      </tr>
                                      {Object.keys(expenses)?.map((Item, i) => (
                                        <Row key={Item} row={Item} index={i} />
                                      ))}
                                      <tr style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>
                                        <td colSpan={5} style={{ border: '1px solid #DDD' }} align="left">SubTotal 2 (Daily Expenses)</td>
                                        <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{totalAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                      </tr>
                                      {
                                        user.data.role === 'CEO' ?
                                          <Row2 /> : null
                                      }
                                      <tr style={{ fontWeight: 'bold', backgroundColor: '#eff6ff' }}>
                                        <td colSpan={5} style={{ border: '1px solid #DDD' }} align="left">Total Generale</td>
                                        <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{parseFloat(totalAmount + totalGeneralOutCost + totalAmountPlaning).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                      </tr>
                                    </tbody>
                                  </table>
                                </Box>
                              )}
                            </div>
                          </TabPanel>
                          <TabPanel value="4" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                            {loadingTab && <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 1 }} />}
                            <div style={{ padding: '20px', backgroundColor: 'white' }}>
                              <Typography variant="h6" gutterBottom>Project Advances / Payments</Typography>
                              <TableContainer component={Paper}>
                                <Table>
                                  <TableHead>
                                    <TableRow sx={{ backgroundColor: '#e8f7fe' }}>
                                      <TableCell>Date</TableCell>
                                      <TableCell>PAY #</TableCell>
                                      <TableCell>Mode</TableCell>
                                      <TableCell align="right">Amount</TableCell>
                                      <TableCell>Status</TableCell>
                                      <TableCell>Description</TableCell>
                                      <TableCell>Action</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {advances.map((pay) => (
                                      <TableRow key={pay._id}>
                                        <TableCell>{dayjs(pay.paymentDate).format('DD/MM/YYYY')}</TableCell>
                                        <TableCell>PAY-{String(pay.paymentNumber).padStart(6, '0')}</TableCell>
                                        <TableCell>{pay.modes}</TableCell>
                                        <TableCell align="right">${pay.TotalAmount?.find(i => i.id === id)?.total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                        <TableCell>{pay.status || 'Cleared'}</TableCell>
                                        <TableCell>{pay.description}</TableCell>
                                        <TableCell>
                                          <NavLink to={`/PaymentInformationView/${pay._id}`} className='LinkName'>
                                            View
                                          </NavLink>
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                    {advances.length === 0 && (
                                      <TableRow>
                                        <TableCell colSpan={7} align="center">No advances found for this project.</TableCell>
                                      </TableRow>
                                    )}
                                    <TableRow sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>
                                      <TableCell colSpan={3} align="right">Total Advances:</TableCell>
                                      <TableCell align="right">${totalAdvances.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                      <TableCell colSpan={3}></TableCell>
                                    </TableRow>
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            </div>
                          </TabPanel>
                        </TabContext>
                      </Box>
                    </div>
                  ))}

              </div>
            )}
          </div>
        </div>
      </Grid>
      {
        show1 === 2 ?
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
          </Grid> : ""
      }
      {
        show1 === 3 ?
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
              <div style={{ height: '510px', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                <div style={{ padding: '10px' }}>
                  {
                    project.filter((row) => row._id === id)
                      .map((row) => (
                        <p key={row._id}>{row.Create ? (
                          <span>{row.Create.dateComment} {row.Create.person} {row.Create.projectName}</span>
                        ) : ''}</p>
                      ))
                  }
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
          </Grid> : ""
      }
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
              {synchro === 'true' ? <h2> Item Out Sync successfully</h2> : <h2> Data Saved successfully</h2>}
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

      <div style={{ display: 'none' }}>
        {printData && (
          <table ref={componentRef} className='invoicedetails' style={{ width: '100%' }}>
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
                    <p className='invoicehr'>Purchase</p>
                    <div className='content' style={{ marginBottom: '20px', position: 'relative' }}>
                      <section style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <address style={{ position: 'relative', lineHeight: 1.35, width: '60%' }}>
                          <span style={{ fontWeight: 'bold' }}>{String(printData.projectName?.projectName || printData.projectName?.name || (typeof printData.projectName === "string" ? printData.projectName : "") || "").toUpperCase()}</span>
                        </address>
                        <table className="firstTable" style={{ position: 'relative', fontSize: '80%', left: '83px' }}>
                          <tbody>
                            <tr>
                              <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Pur #</span></th>
                              <td style={{ backgroundColor: 'white', border: 'none' }}><span >PUR-{String(printData.purchaseNumber).padStart(6, '0')}</span></td>
                            </tr>
                            <tr>
                              <th style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Date</span></th>
                              <td style={{ backgroundColor: 'white', border: 'none' }}><span >{dayjs(printData.purchaseDate).format('DD/MM/YYYY')}</span></td>
                            </tr>
                          </tbody>
                        </table>
                      </section>
                      <section style={{}}>
                        <table className="secondTable" style={{ fontSize: '70%' }}>
                          <thead>
                            <tr>
                              <th style={{ width: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>N</th>
                              <th style={{ width: '250px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Item</th>
                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Qty</th>
                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Unit Price</th>
                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total-Need</th>
                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Buy</th>
                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total-Buy</th>
                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">I-Out</th>
                              <th style={{ border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total-Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {printData.items?.filter(Item => parseFloat(Item.itemQty) >= 0 || parseFloat(Item.itemBuy) > 0 || parseFloat(Item.itemOut) > 0 || Boolean(Item.newDescription && String(Item.newDescription).trim() !== '')).map((Item, i) => {
                              const relatedUnit = itemMap[Item.itemName?._id]
                              return (
                                <Row3 key={i} row={Item} index={i} relatedUnit={relatedUnit} />
                              )
                            })}
                          </tbody>
                          <tbody>
                            {(() => {
                              const printSub = computePurchaseCardSubtotals(printData);
                              return (
                                <tr>
                                  <td colSpan={3} style={{ border: '1px solid #DDD' }} align="left">SubTotal </td>
                                  <td colSpan={2} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{printSub.poTotalNeed.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                  <td colSpan={2} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{printSub.poTotalBuy.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                  <td colSpan={2} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{printSub.poTotalCostOut.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                                </tr>
                              );
                            })()}
                            {purchaseInfo.length > 1 && (
                              <tr>
                                <td colSpan={5} style={{ border: '1px solid #DDD' }} align="left">Project Materials Total-Cost (All {purchaseInfo.length} POs)</td>
                                <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{totalGeneralOutCost.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                              </tr>
                            )}
                            {Object.keys(expenses)?.map((Item, i) => (
                              <Row key={Item} row={Item} index={i} />
                            ))}
                            <tr>
                              <td colSpan={5} style={{ border: '1px solid #DDD' }} align="left">SubTotal 2</td>
                              <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{totalAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            </tr>

                            <Row2 />

                            <tr>
                              <td colSpan={5} style={{ border: '1px solid #DDD' }} align="left">Total Generale</td>
                              <td colSpan={4} style={{ border: '1px solid #DDD' }} align="left"><span>$</span><span>{parseFloat(totalAmount + totalGeneralOutCost + totalAmountPlaning).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                            </tr>
                          </tbody>
                        </table>
                        <address style={{ float: 'left', fontSize: '70%', textAlign: 'left' }}>
                          <PrintBankDetails branchId={localStorage.getItem('selectedBranch') || 'HQ'} compact style={{ marginBottom: '6px' }} />
                          <p style={{ fontWeight: 'bold' }}>Terms & Conditions </p>
                          <p>     ESTIMATES ARE FOR LABOR AND ADDITIONAL MATERIAL ONLY, MATERIALS SOLD ARE NEITHER TAKEN BACK OR EXCHANGED WE WILL NOT BE RESPONSIBLE FOR LOSS OR DAMAGE CAUSED BY FIRE, THEFT, TESTING, DEFECTED PARE PARTS, OR ANY OTHER CAUSE BEYOND OUR CONTROL.</p>
                        </address>
                      </section>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
            {(() => {
              const activeProj = (project || []).find((r) => r._id === id);
              const letterBody = printData?.attachedLetter || activeProj?.attachedLetter || '';
              if (!printCoverLetter || !String(letterBody).trim()) return null;
              return (
                <CoverLetterPrintBlock
                  asTableBody
                  branchId={printData?.branchId || activeProj?.branchId || ''}
                  date={printData?.purchaseDate || activeProj?.startDate}
                  customerName={printData?.customerName || activeProj?.customerName}
                  subjectLine={`Project ${activeProj ? 'P-' + String(activeProj.projectNumber || 0).padStart(6, '0') + ' - ' + (activeProj.projectName || '') : (printData?.purchaseName || '')}`}
                  attachedLetter={letterBody}
                />
              );
            })()}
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
        )}
      </div>

      <DocumentAttachmentsModal
        open={openAttachments}
        onClose={() => setOpenAttachments(false)}
        documentId={id}
        documentType="Project"
        documentNumber={(() => {
          const activeProj = project.find(p => p._id === id);
          return activeProj?.projectNumber ? ('P-' + String(activeProj.projectNumber).padStart(6, '0')) : '';
        })()}
        onAttachmentCountChange={(count) => setAttachmentCount(count)}
      />

      <AssignProjectTechniciansDialog
        open={Boolean(assignTechDialogProject)}
        project={assignTechDialogProject}
        onClose={() => setAssignTechDialogProject(null)}
        onSaved={(updatedProj) => {
          setProject((prev) =>
            prev.map((p) =>
              p._id === updatedProj._id
                ? { ...p, assignedTechnicians: updatedProj.assignedTechnicians || [] }
                : p
            )
          );
        }}
      />

    </Grid >
  )
}

export default ProjectViewInformation
