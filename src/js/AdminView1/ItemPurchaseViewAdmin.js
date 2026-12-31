import React, { useEffect, useRef, useState } from 'react'
import ConfirmDeleteModal from '../component/ConfirmDeleteModal';
import { v4 } from 'uuid';
import './view.css'
import './PageView/Chartview.css';
import SideMaintenance from '../component/SideMaintenance'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { Table, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Modal, Box, Grid, FormControl, InputLabel, Select, MenuItem, Backdrop, Autocomplete, TextField, Collapse, Pagination } from '@mui/material';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import { invalidateCache } from '../utils/apiCache';
import { getPurchaseReasonDisplay } from '../utils/formatUtils';
import Container from '@mui/material/Container';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { ENDPOINT_URL } from '../apiConfig';
import { useModuleSearchState } from '../hooks/useModuleSearchState';
import { extractDataGridFilterParams } from '../utils/dataGridFilterUtils';
import { Add, Close } from '@mui/icons-material';
import dayjs from 'dayjs';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Logout from '../component/NetworkLogoutIcon';
import Image1 from '../img/images.png'
import MessageAdminView from './MessageAdminView';
import BankAccountFeeSelector from '../component/BankAccountFeeSelector';
import NotificationVIewInfo from './NotificationVIewInfo';
import { useReactToPrint } from 'react-to-print';
import PrintHeader from '../component/PrintHeader';
import PrintFooter from '../component/PrintFooter';
import useLayoutConfig from '../hooks/useLayoutConfig';
import LocalPrintshop from '@mui/icons-material/LocalPrintshop';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { confirmAction, notifyError, notifyWarning } from '../utils/nonBlockingDialog';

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

