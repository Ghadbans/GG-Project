import React, { useEffect, useState, useCallback } from 'react';
import SidebarDash1 from '../../../component/SidebarDash1';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { Checkbox, FormControlLabel, MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, Box, Autocomplete, Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment, Divider, Card, CardContent, CardMedia, Pagination, Button, SwipeableDrawer, Drawer as SideDrawer, Avatar } from '@mui/material';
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
import { cachedGet } from '../../../utils/apiCache';
import { ENDPOINT_URL } from '../../../apiConfig';
import { isActiveTechnician } from '../../../utils/employeeStatusUtils';
import { Add, ArrowUpwardOutlined, DragIndicatorRounded, Edit, Refresh, RemoveCircleOutline } from '@mui/icons-material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { v4 } from 'uuid';
import { NavLink, useNavigate } from 'react-router-dom';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import ArrowBack from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Loader from '../../../component/Loader';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import dayjs from 'dayjs';
import CustomerFormView2 from '../CustomerVIew/CustomerFormView2';
import Close from '@mui/icons-material/Close';
import ItemFormView2 from '../ItemView/ItemFormView2';
import ItemUpdateView2 from '../ItemView/ItemUpdateView2';
import numberToWords from 'number-to-words'
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { toast } from 'react-toastify';
import ItemThumbnail from '../../../component/ItemThumbnail';
import AssetControlReportSection, { DEFAULT_ASSET_CONTROL_REPORT } from './AssetControlReportSection';
import { CoverLetterEditor } from '../../../component/CoverLetterSection';
import { useIsMobile, isNativeMobile } from '../../../utils/isMobile';
import LanguageFixerButton from '../../../component/LanguageFixerButton';
import SmartTextInput from '../../../component/SmartTextInput';
import { sanitizeNumericInput } from '../../../utils/fleetUtils';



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

