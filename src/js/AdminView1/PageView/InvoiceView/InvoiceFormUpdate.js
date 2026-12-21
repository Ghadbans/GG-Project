import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useIsMobile, isNativeMobile } from '../../../utils/isMobile';
import { useUnsavedChangesGuard } from '../../../hooks/useUnsavedChangesGuard';
import LanguageFixerButton from '../../../component/LanguageFixerButton';
import SmartTextInput from '../../../component/SmartTextInput';
import SidebarDash1 from '../../../component/SidebarDash1';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import DeleteIcon from '@mui/icons-material/Delete';
import { MenuItem, Grid, IconButton, Paper, TableContainer, TextField, FormControl, InputLabel, Select, Typography, styled, Autocomplete, Box, Modal, Backdrop, OutlinedInput, InputAdornment, Divider, Checkbox, FormControlLabel } from '@mui/material'
import axios from 'axios';
import { useDocumentLock } from '../../../hooks/useDocumentLock';

import { Drawer as SideDrawer, Card, CardContent, CardMedia, Button, Pagination } from '@mui/material';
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
import { Add, DragIndicatorRounded, Edit, Refresh, RemoveCircleOutline } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { ENDPOINT_URL } from '../../../apiConfig';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import { v4 } from 'uuid';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import Loader from '../../../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Close from '@mui/icons-material/Close';
import ItemFormView2 from '../ItemView/ItemFormView2';
import ItemUpdateView2 from '../ItemView/ItemUpdateView2';
import numberToWords from 'number-to-words'
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";import ItemThumbnail from '../../../component/ItemThumbnail';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { CoverLetterEditor } from '../../../component/CoverLetterSection';
import { toast } from 'react-toastify';
import db from '../../../dexieDb';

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
const DownTooltip = styled(({ className, ...props }) => (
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
const style2 = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 800,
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

function InvoiceFormUpdate() {

  const { id } = useParams();
  const { isLocked, lockConfig, lockError, forceRelease, retryLock } = useDocumentLock(id, 'invoice');
  const isMobile = useIsMobile();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId) {
        if (navigator.onLine) {
          try {
            const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
            const Name = res.data.data.employeeName;
            const Role = res.data.data.role;
            dispatch(setUser({ userName: Name, role: Role }));
          } catch (error) {
            console.error('Error fetching data:', error);
          }
        } else {
          const resLocalInfo = await db.employeeUserSchema.get({ _id: storesUserId })
          const Name = resLocalInfo.employeeName;
          const Role = resLocalInfo.role;
          dispatch(setUser({ userName: Name, role: Role }));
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

  const [customerName, setCustomerName] = useState({});
  const [customer, setCustomer] = useState([]);
  const [invoiceDate, setInvoiceDate] = useState("");
  const [invoiceDueDate, setInvoiceDueDate] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceSubject, setInvoiceSubject] = useState("");
  const [invoiceDefect, setInvoiceDefect] = useState("");
  const [note, setNote] = useState("");
  const [noteInfo, setNoteInfo] = useState("");
  const [statusInfo, setStatusInfo] = useState("");
  const [shopOpen, setShopOpen] = useState(false);
  const [shopItems, setShopItems] = useState([]);
  const [shopSearch, setShopSearch] = useState('');
  const [shopPage, setShopPage] = useState(1);
  const [shopTotalPages, setShopTotalPages] = useState(1);
  const [rate, setRate] = useState(0);
  const [shopLoading, setShopLoading] = useState(false);
  const [items, SetItems] = useState([
  ]);
  const [actionTaken, setActionTaken] = useState("");
  const [inputValue, setInputValue] = React.useState('');
  const [subTotal, setSubTotal] = useState(0);
  const [total, setTotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [adjustment, setAdjustment] = useState('Adjustment')
  const [adjustmentNumber, setAdjustmentNumber] = useState(0)
  const [totalInvoice, setTotalInvoice] = useState(0);
  const [CheckTvA, setCheckTvA] = useState(false);
  const [tax, setTax] = useState(0);
  const [terms, setTerms] = useState('');
  const [balanceDue, setBalanceDue] = useState(0);
  const [totalW, setTotalW] = useState("");
  const [ItemInformation, setItemInformation] = useState([]);
  const [includeLetter, setIncludeLetter] = useState(false);
  const [attachedLetter, setAttachedLetter] = useState('');
  const [itemNewQty, setItemNewQty] = useState(0)
  const fetchData = async () => {
    if (navigator.onLine) {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-invoice/${id}`)
        setCustomerName(res.data.data.customerName);
        setInvoiceDate(res.data.data.invoiceDate);
        setInvoiceDueDate(res.data.data.invoiceDueDate);
        setInvoiceNumber(Number(res.data?.data?.invoiceNumber || res.data?.invoiceNumber || 0));
        setInvoiceSubject(res.data.data.invoiceSubject);
        setInvoiceDefect(res.data.data.invoiceDefect);
        SetItems(res.data.data.items);
        setSubTotal(res.data.data.subTotal);
        setStatusInfo(res.data.data.status);
        setTotal(res.data.data.total);
        setNote(res.data.data.note);
        setShipping(res.data.data.shipping);
        setAdjustment(res.data.data.adjustment);
        setAdjustmentNumber(Number(res.data?.data?.adjustmentNumber || res.data?.adjustmentNumber || 0));
        setTerms(res.data.data.terms);
        setNoteInfo(res.data.data.noteInfo);
        setActionTaken(res.data.data.actionTaken);
        setCheckTvA(Boolean(res.data.data.CheckTvA || Number(res.data.data.tax || 0) > 0));
        setTax(Number(res.data.data.tax || 0));
        setIncludeLetter(Boolean(res.data.data.includeLetter));
        setAttachedLetter(res.data.data.attachedLetter || '');
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    } else {
      const resLocal = await db.invoiceSchema.get({ _id: id })
      setCustomerName(resLocal.customerName);
      setInvoiceDate(resLocal.invoiceDate);
      setInvoiceDueDate(resLocal.invoiceDueDate);
      setInvoiceNumber(resLocal.invoiceNumber);
      setInvoiceSubject(resLocal.invoiceSubject);
      setInvoiceDefect(resLocal.invoiceDefect);
      SetItems(resLocal.items);
      setSubTotal(resLocal.subTotal);
      setStatusInfo(resLocal.status);
      setTotal(resLocal.total);
      setNote(resLocal.note);
      setShipping(resLocal.shipping);
      setAdjustment(resLocal.adjustment);
      setAdjustmentNumber(resLocal.adjustmentNumber);
      setTerms(resLocal.terms);
      setNoteInfo(resLocal.noteInfo);
      setActionTaken(resLocal.actionTaken);
      setCheckTvA(Boolean(resLocal.CheckTvA || Number(resLocal.tax || 0) > 0));
      setTax(Number(resLocal.tax || 0));
    }
    setInitialLoaded(true);
  }

  const [initialLoaded, setInitialLoaded] = useState(false);
  const initialSnapshotRef = useRef(null);

  useEffect(() => {
    fetchData()
  }, [id])

  const fetchItem = async () => {
    if (navigator.onLine) {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/item`)
        setItemInformation(res.data.data.reverse())
        const resC = await axios.get(`${ENDPOINT_URL}/customer`)
        setCustomer(resC.data.data.reverse());
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    } else {
      const offLineCustomer1 = await db.itemSchema.toArray();
      setItemInformation(offLineCustomer1.reverse())
      const offLineCustomer = await db.customerSchema.toArray();
      setCustomer(offLineCustomer.reverse());
    }
  }

  useEffect(() => {
    fetchItem()
  }, [])

  // Fetch Shop Items & Rate
  const fetchShop = async () => {
    setShopLoading(true);
    if (navigator.onLine) {
      try {
        const resRate = await axios.get(`${ENDPOINT_URL}/rate`)
        resRate.data.data.forEach((row) => setRate(row.rate))

        const res = await axios.get(`${ENDPOINT_URL}/item-shop?page=${shopPage}&limit=20&search=${encodeURIComponent(shopSearch)}`)
        setShopTotalPages(res.data.totalPages)
        setShopItems(res.data.items.filter((row) => row.typeItem === "Goods").reverse())
        setShopLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error);
        setShopLoading(false)
      }
    } else {
      const offLineCustomer1 = await db.itemSchema.toArray();
      setShopItems(offLineCustomer1.filter((row) => row.typeItem === "Goods").reverse())
      setShopLoading(false)
      const offLineRate = await db.rateSchema.toArray();
      offLineRate.forEach((row) => setRate(row.rate))
    }
  }

  useEffect(() => {
    if (shopOpen) { // Only fetch if side shop is open
      fetchShop()
    }
  }, [shopPage, shopSearch, shopOpen])

  const handleRefreshShop = () => {
    setShopSearch('');
    setShopPage(1);
    fetchShop();
  }

  const handleShopPageChange = (e, newPage) => {
    setShopPage(newPage);
  }
  const handleShopSearchChange = (e) => {
    setShopSearch(e.target.value);
    setShopPage(1)
  }

  const toggleShop = () => {
    setShopOpen(!shopOpen);
  }

  const handleAddToInvoiceUpdate = (shopItem) => {
    // Check if item already exists
    const existingItemIndex = items.findIndex(item => item.itemName._id === shopItem._id);

    if (existingItemIndex !== -1) {
      // Item exists, update quantity
      const updatedItems = [...items];
      const currentItem = updatedItems[existingItemIndex];
      const newQty = parseInt(currentItem.itemQty) + 1;

      updatedItems[existingItemIndex] = {
        ...currentItem,
        itemQty: newQty,
        itemAmount: Math.round((newQty * currentItem.itemRate) * 100) / 100,
        totalAmount: Math.round((newQty * currentItem.itemRate) * 100) / 100,
        discount: Math.round((newQty * currentItem.itemRate * currentItem.itemDiscount) * 100) / 100,
        percentage: (Math.round((newQty * currentItem.itemRate * currentItem.itemDiscount) * 100) / 100) / 100,
        totalCost: Math.round((newQty * currentItem.itemCost) * 100) / 100,
        totalGenerale: Math.round((currentItem.itemCost * currentItem.itemBuy) * 100) / 100,
      };
      SetItems(updatedItems);
    } else {
      // Item does not exist, add new
      const newItem = {
        idRow: v4(),
        itemName: {
          _id: shopItem._id,
          itemName: shopItem.itemName,
        },
        data: shopItem.data,
        contentType: shopItem.contentType,
        itemDescription: shopItem.itemDescription,
        itemDiscount: 0,
        itemQty: 1,
        itemRate: shopItem.itemSellingPrice,
        itemAmount: shopItem.itemSellingPrice,
        itemCost: shopItem.itemCostPrice,
        totalAmount: shopItem.itemSellingPrice,
        discount: 0,
        percentage: 0,
        itemBuy: 0,
        itemWeight: shopItem.itemWeight || "",
        totalGenerale: 0,
        totalCost: shopItem.itemCostPrice,
        stock: shopItem.itemQuantity,
        itemOut: 0,
        newItemOut: 0,
      };
      SetItems([...items, newItem]);
    }
  }

  const handleChangeItem = (idRow, newValue) => {
    const selectedOptions = newValue
    SetItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: selectedOptions?._id,
        itemName: selectedOptions?.itemName,
      },
      data: selectedOptions?.data,
      contentType: selectedOptions?.contentType,
      itemCost: selectedOptions?.itemCostPrice,
      itemDescription: selectedOptions?.itemDescription,
      itemRate: selectedOptions?.itemSellingPrice,
      stock: selectedOptions?.itemQuantity,
    } : row))
  }
  const handleChangeCustomer = (newValue) => {
    const selectedOptions = customer.find((option) => option === newValue)
    setCustomerName({
      _id: selectedOptions?._id,
      customerName: selectedOptions?.Customer,
      billingAddress: selectedOptions?.billingAddress,
      billingCity: selectedOptions?.billingCity
    });
  }
  const handleClearCustomer = () => {
    setCustomerName(null)
  }
  const handleChange = (e, idRow) => {
    const { name, value } = e.target;
    const target = e.target;
    const start = target && typeof target.selectionStart === 'number' ? target.selectionStart : null;
    const end = target && typeof target.selectionEnd === 'number' ? target.selectionEnd : null;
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
    const list = [...items];
    const i = items.findIndex(Item => Item.idRow === idRow)
    list[i][name] = value;
    list[i]['totalAmount'] = Math.round((list[i]['itemQty'] * list[i]['itemRate']) * 100) / 100;
    list[i]['totalCost'] = Math.round((list[i]['itemQty'] * list[i]['itemCost']) * 100) / 100;
    list[i]['discount'] = list[i]['totalAmount'] * list[i]['itemDiscount'];
    list[i]['percentage'] = list[i]['discount'] / 100;
    list[i]['itemAmount'] = Math.round((list[i]['totalAmount'] - list[i]['percentage']) * 100) / 100;
    list[i]['totalGenerale'] = Math.round((list[i]['itemCost'] * list[i]['itemBuy']) * 100) / 100;
    SetItems(list);
  }
  const handleChangeCEO = (e, idRow) => {
    const { name, value } = e.target;
    const list = [...items];
    const i = items.findIndex(Item => Item.idRow === idRow)
    list[i][name] = value;
    list[i]['totalAmount'] = Math.round((list[i]['itemQty'] * list[i]['itemRate']) * 100) / 100;
    list[i]['totalCost'] = Math.round((list[i]['itemQty'] * list[i]['itemCost']) * 100) / 100;
    list[i]['discount'] = list[i]['totalAmount'] * list[i]['itemDiscount'];
    list[i]['percentage'] = list[i]['discount'] / 100;
    list[i]['itemAmount'] = Math.round((list[i]['totalAmount'] - list[i]['percentage']) * 100) / 100;
    list[i]['totalGenerale'] = Math.round((list[i]['itemCost'] * list[i]['itemBuy']) * 100) / 100;
    SetItems(list);
  }
  //addItem
  const addItem = () => {
    SetItems([...items, {
      idRow: v4(),
      itemName: {},
      itemDescription: "",
      itemDiscount: 0,
      itemQty: 0,
      itemRate: 0,
      itemCost: 0,
      itemAmount: 0,
      totalAmount: 0,
      discount: 0,
      percentage: 0,
      itemBuy: 0,
      itemWeight: "",
      totalGenerale: 0,
      totalCost: 0,
      stock: 0,
      itemOut: 0,
      newItemOut: 0,
    }]);
  }
  const addItemWhite = () => {
    SetItems([...items, {
      newDescription: "",
      idRow: v4(),
      itemName: {
        _id: "",
        itemName: ""
      },
      itemDescription: "",
      itemDiscount: 0,
      itemQty: 0,
      itemRate: 0,
      itemAmount: 0,
      itemCost: 0,
      totalAmount: 0,
      discount: 0,
      percentage: 0,
      itemBuy: 0,
      itemWeight: "",
      totalGenerale: 0,
      totalCost: 0,
      stock: 0,
      itemOut: 0,
      newItemOut: 0,
    }]);
  }
  const addItemRow = (i) => {
    const newItem = {
      idRow: v4(),
      itemName: {
        _id: "",
        itemName: ""
      },
      itemDescription: "",
      itemDiscount: 0,
      itemQty: 0,
      itemRate: 0,
      itemCost: 0,
      itemAmount: 0,
      totalAmount: 0,
      discount: 0,
      percentage: 0,
      itemBuy: 0,
      itemWeight: "",
      totalGenerale: 0,
      totalCost: 0,
      stock: 0,
      itemOut: 0,
      newItemOut: 0,
    }
    const update = [...items];
    update.splice(i + 1, 0, newItem);
    SetItems(update)
  }
  const addItemWhiteRow = (i) => {
    const newItem = {
      newDescription: "",
      idRow: v4(),
      itemName: {
        _id: "",
        itemName: ""
      },
      itemDescription: "",
      itemDiscount: 0,
      itemQty: 0,
      itemRate: 0,
      itemAmount: 0,
      itemCost: 0,
      totalAmount: 0,
      discount: 0,
      percentage: 0,
      itemBuy: 0,
      itemWeight: "",
      totalGenerale: 0,
      totalCost: 0,
      stock: 0,
      itemOut: 0,
      newItemOut: 0,
    }
    const update = [...items];
    update.splice(i + 1, 0, newItem);
    SetItems(update)
  }
  const handleDragEnd = (result) => {
    if (!result.destination) {
      return;
    }
    const newItems = [...items];
    const [removed] = newItems.splice(result.source.index, 1);
    newItems.splice(result.destination.index, 0, removed);
    SetItems(newItems)
  };
  const filterItemInformation = ItemInformation.filter(option => !items.find((row) => option._id === row.itemName?._id && option.typeItem === "Goods"))
  const [openAutocomplete2, setOpenAutocomplete2] = useState(false);
  const handleOpenOpenAutocomplete2 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete2(true);
  };
  const handleCloseOpenAutocomplete2 = () => {
    setOpenAutocomplete2(false);
  };
  const handleCreateItem = (newItem) => {
    setItemInformation([newItem, ...ItemInformation])
  }
  const [openBack, setOpenBack] = useState(false);

  const handleOpenBack = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    navigate('/InvoiceViewAdmin');
  };
  const handleCloseBack = () => {
    setOpenBack(false);
  };
  {/** item start */ }
  let status = statusInfo || 'Sent';
  const statusLower = String(statusInfo || '').trim().toLowerCase();
  const isExemptStatus = ['void', 'voided', 'decline', 'declined', 'free of charge'].includes(statusLower);
  const diffStatus = Math.round((parseFloat(totalInvoice) - parseFloat(total || 0)) * 100) / 100;
  if (!isExemptStatus && (statusInfo === 'Paid' || statusInfo === 'Partially-Paid' || statusInfo === 'Sent')) {
    if (diffStatus <= 0 && parseFloat(totalInvoice) !== 0) {
      status = 'Paid'
    } else if (parseFloat(total || 0) > 0 && diffStatus > 0) {
      status = 'Partially-Paid'
    } else {
      status = 'Sent'
    }
  }
  else if (statusInfo === 'Draft') {
    if (diffStatus <= 0 && parseFloat(totalInvoice) !== 0) {
      status = 'Paid'
    } else if (parseFloat(total || 0) > 0 && diffStatus > 0) {
      status = 'Partially-Paid'
    } else {
      status = 'Draft'
    }
  }
  else if (statusInfo === 'Pending') {
    if (diffStatus <= 0 && parseFloat(totalInvoice) !== 0) {
      status = 'Paid'
    } else if (parseFloat(total || 0) > 0 && diffStatus > 0) {
      status = 'Partially-Paid'
    } else {
      status = 'Pending'
    }
  }
  const handleShowAutocomplete = (idRow) => {
    SetItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: null,
        itemName: null
      },
      data: null,
      contentType: null,
      itemDescription: "",
      itemDiscount: 0,
      itemQty: 0,
      itemRate: 0,
      itemAmount: 0,
      itemCost: 0,
      totalAmount: 0,
      discount: 0,
      percentage: 0,
      itemBuy: 0,
      itemWeight: "",
      totalGenerale: 0,
      totalCost: 0,
      stock: 0,
      itemOut: 0,
      newItemOut: 0,
    } : row))
  }
  const handleShowAutocompleteDescription = (idRow) => {
    SetItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: null,
        itemName: 'empty'
      },
      data: null,
      contentType: null,
      itemDescription: "",
      itemDiscount: 0,
      itemQty: 0,
      itemRate: 0,
      itemAmount: 0,
      itemCost: 0,
      totalAmount: 0,
      discount: 0,
      percentage: 0,
      itemBuy: 0,
      itemWeight: "",
      totalGenerale: 0,
      totalCost: 0,
      stock: 0,
      itemOut: 0,
      newItemOut: 0,
    } : row))
  }

  const [openItemUpdate, setOpenItemUpdate] = useState(false);
  const [idItem, setIdItem] = useState(null)

  const handleOpenItemUpdate = async (id) => {
    setOpenItemUpdate(true);
    setIdItem(id);
  };

  const handleCloseItemUpdate = async () => {
    setOpenItemUpdate(false);
    if (idItem) {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-item/${idItem}`)
        SetItems(items => items.map((row) => row.itemName?._id === res.data.data._id ?
          {
            ...row,
            itemName: {
              _id: res.data.data._id,
              itemName: res.data.data.itemName
            },
            itemDescription: res.data.data.itemDescription,
            itemCost: res.data.data.itemCostPrice,
            itemRate: res.data.data.itemSellingPrice,
            stock: res.data.data.itemQuantity,
            totalAmount: row.itemQty * res.data.data.itemSellingPrice,
            discount: (row.itemQty * res.data.data.itemSellingPrice) * row.itemDiscount,
            percentage: ((row.itemQty * res.data.data.itemSellingPrice) * row.itemDiscount) / 100,
            itemAmount: (row.itemQty * res.data.data.itemSellingPrice) - (((row.itemQty * res.data.data.itemSellingPrice) * row.itemDiscount) / 100),
            totalCost: row.itemQty * res.data.data.itemCostPrice,
            totalGenerale: res.data.data.itemCostPrice * row.itemBuy
          } : row))
      } catch (error) {

      }
    }
  };
  {/** item End */ }
  const [open2, setOpen2] = useState(false);

  const handleOpenUpdateReason = (e) => {
    e.preventDefault()
    setOpen2(true);
  };
  const handleCloseUpdateReason = () => {
    setOpen2(false);
  };
  {/** Loading Start */ }
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [loadingUpdateItemOpenModal, setLoadingUpdateItemOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpen = () => {
    bypassGuard();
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
    }, 500);
  };
  const handleClose = () => {
    bypassGuard();
    setLoadingOpenModal(false);
    if (isNativeMobile()) {
      navigate('/InvoiceViewAdmin');
    } else {
      navigate(`/InvoiceViewAdminAll/${id}`);
    }
  };
  const handleCloseUpdateItem = () => {
    setLoadingUpdateItemOpenModal(false);
    setItemNewQty(0)
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  {/** Loading End */ }

  {/** Delete Row && Update Item Start */ }
  const deleteItem = async (idRow) => {
    SetItems(items => items.filter((Item) => Item.idRow !== idRow));
  };
  {/** Delete Row && Update Item End */ }

  {/** Update Existing row start */ }
  {/** Update Existing row End */ }
  {/**Update New Row End*/ }

  useEffect(() => {
    const result1 = items.reduce((sum, row) => sum + (parseFloat(row.itemAmount) || 0), 0)
    setSubTotal(result1.toFixed(2))
    const calculatedTax = CheckTvA ? Math.round(result1 * 0.16 * 100) / 100 : 0
    setTax(calculatedTax)
    let newTotal = Math.round((parseFloat(result1) + calculatedTax + parseFloat(shipping || 0) + parseFloat(adjustmentNumber || 0)) * 100) / 100
    setTotalInvoice(newTotal)
    let newBalance = Math.round((newTotal - (parseFloat(total) || 0)) * 100) / 100
    setBalanceDue(newBalance)
  }, [items, CheckTvA, shipping, adjustmentNumber, total])
  useEffect(() => {
    if (totalInvoice) {
      const wholePart = Math.floor(totalInvoice)
      const fractionalPart = (totalInvoice % 1).toFixed(2).split('.')[1];
      const wholeWords = numberToWords.toWords(wholePart)
      const fractionalWords = numberToWords.toWords(fractionalPart)
      setTotalW(`${wholeWords} and ${fractionalWords} cents`)
    }
  }, [totalInvoice])
  const [reason, setReason] = useState("");
  const dateComment = new Date();
  const [hideBack, setHideBack] = useState('');
  const invoiceName = "INV-" + String(invoiceNumber).padStart(6, '0')
  const handleCreateComment = async () => {
    const data = {
      idInfo: id,
      person: user.data.userName + ' Modify INVOICE ',
      reason: 'INV-' + String(invoiceNumber).padStart(6, '0') + ' ' + reason,
      dateNotification: dateComment
    };
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification/`, data)
    } catch (error) {
      console.log(error)
    }
  }

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    const custName = customerName?.customerName || (typeof customerName === 'string' ? customerName : '');
    if (!custName || custName.trim() === '' || custName === 'undefined' || custName === 'null') {
      toast.error('Please select a valid Customer Name before saving.');
      return;
    }
    const itemsWithoutData = items.map(({ data, contentType, ...rest }) => rest);
    // Rule 152: Never send client-cached total (paid) or balanceDue on invoice update;
    // the backend derives them authoritatively from linked non-voided payments.
    const data = {
      customerName,
      invoiceNumber,
      invoiceSubject,
      invoiceDefect,
      items: itemsWithoutData,
      subTotal,
      status, invoiceDate, invoiceDueDate,
      totalW, invoiceName,
      noteInfo, actionTaken,
      note, shipping, adjustment, adjustmentNumber, totalInvoice, CheckTvA, tax, terms, includeLetter: Boolean(includeLetter), attachedLetter: attachedLetter || '', updateS: false
    };

    if (navigator.onLine) {
      try {
        const res = await axios.put(`${ENDPOINT_URL}/update-invoice/${id}`, data);
        if (res) {
          const syncedDoc = res.data?.data || data;
          handleCreateComment();
          await db.invoiceSchema.update(data.invoiceNumber, {
            ...syncedDoc,
            updateS: true
          });
          handleOpen();
        }
      } catch (error) {
        console.error("Error updating invoice:", error);
        handleError();
      }
    } else {
      try {
        await db.invoiceSchema.update(data.invoiceNumber, {
          ...data,
          updateS: false
        });
        handleOpen();
      } catch (error) {
        console.error("Error updating local invoice:", error);
        handleError();
      }
    }
  }
  const formSnapshot = JSON.stringify({
    customerId: customerName?._id || customerName || null,
    invoiceDate: invoiceDate ? String(invoiceDate) : '',
    invoiceDueDate: invoiceDueDate ? String(invoiceDueDate) : '',
    invoiceSubject: invoiceSubject || '',
    invoiceDefect: invoiceDefect || '',
    items: (items || []).map(({ data, contentType, ...rest }) => rest),
    status: status || '',
    note: note || '',
    shipping: shipping || 0,
    adjustment: adjustment || '',
    adjustmentNumber: adjustmentNumber || 0,
    terms: terms || '',
    noteInfo: noteInfo || '',
    actionTaken: actionTaken || '',
    CheckTvA: Boolean(CheckTvA),
  });

  useEffect(() => {
    if (!initialLoaded) return undefined;
    if (initialSnapshotRef.current !== null) return undefined;
    const t = setTimeout(() => {
      initialSnapshotRef.current = formSnapshot;
    }, 150);
    return () => clearTimeout(t);
  }, [initialLoaded, formSnapshot]);

  const isDirty = Boolean(
    initialLoaded &&
    initialSnapshotRef.current !== null &&
    formSnapshot !== initialSnapshotRef.current
  );

  const { bypassGuard, UnsavedDialog } = useUnsavedChangesGuard({
    isDirty,
    entityLabel: 'invoice edits',
    onSave: () => {
      if (isMobile) {
        handleSubmitEdit({ preventDefault: () => {} });
      } else {
        setOpen2(true);
      }
    }
  });

  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [search2, setSearch2] = useState('');
  const handleSearch2 = (e) => {
    const value = e.target.value
    setSearch2(value)
  }
  const newArray2 = search2 !== '' ? items.filter((Item) =>
    Item.itemName && Item.itemName.itemName.toLowerCase().includes(search2.toLowerCase()) ||
    Item.itemDescription && Item.itemDescription.toLowerCase().includes(search2.toLowerCase()) ||
    Item.newDescription && Item.newDescription.toLowerCase().includes(search2.toLowerCase())
  ) : items

  const AutocompletePaper_1 = useCallback(({ children, ...other }) => (

                                                              <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                                                {children}
                                                                <div>
                                                                  <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                                                    ADD NEW Item
                                                                  </button>
                                                                </div>
                                                              </Box>
                                                            ), [user?.data?.role]);

  if (isLocked) {
    const isCEO = (user?.data?.role || '').toUpperCase() === 'CEO' || (user?.data?.userName || '').toUpperCase() === 'GG';
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', backgroundColor: 'rgba(0,0,0,0.85)', color: 'white', position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 9999 }}>
        <h2 style={{ marginBottom: '10px' }}>{lockError || 'This document is currently being edited by another user.'}</h2>
        <p style={{ color: '#ccc', marginBottom: '20px' }}>
          {isCEO 
            ? 'Please wait until they are finished, or force unlock if you need immediate access.' 
            : 'Please wait until they are finished editing this document.'}
        </p>
        <div style={{ display: 'flex', gap: '15px' }}>
          <Button variant="contained" color="primary" onClick={() => { window.dispatchEvent(new CustomEvent('gg-force-bypass-unsaved')); if (window.history.length > 1) navigate(-1); else navigate('/InvoiceViewAdmin'); }}>Go Back</Button>
          <Button variant="outlined" onClick={retryLock} sx={{ borderColor: '#93c5fd', color: '#93c5fd', '&:hover': { bgcolor: 'rgba(147, 197, 253, 0.1)', borderColor: '#60a5fa' } }}>Retry</Button>
          {isCEO && (
            <Button variant="outlined" color="error" onClick={forceRelease} sx={{ borderColor: '#ef4444', color: '#ef4444', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)', borderColor: '#dc2626' } }}>Force Unlock / Take Over</Button>
          )}
        </div>
      </div>
    );
  }


  if (isMobile) {
    const formatMoney = (amount) => {
      const num = Number(amount) || 0;
      return '$ ' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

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
            <IconButton onClick={() => isNativeMobile() ? navigate('/InvoiceViewAdmin') : (window.history.length > 1 ? navigate(-1) : navigate('/InvoiceViewAdmin'))} sx={{ color: '#ffffff', p: 0.5 }}>
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                Edit Invoice
              </Typography>
              <Typography variant="caption" sx={{ color: '#E0E7FF' }}>
                INV-{String(invoiceNumber).padStart(6, '0')}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={handleSubmitEdit}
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
          {/* Card 1: Invoice Overview */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Invoice Overview
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
              {customerName?.customerName || (typeof customerName === 'string' ? customerName : 'Select Customer')}
            </Typography>
            {(customerName?.billingAddress || customerName?.address) && (
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                {customerName?.billingAddress || customerName?.address}
              </Typography>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <FormControlLabel
                control={<Checkbox size="small" checked={CheckTvA} onChange={(e) => setCheckTvA(e.target.checked)} />}
                label={<Typography variant="body2" sx={{ color: '#64748B' }}>TVA @ 16%:</Typography>}
              />
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>{formatMoney(tax)}</Typography>
            </Box>

            <Divider sx={{ my: 1.5 }} />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Invoice Date"
                    value={invoiceDate ? dayjs(invoiceDate) : null}
                    onChange={(date) => setInvoiceDate(date)}
                    slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                    format="DD/MM/YYYY"
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={6}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Due Date"
                    value={invoiceDueDate ? dayjs(invoiceDueDate) : null}
                    onChange={(date) => setInvoiceDueDate(date)}
                    slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                    format="DD/MM/YYYY"
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  label="Subject / Reference"
                  value={invoiceSubject || ''}
                  onChange={(e) => setInvoiceSubject(e.target.value)}
                />
              </Grid>
            </Grid>
          </Card>

          {/* Card 2: Line Items */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                Line Items ({items.length})
              </Typography>
            </Box>

            {items.map((it, idx) => {
              const name = it?.itemName?.itemName || it?.itemName?.name || it?.newDescription || `Item #${idx + 1}`;
              const desc = it?.itemDescription || '';
              const qty = Number(it?.itemQty || 1);
              const rate = Number(it?.itemRate || 0);
              const amount = Number(it?.itemAmount || (qty * rate));

              return (
                <Box key={it.idRow || idx} sx={{ py: 1.5, borderBottom: idx < items.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ flex: 1, pr: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                        {name}
                      </Typography>
                      {desc && (
                        <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                          {desc}
                        </Typography>
                      )}
                    </Box>
                    <IconButton size="small" onClick={() => deleteItem(it.idRow)} sx={{ color: '#EF4444' }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 2, px: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => {
                          const newQty = Math.max(1, qty - 1);
                          const newAmount = Math.round(newQty * rate * 100) / 100;
                          SetItems(prev => prev.map(itemRow => itemRow.idRow === it.idRow ? { ...itemRow, itemQty: newQty, itemAmount: newAmount, totalAmount: newAmount } : itemRow));
                        }}
                      >
                        -
                      </IconButton>
                      <Typography variant="body2" sx={{ fontWeight: 700, px: 1.5, minWidth: 20, textAlign: 'center' }}>
                        {qty}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => {
                          const newQty = qty + 1;
                          const newAmount = Math.round(newQty * rate * 100) / 100;
                          SetItems(prev => prev.map(itemRow => itemRow.idRow === it.idRow ? { ...itemRow, itemQty: newQty, itemAmount: newAmount, totalAmount: newAmount } : itemRow));
                        }}
                      >
                        +
                      </IconButton>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TextField
                        size="small"
                        label="Rate"
                        type="number"
                        value={rate || ''}
                        onChange={(e) => {
                          const newRate = Number(e.target.value) || 0;
                          const newAmount = Math.round(qty * newRate * 100) / 100;
                          SetItems(prev => prev.map(itemRow => itemRow.idRow === it.idRow ? { ...itemRow, itemRate: newRate, itemAmount: newAmount, totalAmount: newAmount } : itemRow));
                        }}
                        sx={{ width: 100 }}
                      />
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#30368a', minWidth: 70, textAlign: 'right' }}>
                        {formatMoney(amount)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              );
            })}

            {/* Add Item Autocomplete */}
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px dashed #E2E8F0' }}>
              <Autocomplete
                size="small"
                options={ItemInformation || []}
                getOptionLabel={(option) => option.itemName || option.name || ''}
                onChange={(e, val) => {
                  if (val) {
                    const rate = Number(val.rate || val.sellingPrice || val.price || 0);
                    SetItems(prev => [...prev, {
                      idRow: v4(),
                      itemName: { _id: val._id, itemName: val.itemName },
                      itemDescription: val.itemDescription || '',
                      itemQty: 1,
                      itemRate: rate,
                      itemAmount: rate,
                      totalAmount: rate,
                      itemDiscount: 0,
                      itemCost: val.cost || 0,
                      discount: 0,
                      percentage: 0,
                      itemBuy: 0,
                      itemWeight: '',
                      totalGenerale: 0,
                      totalCost: 0,
                      stock: val.stock || 0,
                      itemOut: 0,
                      newItemOut: 0,
                    }]);
                  }
                }}
                renderInput={(params) => (
                  <TextField {...params} placeholder="+ Add Item from Inventory..." size="small" />
                )}
              />
            </Box>
          </Card>

          {/* Card 3: Financial Summary */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Financial Summary
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ color: '#64748B' }}>Sub Total:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>{formatMoney(subTotal)}</Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" sx={{ color: '#64748B' }}>Adjustment / Labor:</Typography>
              <TextField
                size="small"
                type="number"
                value={adjustmentNumber || ''}
                onChange={(e) => setAdjustmentNumber(e.target.value)}
                sx={{ width: 110 }}
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="body2" sx={{ color: '#64748B' }}>Shipping / Other:</Typography>
              <TextField
                size="small"
                type="number"
                value={shipping || ''}
                onChange={(e) => setShipping(e.target.value)}
                sx={{ width: 110 }}
              />
            </Box>

            <Divider sx={{ my: 1.5 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>Total Invoice:</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#30368a' }}>{formatMoney(totalInvoice)}</Typography>
            </Box>

            {balanceDue > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#EF4444' }}>Balance Due:</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#EF4444' }}>{formatMoney(balanceDue)}</Typography>
              </Box>
            )}
          </Card>

          {/* Card 4: Notes & Terms */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 3, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Notes & Terms
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={2}
              size="small"
              label="Customer Notes"
              value={note || ''}
              onChange={(e) => setNote(e.target.value)}
              sx={{ mb: 1.5 }}
            />
            <TextField
              fullWidth
              multiline
              rows={2}
              size="small"
              label="Terms & Conditions"
              value={terms || ''}
              onChange={(e) => setTerms(e.target.value)}
            />
          </Card>
        </Box>

        {/* Sticky Bottom Save Action */}
        <Box
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            p: 2,
            backgroundColor: '#ffffff',
            boxShadow: '0 -4px 16px rgba(0,0,0,0.08)',
            display: 'flex',
            justifyContent: 'center'
          }}
        >
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSubmitEdit}
            disabled={loading}
            sx={{
              backgroundColor: '#30368a',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1rem',
              py: 1.2,
              borderRadius: 3,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(48, 54, 138, 0.3)',
              '&:hover': { backgroundColor: '#20265b' }
            }}
          >
            {loading ? 'Saving...' : 'Update Invoice'}
          </Button>
        </Box>
        {UnsavedDialog}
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
              update invoice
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
        <Drawer variant="permanent" open={sideBar}>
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
                  <Grid item xs={3}>
                    {
                      customerName !== null ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <p>{customerName.customerName}</p>
                          <BlackTooltip title="Clear" placement='top'>
                            <IconButton onClick={handleClearCustomer} style={{ position: 'relative', float: 'right' }}>
                              <RemoveCircleOutline style={{ color: '#202a5a' }} />
                            </IconButton>
                          </BlackTooltip>
                        </div>

                      ) : (
                        <Autocomplete
                          disableClearable
                          options={customer}
                          getOptionLabel={(option) => option.Customer}
                          onChange={(e, newValue) => {
                            handleChangeCustomer(newValue);
                          }}
                          renderInput={(params) => <TextField {...params} label="Customer Name" required />}
                        />
                      )
                    }
                  </Grid>
                  <Grid item xs={3}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                      <InputLabel htmlFor="invoiceNumber">Invoice Number</InputLabel>
                      <OutlinedInput
                        disabled={user.data.role !== 'CEO'}
                        type='number'
                        id='invoiceNumber'
                        name='invoiceNumber'
                        label='Invoice Number'
                        value={invoiceNumber}
                        onChange={(e) => setInvoiceNumber(e.target.value)}
                        startAdornment={<InputAdornment position="start">INV-</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={3}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          disabled={user.data.role !== 'CEO'}
                          id='invoiceDate'
                          name='invoiceDate'
                          label='Date'
                          value={dayjs(invoiceDate)}
                          onChange={(date) => setInvoiceDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={3}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          disabled={user.data.role !== 'CEO'}
                          id='invoiceDueDate'
                          name='invoiceDueDate'
                          label='Due Date'
                          value={dayjs(invoiceDueDate)}
                          onChange={(date) => setInvoiceDueDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={6}>
                    <SmartTextInput
                      id='invoiceSubject'
                      name='invoiceSubject'
                      label='Subject'
                      presetKey='subjects'
                      value={invoiceSubject}
                      onChange={(val) => setInvoiceSubject(val)}
                      mode="upper"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <SmartTextInput
                      id='invoiceDefect'
                      name='invoiceDefect'
                      label='Defect'
                      presetKey='defects'
                      value={invoiceDefect}
                      onChange={(val) => setInvoiceDefect(val)}
                      mode="upper"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <SmartTextInput
                      id='noteInfo'
                      name='noteInfo'
                      label='Invoice Note'
                      multiline
                      rows={3}
                      value={noteInfo}
                      onChange={(val) => setNoteInfo(val)}
                      mode="upper"
                    />
                  </Grid>
                  {
                    actionTaken !== undefined ?
                      <Grid item xs={6}>
                        <TextField
                          id='actionTaken'
                          name='actionTaken'
                          multiline
                          rows={3}
                          value={actionTaken !== undefined ? actionTaken : ''}
                          label='Action'
                          onChange={(e) => setActionTaken(e.target.value)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                        />
                      </Grid>
                      : null}
                  <Grid item xs={12}>
                    <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                      <TextField
                        label='Search'
                        id='search2'
                        value={search2}
                        variant="standard"
                        onChange={handleSearch2}
                      />
                    </section>
                  </Grid>
                  <Grid item xs={12}>
                    <div style={{ display: 'block', position: 'fixed', zIndex: 1, float: 'right', right: '-5px', top: '400px' }}>
                      <section>
                        <BlackTooltip title="Add" placement="top">
                          <IconButton onClick={addItem}>
                            <Add className='btn1' style={{ fontSize: '40px' }} />
                          </IconButton>
                        </BlackTooltip>
                      </section>
                      <section>
                        <BlackTooltip title="Add" placement="bottom">
                          <IconButton onClick={addItemWhite}>
                            <Add className='btn1' style={{ backgroundColor: 'gray', fontSize: '40px' }} />
                          </IconButton>
                        </BlackTooltip>
                      </section>
                      <section>
                        <BlackTooltip title="ITEM LIST" placement="left">
                          <IconButton onClick={toggleShop}>
                            <SearchIcon className='btn1' style={{ backgroundColor: '#202a5a', fontSize: '40px' }} />
                          </IconButton>
                        </BlackTooltip>
                      </section>
                    </div>
                    {
                      user.data.role === 'CEO' ?
                        (<div>
                          <DragDropContext onDragEnd={handleDragEnd}>
                            <table className='tableInfo10' style={{ marginLeft: '-20px' }}>
                              <thead>
                                <tr>
                                  <th>#</th>
                                  <th>Item</th>
                                  <th>Stock-A</th>
                                  <th>Quantity</th>
                                  <th>Rate</th>
                                  <th>Discount %</th>
                                  <th>Amount</th>
                                  <th>Action</th>
                                </tr>
                              </thead>
                              <Droppable droppableId="droppable" >
                                {(provided, snapshot) => (
                                  <tbody
                                    id="droppable"
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                  >
                                    {newArray2.map((Item, i) => (
                                      <Draggable key={Item.idRow} draggableId={`droppable${Item.idRow}`} index={i}>
                                        {(provided, snapshot) => (
                                          <tr
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                          >
                                            {
                                              (Item.newDescription !== undefined && (!Item.itemName?._id || Item.itemName?.itemName === 'empty' || !Item.itemName)) ? (
                                                <>
                                                  <td {...provided.dragHandleProps} ><DragIndicatorRounded /></td>
                                                  <td colSpan={6}><TextField
                                                    required
                                                    name='newDescription' id='newDescription'
                                                    value={Item.newDescription}
                                                    onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                    size="small"
                                                    sx={{ width: '100%', backgroundColor: 'white', fontSize: 12 }}
                                                  /></td>
                                                  <td >
                                                    <LightTooltip title="Delete" sx={{}}>
                                                      <IconButton onClick={() => deleteItem(Item.idRow)} >
                                                        <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                      </IconButton>
                                                    </LightTooltip>
                                                  </td>
                                                </>
                                              ) : (
                                                <>
                                                  <td {...provided.dragHandleProps} ><DragIndicatorRounded /></td>
                                                  <td style={{ height: '100px' }}>
                                                    {
                                                      (Boolean(Item.itemName?._id || (typeof Item.itemName === 'string' && Item.itemName.trim() !== '') || (Item.itemName?.itemName && String(Item.itemName.itemName).trim() !== '') || (Item.itemDescription && String(Item.itemDescription).trim() !== ''))) ? (
                                                        (
                                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                              <ItemThumbnail
                                                                itemId={Item.itemName?._id}
                                                                initialData={Item.data}
                                                                initialType={Item.contentType}
                                                              />
                                                              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                                                <Typography hidden={Item.itemName ? String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' : ''} sx={{ fontSize: '20px', fontWeight: 'bold' }}>
                                                                  {Item.itemName?.itemName && String(Item.itemName.itemName).trim().toLowerCase() !== 'empty' ? Item.itemName.itemName.toUpperCase() : ''}
                                                                </Typography>
                                                                <TextField
                                                                  name='itemDescription' id='itemDescription'
                                                                  value={Item.itemDescription}
                                                                  multiline
                                                                  rows={3}
                                                                  onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                                  size="small"
                                                                  sx={{ width: '250px', backgroundColor: 'white', fontSize: 12 }}
                                                                />
                                                              </Box>
                                                            </Box>
                                                            <div>
                                                              <BlackTooltip title="Clear" placement='top'>
                                                                <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                                                                  <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                                </IconButton>
                                                              </BlackTooltip>
                                                              {
                                                                Item.itemName?._id && (
                                                                  <BlackTooltip title="Edit" placement='bottom'>
                                                                    <IconButton onClick={() => handleOpenItemUpdate(Item.itemName?._id)} style={{ position: 'relative', float: 'right' }}>
                                                                      <Edit style={{ color: '#202a5a' }} />
                                                                    </IconButton>
                                                                  </BlackTooltip>
                                                                )
                                                              }

                                                            </div>
                                                          </div>)
                                                      ) : (
                                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                                          <Autocomplete
                                                            disableClearable
                                                            options={filterItemInformation}
                                                            getOptionLabel={(option) => option.itemName + '/' + option.itemBrand}
                                                            renderOption={(props, option) => (<Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>{option.itemName + '/' + option.itemBrand}</Box>)}
                                                            renderInput={(params) =>
                                                              <TextField multiline
                                                                rows={4} {...params} required
                                                              />}
                                                            inputValue={inputValue}
                                                            onInputChange={(event, newInputValue) => {
                                                              setInputValue(newInputValue);
                                                            }}
                                                            filterOptions={(options, { inputValue }) => {
                                                              return options.filter(
                                                                (option) =>
                                                                  option.itemName.toLowerCase().includes(inputValue.toLowerCase()) ||
                                                                  option.itemBrand.toLowerCase().includes(inputValue.toLowerCase()) ||
                                                                  option.itemDescription.toLowerCase().includes(inputValue.toLowerCase())
                                                              )
                                                            }}
                                                            onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                                                            size="small"
                                                            PaperComponent={AutocompletePaper_1}
                                                            sx={{ width: '470px', backgroundColor: 'white' }}
                                                          />
                                                          <BlackTooltip title="Clear" placement='top'>
                                                            <IconButton onClick={() => handleShowAutocompleteDescription(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                                                              <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                            </IconButton>
                                                          </BlackTooltip>
                                                        </div>
                                                      )
                                                    }

                                                  </td>
                                                  <td>
                                                    <TextField
                                                      disabled
                                                      name='stock' id='stock'
                                                      value={Item.stock}

                                                      onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                      size="small"
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td>
                                                    <TextField
                                                      name='itemQty' id='itemQty'
                                                      onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                      size="small"

                                                      value={Item.itemQty}
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td >
                                                    <TextField
                                                      name='itemRate' id='itemRate'
                                                      value={Item.itemRate}
                                                      onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                      size="small"
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td >
                                                    <TextField
                                                      name='itemDiscount' id='itemDiscount'
                                                      value={Item.itemDiscount}
                                                      onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                      size="small"

                                                      placeholder='1 to 5 %'
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td id='amountTotalInvoice'>{(parseFloat(Item.itemAmount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                  <td >
                                                    <LightTooltip title="Delete" sx={{}}>
                                                      <IconButton onClick={() => deleteItem(Item.idRow)} >
                                                        <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                      </IconButton>
                                                    </LightTooltip>
                                                    <span style={{ display: 'flex' }}>
                                                      <BlackTooltip title="New-Row" placement="bottom">
                                                        <IconButton onClick={() => addItemRow(i)}>
                                                          <Add style={{ color: '#202a5a' }} />
                                                        </IconButton>
                                                      </BlackTooltip>
                                                      <BlackTooltip title="Blank-Row" placement="bottom">
                                                        <IconButton onClick={() => addItemWhiteRow(i)}>
                                                          <Add style={{ color: 'gray' }} />
                                                        </IconButton>
                                                      </BlackTooltip>
                                                    </span>
                                                  </td>
                                                </>
                                              )
                                            }
                                          </tr>
                                        )}
                                      </Draggable>
                                    ))}
                                    {provided.placeholder}
                                  </tbody>
                                )}
                              </Droppable>
                            </table>
                          </DragDropContext>
                        </div>)
                        :
                        (<div>
                          <DragDropContext onDragEnd={handleDragEnd}>
                            <table className='tableInfo10' style={{ marginLeft: '-20px' }}>
                              <thead>
                                <tr>
                                  <th>#</th>
                                  <th>Item</th>
                                  <th>Stock-A</th>
                                  <th>Quantity</th>
                                  <th>Rate</th>
                                  <th>Discount %</th>
                                  <th>Amount</th>
                                  <th>Action</th>
                                </tr>
                              </thead>
                              <Droppable droppableId="droppable" >
                                {(provided, snapshot) => (
                                  <tbody
                                    id="droppable"
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                  >
                                    {newArray2.map((Item, i) => (
                                      <Draggable key={Item.idRow} draggableId={`droppable${Item.idRow}`} index={i}>
                                        {(provided, snapshot) => (
                                          <tr
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                          >
                                            {
                                              (Item.newDescription !== undefined && (!Item.itemName?._id || Item.itemName?.itemName === 'empty' || !Item.itemName)) ? (
                                                <>
                                                  <td {...provided.dragHandleProps} ><DragIndicatorRounded /></td>
                                                  <td colSpan={6}><TextField
                                                    required
                                                    name='newDescription' id='newDescription'
                                                    value={Item.newDescription}
                                                    onChange={(e) => handleChange(e, Item.idRow)}
                                                    size="small"
                                                    disabled={user.data.role === 'User'}
                                                    sx={{ width: '100%', backgroundColor: 'white', fontSize: 12 }}
                                                  /></td>
                                                  <td >
                                                    <LightTooltip title="Delete" sx={{}}>
                                                      <IconButton onClick={() => deleteItem(Item.idRow)} >
                                                        <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                      </IconButton>
                                                    </LightTooltip>
                                                  </td>
                                                </>
                                              ) : (
                                                <>
                                                  <td {...provided.dragHandleProps} ><DragIndicatorRounded /></td>
                                                  <td style={{ height: '100px' }}>
                                                    {
                                                      (Boolean(Item.itemName?._id || (typeof Item.itemName === 'string' && Item.itemName.trim() !== '') || (Item.itemName?.itemName && String(Item.itemName.itemName).trim() !== '') || (Item.itemDescription && String(Item.itemDescription).trim() !== ''))) ? (
                                                        (
                                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                              <ItemThumbnail
                                                                itemId={Item.itemName?._id}
                                                                initialData={Item.data}
                                                                initialType={Item.contentType}
                                                              />
                                                              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                                                <Typography hidden={Item.itemName ? String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' : ''} sx={{ fontSize: '20px', fontWeight: 'bold' }}>
                                                                  {Item.itemName?.itemName && String(Item.itemName.itemName).trim().toLowerCase() !== 'empty' ? Item.itemName.itemName.toUpperCase() : ''}
                                                                </Typography>
                                                                <TextField
                                                                  name='itemDescription' id='itemDescription'
                                                                  value={Item.itemDescription}
                                                                  multiline
                                                                  rows={3}
                                                                  onChange={(e) => handleChange(e, Item.idRow)}
                                                                  size="small"
                                                                  sx={{ width: '250px', backgroundColor: 'white', fontSize: 12 }}
                                                                />
                                                              </Box>
                                                            </Box>
                                                            <div>
                                                              <BlackTooltip title="Clear" placement='top'>
                                                                <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                                                                  <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                                </IconButton>
                                                              </BlackTooltip>
                                                              {
                                                                Item.itemName?._id && (
                                                                  <BlackTooltip title="Edit" placement='bottom'>
                                                                    <IconButton onClick={() => handleOpenItemUpdate(Item.itemName?._id)} style={{ position: 'relative', float: 'right' }}>
                                                                      <Edit style={{ color: '#202a5a' }} />
                                                                    </IconButton>
                                                                  </BlackTooltip>
                                                                )
                                                              }

                                                            </div>
                                                          </div>)
                                                      ) : (
                                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                                          <Autocomplete
                                                            disableClearable
                                                            options={filterItemInformation}
                                                            getOptionLabel={(option) => option.itemName + '/' + option.itemBrand}
                                                            renderOption={(props, option) => (<Box {...props}>{option.itemName + '/' + option.itemBrand}</Box>)}
                                                            renderInput={(params) =>
                                                              <TextField multiline
                                                                rows={4} {...params}
                                                              />}
                                                            inputValue={inputValue}
                                                            onInputChange={(event, newInputValue) => {
                                                              setInputValue(newInputValue);
                                                            }}
                                                            filterOptions={(options, { inputValue }) => {
                                                              return options.filter(
                                                                (option) =>
                                                                  option.itemName.toLowerCase().includes(inputValue.toLowerCase()) ||
                                                                  option.itemBrand.toLowerCase().includes(inputValue.toLowerCase()) ||
                                                                  option.itemDescription.toLowerCase().includes(inputValue.toLowerCase())
                                                              )
                                                            }}
                                                            onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                                                            size="small"
                                                            PaperComponent={AutocompletePaper_1}
                                                            sx={{ width: '470px', backgroundColor: 'white' }}
                                                          />
                                                          <BlackTooltip title="Clear" placement='top'>
                                                            <IconButton onClick={() => handleShowAutocompleteDescription(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                                                              <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                            </IconButton>
                                                          </BlackTooltip>
                                                        </div>
                                                      )
                                                    }

                                                  </td>
                                                  <td>
                                                    <TextField
                                                      disabled
                                                      name='stock' id='stock'
                                                      value={Item.stock}

                                                      onChange={(e) => handleChange(e, Item.idRow)}
                                                      size="small"
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td>
                                                    <TextField
                                                      name='itemQty' id='itemQty'
                                                      onChange={(e) => handleChange(e, Item.idRow)}
                                                      size="small"

                                                      value={Item.itemQty}
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td >
                                                    <TextField
                                                      name='itemRate' id='itemRate'
                                                      value={Item.itemRate}
                                                      onChange={(e) => handleChange(e, Item.idRow)}
                                                      size="small"
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td >
                                                    <TextField
                                                      name='itemDiscount' id='itemDiscount'
                                                      value={Item.itemDiscount}
                                                      onChange={(e) => handleChange(e, Item.idRow)}
                                                      size="small"

                                                      placeholder='1 to 5 %'
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                  <td id='amountTotalInvoice'>{(parseFloat(Item.itemAmount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                  <td >
                                                    <LightTooltip title="Delete" sx={{}}>
                                                      <IconButton onClick={() => deleteItem(Item.idRow)} >
                                                        <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                      </IconButton>
                                                    </LightTooltip>
                                                    <span style={{ display: 'flex' }}>
                                                      <BlackTooltip title="New-Row" placement="bottom">
                                                        <IconButton onClick={() => addItemRow(i)}>
                                                          <Add style={{ color: '#202a5a' }} />
                                                        </IconButton>
                                                      </BlackTooltip>
                                                      <BlackTooltip title="Blank-Row" placement="bottom">
                                                        <IconButton onClick={() => addItemWhiteRow(i)}>
                                                          <Add style={{ color: 'gray' }} />
                                                        </IconButton>
                                                      </BlackTooltip>
                                                    </span>
                                                  </td>
                                                </>
                                              )
                                            }
                                          </tr>
                                        )}
                                      </Draggable>
                                    ))}
                                    {provided.placeholder}
                                  </tbody>
                                )}
                              </Droppable>
                            </table>
                          </DragDropContext>
                        </div>)
                    }
                  </Grid>
                  <Grid item xs={12}>
                    <div style={{ display: 'flex', gap: '20px', justifyContent: 'space-between' }}>
                      <SmartTextInput
                      id='note'
                      name='note'
                      label='Note'
                      multiline
                      rows={3}
                      value={note}
                      onChange={(val) => setNote(val)}
                      mode="upper"
                    />
                      <table className="firstTable" style={{ borderCollapse: 'collapse', width: '100%' }}>
                        <tbody>
                          <tr style={{ borderBottom: '1px solid black' }}>
                            <th style={{ textAlign: 'left' }}>Sub-Total</th>
                            <td align="center">
                              <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                <OutlinedInput
                                  disabled
                                  type='number'
                                  id='subTotal'
                                  size="small"
                                  name='subTotal'
                                  value={subTotal}
                                  startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                />
                              </FormControl>
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid black' }}>
                            <th style={{ textAlign: 'left' }}>Shipping Fees</th>
                            <td align="center">
                              <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                <OutlinedInput
                                  id='shipping'
                                  size="small"
                                  value={shipping}
                                  name='shipping'
                                  onChange={(e) => setShipping(e.target.value)}
                                  startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                />
                              </FormControl>
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid black' }}>
                            <th>      <TextField
                              name='adjustment' id='adjustment'
                              size="small"
                              value={adjustment}
                              onChange={(e) => setAdjustment(e.target.value)}
                              sx={{ width: '250px', backgroundColor: 'white' }}
                            /></th>
                            <td style={{ borderBottom: '1px solid black' }}>
                              <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                <OutlinedInput
                                  id='adjustmentNumber'
                                  size="small"
                                  value={adjustmentNumber}
                                  name='adjustmentNumber'
                                  onChange={(e) => setAdjustmentNumber(e.target.value)}
                                  startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                />
                              </FormControl>
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid black' }}>
                            <th style={{ textAlign: 'left' }}>
                              <FormControlLabel
                                control={<Checkbox checked={CheckTvA} onChange={(e) => setCheckTvA(e.target.checked)} />}
                                label="TVA @ 16%"
                              />
                            </th>
                            <td align="center">
                              <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                <OutlinedInput disabled type='number' id='tax' size="small" name='tax' value={tax} startAdornment={<InputAdornment position="start">$</InputAdornment>} />
                              </FormControl>
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid black' }}>
                            <th style={{ textAlign: 'left' }}>Total</th>
                            <td align="center">

                              <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                <OutlinedInput
                                  disabled
                                  type='number'
                                  id='totalInvoice'
                                  size="small"
                                  name='totalInvoice'
                                  value={totalInvoice}
                                  startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                />
                              </FormControl>
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid black' }}>
                            <th style={{ textAlign: 'left' }}>Balance Due</th>
                            <td align="center">
                              <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                <OutlinedInput
                                  type='number'
                                  id='balanceDue'
                                  size="small"
                                  name='balanceDue'
                                  value={balanceDue}
                                  startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                />
                              </FormControl>
                            </td>
                          </tr>
                          <tr>
                            <th style={{ textAlign: 'left' }}>Total In Words</th>
                            <td>
                              <TextField
                                required
                                name="totalW" id="totalW"
                                value={totalW}
                                multiline
                                sx={{ width: '100%', backgroundColor: 'white' }}
                                maxRows={3}
                              />
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      id='terms'
                      name='terms'
                      multiline
                      rows={4}
                      value={terms}
                      label='Invoice Terms'
                      onChange={(e) => setTerms(e.target.value)}
                      sx={{ width: '60%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <CoverLetterEditor
                    includeLetter={includeLetter}
                    setIncludeLetter={setIncludeLetter}
                    attachedLetter={attachedLetter}
                    setAttachedLetter={setAttachedLetter}
                    documentLabel="Invoice"
                  />
                  <Grid item xs={12}>
                    <button className='btnCustomer6' style={{ width: '100%' }}>Save</button>
                  </Grid>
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
              <Typography>Do you want to stop Updating invoice ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop updating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/InvoiceViewAdmin')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
            </Grid>
            <Grid item xs={6}>
              <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{ width: '100%' }}>No</button>
            </Grid>
          </Grid>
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
          <form onSubmit={handleSubmitEdit}>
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
              <Grid item xs={12}>
                <button type='submit' className='btnCustomer' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>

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
      {/** Side Shop Drawer */}
      <SideDrawer
        anchor="right"
        open={shopOpen}
        onClose={toggleShop}
        PaperProps={{
          sx: { width: '500px', backgroundColor: '#f5f5f5', padding: '20px' },
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" component="div">
            Select Item from Shop
          </Typography>
          <IconButton onClick={toggleShop}>
            <Close />
          </IconButton>
        </Box>

        <Box display="flex" alignItems="center" mb={2}>
          <TextField
            fullWidth
            label="Search Shop"
            variant="outlined"
            value={shopSearch}
            onChange={handleShopSearchChange}
            size="small"
          />
          <IconButton onClick={handleRefreshShop} color="primary" sx={{ ml: 1 }}>
            <Refresh />
          </IconButton>
        </Box>

        {shopLoading ? (
          <Loader />
        ) : (
          <>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', maxHeight: 'calc(100vh - 180px)' }}>
              <Grid container spacing={2}>
                {shopItems.map((item) => (
                  <Grid item xs={6} key={item._id}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardMedia
                        component="img"
                        height="120"
                        image={item.data && item.contentType ? `data:${item.contentType};base64,${item.data}` : undefined}
                        alt={item.itemName}
                        sx={{ objectFit: 'contain', padding: '5px' }}
                      />
                      <CardContent sx={{ flexGrow: 1, padding: '10px' }}>
                        <Typography variant="subtitle2" component="div">
                          {item.itemName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          FC {(item.itemSellingPrice * rate)?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </Typography>
                        <Typography variant="body2" color="primary" fontWeight="bold">
                          $ {item.itemSellingPrice?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </Typography>
                        <Typography variant="caption" display="block" gutterBottom>
                          Stock: {item.itemQuantity}
                        </Typography>
                        <Button
                          variant="contained"
                          size="small"
                          fullWidth
                          onClick={() => handleAddToInvoiceUpdate(item)}
                          sx={{ marginTop: '5px' }}
                        >
                          Add
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
            <Box display="flex" justifyContent="center" mt={2}>
              <Pagination
                count={shopTotalPages}
                page={shopPage}
                onChange={handleShopPageChange}
                size="small"
                color="primary"
              />
            </Box>
          </>
        )}
      </SideDrawer>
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
        open={loadingUpdateItemOpenModal}
        onClose={handleCloseUpdateItem}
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
              <button className='btnCustomer' onClick={handleCloseUpdateItem}>
                Close
              </button>
            </div>
          )}
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openAutocomplete2}
        onClose={handleCloseOpenAutocomplete2}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style2, width: 800 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseOpenAutocomplete2} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <br />
          <div style={{ height: '600px', padding: '20px', overflow: 'hidden', overflowY: 'scroll' }}>
            <ItemFormView2 onCreateOption={handleCreateItem} onClose={handleCloseOpenAutocomplete2} />
          </div>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openItemUpdate}
        onClose={handleCloseItemUpdate}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style2, width: 800 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseItemUpdate} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <br />
          <div style={{ height: '600px', padding: '20px', overflow: 'hidden', overflowY: 'scroll' }}>
            <ItemUpdateView2 onClose={handleCloseItemUpdate} id={idItem} />
          </div>
        </Box>
      </Modal>
      {UnsavedDialog}
    </div>
  )
}

export default InvoiceFormUpdate
