import React, { useEffect, useRef, useState } from 'react'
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
import { Backdrop, MenuItem, Grid, IconButton, Paper, TableContainer, TextField, FormControl, InputLabel, Select, Typography, Autocomplete, Modal, Box, styled, OutlinedInput, InputAdornment, Divider, Avatar, Checkbox, FormControlLabel } from '@mui/material';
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
import { useDocumentLock } from '../../../hooks/useDocumentLock';

import { ENDPOINT_URL } from '../../../apiConfig';
import { Add, DragIndicatorRounded, Edit, Refresh, RemoveCircleOutline } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 } from 'uuid';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Loader from '../../../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Logout from '../../../component/NetworkLogoutIcon';
import Close from '@mui/icons-material/Close';
import { Drawer as SideDrawer, Card, CardContent, CardMedia, Button, Pagination } from '@mui/material';
import ItemFormView2 from '../ItemView/ItemFormView2';
import ItemUpdateView2 from '../ItemView/ItemUpdateView2';
import numberToWords from 'number-to-words'
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { toast } from 'react-toastify';
import ItemThumbnail from '../../../component/ItemThumbnail';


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
function EstimateInvoiceFormUpdate() {
  const { id } = useParams();
  const { isLocked, lockConfig, lockError, forceRelease, retryLock } = useDocumentLock(id, 'estimation');
  const isMobile = useIsMobile();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
        const Name = res.data.data.employeeName;
        const Role = res.data.data.role;
        dispatch(setUser({ userName: Name, role: Role }));
      } catch (error) {
        console.error('Error fetching data:', error);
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
  const [quotationNumber, setQuotationNumber] = useState(0);
  const [estimateStatus, setEstimateStatus] = useState("");
  const [estimateDate, setEstimateDate] = useState("");
  const [noteInfo, setNoteInfo] = useState("");
  const [estimateDefect, setEstimateDefect] = useState("");
  const [estimateSubject, setEstimateSubject] = useState("");
  const [items, SetItems] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
  const [total, setTotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [adjustment, setAdjustment] = useState('Adjustment')
  const [inputValue, setInputValue] = React.useState('');
  const [adjustmentNumber, setAdjustmentNumber] = useState(0)
  const [totalInvoice, setTotalInvoice] = useState(0);
  const [balanceDue, setBalanceDue] = useState(0);
  const [totalW, setTotalW] = useState("");
  const [CheckTvA, setCheckTvA] = useState(false);
  const [tax, setTax] = useState(0);
  const TAX_RATE = 0.16;
  const [note, setNote] = useState('');
  const [terms, setTerms] = useState('');
  const [includeLetter, setIncludeLetter] = useState(false);
  const PROFESSIONAL_COVER_LETTER = `Dear Valued Customer,

Thank you for giving us the opportunity to provide you with this quotation for your upcoming project.

At GLOBAL GATE SARL, we pride ourselves on delivering high-quality services and materials tailored to meet your specific needs. Our team has carefully reviewed your requirements, and we are confident that the proposed solution offers the best value and technical excellence.

We remain at your disposal for any further information or clarification you may require. We look forward to the possibility of working together.

Best regards,

The GLOBAL GATE Team`;
  const [attachedLetter, setAttachedLetter] = useState(PROFESSIONAL_COVER_LETTER);
  const [itemNewQty, setItemNewQty] = useState(0);
  const [ItemInformation, setItemInformation] = useState([]);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopItems, setShopItems] = useState([]);
  const [shopSearch, setShopSearch] = useState('');
  const [shopPage, setShopPage] = useState(1);
  const [shopTotalPages, setShopTotalPages] = useState(1);
  const [rate, setRate] = useState(0);
  const [shopLoading, setShopLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-estimation/${id}`)
        setCustomerName(res.data.data.customerName);
        setQuotationNumber(Number(res.data?.data?.estimateNumber || res.data?.estimateNumber || 0));
        setEstimateStatus(res.data.data.estimateStatus);
        setEstimateDate(res.data.data.estimateDate);
        setEstimateSubject(res.data.data.estimateSubject);
        SetItems(res.data.data.items);
        setSubTotal(res.data.data.subTotal);
        setTotal(res.data.data.total);
        setNote(res.data.data.note);
        setEstimateDefect(res.data.data.estimateDefect);
        setShipping(res.data.data.shipping);
        setAdjustment(res.data.data.adjustment);
        setAdjustmentNumber(Number(res.data?.data?.adjustmentNumber || res.data?.adjustmentNumber || 0));
        setTerms(res.data.data.terms);
        setNoteInfo(res.data.data.noteInfo);
        setCheckTvA(res.data.data.CheckTvA || false);
        setTerms(res.data.data.terms);
        setIncludeLetter(res.data.data.includeLetter || false);
        setAttachedLetter(res.data.data.attachedLetter || PROFESSIONAL_COVER_LETTER);
        setNote(res.data.data.note);
        setTax(res.data.data.tax || 0);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setInitialLoaded(true);
      }
    }
    fetchData()
  }, [id])
  const [initialLoaded, setInitialLoaded] = useState(false);
  const initialSnapshotRef = useRef(null);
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
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/item`)
        setItemInformation(res.data.data.reverse())
        const resC = await axios.get(`${ENDPOINT_URL}/customer`)
        setCustomer(resC.data.data.reverse());
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchItem()
  }, [])

  // Fetch Shop Items & Rate
  const fetchShop = async () => {
    setShopLoading(true);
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

  const handleAddToEstimateUpdate = (shopItem) => {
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
        data: shopItem.data,
        contentType: shopItem.contentType,
        itemOut: 0,
        newItemOut: 0,
      };
      SetItems([...items, newItem]);
    }
  }

  //addItem
  const addItem = () => {
    const newItems = {
      idRow: v4(),
      itemName: {
        _id: '',
        itemName: '',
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
    SetItems([...items, newItems])
  };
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
      data: null,
      contentType: null,
    }]);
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
  };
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

  useEffect(() => {
    if (totalInvoice) {
      const wholePart = Math.floor(totalInvoice)
      const fractionalPart = (totalInvoice % 1).toFixed(2).split('.')[1];
      const wholeWords = numberToWords.toWords(wholePart)
      const fractionalWords = numberToWords.toWords(fractionalPart)
      setTotalW(`${wholeWords} and ${fractionalWords} cents`)
    }
  }, [totalInvoice])
  const [open1, setOpen1] = useState(false);
  const [updateIdItemRow, setUpdateIdItemRow] = useState(null)
  const [stockOnHand, setStockOnHand] = useState(0);

  useEffect(() => {
    const result1 = items.reduce((sum, row) => sum + (parseFloat(row.itemAmount) || 0), 0)
    const val = isFinite(result1) ? result1 : 0;
    setSubTotal(val.toFixed(2))

    const calculatedTax = CheckTvA ? Math.round((Number(val) * TAX_RATE) * 100) / 100 : 0;
    setTax(calculatedTax);

    let newTotal = Math.round((Number(val) + Number(calculatedTax) + Number(shipping) + Number(adjustmentNumber)) * 100) / 100
    setTotalInvoice(newTotal)

    let newBalance = Math.round((newTotal - total) * 100) / 100
    setBalanceDue(newBalance)
  }, [items, CheckTvA, shipping, adjustmentNumber, total]);

  const [open2, setOpen2] = useState(false);

  const handleOpenUpdateReason = (e) => {
    e.preventDefault()
    setOpen2(true);
  };
  const handleCloseUpdateReason = () => {
    setOpen2(false);
  };
  const [openBack, setOpenBack] = useState(false);

  const handleOpenBack = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    navigate('/EstimateViewAdmin');
  };
  const handleCloseBack = () => {
    setOpenBack(false);
  };
  {/** Loading Start */ }
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [loadingUpdateItemOpenModal, setLoadingUpdateItemOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);
  const handleOpen = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setOpen2(false);
    bypassGuard();
    if (isNativeMobile()) {
      setTimeout(() => {
        setLoading(false);
        setLoadingOpenModal(false);
        navigate('/EstimateViewAdmin');
      }, 900);
      return;
    }
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleOpenUpdateItem = () => {
    setOpen1(false);
    setLoadingUpdateItemOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleError = () => {
    setOpen2(false);
    setErrorOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleClose = () => {
    bypassGuard();
    setLoadingOpenModal(false);
    if (isNativeMobile()) {
      navigate('/EstimateViewAdmin');
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/EstimateViewAdmin');
    }
  }
  const handleCloseUpdateItem = () => {
    setOpen1(false);
    setLoadingUpdateItemOpenModal(false);
    setItemNewQty(0)
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  {/** Loading End */ }
  {/** item start */ }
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
        SetItems(items => items.map((row) => row.itemName?._id === res.data.data._id ? {
          ...row,
          itemName: {
            _id: res.data.data._id,
            itemName: res.data.data.itemName
          },
          itemDescription: res.data.data.itemDescription,
          itemCost: res.data.data.itemCostPrice,
          itemRate: res.data.data.itemSellingPrice,
          stock: res.data.data.itemQuantity,
          data: res.data.data.data,
          contentType: res.data.data.contentType,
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

  {/** Delete Row && Update Item Start */ }
  const deleteItem = async (idRow) => {
    SetItems(items => items.filter((Item) => Item.idRow !== idRow));
  };
  const filterItemInformation = ItemInformation.filter(option => !items.find((row) => option._id === row.itemName?._id && option.typeItem === "Goods"))
  {/** Delete Row && Update Item End */ }
  const [reason, setReason] = useState("");
  const dateComment = new Date()
  const [hideBack, setHideBack] = useState('');
  const handleCreateComment = async () => {
    const data = {
      idInfo: id,
      person: user.data.userName + ' Modify QUOTATION ',
      reason: 'Q-' + String(quotationNumber).padStart(6, '0') + ' ' + reason,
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
    const data = {
      customerName,
      estimateNumber: quotationNumber,
      estimateDate,
      estimateSubject: estimateSubject || '',
      estimateDefect: estimateDefect || '',
      items: itemsWithoutData, subTotal, total, totalW, note, shipping, adjustment, adjustmentNumber, totalInvoice, terms, noteInfo, balanceDue, tax, CheckTvA, updateS: false,
      includeLetter, attachedLetter
    };
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-estimation/${id}`, data, lockConfig)
      if (res) {
        handleCreateComment();
        handleOpen();
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  }
  const formSnapshot = JSON.stringify({
    customerId: customerName?._id || customerName || null,
    estimateDate: estimateDate ? String(estimateDate) : '',
    estimateSubject: estimateSubject || '',
    estimateDefect: estimateDefect || '',
    items: (items || []).map(({ data, contentType, ...rest }) => rest),
    note: note || '',
    shipping: shipping || 0,
    adjustment: adjustment || '',
    adjustmentNumber: adjustmentNumber || 0,
    terms: terms || '',
    noteInfo: noteInfo || '',
    CheckTvA: Boolean(CheckTvA),
    includeLetter: Boolean(includeLetter),
    attachedLetter: attachedLetter || ''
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
    entityLabel: 'quotation edits',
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
          <Button variant="contained" color="primary" onClick={() => { window.dispatchEvent(new CustomEvent('gg-force-bypass-unsaved')); if (window.history.length > 1) navigate(-1); else navigate('/EstimateViewAdmin'); }}>Go Back</Button>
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
            <IconButton onClick={() => isNativeMobile() ? navigate('/EstimateViewAdmin') : (window.history.length > 1 ? navigate(-1) : navigate('/EstimateViewAdmin'))} sx={{ color: '#ffffff', p: 0.5 }}>
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                Edit Quotation
              </Typography>
              <Typography variant="caption" sx={{ color: '#E0E7FF' }}>
                Q-{String(quotationNumber).padStart(6, '0')}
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
          {/* Card 1: Quotation Overview */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Quotation Overview
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
              {customerName?.customerName || (typeof customerName === 'string' ? customerName : 'Select Customer')}
            </Typography>
            {(customerName?.billingAddress || customerName?.address) && (
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                {customerName?.billingAddress || customerName?.address}
              </Typography>
            )}

            <Divider sx={{ my: 1.5 }} />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Quotation Date"
                    value={estimateDate ? dayjs(estimateDate) : null}
                    onChange={(date) => setEstimateDate(date)}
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
                  value={estimateSubject || ''}
                  onChange={(e) => setEstimateSubject(e.target.value)}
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
                getOptionLabel={(option) => option?.itemName || option?.name || ''}
                onChange={(e, val) => {
                  if (val) {
                    const itemRate = Number(val.rate || val.sellingPrice || val.price || 0);
                    SetItems(prev => [...prev, {
                      idRow: v4(),
                      itemName: { _id: val._id, itemName: val.itemName },
                      itemDescription: val.itemDescription || '',
                      itemQty: 1,
                      itemRate: itemRate,
                      itemAmount: itemRate,
                      totalAmount: itemRate,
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
                sx={{ width: 120 }}
              />
            </Box>

            <Divider sx={{ my: 1.5 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>Total Quotation:</Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#10B981' }}>{formatMoney(totalInvoice)}</Typography>
            </Box>
          </Card>

          {/* Card 4: Notes */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 3, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Notes & Terms
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              size="small"
              label="Customer Notes"
              value={note || ''}
              onChange={(e) => setNote(e.target.value)}
            />
          </Card>

          {/* Sticky Bottom Action Button */}
          <Box sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, p: 2, backgroundColor: '#ffffff', borderTop: '1px solid #E2E8F0', zIndex: 1000, boxShadow: '0 -2px 10px rgba(0,0,0,0.05)' }}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleSubmitEdit}
              disabled={loading}
              sx={{
                backgroundColor: '#30368a',
                color: '#ffffff',
                fontWeight: 800,
                py: 1.5,
                borderRadius: 2.5,
                textTransform: 'none',
                fontSize: '1rem',
                '&:hover': { backgroundColor: '#202560' }
              }}
            >
              {loading ? 'Saving...' : `Update Quotation (${formatMoney(totalInvoice)})`}
            </Button>
          </Box>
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
              UPDATE QUOTATION
            </Typography>
            {hideBack === 'true' ? (
              <IconButton onClick={handleOpenBack}>
                <ArrowBack style={{ color: 'white' }} />
              </IconButton>
            ) : (
              <IconButton onClick={handleOpenBack}>
                <ArrowBack style={{ color: 'white' }} />
              </IconButton>
            )}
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
              theme.palette.mode === 'light' ? theme.palette.grey[100] : theme.palette.grey[900],
            flexGrow: 1,
            width: '100%',
            height: '100vh',
            overflow: 'auto',
          }}
        >
          <Toolbar />
          <Container maxWidth="none" sx={{ mt: 4 }}>
            <div>
              <div style={{ width: '100%' }}>
                <form onSubmit={handleOpenUpdateReason}>
                  <Grid container spacing={2} style={{ backgroundColor: 'white', padding: '10px' }} component={Paper}>
                    <Grid item xs={12}>
                      {customerName !== null ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <p>{customerName.customerName}</p>
                          <BlackTooltip title="Clear" placement="top">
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
                      )}
                    </Grid>
                    <Grid item xs={6}>
                      <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                        <InputLabel htmlFor="estimateNumber">Quotation Number</InputLabel>
                        <OutlinedInput
                          disabled={user.data.role !== 'CEO'}
                          type="number"
                          id="estimateNumber"
                          label="Quotation Number"
                          value={quotationNumber}
                          onChange={(e) => setQuotationNumber(e.target.value)}
                          startAdornment={<InputAdornment position="start">Q-00</InputAdornment>}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DemoContainer components={['DatePicker']}>
                          <DatePicker
                            disabled={user.data.role !== 'CEO'}
                            name="estimateDate"
                            label="Date"
                            value={dayjs(estimateDate)}
                            onChange={(date) => setEstimateDate(date)}
                            sx={{ width: '100%', backgroundColor: 'white' }}
                            format="DD/MM/YYYY"
                          />
                        </DemoContainer>
                      </LocalizationProvider>
                    </Grid>
                    <Grid item xs={6}>
                      <SmartTextInput
                        id="estimateDefect"
                        name="estimateDefect"
                        label="Defect"
                        presetKey="defects"
                        value={estimateDefect}
                        onChange={(val) => setEstimateDefect(val)}
                        mode="upper"
                      />
                    </Grid>
                    <Grid item xs={6}>
                        <SmartTextInput
                        id="estimateSubject"
                        name="estimateSubject"
                        label="Subject"
                        presetKey="subjects"
                        value={estimateSubject}
                        onChange={(val) => setEstimateSubject(val)}
                        mode="upper"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <SmartTextInput
                        id="noteInfo"
                        name="noteInfo"
                        label="Note"
                        multiline
                        rows={3}
                        value={noteInfo !== undefined ? noteInfo : ''}
                        onChange={(val) => setNoteInfo(val)}
                        mode="upper"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                        <TextField
                          label="Search"
                          id="search2"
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
                              <Add className="btn1" style={{ fontSize: '40px' }} />
                            </IconButton>
                          </BlackTooltip>
                        </section>
                        <section>
                          <BlackTooltip title="Add" placement="bottom">
                            <IconButton onClick={addItemWhite}>
                              <Add className="btn1" style={{ backgroundColor: 'gray', fontSize: '40px' }} />
                            </IconButton>
                          </BlackTooltip>
                        </section>
                        <section>
                          <BlackTooltip title="ITEM LIST" placement="left">
                            <IconButton onClick={toggleShop}>
                              <SearchIcon className="btn1" style={{ backgroundColor: '#202a5a', fontSize: '40px' }} />
                            </IconButton>
                          </BlackTooltip>
                        </section>
                      </div>
                      {user.data.role === 'CEO' ? (
                        <div>
                          <DragDropContext onDragEnd={handleDragEnd}>
                            <table className="tableInfo10" style={{ marginLeft: '-20px' }}>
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
                              <Droppable droppableId="droppable">
                                {(provided, snapshot) => (
                                  <tbody id="droppable" {...provided.droppableProps} ref={provided.innerRef}>
                                    {newArray2.map((Item, i) => (
                                      <Draggable key={Item.idRow} draggableId={`droppable${Item.idRow}`} index={i}>
                                        {(provided, snapshot) => (
                                          <tr ref={provided.innerRef} {...provided.draggableProps}>
                                            {(Item.newDescription !== undefined && (!Item.itemName?._id || Item.itemName?.itemName === 'empty' || !Item.itemName)) ? (
                                              <>
                                                <td {...provided.dragHandleProps}>
                                                  <DragIndicatorRounded />
                                                </td>
                                                <td colSpan={6}>
                                                  <TextField
                                                    required
                                                    name="newDescription"
                                                    id="newDescription"
                                                    value={Item.newDescription}
                                                    onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                    size="small"
                                                    sx={{ width: '100%', backgroundColor: 'white', fontSize: 12 }}
                                                  />
                                                </td>
                                                <td>
                                                  <LightTooltip title="Delete" sx={{}}>
                                                    <IconButton onClick={() => deleteItem(Item.idRow)}>
                                                      <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                    </IconButton>
                                                  </LightTooltip>
                                                </td>
                                              </>
                                            ) : (
                                              <>
                                                <td {...provided.dragHandleProps}>
                                                  <DragIndicatorRounded />
                                                </td>
                                                <td style={{ height: '100px' }}>
                                                  {(Boolean(Item.itemName?._id || (typeof Item.itemName === 'string' && Item.itemName.trim() !== '') || (Item.itemName?.itemName && String(Item.itemName.itemName).trim() !== '') || (Item.itemDescription && String(Item.itemDescription).trim() !== ''))) ? (
                                                    <div
                                                      style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                      }}
                                                    >
                                                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                        <ItemThumbnail
                                                          itemId={Item.itemName?._id}
                                                          initialData={Item.data}
                                                          initialType={Item.contentType}
                                                        />
                                                        <div>
                                                          <Typography
                                                            hidden={Item.itemName ? String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' : ''}
                                                            sx={{ fontSize: '23px' }}
                                                          >
                                                            {Item.itemName?.itemName && String(Item.itemName.itemName).trim().toLowerCase() !== 'empty' ? Item.itemName.itemName.toUpperCase() : (typeof Item.itemName === 'string' && Item.itemName.trim().toLowerCase() !== 'empty' ? Item.itemName.toUpperCase() : '')}
                                                          </Typography>
                                                          <TextField
                                                            name="itemDescription"
                                                            id="itemDescription"
                                                            value={Item.itemDescription}
                                                            multiline
                                                            rows={3}
                                                            onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                            size="small"
                                                            sx={{ width: '350px', backgroundColor: 'white', fontSize: 12 }}
                                                          />
                                                        </div>
                                                      </div>
                                                      <div>
                                                        <BlackTooltip title="Clear" placement="top">
                                                          <IconButton
                                                            onClick={() => handleShowAutocomplete(Item.idRow)}
                                                            style={{ position: 'relative', float: 'right' }}
                                                          >
                                                            <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                          </IconButton>
                                                        </BlackTooltip>
                                                        {Item.itemName?._id && (
                                                          <BlackTooltip title="Edit" placement="bottom">
                                                            <IconButton
                                                              onClick={() => handleOpenItemUpdate(Item.itemName._id)}
                                                              style={{ position: 'relative', float: 'right' }}
                                                            >
                                                              <Edit style={{ color: '#202a5a' }} />
                                                            </IconButton>
                                                          </BlackTooltip>
                                                        )}
                                                      </div>
                                                    </div>
                                                  ) : (
                                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                                      <Autocomplete
                                                        disableClearable
                                                        options={filterItemInformation}
                                                        getOptionLabel={(option) => option.itemName + '/' + option.itemBrand}
                                                        renderOption={(props, option) => (
                                                          <Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>
                                                            {option.itemName + '/' + option.itemBrand}
                                                          </Box>
                                                        )}
                                                        renderInput={(params) => (
                                                          <TextField multiline rows={4} {...params} required />
                                                        )}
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
                                                          );
                                                        }}
                                                        onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                                                        size="small"
                                                        PaperComponent={({ children, ...other }) => (
                                                          <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                                            {children}
                                                            <div>
                                                              <button
                                                                onClick={(e) => handleOpenOpenAutocomplete2(e)}
                                                                disabled={user.data.role === 'User'}
                                                                onMouseDown={(e) => e.preventDefault()}
                                                                className="btnCustomer7"
                                                                style={{ width: '100%' }}
                                                              >
                                                                ADD NEW Item
                                                              </button>
                                                            </div>
                                                          </Box>
                                                        )}
                                                        sx={{ width: '470px', backgroundColor: 'white' }}
                                                      />
                                                      <BlackTooltip title="Clear" placement="top">
                                                        <IconButton
                                                          onClick={() => handleShowAutocompleteDescription(Item.idRow)}
                                                          style={{ position: 'relative', float: 'right' }}
                                                        >
                                                          <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                        </IconButton>
                                                      </BlackTooltip>
                                                    </div>
                                                  )}
                                                </td>
                                                <td>
                                                  <TextField
                                                    disabled
                                                    name="stock"
                                                    id="stock"
                                                    value={Item.stock}
                                                    onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                    size="small"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td>
                                                  <TextField
                                                    name="itemQty"
                                                    id="itemQty"
                                                    onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                    size="small"
                                                    value={Item.itemQty}
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td>
                                                  <TextField
                                                    name="itemRate"
                                                    id="itemRate"
                                                    value={Item.itemRate}
                                                    onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                    size="small"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td>
                                                  <TextField
                                                    name="itemDiscount"
                                                    id="itemDiscount"
                                                    value={Item.itemDiscount}
                                                    onChange={(e) => handleChangeCEO(e, Item.idRow)}
                                                    size="small"
                                                    placeholder="1 to 5 %"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td id="amountTotalInvoice">
                                                  {Number(Item.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                </td>
                                                <td>
                                                  <LightTooltip title="Delete" sx={{}}>
                                                    <IconButton onClick={() => deleteItem(Item.idRow)}>
                                                      <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                    </IconButton>
                                                  </LightTooltip>
                                                </td>
                                              </>
                                            )}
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
                        </div>
                      ) : (
                        <div>
                          <DragDropContext onDragEnd={handleDragEnd}>
                            <table className="tableInfo10" style={{ marginLeft: '-20px' }}>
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
                              <Droppable droppableId="droppable">
                                {(provided, snapshot) => (
                                  <tbody id="droppable" {...provided.droppableProps} ref={provided.innerRef}>
                                    {newArray2.map((Item, i) => (
                                      <Draggable key={Item.idRow} draggableId={`droppable${Item.idRow}`} index={i}>
                                        {(provided, snapshot) => (
                                          <tr ref={provided.innerRef} {...provided.draggableProps}>
                                            {(Item.newDescription !== undefined && (!Item.itemName?._id || Item.itemName?.itemName === 'empty' || !Item.itemName)) ? (
                                              <>
                                                <td {...provided.dragHandleProps}>
                                                  <DragIndicatorRounded />
                                                </td>
                                                <td colSpan={6}>
                                                  <TextField
                                                    required
                                                    name="newDescription"
                                                    id="newDescription"
                                                    value={Item.newDescription}
                                                    onChange={(e) => handleChange(e, Item.idRow)}
                                                    size="small"
                                                    disabled={user.data.role === 'User'}
                                                    sx={{ width: '100%', backgroundColor: 'white', fontSize: 12 }}
                                                  />
                                                </td>
                                                <td>
                                                  <LightTooltip title="Delete" sx={{}}>
                                                    <IconButton onClick={() => deleteItem(Item.idRow)}>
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
                                            ) : (
                                              <>
                                                <td {...provided.dragHandleProps}>
                                                  <DragIndicatorRounded />
                                                </td>
                                                <td style={{ height: '100px' }}>
                                                  {(Boolean(Item.itemName?._id || (typeof Item.itemName === 'string' && Item.itemName.trim() !== '') || (Item.itemName?.itemName && String(Item.itemName.itemName).trim() !== '') || (Item.itemDescription && String(Item.itemDescription).trim() !== ''))) ? (
                                                    <div
                                                      style={{
                                                        display: 'flex',
                                                        gap: '30px',
                                                        alignItems: 'center',
                                                      }}
                                                    >
                                                      <ItemThumbnail
                                                        itemId={Item.itemName?._id}
                                                        initialData={Item.data}
                                                        initialType={Item.contentType}
                                                      />
                                                      <div>
                                                        <Typography
                                                          hidden={Item.itemName ? String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' : ''}
                                                          sx={{ fontSize: '23px' }}
                                                        >
                                                          {Item.itemName?.itemName && String(Item.itemName.itemName).trim().toLowerCase() !== 'empty' ? Item.itemName.itemName.toUpperCase() : (typeof Item.itemName === 'string' && Item.itemName.trim().toLowerCase() !== 'empty' ? Item.itemName.toUpperCase() : '')}
                                                        </Typography>
                                                        <TextField
                                                          name="itemDescription"
                                                          id="itemDescription"
                                                          value={Item.itemDescription}
                                                          multiline
                                                          rows={3}
                                                          onChange={(e) => handleChange(e, Item.idRow)}
                                                          size="small"
                                                          sx={{ width: '300px', backgroundColor: 'white', fontSize: 12 }}
                                                        />
                                                      </div>
                                                      <div>
                                                        <BlackTooltip title="Clear" placement="top">
                                                          <IconButton
                                                            onClick={() => handleShowAutocomplete(Item.idRow)}
                                                            style={{ position: 'relative', float: 'right' }}
                                                          >
                                                            <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                          </IconButton>
                                                        </BlackTooltip>
                                                        {Item.itemName?._id && (
                                                          <BlackTooltip title="Edit" placement="bottom">
                                                            <IconButton
                                                              onClick={() => handleOpenItemUpdate(Item.itemName._id)}
                                                              style={{ position: 'relative', float: 'right' }}
                                                            >
                                                              <Edit style={{ color: '#202a5a' }} />
                                                            </IconButton>
                                                          </BlackTooltip>
                                                        )}
                                                      </div>
                                                    </div>
                                                  ) : (
                                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                                      <Autocomplete
                                                        disableClearable
                                                        options={filterItemInformation}
                                                        getOptionLabel={(option) => option.itemName + '/' + option.itemBrand}
                                                        renderOption={(props, option) => (
                                                          <Box {...props}>{option.itemName + '/' + option.itemBrand}</Box>
                                                        )}
                                                        renderInput={(params) => (
                                                          <TextField multiline rows={4} {...params} />
                                                        )}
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
                                                          );
                                                        }}
                                                        onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                                                        size="small"
                                                        PaperComponent={({ children, ...other }) => (
                                                          <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                                            {children}
                                                            <div>
                                                              <button
                                                                onClick={(e) => handleOpenOpenAutocomplete2(e)}
                                                                disabled={user.data.role === 'User'}
                                                                onMouseDown={(e) => e.preventDefault()}
                                                                className="btnCustomer7"
                                                                style={{ width: '100%' }}
                                                              >
                                                                ADD NEW Item
                                                              </button>
                                                            </div>
                                                          </Box>
                                                        )}
                                                        sx={{ width: '470px', backgroundColor: 'white' }}
                                                      />
                                                      <BlackTooltip title="Clear" placement="top">
                                                        <IconButton
                                                          onClick={() => handleShowAutocompleteDescription(Item.idRow)}
                                                          style={{ position: 'relative', float: 'right' }}
                                                        >
                                                          <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                        </IconButton>
                                                      </BlackTooltip>
                                                    </div>
                                                  )}
                                                </td>
                                                <td>
                                                  <TextField
                                                    disabled
                                                    name="stock"
                                                    id="stock"
                                                    value={Item.stock}
                                                    onChange={(e) => handleChange(e, Item.idRow)}
                                                    size="small"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td>
                                                  <TextField
                                                    name="itemQty"
                                                    id="itemQty"
                                                    onChange={(e) => handleChange(e, Item.idRow)}
                                                    size="small"
                                                    value={Item.itemQty}
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td>
                                                  <TextField
                                                    name="itemRate"
                                                    id="itemRate"
                                                    value={Item.itemRate}
                                                    onChange={(e) => handleChange(e, Item.idRow)}
                                                    size="small"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td>
                                                  <TextField
                                                    name="itemDiscount"
                                                    id="itemDiscount"
                                                    value={Item.itemDiscount}
                                                    onChange={(e) => handleChange(e, Item.idRow)}
                                                    size="small"
                                                    placeholder="1 to 5 %"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                                <td id="amountTotalInvoice">
                                                  {(Number(Item.itemAmount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                </td>
                                                <td>
                                                  <LightTooltip title="Delete" sx={{}}>
                                                    <IconButton onClick={() => deleteItem(Item.idRow)}>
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
                                            )}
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
                        </div>
                      )}
                    </Grid>

                    <Grid item xs={12}>
                      <div style={{ display: 'flex', gap: '20px', justifyContent: 'space-between' }}>
                        <TextField
                          id="note"
                          name="note"
                          multiline
                          rows={4}
                          value={note}
                          label="Quote Note"
                          onChange={(e) => setNote(e.target.value)}
                          sx={{ width: '50%', backgroundColor: 'white' }}
                        />
                        <table className="firstTable">
                          <tbody>
                            <tr style={{ borderBottom: '1px solid black' }}>
                              <th style={{ textAlign: 'left' }}>Sub-Total</th>
                              <td align="center">
                                <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                  <OutlinedInput
                                    disabled
                                    type="number"
                                    id="subTotal"
                                    size="small"
                                    name="subTotal"
                                    value={subTotal}
                                    startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                  />
                                </FormControl>
                              </td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid black' }}>
                              <th style={{ textAlign: 'left' }}>TVA @ 16% <Checkbox checked={CheckTvA} onChange={(e) => setCheckTvA(e.target.checked)} /></th>
                              <td align="center">
                                <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                  <OutlinedInput
                                    disabled
                                    type="number"
                                    id="tax"
                                    size="small"
                                    name="tax"
                                    value={tax}
                                    startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                  />
                                </FormControl>
                              </td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid black' }}>
                              <th style={{ textAlign: 'left' }}>Total</th>
                              <td align="center">
                                <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                                  <OutlinedInput
                                    disabled
                                    type="number"
                                    id="totalInvoice"
                                    size="small"
                                    name="totalInvoice"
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
                                    type="number"
                                    id="balanceDue"
                                    size="small"
                                    name="balanceDue"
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
                                  name="totalW"
                                  id="totalW"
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
                    <Grid item xs={12} sx={{ mt: 2, mb: 1 }}>
                      <Divider orientation="horizontal" flexItem sx={{ fontWeight: 'bold' }}> COVER LETTER (Optional) </Divider>
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={includeLetter}
                            onChange={(e) => setIncludeLetter(e.target.checked)}
                            sx={{ color: '#30368a', '&.Mui-checked': { color: '#30368a' } }}
                          />
                        }
                        label={<Typography sx={{ fontWeight: 'bold', color: '#30368a' }}>Attach Professional Cover Letter to this Quotation</Typography>}
                      />
                    </Grid>
                    {includeLetter && (
                      <Grid item xs={12}>
                        <TextField
                          id='attachedLetter'
                          name='attachedLetter'
                          multiline
                          rows={8}
                          value={attachedLetter}
                          label='Cover Letter Content'
                          onChange={(e) => setAttachedLetter(e.target.value)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          placeholder="Write a professional introduction for your quotation..."
                        />
                      </Grid>
                    )}
                    <Grid item xs={12}>
                      <TextField
                        id="terms"
                        name="terms"
                        multiline
                        rows={4}
                        value={terms}
                        label="Quote Terms"
                        onChange={(e) => setTerms(e.target.value)}
                        sx={{ width: '60%', backgroundColor: 'white' }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <button type="submit" className="btnCustomer6" style={{ width: '100%' }}>
                        Save
                      </button>
                    </Grid>
                  </Grid>
                </form>
              </div>
            </div>
          </Container>
        </Box>
      </Box>
      <Modal
        open={openBack}
        onClose={handleCloseBack}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <BlackTooltip title="Close" placement="left">
            <IconButton onClick={handleCloseBack} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <Grid container sx={{ alignItems: 'center', padding: '15px' }} spacing={2}>
            <Grid item xs={12} sx={{ textAlign: 'center' }}>
              <Typography>Do you want to stop Updating Quotation ? </Typography>
              <p>
                <span className="txt2" style={{ color: 'red' }}>
                  Note :
                </span>{' '}
                <span className="txt2"> If you stop updating without saving, all your changes will be lost</span>
              </p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type="submit" onClick={() => navigate('/EstimateViewAdmin')} className="btnCustomer" style={{ width: '100%' }}>
                Yes
              </button>
            </Grid>
            <Grid item xs={6}>
              <button type="submit" onClick={handleCloseBack} className="btnCustomer" style={{ width: '100%' }}>
                No
              </button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
      <Modal
        open={open2}
        onClose={handleCloseUpdateReason}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <BlackTooltip title="Close" placement="left">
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
                  id="reason"
                  name="reason"
                  multiline
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  label="Comments"
                  sx={{ width: '100%', backgroundColor: 'white' }}
                />
              </Grid>
              <br />
              <Grid item xs={12}>
                <button type="submit" className="btnCustomer" style={{ width: '100%' }}>
                  Save
                </button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
      <Modal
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
        <Box sx={{ ...style, width: 500 }}>
          {loading ? (
            <Loader />
          ) : (
            <div style={{ justifyContent: 'center', textAlign: 'center' }}>
              <p>
                <CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} />
              </p>
              <h2> Data Saved successfully</h2>
              <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                <button type='button' onClick={handleClose} className="btnCustomer">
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
                          onClick={() => handleAddToEstimateUpdate(item)}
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
      <Modal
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
        <Box sx={{ ...style, width: 500 }}>
          {loading ? (
            <Loader />
          ) : (
            <div style={{ justifyContent: 'center', textAlign: 'center' }}>
              <p>
                <CancelIcon style={{ color: 'red', height: '40px', width: '40px' }} />
              </p>
              <h2> Data Failed to Saved</h2>
              <button className="btnCustomer" onClick={handleCloseError}>
                Try Again
              </button>
            </div>
          )}
        </Box>
      </Modal>
      <Modal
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
        <Box sx={{ ...style, width: 500 }}>
          {loading ? (
            <Loader />
          ) : (
            <div style={{ justifyContent: 'center', textAlign: 'center' }}>
              <p>
                <CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} />
              </p>
              <h2> Data Update successfully</h2>
              <button className="btnCustomer" onClick={handleCloseUpdateItem}>
                Close
              </button>
            </div>
          )}
        </Box>
      </Modal>
      <Modal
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
      <Modal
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
    </div >
  )
}

export default EstimateInvoiceFormUpdate
