import React, { useEffect, useState } from 'react';
import SideMaintenance2 from '../../../component/SideMaintenance2';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, Box, Autocomplete, Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment, Divider, Avatar } from '@mui/material'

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
import { Add, ArrowUpwardOutlined, DragIndicatorRounded, RemoveCircleOutline, ShoppingCartOutlined } from '@mui/icons-material';
import { ENDPOINT_URL } from '../../../apiConfig';
import { filterActiveEmployees } from '../../../utils/employeeStatusUtils';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { Drawer as SideDrawer, Card, CardContent, CardMedia, Button, Pagination } from '@mui/material';
import { v4 } from 'uuid';
import { useNavigate } from 'react-router-dom';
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
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';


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

import ItemThumbnail from '../../../component/ItemThumbnail';
import { notifyError } from '../../../utils/nonBlockingDialog';

function ItemReturnUpdateForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
          const employeeData = res.data?.data
          if (employeeData) {
            const Name = employeeData.employeeName;
            const Role = employeeData.role;
            dispatch(setUser({ userName: Name, role: Role }));
          } else {
            dispatch(logOut())
          }
        } catch (error) {
          console.error('Error fetching data:', error);
          dispatch(logOut())
        }
      } else {
        navigate('/');
      }
    }
    fetchUser()
  }, [dispatch])

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [itemOutDate, setItemOutDate] = useState(dayjs());
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [items, SetItems] = useState([]);
  const [items1, SetItems1] = useState([]);
  const [itemsQtyArray, SetItemsQtyArray] = useState([]);
  const [projects, setProject] = useState([]);
  const [employee, setEmployee] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [invoice, setInvoice] = useState([]);
  const [serviceNumber, setServiceNumber] = useState(null);
  const [projectName, setProjectName] = useState(null);
  const [employeeName, setEmployeeName] = useState(null);
  const [invoiceName, setInvoiceName] = useState(null);
  const [projectId, setProjectId] = useState(null);
  const [serviceId, setServiceId] = useState(null);
  const [invoiceId, setInvoiceId] = useState(null);
  const [inputValue2, setInputValue2] = React.useState('');
  const [inputValueProject, setInputValueProject] = React.useState('');
  const [outNumber, setOutNumber] = useState(0);
  const [ItemInformation, setItemInformation] = useState([]);
  const [reference, setReference] = useState(null)
  // Rule 204: Supplier Return state
  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [supplierPurchases, setSupplierPurchases] = useState([]);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [loadingSupplierIps, setLoadingSupplierIps] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopItems, setShopItems] = useState([]);
  const [shopSearch, setShopSearch] = useState('');
  const [shopPage, setShopPage] = useState(1);
  const [shopTotalPages, setShopTotalPages] = useState(1);
  const [rate, setRate] = useState(0);
  const [shopLoading, setShopLoading] = useState(false);

  const Create = {
    person: user?.data?.userName,
    dateComment: dayjs(new Date()).format('DD/MM/YYYY-HH:mm')
  }
  useEffect(() => {
    const handleFetch = async () => {
      try {
        const resItemOut = await axios.get(`${ENDPOINT_URL}/get-last-saved-itemReturn`)
        const lastOut = resItemOut.data?.outNumber || 0
        setOutNumber(parseInt(lastOut) + 1)

        const resItem = await axios.get(`${ENDPOINT_URL}/item`)
        setItemInformation(resItem.data?.data || [])

        const resProject = await axios.get(`${ENDPOINT_URL}/projects`)
        setProject(resProject.data?.data || []);

        const resEmployee = await axios.get(`${ENDPOINT_URL}/employee`)
        setEmployee(filterActiveEmployees(resEmployee.data?.data, [employeeName?._id, employeeName?.employeeName]));

        const resMaintenance = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`)
        setMaintenance(resMaintenance.data?.data || []);
        const resInvoice = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
        const invoiceData = resInvoice.data?.data || []
        const newData = invoiceData.filter((row) => !row?.ReferenceName && !row?.ReferenceName2)
        setInvoice(newData)

        const resSuppliers = await axios.get(`${ENDPOINT_URL}/Supplier`)
        setSuppliers(Array.isArray(resSuppliers.data?.data) ? resSuppliers.data.data : [])
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    handleFetch()
  }, [])

  // Fetch Shop Items & Rate
  useEffect(() => {
    if (shopOpen) { // Only fetch if side shop is open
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
      fetchShop()
    }
  }, [shopPage, shopSearch, shopOpen])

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

  const handleAddToItemReturn = (shopItem) => {
    // Check if item already exists
    const existingItemIndex = itemsQtyArray.findIndex(item => item.itemName._id === shopItem._id);

    if (existingItemIndex !== -1) {
      // Item exists, update quantity
      const updatedItems = [...itemsQtyArray];
      const currentItem = updatedItems[existingItemIndex];
      const newQty = parseInt(currentItem.newItemOut) + 1;

      updatedItems[existingItemIndex] = {
        ...currentItem,
        newItemOut: newQty,
      };
      SetItemsQtyArray(updatedItems);
    } else {
      // Item does not exist, add new
      const newItem = {
        idRow: v4(),
        itemName: {
          _id: shopItem._id,
          itemName: shopItem.itemName,
        },
        itemDescription: shopItem.itemDescription,
        newItemOut: 1,
        data: shopItem.data,
        contentType: shopItem.contentType
      };
      SetItemsQtyArray([...itemsQtyArray, newItem]);
    }
  }

  const handleChangeReason = (e) => {
    setReason(e.target.value);
    setEmployeeName(null);
    setInvoiceName(null);
    setProjectName(null);
    setServiceNumber(null);
    setReference(null);
    setSelectedSupplier(null);
    setSupplierPurchases([]);
    setSelectedPurchase(null);
    SetItemsQtyArray([]);
  }

  const getReturnItemKey = (line) => {
    const rawId = line?.itemName && typeof line.itemName === 'object' ? (line.itemName._id || line.itemName.id) : null;
    if (rawId && String(rawId).trim() && String(rawId).trim() !== 'null' && String(rawId).trim() !== 'undefined') {
      return `id:${String(rawId).trim()}`;
    }
    const nm = typeof line?.itemName === 'string' ? line.itemName : (line?.itemName?.itemName || line?.newDescription || '');
    return `name:${String(nm).trim().toLowerCase()}|desc:${String(line?.itemDescription || '').trim().toLowerCase()}`;
  };

  const computeReturnLineTotals = (line) => {
    const qty = Math.max(0, parseFloat(line?.newItemOut) || 0);
    const purchasedQty = parseFloat(line?.itemQty) || 0;
    const exRate = parseFloat(line?.rate) > 0 ? parseFloat(line.rate) : 2800;
    const srcTotalFC = parseFloat(line?.totalAmountFC) || 0;
    const srcTotalUSD = parseFloat(line?.totalAmount) || 0;
    const srcConvertedUSD = line?.fcConvertToUsdTotal !== undefined && line?.fcConvertToUsdTotal !== null && line?.fcConvertToUsdTotal !== ''
      ? (parseFloat(line.fcConvertToUsdTotal) || 0)
      : srcTotalUSD;
    const unitRateUSD = parseFloat(line?.itemRate) || 0;
    const unitRateFC = parseFloat(line?.itemRateFC) || (srcTotalFC > 0 && purchasedQty > 0 ? srcTotalFC / purchasedQty : 0);
    const r2 = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;
    if (qty <= 0) return { returnAmountUSD: 0, returnAmountFC: 0, returnTotalUSD: 0, unitRateUSD, unitRateFC };
    if (srcTotalFC > 0 && srcTotalUSD === 0) {
      const returnAmountFC = r2(unitRateFC * qty);
      const returnTotalUSD = purchasedQty > 0 && srcConvertedUSD > 0 ? r2((srcConvertedUSD / purchasedQty) * qty) : r2(returnAmountFC / exRate);
      return { returnAmountUSD: 0, returnAmountFC, returnTotalUSD, unitRateUSD, unitRateFC };
    }
    if (srcTotalFC > 0 && srcTotalUSD > 0) {
      const returnAmountFC = r2(unitRateFC * qty);
      const returnAmountUSD = r2((unitRateUSD > 0 ? unitRateUSD : (purchasedQty > 0 ? srcTotalUSD / purchasedQty : 0)) * qty);
      const returnTotalUSD = purchasedQty > 0 && srcConvertedUSD > 0 ? r2((srcConvertedUSD / purchasedQty) * qty) : r2(returnAmountUSD + returnAmountFC / exRate);
      return { returnAmountUSD, returnAmountFC, returnTotalUSD, unitRateUSD, unitRateFC };
    }
    const effRate = unitRateUSD > 0 ? unitRateUSD : (purchasedQty > 0 ? srcConvertedUSD / purchasedQty : 0);
    const returnAmountUSD = r2(effRate * qty);
    return { returnAmountUSD, returnAmountFC: 0, returnTotalUSD: returnAmountUSD, unitRateUSD: effRate, unitRateFC: 0 };
  };

  const handleSelectSupplier = async (newSupplier) => {
    setSelectedSupplier(newSupplier || null);
    setSelectedPurchase(null);
    setReference(null);
    SetItemsQtyArray([]);
    setSupplierPurchases([]);
    if (!newSupplier) return;
    setLoadingSupplierIps(true);
    try {
      const supName = newSupplier.storeName || newSupplier.supplierName || '';
      const shortName = newSupplier.supplierName || '';
      const res = await axios.get(
        `${ENDPOINT_URL}/itemPurchase?supplierId=${encodeURIComponent(newSupplier._id)}&supplierName=${encodeURIComponent(supName)}&shortName=${encodeURIComponent(shortName)}`
      );
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setSupplierPurchases(list);
    } catch (err) {
      console.error('Error fetching supplier purchases:', err);
      notifyError('Failed to load Item Purchases for this supplier.');
    } finally {
      setLoadingSupplierIps(false);
    }
  };

  const handleSelectPurchaseForReturn = async (ip) => {
    setSelectedPurchase(ip || null);
    if (!ip) {
      setReference(null);
      SetItemsQtyArray([]);
      return;
    }
    const ipRef = `IP-${String(ip.itemPurchaseNumber || '').padStart(6, '0')}`;
    const supName = selectedSupplier?.storeName || selectedSupplier?.supplierName || ip.manufacturer || '';
    setReference({
      _id: ip._id,
      referenceName: `${ipRef} / ${supName}`
    });
    try {
      const existingRes = await axios.get(
        `${ENDPOINT_URL}/itemReturn?linkedPurchaseId=${encodeURIComponent(ip._id)}&reason=${encodeURIComponent('Supplier Return')}`
      );
      const existingList = Array.isArray(existingRes.data?.data) ? existingRes.data.data : [];
      const alreadyMap = {};
      existingList.forEach((ret) => {
        (Array.isArray(ret.itemsQtyArray) ? ret.itemsQtyArray : []).forEach((line) => {
          const k = getReturnItemKey(line);
          if (k) alreadyMap[k] = (alreadyMap[k] || 0) + (parseFloat(line.newItemOut) || 0);
        });
      });
      const mapped = (Array.isArray(ip.items) ? ip.items : [])
        .filter((it) => (parseFloat(it?.itemQty) || 0) > 0)
        .map((it) => {
          const key = getReturnItemKey(it);
          const purchasedQty = parseFloat(it.itemQty) || 0;
          const alreadyReturnedQty = Math.round(((alreadyMap[key] || 0) + Number.EPSILON) * 10000) / 10000;
          const maxReturnableQty = Math.max(0, Math.round(((purchasedQty - alreadyReturnedQty) + Number.EPSILON) * 10000) / 10000);
          const totalFC = parseFloat(it.totalAmountFC) || 0;
          const unitRateFC = parseFloat(it.itemRateFC) || (totalFC > 0 && purchasedQty > 0 ? totalFC / purchasedQty : 0);
          return {
            idRow: it.idRow || v4(),
            itemName: it.itemName && typeof it.itemName === 'object' ? it.itemName : { _id: null, itemName: String(it.itemName || it.newDescription || '') },
            itemDescription: it.itemDescription || it.newDescription || '',
            itemQty: purchasedQty,
            alreadyReturnedQty,
            maxReturnableQty,
            newItemOut: 0,
            itemRate: parseFloat(it.itemRate) || 0,
            itemRateFC: unitRateFC,
            totalAmount: parseFloat(it.totalAmount) || 0,
            totalAmountFC: totalFC,
            fcConvertToUsdTotal: it.fcConvertToUsdTotal,
            rate: parseFloat(it.rate) > 0 ? parseFloat(it.rate) : 2800,
            data: it.data,
            contentType: it.contentType,
          };
        });
      SetItemsQtyArray(mapped);
    } catch (err) {
      console.error('Error loading existing returns for IP:', err);
      notifyError('Failed to check previous returns for this Item Purchase.');
    }
  };

  const handleSupplierReturnQtyChange = (idRow, rawVal) => {
    SetItemsQtyArray((prev) => prev.map((row) => {
      if (row.idRow !== idRow) return row;
      if (rawVal === '' || rawVal === null) return { ...row, newItemOut: '' };
      const num = parseFloat(rawVal);
      if (Number.isNaN(num) || num < 0) return row;
      const maxQ = parseFloat(row.maxReturnableQty) || 0;
      if (num > maxQ) {
        notifyError(`Maximum returnable quantity for ${row.itemName?.itemName || 'item'} is ${maxQ}.`);
        return { ...row, newItemOut: maxQ };
      }
      return { ...row, newItemOut: num };
    }));
  };

  const handleChangeEmployee = (newValue) => {
    const selectedOptions = employee.find((option) => option === newValue)
    setEmployeeName
      ({
        _id: selectedOptions?._id,
        name: selectedOptions?.employeeName
      });
    setReference
      ({
        _id: selectedOptions?._id,
        referenceName: selectedOptions?.employeeName
      });
  }
  const handleChangeService = (newValue) => {
    const selectedOptions = maintenance.find((option) => option === newValue)
    setServiceNumber({
      _id: selectedOptions?._id,
      serviceNumber: selectedOptions?.serviceNumber
    });
    setReference({
      _id: selectedOptions?._id,
      referenceName: selectedOptions?.serviceName + ' / ' + selectedOptions?.customerName.customerName
    });
  }
  const handleChangeProject = (newValue) => {
    const selectedOptions = projects.find((option) => option === newValue)
    setProjectName({
      _id: selectedOptions?._id,
      projectName: selectedOptions?.projectName
    });
    setReference({
      _id: selectedOptions?._id,
      referenceName: selectedOptions ? `P-${String(selectedOptions.projectNumber).padStart(6, '0')} / ${selectedOptions.projectName}` : ''
    });
  }
  const handleChangeInvoice = (newValue) => {
    const selectedOptions = invoice.find((option) => option === newValue)
    const clientName = selectedOptions?.customerName?.customerName || (typeof selectedOptions?.customerName === 'string' ? selectedOptions.customerName : '') || '';
    const invNum = selectedOptions?.invoiceNumber !== undefined ? 'INV-' + String(selectedOptions.invoiceNumber).padStart(6, '0') : (selectedOptions?.invoiceName || '');
    const formattedName = invNum && clientName ? `${invNum} / ${clientName}` : (invNum || clientName || '');
    setInvoiceName({
      _id: selectedOptions?._id,
      invoiceNumber: selectedOptions?.invoiceNumber
    });
    setReference({
      _id: selectedOptions?._id,
      referenceName: formattedName
    });
  }

  {/**Purchase Filter start */ }
  useEffect(() => {
    const fetchId = async () => {
      if (projectName && projectName._id) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`)
          const purchaseData = res.data?.data || []
          purchaseData.filter((row) => row.projectName?._id === projectName._id)
            .forEach((row) => {
              SetItems(row.items || [])
              SetItems1(row.items || [])
              setProjectId(row._id)
            })
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
      else if (serviceNumber && serviceNumber._id) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`)
          const maintenanceData = res.data?.data || []
          maintenanceData.filter((row) => row._id === serviceNumber._id)
            .forEach((row) => {
              SetItems(row.items || [])
              SetItems1(row.items || [])
              setServiceId(row._id)
            })
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
      else if (invoiceName && invoiceName._id) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
          const invoiceData = res.data?.data || []
          invoiceData.filter((row) => row._id === invoiceName._id)
            .forEach((row) => {
              SetItems(row.items || [])
              SetItems1(row.items || [])
              setInvoiceId(row._id)
            })
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    }
    fetchId()
  }, [projectName, serviceNumber, invoiceName]);
  {/**Maintenance Filter end */ }
  useEffect(() => {
    const result = (items || []).map((row) => {
      return {
        idRow: row.idRow,
        itemName: row.itemName,
        itemDescription: row.itemDescription,
        newItemOut: row.newItemOut,
        newDescription: row.newDescription
      }
    })
    SetItemsQtyArray(result)
  }, [items])
  const handleClear = () => {
    setReference(null);
    SetItemsQtyArray([])
  }
  {/** Item Change Start */ }
  const handleChange = (e, idRow) => {
    const { name, value } = e.target;
    const list = [...itemsQtyArray];
    const i = itemsQtyArray.findIndex(Item => Item.idRow === idRow)
    list[i][name] = value;
    SetItemsQtyArray(list);
  }

  {/** Item Change End */ }
  {/** Update Qty of project */ }
  const handleUpdatePurchase = async () => {
    try {
      if (projectId) {
        const res = await axios.get(`${ENDPOINT_URL}/get-purchase/${projectId}`);
        const currentProject = res.data.data;
        
        const result = (currentProject?.items || []).map((row) => {
          const newItem = itemsQtyArray.find((Item) => Item.idRow === row.idRow);
          if (newItem && parseFloat(newItem.newItemOut) !== 0) {
            const itemOut = (parseFloat(row.itemOut) || 0) - parseFloat(newItem.newItemOut);
            return { ...row, itemOut };
          }
          return row;
        });
        
        await axios.put(`${ENDPOINT_URL}/update-purchase/${projectId}`, { items: result });
      } else if (serviceId) {
        const res = await axios.get(`${ENDPOINT_URL}/get-maintenance/${serviceId}`);
        const currentMaintenance = res.data.data;

        const result = (currentMaintenance?.items || []).map((row) => {
          const newItem = itemsQtyArray.find((Item) => Item.idRow === row.idRow);
          if (newItem && parseFloat(newItem.newItemOut) !== 0) {
            const itemOut = (parseFloat(row.itemOut) || 0) - parseFloat(newItem.newItemOut);
            return { ...row, itemOut };
          }
          return row;
        });

        await axios.put(`${ENDPOINT_URL}/update-maintenance/${serviceId}`, { items: result });
      } else if (invoiceId) {
        const res = await axios.get(`${ENDPOINT_URL}/get-invoice/${invoiceId}`);
        const currentInvoice = res.data.data;

        const result = (currentInvoice?.items || []).map((row) => {
          const newItem = itemsQtyArray.find((Item) => Item.idRow === row.idRow);
          if (newItem && parseFloat(newItem.newItemOut) !== 0) {
            const itemOut = (parseFloat(row.itemOut) || 0) - parseFloat(newItem.newItemOut);
            return { ...row, itemOut };
          }
          return row;
        });

        await axios.put(`${ENDPOINT_URL}/update-invoice/${invoiceId}`, { items: result });
      }
    } catch (error) {
      // Log silently — the Item Return save already succeeded, no error popup needed
      console.error('handleUpdatePurchase (non-critical):', error.message);
    }
  }
  {/** Update Qty of project */ }
  const handleUpdateQty = async () => {
    const initialState = {}
    const QtyUpdate = {}
    //Get Qty Arrays
    const QtyNew = itemsQtyArray.filter((row) => row.itemName?._id !== '' && row.itemName?._id !== undefined).map((Item) => Item.newItemOut !== 0 ? Item.newItemOut : 0)
    //Get ItemName Id
    itemsQtyArray.filter((row) => row.itemName?._id !== '' && row.itemName?._id !== undefined).forEach((Item, index) => {
      initialState[`id${index + 1}`] = { ids: Item.itemName._id }
    })
    // Get Value
    const getRequestId = Object.values(initialState).map(({ ids }) => {
      return axios.get(`${ENDPOINT_URL}/get-item/${ids}`)
    })
    try {
      const res = await Promise.all(getRequestId);
      res.forEach((resp, index) => { QtyUpdate[`id${index + 1}`] = { ids: resp.data.data._id, data: { itemQuantity: parseFloat(resp.data.data.itemQuantity) + parseFloat(QtyNew[index]) } } })
    } catch (error) {
      console.log('No related id');
    }
    // Update Value 
    const updateRequest = Object.values(QtyUpdate).map(({ ids, data }) => {
      return axios.put(`${ENDPOINT_URL}/update-item/${ids}`, data)
    })
    try {
      await Promise.all(updateRequest);
    } catch (error) {
      console.log('No related id');
    }
  }
  const handleShowAutocomplete = (idRow) => {
    SetItemsQtyArray(itemsQtyArray => itemsQtyArray.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: null,
        itemName: null
      },
      data: null,
      contentType: null,
      itemDescription: "",
      newItemOut: 0,
    } : row))
  }
  const addItem = () => {
    SetItemsQtyArray([...itemsQtyArray, {
      idRow: v4(),
      itemName: {},
      itemDescription: "",
      newItemOut: 0,
    }]);
  }
  const handleChangeItem = (idRow, newValue) => {
    const selectedOptions = newValue
    SetItemsQtyArray(itemsQtyArray => itemsQtyArray.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: selectedOptions?._id,
        itemName: selectedOptions?.itemName,
      },
      itemDescription: selectedOptions?.itemDescription,
    } : row))
  }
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
  const [loadingOpenModalUpdate, setLoadingOpenModalUpdate] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpen = () => {
    setLoadingOpenModal(true);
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
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }

  const handleClose = () => {
    setLoadingOpenModal(false);
    window.location.reload();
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
  const reasonInfo = reference !== null ? reference.referenceName : description
  const handleCreateNotification = async (ReferenceInfo, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user?.data?.userName + ' Created ITEM RETURN ',
      reason: 'R-' + String(ReferenceInfoNumber).padStart(6, '0') + ' For ' + reasonInfo,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleQty = async () => {
    try {
      await axios.post(`${ENDPOINT_URL}/CalculateTotal`)
    } catch (error) {
      console.log(error)
    }
  }
  const [saving, setSaving] = useState('')
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (reason === 'Supplier Return') {
      if (!selectedPurchase?._id) {
        notifyError('Please select a Supplier and an Item Purchase (IP-) to return items to.');
        return;
      }
      const nonZeroLines = (itemsQtyArray || []).filter((it) => (parseFloat(it.newItemOut) || 0) > 0);
      if (nonZeroLines.length === 0) {
        notifyError('Please enter a return quantity greater than 0 for at least one item.');
        return;
      }
      const overLine = nonZeroLines.find((it) => (parseFloat(it.newItemOut) || 0) > (parseFloat(it.maxReturnableQty) || 0) + 0.0001);
      if (overLine) {
        notifyError(`Cannot return more than ${overLine.maxReturnableQty} for ${overLine.itemName?.itemName || 'item'}.`);
        return;
      }
      setSaving('true');
      let sumUSD = 0;
      let sumFC = 0;
      const enrichedLines = nonZeroLines.map((it) => {
        const calc = computeReturnLineTotals(it);
        sumUSD = Math.round(((sumUSD + calc.returnTotalUSD) + Number.EPSILON) * 100) / 100;
        sumFC = Math.round(((sumFC + calc.returnAmountFC) + Number.EPSILON) * 100) / 100;
        return {
          ...it,
          newItemOut: parseFloat(it.newItemOut) || 0,
          returnAmountUSD: calc.returnAmountUSD,
          returnAmountFC: calc.returnAmountFC,
          returnTotalUSD: calc.returnTotalUSD,
        };
      });
      const ipRef = `IP-${String(selectedPurchase.itemPurchaseNumber || '').padStart(6, '0')}`;
      const supName = selectedSupplier?.storeName || selectedSupplier?.supplierName || selectedPurchase.manufacturer || '';
      const payload = {
        outNumber,
        itemOutDate,
        reason: 'Supplier Return',
        description,
        supplierId: selectedSupplier?._id || selectedPurchase.manufacturerID || '',
        supplierName: supName,
        linkedPurchaseId: selectedPurchase._id,
        linkedPurchaseNumber: selectedPurchase.itemPurchaseNumber,
        linkedPurchaseRef: ipRef,
        returnTotalUSD: sumUSD,
        returnTotalFC: sumFC,
        itemsQtyArray: enrichedLines,
        reference: {
          _id: selectedPurchase._id,
          referenceName: `${ipRef} / ${supName}`
        },
        Create
      };
      try {
        const res = await axios.post(`${ENDPOINT_URL}/create-itemReturn`, payload);
        if (res) {
          const ReferenceInfo = res.data.data._id;
          const ReferenceInfoNumber = res.data.data.outNumber;
          handleCreateNotification(ReferenceInfo, ReferenceInfoNumber);
          handleOpen();
        } else {
          setSaving('');
          notifyError('An Error has Occurred');
        }
      } catch (error) {
        setSaving('');
        notifyError(error?.response?.data?.message || 'Failed to save Supplier Return.');
      }
      return;
    }

    setSaving('true')
    const data = {
      outNumber,
      itemOutDate,
      reason,
      description,
      itemsQtyArray,
      reference, Create
    };
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-itemReturn`, data);
      if (res) {
        // Open Loading View
        const ReferenceInfo = res.data.data._id
        const ReferenceInfoNumber = res.data.data.outNumber
        handleCreateNotification(ReferenceInfo, ReferenceInfoNumber)
        handleQty()
        await handleUpdatePurchase();
        handleOpen();
        //Update Item Qty
        //handleUpdateQty();
      } else {
        notifyError('An Error as Occur');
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
  const [search2, setSearch2] = useState('');
  const handleSearch2 = (e) => {
    const value = e.target.value
    setSearch2(value)
  }
  const newArray2 = search2 !== '' ? itemsQtyArray.filter((Item) =>
    (Item.itemName?.itemName && Item.itemName.itemName.toLowerCase().includes(search2.toLowerCase())) ||
    (Item.itemDescription && Item.itemDescription.toLowerCase().includes(search2.toLowerCase())) ||
    (Item.newDescription && Item.newDescription.toLowerCase().includes(search2.toLowerCase()))
  ) : itemsQtyArray
  const tableRows = reason !== 'Dotation' ? newArray2.map((Item, i) => {
    const related = items.find((row) => row.idRow === Item.idRow) || {}
    return (
      <tr key={Item.idRow}>
        {
          related.newDescription !== undefined ?
            (
              <>
                <td ><DragIndicatorRounded /></td>
                <td colSpan={4}><TextField
                  name='newDescription' id='newDescription'
                  value={related.newDescription !== undefined ? related.newDescription : null}
                  size="small"
                  disabled
                  sx={{ width: '100%', backgroundColor: 'white', fontSize: 12 }}
                /></td>
              </>)
            : (
              <>
                <td ><DragIndicatorRounded /></td>
                <td>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <ItemThumbnail
                      itemId={Item.itemName?._id}
                      initialData={Item.data}
                      initialType={Item.contentType}
                    />
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px', flexGrow: 1 }}>
                      <Typography hidden={Item.itemName ? String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' : ''} sx={{ fontSize: '20px', fontWeight: 'bold' }}>
                        {Item.itemName ? Item.itemName.itemName : ''}
                      </Typography>
                      <TextField
                        disabled
                        name='itemDescription' id='itemDescription'
                        value={Item.itemDescription}
                        multiline
                        rows={2}
                        size="small"
                        sx={{ width: '100%', backgroundColor: 'white', fontSize: 11 }}
                      />
                    </Box>
                  </Box>
                </td>
                <td>
                  <TextField
                    disabled
                    name='itemQty' id='itemQty'
                    value={related.itemQty !== undefined ? related.itemQty : 0}
                    size="small"
                    sx={{ width: '100px', backgroundColor: 'white' }}
                  />
                </td>
                <td>

                  <TextField
                    disabled
                    size="small"
                    name='itemOut' id='itemOut'
                    value={related.itemOut1 == undefined ? (related.itemOut || 0) : 0}
                    sx={{ width: '100px', backgroundColor: 'white' }}
                  />
                </td>

                <td>
                  <TextField
                    size="small"
                    name='newItemOut' id='newItemOut'
                    value={Item.newItemOut}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!isNaN(value) && value !== '') {
                        const numericValue = parseInt(value, 10);
                        const maxOut = related.itemOut1 == undefined ? (related.itemOut || 0) : 0;
                        if (numericValue <= maxOut) {
                          handleChange(e, Item.idRow);
                        } else {
                          e.target.value = '';
                          handleChange(e, Item.idRow);
                        }
                      } else {
                        handleChange(e, Item.idRow);
                      }
                    }}
                    sx={{ width: '100px', backgroundColor: 'white' }}
                  />
                </td>
              </>
            )
        }
      </tr>
    )
  }) : null
  const tableRows2 = itemsQtyArray.map((Item, i) => {
    return (
      <tr key={Item.idRow}>
        <td ><DragIndicatorRounded /></td>
        <td >
          {
            Item.itemName.itemName ? (
              (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <ItemThumbnail
                        itemId={Item.itemName?._id}
                        initialData={Item.data}
                        initialType={Item.contentType}
                      />
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px', flexGrow: 1 }}>
                        <Typography sx={{ fontSize: '20px', fontWeight: 'bold' }}>{Item.itemName?.itemName || ''}</Typography>
                        <TextField
                          name='itemDescription' id='itemDescription'
                          value={Item.itemDescription}
                          multiline
                          rows={2}
                          size="small"
                          disabled={user?.data?.role === 'User'}
                          sx={{ width: '100%', maxWidth: '440px', backgroundColor: 'white', fontSize: 11 }}
                        />
                      </Box>
                    </Box>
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
              <>
                <Autocomplete
                  disableClearable
                  options={ItemInformation}
                  getOptionLabel={(option) => option.itemName}
                  renderOption={(props, option) => (<Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>{option.itemName}</Box>)}
                  renderInput={(params) =>
                    <TextField multiline
                      rows={4} {...params} required
                    />}
                  onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                  filterOptions={(options, { inputValue }) => {
                    return options.filter((option) =>
                      (option.itemName && option.itemName.toLowerCase().includes(inputValue.toLowerCase())) ||
                      (option.itemBrand && option.itemBrand.toLowerCase().includes(inputValue.toLowerCase())) ||
                      (option.itemNumber && option.itemNumber.toLowerCase().includes(inputValue.toLowerCase())) ||
                      (option.itemDescription && option.itemDescription.toLowerCase().includes(inputValue.toLowerCase()))
                    );
                  }}
                  size="small"
                  sx={{ width: '470px', backgroundColor: 'white' }}
                />
              </>
            )
          }
        </td>
        <td>
          <TextField
            required
            name='newItemOut' id='newItemOut'
            value={Item.newItemOut}
            size="small"
            onChange={(e) => handleChange(e, Item.idRow)}
            sx={{ width: '100px', backgroundColor: 'white' }}
          />
        </td>
      </tr>
    )
  });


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
              UPDATE ITEM RETURN
            </Typography>
            <IconButton onClick={handleOpenBack}>
              <ArrowBack style={{ color: 'white' }} />
            </IconButton>

            <NotificationVIewInfo />
            <MessageAdminView name={user?.data?.userName} role={user?.data?.role} />
            <Typography sx={{ marginLeft: '10px', marginRight: '10px' }}>{user?.data?.userName}</Typography>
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
            <SideMaintenance2 />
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
              <form onSubmit={handleSubmit}>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2} component={Paper}>
                  <Grid item xs={12}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          required
                          name='itemOutDate'
                          label='Date'
                          value={itemOutDate}
                          onChange={(newValue) => setItemOutDate(newValue)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="reason">Reason</InputLabel>
                      <Select
                        required
                        id="reason"
                        value={reason}
                        onChange={(e) => handleChangeReason(e)}
                        name="reason"
                        label="Reason"
                      >
                        <MenuItem value="Project">Project</MenuItem>
                        <MenuItem value="Maintenance">Maintenance</MenuItem>
                        <MenuItem value="Dotation">Item Assign</MenuItem>
                        <MenuItem value="Invoice">Direct-Invoice</MenuItem>
                        <MenuItem value="Supplier Return">Supplier Return</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  {
                    reason !== 'Project' ? '' : (
                      <Grid item xs={12}>
                        {
                          reference !== null ?
                            (
                              <div style={{ display: 'flex', gap: '80px', alignItems: 'center' }}>
                                <TextField
                                  multiline
                                  label='Project Name'
                                  rows={2}
                                  value={reference.referenceName}
                                  sx={{ width: '100%', backgroundColor: 'white' }}
                                />
                                <BlackTooltip title="Clear" placement='left'>
                                  <IconButton onClick={handleClear} >
                                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                  </IconButton>
                                </BlackTooltip>
                              </div>
                            )
                            :
                            (
                              <Autocomplete
                                options={projects || []}
                                getOptionLabel={(option) => option.projectName || ''}
                                renderInput={(params) => <TextField {...params} label="Project Name" />}
                                renderOption={(props, option) => (<Box {...props}> {option.customerName?.customerName || 'N/A'} | {option.projectName} | {option.description}</Box>)}
                                onChange={(e, newValue) => handleChangeProject(newValue)}
                                inputValue={inputValueProject}
                                onInputChange={(event, newInputValue) => {
                                  setInputValueProject(newInputValue);
                                }}
                                filterOptions={(options, { inputValue }) => {
                                  return options.filter(
                                    (option) =>
                                      (option.customerName?.customerName?.toLowerCase() || '').includes(inputValue.toLowerCase()) ||
                                      (option.projectName?.toLowerCase() || '').includes(inputValue.toLowerCase()) ||
                                      (option.description?.toLowerCase() || '').includes(inputValue.toLowerCase())
                                  )
                                }}
                                sx={{ width: '100%', backgroundColor: 'white' }}
                              />
                            )
                        }
                      </Grid>
                    )
                  }
                  {
                    reason !== 'Maintenance' ? '' : (
                      <Grid item xs={6}>
                        {
                          reference !== null ?
                            (
                              <div style={{ display: 'flex', gap: '80px', alignItems: 'center' }}>
                                <TextField
                                  multiline
                                  label='Project Name'
                                  rows={2}
                                  value={reference.referenceName}
                                  sx={{ width: '100%', backgroundColor: 'white' }}
                                />
                                <BlackTooltip title="Clear" placement='left'>
                                  <IconButton onClick={handleClear} >
                                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                  </IconButton>
                                </BlackTooltip>
                              </div>
                            )
                            :
                            (
                              <Autocomplete
                                options={maintenance || []}
                                getOptionLabel={(option) => option.serviceName || ''}
                                renderOption={(props, option) => (<Box {...props}> {option.customerName?.customerName || 'N/A'} | {option.serviceName}</Box>)}
                                renderInput={(params) => <TextField {...params} label="Maintenance Number" />}
                                onChange={(e, newValue) => handleChangeService(newValue)}
                                inputValue={inputValue2}
                                onInputChange={(event, newInputValue) => {
                                  setInputValue2(newInputValue);
                                }}
                                filterOptions={(options, { inputValue }) => {
                                  return options.filter(
                                    (option) =>
                                      (option.customerName?.customerName?.toLowerCase() || '').includes(inputValue.toLowerCase()) ||
                                      (option.serviceName?.toLowerCase() || '').includes(inputValue.toLowerCase())
                                  )
                                }}
                                sx={{ width: '100%', backgroundColor: 'white' }}
                              />
                            )
                        }
                      </Grid>
                    )
                  }
                  {
                    reason !== 'Dotation' ? '' : (
                      <Grid item xs={6}>
                        {
                          reference !== null ?
                            (
                              <div style={{ display: 'flex', gap: '80px', alignItems: 'center' }}>
                                <TextField
                                  multiline
                                  label='Employee Name'
                                  rows={2}
                                  value={reference.referenceName}
                                  sx={{ width: '100%', backgroundColor: 'white' }}
                                />
                                <BlackTooltip title="Clear" placement='left'>
                                  <IconButton onClick={handleClear} >
                                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                  </IconButton>
                                </BlackTooltip>
                              </div>
                            )
                            :
                            (
                              <Autocomplete
                                options={employee}
                                getOptionLabel={(option) => option.employeeName}
                                renderOption={(props, option) => (<Box {...props}>{option.employeeName}</Box>)}
                                renderInput={(params) => <TextField {...params} label="Employee Name" />}
                                onChange={(e, newValue) => handleChangeEmployee(newValue ? newValue : '')}
                                sx={{ width: '100%', backgroundColor: 'white' }}
                              />
                            )
                        }
                      </Grid>
                    )
                  }
                  {
                    reason !== 'Invoice' ? '' : (
                      <Grid item xs={6}>
                        {
                          reference !== null ?
                            (
                              <div style={{ display: 'flex', gap: '80px', alignItems: 'center' }}>
                                <TextField
                                  multiline
                                  label='Invoice'
                                  rows={2}
                                  value={reference.referenceName}
                                  sx={{ width: '100%', backgroundColor: 'white' }}
                                />
                                <BlackTooltip title="Clear" placement='left'>
                                  <IconButton onClick={handleClear} >
                                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                  </IconButton>
                                </BlackTooltip>
                              </div>
                            )
                            :
                            (
                              <Autocomplete
                                options={invoice || []}
                                getOptionLabel={(option) => option.invoiceNumber ? (option.customerName?.customerName || '') + '/INV-' + String(option.invoiceNumber).padStart(6, '0') : ''}
                                renderOption={(props, option) => (<Box {...props}>{option.customerName?.customerName || 'N/A'}/INV-{String(option.invoiceNumber).padStart(6, '0')}
                                </Box>)}
                                renderInput={(params) => <TextField {...params} label="Invoice" />}
                                onChange={(e, newValue) => handleChangeInvoice(newValue)}
                                sx={{ width: '100%', backgroundColor: 'white' }}
                              />
                            )
                        }
                      </Grid>
                    )
                  }
                  {
                    reason !== 'Supplier Return' ? '' : (
                      <>
                        <Grid item xs={12} md={6}>
                          <Autocomplete
                            options={suppliers || []}
                            value={selectedSupplier}
                            getOptionLabel={(option) => option?.storeName || option?.supplierName || ''}
                            isOptionEqualToValue={(o, v) => o?._id === v?._id}
                            renderOption={(props, option) => (
                              <Box {...props} key={option._id}>
                                {option.storeName || option.supplierName}
                                {option.supplierName && option.storeName && option.supplierName !== option.storeName ? ` (${option.supplierName})` : ''}
                              </Box>
                            )}
                            renderInput={(params) => <TextField {...params} label="Select Supplier *" required />}
                            onChange={(e, newValue) => handleSelectSupplier(newValue)}
                            sx={{ width: '100%', backgroundColor: 'white' }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Autocomplete
                            options={supplierPurchases || []}
                            value={selectedPurchase}
                            disabled={!selectedSupplier || loadingSupplierIps}
                            loading={loadingSupplierIps}
                            getOptionLabel={(option) => {
                              if (!option) return '';
                              const ipNum = `IP-${String(option.itemPurchaseNumber || '').padStart(6, '0')}`;
                              const dt = option.itemPurchaseDate ? dayjs(option.itemPurchaseDate).format('DD/MM/YYYY') : '';
                              const desc = option.description || option.reason || '';
                              return `${ipNum} | ${dt} | ${desc}`;
                            }}
                            isOptionEqualToValue={(o, v) => o?._id === v?._id}
                            renderOption={(props, option) => {
                              const ipNum = `IP-${String(option.itemPurchaseNumber || '').padStart(6, '0')}`;
                              const dt = option.itemPurchaseDate ? dayjs(option.itemPurchaseDate).format('DD/MM/YYYY') : '';
                              const tot = parseFloat(option.totalUSD !== undefined ? option.totalUSD : option.total || 0);
                              const itemCount = Array.isArray(option.items) ? option.items.filter(x => parseFloat(x.itemQty) > 0).length : 0;
                              return (
                                <Box {...props} key={option._id} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start !important' }}>
                                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#202a5a' }}>
                                    {ipNum} — {dt} — ${tot.toFixed(2)} ({itemCount} item{itemCount === 1 ? '' : 's'})
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                                    {option.description || option.reason || option.manufacturerNumber || 'Item Purchase'}
                                  </Typography>
                                </Box>
                              );
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label={loadingSupplierIps ? 'Loading Supplier Purchases...' : 'Select Item Purchase (IP-) *'}
                                required
                              />
                            )}
                            onChange={(e, newValue) => handleSelectPurchaseForReturn(newValue)}
                            sx={{ width: '100%', backgroundColor: 'white' }}
                          />
                        </Grid>
                      </>
                    )
                  }
                  <Grid item xs={12}>
                    {
                      reason === 'Supplier Return' ? (
                        <TableContainer>
                          <table className='tableInfo10' style={{ width: '100%' }}>
                            <thead>
                              <tr>
                                <th align="left">#</th>
                                <th align="left">Item</th>
                                <th align="center">Purchased</th>
                                <th align="center">Returned</th>
                                <th align="center">Max Returnable</th>
                                <th align="center">Return Qty</th>
                                <th align="right">Unit Cost</th>
                                <th align="right">Return Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {itemsQtyArray.length === 0 ? (
                                <tr>
                                  <td colSpan={8} style={{ textAlign: 'center', padding: '18px', color: '#64748b' }}>
                                    {selectedPurchase ? 'No returnable items on this Item Purchase.' : 'Select a Supplier and an Item Purchase (IP-) above to load items.'}
                                  </td>
                                </tr>
                              ) : (
                                itemsQtyArray.map((Item, idx) => {
                                  const lineCalc = computeReturnLineTotals(Item);
                                  return (
                                    <tr key={Item.idRow}>
                                      <td>{idx + 1}</td>
                                      <td>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                          <ItemThumbnail
                                            itemId={Item.itemName?._id}
                                            initialData={Item.data}
                                            initialType={Item.contentType}
                                          />
                                          <Box>
                                            <Typography sx={{ fontWeight: 700, fontSize: '14px' }}>{Item.itemName?.itemName || '—'}</Typography>
                                            <Typography variant="caption" sx={{ color: '#64748b' }}>{Item.itemDescription || ''}</Typography>
                                          </Box>
                                        </Box>
                                      </td>
                                      <td align="center">{Item.itemQty}</td>
                                      <td align="center" style={{ color: Item.alreadyReturnedQty > 0 ? '#d97706' : '#64748b', fontWeight: 600 }}>
                                        {Item.alreadyReturnedQty || 0}
                                      </td>
                                      <td align="center" style={{ fontWeight: 700, color: Item.maxReturnableQty > 0 ? '#15803d' : '#dc2626' }}>
                                        {Item.maxReturnableQty}
                                      </td>
                                      <td align="center">
                                        <TextField
                                          size="small"
                                          type="number"
                                          inputProps={{ min: 0, max: Item.maxReturnableQty, step: 'any' }}
                                          disabled={Item.maxReturnableQty <= 0}
                                          value={Item.newItemOut}
                                          onChange={(e) => handleSupplierReturnQtyChange(Item.idRow, e.target.value)}
                                          sx={{ width: '95px', backgroundColor: 'white' }}
                                        />
                                      </td>
                                      <td align="right" style={{ whiteSpace: 'nowrap' }}>
                                        {Item.itemRateFC > 0 && Item.itemRate <= 0
                                          ? `FC ${Number(Item.itemRateFC).toLocaleString()}`
                                          : `$${Number(Item.itemRate || lineCalc.unitRateUSD || 0).toFixed(2)}`}
                                        {Item.itemRateFC > 0 && Item.itemRate > 0 ? ` + FC ${Number(Item.itemRateFC).toLocaleString()}` : ''}
                                      </td>
                                      <td align="right" style={{ fontWeight: 700, color: '#b91c1c', whiteSpace: 'nowrap' }}>
                                        {lineCalc.returnTotalUSD > 0 ? `-$${lineCalc.returnTotalUSD.toFixed(2)}` : '$0.00'}
                                        {lineCalc.returnAmountFC > 0 ? ` (FC ${lineCalc.returnAmountFC.toLocaleString()})` : ''}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                          {selectedPurchase && itemsQtyArray.length > 0 && (() => {
                            const totals = itemsQtyArray.reduce((acc, it) => {
                              const c = computeReturnLineTotals(it);
                              return {
                                qty: acc.qty + (parseFloat(it.newItemOut) || 0),
                                usd: Math.round(((acc.usd + c.returnTotalUSD) + Number.EPSILON) * 100) / 100,
                                fc: Math.round(((acc.fc + c.returnAmountFC) + Number.EPSILON) * 100) / 100,
                              };
                            }, { qty: 0, usd: 0, fc: 0 });
                            return (
                              <Box sx={{ mt: 2, p: 1.5, bgcolor: '#fef2f2', border: '1px solid #fecaca', borderRadius: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                <Typography variant="body2" sx={{ color: '#991b1b', fontWeight: 600 }}>
                                  Outward Supplier Return — deducts returned qty from Store Stock, reduces IP-{String(selectedPurchase.itemPurchaseNumber || '').padStart(6, '0')} balance, and credits Supplier Statement.
                                </Typography>
                                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#b91c1c' }}>
                                  Total Deduction: -${totals.usd.toFixed(2)}
                                  {totals.fc > 0 ? ` (FC ${totals.fc.toLocaleString()})` : ''} | Qty: {totals.qty}
                                </Typography>
                              </Box>
                            );
                          })()}
                        </TableContainer>
                      ) : reason === 'Dotation' ? (
                        <TableContainer>
                          <div style={{ position: 'relative', float: 'right', margin: '10px' }}>
                            <BlackTooltip title="Add" placement="left">
                              <IconButton onClick={addItem}>
                                <Add className='btn1' style={{ fontSize: '40px' }} />
                              </IconButton>
                            </BlackTooltip>
                          </div>
                          <table className='tableInfo10' style={{ width: '100%' }}>
                            <thead>
                              <tr>
                                <th align="left">#</th>
                                <th align="left">Item</th>
                                <th align="left">QTY OUT</th>
                              </tr>
                            </thead>
                            <tbody>
                              {tableRows2}
                            </tbody>
                          </table>
                        </TableContainer>
                      ) : (
                        <TableContainer>
                          <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                            <TextField
                              label='Search'
                              id='search2'
                              value={search2}
                              variant="standard"
                              onChange={handleSearch2}
                            />
                          </section>
                          <table className='tableInfo10' style={{ width: '100%' }}>
                            <thead>
                              <tr>
                                <th align="left">#</th>
                                <th align="left">Item</th>
                                <th align="left">Quantity</th>
                                <th align="left">QTY OUT</th>
                                <th align="left">Return</th>
                              </tr>
                            </thead>
                            <tbody>
                              {tableRows}
                            </tbody>
                          </table>
                        </TableContainer>
                      )
                    }

                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      id='description'
                      name='description'
                      value={description}
                      label='Description'
                      multiline
                      rows={4}
                      onChange={(e) => setDescription(e.target.value)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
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
              <Typography>Do you want to stop making item out ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop making item out without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/ItemReturnAdminView')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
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

        <Box display="flex" mb={2}>
          <TextField
            fullWidth
            label="Search Shop"
            variant="outlined"
            value={shopSearch}
            onChange={handleShopSearchChange}
            size="small"
          />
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
                        <Typography variant="subtitle2" component="div" noWrap>
                          {item.itemName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          FC {((item.itemSellingPrice || 0) * rate || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </Typography>
                        <Typography variant="body2" color="primary" fontWeight="bold">
                          $ {(item.itemSellingPrice || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        </Typography>
                        <Typography variant="caption" display="block" gutterBottom>
                          Stock: {item.itemQuantity}
                        </Typography>
                        <Button
                          variant="contained"
                          size="small"
                          fullWidth
                          onClick={() => handleAddToItemReturn(item)}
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

export default ItemReturnUpdateForm