function ItemPurchaseViewAdmin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  const hasTvaValue = (item) => {
    return !!(item.CheckTvA || item.checkTvA || item.CheckTva || item.hasTVA || item.tva || item.TVA);
  };
  const getTaxValue = (item) => {
    const tax = item.tax || item.taxAmount || item.vatAmount || item.TvaAmount || item.taxUSD || 0;
    if (tax > 0) return tax;
    if (hasTvaValue(item)) {
      return (Number(item.totalUSD || item.total || item.amount || 0) * 0.16);
    }
    return 0;
  };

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

  const PurchaseInfoC = grantAccess.filter((row) => row.moduleName === "Item-Purchase" && row.access.createM === true);
  const PurchaseInfoV = grantAccess.filter((row) => row.moduleName === "Item-Purchase" && row.access.viewM === true);
  const PurchaseInfoU = grantAccess.filter((row) => row.moduleName === "Item-Purchase" && row.access.editM === true);
  const PurchaseInfoD = grantAccess.filter((row) => row.moduleName === "Item-Purchase" && row.access.deleteM === true);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  
  const [itemPurchase, setItemPurchase] = useState([]);
  const [newPurchase, setNewPurchase] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);

  // --- Partial Payment States ---
  const [openAddPayment, setOpenAddPayment] = useState(false);
  const [openPaymentHistory, setOpenPaymentHistory] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    amountFC: '',
    rate: '',
    date: dayjs().format('YYYY-MM-DD'),
    mode: 'Cash',
    reference: '',
    note: ''
  });
  const [expenseNumber, setExpenseNumber] = useState(0);
  const [categories, setCategories] = useState([]);
  const [systemRate, setSystemRate] = useState(0);

  const {
    searchTerm,
    setSearchTerm,
    filterField,
    setFilterField,
    filterOperator,
    setFilterOperator,
    filterValue,
    setFilterValue,
    page,
    setPage,
  } = useModuleSearchState('itemPurchase');
  const limit = 100; 
  const [totalPage, SetTotalPage] = useState(0);
  const [totalItemCount, setTotalItemCount] = useState(0);

  const fetchItems = async (page, searchTerm, filterField, filterValue) => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/itemPurchase-Information?page=${page + 1}&limit=${limit}&search=${encodeURIComponent(searchTerm.trim())}&filterField=${encodeURIComponent(filterField.trim())}&filterValue=${encodeURIComponent(filterValue.trim())}`);
      const formatDate = res.data.itemI.map((item) => ({
        ...item,
        id: item._id,
        dataField: dayjs(item.itemPurchaseDate).format('DD/MM/YYYY'),
        Account: getPurchaseReasonDisplay(item),
        referenceInfo: item.manufacturer + ' / ' + item.manufacturerNumber,
        itemInfo: (item.items || []).map((row) => {
          if (row.itemName?.itemName && row.itemName.itemName.trim() !== '') return row.itemName.itemName.trim().toUpperCase();
          if (row.itemName?.name && row.itemName.name.trim() !== '') return row.itemName.name.trim().toUpperCase();
          if (typeof row.itemName === 'string' && row.itemName.trim() !== '') return row.itemName.trim().toUpperCase();
          return (row.newDescription || '').toUpperCase();
        }).filter(Boolean),
        itemDescriptionInfo: (item.items || []).map((row) => (row.itemDescription || row.newDescription || '').toUpperCase()).filter(Boolean)
      }));
      SetTotalPage(Math.ceil(res.data.totalItem / limit));
      setTotalItemCount(res.data.totalItem || 0); 
      setItemPurchase(formatDate);
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false);
    }
  };

  const handleRefreshSearch = () => {
    fetchItems(page, searchTerm, filterField, filterValue);
  };

  useEffect(() => {
    fetchItems(page, searchTerm, filterField, filterValue);
  }, [page, searchTerm, filterField, filterValue, filterOperator]);

  // Fetch expense categories and last expense number for integration
  useEffect(() => {
    const fetchExpenseInfo = async () => {
      try {
        const catRes = await axios.get(`${ENDPOINT_URL}/expensesCategory`);
        setCategories(catRes.data.data);
        
        const lastExpRes = await axios.get(`${ENDPOINT_URL}/get-last-saved-expense`);
        setExpenseNumber(parseInt(lastExpRes.data?.expenseNumber || 0) + 1);

        // Fetch current exchange rate
        const rateRes = await axios.get(`${ENDPOINT_URL}/rate`);
        if (Array.isArray(rateRes?.data?.data) && rateRes.data.data.length > 0) {
          setSystemRate(rateRes.data?.data?.[0]?.rate);
        }
      } catch (error) {
        console.error('Error fetching additional info:', error);
      }
    };
    fetchExpenseInfo();
  }, []);

  const handlePageChange = (newPage) => {
    setPage(newPage); 
  };

  const [filterModel, setFilterModel] = React.useState({
    items: [],
    quickFilterExcludeHiddenColumns: true,
    quickFilterValues: searchTerm ? searchTerm.split(/\s+/).filter(Boolean) : [],
  });
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});
  const handelHiddenColumn = (newHidden) => {
    setColumnVisibilityModel(newHidden)
    localStorage.setItem('HiddenColumnsItemPurchase', JSON.stringify(newHidden))
  }
  const handleFilter = (newModel) => {
    const { searchTerm: nextSearch, filterField: nextField, filterOperator: nextOp, filterValue: nextVal } = extractDataGridFilterParams(newModel);
    setSearchTerm(nextSearch);
    setFilterField(nextField);
    setFilterOperator(nextOp);
    setFilterValue(nextVal);
    setPage(0);
    setFilterModel(newModel);
  }
  useEffect(() => {
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterItemPurchaseTst'));
    if (storedQuick) {
      const searchTerm = storedQuick.quickFilterValues?.join(' ') || '';
      setSearchTerm(searchTerm);
      setFilterModel(storedQuick)
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsItemPurchase'))
    if (storedColumns) {
      setColumnVisibilityModel(storedColumns)
    }
  }, [])

  const [openView, setOpenView] = useState(false);
  const [idView, setIdView] = useState(null);
  const [itemPurchaseView, setItemPurchaseView] = useState(null)
  const [viewSupplierReturns, setViewSupplierReturns] = useState([])
  const [item, SetItems] = useState([])
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const viewIdParam = searchParams.get('viewId');
    if (viewIdParam && viewIdParam !== 'null' && viewIdParam !== 'undefined' && viewIdParam.trim() !== '') {
      setIdView(viewIdParam.trim());
      setOpenView(true);
    }
  }, [searchParams]);

  const handleOpenView = (id) => {
    setOpenView(true);
    setIdView(id)
  }
  const handleCloseView = () => {
    setOpenView(false);
    setIdView(null);
    setItemPurchaseView(null);
    setViewSupplierReturns([]);
    if (searchParams.get('viewId')) {
      const next = new URLSearchParams(searchParams);
      next.delete('viewId');
      setSearchParams(next, { replace: true });
    }
    setSelectedRows([]);
  };
  const [openReasonDelete, setOpenReasonDelete] = useState(false);

  const handleOpenReasonDelete = (e) => {
    if (e && e.preventDefault) e.preventDefault()
    setOpenReasonDelete(true);
  };
  const handleCloseReasonDelete = () => {
    setOpenReasonDelete(false);
  };
  useEffect(() => {
    const fetchData2 = async () => {
      if (idView !== null) {
        try {
          setViewSupplierReturns([]);
          const [res, resItem, resReturns] = await Promise.all([
            axios.get(`${ENDPOINT_URL}/get-itemPurchase/${idView}`),
            axios.get(`${ENDPOINT_URL}/item-Information?summary=true&limit=10000`),
            axios.get(`${ENDPOINT_URL}/itemReturn?linkedPurchaseId=${encodeURIComponent(idView)}&reason=${encodeURIComponent('Supplier Return')}`).catch(() => ({ data: { data: [] } }))
          ]);
          setItemPurchaseView(res.data.data);
          SetItems(resItem.data.itemI);
          setViewSupplierReturns(Array.isArray(resReturns?.data?.data) ? resReturns.data.data : []);
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchData2()
  }, [idView])

  const [open, setOpen] = useState(false);
  const [DeleteId, setDeleteId] = useState(null)

  const handleOpen = (id) => {
    setOpen(true);
    setDeleteId(id)
  };
  const handleClose = () => {
    setOpen(false);
    setSelectedRows([])
  };

  const [projectName, setProjectName] = useState({});
  const [items, setItems] = useState([]);
  const [reason, setReason] = useState('');
  const [reason1, setReason1] = useState("");
  const [relatedNumber, setRelatedNumber] = useState(0);
  const [purChaseOrderId, setPurchaseOrderId] = useState('');

  useEffect(() => {
    const fetchId = async () => {
      if (DeleteId) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-itemPurchase/${DeleteId}`)
          if (res?.data?.data) {
            setProjectName(res.data.data.projectName);
            setItems(res.data.data.items);
            setReason(res.data.data.reason)
            setRelatedNumber(Number(res.data?.data?.itemPurchaseNumber || res.data?.itemPurchaseNumber || 0));
            setPurchaseOrderId(res.data.data.POID)
          }
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    }
    fetchId()
  }, [DeleteId])

  const [purchase, setPurchase] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [invoice, setInvoice] = useState([]);
  useEffect(() => {
    const fetchData2 = async () => {
      try {
        if (projectName && projectName._id) {
          const res = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`)
          setPurchase(res.data?.data?.filter((row) => row.projectName?._id === projectName._id));
          const resMaintenance = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`)
          setMaintenance(resMaintenance.data?.data?.filter((row) => row._id === projectName._id));
          const resInvoice = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
          setInvoice(resInvoice.data?.data?.filter((row) => row._id === projectName._id));
        }
      } catch (error) {
        console.error('Error fetching related modules');
      }
    }
    fetchData2()
  }, [projectName])

  const handleUpdatePurchase = async () => {
    if (!projectName?._id) return;
    
    try {
      if (reason === 'Project') {
        const resPur = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`);
        const relevantPurchases = resPur.data?.data?.filter((row) => row.projectName?._id === projectName._id);
        
        for (const purchaseRow of relevantPurchases) {
          const currentRes = await axios.get(`${ENDPOINT_URL}/get-purchase/${purchaseRow._id}`);
          const currentData = currentRes.data.data;
          
          const updatedItems = currentData.items.map((Item) => {
            const RelatedItem = items.find((Item2) => (Item.itemName?._id !== undefined && Item.itemName?._id === Item2.itemName?._id) || ((Item2.itemDescription || '').trim().toUpperCase() === (Item.itemDescription || '').trim().toUpperCase()));
            if (RelatedItem) {
              const itemBuy = parseFloat(Item.itemBuy || 0) - parseFloat(RelatedItem.itemQty || 0);
              const totalGenerale = (parseFloat(Item.itemCost) || 0) * itemBuy;
              return { ...Item, itemBuy, totalGenerale };
            }
            return Item;
          });
          
          const purchaseAmount2 = updatedItems.reduce((sum, row) => sum + (parseFloat(row.totalGenerale) || 0), 0);
          await axios.put(`${ENDPOINT_URL}/update-purchase/${purchaseRow._id}`, { items: updatedItems, purchaseAmount2 });
        }
      } else if (reason === 'Maintenance') {
        const resM = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`);
        const relevantMaintenance = resM.data?.data?.filter((row) => row._id === projectName?._id) || [];
        
        for (const maintenanceRow of relevantMaintenance) {
          const currentRes = await axios.get(`${ENDPOINT_URL}/get-maintenance/${maintenanceRow._id}`);
          const currentData = currentRes.data.data;
          
          const updatedItems = currentData.items.map((Item) => {
            const RelatedItem = items.find((Item2) => (Item.itemName?._id !== undefined && Item.itemName?._id === Item2.itemName?._id) || ((Item2.itemDescription || '').trim().toUpperCase() === (Item.itemDescription || '').trim().toUpperCase()));
            if (RelatedItem) {
              const itemBuy = parseFloat(Item.itemBuy || 0) - parseFloat(RelatedItem.itemQty || 0);
              const totalGenerale = (parseFloat(Item.itemCost) || 0) * itemBuy;
              return { ...Item, itemBuy, totalGenerale };
            }
            return Item;
          });
          
          await axios.put(`${ENDPOINT_URL}/update-maintenance/${maintenanceRow._id}`, { items: updatedItems });
        }
      } else if (reason === 'Invoice') {
        const resI = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`);
        const relevantInvoices = resI.data?.data?.filter((row) => row._id === projectName?._id) || [];
        
        for (const invoiceRow of relevantInvoices) {
          const currentRes = await axios.get(`${ENDPOINT_URL}/get-invoice/${invoiceRow._id}`);
          const currentData = currentRes.data.data;
          
          const updatedItems = currentData.items.map((Item) => {
            const RelatedItem = items.find((Item2) => (Item.itemName?._id !== undefined && Item.itemName?._id === Item2.itemName?._id) || ((Item2.itemDescription || '').trim().toUpperCase() === (Item.itemDescription || '').trim().toUpperCase()));
            if (RelatedItem) {
              const itemBuy = parseFloat(Item.itemBuy || 0) - parseFloat(RelatedItem.itemQty || 0);
              const totalGenerale = (parseFloat(Item.itemCost) || 0) * itemBuy;
              return { ...Item, itemBuy, totalGenerale };
            }
            return Item;
          });
          
          await axios.put(`${ENDPOINT_URL}/update-invoice/${invoiceRow._id}`, { items: updatedItems });
        }
      }
    } catch (error) { 
      console.error('Error in handleUpdatePurchase (Deletion Safe Merge):', error); 
    }
  }

  const [loading, setLoading] = useState(false);
  const [modalDeleteOpenLoading, setModalDeleteOpenLoading] = useState(false);

  const handleDeleteOpenLoading = () => {
    setModalDeleteOpenLoading(true);
    setLoading(true);
    handleClose();
    setTimeout(() => { setLoading(false); }, 500)
  }
  const handleDeleteCloseLoading = () => {
    setModalDeleteOpenLoading(false);
    setLoading(false);
    fetchItems(page, searchTerm, filterField, filterValue);
  }

  const handleCreateNotification = async () => {
    const data = { person: user.data.userName + ' Deleted IP-' + relatedNumber, reason: reason1, dateNotification: new Date() }
    try { await axios.post(`${ENDPOINT_URL}/create-notification`, data) } catch (error) { console.log(error) }
  }
  const onStatusUpdate = async () => {
    if (purChaseOrderId && purChaseOrderId !== "undefined") {
      try { await axios.put(`${ENDPOINT_URL}/update-purchaseOrder/${purChaseOrderId}`, { Converted: false, IpRelated: {} }); } catch (error) { }
    }
  }
  const handleQty = async () => { try { await axios.post(`${ENDPOINT_URL}/CalculateTotal`) } catch (error) { } }

  const handleDeleteUpdate = async (e) => {
    e.preventDefault()
    try {
      // Switched to POST and sending ID in body to match new backend pattern
      const res = await axios.post(`${ENDPOINT_URL}/delete-itemPurchase`, { id: DeleteId });
      if (res) {
        // Optimistic UI: Remove the deleted row from state instantly (BEFORE long-running background tasks)
        setItemPurchase(prev => prev.filter(item => item._id !== DeleteId));
        setSelectedRows(prev => prev.filter(id => id !== DeleteId));
        
        handleDeleteOpenLoading();

        // These tasks update secondary state or trigger calculations in background
        await onStatusUpdate();
        await handleQty();
        await handleUpdatePurchase();
        await handleCreateNotification();
      }
    } catch (error) {
      console.error('Error deleting item purchase:', error);
      notifyWarning('Failed to delete item purchase. Please check the console for details.');
    } finally {
      handleCloseReasonDelete();
    }
  }

  const [updateS, setUpdateS] = useState(false);

  const handleOpenAddPayment = (purchase) => {
    setSelectedPurchase(purchase);
    const totalWithTax = parseFloat(purchase.totalUSD || purchase.total || 0);
    const returnedUSD = parseFloat(purchase.returnedAmountUSD || 0);
    const netTotalWithTax = Math.max(0, totalWithTax - returnedUSD);
    
    // Calculate current total paid in USD (including converted FC payments)
    const currentPaidUSD = (purchase.payments || []).reduce((sum, p) => {
      const pUSD = parseFloat(p.amount || 0);
      const pFC = parseFloat(p.amountFC || 0);
      const pRate = parseFloat(p.rate || systemRate || 2800);
      return sum + pUSD + (pFC / pRate);
    }, 0);

    const remaining = Math.max(0, netTotalWithTax - currentPaidUSD);
    
    setPaymentForm({
      amount: remaining.toFixed(2),
      amountFC: '0',
      rate: systemRate.toString(),
      date: dayjs().format('YYYY-MM-DD'),
      mode: 'Cash',
      reference: `Payment for IP-${purchase.itemPurchaseNumber}`,
      note: ''
    });
    setOpenAddPayment(true);
  };

  const handleOpenPaymentHistory = async (purchase) => {
    setSelectedPurchase(purchase);
    setOpenPaymentHistory(true);
    // Fetch full record to get payments[] which paginated endpoint may omit
    try {
      const res = await axios.get(`${ENDPOINT_URL}/get-itemPurchase/${purchase._id}`);
      const fullData = res.data.data;
      setSelectedPurchase(prev => ({ ...prev, ...fullData, id: prev.id }));
    } catch (e) {
      // keep original data if fetch fails
    }
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    if (!selectedPurchase) return;
    setLoading(true);

    const amountUSD = parseFloat(paymentForm.amount || 0);
    const amountFC = parseFloat(paymentForm.amountFC || 0);
    const rate = parseFloat(paymentForm.rate || systemRate || 2800);
    
    // Total value of THIS payment in USD
    const thisPaymentTotalUSD = amountUSD + (amountFC / rate);

    const newPayment = {
      ...paymentForm,
      reference: paymentForm.note ? (paymentForm.reference ? `${paymentForm.reference} | Note: ${paymentForm.note}` : `Note: ${paymentForm.note}`) : paymentForm.reference,
      id: v4(),
      amount: amountUSD,
      amountFC: amountFC,
      rate: rate,
      totalUSD: thisPaymentTotalUSD // Store the converted total for easy calculation
    };

    try {
      // Fetch latest Item Purchase to avoid overwriting concurrent payments
      const currentIPRes = await axios.get(`${ENDPOINT_URL}/get-itemPurchase/${selectedPurchase._id}`);
      const latestIPData = currentIPRes.data.data;
      
      const updatedPayments = [...(latestIPData.payments || []), newPayment];
      const totalWithTax = parseFloat(latestIPData.totalUSD || latestIPData.total || 0);
      const returnedUSD = parseFloat(latestIPData.returnedAmountUSD || 0);
      const netTotalWithTax = Math.max(0, totalWithTax - returnedUSD);
      
      // Calculate current total paid BEFORE this new payment
      const currentPaidUSD = (latestIPData.payments || []).reduce((sum, p) => {
        if (p.totalUSD !== undefined) return sum + p.totalUSD;
        return sum + (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800)));
      }, 0);

      // VALIDATION: Prevent payment from exceeding remaining balance after supplier returns (allow $0.05 float tolerance)
      if (currentPaidUSD + thisPaymentTotalUSD > netTotalWithTax + 0.05) {
        notifyWarning("Error: Payment amount cannot exceed the remaining balance of this Item Purchase.");
        setLoading(false);
        return;
      }
      
      // Recalculate total paid across ALL payments using latest data
      const totalPaidUSD = updatedPayments.reduce((sum, p) => {
        if (p.totalUSD !== undefined) return sum + p.totalUSD;
        return sum + (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800)));
      }, 0);
      
      let newStatus = 'UnPaid';
      if (netTotalWithTax <= 0.05 || (netTotalWithTax > 0 && totalPaidUSD >= netTotalWithTax - 0.05)) newStatus = 'Paid';
      else if (totalPaidUSD > 0.05) newStatus = 'Partially-Paid';

      // 1. Update Item Purchase
      const { _id, ...restData } = latestIPData;
      await axios.put(`${ENDPOINT_URL}/update-itemPurchase/${selectedPurchase._id}`, {
        ...restData,
        payments: updatedPayments,
        status: newStatus
      });

      // Clear cache so Expenses Daily Information will fetch fresh data
      invalidateCache('/itemPurchase');
      invalidateCache('/expense');

      // 2. Update Local State
      setItemPurchase(prev => prev.map(item => item._id === selectedPurchase._id ? { ...item, status: newStatus, payments: updatedPayments } : item));
      
      setOpenAddPayment(false);
      setUpdateS(true);
      handleDeleteOpenLoading();
    } catch (error) {
      console.error('Error saving payment:', error);
      notifyError('Failed to save payment.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePayment = async (paymentId) => {
    if (!await confirmAction('Are you sure you want to delete this payment record?')) return;
    setLoading(true);

    try {
      // Fetch latest Item Purchase
      const currentIPRes = await axios.get(`${ENDPOINT_URL}/get-itemPurchase/${selectedPurchase._id}`);
      const latestIPData = currentIPRes.data.data;

      const updatedPayments = (latestIPData.payments || []).filter(p => p.id !== paymentId);
      const totalWithTax = parseFloat(latestIPData.totalUSD || latestIPData.total || 0);
      const returnedUSD = parseFloat(latestIPData.returnedAmountUSD || 0);
      const netTotalWithTax = Math.max(0, totalWithTax - returnedUSD);
      
      const totalPaidUSD = updatedPayments.reduce((sum, p) => {
        return sum + (p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800))));
      }, 0);

      let newStatus = 'UnPaid';
      if (netTotalWithTax <= 0.05 || (netTotalWithTax > 0 && totalPaidUSD >= netTotalWithTax - 0.05)) newStatus = 'Paid';
      else if (totalPaidUSD > 0.05) newStatus = 'Partially-Paid';

      const { _id, ...restData } = latestIPData;
      await axios.put(`${ENDPOINT_URL}/update-itemPurchase/${selectedPurchase._id}`, {
        ...restData,
        payments: updatedPayments,
        status: newStatus
      });
      invalidateCache('/itemPurchase');

      setItemPurchase(prev => prev.map(item => item._id === selectedPurchase._id ? { ...item, status: newStatus, payments: updatedPayments } : item));
      setSelectedPurchase({ ...selectedPurchase, payments: updatedPayments, status: newStatus });
      
      setUpdateS(true);
      handleDeleteOpenLoading();
    } catch (error) {
      console.error('Error deleting payment:', error);
    } finally {
      setLoading(false);
    }
  };

  const [open1, setOpen1] = React.useState(true);
  const toggleDrawer = () => { setOpen1(!open1); };

  const columns = [
    { field: 'itemPurchaseNumber', headerName: '#', minWidth: 90, flex: 0.8, renderCell: (params) => (<div> <span>IP-0</span><span>{params.row.itemPurchaseNumber}</span> </div>) },
    { field: 'itemPurchaseDate', headerName: 'Date', minWidth: 100, flex: 1, type: 'date', valueGetter: (params) => new Date(params.row.itemPurchaseDate), renderCell: (params) => dayjs(params.row.itemPurchaseDate).format('DD/MM/YYYY') },
    { field: 'Account', headerName: 'Description', minWidth: 200, flex: 2, renderCell: (params) => <span style={{ textTransform: 'uppercase' }}>{String(params.value || '').toUpperCase()}</span> },
    { field: 'referenceInfo', headerName: 'Account', minWidth: 150, flex: 1.5, renderCell: (params) => <span style={{ textTransform: 'uppercase' }}>{String(params.value || '').toUpperCase()}</span> },
    {
      field: 'status', headerName: 'Action', minWidth: 200, flex: 1.5, renderCell: (params) => {
        const totalWithTax = parseFloat(params.row.totalUSD || params.row.total || 0);
        const returnedUSD = parseFloat(params.row.returnedAmountUSD || 0);
        const netTotalWithTax = Math.max(0, totalWithTax - returnedUSD);
        // Robust calculation of total paid in USD equivalent
        const totalPaid = (params.row.payments || []).reduce((sum, p) => {
          return sum + (p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800))));
        }, 0);
        const isFullyPaid = netTotalWithTax <= 0.01 || totalPaid >= netTotalWithTax - 0.01;
        // Also treat status='Paid' as fully paid — covers case where payments[] is stale or missing
        const statusIsPaid = (params.row.status || '').toLowerCase() === 'paid';
        const effectivelyPaid = isFullyPaid || statusIsPaid;
        // hasPayments: true if payments array has items OR status indicates payment was made
        // (paginated endpoint may not return payments[] — use status as reliable fallback)
        const hasPayments = (params.row.payments || []).length > 0 ||
                            params.row.status === 'Paid' ||
                            params.row.status === 'Partially-Paid';

        return (
          <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            {/* Only show "Click To Pay" when NOT fully paid by calculation AND status is not 'Paid' */}
            {!effectivelyPaid && totalWithTax > 0 && (
              <button onClick={() => handleOpenAddPayment(params.row)} className='btnCustomer2'>Click To Pay</button>
            )}
            {/* History button: show when any payments were recorded (based on status or payments array) */}
            {hasPayments && (
              <button onClick={() => handleOpenPaymentHistory(params.row)} className='btnCustomer' style={{ backgroundColor: '#202a5a' }}>History</button>
            )}
            {/* PAID badge: show when effectively paid but no payments in array (status-based payment) */}
            {(totalWithTax === 0 || effectivelyPaid) && !hasPayments && (
              <span style={{ color: 'blue', fontWeight: 'bold', fontSize: '0.85rem' }}>PAID</span>
            )}
            {/* FULLY PAID badge: show when paid and has payment history records */}
            {isFullyPaid && hasPayments && (
              <span style={{ color: 'blue', fontWeight: 'bold', fontSize: '0.85rem' }}>FULL PAID</span>
            )}
          </div>
        );
      }
    },
    {
      field: 'paymentStatusText', headerName: 'Status', minWidth: 120, flex: 1, renderCell: (params) => {
        const totalWithTax = parseFloat(params.row.totalUSD || params.row.total || 0);
        let status = params.row.status || 'UnPaid';
        
        // Auto-detect Paid status for zero-balance items if not explicitly set
        if (totalWithTax === 0 && status === 'UnPaid') {
          status = 'Paid';
        }

        const s = String(status || '').toUpperCase();
        let color = '#d32f2f'; // red for UnPaid
        if (s === 'PAID') color = '#1976d2'; // blue
        else if (s === 'PARTIALLY-PAID' || s === 'PARTIALLY_PAID') color = '#ed6c02'; // orange

        return (
          <span style={{ color, fontWeight: 'bold' }}>
            {status.toUpperCase()}
          </span>
        );
      }
    },
    { field: 'itemDescriptionInfo', headerName: 'I-Description', minWidth: 120, flex: 1.2, renderCell: (params) => <span style={{ textTransform: 'uppercase' }}>{String(Array.isArray(params.value) ? params.value.join(', ') : (params.value || '')).toUpperCase()}</span> },
    {
      field: 'totalFC', headerName: 'TotalFC', minWidth: 120, flex: 1, renderCell: (params) => {
        const rawFC = parseFloat(params.row.totalFC || 0);
        const retFC = parseFloat(params.row.returnedAmountFC || 0);
        const netFC = Math.max(0, rawFC - retFC);
        return (
          <div style={{ lineHeight: 1.25 }}>
            <div>FC{netFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</div>
            {retFC > 0 && (
              <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: 700 }}>
                RET: -FC{retFC.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </div>
            )}
          </div>
        );
      }
    },
    {
      field: 'total', headerName: 'Total', minWidth: 115, flex: 1, renderCell: (params) => {
        const total = parseFloat(params.row.totalUSD || params.row.total || 0);
        const returnedUSD = parseFloat(params.row.returnedAmountUSD || 0);
        const netTotal = Math.max(0, total - returnedUSD);
        const totalPaid = (params.row.payments || []).reduce((sum, p) => sum + (p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800)))), 0);
        const rest = Math.max(0, netTotal - totalPaid);
        return (
          <div style={{ lineHeight: 1.25 }}>
            <div>${rest.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</div>
            {returnedUSD > 0 && (
              <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: 700 }}>
                RET: -${returnedUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </div>
            )}
          </div>
        );
      }
    },
    {
      field: 'view', headerName: 'View', width: 60, minWidth: 60, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton onClick={() => handleOpenView(params.row._id)} disabled={PurchaseInfoV.length === 0}>
              <VisibilityOutlinedIcon style={{ color: '#202a5a' }} />
            </IconButton>
          </span>
        </ViewTooltip>
      )
    },
    {
      field: 'edit', headerName: 'Edit', width: 60, minWidth: 60, renderCell: (params) => (
        <EditTooltip title="Edit">
          <span>
            <IconButton disabled={PurchaseInfoU.length === 0}>
              <NavLink to={`/ItemPurchaseUpdateForm/${params.row._id}`} className='LinkName'>
                <EditIcon style={{ color: 'gray' }} />
              </NavLink>
            </IconButton>
          </span>
        </EditTooltip>
      )
    },
    {
      field: 'Delete', headerName: 'Delete', width: 60, minWidth: 60, renderCell: (params) => (
        <DeleteTooltip title="Delete">
          <span>
            <IconButton onClick={() => handleOpen(params.row._id)} disabled={PurchaseInfoD.length === 0} >
              <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
            </IconButton>
          </span>
        </DeleteTooltip>
      )
    },
  ]
  const { config: layoutConfig, buildPrintPageStyle } = useLayoutConfig();
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: buildPrintPageStyle(),
  });

  return (
    <div className='Homeemployee'>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="absolute" open={open1} sx={{ backgroundColor: '#30368a' }}>
          <Toolbar sx={{ pr: '24px' }}>
            <IconButton edge="start" color="inherit" aria-label="open drawer" onClick={toggleDrawer} sx={{ marginRight: '36px', ...(open1 && { display: 'none' }) }}>
              <MenuIcon />
            </IconButton>
            <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>Item Purchase</Typography>
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
            <IconButton color="inherit" onClick={handleLogout}><Logout style={{ color: 'white' }} /></IconButton>
          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={open1} onMouseEnter={() => setOpen1(true)} onMouseLeave={() => setOpen1(false)}>
          <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}><IconButton onClick={toggleDrawer}><ChevronLeftIcon /></IconButton></Toolbar>
          <Divider />
          <List sx={{ height: '700px' }}><SideMaintenance /></List>
        </Drawer>
        <Box component="main" sx={{ backgroundColor: (theme) => theme.palette.mode === 'light' ? theme.palette.grey[100] : theme.palette.grey[900], flexGrow: 1, width: '100%', height: '100vh', overflow: 'auto' }}>
          <Toolbar />
          <Container maxWidth="none" sx={{ mt: 1 }} >
            {loadingData ? <div style={{ position: 'relative', top: '120px' }}><Loader /></div> : (
                <div>
                  <section style={{ position: 'relative', float: 'right', margin: '10px' }}>
                    <ViewTooltip><span><IconButton disabled={(PurchaseInfoC?.length === 0 || 0) && user?.data?.role !== 'CEO'}><NavLink to={'/ItemPurchaseViewForm'} title="Add Item Purchase"><span className='btnCustomerAdding'><Add /></span></NavLink></IconButton></span></ViewTooltip>
                    <button onClick={handleRefreshSearch} className='btnCustomer2'>Refresh Search</button>
                  </section>
                  <Box sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                          paginationMode="server"
                          filterMode="server"
                          rowCount={totalItemCount}
                          paginationModel={{ page: page, pageSize: limit }}
                          onPaginationModelChange={(newModel) => handlePageChange(newModel.page)}
                      rows={itemPurchase}
                      columns={columns}
                      slots={{ toolbar: GridToolbar }}
                      onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
                      slotProps={{ toolbar: { showQuickFilter: true,
                          quickFilterProps: { debounceMs: 500 }, quickFilterProps: { debounceMs: 700 }, printOptions: { disableToolbarButton: true } } }}
                      getRowClassName={(params) => newPurchase.includes(params.row._id) ? 'new-Purchase' : ''}
                      checkboxSelection disableDensitySelector filterModel={filterModel} rowSelectionModel={selectedRows}
                      onFilterModelChange={(newModel) => handleFilter(newModel)}
                      columnVisibilityModel={columnVisibilityModel}
                      onColumnVisibilityModelChange={handelHiddenColumn}
                      sx={{ width: '100%', backgroundColor: 'white', padding: '10px' }}
                    />
                    <Pagination count={totalPage} page={page + 1} onChange={(e, value) => setPage(value - 1)} color="primary" sx={{ position: 'relative', top: '-52px', display: 'flex', justifyContent: 'center', width: 'fit-content', margin: '0 auto' }} />
                  </Box>
                </div>
              )}
          </Container>
        </Box>
      </Box>
      <ConfirmDeleteModal
        open={open}
        handleClose={handleClose}
        handleDelete={handleOpenReasonDelete}
        itemName={
          itemPurchase.find((i) => i._id === DeleteId)?.itemPurchaseNumber
            ? `IP-0${itemPurchase.find((i) => i._id === DeleteId).itemPurchaseNumber}`
            : "this item purchase"
        }
      />
      <Modal disableEnforceFocus disableRestoreFocus open={modalDeleteOpenLoading} onClose={handleDeleteCloseLoading}><Box sx={{ ...style, width: 500 }}>{loading ? <Loader /> : (<div style={{ textAlign:'center' }}><p><CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} /></p><h2>Data successfully {updateS ? 'Updated' : 'deleted'}</h2><button onClick={handleDeleteCloseLoading} className='btnCustomer'>Close</button></div>)}</Box></Modal>
      <Modal disableEnforceFocus disableRestoreFocus open={openView} onClose={handleCloseView} aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
        <Box sx={{ ...style, width: { xs: '100%', md: 950 }, maxHeight: '90vh', overflowY: 'auto', '@media print': { width: '100%', height: 'auto', maxHeight: 'none', overflow: 'visible', boxShadow: 'none', border: 'none' } }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%', mb: 1, position: 'relative', zIndex: 1000, '@media print': { display: 'none' } }}>
            <ViewTooltip title="Print" placement='bottom'>
              <IconButton onClick={handlePrint} style={{ zIndex: 1000 }}>
                <LocalPrintshop style={{ color: '#202a5a' }} />
              </IconButton>
            </ViewTooltip>
            <ViewTooltip title="Close" placement='bottom'>
              <IconButton onClick={handleCloseView} style={{ zIndex: 1000 }}>
                <Close style={{ color: '#202a5a' }} />
              </IconButton>
            </ViewTooltip>
          </Box>
          {
            itemPurchaseView !== null ?
              <div ref={componentRef} style={{ padding: '0px 20px 0px 20px' }}>
                <Box sx={{ display: 'none', '@media print': { display: 'block', marginBottom: '20px' } }}>
                  <PrintHeader branchId={itemPurchaseView.branchId || ""} />
                </Box>
                <Grid container style={{ alignItems: 'center' }}>
                  <Grid item xs={12}>
                    <Grid container >
                      <Grid item xs={12} >
                        <br />
                        <Typography id="modal-modal-title" variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>
                          <span style={{ fontSize: '13px' }}>IP-</span><span>{itemPurchaseView.itemPurchaseNumber}</span> </Typography>
                        <br />
                        <hr />
                      </Grid>
                      <Grid container spacing={2}>
                        <Grid item xs={4}>
                          <p>
                            <span style={{ fontWeight: 'bold' }}>Date: </span>  {dayjs(itemPurchaseView.itemPurchaseDate).format('DD/MM/YYYY')}
                          </p>
                        </Grid>
                        <Grid item xs={4}>
                        </Grid>
                        <Grid item xs={4}>
                          <p><span style={{ fontWeight: 'bold' }}>Supplier: </span> {itemPurchaseView.manufacturer !== undefined ? itemPurchaseView.manufacturer : null}</p>
                          {
                            itemPurchaseView.manufacturerNumber !== undefined ?
                              <p><span style={{ fontWeight: 'bold' }}>REFERENCE: </span> {itemPurchaseView.manufacturerNumber}</p>
                              :
                              null
                          }
                          <p><span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>Description: </span> {String(getPurchaseReasonDisplay(itemPurchaseView) || '').toUpperCase()}</p>
                        </Grid>
                        <br />
                      </Grid>
                      <Box sx={{ height: '', width: '100%', }}>
                        <TableContainer component={Paper} sx={{ overflowX: 'visible', '@media print': { overflow: 'visible' } }}>
                          <Table sx={{ minWidth: 650, }} size="small" aria-label="a dense table">
                            <TableHead>
                              <TableRow>
                                <TableCell>Information Description</TableCell>
                                <TableCell>Item Name</TableCell>
                                <TableCell>Qty</TableCell>
                                <TableCell>Rate(USD)</TableCell>
                                <TableCell>Taux(Exchange Rate)</TableCell>
                                <TableCell>Total(USD)</TableCell>
                                <TableCell>Total(FC)</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {
                                itemPurchaseView.items.map((row, i) => {
                                  return (
                                    <TableRow key={i}>
                                      <TableCell sx={{ textTransform: 'uppercase' }}>{row.itemDescription ? String(row.itemDescription).toUpperCase() : (row.newDescription ? String(row.newDescription).toUpperCase() : '')}</TableCell>
                                      <TableCell sx={{ textTransform: 'uppercase' }}>
                                        {(() => {
                                          let name = '';
                                          if (row.itemName?.itemName && row.itemName.itemName.trim() !== '') name = row.itemName.itemName.trim();
                                          else if (row.itemName?.name && row.itemName.name.trim() !== '') name = row.itemName.name.trim();
                                          else if (typeof row.itemName === 'string' && row.itemName.trim() !== '') {
                                            const found = (item || []).find(x => x._id === row.itemName || x.itemName === row.itemName);
                                            name = (found?.itemName || row.itemName).trim();
                                          } else if (row.itemName?._id) {
                                            const found = (item || []).find(x => x._id === row.itemName._id);
                                            if (found?.itemName) name = found.itemName.trim();
                                          } else if (row._id) {
                                            const found = (item || []).find(x => x._id === row._id);
                                            if (found?.itemName) name = found.itemName.trim();
                                          }
                                          return (name || row.newDescription || '').toUpperCase();
                                        })()}
                                      </TableCell>
                                      <TableCell sx={{ textTransform: 'uppercase' }}>{row.itemQty}</TableCell>
                                      <TableCell sx={{ textTransform: 'uppercase' }}>${row.itemRate != null ? parseFloat(row.itemRate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</TableCell>
                                      <TableCell sx={{ textTransform: 'uppercase' }}>{row.Taux != null ? parseFloat(row.Taux).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</TableCell>
                                      <TableCell sx={{ textTransform: 'uppercase' }}>${row.totalAmount != null ? parseFloat(row.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (row.totalAmountUSD != null ? parseFloat(row.totalAmountUSD).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00')}</TableCell>
                                      <TableCell sx={{ textTransform: 'uppercase' }}>{itemPurchaseView.currency === 'FC' && row.fcConvertToUsdTotal != null && !isNaN(row.fcConvertToUsdTotal) ? parseFloat(row.fcConvertToUsdTotal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</TableCell>
                                    </TableRow>
                                  )
                                })
                              }
                            </TableBody>
                          </Table>
                        </TableContainer>
                        <Table>
                          <TableBody>
                            <TableRow>
                              <TableCell colSpan={2}>TVA</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>{hasTvaValue(itemPurchaseView) ? 'Yes' : 'No'}</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>Tax Amount</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>${getTaxValue(itemPurchaseView).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell colSpan={2}>Total</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>FC{itemPurchaseView.totalFC !== undefined && itemPurchaseView.totalFC !== null ? parseFloat(itemPurchaseView.totalFC).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>${itemPurchaseView.total !== undefined && itemPurchaseView.total !== null ? itemPurchaseView.total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>${itemPurchaseView.totalUSD !== undefined && itemPurchaseView.totalUSD !== null ? parseFloat(itemPurchaseView.totalUSD).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                        
                        {/* --- Supplier Returns Breakdown in View & Print (Rule 205) --- */}
                        {(() => {
                          const calcReturnedUSD = parseFloat(itemPurchaseView.returnedAmountUSD || 0) ||
                            (viewSupplierReturns || []).reduce((sum, r) => sum + (parseFloat(r.returnTotalUSD) || 0), 0);
                          const hasReturns = calcReturnedUSD > 0 || (viewSupplierReturns || []).length > 0;
                          if (!hasReturns) return null;
                          const returnRows = [];
                          if ((viewSupplierReturns || []).length > 0) {
                            viewSupplierReturns.forEach((ret) => {
                              const rNum = `R-${String(ret.outNumber || '').padStart(4, '0')}`;
                              const rDate = ret.itemOutDate ? dayjs(ret.itemOutDate).format('DD/MM/YYYY') : '-';
                              const noteCollector = [ret.description, ret.Create?.person ? `By: ${ret.Create.person}` : ''].filter(Boolean).join(' — ') || '-';
                              const lines = Array.isArray(ret.itemsQtyArray) && ret.itemsQtyArray.length > 0 ? ret.itemsQtyArray : [null];
                              lines.forEach((ln, lIdx) => {
                                const itemLabel = ln
                                  ? (typeof ln.itemName === 'string' ? ln.itemName : (ln.itemName?.itemName || ln.itemDescription || 'Item'))
                                  : 'Returned Items';
                                const qtyVal = ln ? (parseFloat(ln.newItemOut) || 0) : '-';
                                const lineUSD = ln
                                  ? (parseFloat(ln.returnTotalUSD !== undefined ? ln.returnTotalUSD : ln.returnAmountUSD) || 0)
                                  : (parseFloat(ret.returnTotalUSD) || 0);
                                const lineFC = ln ? (parseFloat(ln.returnAmountFC) || 0) : (parseFloat(ret.returnTotalFC) || 0);
                                returnRows.push({
                                  key: `${ret._id || rNum}-${lIdx}`,
                                  rNum,
                                  rDate,
                                  itemLabel,
                                  qtyVal,
                                  noteCollector,
                                  lineUSD,
                                  lineFC
                                });
                              });
                            });
                          } else if (Array.isArray(itemPurchaseView.returnedItems) && itemPurchaseView.returnedItems.length > 0) {
                            itemPurchaseView.returnedItems.forEach((ri, rIdx) => {
                              returnRows.push({
                                key: `ri-${rIdx}`,
                                rNum: 'RETURN',
                                rDate: '-',
                                itemLabel: ri.itemName || ri.itemDescription || 'Item',
                                qtyVal: ri.returnedQty || 0,
                                noteCollector: 'Supplier Return',
                                lineUSD: parseFloat(ri.returnedAmountUSD || 0),
                                lineFC: parseFloat(ri.returnedAmountFC || 0)
                              });
                            });
                          }
                          return (
                            <div style={{ marginTop: '24px', pageBreakInside: 'avoid' }}>
                              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#b91c1c', fontSize: '15px' }}>
                                Supplier Returns / Returned Amount (-${calcReturnedUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
                              </Typography>
                              <TableContainer component={Paper} variant="outlined" sx={{ borderColor: '#fecaca', overflowX: 'visible', '@media print': { overflow: 'visible' } }}>
                                <Table size="small">
                                  <TableHead sx={{ backgroundColor: '#fef2f2' }}>
                                    <TableRow>
                                      <TableCell sx={{ fontWeight: 'bold', color: '#991b1b' }}>Return #</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold', color: '#991b1b' }}>Date</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold', color: '#991b1b' }}>Item Returned</TableCell>
                                      <TableCell align="center" sx={{ fontWeight: 'bold', color: '#991b1b' }}>Qty</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold', color: '#991b1b' }}>Note / Collector</TableCell>
                                      <TableCell align="right" sx={{ fontWeight: 'bold', color: '#991b1b' }}>Deducted ($)</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {returnRows.map((rr) => (
                                      <TableRow key={rr.key}>
                                        <TableCell sx={{ fontWeight: 'bold', color: '#b91c1c' }}>{rr.rNum}</TableCell>
                                        <TableCell>{rr.rDate}</TableCell>
                                        <TableCell sx={{ textTransform: 'uppercase' }}>{rr.itemLabel}</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 'bold' }}>{rr.qtyVal}</TableCell>
                                        <TableCell>{rr.noteCollector}</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold', color: '#b91c1c', whiteSpace: 'nowrap' }}>
                                          -${rr.lineUSD.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                          {rr.lineFC > 0 ? ` (FC ${rr.lineFC.toLocaleString()})` : ''}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            </div>
                          );
                        })()}

                        {/* --- Payment History in View --- */}
                        <div style={{ marginTop: '30px' }}>
                          <Typography variant="h6" sx={{ fontWeight: 'normal', mb: 1, color: '#30368a' }}>Payment History</Typography>
                          <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'visible', '@media print': { overflow: 'visible' } }}>
                            <Table size="small">
                              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableRow>
                                  <TableCell sx={{ fontWeight: 'normal' }}>Date</TableCell>
                                  <TableCell sx={{ fontWeight: 'normal' }}>Amount (USD)</TableCell>
                                  <TableCell sx={{ fontWeight: 'normal' }}>Amount (FC)</TableCell>
                                  <TableCell sx={{ fontWeight: 'normal' }}>Mode</TableCell>
                                  <TableCell sx={{ fontWeight: 'normal' }}>Note / Ref</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {(itemPurchaseView.payments || []).map((p, idx) => (
                                  <TableRow key={idx}>
                                    <TableCell>{dayjs(p.date).format('DD/MM/YYYY')}</TableCell>
                                    <TableCell>${parseFloat(p.amount || 0).toFixed(2)}</TableCell>
                                    <TableCell>FC {parseFloat(p.amountFC || 0).toLocaleString()}</TableCell>
                                    <TableCell>{p.mode}</TableCell>
                                    <TableCell>{p.note || p.reference}</TableCell>
                                  </TableRow>
                                ))}
                                {(!itemPurchaseView.payments || itemPurchaseView.payments.length === 0) && (
                                  <TableRow>
                                    <TableCell colSpan={5} align="center">No payments recorded</TableCell>
                                  </TableRow>
                                )}
                              </TableBody>
                            </Table>
                          </TableContainer>
                          {(() => {
                            const grossUSD = parseFloat(itemPurchaseView.totalUSD || itemPurchaseView.total || 0);
                            const returnedUSD = parseFloat(itemPurchaseView.returnedAmountUSD || 0) ||
                              (viewSupplierReturns || []).reduce((sum, r) => sum + (parseFloat(r.returnTotalUSD) || 0), 0);
                            const paidUSD = (itemPurchaseView.payments || []).reduce((sum, p) => sum + (p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800)))), 0);
                            const restUSD = Math.max(0, grossUSD - returnedUSD - paidUSD);
                            const fmt = (n) => Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                            return (
                              <>
                                <Box sx={{ mt: 2, p: 2, backgroundColor: '#f9f9f9', borderRadius: '4px', border: '1px solid #ddd', pageBreakInside: 'avoid' }}>
                                  <Grid container spacing={2}>
                                    <Grid item xs={3}>
                                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Total Amount</Typography>
                                      <Typography variant="h6" sx={{ fontWeight: 'normal' }}>${fmt(grossUSD)}</Typography>
                                    </Grid>
                                    <Grid item xs={3}>
                                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Returned</Typography>
                                      <Typography variant="h6" sx={{ fontWeight: returnedUSD > 0 ? 'bold' : 'normal', color: returnedUSD > 0 ? '#b91c1c' : 'inherit' }}>
                                        {returnedUSD > 0 ? `-$${fmt(returnedUSD)}` : '$0.00'}
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={3}>
                                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Total Paid</Typography>
                                      <Typography variant="h6" sx={{ fontWeight: 'normal' }}>${fmt(paidUSD)}</Typography>
                                    </Grid>
                                    <Grid item xs={3}>
                                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Rest Amount</Typography>
                                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: restUSD > 0 ? '#202a5a' : '#15803d' }}>
                                        ${fmt(restUSD)}
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                </Box>
                                {returnedUSD > 0 && layoutConfig.showStampSignature !== false && (
                                  <Box sx={{ mt: 4, pt: 2, borderTop: '1px dashed #cbd5e1', pageBreakInside: 'avoid' }}>
                                    <Grid container spacing={4}>
                                      <Grid item xs={6}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#202a5a', mb: 2 }}>
                                          Prepared By (Global Gate)
                                        </Typography>
                                        <Typography variant="body2" sx={{ mb: 1.5 }}>Name: _______________________________</Typography>
                                        <Typography variant="body2" sx={{ mb: 1.5 }}>Date: ________________________________</Typography>
                                        <Typography variant="body2">Signature: ___________________________</Typography>
                                      </Grid>
                                      <Grid item xs={6}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#202a5a', mb: 2 }}>
                                          Acknowledged / Received By (Supplier)
                                        </Typography>
                                        <Typography variant="body2" sx={{ mb: 1.5 }}>Name: _______________________________</Typography>
                                        <Typography variant="body2" sx={{ mb: 1.5 }}>Date: ________________________________</Typography>
                                        <Typography variant="body2">Signature: ___________________________</Typography>
                                      </Grid>
                                    </Grid>
                                  </Box>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </Box>
                    </Grid>
                  </Grid>
                </Grid>
                <Box sx={{ display: 'none', '@media print': { display: 'block', marginTop: '20px' } }}>
                  <PrintFooter branchId={itemPurchaseView.branchId || ""} />
                </Box>
              </div>
              : null
          }
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openReasonDelete}
        onClose={handleCloseReasonDelete}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <ViewTooltip title="Close" placement="left">
            <IconButton onClick={handleCloseReasonDelete} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2" sx={{ textAlign: 'center' }}>
            Why do you want to delete IP-{relatedNumber}?
          </Typography>
          <form onSubmit={handleDeleteUpdate}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id="reason1"
                  name="reason1"
                  multiline
                  rows={2}
                  value={reason1}
                  placeholder="Reason"
                  onChange={(e) => setReason1(e.target.value)}
                  label="Reason"
                  sx={{ width: '100%', backgroundColor: 'white' }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" sx={{ mb: 1, mt: 1 }}>
                  Type <span style={{ color: 'red', fontWeight: 'bold' }}>DELETE</span> to confirm final action:
                </Typography>
                <TextField fullWidth size="small" placeholder="Type DELETE here" id="confirmDeleteIP" autoFocus />
              </Grid>
              <Grid item xs={12}>
                <button
                  type="submit"
                  className="btnCustomer"
                  style={{ width: '100%' }}
                  onClick={(e) => {
                    const input = document.getElementById('confirmDeleteIP');
                    if (input && input.value !== 'DELETE') {
                      e.preventDefault();
                      notifyWarning('Please type DELETE to confirm');
                    }
                  }}
                >
                  Confirm Delete Irreversibly
                </button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>

      {/* --- Add Payment Modal --- */}
      <Modal disableEnforceFocus disableRestoreFocus open={openAddPayment} onClose={() => setOpenAddPayment(false)}>
        <Box sx={{ ...style, width: 500 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Record Payment for IP-{selectedPurchase?.itemPurchaseNumber}</Typography>
          <form onSubmit={handleSavePayment}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField fullWidth label="Amount (USD)" type="number" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })} />
              </Grid>
              <Grid item xs={4}>
                <TextField fullWidth label="Amount (FC)" type="number" value={paymentForm.amountFC} onChange={(e) => setPaymentForm({ ...paymentForm, amountFC: e.target.value })} />
              </Grid>
              <Grid item xs={4}>
                <TextField fullWidth label="Rate (Taux)" type="number" value={paymentForm.rate} onChange={(e) => setPaymentForm({ ...paymentForm, rate: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ p: 1, backgroundColor: '#f0f4ff', borderRadius: '4px', border: '1px dashed #30368a', textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#30368a' }}>
                    Total This Payment: ${(parseFloat(paymentForm.amount || 0) + (parseFloat(paymentForm.amountFC || 0) / parseFloat(paymentForm.rate || systemRate || 2800))).toFixed(2)} USD
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Date" type="date" required value={paymentForm.date} onChange={(e) => setPaymentForm({ ...paymentForm, date: e.target.value })} InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Payment Mode</InputLabel>
                  <Select value={paymentForm.mode} label="Payment Mode" onChange={(e) => setPaymentForm({ ...paymentForm, mode: e.target.value, ...(e.target.value !== 'Bank Transfer' ? { bankAccountId: '', bankAccountName: 'Physical Cash Box', bankFeeUSD: 0, bankFeeFC: 0, bankFeeSnapshot: null } : {}) })}>
                    <MenuItem value="Cash">Cash</MenuItem>
                    <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                    <MenuItem value="Check">Check</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              {paymentForm.mode === 'Bank Transfer' && (
                <Grid item xs={12}>
                  <BankAccountFeeSelector
                    direction="withdrawal"
                    allowCashDefault={false}
                    label="Paid From Bank / Mobile Money Account"
                    grossUSD={parseFloat(paymentForm.amount || 0)}
                    grossFC={parseFloat(paymentForm.amountFC || 0)}
                    selectedAccountId={paymentForm.bankAccountId || ''}
                    selectedAccountName={paymentForm.bankAccountName || ''}
                    bankFeeUSD={paymentForm.bankFeeUSD || 0}
                    bankFeeFC={paymentForm.bankFeeFC || 0}
                    onChange={(next) => setPaymentForm((prev) => ({ ...prev, bankAccountId: next.bankAccountId, bankAccountName: next.bankAccountName, bankFeeUSD: next.bankFeeUSD, bankFeeFC: next.bankFeeFC, bankFeeSnapshot: next.bankFeeSnapshot }))}
                  />
                </Grid>
              )}
              <Grid item xs={12}>
                <TextField fullWidth label="Reference / Check #" value={paymentForm.reference} onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Note" multiline rows={2} value={paymentForm.note} onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <button type="submit" className="btnCustomer2" style={{ width: '100%' }}>Save Payment</button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>

      {/* --- Payment History Modal --- */}
      <Modal disableEnforceFocus disableRestoreFocus open={openPaymentHistory} onClose={() => setOpenPaymentHistory(false)}>
        <Box sx={{ ...style, width: 700, maxHeight: '80vh', overflowY: 'auto' }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'normal' }}>Payment History - IP-{selectedPurchase?.itemPurchaseNumber}</Typography>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'normal' }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 'normal' }}>Amount (USD)</TableCell>
                  <TableCell sx={{ fontWeight: 'normal' }}>Amount (FC)</TableCell>
                  <TableCell sx={{ fontWeight: 'normal' }}>Rate</TableCell>
                  <TableCell sx={{ fontWeight: 'normal' }}>Mode</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'normal' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(selectedPurchase?.payments || []).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{dayjs(p.date).format('DD/MM/YYYY')}</TableCell>
                    <TableCell>${parseFloat(p.amount || 0).toFixed(2)}</TableCell>
                    <TableCell>FC {parseFloat(p.amountFC || 0).toLocaleString()}</TableCell>
                    <TableCell>{p.rate || '-'}</TableCell>
                    <TableCell>{p.mode}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleDeletePayment(p.id)} color="error">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {(!selectedPurchase?.payments || selectedPurchase.payments.length === 0) && (
                  <TableRow><TableCell colSpan={6} align="center">No payments recorded</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, fontWeight: 'normal', backgroundColor: '#f0f4ff', p: 1.5, borderRadius: 1 }}>
            <Typography sx={{ fontWeight: 'normal' }}>Total Paid: ${(selectedPurchase?.payments || []).reduce((sum, p) => sum + (p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800)))), 0).toFixed(2)}</Typography>
            {parseFloat(selectedPurchase?.returnedAmountUSD || 0) > 0 && (
              <Typography sx={{ fontWeight: 'bold', color: '#b91c1c' }}>Returned: -${parseFloat(selectedPurchase.returnedAmountUSD).toFixed(2)}</Typography>
            )}
            <Typography sx={{ fontWeight: 'bold' }}>Rest: ${Math.max(0, parseFloat(selectedPurchase?.totalUSD || selectedPurchase?.total || 0) - parseFloat(selectedPurchase?.returnedAmountUSD || 0) - (selectedPurchase?.payments || []).reduce((sum, p) => sum + (p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || systemRate || 2800)))), 0)).toFixed(2)}</Typography>
          </Box>
          <button onClick={() => setOpenPaymentHistory(false)} className="btnCustomer" style={{ width: '100%', marginTop: '16px' }}>Close</button>
        </Box>
      </Modal>
    </div>
  )
}
export default ItemPurchaseViewAdmin

