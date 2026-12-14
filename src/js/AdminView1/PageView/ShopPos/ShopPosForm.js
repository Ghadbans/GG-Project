import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { toast } from 'react-toastify';
import SideShop from '../../../component/SideShop';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, Box, Autocomplete, Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment, Divider, Checkbox, FormControlLabel, Card, CardMedia, CardContent, Pagination, Button } from '@mui/material'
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
import { Add, ArrowUpwardOutlined, DragIndicatorRounded, Edit, RemoveCircleOutline } from '@mui/icons-material';
import { ENDPOINT_URL } from '../../../apiConfig';
import { resolvePosTerminalAccess } from '../../../utils/posTerminalAccess';
import { cachedGet, invalidateCache } from '../../../utils/apiCache';
import { v4 } from 'uuid';
import { useNavigate, useLocation } from 'react-router-dom';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import ArrowBack from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Loader from '../../../component/Loader';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import CustomerFormView2 from '../CustomerVIew/CustomerFormView2';
import Close from '@mui/icons-material/Close';
import ItemFormView2 from '../ItemView/ItemFormView2';
import ItemUpdateView2 from '../ItemView/ItemUpdateView2';
import numberToWords from 'number-to-words'
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';

import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import NoImage from '../../../img/no-data.png';
import { notifyError } from '../../../utils/nonBlockingDialog';


const TAX_RATE = 0.16;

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
const drawerWidth = 200;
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

function ShopPosForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const location = useLocation();
  const { cart } = location.state || { cart: [] };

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

  const apiUrl = `${ENDPOINT_URL}/create-invoice`;
  const [invoiceDate, setInvoiceDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [time, setTime] = useState(() => {
    const date = new Date()
    return date
  });
  const [inputValue, setInputValue] = useState('');
  const [CheckTvA, setCheckTvA] = useState(false);
  const [factureNumber, setFactureNumber] = useState(0);
  const [items, SetItems] = useState([]);
  // Inputs
  const [totalFC, setTotal] = useState(0);
  const [totalUSD, setTotalUSD] = useState(0);
  const [creditFC, setCreditFC] = useState(0);
  const [creditUsd, setCreditUsd] = useState(0);



  // Redesign State: Item Grid
  const [itemsList, setItemsList] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  // const [loadingData, setLoadingData] = useState(true); // Already defined later in file, reusing or creating new unique one? 
  // checking existing loadingData at line 178 of ItemViewAdmin... wait this is ShopPosForm.
  // ShopPosForm doesn't seem to have loadingData at top level scope... let's check. 
  // It has `const [loading, setLoading] = useState(false);` later. 
  // `loadingData` is used in the JSX later? 
  // Let's check original file again. Line 369 uses `loadingData?`. 
  // But where is it defined? 
  // Ah, I missed where it was defined in my previous reads. It's likely defined.
  // I will use a specific name to avoid collision: `loadingItems`
  const [loadingItems, setLoadingItems] = useState(true);
  const [allItems, setAllItems] = useState([]); // Store all fetched items

  // Fetch Logic for Item Grid
  const handlePageChange = (event, value) => {
    setPage(value);
  };
  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const fetchItems = async () => {
    setLoadingItems(true);
    setLoadingItems(true);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/item-shop?page=${page}&limit=48&search=${search}&sort=-_id`);
      setTotalPages(res.data.totalPages);
      setItemsList(res.data.items ? res.data.items.filter(item => item.typeItem === 'Goods') : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoadingItems(false);
  }

  useEffect(() => {
    fetchItems();
  }, [page, search]);

  // Client-side filtering removed in favor of server-side fetch


  const handleRefreshSearch = () => {
    fetchItems();
    setSearch('');
    setPage(1);
  }

  const [ItemInformation, setItemInformation] = useState([]);
  const [note, setNote] = useState("Thank you for your visit. Goods sold are neither returned or exchanged.");
  const dateComment = new Date()
  const [rate, setRate] = useState(0);

  const Create = user.data.userName

  useEffect(() => {
    const fetchlastNumber = async () => {
      try {
        const resRate = await axios.get(`${ENDPOINT_URL}/rateReturn`)
        resRate.data.data.map((row) => setRate(row.rateR))
        const res = await axios.get(`${ENDPOINT_URL}/get-last-saved-pos`)
        setFactureNumber((parseInt(res.data?.data?.factureNumber || res.data?.factureNumber || 0)) + 1)
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchlastNumber()
  }, [])
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/item`)
        setItemInformation(res.data?.data?.filter((row) => row.typeItem === "Goods").map((row) => ({
          ...row,
          ItemNumber: row.itemUpc.newCode + '-' + String(row.itemUpc.itemNumber).padStart(6, '0')
        })).reverse())
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchItem()
  }, [])
  useEffect(() => {
    if (cart.length > 0) {
      SetItems(cart.map(item => ({
        idRow: v4(),
        itemName: {
          _id: item._id,
          itemName: item.itemName
        },
        itemDescription: item.itemDescription,
        itemDiscount: 0,
        itemQty: 1,
        itemRate: Math.round((item.itemSellingPrice * rate) * 100) / 100,
        itemAmount: Math.round((item.itemSellingPrice * rate) * 100) / 100,
        itemCost: Math.round((item.itemCostPrice * rate) * 100) / 100,
        totalAmount: Math.round((item.itemSellingPrice * rate) * 100) / 100,
        discount: 0,
        percentage: 0,
        itemBuy: 0,
        itemWeight: item.itemWeight,
        totalGenerale: Math.round((item.itemCostPrice * rate) * 100) / 100,
        totalCost: Math.round((item.itemCostPrice * rate) * 100) / 100,
        stock: item.itemQuantity,
        itemOut: 0,
        newItemOut: 0,
      })));
    }
  }, [cart, rate]);

  const handleChangeItem = (idRow, newValue) => {
    const selectedOptions = newValue
    SetItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: selectedOptions?._id,
        itemName: selectedOptions?.itemName,
      },
      itemCost: selectedOptions?.itemCostPrice * rate,
      itemDescription: selectedOptions?.itemDescription,
      itemRate: selectedOptions?.itemSellingPrice * rate,
      stock: selectedOptions?.itemQuantity,
      unit: selectedOptions?.unit,
    } : row))
  }
  const handleChange = (e, i) => {
    const { name, value } = e.target;
    const list = [...items];
    list[i][name] = value;
    if (list[i]['itemDiscount'] > 5) {
      list[i]['itemDiscount'] = 5
    }
    list[i]['totalAmount'] = Math.round((list[i]['itemQty'] * list[i]['itemRate']) * 100) / 100;
    list[i]['totalCost'] = Math.round((list[i]['itemQty'] * list[i]['itemCost']) * 100) / 100;
    list[i]['discount'] = list[i]['totalAmount'] * list[i]['itemDiscount'];
    list[i]['percentage'] = list[i]['discount'] / 100;
    list[i]['itemAmount'] = Math.round((list[i]['totalAmount'] - list[i]['percentage']) * 100) / 100;
    list[i]['totalGenerale'] = Math.round((list[i]['itemCost'] * list[i]['itemBuy']) * 100) / 100;
    SetItems(list);
  }
  const handleChangeCEO = (e, i) => {
    const { name, value } = e.target;
    const list = [...items];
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
      typeItem: '',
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
          itemCost: (parseFloat(res.data.data.itemCostPrice) || 0) * (parseFloat(rate) || 1),
          itemRate: (parseFloat(res.data.data.itemSellingPrice) || 0) * (parseFloat(rate) || 1),
          stock: res.data.data.itemQuantity,
          totalAmount: row.itemQty * ((parseFloat(res.data.data.itemSellingPrice) || 0) * (parseFloat(rate) || 1)),
          discount: (row.itemQty * ((parseFloat(res.data.data.itemSellingPrice) || 0) * (parseFloat(rate) || 1))) * row.itemDiscount,
          percentage: ((row.itemQty * ((parseFloat(res.data.data.itemSellingPrice) || 0) * (parseFloat(rate) || 1))) * row.itemDiscount) / 100,
          itemAmount: (row.itemQty * ((parseFloat(res.data.data.itemSellingPrice) || 0) * (parseFloat(rate) || 1))) - (((row.itemQty * ((parseFloat(res.data.data.itemSellingPrice) || 0) * (parseFloat(rate) || 1))) * row.itemDiscount) / 100),
          totalCost: row.itemQty * ((parseFloat(res.data.data.itemCostPrice) || 0) * (parseFloat(rate) || 1)),
          totalGenerale: ((parseFloat(res.data.data.itemCostPrice) || 0) * (parseFloat(rate) || 1)) * row.itemBuy
        } : row))
      } catch (error) {

      }
    }
  };
  {/** Item InFO End */ }
  // Rule 161 & 164: Multi-POS Terminal selection + Grant Access per-terminal lock
  const [posTerminals, setPosTerminals] = useState([]);
  const [selectedTerminalId, setSelectedTerminalId] = useState('');
  const [selectedTerminalName, setSelectedTerminalName] = useState('POS ONE');
  const [selectedCashierName, setSelectedCashierName] = useState('');
  const [isTerminalLocked, setIsTerminalLocked] = useState(false);
  const [unassignedTerminalBlock, setUnassignedTerminalBlock] = useState(false);

  useEffect(() => {
    Promise.all([
      axios.get(`${ENDPOINT_URL}/pos-terminals?activeOnly=true`).catch(() => ({ data: { data: [] } })),
      cachedGet(`${ENDPOINT_URL}/grantAccess`).catch(() => ({ data: { data: [] } })),
    ])
      .then(([termRes, gaRes]) => {
        const list = Array.isArray(termRes?.data?.data) ? termRes.data.data : [];
        const gaList = Array.isArray(gaRes?.data?.data) ? gaRes.data.data : [];
        const gaDoc = gaList.find(
          (row) =>
            (user?.data?.id && String(row.userID) === String(user.data.id)) ||
            (user?.data?.userName && String(row.employeeName || '').trim().toUpperCase() === String(user.data.userName).trim().toUpperCase())
        ) || null;
        const access = resolvePosTerminalAccess({ user, grantAccessDoc: gaDoc, terminals: list });
        setPosTerminals(access.visibleTerminals);
        setIsTerminalLocked(access.isLocked);

        const uname = String(user?.data?.userName || '').trim().toUpperCase();
        if (access.isLocked) {
          if (access.assignedTerminal) {
            setUnassignedTerminalBlock(false);
            setSelectedTerminalId(String(access.assignedTerminal._id || ''));
            setSelectedTerminalName(String(access.assignedTerminal.name || 'POS ONE').toUpperCase());
            setSelectedCashierName(String(access.assignedTerminal.cashierName || uname || '').toUpperCase());
          } else {
            setUnassignedTerminalBlock(true);
            setSelectedTerminalId('');
            setSelectedTerminalName('');
            setSelectedCashierName(uname);
          }
        } else if (list.length > 0) {
          setUnassignedTerminalBlock(false);
          const def = access.assignedTerminal || list.find((t) => t.isDefault) || list[0];
          setSelectedTerminalId(String(def._id || ''));
          setSelectedTerminalName(String(def.name || 'POS ONE').toUpperCase());
          setSelectedCashierName(String(def.cashierName || uname || '').toUpperCase());
        } else {
          setUnassignedTerminalBlock(false);
          setSelectedTerminalName('POS ONE');
          setSelectedCashierName(uname);
        }
      })
      .catch(() => {});
  }, [user?.data?.id, user?.data?.userName, user?.data?.role]);

  const [customer, setCustomer] = useState([]);
  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/customer`)
        setCustomer(res.data.data.reverse());
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchCustomer()
  }, [])

  const [customerName, setCustomerName] = useState({});
  const [openAutocomplete1, setOpenAutocomplete1] = useState(false);

  const handleOpenOpenAutocomplete1 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete1(true);
  };
  const handleCloseOpenAutocomplete1 = () => {
    setOpenAutocomplete1(false);
  };
  const handleCreateCustomer = (newCustomer) => {
    setCustomer([newCustomer, ...customer])
  }
  const handleChangeCustomer = (newValue) => {
    const selectedOptions = customer.find((option) => option === newValue)
    setCustomerName({
      _id: selectedOptions?._id,
      customerName: selectedOptions?.customerFullName || selectedOptions?.companyName,
      billingAddress: selectedOptions?.billingAddress,
      billingCity: selectedOptions?.billingCity
    });
  }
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

  // Redesign Action: Add to Invoice from Grid (Rule 161: Block out-of-stock items)
  const handleAddToInvoice = (selectedItem) => {
    if (!selectedItem) return;
    if ((parseFloat(selectedItem.itemQuantity) || 0) <= 0) {
      toast.error(`Out of stock: "${selectedItem.itemName}" has 0 available.`, { position: "top-center" });
      return;
    }

    SetItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(item => item.itemName._id === selectedItem._id);

      if (existingItemIndex >= 0) {
        const updatedItems = [...prevItems];
        const item = { ...updatedItems[existingItemIndex] };

        const newQty = (parseInt(item.itemQty, 10) || 0) + 1;
        if (newQty > item.stock) {
          toast.error("Stock Exceeded!", { position: "top-center" });
          return prevItems;
        }

        item.itemQty = newQty;
        item.totalAmount = Math.round((item.itemQty * item.itemRate) * 100) / 100;
        item.totalCost = Math.round((item.itemQty * item.itemCost) * 100) / 100;
        item.discount = item.totalAmount * item.itemDiscount;
        item.percentage = item.discount / 100;
        item.itemAmount = Math.round((item.totalAmount - item.percentage) * 100) / 100;
        // Updating totalGenerale to reflect cost increases, though usage is inconsistent in legacy code.
        item.totalGenerale = item.totalCost;

        updatedItems[existingItemIndex] = item;
        return updatedItems;
      } else {
        const newRate = selectedItem.itemSellingPrice * rate;
        const newCost = selectedItem.itemCostPrice * rate;

        const newItemRow = {
          typeItem: 'Goods',
          idRow: v4(),
          itemName: {
            _id: selectedItem._id,
            itemName: selectedItem.itemName
          },
          itemDescription: selectedItem.itemDescription,
          itemDiscount: 0,
          itemQty: 1,
          itemRate: newRate,
          itemAmount: newRate,
          itemCost: newCost,
          totalAmount: newRate,
          discount: 0,
          percentage: 0,
          itemBuy: 0,
          itemWeight: selectedItem.weight,
          totalGenerale: newCost,
          totalCost: newCost,
          stock: selectedItem.itemQuantity,
          unit: selectedItem.unit,
          itemOut: 0,
          newItemOut: 0
        };
        return [...prevItems, newItemRow];
      }
    });
  };

  // Derived State Calculations
  const { subTotal, tax, totalInvoice, balanceDue, credit, TotalAmountPaid, remaining } = useMemo(() => {
    const result1 = items.reduce((sum, row) => sum + row.itemAmount, 0);
    let tva = 0;
    let TWTVA = result1;

    if (CheckTvA) {
      tva = Math.round((result1 * TAX_RATE) * 100) / 100;
      TWTVA = result1 + tva;
    }

    const usdConvert = totalUSD * rate;
    const totalPaid = Number(usdConvert) + Number(totalFC);
    const newBalance = Math.round((TWTVA - totalPaid) * 100) / 100;

    // Credit Logic
    const creditI = Math.abs(newBalance);
    const usdConvert1 = creditUsd * rate;
    const totalPaid1 = Number(usdConvert1) + Number(creditFC);
    const rest = Math.round((creditI - totalPaid1) * 100) / 100;
    const totalPaidInfo = newBalance < 0 ? (totalPaid - totalPaid1) : totalPaid;

    return {
      subTotal: result1,
      tax: tva,
      totalInvoice: TWTVA,
      balanceDue: newBalance,
      credit: creditI,
      TotalAmountPaid: totalPaidInfo,
      remaining: rest
    };
  }, [CheckTvA, items, rate, totalUSD, totalFC, creditUsd, creditFC]);

  // Rule 161: Clear stale change/return fields whenever balanceDue >= 0
  useEffect(() => {
    if (balanceDue >= 0 && (Number(creditFC) !== 0 || Number(creditUsd) !== 0)) {
      setCreditFC(0);
      setCreditUsd(0);
    }
  }, [balanceDue]);

  const resetForm = () => {
    setTotal(0);
    setTotalUSD(0);
    setCreditFC(0);
    setCreditUsd(0);
    SetItems([]);
    setCheckTvA(false);
    setCustomerName({});
    setNote("Thank you for your visit. Goods sold are neither returned or exchanged.");
    setLoadingOpenModal(false);
    setLoadingOpenModalUpdate(false);
    setErrorOpenModal(false);
  }

  const [open1, setOpen1] = useState(false);

  const handleOpenBack = (e) => {
    e.preventDefault()
    setOpen1(true);
  };
  const handleCloseBack = () => {
    setOpen1(false);
  };
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [loadingOpenModalUpdate, setLoadingOpenModalUpdate] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpen = () => {
    setLoadingOpenModal(true);
    setOpen1(false);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleOpenUpdate = () => {
    setLoadingOpenModalUpdate(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleError = () => {
    setErrorOpenModal(true);
    setOpen1(false);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }

  const handleClose = () => {
    setLoadingOpenModal(false);
    resetForm();
    window.location.reload(); // Removed hard reload
  }
  const handleCloseUpdate = () => {
    setLoadingOpenModalUpdate(false);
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
  const [referenceInfo, setReferenceInfo] = useState(0)
  const handleCreateNotification = async (ReferenceInfo, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: 'S-00' + String(ReferenceInfoNumber).padStart(6, '0') + ' For ' + (typeof customerName === 'string' ? customerName : (customerName?.Customer || customerName?.customerName || '')),
      dateNotification: dateComment
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  let status = 'Draft';
  const numBal = Math.max(0, parseFloat(balanceDue || 0));
  const numTotInv = parseFloat(totalInvoice || 0);
  if (numTotInv > 0 && numBal <= 0.01) {
    status = 'Paid';
  } else if (numBal > 0.01 && numBal < numTotInv) {
    status = 'Partially-Paid';
  }
  const itemFilter = items.filter((row) => (row.itemName && (typeof row.itemName === 'object' ? (row.itemName.itemName || row.itemName._id) : row.itemName)))
  const [saving, setSaving] = useState('')
  const handleQty = async () => {
    try {
      await axios.post(`${ENDPOINT_URL}/CalculateTotal`)
    } catch (error) {
      console.log(error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (unassignedTerminalBlock) {
      notifyError("No POS Terminal is assigned to your account. Contact Admin to assign a POS Terminal first.");
      return;
    }
    const custName = customerName?.customerName || (typeof customerName === 'string' ? customerName : '');
    if (!custName || custName.trim() === '' || custName === 'undefined' || custName === 'null') {
      toast.error('Please select a valid Customer Name before saving.');
      setSaving('');
      return;
    }
    setSaving('true');
    const data = {
      _id: v4(),
      customerName,
      factureNumber,
      invoiceDate,
      time, TotalAmountPaid, remaining, credit,
      creditUsd: balanceDue < 0 ? creditUsd : 0,
      creditFC: balanceDue < 0 ? creditFC : 0,
      status,
      items: itemFilter,
      subTotal,
      totalFC,
      totalUSD, tax,
      CheckTvA: Boolean(CheckTvA),
      posTerminalId: selectedTerminalId || '',
      posTerminalName: selectedTerminalName || 'POS ONE',
      cashierName: selectedCashierName || String(user?.data?.userName || '').toUpperCase(),
      rate,
      Create
      , balanceDue,
      note,
      totalInvoice, synced: false
    }
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-pos`, data);
      if (res) {
        setReferenceInfo(res.data.data.factureNumber)
        handleQty()
        invalidateCache('/pos');
        // Open Loading View
        const ReferenceInfo = res.data.data._id
        const ReferenceInfoNumber = res.data.data.factureNumber
        handleCreateNotification(ReferenceInfo, ReferenceInfoNumber)
        handleOpen();
      }
    } catch (error) {
      if (error) {
        setSaving('')
        handleError();
      }
    }
  }
  const [sideBar, setSideBar] = React.useState(false);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const AutocompletePaper_1 = useCallback(({ children, ...other }) => (

                              <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                {children}
                                <div>
                                  <button onClick={(e) => handleOpenOpenAutocomplete1(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                    ADD NEW CUSTOMER
                                  </button>
                                </div>
                              </Box>
                            ), [user?.data?.role]);
  const AutocompletePaper_2 = useCallback(({ children, ...other }) => (

                                                                    <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                                                      {children}
                                                                      <div>
                                                                        <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                                                          ADD NEW Item
                                                                        </button>
                                                                      </div>
                                                                    </Box>
                                                                  ), [user?.data?.role]);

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
              Add new invoice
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
            <SideShop />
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
            <div >
              <Grid container spacing={2}>
                {/* LEFT SIDE: INVOICE FORM */}
                <Grid item xs={12} md={7} sx={{ height: '85vh', overflowY: 'auto', overflowX: 'hidden', pr: 1 }}>
                  <form onSubmit={handleSubmit}>
                    <Paper sx={{ padding: '10px' }}>
                      <Grid container style={{ alignItems: 'center' }} spacing={2}>
                        <Grid item xs={12}>
                          <Autocomplete
                            disableClearable
                            options={customer}
                            getOptionLabel={(option) => option.customerFullName ? option.customerFullName : option.companyName}
                            onChange={(e, newValue) => {
                              handleChangeCustomer(newValue);
                            }}
                            PaperComponent={AutocompletePaper_1}
                            renderInput={(params) => <TextField {...params} label="Customer Name" required sx={{ '& .MuiInputBase-input': { fontSize: '15px' }, '& .MuiInputLabel-root': { fontSize: '15px' } }} />}
                          />
                        </Grid>
                        {unassignedTerminalBlock && (
                          <Grid item xs={12}>
                            <div style={{ padding: '10px 12px', backgroundColor: '#fef2f2', border: '1px solid #ef4444', borderRadius: 6, color: '#b91c1c', fontWeight: 700, fontSize: 13 }}>
                              No POS Terminal is assigned to your account. Ask Admin to assign you a POS Terminal in Rate → POS Terminals Manager before selling.
                            </div>
                          </Grid>
                        )}
                        {posTerminals.length > 0 && (
                          <Grid item xs={12}>
                            <FormControl size="small" sx={{ width: '100%', backgroundColor: '#f0fdf4' }}>
                              <InputLabel id="pos-terminal-select-label">{isTerminalLocked ? 'POS Station / Terminal (Locked to Cashier)' : 'POS Station / Terminal'}</InputLabel>
                              <Select
                                labelId="pos-terminal-select-label"
                                label={isTerminalLocked ? 'POS Station / Terminal (Locked to Cashier)' : 'POS Station / Terminal'}
                                value={selectedTerminalId}
                                disabled={isTerminalLocked}
                                onChange={(e) => {
                                  if (isTerminalLocked) return;
                                  const found = posTerminals.find((t) => String(t._id) === String(e.target.value));
                                  if (found) {
                                    setSelectedTerminalId(String(found._id));
                                    setSelectedTerminalName(String(found.name || 'POS ONE').toUpperCase());
                                    setSelectedCashierName(String(found.cashierName || user?.data?.userName || '').toUpperCase());
                                  }
                                }}
                              >
                                {posTerminals.map((t) => (
                                  <MenuItem key={t._id} value={String(t._id)}>
                                    {t.name}{t.cashierName ? ` — Cashier: ${t.cashierName}` : ''}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </Grid>
                        )}
                        <Grid item xs={12} sm={6}>
                          <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                            <InputLabel htmlFor="factureNumber">Invoice Number</InputLabel>
                            <OutlinedInput
                              type='number'
                              id='factureNumber'
                              name='factureNumber'
                              label='Invoice Number'
                              value={factureNumber}
                              onChange={(e) => setFactureNumber(e.target.value)}
                              startAdornment={<InputAdornment position="start">I-</InputAdornment>}
                              sx={{ fontSize: '15px' }}
                            />
                          </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DemoContainer components={['DatePicker']}>
                              <DatePicker
                                required
                                name='invoiceDate'
                                label='Date'
                                value={dayjs(invoiceDate)}
                                onChange={(date) => setInvoiceDate(date)}
                                sx={{ width: '100%', backgroundColor: 'white' }}
                                slotProps={{ textField: { sx: { '& .MuiInputBase-input': { fontSize: '15px' }, '& .MuiInputLabel-root': { fontSize: '15px' } } } }}
                                format="DD/MM/YYYY"
                              />
                            </DemoContainer>
                          </LocalizationProvider>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DemoContainer components={['DatePicker']}>
                              <DatePicker
                                required
                                name='time'
                                label='Time'
                                value={dayjs(time)}
                                onChange={(date) => setTime(date)}
                                sx={{ width: '100%', backgroundColor: 'white' }}
                                slotProps={{ textField: { sx: { '& .MuiInputBase-input': { fontSize: '15px' }, '& .MuiInputLabel-root': { fontSize: '15px' } } } }}
                                format="HH:mm"
                              />
                            </DemoContainer>
                          </LocalizationProvider>
                        </Grid>
                        <Grid item xs={12}>
                          <div style={{ display: 'block', position: 'fixed', zIndex: 1, float: 'right', right: '-5px' }}>
                            <section>
                              <BlackTooltip title="Add" placement="top">
                                <IconButton onClick={addItem}>
                                  <Add className='btn1' style={{ fontSize: '40px' }} />
                                </IconButton>
                              </BlackTooltip>
                            </section>

                          </div>
                          {
                            user.data.role === 'CEO' ?
                              (<div>
                                <DragDropContext onDragEnd={handleDragEnd}>
                                  <table className='tableInfo10'>
                                    <thead>
                                      <tr>
                                        <th style={{ textAlign: 'left' }}>#</th>
                                        <th style={{ textAlign: 'left' }}>Item</th>
                                        <th style={{ textAlign: 'left' }}>Quantity</th>
                                        <th style={{ textAlign: 'left' }}>Price</th>
                                        <th style={{ textAlign: 'left' }}>Discount %</th>
                                        <th style={{ textAlign: 'left' }}>Amount</th>
                                        <th style={{ textAlign: 'left' }}>Action</th>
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
                                                    (Boolean(Item.newDescription && String(Item.newDescription).trim() !== '' && (!Item.itemName || (typeof Item.itemName === 'string' ? Item.itemName.trim() === '' : !Item.itemName._id && !Item.itemName.itemName)))) ? (
                                                      <>
                                                        <td {...provided.dragHandleProps} style={{ textAlign: 'center', cursor: 'grab', fontSize: '15px', fontWeight: 'bold' }}>{i + 1}</td>
                                                        <td colSpan={6}><TextField
                                                          required
                                                          name='newDescription' id='newDescription'
                                                          value={Item.newDescription}
                                                          onChange={(e) => handleChangeCEO(e, i)}
                                                          size="small"
                                                          disabled={user.data.role === 'User'}
                                                          sx={{ width: '100%', backgroundColor: 'white', fontSize: 15 }}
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
                                                        <td {...provided.dragHandleProps} style={{ textAlign: 'center', cursor: 'grab', fontSize: '15px', fontWeight: 'bold' }}>{i + 1}</td>
                                                        <td >
                                                          {
                                                            Item.itemName.itemName ? (
                                                              (
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                  <div >
                                                                    <span style={{ fontSize: '15px', fontWeight: 'bold', display: 'block', lineHeight: '1' }}>{Item.itemName ? (typeof Item.itemName === 'object' ? (Item.itemName.itemName ? Item.itemName.itemName.toUpperCase() : '') : String(Item.itemName).toUpperCase()) : ''}</span>
                                                                  </div>
                                                                  <div>
                                                                    <BlackTooltip title="Clear" placement='top'>
                                                                      <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                                                                        <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                                      </IconButton>
                                                                    </BlackTooltip>
                                                                    {
                                                                      Item.itemName._id && (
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
                                                                  getOptionLabel={(option) => option.itemUpc.newCode + '-' + String(option.itemUpc.itemNumber).padStart(6, '0') + ' / ' + option.itemName + ' / ' + option.itemBrand}
                                                                  renderOption={(props, option) => (<Box {...props}>{option.itemUpc.newCode + '-' + String(option.itemUpc.itemNumber).padStart(6, '0') + ' / ' + option.itemName + ' / ' + option.itemBrand}</Box>)}
                                                                  renderInput={(params) =>
                                                                    <TextField {...params}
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
                                                                        option.ItemNumber.toLowerCase().includes(inputValue.toLowerCase()) ||
                                                                        option.itemDescription.toLowerCase().includes(inputValue.toLowerCase())
                                                                    )
                                                                  }}
                                                                  onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                                                                  size="small"
                                                                  PaperComponent={AutocompletePaper_2}
                                                                  sx={{ width: '300px', backgroundColor: 'white', '& .MuiInputBase-input': { fontSize: '15px' } }}
                                                                />
                                                              </div>
                                                            )
                                                          }

                                                        </td>
                                                        <td>
                                                          <TextField
                                                            disabled={parseFloat(Item.stock) <= 0}
                                                            name='itemQty' id='itemQty'
                                                            onChange={(e) => {
                                                              const v = parseFloat(e.target.value);
                                                              if (e.target.value === '' || (Number.isFinite(v) && v > 0 && v <= Number(Item.stock))) {
                                                                handleChangeCEO(e, i)
                                                              }
                                                            }}
                                                            size="small"

                                                            value={Item.itemQty}
                                                            sx={{ width: '100px', backgroundColor: 'white' }}
                                                          />
                                                        </td>
                                                        <td >
                                                          <TextField
                                                            name='itemRate' id='itemRate'
                                                            value={Item.itemRate}

                                                            onChange={(e) => handleChangeCEO(e, i)}
                                                            size="small"
                                                            sx={{ width: '100px', backgroundColor: 'white' }}
                                                          />
                                                        </td>

                                                        <td >
                                                          <TextField
                                                            name='itemDiscount' id='itemDiscount'
                                                            value={Item.itemDiscount}
                                                            onChange={(e) => handleChangeCEO(e, i)}
                                                            size="small"

                                                            placeholder='1 to 5 %'
                                                            sx={{ width: '100px', backgroundColor: 'white' }}
                                                          />
                                                        </td>
                                                        <td id='amountTotalInvoice'>{Number(Item.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                        <td >
                                                          <LightTooltip title="Delete" sx={{}}>
                                                            <IconButton onClick={() => deleteItem(Item.idRow)} >
                                                              <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                            </IconButton>
                                                          </LightTooltip>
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
                              (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', overflowX: 'auto', width: '100%' }}>
                                  <DragDropContext onDragEnd={handleDragEnd}>
                                    <table className='tableInfo10'>
                                      <thead>
                                        <tr>
                                          <th style={{ textAlign: 'left' }}>#</th>
                                          <th style={{ textAlign: 'left' }}>Item</th>
                                          <th style={{ textAlign: 'left' }}>Quantity</th>
                                          <th style={{ textAlign: 'left' }}>Price</th>
                                          <th style={{ textAlign: 'left' }}>Discount %</th>
                                          <th style={{ textAlign: 'left' }}>Amount</th>
                                          <th style={{ textAlign: 'left' }}>Action</th>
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
                                                      (Boolean(Item.newDescription && String(Item.newDescription).trim() !== '' && (!Item.itemName || (typeof Item.itemName === 'string' ? Item.itemName.trim() === '' : !Item.itemName._id && !Item.itemName.itemName)))) ? (
                                                        <>
                                                          <td {...provided.dragHandleProps} style={{ textAlign: 'center', cursor: 'grab', fontSize: '15px', fontWeight: 'bold' }}>{i + 1}</td>
                                                          <td colSpan={5}><TextField
                                                            required
                                                            name='newDescription' id='newDescription'
                                                            value={Item.newDescription}
                                                            onChange={(e) => handleChange(e, i)}
                                                            size="small"
                                                            disabled={user.data.role === 'User'}
                                                            sx={{ width: '100%', backgroundColor: 'white', '& .MuiInputBase-input': { fontSize: '15px' } }}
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
                                                          <td {...provided.dragHandleProps} style={{ textAlign: 'center', cursor: 'grab', fontSize: '15px', fontWeight: 'bold' }}>{i + 1}</td>
                                                          <td >
                                                            {
                                                              Item.itemName.itemName ? (
                                                                (
                                                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <div >
                                                                      <span style={{ fontSize: '15px', fontWeight: 'bold', display: 'block', lineHeight: '1' }}>{Item.itemName ? (typeof Item.itemName === 'object' ? (Item.itemName.itemName ? Item.itemName.itemName.toUpperCase() : '') : String(Item.itemName).toUpperCase()) : ''}</span>
                                                                    </div>
                                                                    <div>
                                                                      <BlackTooltip title="Clear" placement='top'>
                                                                        <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                                                                          <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                                        </IconButton>
                                                                      </BlackTooltip>
                                                                    </div>
                                                                  </div>)
                                                              ) : (
                                                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                                                  <Autocomplete
                                                                    disableClearable
                                                                    options={filterItemInformation}
                                                                    getOptionLabel={(option) => option.itemUpc.newCode + '-' + String(option.itemUpc.itemNumber).padStart(6, '0') + ' / ' + option.itemName + ' / ' + option.itemBrand}
                                                                    renderOption={(props, option) => (<Box {...props}>{option.itemUpc.newCode + '-' + String(option.itemUpc.itemNumber).padStart(6, '0') + ' / ' + option.itemName + ' / ' + option.itemBrand}</Box>)}
                                                                    renderInput={(params) =>
                                                                      <TextField {...params}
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
                                                                          option.itemDescription.toLowerCase().includes(inputValue.toLowerCase()) ||
                                                                          option.ItemNumber.toLowerCase().includes(inputValue.toLowerCase())
                                                                      )
                                                                    }}
                                                                    onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                                                                    size="small"
                                                                    sx={{ width: '300px', backgroundColor: 'white', '& .MuiInputBase-input': { fontSize: '15px' } }}
                                                                  />
                                                                </div>
                                                              )
                                                            }

                                                          </td>
                                                          <td>
                                                            <TextField
                                                              disabled={parseFloat(Item.stock) <= 0}
                                                              name='itemQty' id='itemQty'
                                                              onChange={(e) => {
                                                                if (e.target.value <= Item.stock) {
                                                                  handleChange(e, i)
                                                                }
                                                              }}
                                                              size="small"
                                                              value={Item.itemQty}
                                                              sx={{ width: '100px', backgroundColor: 'white', '& .MuiInputBase-input': { fontSize: '15px' } }}
                                                            />
                                                          </td>
                                                          <td id='amountTotalInvoice' style={{ fontSize: '15px' }}>{(parseFloat(Item.itemRate) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                          <td >
                                                            <TextField
                                                              name='itemDiscount' id='itemDiscount'
                                                              value={Item.itemDiscount}
                                                              onChange={(e) => handleChange(e, i)}
                                                              size="small"
                                                              placeholder='1 to 5 %'
                                                              sx={{ width: 100, backgroundColor: 'white', '& .MuiInputBase-input': { fontSize: '15px' } }}
                                                            />
                                                          </td>
                                                          <td id='amountTotalInvoice' style={{ fontSize: '15px' }}>{Number(Item.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                          <td >
                                                            <LightTooltip title="Delete" sx={{}}>
                                                              <IconButton onClick={() => deleteItem(Item.idRow)} >
                                                                <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                              </IconButton>
                                                            </LightTooltip>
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
                                </div>
                              )
                          }

                        </Grid>
                        <Grid item xs={12}>
                          <table className="firstTable" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <tbody>
                              <tr >
                                <th style={{ textAlign: 'center' }} colSpan={2}>Tax Details</th>
                              </tr>
                              {/* <tr style={{borderBottom:'1px solid black'}}>
                      <th>      <TextField 
                      name='adjustment' id='adjustment'
                      size="small"
                      value={adjustment}
                           onChange={(e)=>setAdjustment(e.target.value)}
                          sx={{ width: '250px', backgroundColor:'white' }}       
                          /></th>
                      <td style={{borderBottom:'1px solid black'}}>
                      <FormControl sx={{ width: '100%', backgroundColor:'white' }}>
                  <OutlinedInput
                 
                  id='adjustmentNumber'
                  size="small"
                  name='adjustmentNumber'
                  value={adjustmentNumber}
                  onChange={(e)=>setAdjustmentNumber(e.target.value)}
                  startAdornment={<InputAdornment position="start">$</InputAdornment>}
                  />
                 </FormControl>
                        </td>
                    </tr>*/}
                              <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                <th style={{ textAlign: 'left' }}>Total Amount</th>
                                <td align="center">
                                  <Typography> FC {subTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {(subTotal / rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</Typography>
                                </td>
                              </tr>
                              <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                <th style={{ textAlign: 'left' }}>TVA @ 16 %
                                  <FormControlLabel
                                    control={
                                      <Checkbox
                                        checked={CheckTvA}
                                        onChange={(e) => setCheckTvA(e.target.checked)}
                                      />
                                    }
                                  /></th>
                                <td align="center">
                                  FC {tax.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {(tax / rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
                                </td>
                              </tr>
                              <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                <th style={{ textAlign: 'left' }}>Total General</th>
                                <td align="center">
                                  FC {totalInvoice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {(totalInvoice / rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
                                </td>
                              </tr>
                              <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                <th style={{ textAlign: 'left' }}>Cash FC</th>
                                <td style={{ display: 'flex', alignItems: 'right', justifyContent: 'space-between', gap: '10px' }}>
                                  <TextField
                                    name='amountPaidFC'
                                    value={totalFC}
                                    onChange={(e) => setTotal(e.target.value)}
                                    size="small"
                                    sx={{ backgroundColor: 'white' }}
                                  />
                                </td>
                              </tr>
                              <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                <th style={{ textAlign: 'left' }}>Cash USD</th>
                                <td style={{ display: 'flex', alignItems: 'right', justifyContent: 'space-between', gap: '10px' }}>
                                  <TextField
                                    name='amountPaidUSD'
                                    value={totalUSD}
                                    onChange={(e) => setTotalUSD(e.target.value)}
                                    size="small"
                                    sx={{ backgroundColor: 'white' }}
                                  />
                                </td>
                              </tr>
                              {
                                balanceDue >= 0 ? (
                                  <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                    <th style={{ textAlign: 'left' }}>Balance Due</th>
                                    <td align="center">
                                      FC {balanceDue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {(balanceDue / rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
                                    </td>
                                  </tr>
                                ) : (
                                  <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                    <th style={{ textAlign: 'left' }}>Amount to Return</th>
                                    <td align="center">
                                      FC {Math.abs(balanceDue).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {Math.abs(balanceDue / rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
                                    </td>
                                  </tr>
                                )
                              }
                            </tbody>
                            {
                              balanceDue < 0 && (
                                <tbody>
                                  <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                    <th style={{ textAlign: 'left' }}>Return FC</th>
                                    <td style={{ display: 'flex', alignItems: 'right', justifyContent: 'space-between', gap: '10px' }}>
                                      <TextField
                                        name='amountPaidFC'
                                        value={creditFC}
                                        onChange={(e) => setCreditFC(e.target.value)}
                                        size="small"
                                        sx={{ backgroundColor: 'white' }}
                                      />
                                    </td>
                                  </tr>
                                  <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                    <th style={{ textAlign: 'left' }}>Return USD</th>
                                    <td style={{ display: 'flex', alignItems: 'right', justifyContent: 'space-between', gap: '10px' }}>
                                      <TextField
                                        name='amountPaidFC'
                                        value={creditUsd}
                                        onChange={(e) => setCreditUsd(e.target.value)}
                                        size="small"
                                        sx={{ backgroundColor: 'white' }}
                                      />
                                    </td>
                                  </tr>
                                  <tr style={{ borderBottom: '1px solid black', padding: '10px' }}>
                                    <th style={{ textAlign: 'left' }}>remaining</th>
                                    <td align="center">
                                      FC {remaining.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {(remaining / rate).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})
                                    </td>
                                  </tr>
                                </tbody>
                              )}
                          </table>
                        </Grid>
                        <Grid item xs={12}>
                          <div style={{ display: 'flex', gap: '20px', justifyContent: 'space-between', alignItems: 'center' }}>
                            <TextField
                              id='note'
                              name='note'
                              multiline
                              rows={4}
                              value={note}
                              label='Invoice Note'
                              onChange={(e) => setNote(e.target.value)}
                              sx={{ width: '50%', backgroundColor: 'white', '& .MuiInputBase-input': { fontSize: '15px' }, '& .MuiInputLabel-root': { fontSize: '15px' } }}
                            />
                          </div>
                        </Grid>
                        <Grid item xs={12}>
                          {
                            saving !== 'true' ? <button type='submit' className='btnCustomer6' style={{ width: '100%' }}>Save</button> : <p className='btnCustomer6' style={{ width: '100%', textAlign: 'center' }}>Saving...</p>
                          }
                        </Grid>
                      </Grid>

                    </Paper>
                  </form>
                </Grid>

                {/* RIGHT SIDE: ITEM GRID */}
                <Grid item xs={12} md={5} sx={{ height: '85vh', overflowY: 'auto' }}>
                  <Paper sx={{ padding: '10px', minHeight: '100%' }}>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <TextField
                        label="Search Item"
                        variant="outlined"
                        fullWidth
                        value={search}
                        onChange={handleSearchChange}
                      />
                      <Button variant="contained" size="small" onClick={handleRefreshSearch} sx={{ whiteSpace: 'nowrap', minWidth: 'auto', px: 2 }}>Refresh</Button>
                    </Box>

                    {loadingItems ? <Loader /> : (
                      <Grid container spacing={2}>
                        {itemsList.map((item) => (
                          <Grid item xs={12} sm={6} md={4} lg={3} key={item._id}>
                            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                              <CardMedia
                                component="img"
                                height="140"
                                image={item.data ? `data:${item.contentType};base64,${item.data}` : NoImage}
                                alt={item.itemName}
                                sx={{ objectFit: 'contain', p: 1 }}
                              />
                              <CardContent sx={{ flexGrow: 1 }}>
                                <Typography gutterBottom variant="subtitle2" component="div">
                                  {item.itemName.toUpperCase()}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  FC {(item.itemSellingPrice * rate)?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                </Typography>
                                <Typography variant="caption" display="block">
                                  Stock: {item.itemQuantity}
                                </Typography>
                                <Button
                                  variant="contained"
                                  size="small"
                                  color="primary"
                                  fullWidth
                                  sx={{ mt: 1 }}
                                  onClick={() => handleAddToInvoice(item)}
                                  disabled={item.itemQuantity <= 0}
                                >
                                  ADD TO INV
                                </Button>
                              </CardContent>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                      <Pagination count={totalPages} page={page} onChange={(e, value) => setPage(value - 1)} />
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </div>
          </Container>
        </Box>
      </Box >
      <Modal disableEnforceFocus disableRestoreFocus
        open={open1}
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
              <Typography>Do you want to stop creating Invoice ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop creating without saving, all your changes will be lost</span></p>  </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate(-1)} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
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
        open={loadingOpenModalUpdate}
        onClose={handleCloseUpdate}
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
                <button onClick={handleCloseUpdate} className='btnCustomer'>
                  Close
                </button>
              </div>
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
    </div >
  )
}

export default ShopPosForm
