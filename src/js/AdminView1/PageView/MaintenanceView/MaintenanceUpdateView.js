import { useDocumentLock } from '../../../hooks/useDocumentLock';
import React, { useEffect, useState, useCallback } from 'react';
import { useIsMobile, isNativeMobile } from '../../../utils/isMobile';
import LanguageFixerButton from '../../../component/LanguageFixerButton';
import SmartTextInput from '../../../component/SmartTextInput';
import SidebarDash1 from '../../../component/SidebarDash1';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import DeleteIcon from '@mui/icons-material/Delete';
import { MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, Box, Autocomplete, Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment, Divider, Card, CardContent, CardMedia, Pagination, Button, SwipeableDrawer, Avatar, FormControlLabel, Checkbox } from '@mui/material'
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
import axios from 'axios'
import { cachedGet, invalidateCache } from '../../../utils/apiCache';
import { Add, ArrowUpwardOutlined, Check, DragIndicatorRounded, Edit, Refresh, RemoveCircleOutline } from '@mui/icons-material';
import { ENDPOINT_URL } from '../../../apiConfig';
import { isActiveTechnician } from '../../../utils/employeeStatusUtils';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { v4 } from 'uuid';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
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
import Delete from '@mui/icons-material/Delete';
import dayjs from 'dayjs';
import { Close } from '@mui/icons-material';
import ItemFormView2 from '../ItemView/ItemFormView2';
import ItemUpdateView2 from '../ItemView/ItemUpdateView2';
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { toast } from 'react-toastify';
import ItemThumbnail from '../../../component/ItemThumbnail';
import AssetControlReportSection, { DEFAULT_ASSET_CONTROL_REPORT } from './AssetControlReportSection';
import { CoverLetterEditor } from '../../../component/CoverLetterSection';
import { notifyWarning } from '../../../utils/nonBlockingDialog';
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