function MaintenanceFormView() {
  const isMobile = useIsMobile();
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

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const apiUrl = `${ENDPOINT_URL}/create-maintenance`;
  const [serviceDate, setServiceDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [visitDate, setVisitDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [itemDescriptionInfo, setItemDescriptionInfo] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [warranty, setWarranty] = useState("");
  const [action, setAction] = useState("");
  const [adjustment, setAdjustment] = useState('Labor Fees');
  const [adjustmentNumber, setAdjustmentNumber] = useState(0);
  const [laborQty, setLaborQty] = useState(0);
  const [laborDiscount, setLaborDiscount] = useState(0);
  const totalLaborFees = adjustmentNumber * laborQty
  const totalDiscount = isNaN(totalLaborFees * laborDiscount) ? 0 : parseFloat(totalLaborFees * laborDiscount);
  const laborPercentage = totalDiscount / 100;
  const totalLaborFeesGenerale = parseFloat(totalLaborFees) - parseFloat(laborPercentage);
  const [defectDescription, setDefectDescription] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [note, setNote] = useState("");
  const [serialNo, setSerialNo] = useState("");
  const [items, SetItems] = useState([
  ]);
  const [subTotal, setSubTotal] = useState(0);
  const [totalInvoice, setTotalInvoice] = useState(0);
  const [serviceNumber, setServiceNumber] = useState(0);
  const [customer, setCustomer] = useState([]);
  const [customerName, setCustomerName] = useState({});
  const [employee, setEmployee] = useState([]);
  const [grantAccess, setGrantAccess] = useState([]);
  const [costVisibility, setCostVisibility] = useState(false);
  const [ItemInformation, setItemInformation] = useState([]);
  const [technicianAssign, setTechnicianAssign] = useState('');
  const [includeAssetControl, setIncludeAssetControl] = useState(false);
  const [assetControlReport, setAssetControlReport] = useState(DEFAULT_ASSET_CONTROL_REPORT);
  const serviceName = `M-${String(serviceNumber).padStart(6, '0')}`;
  const [inputValue, setInputValue] = React.useState('');
  const [fleetList, setFleetList] = useState([]);
  const [selectedFleetVehicle, setSelectedFleetVehicle] = useState(null);

  useEffect(() => {
    const fetchFleetList = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/fleet/active-list`);
        if (res.data?.success) {
          setFleetList(res.data.data || []);
        }
      } catch (err) {
        console.error('Error fetching fleet vehicles in MaintenanceFormView:', err);
      }
    };
    fetchFleetList();
  }, []);

  useEffect(() => {
    const fetchGrant = async () => {
      const storesUserId = localStorage.getItem('user');
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const userGrant = res.data?.data?.find((row) => row.userID === (user.data?.id || storesUserId) || (row.employeeName || '').trim().toLowerCase() === (user.data?.userName || '').trim().toLowerCase());
        if (userGrant) {
          setGrantAccess(userGrant.modules || []);
          setCostVisibility(userGrant.costVisibility === true);
        }
      } catch (error) {
        console.error('Error fetching grant access:', error);
      }
    };
    fetchGrant();
  }, [user]);

  const userRole = (user?.data?.role || '').trim().toUpperCase();
  const isOwner = user?.data?.userName === 'GG';
  const isCEO = isOwner || userRole === 'CEO';
  const isAdmin = userRole === 'ADMIN';
  const canEditRate = isOwner || isCEO || isAdmin;
  const currentEmployee = (employee || []).find(e => 
    (e.employeeName || '').trim().toLowerCase() === (user?.data?.userName || '').trim().toLowerCase()
  );
  const isTechnician = !isOwner && (
    (currentEmployee?.department || '').toUpperCase() === 'TECHNICIAN' || 
    (currentEmployee?.department || '').toUpperCase() === 'TECHNICIEN' || 
    (currentEmployee?.department || '').toUpperCase().includes('TECH') || 
    (user?.data?.role || '').toUpperCase() === 'TECHNICIAN'
  );
  const canViewCosts = isOwner || !isTechnician;
  const canCreateCustomer = isOwner || grantAccess.some(row => row.moduleName === 'Customer' && row.access.createM === true);
  const canCreateItem = isOwner || grantAccess.some(row => row.moduleName === 'Item' && row.access.createM === true);

  const isEmployedTechnician = (row) => isActiveTechnician(row);

  const filterEmployee = (employee || []).filter(isEmployedTechnician);

  const handleChangeEmployee = (newValue) => {
    const selectedOptions = employee.find((option) => option === newValue);
    setTechnicianAssign(selectedOptions?.employeeName || '');
  };

  // Side Shop State
  const [sideShopOpen, setSideShopOpen] = useState(false);
  const [shopItems, setShopItems] = useState([]);
  const [shopPage, setShopPage] = useState(1);
  const [shopSearch, setShopSearch] = useState('');
  const [shopTotalPages, setShopTotalPages] = useState(0);
  const [shopLoading, setShopLoading] = useState(false);
  const [rate, setRate] = useState(0);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resLast, resRate, resCustomer, resEmployee, resItem] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/get-last-saved-maintenance`),
          axios.get(`${ENDPOINT_URL}/rate`),
          axios.get(`${ENDPOINT_URL}/customer`),
          axios.get(`${ENDPOINT_URL}/employee`),
          axios.get(`${ENDPOINT_URL}/item`)
        ]);

        if (resLast.data && resLast.data.serviceNumber) {
          setServiceNumber((parseInt(resLast.data?.data?.serviceNumber || resLast.data?.serviceNumber || 0)) + 1);
        } else {
          setServiceNumber(1);
        }

        if (resRate.data.data && resRate.data.data.length > 0) {
          setRate(resRate.data?.data?.[0]?.rate || 1);
        }

        setCustomer((resCustomer.data.data || []).reverse());
        setEmployee(resEmployee.data.data || []);
        setItemInformation((resItem.data.data || []).reverse());

      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };
    fetchData();
  }, []);

  // Fetch Shop Items & Rate
  const fetchShop = async () => {
    setShopLoading(true);
    try {
      const resRate = await axios.get(`${ENDPOINT_URL}/rate`)
      resRate.data.data.map((row) => setRate(row.rate))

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
    if (sideShopOpen) { // Only fetch if side shop is open
      fetchShop()
    }
  }, [shopPage, shopSearch, sideShopOpen])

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

  const toggleSideShop = () => {
    setSideShopOpen(!sideShopOpen);
  }

  const handleAddToMaintenance = (shopItem) => {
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
        totalGenerale: Math.round((currentItem.itemCost * currentItem.itemBuy) * 100) / 100, // Assuming itemBuy isn't changing for now
      };
      SetItems(updatedItems);
    } else {
      // Item does not exist, add new
      const newItem = {
        idRow: v4(),
        itemName: {
          _id: shopItem._id,
          itemName: shopItem.itemName
        },
        itemDescription: shopItem.itemDescription,
        itemDiscount: 0,
        itemQty: 1,
        itemRate: shopItem.itemSellingPrice,
        itemCost: shopItem.itemCostPrice,
        itemAmount: Math.round((1 * shopItem.itemSellingPrice) * 100) / 100,
        totalAmount: Math.round((1 * shopItem.itemSellingPrice) * 100) / 100,
        discount: 0,
        percentage: 0,
        itemBuy: 1, // Assuming 1 buy qty default
        itemWeight: shopItem.weight,
        totalGenerale: Math.round((shopItem.itemCostPrice * 1) * 100) / 100,
        totalCost: Math.round((1 * shopItem.itemCostPrice) * 100) / 100,
        stock: shopItem.itemQuantity,
        itemOut: 0,
        newItemOut: 0,
      }
      SetItems([...items, newItem]);
    }
  }

  {/** Customer Info start */ }
  const handleChangeCustomer = (newValue) => {
    const selectedOptions = customer.find((option) => option === newValue)
    setCustomerName({
      _id: selectedOptions?._id,
      customerName: selectedOptions?.Customer,
      address: selectedOptions?.billingAddress + ' ' + selectedOptions?.billingCity,
      phone: selectedOptions?.customerCompanyPhone
    });
  }
  const Create = `${dayjs(Date.now()).format('DD/MM/YYYY')} ${user.data.userName} Created M-${String(serviceNumber).padStart(6, '0')}`;

  // Data already fetched in the combined useEffect above.
  const [openAutocomplete1, setOpenAutocomplete1] = useState(false);

  const handleOpenOpenAutocomplete1 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete1(true);
  };
  const handleCloseOpenAutocomplete1 = () => {
    setOpenAutocomplete1(false);
  };
  const handleCreateCustomer = (newCustomer) => {
    setCustomer([...customer, newCustomer])
  }
  {/** Customer info end */ }
  {/** Item start */ }
  // Data already fetched in the combined useEffect above.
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
  const handleChange = (e, i) => {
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
    const numericFields = ['itemQty', 'itemRate', 'itemDiscount', 'itemCost', 'itemBuy'];
    const cleanValue = numericFields.includes(name) ? sanitizeNumericInput(value) : value;
    list[i][name] = cleanValue;
    const qtyNum = parseFloat(list[i]['itemQty']) || 0;
    const rateNum = parseFloat(list[i]['itemRate']) || 0;
    const costNum = parseFloat(list[i]['itemCost']) || 0;
    const discNum = parseFloat(list[i]['itemDiscount']) || 0;
    const buyNum = parseFloat(list[i]['itemBuy']) || 0;
    list[i]['totalAmount'] = Math.round((qtyNum * rateNum) * 100) / 100;
    list[i]['totalCost'] = Math.round((qtyNum * costNum) * 100) / 100;
    list[i]['discount'] = list[i]['totalAmount'] * discNum;
    list[i]['percentage'] = list[i]['discount'] / 100;
    list[i]['itemAmount'] = Math.round((list[i]['totalAmount'] - list[i]['percentage']) * 100) / 100;
    list[i]['totalGenerale'] = Math.round((costNum * buyNum) * 100) / 100;
    SetItems(list);
  }
  //addItem
  const addItem = () => {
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
    SetItems([...items, newItem]);
  }
  const addItemWhite = () => {
    SetItems([...items, {
      newDescription: "",
      idRow: v4(),
      itemName: {
        _id: "",
        itemName: "empty"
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
        itemName: "empty"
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
  const deleteItem = idRow => {
    SetItems(items => items.filter((Item) => Item.idRow !== idRow));
  };
  const filterItemInformation = ItemInformation.filter(option => !items.find((row) => option._id === row.itemName?._id && option.typeItem === "Goods"))
  {/** Item InFO */ }
  const [openAutocomplete2, setOpenAutocomplete2] = useState(false);

  const handleOpenOpenAutocomplete2 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete2(true);
  };
  const handleCloseOpenAutocomplete2 = () => {
    setOpenAutocomplete2(false);
  };
  const handleCreateItem = (newItem) => {
    setItemInformation([...ItemInformation, newItem])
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
  useEffect(() => {
    const result1 = (items || []).reduce((sum, row) => sum + parseFloat(row?.itemAmount || 0), 0)
    setSubTotal(result1.toFixed(2))
    let newTotal = Number(result1) + Number(totalLaborFeesGenerale || 0)
    setTotalInvoice(newTotal)
  }, [items, totalLaborFeesGenerale])

  const [openItemUpdate, setOpenItemUpdate] = useState(false);
  const [idItem, setIdItem] = useState(null)

  const handleOpenItemUpdate = async (id) => {
    setOpenItemUpdate(true);
    setIdItem(id);
  };
  const handleCloseUpdateItem1 = () => {
    setOpenItemUpdate(false);
  }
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
  {/** Item InFO End */ }
  {/** Item end */ }
  const [openBack, setOpenBack] = useState(false);

  const handleOpenBack = (e) => {
    e.preventDefault()
    setOpenBack(true);
  };
  const handleCloseBack = () => {
    setOpenBack(false);
  };

  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [loadingOpenNavigateConvertInvoice, setLoadingOpenNavigateConvertInvoice] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpen = () => {
    setLoading(true);
    if (isNativeMobile()) {
      setTimeout(() => {
        setLoading(false);
        setLoadingOpenModal(false);
        navigate('/MaintenanceViewAdmin');
      }, 900);
      return;
    }
    setTimeout(() => {
      setLoading(false);
    }, 500)
    if (adjustmentNumber > 0) {
      setLoadingOpenNavigateConvertInvoice(true);
    } else {
      setLoadingOpenModal(true);
    }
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
    if (isNativeMobile()) {
      navigate('/MaintenanceViewAdmin');
    } else {
      window.location.reload();
    }
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  const handleDecision = (decision) => {
    //Navigate Based on th Decision
    if (decision === 'previous') {
      window.history.back();
    } else if (decision === 'stay') {
      handleClose();
    }
  }
  const [idRes, setIdRes] = useState('')
  const handleCreateNotification = async (ReferenceInfo, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: `M-${String(ReferenceInfoNumber).padStart(6, '0')} For ${customerName.customerName}`,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const [includeLetter, setIncludeLetter] = useState(false);
  const [attachedLetter, setAttachedLetter] = useState('');
  const [saving, setSaving] = useState('')
  const handleSubmit = async (e) => {
    e.preventDefault();
    const custName = customerName?.customerName || (typeof customerName === 'string' ? customerName : '');
    if (!custName || custName.trim() === '' || custName === 'undefined' || custName === 'null') {
      toast.error('Please select a valid Customer Name before saving.');
      setSaving('');
      return;
    }
    setSaving('true')
    let status = ''
    if (adjustmentNumber > 0) {
      status = 'Close'
    } else if (adjustmentNumber === 0) {
      status = 'Open'
    }
    const itemsWithoutData = items.map(({ data, contentType, ...rest }) => rest);

    const data = {
       _id: v4(),
       customerName, serviceNumber,
       serviceDate: serviceDate && dayjs.isDayjs(serviceDate) ? serviceDate.toDate() : (serviceDate ? new Date(serviceDate) : new Date()),
       actionTaken: actionTaken || '',
       visitDate: visitDate && dayjs.isDayjs(visitDate) ? visitDate.toDate() : (visitDate ? new Date(visitDate) : null), itemDescriptionInfo: itemDescriptionInfo || '', warranty, defectDescription: defectDescription || '', technicianAssign, brand: brand || '', model, serviceName, action, serialNo: serialNo || '', status, items: itemsWithoutData, adjustmentNumber, adjustment, totalInvoice, subTotal,
       note, totalLaborFees, laborPercentage, totalDiscount, laborDiscount, laborQty, totalLaborFeesGenerale, synced: false,
       includeAssetControl, assetControlReport,
       includeLetter: Boolean(includeLetter),
       attachedLetter: attachedLetter || '',
       fleetId: selectedFleetVehicle?._id || null,
       fleetPlateNumber: selectedFleetVehicle?.plateNumber || '',
       fleetVehicleName: selectedFleetVehicle ? `${selectedFleetVehicle.carMake} ${selectedFleetVehicle.carModel} (${selectedFleetVehicle.plateNumber})`.trim() : ''
    };
    try {
      const res = await axios.post(apiUrl, data);
      if (res) {
        // Open Loading View
        const ReferenceInfo = res.data.data._id
        const ReferenceInfoNumber = res.data.data.serviceNumber
        handleCreateNotification(ReferenceInfo, ReferenceInfoNumber)
        //await db.maintenanceSchema.add({...res.data.data,_id:res.data.data._id, synced: true })
        handleOpen();
        setIdRes(res.data.data._id)
      }
    } catch (error) {
      if (error) {
        setSaving('')
        handleError();
      }
    }
  }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const AutocompletePaper_1 = useCallback(({ children, ...other }) => (

                        <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                          {children}
                          <div>
                            <button onClick={(e) => handleOpenOpenAutocomplete1(e)} disabled={!canCreateItem} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                              ADD NEW CUSTOMER
                            </button>
                          </div>
                        </Box>
                      ), [canCreateItem]);
  const AutocompletePaper_2 = useCallback(({ children, ...other }) => (

                                                          <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                                            {children}
                                                            {canViewCosts && (
                                                              <div>
                                                                <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={!canCreateItem} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                                                  ADD NEW Item
                                                                </button>
                                                              </div>
                                                            )}
                                                          </Box>
                                                        ), [canCreateItem, canViewCosts]);

  if (isMobile) {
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
            <IconButton onClick={() => navigate(-1)} sx={{ color: '#ffffff', p: 0.5 }}>
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                New Maintenance Job
              </Typography>
              <Typography variant="caption" sx={{ color: '#E0E7FF' }}>
                M-{String(serviceNumber || 1).padStart(6, '0')}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={handleSubmit}
            disabled={loading || saving === 'true'}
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
            {saving === 'true' ? 'Saving...' : 'Save'}
          </Button>
        </Box>

        <Box sx={{ p: 2 }}>
          {/* Card 1: Order & Technician */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Service Overview
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Autocomplete
                  size="small"
                  options={customer || []}
                  getOptionLabel={(option) => option?.customerName || option?.Customer || ''}
                  value={customerName?.customerName ? customerName : null}
                  onChange={(e, val) => setCustomerName(val || {})}
                  renderInput={(params) => (
                    <TextField {...params} label="Select Customer *" size="small" fullWidth />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth size="small">
                  <InputLabel>Assigned Technician</InputLabel>
                  <Select
                    value={technicianAssign || ''}
                    label="Assigned Technician"
                    onChange={(e) => setTechnicianAssign(e.target.value)}
                  >
                    <MenuItem value=""><em>Unassigned</em></MenuItem>
                    {filterEmployee.map((emp) => (
                      <MenuItem key={emp._id || emp.employeeName} value={emp.employeeName}>
                        {emp.employeeName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Service Date"
                    value={serviceDate ? dayjs(serviceDate) : null}
                    onChange={(date) => setServiceDate(date)}
                    slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                    format="DD/MM/YYYY"
                  />
                </LocalizationProvider>
              </Grid>
            </Grid>
          </Card>

          {/* Card 2: Appliance & Defect */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Appliance & Defect Info
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Autocomplete
                  options={fleetList}
                  getOptionLabel={(option) => option ? `[${option.plateNumber}] ${option.carMake} ${option.carModel} ${option.vehicleColor ? `• ${option.vehicleColor}` : ''}` : ''}
                  value={selectedFleetVehicle}
                  isOptionEqualToValue={(option, val) => option?._id === val?._id}
                  onChange={(event, newValue) => {
                    setSelectedFleetVehicle(newValue);
                    if (newValue) {
                      if (!brand || brand.trim() === '') setBrand(newValue.carMake || '');
                      if (!model || model.trim() === '') setModel(newValue.carModel || '');
                      if (!itemDescriptionInfo || itemDescriptionInfo.trim() === '') {
                        setItemDescriptionInfo(`${newValue.carMake} ${newValue.carModel} ${newValue.plateNumber}`.trim());
                      }
                      // If customerName not set or empty, auto-populate Global Gate
                      if (!customerName || !customerName.customerName) {
                        const ggCust = (customer || []).find(c => (c.Customer || c.customerName || '').toUpperCase().includes('GLOBAL GATE'));
                        if (ggCust) {
                          setCustomerName({
                            _id: ggCust._id,
                            customerName: ggCust.Customer || ggCust.customerName,
                            Customer: ggCust.Customer || ggCust.customerName
                          });
                        }
                      }
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      label="Company Fleet Vehicle (Optional - If Company Car)"
                      placeholder="Select car by plate # or model..."
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <SmartTextInput
                  fullWidth
                  size="small"
                  label="Appliance Description"
                  presetKey="appliances"
                  value={itemDescriptionInfo || ''}
                  onChange={(val) => setItemDescriptionInfo(val)}
                  mode="upper"
                />
              </Grid>
              <Grid item xs={6}>
                <SmartTextInput fullWidth size="small" label="Brand" value={brand || ''} onChange={(val) => setBrand(val)} mode="upper" />
              </Grid>
              <Grid item xs={6}>
                <SmartTextInput fullWidth size="small" label="Model" value={model || ''} onChange={(val) => setModel(val)} mode="upper" />
              </Grid>
              <Grid item xs={12}>
                <SmartTextInput
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                  label="Defect Description"
                  presetKey="defects"
                  value={defectDescription || ''}
                  onChange={(val) => setDefectDescription(val)}
                  mode="upper"
                />
              </Grid>
            </Grid>
          </Card>

          {/* Card 3: Asset Control Schedule */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', border: '1.5px solid #EEF2FF' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: '#30368a', fontWeight: 800, textTransform: 'uppercase' }}>
                📋 Asset Control Schedule ({assetControlReport?.units?.length || 0})
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(includeAssetControl)}
                    onChange={(e) => setIncludeAssetControl(e.target.checked)}
                    color="primary"
                    size="small"
                  />
                }
                label={<Typography variant="caption" sx={{ fontWeight: 700 }}>Enable</Typography>}
              />
            </Box>

            {includeAssetControl && (
              <Box sx={{ mt: 1.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Subject"
                  value={assetControlReport?.subject || 'Assets Report'}
                  onChange={(e) => setAssetControlReport(prev => ({ ...prev, subject: e.target.value }))}
                  sx={{ mb: 1.5 }}
                />

                {(assetControlReport?.units || []).map((unit, uIdx) => (
                  <Box key={unit.idRow || uIdx} sx={{ p: 1.5, mb: 1.5, backgroundColor: '#F8FAFC', borderRadius: 2.5, border: '1px solid #E2E8F0' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                        Unit #{uIdx + 1}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setAssetControlReport(prev => ({
                            ...prev,
                            units: prev.units.filter((_, idx) => idx !== uIdx)
                          }));
                        }}
                        sx={{ color: '#EF4444' }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    <Grid container spacing={1.5}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Device / Item Type"
                          value={unit.itemType || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssetControlReport(prev => ({
                              ...prev,
                              units: prev.units.map((u, idx) => idx === uIdx ? { ...u, itemType: val } : u)
                            }));
                          }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Brand"
                          value={unit.brand || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssetControlReport(prev => ({
                              ...prev,
                              units: prev.units.map((u, idx) => idx === uIdx ? { ...u, brand: val } : u)
                            }));
                          }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Model No"
                          value={unit.modelNo || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssetControlReport(prev => ({
                              ...prev,
                              units: prev.units.map((u, idx) => idx === uIdx ? { ...u, modelNo: val } : u)
                            }));
                          }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Serial No"
                          value={unit.serialNo || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssetControlReport(prev => ({
                              ...prev,
                              units: prev.units.map((u, idx) => idx === uIdx ? { ...u, serialNo: val } : u)
                            }));
                          }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Location"
                          value={unit.location || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssetControlReport(prev => ({
                              ...prev,
                              units: prev.units.map((u, idx) => idx === uIdx ? { ...u, location: val } : u)
                            }));
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Box>
                ))}

                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    const newUnit = {
                      idRow: v4(),
                      itemType: 'SPLIT A/C',
                      brand: '',
                      modelNo: '',
                      serialNo: '',
                      dateOfVisit: '',
                      location: '',
                      repairHistory: '',
                      deepCleaning: false,
                      softCleaning: false,
                      correctiveMaintenance: false,
                      reactiveMaintenance: false,
                      cleaningHistory: ''
                    };
                    setAssetControlReport(prev => ({
                      ...prev,
                      units: [...(prev.units || []), newUnit]
                    }));
                  }}
                  sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                >
                  + Add Equipment Unit
                </Button>
              </Box>
            )}
          </Card>

          {/* Card 4: Parts / Items Used */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                Parts / Items Used ({items.length})
              </Typography>
            </Box>

            {items.map((it, idx) => {
              const rawItemName = typeof it?.itemName === 'object' ? it?.itemName?.itemName : it?.itemName;
              const isCustomEmpty = !rawItemName || String(rawItemName).trim().toLowerCase() === 'empty';
              const name = isCustomEmpty ? (it?.itemDescription || `Custom Part #${idx + 1}`) : (rawItemName || `Part #${idx + 1}`);
              const desc = (!isCustomEmpty && it?.itemDescription) ? it.itemDescription : '';
              const qty = Number(it?.itemQty || 1);
              const rate = Number(it?.itemRate || 0);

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

                  {/* Description Input for Custom / Empty parts */}
                  {isCustomEmpty && (
                    <TextField
                      fullWidth
                      size="small"
                      label="Part / Service Description"
                      placeholder="e.g. DEMARREUR 'STARTER', OIL FILTER..."
                      value={it.itemDescription || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        SetItems(prev => prev.map(itemRow => itemRow.idRow === it.idRow ? { ...itemRow, itemDescription: val } : itemRow));
                      }}
                      sx={{ mt: 1 }}
                    />
                  )}

                  {/* Quantity and Price Inputs for Admins */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mt: 1.5, alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Qty:</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 2, px: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => {
                            SetItems(prev => prev.map(itemRow => {
                              if (itemRow.idRow === it.idRow) {
                                const newQty = Math.max(1, (Number(itemRow.itemQty) || 1) - 1);
                                const r = Number(itemRow.itemRate || 0);
                                return { ...itemRow, itemQty: newQty, itemAmount: newQty * r, totalAmount: newQty * r };
                              }
                              return itemRow;
                            }));
                          }}
                        >
                          -
                        </IconButton>
                        <Typography variant="body2" sx={{ fontWeight: 700, px: 1, minWidth: 20, textAlign: 'center' }}>
                          {qty}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => {
                            SetItems(prev => prev.map(itemRow => {
                              if (itemRow.idRow === it.idRow) {
                                const newQty = (Number(itemRow.itemQty) || 1) + 1;
                                const r = Number(itemRow.itemRate || 0);
                                return { ...itemRow, itemQty: newQty, itemAmount: newQty * r, totalAmount: newQty * r };
                              }
                              return itemRow;
                            }));
                          }}
                        >
                          +
                        </IconButton>
                      </Box>
                    </Box>

                    <TextField
                      size="small"
                      type="number"
                      label="Rate ($)"
                      value={it.itemRate != null ? it.itemRate : 0}
                      onChange={(e) => {
                        const r = parseFloat(e.target.value) || 0;
                        SetItems(prev => prev.map(itemRow => {
                          if (itemRow.idRow === it.idRow) {
                            const q = Number(itemRow.itemQty || 1);
                            return { ...itemRow, itemRate: r, itemAmount: q * r, totalAmount: q * r };
                          }
                          return itemRow;
                        }));
                      }}
                      InputProps={{ sx: { height: 36, fontSize: '0.85rem' } }}
                    />
                  </Box>

                  <Box sx={{ textAlign: 'right', mt: 0.5 }}>
                    <Typography variant="caption" sx={{ color: '#30368a', fontWeight: 700 }}>
                      Line Total: ${(qty * rate).toFixed(2)}
                    </Typography>
                  </Box>
                </Box>
              );
            })}

            {/* Add Part Autocomplete */}
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px dashed #E2E8F0' }}>
              <Autocomplete
                size="small"
                options={ItemInformation || []}
                getOptionLabel={(option) => option.itemName ? `${option.itemName}${option.itemBrand ? ' / ' + option.itemBrand : ''}` : (option.name || '')}
                onChange={(e, val) => {
                  if (val) {
                    const rate = Number(val.itemSellingPrice || 0);
                    SetItems(prev => [...prev, {
                      idRow: v4(),
                      itemName: { _id: val._id, itemName: val.itemName },
                      itemDescription: val.itemDescription || '',
                      itemQty: 1,
                      itemDiscount: 0,
                      itemRate: rate,
                      itemAmount: rate,
                      itemCost: Number(val.itemCostPrice || 0),
                      totalAmount: rate,
                      discount: 0,
                      percentage: 0,
                      itemBuy: 0,
                      itemWeight: val.itemWeight || '',
                      totalGenerale: 0,
                      totalCost: Number(val.itemCostPrice || 0),
                      stock: val.itemQuantity || val.stock || 0,
                      itemOut: 0,
                      newItemOut: 0,
                    }]);
                  }
                }}
                renderInput={(params) => (
                  <TextField {...params} placeholder="+ Add Part from Inventory..." size="small" />
                )}
              />

              {/* Add Custom / Empty slot button */}
              <Button
                fullWidth
                variant="outlined"
                size="small"
                onClick={addItemWhite}
                sx={{ mt: 1.5, borderRadius: 2, textTransform: 'none', fontWeight: 700, borderColor: '#30368a', color: '#30368a' }}
              >
                + Add Custom / Non-Inventory Part (Empty Slot)
              </Button>
            </Box>
          </Card>

          {/* Card 5: Labor Fees & Cost Summary (For Admins) */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 3, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Labor & Financial Breakdown
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Labor Fees ($)"
                  value={adjustmentNumber != null ? adjustmentNumber : 0}
                  onChange={(e) => setAdjustmentNumber(parseFloat(e.target.value) || 0)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Labor Hours/Qty"
                  value={laborQty != null ? laborQty : 0}
                  onChange={(e) => setLaborQty(parseFloat(e.target.value) || 0)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Labor Discount (%)"
                  value={laborDiscount != null ? laborDiscount : 0}
                  onChange={(e) => setLaborDiscount(parseFloat(e.target.value) || 0)}
                />
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ p: 1, backgroundColor: '#F8FAFC', borderRadius: 2, textAlign: 'right' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>Net Labor</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#30368a' }}>
                    ${(parseFloat(totalLaborFeesGenerale) || 0).toFixed(2)}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
            <Divider sx={{ my: 1.5 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>Parts Subtotal</Typography>
              <Typography variant="body1" sx={{ fontWeight: 700, color: '#1E293B' }}>
                ${(parseFloat(subTotal) || 0).toFixed(2)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#30368a' }}>Grand Total</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#10B981' }}>
                ${(parseFloat(subTotal || 0) + parseFloat(totalLaborFeesGenerale || 0)).toFixed(2)}
              </Typography>
            </Box>
          </Card>

          {/* Bottom Save Button */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={loading || saving === 'true'}
            sx={{
              backgroundColor: '#30368a',
              color: '#ffffff',
              fontWeight: 800,
              py: 1.5,
              borderRadius: 3,
              boxShadow: '0 4px 14px rgba(48, 54, 138, 0.3)',
              textTransform: 'none',
              fontSize: '1rem',
              '&:hover': { backgroundColor: '#202a5a' }
            }}
          >
            {saving === 'true' ? 'Saving Job Card...' : 'Save Job Card'}
          </Button>
        </Box>

        {/* Loading Modal */}
        <Modal disableEnforceFocus disableRestoreFocus open={loadingOpenModal} onClose={handleClose}>
          <Box sx={{ ...style, width: '90%', maxWidth: 400, borderRadius: 4, textAlign: 'center', p: 3 }}>
            {loading ? <Loader /> : (
              <div>
                <CheckCircleIcon sx={{ color: 'green', fontSize: 48, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Maintenance Created Successfully</Typography>
                <Button fullWidth variant="contained" onClick={() => navigate('/MaintenanceViewAdmin')} sx={{ mt: 2, backgroundColor: '#30368a', borderRadius: 2 }}>
                  Go to Maintenance
                </Button>
              </div>
            )}
          </Box>
        </Modal>

        {/* Error Modal */}
        <Modal disableEnforceFocus disableRestoreFocus open={ErrorOpenModal} onClose={handleCloseError}>
          <Box sx={{ ...style, width: '90%', maxWidth: 400, borderRadius: 4, textAlign: 'center', p: 3 }}>
            <CancelIcon sx={{ color: 'red', fontSize: 48, mb: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Error Occurred</Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mt: 1 }}>Please check required fields.</Typography>
            <Button fullWidth variant="outlined" onClick={handleCloseError} sx={{ mt: 2, borderRadius: 2 }}>
              Close
            </Button>
          </Box>
        </Modal>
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
              Add new Maintenance
            </Typography>
            <IconButton onClick={handleOpenBack}>
              <ArrowBack style={{ color: 'white' }} />
            </IconButton>
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
            <Typography sx={{ marginLeft: '10px', marginRight: '10px' }}>{user.data.userName}</Typography>
            <IconButton color="inherit" onClick={handleLogout}>
              <Logout style={{ color: 'white' }} />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={sideBar} onMouseEnter={() => setSideBar(true)} onMouseLeave={() => setSideBar(false)}>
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
              <form onSubmit={handleSubmit}>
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
                      <IconButton onClick={toggleSideShop}>
                        <SearchIcon className='btn1' style={{ backgroundColor: '#202a5a', fontSize: '40px' }} />
                      </IconButton>
                    </BlackTooltip>
                  </section>
                </div>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={1} component={Paper}>
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Job Card Info</p>
                  </Grid>
                  <Grid item xs={9}>
                    <Autocomplete
                      disableClearable
                      options={customer}
                      getOptionLabel={(option) => option.Customer}
                      onChange={(e, newValue) => {
                        handleChangeCustomer(newValue);
                      }}
                      PaperComponent={AutocompletePaper_1}
                      renderInput={(params) => <TextField {...params} label="Customer Name" required />}
                    />
                  </Grid>
                  <Grid item xs={3}>

                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                      <InputLabel htmlFor="serviceNumber">Service Order Number</InputLabel>
                      <OutlinedInput
                        type='number'
                        id='serviceNumber'
                        name='serviceNumber'
                        label='Service Order Number'
                        value={serviceNumber}
                        onChange={(e) => setServiceNumber(e.target.value)}
                        startAdornment={<InputAdornment position="start">M-</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          required
                          name='serviceDate'
                          label='Service Date'
                          value={dayjs(serviceDate)}
                          onChange={(date) => setServiceDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          required
                          name='visitDate'
                          label='Visit Date'
                          value={dayjs(visitDate)}
                          onChange={(date) => setVisitDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Appliance Info</p>
                  </Grid>
                  <Grid item xs={12}>
                    <SmartTextInput
                      id='itemDescription'
                      name='itemDescription'
                      label='Item Description'
                      presetKey='appliances'
                      value={itemDescriptionInfo}
                      onChange={(val) => setItemDescriptionInfo(val)}
                      mode="upper"
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <SmartTextInput
                      id='brand'
                      name='brand'
                      label='Brand'
                      value={brand}
                      onChange={(val) => setBrand(val)}
                      mode='title'
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <SmartTextInput
                      id='model'
                      name='model'
                      label='Model'
                      value={model}
                      onChange={(val) => setModel(val)}
                      mode='upper'
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <SmartTextInput
                      id='serialNo'
                      name='serialNo'
                      label='Serial No'
                      value={serialNo}
                      onChange={(val) => setSerialNo(val)}
                      mode='upper'
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <SmartTextInput
                      id='defectDescription'
                      name='defectDescription'
                      label='Defect Description'
                      presetKey='defects'
                      value={defectDescription}
                      onChange={(val) => setDefectDescription(val)}
                      mode="upper"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <SmartTextInput
                      id='warranty'
                      name='warranty'
                      label='Warranty Status'
                      value={warranty}
                      onChange={(val) => setWarranty(val)}
                      mode='title'
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Technician Assign</p>
                  </Grid>
                  <Grid item xs={12}>
                    <Autocomplete
                      disableClearable
                      options={filterEmployee}
                      getOptionLabel={(option) => option.employeeName}
                      renderOption={(props, option) => (<Box {...props}>{option.employeeName}</Box>)}
                      renderInput={(params) => <TextField {...params} label="Technician" required />}
                      onChange={(e, newValue) => handleChangeEmployee(newValue ? newValue : '')}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Action Taken</p>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="action">Action</InputLabel>
                      <Select
                        required
                        id="action"
                        value={action}
                        onChange={(e) => setAction(e.target.value)}
                        name="action"
                        label="action"
                        defaultValue="Carry-In"
                      >
                        <MenuItem value="Carry-In">Carry-In</MenuItem>
                        <MenuItem value="In-Home">In-Home</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <SmartTextInput
                      id='actionTaken'
                      name='actionTaken'
                      label='Action Taken'
                      presetKey='actions'
                      multiline
                      rows={5}
                      value={actionTaken}
                      onChange={(val) => setActionTaken(val)}
                      mode="upper"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <SmartTextInput
                      id='note'
                      name='note'
                      label='Note'
                      multiline
                      rows={5}
                      value={note}
                      onChange={(val) => setNote(val)}
                      mode="upper"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Finance</p>
                  </Grid>
                  <Grid item xs={12}>

                    <div>
                      <DragDropContext onDragEnd={handleDragEnd}>
                        <table className='tableInfo10' style={{ marginLeft: '-20px' }}>
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Item</th>
                              {canViewCosts && <th>Stock-A</th>}
                              <th>Quantity</th>
                              {canViewCosts && <th>Rate</th>}
                              {canViewCosts && <th>Discount</th>}
                              {canViewCosts && <th>Amount</th>}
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
                                {items.map((Item, i) => (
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
                                              <td colSpan={canViewCosts ? 5 : 2}><TextField
                                                required
                                                name='newDescription' id='newDescription'
                                                value={Item.newDescription}
                                                onChange={(e) => handleChange(e, i)}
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
                                              {canViewCosts && <td></td>}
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
                                                            <Typography hidden={Boolean(!Item.itemName || String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' || String(Item.itemName?.itemName || '').trim() === '')} sx={{ fontSize: '23px' }}>{Item.itemName ? (typeof Item.itemName === 'string' ? Item.itemName.toUpperCase() : (Item.itemName?.itemName?.toUpperCase() || '')) : ''}</Typography>
                                                            <TextField
                                                              name='itemDescription' id='itemDescription'
                                                              value={Item.itemDescription}
                                                              multiline
                                                              rows={3}
                                                              onChange={(e) => handleChange(e, i)}
                                                              size="small"
                                                              sx={{ width: '350px', backgroundColor: 'white', fontSize: 12 }}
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
                                                            Item.itemName._id && canViewCosts && (
                                                              <BlackTooltip title="Edit" placement='bottom'>
                                                                <IconButton onClick={() => handleOpenItemUpdate(Item.itemName._id)} style={{ position: 'relative', float: 'right' }}>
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
                                                        getOptionLabel={(option) => option.itemName + (option.itemBrand ? `/${option.itemBrand}` : '')}
                                                        renderOption={(props, option) => (
                                                          <Box component="li" {...props} sx={{ backgroundColor: '#f2f2f2', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', py: 0.75, px: 1.5 }}>
                                                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#202a5a' }}>{option.itemName}</Typography>
                                                            {(option.itemBrand || option.itemDescription) && (
                                                              <Typography variant="caption" color="text.secondary">{option.itemBrand} {option.itemDescription ? `— ${option.itemDescription}` : ''}</Typography>
                                                            )}
                                                          </Box>
                                                        )}
                                                        renderInput={(params) =>
                                                          <TextField multiline
                                                            rows={4} {...params} required
                                                          />}
                                                        inputValue={inputValue}
                                                        onInputChange={(event, newInputValue) => {
                                                          setInputValue(newInputValue);
                                                        }}
                                                        filterOptions={(options, { inputValue }) => {
                                                          const q = (inputValue || '').toLowerCase();
                                                          return options.filter(
                                                            (option) =>
                                                              (option.itemName || '').toLowerCase().includes(q) ||
                                                              (option.itemBrand || '').toLowerCase().includes(q) ||
                                                              (option.itemDescription || '').toLowerCase().includes(q)
                                                          ).slice(0, 100);
                                                        }}
                                                        onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                                                        size="small"
                                                        PaperComponent={AutocompletePaper_2}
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
                                              {canViewCosts && (
                                                <td>
                                                  <TextField
                                                    disabled
                                                    name='stock' id='stock'
                                                    value={Item.stock}
                                                    onChange={(e) => handleChange(e, i)}
                                                    size="small"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                              )}
                                              <td>
                                                <TextField
                                                  name='itemQty' id='itemQty'
                                                  onChange={(e) => handleChange(e, i)}
                                                  size="small"
                                                  value={Item.itemQty}
                                                  sx={{ width: '100px', backgroundColor: 'white' }}
                                                />
                                              </td>
                                              {canViewCosts && (
                                                <td >
                                                  <TextField
                                                    name='itemRate' id='itemRate'
                                                    value={Item.itemRate}
                                                    disabled={!canEditRate}
                                                    onChange={(e) => handleChange(e, i)}
                                                    size="small"
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                              )}
                                              {canViewCosts && (
                                                <td >
                                                  <TextField
                                                    name='itemDiscount' id='itemDiscount'
                                                    value={Item.itemDiscount}
                                                    onChange={(e) => handleChange(e, i)}
                                                    size="small"
                                                    type='number'
                                                    placeholder='1 to 5 %'
                                                    sx={{ width: '100px', backgroundColor: 'white' }}
                                                  />
                                                </td>
                                              )}
                                              {canViewCosts && (
                                                <td id='amountTotalInvoice'>{Number(Item.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                              )}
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
                          {canViewCosts ? (
                            <tbody>
                              <tr>
                                <td></td>
                                <td colSpan={2}>
                                  <TextField
                                    name='adjustment' id='adjustment'
                                    size="small"
                                    value={adjustment}
                                    onChange={(e) => setAdjustment(e.target.value)}
                                    sx={{ backgroundColor: 'white' }}
                                  />
                                </td>
                                <td>
                                  <TextField
                                    id='laborQty'
                                    type='number'
                                    size="small"
                                    placeholder='labor QTY'
                                    name='laborQty'
                                    value={laborQty !== undefined ? laborQty : 0}
                                    onChange={(e) => setLaborQty(e.target.value)}
                                    sx={{ width: '150px', backgroundColor: 'white' }}
                                  />
                                </td>
                                <td>
                                  <TextField
                                    id='adjustmentNumber'
                                    size="small"
                                    placeholder='labor fees'
                                    name='adjustmentNumber'
                                    onChange={(e) => setAdjustmentNumber(e.target.value)}
                                    sx={{ width: '150px', backgroundColor: 'white' }}
                                  />
                                </td>
                                <td>
                                  <TextField
                                    name='laborDiscount' id='laborDiscount'
                                    size="small"
                                    onChange={(e) => setLaborDiscount(e.target.value)}
                                    placeholder='Discount'
                                    sx={{ backgroundColor: 'white' }}
                                  />
                                </td>
                                <td>
                                  <span>$</span><span>{Number(totalLaborFeesGenerale || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
                                </td>
                              </tr>
                              <tr>
                                <td></td>
                                <td></td>
                                <td></td>
                                <td colSpan={3}>Total Generale</td>
                                <td><span>$</span><span>{Number(totalInvoice || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span></td>
                              </tr>
                            </tbody>
                          ) : (
                            <tbody>
                              <tr>
                                <td></td>
                                <td>
                                  <TextField
                                    name='adjustment' id='adjustment'
                                    size="small"
                                    value={adjustment}
                                    onChange={(e) => setAdjustment(e.target.value)}
                                    sx={{ backgroundColor: 'white' }}
                                  />
                                </td>
                                <td>
                                  <TextField
                                    id='laborQty'
                                    type='number'
                                    size="small"
                                    placeholder='labor QTY'
                                    name='laborQty'
                                    value={laborQty !== undefined ? laborQty : 0}
                                    onChange={(e) => setLaborQty(e.target.value)}
                                    sx={{ width: '150px', backgroundColor: 'white' }}
                                  />
                                </td>
                                <td></td>
                              </tr>
                            </tbody>
                          )}
                        </table>
                      </DragDropContext>
                    </div>
                  </Grid>
                  <AssetControlReportSection
                    includeAssetControl={includeAssetControl}
                    setIncludeAssetControl={setIncludeAssetControl}
                    assetControlReport={assetControlReport}
                    setAssetControlReport={setAssetControlReport}
                    defaultCustomerName={customerName?.customerName || ''}
                    defaultRefNo={serviceName}
                    defaultTechnician={technicianAssign || ''}
                  />
                  <CoverLetterEditor
                    includeLetter={includeLetter}
                    setIncludeLetter={setIncludeLetter}
                    attachedLetter={attachedLetter}
                    setAttachedLetter={setAttachedLetter}
                    documentLabel="Maintenance Order"
                  />
                  <Grid item xs={12}>
                    {
                      saving !== 'true' ? <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button> : <p className='btnCustomer6' style={{ width: '100%', textAlign: 'center' }}>Saving...</p>
                    }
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
              <Typography>Do you want to stop creating service ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop creating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/MaintenanceViewAdmin')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
            </Grid>
            <Grid item xs={6}>
              <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{ width: '100%' }}>No</button>
            </Grid>
          </Grid>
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
                <button onClick={() => handleDecision('stay')} className='btnCustomer'>
                  Add New
                </button>
                <button onClick={() => handleDecision('previous')} className='btnCustomer'>
                  Go Back
                </button>
              </div>
            </div>
          )}
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={loadingOpenNavigateConvertInvoice}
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
              <Grid container sx={{ alignItems: 'center', padding: '15px' }} spacing={2}>
                <Grid item xs={12} sx={{ textAlign: 'center' }}>
                  <p><CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} /></p>
                  <Typography>Data Saved successfully,Do you want to convert to an invoice ? </Typography>
                  <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> You should convert the service order to invoice when it closed</span></p>
                </Grid>
                <br />
                <Grid item xs={6}>
                  <button onClick={() => handleDecision('previous')} className='btnCustomer'>
                    Later
                  </button>
                </Grid>
                <Grid item xs={6}>
                  <NavLink to={`/MaintenanceConvertToInvoice/${idRes}`} className='LinkName'>
                    <button className='btnCustomer'>Convert To Invoice</button>
                  </NavLink>
                </Grid>
              </Grid>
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
              <h2 style={{ color: 'red' }}>Saving Failed</h2>
              <button className='btnCustomer' onClick={handleCloseError}>
                Try Again
              </button>
            </div>
          )}
        </Box>
      </Modal>

      <Modal disableEnforceFocus disableRestoreFocus
        open={openAutocomplete1}
        onClose={handleCloseOpenAutocomplete1}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style2, width: 800 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseOpenAutocomplete1} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <br />
          <div style={{ height: '600px', padding: '20px', overflow: 'hidden', overflowY: 'scroll' }}>
            <CustomerFormView2 onCreateOption={handleCreateCustomer} onClose={handleCloseOpenAutocomplete1} />
          </div>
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
        onClose={handleCloseUpdateItem1}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style2, width: 800 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseUpdateItem1} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <br />
          <div style={{ height: '600px', padding: '20px', overflow: 'hidden', overflowY: 'scroll' }}>
            <ItemUpdateView2 onClose={handleCloseItemUpdate} id={idItem} />
          </div>
        </Box>
      </Modal>
      {/** Side Shop Drawer */}
      <SideDrawer
        anchor="right"
        open={sideShopOpen}
        onClose={toggleSideShop}
        PaperProps={{
          sx: { width: '500px', backgroundColor: '#f5f5f5', padding: '20px' },
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" component="div">
            Select Item from Shop
          </Typography>
          <IconButton onClick={toggleSideShop}>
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
                          onClick={() => handleAddToMaintenance(item)}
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
    </div>
  )
}

export default MaintenanceFormView