function MaintenanceUpdateView() {
  const { id } = useParams();
  const { isLocked, lockConfig, lockError, forceRelease, retryLock } = useDocumentLock(id, 'maintenance');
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
  const [serviceDate, setServiceDate] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [itemDescriptionInfo, setItemDescriptionInfo] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [statusInfo, setStatusInfo] = useState("");
  const [warranty, setWarranty] = useState("");
  const [defectDescription, setDefectDescription] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [action, setAction] = useState("");
  const [serialNo, setSerialNo] = useState("");
  const [inputValue, setInputValue] = React.useState('');
  const [ItemInformation, setItemInformation] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
  const [totalInvoice, setTotalInvoice] = useState(0);
  const [adjustment, setAdjustment] = useState('Labor Fees');
  const [adjustmentNumber, setAdjustmentNumber] = useState(0);
  const [laborQty, setLaborQty] = useState(0);
  const [laborDiscount, setLaborDiscount] = useState(0);
  const totalLaborFees = adjustmentNumber * laborQty
  const totalDiscount = isNaN(totalLaborFees * laborDiscount) ? 0 : parseFloat(totalLaborFees * laborDiscount);
  const laborPercentage = totalDiscount / 100;
  const totalLaborFeesGenerale = parseFloat(totalLaborFees) - parseFloat(laborPercentage);
  const [serviceNumber, setServiceNumber] = useState(0);
  const [items, SetItems] = useState([
  ]);
  const [note, setNote] = useState("");
  const [technicianAssign, setTechnicianAssign] = useState('');
  const [customerName, setCustomerName] = useState(null);
  const [customer, setCustomer] = useState([]);
  const [employee, setEmployee] = useState([]);
  const [grantAccess, setGrantAccess] = useState([]);
  const [costVisibility, setCostVisibility] = useState(false);
  const [reason, setReason] = useState("");
  const [converted, setConverted] = useState("");
  const [includeAssetControl, setIncludeAssetControl] = useState(false);
  const [assetControlReport, setAssetControlReport] = useState(DEFAULT_ASSET_CONTROL_REPORT);
  const [fleetList, setFleetList] = useState([]);
  const [selectedFleetVehicle, setSelectedFleetVehicle] = useState(null);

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
  const canCreateCustomer = isOwner || grantAccess.some(row => row.moduleName === "Customer" && row.access.createM === true);
  const canCreateItem = isOwner || grantAccess.some(row => row.moduleName === "Item" && row.access.createM === true);

  // Side Shop State
  const [sideShopOpen, setSideShopOpen] = useState(false);
  const [shopItems, setShopItems] = useState([]);
  const [shopPage, setShopPage] = useState(1);
  const [shopSearch, setShopSearch] = useState('');
  const [shopTotalPages, setShopTotalPages] = useState(1);
  const [shopLoading, setShopLoading] = useState(false);
  const [rate, setRate] = useState(1);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resMaintenance, resItem, resCustomer, resEmployee, resRate, resFleet] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/get-maintenance/${id}`),
          axios.get(`${ENDPOINT_URL}/item`),
          axios.get(`${ENDPOINT_URL}/customer`),
          axios.get(`${ENDPOINT_URL}/employee`),
          axios.get(`${ENDPOINT_URL}/rate`),
          axios.get(`${ENDPOINT_URL}/fleet/active-list`).catch(() => ({ data: { data: [] } }))
        ]);

        if (resFleet?.data?.data) {
          setFleetList(resFleet.data.data);
        }

        const mData = resMaintenance.data.data;
        if (mData) {
          if (mData.fleetId) {
            const foundCar = (resFleet?.data?.data || []).find(f => f._id === mData.fleetId);
            if (foundCar) {
              setSelectedFleetVehicle(foundCar);
            } else {
              setSelectedFleetVehicle({
                _id: mData.fleetId,
                plateNumber: mData.fleetPlateNumber || '',
                carMake: mData.fleetVehicleName || '',
                carModel: ''
              });
            }
          }
          setServiceDate(mData.serviceDate || "");
          setVisitDate(mData.visitDate || "");
          setItemDescriptionInfo(mData.itemDescriptionInfo || "");
          setBrand(mData.brand || "");
          setModel(mData.model || "");
          setWarranty(mData.warranty || "");
          setDefectDescription(mData.defectDescription || "");
          setActionTaken(mData.actionTaken || "");
          setSerialNo(mData.serialNo || "");
          setServiceNumber(mData.serviceNumber || 0);
          setTechnicianAssign(mData.technicianAssign || '');
          setIncludeLetter(Boolean(mData.includeLetter));
          setAttachedLetter(mData.attachedLetter || '');
          setCustomerName(mData.customerName || null);
          const sanitizedItems = (mData.items || []).map((item) => {
            let itemNameObj = item.itemName;
            const hasDesc = Boolean(item.itemDescription && String(item.itemDescription).trim() !== '');
            const hasItemName = Boolean(itemNameObj && (typeof itemNameObj === 'string' ? itemNameObj.trim() !== '' && itemNameObj.trim().toLowerCase() !== 'empty' : (itemNameObj.itemName && String(itemNameObj.itemName).trim() !== '' && String(itemNameObj.itemName).trim().toLowerCase() !== 'empty')));
            if (hasDesc && !hasItemName) {
              itemNameObj = {
                _id: (typeof itemNameObj === 'object' ? itemNameObj?._id : '') || '',
                itemName: 'empty'
              };
            }
            return {
              ...item,
              itemName: itemNameObj,
              itemAmount: Number(item.itemAmount != null ? item.itemAmount : ((parseFloat(item.itemQty) || 0) * (parseFloat(item.itemRate) || 0))) || 0,
              itemQty: item.itemQty != null ? item.itemQty : 0,
              itemRate: item.itemRate != null ? item.itemRate : 0,
              itemDiscount: item.itemDiscount != null ? item.itemDiscount : 0,
            };
          });
          SetItems(sanitizedItems);
          setConverted(mData.Converted || "");
          setAdjustmentNumber(mData.adjustmentNumber || 0);
          setNote(mData.note || "");
          setLaborDiscount(mData.laborDiscount || 0);
          setStatusInfo(mData.status || "");
          setLaborQty(mData.laborQty || 0);
          setAction(mData.action || "");
          setIncludeAssetControl(mData.includeAssetControl || false);
          setAssetControlReport(mData.assetControlReport || DEFAULT_ASSET_CONTROL_REPORT);
        }

        setItemInformation((resItem.data.data || []).reverse());
        setCustomer((resCustomer.data.data || []).reverse());
        setEmployee(resEmployee.data.data || []);

        if (resRate.data.data && resRate.data.data.length > 0) {
          setRate(resRate.data?.data?.[0]?.rate || 1);
        }

      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, [id]);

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

  const toggleSideShop = () => {
    setSideShopOpen(!sideShopOpen);
  }

  const handleShopPageChange = (e, value) => {
    setShopPage(value);
  }

  const handleShopSearchChange = (e) => {
    setShopSearch(e.target.value);
    setShopPage(1);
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
        totalGenerale: Math.round((currentItem.itemCost * currentItem.itemBuy) * 100) / 100,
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
        itemBuy: 1,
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
  const CommentInfo =
  {
    idInfo: id,
    person: user.data.userName + ' Modified',
    reason
  }
  const dateComment = dayjs(Date.now())

  const [open1, setOpen1] = useState(false);

  const handleOpenUpdate = (e) => {
    e.preventDefault()
    setOpen1(true);
  };
  const handleCloseUpdate = () => {
    setOpen1(false);
  };

  {/** Item start */ }
  // Data already fetched in the combined useEffect above.
  const serviceItem = (ItemInformation || []).filter((row) => row.typeItem === 'Services');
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
      address: selectedOptions?.billingAddress + ' ' + selectedOptions?.billingCity,
      phone: selectedOptions?.customerCompanyPhone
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
    SetItems([...items, {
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
  const onServiceHandle = (idInfo) => {
    SetItems(items => items.map((row) => row.idRow === idInfo ? {
      ...row,
      itemOut: row.itemQty
    } : row))
  }
  // Data already fetched in the combined useEffect above.
  const handleClearTech = () => {
    setTechnicianAssign('');
    setAssetControlReport((prev) => (prev && typeof prev === 'object' ? { ...prev, technicianName: '' } : prev));
  }
  const isEmployedTechnician = (row) => isActiveTechnician(row, technicianAssign);

  const filterEmployee = (employee || []).filter(isEmployedTechnician);

  const handleChangeEmployee = (newValue) => {
    const selectedOptions = employee.find((option) => option === newValue)
    const nextTech = selectedOptions?.employeeName || (typeof newValue === 'string' ? newValue : '');
    setTechnicianAssign(nextTech);
    setAssetControlReport((prev) => (prev && typeof prev === 'object' ? { ...prev, technicianName: nextTech } : prev));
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
  const [openBack, setOpenBack] = useState(false);

  const handleOpenBack = (e) => {
    e.preventDefault()
    setOpenBack(true);
  };
  const handleCloseBack = () => {
    setOpenBack(false);
  };
  {/** Loading Start */ }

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
        setLoadingOpenNavigateConvertInvoice(false);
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
    setOpen1(false);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleClose = () => {
    setLoadingOpenModal(false);
    if (isNativeMobile()) {
      navigate('/MaintenanceViewAdmin');
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/MaintenanceViewAdmin');
    }
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  const handleDecision = (decision) => {
    //Navigate Based on th Decision
    if (decision === 'previous') {
      if (isNativeMobile()) {
        navigate('/MaintenanceViewAdmin');
      } else if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate('/MaintenanceViewAdmin');
      }
    
    } else if (decision === 'stay') {
      handleClose();
    }
  }
  {/** Loading End */ }

  let status = ''
  if (statusInfo === 'Close') {
    if (adjustmentNumber > 0) {
      status = 'Close'
    } else {
      status = 'Pending'
    }
  }
  else {
    if (adjustmentNumber > 0) {
      status = 'Close'
    } else {
      status = statusInfo
    }
  }
  const serviceName = `M-${String(serviceNumber).padStart(6, '0')}`;

  const [hideBack, setHideBack] = useState('');
  const handleCreateComment = async () => {
    const data = {
      idInfo: id,
      person: `${user.data.userName} Modify M-${String(serviceNumber).padStart(6, '0')}`,
      reason,
      dateNotification: dateComment
    };
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-notification/`, data)
      if (res) {
        setReason("");
      }
    } catch (error) {
      console.log(error)
    }
  }
  const handleSubmit = async (e) => {
    e.preventDefault();
    const custName = customerName?.customerName || (typeof customerName === 'string' ? customerName : '');
    if (!custName || custName.trim() === '' || custName === 'undefined' || custName === 'null') {
      toast.error('Please select a valid Customer Name before saving.');
      return;
    }
    const itemsWithoutData = items.map(({ data, contentType, ...rest }) => rest);

    const data = {
      customerName,
      serviceDate: serviceDate && dayjs.isDayjs(serviceDate) ? serviceDate.toDate() : (serviceDate ? new Date(serviceDate) : new Date()),
      visitDate: visitDate && dayjs.isDayjs(visitDate) ? visitDate.toDate() : (visitDate ? new Date(visitDate) : null),
      actionTaken: actionTaken || '',
      itemDescriptionInfo: itemDescriptionInfo || '',
      warranty,
      defectDescription: defectDescription || '',
      brand: brand || '',
      model,
      technicianAssign,
      serviceNumber,
      serviceName,
      serialNo: serialNo || '',
      status, action,
      items: itemsWithoutData, adjustmentNumber, totalInvoice, subTotal,
      note, totalLaborFees, laborPercentage, totalDiscount, laborDiscount, laborQty, totalLaborFeesGenerale, updateS: false,
      includeAssetControl, assetControlReport,
      includeLetter: Boolean(includeLetter),
      attachedLetter: attachedLetter || '',
      fleetId: selectedFleetVehicle?._id || null,
      fleetPlateNumber: selectedFleetVehicle?.plateNumber || '',
      fleetVehicleName: selectedFleetVehicle ? `${selectedFleetVehicle.carMake} ${selectedFleetVehicle.carModel} (${selectedFleetVehicle.plateNumber})`.trim() : ''
    };

    if (converted === true || converted === 'true') {
      notifyWarning("Cannot edit maintenance order while it is converted to an invoice. Please delete the linked invoice first.");
      return;
    }
    try {
      // Fetch fresh state from server
      const currentRes = await axios.get(`${ENDPOINT_URL}/get-maintenance/${id}`);
      const currentMaintenance = currentRes.data.data;

      // Merge local changes with server state (Rule 249 & Rule 250: strip immutable + legacy technician fields and unconditionally sync technicianAssign)
      const {
        _id: _omitId,
        __v: _omitV,
        tenantId: _omitTenant,
        createdAt: _omitCreated,
        updatedAt: _omitUpdated,
        technician: _omitTech,
        technicianName: _omitTechName,
        ...safeCurrent
      } = currentMaintenance || {};
      const cleanTech = String(technicianAssign || '').trim();
      const updatedData = {
        ...safeCurrent,
        ...data,
        technicianAssign: cleanTech,
        assetControlReport: {
          ...(assetControlReport && typeof assetControlReport === 'object' ? assetControlReport : {}),
          technicianName: cleanTech
        },
        updateS: false
      };

      const res = await axios.put(`${ENDPOINT_URL}/update-maintenance/${id}`, updatedData);
      if (res) {
        invalidateCache('/maintenance');
        handleCreateComment();
        handleOpen();
      }
    } catch (error) {
      console.error("Error updating maintenance:", error);
      handleError();
    }
  }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [includeLetter, setIncludeLetter] = useState(false);
  const [attachedLetter, setAttachedLetter] = useState('');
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
                                                              {canViewCosts && (
                                                                <div>
                                                                  <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={!canCreateItem} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                                                    ADD NEW Item
                                                                  </button>
                                                                </div>
                                                              )}
                                                            </Box>
                                                          ), [canCreateItem, canViewCosts]);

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
          <Button variant="contained" color="primary" onClick={() => { window.dispatchEvent(new CustomEvent('gg-force-bypass-unsaved')); if (window.history.length > 1) navigate(-1); else navigate('/MaintenanceViewAdmin'); }}>Go Back</Button>
          <Button variant="outlined" onClick={retryLock} sx={{ borderColor: '#93c5fd', color: '#93c5fd', '&:hover': { bgcolor: 'rgba(147, 197, 253, 0.1)', borderColor: '#60a5fa' } }}>Retry</Button>
          {isCEO && (
            <Button variant="outlined" color="error" onClick={forceRelease} sx={{ borderColor: '#ef4444', color: '#ef4444', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)', borderColor: '#dc2626' } }}>Force Unlock / Take Over</Button>
          )}
        </div>
      </div>
    );
  }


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
            <IconButton onClick={() => isNativeMobile() ? navigate('/MaintenanceViewAdmin') : (window.history.length > 1 ? navigate(-1) : navigate('/MaintenanceViewAdmin'))} sx={{ color: '#ffffff', p: 0.5 }}>
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                Edit Job Card
              </Typography>
              <Typography variant="caption" sx={{ color: '#E0E7FF' }}>
                M-{String(serviceNumber).padStart(6, '0')}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={handleSubmit}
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
          {/* Card 1: Order & Status */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Service Overview
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusInfo || 'Open'}
                    label="Status"
                    onChange={(e) => setStatusInfo(e.target.value)}
                  >
                    <MenuItem value="Open">Open</MenuItem>
                    <MenuItem value="In Progress">In Progress</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                    <MenuItem value="Close">Close</MenuItem>
                  </Select>
                </FormControl>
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
                    {technicianAssign && !filterEmployee.some(emp => emp.employeeName === technicianAssign) && (
                      <MenuItem value={technicianAssign}>
                        {technicianAssign} (Historical)
                      </MenuItem>
                    )}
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

          {/* Card 2: Customer / Site Details */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Client Information
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
              {customerName?.customerName || customerName?.Customer || 'N/A'}
            </Typography>
            {(customerName?.billingAddress || customerName?.address) && (
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                {customerName?.billingAddress || customerName?.address}
              </Typography>
            )}
            {(customerName?.customerCompanyPhone || customerName?.phone) && (
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.2 }}>
                Phone: {customerName?.customerCompanyPhone || customerName?.phone}
              </Typography>
            )}
          </Card>

          {/* Card 3: Appliance & Defect Info */}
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
                  label="Item / Appliance Description"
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
              <Grid item xs={6}>
                <SmartTextInput fullWidth size="small" label="Serial No" value={serialNo || ''} onChange={(val) => setSerialNo(val)} mode="upper" />
              </Grid>
              <Grid item xs={6}>
                <SmartTextInput fullWidth size="small" label="Warranty" value={warranty || ''} onChange={(val) => setWarranty(val)} mode="upper" />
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

          {/* Card 4: Repair Action & Notes */}
          <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
              Repair Action & Notes
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth size="small">
                  <InputLabel>Action</InputLabel>
                  <Select
                    value={action || 'Workshop'}
                    label="Action"
                    onChange={(e) => setAction(e.target.value)}
                  >
                    <MenuItem value="Workshop">Workshop</MenuItem>
                    <MenuItem value="On-Site">On-Site</MenuItem>
                    <MenuItem value="Carry-In">Carry-In</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <SmartTextInput fullWidth multiline rows={2} size="small" label="Action Taken" presetKey="actions" value={actionTaken || ''} onChange={(val) => setActionTaken(val)} mode="upper" />
              </Grid>
              <Grid item xs={12}>
                <SmartTextInput fullWidth multiline rows={2} size="small" label="Technical Notes" value={note || ''} onChange={(val) => setNote(val)} mode="upper" />
              </Grid>
            </Grid>
          </Card>

          {/* Card 5: Asset Control Schedule */}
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
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mt: 0.5 }}>
                          Maintenance Type:
                        </Typography>
                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.5 }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={Boolean(unit.deepCleaning)}
                                onChange={(e) => {
                                  const chk = e.target.checked;
                                  setAssetControlReport(prev => ({
                                    ...prev,
                                    units: prev.units.map((u, idx) => idx === uIdx ? { ...u, deepCleaning: chk } : u)
                                  }));
                                }}
                              />
                            }
                            label={<Typography variant="caption">Deep Clean</Typography>}
                          />
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={Boolean(unit.softCleaning)}
                                onChange={(e) => {
                                  const chk = e.target.checked;
                                  setAssetControlReport(prev => ({
                                    ...prev,
                                    units: prev.units.map((u, idx) => idx === uIdx ? { ...u, softCleaning: chk } : u)
                                  }));
                                }}
                              />
                            }
                            label={<Typography variant="caption">Soft Clean</Typography>}
                          />
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={Boolean(unit.correctiveMaintenance)}
                                onChange={(e) => {
                                  const chk = e.target.checked;
                                  setAssetControlReport(prev => ({
                                    ...prev,
                                    units: prev.units.map((u, idx) => idx === uIdx ? { ...u, correctiveMaintenance: chk } : u)
                                  }));
                                }}
                              />
                            }
                            label={<Typography variant="caption">Corrective</Typography>}
                          />
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={Boolean(unit.reactiveMaintenance)}
                                onChange={(e) => {
                                  const chk = e.target.checked;
                                  setAssetControlReport(prev => ({
                                    ...prev,
                                    units: prev.units.map((u, idx) => idx === uIdx ? { ...u, reactiveMaintenance: chk } : u)
                                  }));
                                }}
                              />
                            }
                            label={<Typography variant="caption">Reactive</Typography>}
                          />
                        </Box>
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Cleaning / Repair Notes"
                          value={unit.cleaningHistory || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssetControlReport(prev => ({
                              ...prev,
                              units: prev.units.map((u, idx) => idx === uIdx ? { ...u, cleaningHistory: val } : u)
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
                      units: [...(prev?.units || []), newUnit]
                    }));
                  }}
                  sx={{ mt: 1, borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                >
                  + Add Asset Unit
                </Button>
              </Box>
            )}
          </Card>

          {/* Card 6: Parts / Items Used */}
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

          {/* Card 7: Labor Fees & Cost Summary (For Admins) */}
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
            onClick={handleSubmit}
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
            {loading ? 'Saving...' : 'Update Job Card'}
          </Button>
        </Box>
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
              update maintenance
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
              <form onSubmit={handleOpenUpdate}>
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
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2} component={Paper}>
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Job Card Info</p>
                  </Grid>
                  <Grid item xs={9}>
                    {
                      customerName && (customerName.customerName || customerName.Customer || customerName.name) ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <p style={{ fontWeight: '500' }}>{customerName.customerName || customerName.Customer || customerName.name}</p>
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
                          getOptionLabel={(option) => option?.Customer || option?.customerName || ''}
                          filterOptions={(options, { inputValue }) => {
                            const term = (inputValue || '').toLowerCase();
                            return options.filter((opt) => 
                              ((opt?.Customer || opt?.customerName || '')).toLowerCase().includes(term) ||
                              ((opt?.billingAddress || '')).toLowerCase().includes(term) ||
                              ((opt?.customerCompanyPhone || '')).toLowerCase().includes(term)
                            );
                          }}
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
                      <InputLabel htmlFor="serviceNumber">Service Order Number</InputLabel>
                      <OutlinedInput
                        disabled={!isOwner}

                        id='serviceNumber'
                        name='serviceNumber'
                        label='Service Order Number'
                        value={serviceNumber}
                        onChange={(e) => setServiceNumber(e.target.value)}
                        startAdornment={<InputAdornment position="start">M</InputAdornment>}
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
                          disabled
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
                  <Grid item xs={3}>
                    <SmartTextInput
                      id='brand'
                      name='brand'
                      label='Brand'
                      value={brand}
                      onChange={(val) => setBrand(val)}
                      mode='title'
                    />
                  </Grid>
                  <Grid item xs={3}>
                    <SmartTextInput
                      id='model'
                      name='model'
                      label='Model'
                      value={model}
                      onChange={(val) => setModel(val)}
                      mode='upper'
                    />
                  </Grid>
                  <Grid item xs={3}>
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
                      id='warranty'
                      name='warranty'
                      label='Warranty Status'
                      value={warranty}
                      onChange={(val) => setWarranty(val)}
                      mode='title'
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
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Technician Assign</p>
                  </Grid>
                  <Grid item xs={12}>
                    {
                      technicianAssign !== '' ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <TextField
                            disabled
                            label='Technician'
                            value={technicianAssign}
                            sx={{ width: '100%', backgroundColor: 'white' }}
                          />
                          <BlackTooltip title="Clear" placement='right'>
                            <IconButton onClick={handleClearTech} style={{ position: 'relative', float: 'right' }}>
                              <RemoveCircleOutline style={{ color: '#202a5a' }} />
                            </IconButton>
                          </BlackTooltip>
                        </div>
                      ) : (
                        <Autocomplete
                          disableClearable
                          options={filterEmployee}
                          getOptionLabel={(option) => option.employeeName}
                          renderOption={(props, option) => (<Box {...props}>{option.employeeName}</Box>)}
                          renderInput={(params) => <TextField {...params} label="Technician" required />}
                          onChange={(e, newValue) => handleChangeEmployee(newValue ? newValue : '')}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                        />
                      )
                    }

                  </Grid>
                  <Grid item xs={12}>
                    <p style={{ textAlign: 'center' }}>Action Taken</p>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="action">Action</InputLabel>
                      <Select
                        required
                        id="action"
                        value={action !== undefined ? action : ''}
                        onChange={(e) => setAction(e.target.value)}
                        name="action"
                        label="action"
                        defaultValue="Carry-In"
                      >
                        <MenuItem value="Carry-In">Carry-In</MenuItem>
                        <MenuItem value="Carry-Out">Carry-Out</MenuItem>
                        <MenuItem value="In-Home" disabled={action === 'Carry-In' || action === 'Carry-Out'}>In-Home</MenuItem>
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
                    <div>
                      <DragDropContext onDragEnd={handleDragEnd}>
                        <table className='tableInfo10' style={{ marginLeft: '-30px' }}>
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
                                {newArray2.map((Item, i) => (
                                  <Draggable key={Item.idRow} draggableId={`droppable${Item.idRow}`} index={i}>
                                    {(provided, snapshot) => {
                                      const related = serviceItem.find((row1) => row1._id === Item.itemName._id)
                                      return (
                                        <tr
                                          ref={provided.innerRef}
                                          {...provided.draggableProps}
                                        >
                                          {
                                            (Item.newDescription !== undefined && (!Item.itemName?._id || Item.itemName?.itemName === 'empty' || !Item.itemName)) ? (
                                              <>
                                                <td {...provided.dragHandleProps} ><DragIndicatorRounded /></td>
                                                <td colSpan={canViewCosts ? 5 : 2}><TextField
                                                  name='newDescription' id='newDescription'
                                                  value={Item.newDescription}
                                                  onChange={(e) => handleChange(e, Item.idRow)}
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
                                                        <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                                                          <ItemThumbnail
                                                            itemId={Item.itemName?._id}
                                                            initialData={Item.data}
                                                            initialType={Item.contentType}
                                                          />
                                                          <div >
                                                            <Typography hidden={Boolean(!Item.itemName || String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' || String(Item.itemName?.itemName || '').trim() === '')} sx={{ fontSize: '23px' }}>{Item.itemName ? (typeof Item.itemName === 'string' ? Item.itemName.toUpperCase() : (Item.itemName?.itemName?.toUpperCase() || '')) : ''}</Typography>
                                                            <TextField
                                                              name='itemDescription' id='itemDescription'
                                                              value={Item.itemDescription}
                                                              multiline
                                                              rows={3}
                                                              onChange={(e) => handleChange(e, Item.idRow)}
                                                              size="small"
                                                              sx={{ width: '300px', backgroundColor: 'white', fontSize: 12 }}
                                                            />
                                                          </div>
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
                                                {canViewCosts && (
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
                                                )}
                                                <td>
                                                  <TextField
                                                    name='itemQty' id='itemQty'
                                                    onChange={(e) => handleChange(e, Item.idRow)}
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
                                                      onChange={(e) => handleChange(e, Item.idRow)}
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
                                                      onChange={(e) => handleChange(e, Item.idRow)}
                                                      size="small"
                                                      placeholder='1 to 5 %'
                                                      sx={{ width: '100px', backgroundColor: 'white' }}
                                                    />
                                                  </td>
                                                )}
                                                {canViewCosts && (
                                                  <td id='amountTotalInvoice'>{Number(Item.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                )}
                                                <td style={{ textAlign: 'center' }} >
                                                  <span style={{ display: 'flex' }}>
                                                    <LightTooltip title="Delete" placement='top'>
                                                      <IconButton onClick={() => deleteItem(Item.idRow)} >
                                                        <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                      </IconButton>
                                                    </LightTooltip>
                                                    {
                                                      related && (
                                                        <BlackTooltip title="Completed" placement="bottom">
                                                          <span hidden={parseFloat(Item.itemOut) === parseFloat(Item.itemQty)}>
                                                            <IconButton onClick={() => onServiceHandle(Item.idRow)}>
                                                              <Check style={{ color: 'green' }} />
                                                            </IconButton>
                                                          </span>
                                                        </BlackTooltip>
                                                      )
                                                    }
                                                  </span>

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
                                      )
                                    }
                                    }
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
                                    disabled={action === undefined || action === 'Carry-In'}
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
                                    disabled={action === undefined || action === 'Carry-In'}
                                    size="small"
                                    placeholder='labor fees'
                                    name='adjustmentNumber'
                                    value={adjustmentNumber}
                                    onChange={(e) => setAdjustmentNumber(e.target.value)}
                                    sx={{ width: '150px', backgroundColor: 'white' }}
                                  />
                                </td>
                                <td>
                                  <TextField
                                    disabled={action === undefined || action === 'Carry-In'}
                                    name='laborDiscount' id='laborDiscount'
                                    size="small"
                                    value={laborDiscount}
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
                                    disabled={action === undefined || action === 'Carry-In'}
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
                    <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button>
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
              <Typography>Do you want to stop updating service ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop updating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => {
                const hasMainMaintenanceRead = isOwner || (grantAccess || []).some(r => r.moduleName === "Maintenance" && r.access.readM === true);
                if (window.history.length > 1) {
                  navigate(-1);
                } else if (hasMainMaintenanceRead) {
                  navigate('/MaintenanceViewAdmin');
                } else {
                  navigate('/MaintenanceOrderAdmin');
                }
              }} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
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
      <Modal disableEnforceFocus disableRestoreFocus
        open={open1}
        onClose={handleCloseUpdate}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseUpdate} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Reason Of Updating
          </Typography>
          <form onSubmit={handleSubmit}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id='comments'
                  name='comments'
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
              {
                (converted === true || converted === 'true') ? (
                  <div style={{ justifyContent: 'center', textAlign: 'center' }}>
                    <p><CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} /></p>
                    <h2> Data Saved successfully</h2>
                    <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                      <button onClick={() => handleDecision('previous')} className='btnCustomer'>
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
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
                      <NavLink to={`/MaintenanceConvertToInvoice/${id}`} className='LinkName'>
                        <button className='btnCustomer'>Convert To Invoice</button>
                      </NavLink>
                    </Grid>
                  </Grid>
                )
              }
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
      <SwipeableDrawer
        anchor="right"
        open={sideShopOpen}
        onClose={toggleSideShop}
        onOpen={() => setSideShopOpen(true)}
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
            size="small"
            value={shopSearch}
            onChange={handleShopSearchChange}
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
      </SwipeableDrawer>
    </div>
  )
}

export default MaintenanceUpdateView
