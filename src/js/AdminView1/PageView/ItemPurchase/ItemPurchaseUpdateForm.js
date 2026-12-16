import { useDocumentLock } from '../../../hooks/useDocumentLock';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import SideMaintenance2 from '../../../component/SideMaintenance2';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, Box, Autocomplete, Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment, Divider, Alert, Chip } from '@mui/material'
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
import { Add, ArrowUpwardOutlined, DragIndicatorRounded, RemoveCircleOutline } from '@mui/icons-material';
import { Drawer as SideDrawer, Button } from '@mui/material';
import { v4 } from 'uuid';
import { useNavigate, useParams } from 'react-router-dom';
import { ENDPOINT_URL } from '../../../apiConfig';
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
import SupplierForm2 from '../Supplier/SupplierForm2';
import ItemThumbnail from '../../../component/ItemThumbnail';
import { evaluatePurchaseLinePriceGuard } from '../../../utils/purchasePriceGuard';
import { invalidateCache } from '../../../utils/apiCache';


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
function ItemPurchaseUpdateForm() {
  const { id } = useParams();
  const { isLocked, lockConfig, lockError, forceRelease, retryLock } = useDocumentLock(id, 'itemPurchase');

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
  const [openBack, setOpenBack] = useState(false);

  const handleOpenBack = (e) => {
    e.preventDefault()
    setOpenBack(true);
  };
  const handleCloseBack = () => {
    setOpenBack(false);
  };
  const [itemPurchaseDate, setItemPurchaseDate] = useState("");
  const [itemPurchaseNumber, setItemPurchaseNumber] = useState(0);
  const [manufacturer, setManufacturer] = useState("");
  const [manufacturerNumber, setManufacturerNumber] = useState(0);
  const [manufacturerID, setManufacturerID] = useState("");
  const [description, setDescription] = useState("");
  const [totalUSD, setTotalUSD] = useState(0);
  const [total, setTotal] = useState(0);
  const [totalFC, setTotalFC] = useState(0);
  const [items, setItems] = useState([]);
  const [oldItems, setOldItems] = useState([]);
  const [reason2, setReason2] = useState("");
  const [reason, setReason] = useState("");
  const [rate, setRate] = useState(0);
  const [note, setNote] = useState("");
  const [purchase, setPurchase] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [maintenanceList, setMaintenanceList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invoice, setInvoice] = useState([]);
  const [invoiceList, setInvoiceList] = useState([]);
  const [projectName, setProjectName] = useState({});
  const [supplier, setSupplier] = useState([]);
  const [autocompleteOptions, setAutocompleteOptions] = useState([]);
  const availableAutocompleteOptions = useMemo(
    () => (Array.isArray(autocompleteOptions) ? autocompleteOptions.filter(option => !items.find((row) => option._id === row.itemName?._id)) : []),
    [autocompleteOptions, items]
  );
  const [autocompleteLoading, setAutocompleteLoading] = useState(false);
  const [autocompleteSearch, setAutocompleteSearch] = useState('');
  const [inputValue2, setInputValue2] = useState('');
  const [inputValue3, setInputValue3] = useState('');
  const [inputValue4, setInputValue4] = useState('');
  const [inputValueInvoice, setInputValueInvoice] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resSupplier, resItemPurchase, resProject, resMaintenance, resPurchase, resInvoice, resItemInfo] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/Supplier`),
          axios.get(`${ENDPOINT_URL}/get-itemPurchase/${id}`),
          axios.get(`${ENDPOINT_URL}/projects`),
          axios.get(`${ENDPOINT_URL}/maintenance?summary=true`),
          axios.get(`${ENDPOINT_URL}/purchase?summary=true`),
          axios.get(`${ENDPOINT_URL}/invoice?summary=true`),
          axios.get(`${ENDPOINT_URL}/item-Information?summary=true&limit=10000`),
        ]);

        const catalog = Array.isArray(resItemInfo?.data?.itemI) ? resItemInfo.data.itemI : [];
        setItemInformation(catalog);

        setSupplier(Array.isArray(resSupplier?.data?.data) ? [...resSupplier.data.data].reverse() : []);
        setProjects(Array.isArray(resProject?.data?.data) ? [...resProject.data.data].reverse() : []);
        const maintAll = Array.isArray(resMaintenance?.data?.data) ? [...resMaintenance.data.data].reverse() : [];
        setMaintenanceList(maintAll);

        const purchaseData = Array.isArray(resPurchase?.data?.data) ? resPurchase.data.data : [];
        const invoiceData = Array.isArray(resInvoice?.data?.data) ? resInvoice.data.data : [];
        const filteredInvoices = invoiceData.filter((row) =>
          !purchaseData.some((Item) => Item._id === row.ReferenceName2) &&
          !maintAll.some((Item2) => Item2.ReferenceName === row._id && Item2._id === row.ReferenceName)
        );
        setInvoiceList(filteredInvoices);

        // get the response data here
        const ipData = resItemPurchase.data.data;
        setItemPurchaseDate(ipData.itemPurchaseDate);
        setItemPurchaseNumber(Number(ipData.itemPurchaseNumber || 0));
        setManufacturer(ipData.manufacturer);
        setManufacturerNumber(ipData.manufacturerNumber || "");
        setDescription(ipData.description);
        
        const rawItems = ipData.items || [];
        const normalizedItems = await Promise.all(rawItems.map(async (it) => {
          let nameStr = '';
          let idVal = '';
          let descVal = it.itemDescription !== undefined ? it.itemDescription : '';
          if (it.itemName && typeof it.itemName === 'object') {
            nameStr = it.itemName.itemName || it.itemName.name || '';
            idVal = it.itemName._id || '';
          } else if (typeof it.itemName === 'string' && it.itemName.trim() !== '') {
            nameStr = it.itemName;
            idVal = it.itemId || it._id || '';
          }

          if (idVal) {
            const found = catalog.find(x => x._id === idVal);
            if (found) {
              if (!nameStr || nameStr === idVal) nameStr = found.itemName || nameStr;
              if (!descVal && found.itemDescription) descVal = found.itemDescription;
            } else {
              try {
                const singleRes = await axios.get(`${ENDPOINT_URL}/get-item/${idVal}`);
                if (singleRes.data?.data) {
                  if (!nameStr || nameStr === idVal) nameStr = singleRes.data.data.itemName || nameStr;
                  if (!descVal && singleRes.data.data.itemDescription) descVal = singleRes.data.data.itemDescription;
                }
              } catch (e) {}
            }
          } else if (nameStr) {
            const found = catalog.find(x => x._id === nameStr || x.itemName === nameStr);
            if (found) {
              idVal = found._id;
              nameStr = found.itemName;
              if (!descVal && found.itemDescription) descVal = found.itemDescription;
            }
          }

          if (!nameStr && it.newDescription) {
            nameStr = it.newDescription;
          }

          return {
            ...it,
            idRow: it.idRow || v4(),
            itemName: {
              _id: idVal,
              itemName: (nameStr || '').toUpperCase()
            },
            itemDescription: (descVal || '').toUpperCase(),
            itemQty: it.itemQty !== undefined && it.itemQty !== null ? it.itemQty : 0
          };
        }));

        setItems(normalizedItems);
        setOldItems(JSON.parse(JSON.stringify(normalizedItems)));
        setManufacturerID(ipData.manufacturerID);
        setReason(ipData.reason);
        setProjectName(ipData.projectName || {});
        setNote(ipData.note);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    const fetchDataId = async () => {
      try {
        const [res, resItemInfo] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/get-itemPurchase/${id}`),
          axios.get(`${ENDPOINT_URL}/item-Information?summary=true&limit=10000`)
        ]);
        const catalog = Array.isArray(resItemInfo?.data?.itemI) ? resItemInfo.data.itemI : [];
        const rawItems = res.data?.data?.items || [];
        const normalizedOld = await Promise.all(rawItems.map(async (it) => {
          let nameStr = '';
          let idVal = '';
          let descVal = it.itemDescription !== undefined ? it.itemDescription : '';
          if (it.itemName && typeof it.itemName === 'object') {
            nameStr = it.itemName.itemName || it.itemName.name || '';
            idVal = it.itemName._id || '';
          } else if (typeof it.itemName === 'string' && it.itemName.trim() !== '') {
            nameStr = it.itemName;
            idVal = it.itemId || it._id || '';
          }

          if (idVal) {
            const found = catalog.find(x => x._id === idVal);
            if (found) {
              if (!nameStr || nameStr === idVal) nameStr = found.itemName || nameStr;
              if (!descVal && found.itemDescription) descVal = found.itemDescription;
            } else {
              try {
                const singleRes = await axios.get(`${ENDPOINT_URL}/get-item/${idVal}`);
                if (singleRes.data?.data) {
                  if (!nameStr || nameStr === idVal) nameStr = singleRes.data.data.itemName || nameStr;
                  if (!descVal && singleRes.data.data.itemDescription) descVal = singleRes.data.data.itemDescription;
                }
              } catch (e) {}
            }
          } else if (nameStr) {
            const found = catalog.find(x => x._id === nameStr || x.itemName === nameStr);
            if (found) {
              idVal = found._id;
              nameStr = found.itemName;
              if (!descVal && found.itemDescription) descVal = found.itemDescription;
            }
          }

          if (!nameStr && it.newDescription) {
            nameStr = it.newDescription;
          }

          return {
            ...it,
            idRow: it.idRow || v4(),
            itemName: {
              _id: idVal,
              itemName: (nameStr || '').toUpperCase()
            },
            itemDescription: (descVal || '').toUpperCase()
          };
        }));
        setOldItems(normalizedOld);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchDataId()
  }, [id])
  {/** Item Info Start */ }
  const [ItemInformation, setItemInformation] = useState([]);
  useEffect(() => {
    const handleFetch = async () => {
      try {
        const resItem = await axios.get(`${ENDPOINT_URL}/item-Information?summary=true&limit=10000`)
        setItemInformation(Array.isArray(resItem?.data?.itemI) ? [...resItem.data.itemI].reverse() : [])
        if (projectName && projectName._id) {
          const resPurchase = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`)
          setPurchase(resPurchase.data?.data?.filter((row) => row.projectName?._id === projectName._id));
          const resMaintenance = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`)
          setMaintenance(resMaintenance.data?.data?.filter((row) => row._id === projectName._id));
          const resInvoice = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
          setInvoice(resInvoice.data?.data?.filter((row) => row._id === projectName._id));
          const res = await axios.get(`${ENDPOINT_URL}/rate`)
          res.data.data.map((row) => setRate(row.rate))
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    handleFetch()
  }, [projectName])

  // Handle Autocomplete Search
  useEffect(() => {
    const fetchAutocompleteItems = async () => {
      if (autocompleteSearch.length < 2) {
        setAutocompleteOptions(ItemInformation.slice(0, 50));
        return;
      }
      setAutocompleteLoading(true);
      try {
        const res = await axios.get(`${ENDPOINT_URL}/item-shop?page=1&limit=50&search=${encodeURIComponent(autocompleteSearch)}`);
        // Filter out items already in the purchase list
        const searchResults = res.data.items.filter(row => String(row.typeItem || '').toLowerCase() === "goods" || !row.typeItem);
        setAutocompleteOptions(searchResults);
        setAutocompleteLoading(false);
      } catch (error) {
        console.error('Error searching items:', error);
        setAutocompleteLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchAutocompleteItems, 300);
    return () => clearTimeout(timeoutId);
  }, [autocompleteSearch, ItemInformation]);

  const handleReason = (e) => {
    setReason(e.target.value)
    setProjectName(e.target.value === 'Other' ? null : {})
    setDescription("")
  }

  const handleChangeProject = (newValue) => {
    if (!newValue) {
      setProjectName({});
      return;
    }
    const projNum = newValue?.projectNumber !== undefined ? 'P-' + String(newValue.projectNumber).padStart(6, '0') : '';
    const clientName = newValue?.customerName?.customerName || (typeof newValue?.customerName === 'string' ? newValue.customerName : '') || '';
    const pName = newValue?.projectName || newValue?.name || '';
    let formattedName = pName;
    if (projNum) {
      formattedName = clientName ? `${projNum} / ${clientName} - ${pName}` : `${projNum} / ${pName}`;
    } else if (clientName) {
      formattedName = `${clientName} / ${pName}`;
    }
    setProjectName({
      _id: newValue?._id,
      name: formattedName
    });
  };

  const handleChangeService = (newValue) => {
    if (!newValue) {
      setProjectName({});
      return;
    }
    const clientName = newValue?.customerName?.customerName || (typeof newValue?.customerName === 'string' ? newValue.customerName : '') || '';
    const servName = 'M-' + String(newValue?.serviceNumber || '').padStart(6, '0');
    const formattedName = clientName ? `${servName} / ${clientName}` : servName;
    setProjectName({
      _id: newValue?._id,
      name: formattedName
    });
  };

  const handleChangeInvoice = (newValue) => {
    if (!newValue) {
      setProjectName({});
      return;
    }
    const clientName = newValue?.customerName?.customerName || (typeof newValue?.customerName === 'string' ? newValue.customerName : '') || '';
    const invNum = 'INV-' + String(newValue?.invoiceNumber || '').padStart(6, '0');
    const formattedName = clientName ? `${invNum} / ${clientName}` : invNum;
    setProjectName({
      _id: newValue?._id,
      name: formattedName
    });
  };
  const handleChangeItem = (idRow, newValue) => {
    if (!newValue) return;
    const selectedName = newValue.itemName || newValue.name || '';
    setItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: newValue._id,
        itemName: selectedName,
      },
      data: newValue.data,
      contentType: newValue.contentType,
      itemDescription: newValue.itemDescription !== undefined && newValue.itemDescription !== null ? newValue.itemDescription : row.itemDescription
    } : row));
  };
  const handleChangeSupplier = (newValue) => {
    const selectedOptions = supplier.find((option) => option === newValue)
    setManufacturer(selectedOptions?.storeName);
    setManufacturerID(selectedOptions?._id)
  }
  const handleClearCustomer = () => {
    setManufacturer(null)
  }
  const handleChange = (e, idRow) => {
    const { name, value } = e.target;
    setItems(items => items.map(item => {
      if (item.idRow === idRow) {
        const finalVal = (typeof value === 'string' && name !== 'password' && name !== 'email') ? value.toUpperCase() : value;
        const updatedItem = { ...item, [name]: finalVal };
        updatedItem.totalAmountUSD = Math.round((parseFloat(updatedItem.itemQty || 0) * parseFloat(updatedItem.itemRate || 0)) * 100) / 100;
        updatedItem.fcConvertToUsd = updatedItem.Taux && updatedItem.Taux !== 0 ? Math.round((parseFloat(updatedItem.totalAmountFC || 0) / parseFloat(updatedItem.Taux)) * 100) / 100 : 0;
        updatedItem.fcConvertToUsdTotal = Math.round((parseFloat(updatedItem.fcConvertToUsd || 0) + parseFloat(updatedItem.totalAmount || 0)) * 100) / 100;
        return updatedItem;
      }
      item.itemDescription = (item.itemDescription || '').toUpperCase();
      if (item.newDescription && String(item.newDescription).trim() !== '') { item.newDescription = String(item.newDescription).trim().toUpperCase(); } else { delete item.newDescription; }
      return item;
    }));
  }
  const addItem = () => {
    setItems([...items, {
      idRow: v4(),
      itemName: {},
      itemDescription: "",
      itemQty: 0,
      itemRate: 0,
      Taux: rate,
      cost: 0,
      amountFc: 0,
      totalAmountUSD: 0,
      fcConvertToUsd: 0,
      fcConvertToUsdTotal: 0,
      totalAmount: 0,
      totalAmountFC: 0,
      data: null,
      contentType: null,
    }]);
  }
  const addItemRow = (i) => {
    const newItem = {
      idRow: v4(),
      itemName: {},
      itemDescription: "",
      itemQty: 0,
      itemRate: 0,
      Taux: rate,
      cost: 0,
      amountFc: 0,
      totalAmountUSD: 0,
      fcConvertToUsd: 0,
      fcConvertToUsdTotal: 0,
      totalAmount: 0,
      totalAmountFC: 0,
      data: null,
      contentType: null,
    }
    const update = [...items];
    update.splice(i + 1, 0, newItem);
    setItems(update)
  }
  const handleShowAutocomplete = (idRow) => {
    setItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: null,
        itemName: ""
      },
      newDescription: undefined,
      itemDescription: "",
      itemQty: 0,
      itemRate: 0,
      Taux: rate,
      cost: 0,
      amountFc: 0,
      totalAmountUSD: 0,
      fcConvertToUsd: 0,
      fcConvertToUsdTotal: 0,
      totalAmount: 0,
      totalAmountFC: 0
    } : row))
  }
  const deleteItem = idRow => {
    setItems(items => items.filter((Item) => Item.idRow !== idRow));
  };
  const filterItemInformation = ItemInformation.filter(option => !items.find((row) => option._id === row.itemName?._id && (String(option.typeItem || '').toLowerCase() === "goods" || !option.typeItem)))
  const [openAutocomplete1, setOpenAutocomplete1] = useState(false);

  const handleOpenOpenAutocomplete1 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete1(true);
  };
  const handleCloseOpenAutocomplete1 = () => {
    setOpenAutocomplete1(false);
  };
  const handleCreateCustomer = (newCustomer) => {
    setSupplier([newCustomer, ...supplier])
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
  useEffect(() => {
    const result0 = items.reduce((sum, row) => sum + parseFloat(row.fcConvertToUsdTotal || 0), 0)
    setTotalUSD(result0.toFixed(2))
    const result1 = items.reduce((sum, row) => sum + parseFloat(row.totalAmount || 0), 0)
    setTotal(result1.toFixed(2))
    const result2 = items.reduce((sum, row) => sum + parseFloat(row.totalAmountFC || 0), 0)
    setTotalFC(result2.toFixed(2))
  }, [items])
  {/** Item Info End */ }
  {/** Update purchase start */ }
  const difference = [];
  const sumToAdd = [];
  const newArrayAdd = [];
  const deletedArray = [];
  oldItems.map((row) => {
    const newItem = items.find((row1) => row1.idRow === row.idRow)

    if (newItem && parseFloat(row.itemQty) > parseFloat(newItem.itemQty)) {
      const diff = parseFloat(row.itemQty) - parseFloat(newItem.itemQty)
      difference.push({
        id: row.idRow,
        idItems: row.itemName?._id,
        qty: diff
      })
    } else if (newItem && parseFloat(newItem.itemQty) > parseFloat(row.itemQty)) {
      const diff = parseFloat(newItem.itemQty) - parseFloat(row.itemQty)
      sumToAdd.push({
        id: row.idRow,
        idItems: row.itemName?._id,
        qty: diff
      })
    }
  })
  items.forEach(row => {
    if (!oldItems.find(row1 => row1.idRow === row.idRow)) {
      newArrayAdd.push({
        id: row.idRow,
        idItems: row.itemName?._id,
        qty: row.itemQty
      })
    }
  })
  oldItems.forEach(row => {
    if (!items.find(row1 => row1.idRow === row.idRow)) {
      deletedArray.push({
        id: row.idRow,
        idItems: row.itemName?._id,
        qty: row.itemQty
      })
    }
  })
  const updatePurchaseArray = purchase.map((row) => {
    // 1. Update existing items
    const updatedExistingItems = row.items.map((Item) => {
      const additionItem = sumToAdd.find((add) => Item.idRow === add.id)
      const differenceItem = difference.find((diff) => Item.idRow === diff.id)
      const addNewItem = newArrayAdd.find((Item2) => Item.idRow === Item2.id)
      const diffDeleteItem = deletedArray.find((diff) => Item.idRow === diff.id)
      const RelatedItem = items.find((Item2) => Item2.idRow === Item.idRow)
      const itemCost = RelatedItem && RelatedItem.itemRate !== 0 ? RelatedItem.itemRate : Item.itemCost
      let itemToUpdate = { ...Item, itemCost }
      
      if (additionItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) + parseFloat(additionItem.qty)
      }
      if (differenceItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) - parseFloat(differenceItem.qty)
      }
      if (addNewItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) + parseFloat(addNewItem.qty)
      }
      if (diffDeleteItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) - parseFloat(diffDeleteItem.qty)
      }
      itemToUpdate.totalGenerale = itemToUpdate.itemCost * itemToUpdate.itemBuy;
      return itemToUpdate
    })

    // 2. Add truly new items (those in newArrayAdd but NOT in row.items)
    const trulyNewItems = items.filter(ipItem => 
        !oldItems.find(old => old.idRow === ipItem.idRow) && // It's new to this IP
        !row.items.find(pItem => pItem.idRow === ipItem.idRow) // AND it's new to the linked purchase
    ).map(newItem => ({
        idRow: newItem.idRow,
        itemName: newItem.itemName,
        itemDescription: newItem.itemDescription,
        itemQty: newItem.itemQty, // Set requirement to bought qty for new items
        itemBuy: newItem.itemQty,
        itemCost: newItem.itemRate,
        totalGenerale: newItem.itemRate * newItem.itemQty
    }));

    const finalItems = [...updatedExistingItems, ...trulyNewItems];
    const purchaseAmount2 = finalItems.reduce((sum, row) => sum + (row.totalGenerale || 0), 0)
    
    return {
      id: row._id,
      items: finalItems,
      purchaseAmount2: purchaseAmount2
    }
  })
  const updateMaintenanceArray = maintenance.map((row) => {
    // 1. Update existing items
    const updatedExistingItems = row.items.map((Item) => {
      const additionItem = sumToAdd.find((add) => Item.idRow === add.id)
      const differenceItem = difference.find((diff) => Item.idRow === diff.id)
      const addNewItem = newArrayAdd.find((Item2) => Item.idRow === Item2.id)
      const diffDeleteItem = deletedArray.find((diff) => Item.idRow === diff.id)
      const RelatedItem = items.find((Item2) => Item2.idRow === Item.idRow)
      const itemCost = RelatedItem && RelatedItem.itemRate !== 0 ? RelatedItem.itemRate : Item.itemCost
      let itemToUpdate = { ...Item, itemCost }

      if (additionItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) + parseFloat(additionItem.qty)
      }
      if (differenceItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) - parseFloat(differenceItem.qty)
      }
      if (addNewItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) + parseFloat(addNewItem.qty)
      }
      if (diffDeleteItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) - parseFloat(diffDeleteItem.qty)
      }
      itemToUpdate.totalGenerale = itemToUpdate.itemCost * itemToUpdate.itemBuy;
      return itemToUpdate
    })

    // 2. Add truly new items
    const trulyNewItems = items.filter(ipItem => 
        !oldItems.find(old => old.idRow === ipItem.idRow) &&
        !row.items.find(pItem => pItem.idRow === ipItem.idRow)
    ).map(newItem => ({
        idRow: newItem.idRow,
        itemName: newItem.itemName,
        itemDescription: newItem.itemDescription,
        itemQty: newItem.itemQty,
        itemBuy: newItem.itemQty,
        itemCost: newItem.itemRate,
        totalGenerale: newItem.itemRate * newItem.itemQty
    }));

    const finalItems = [...updatedExistingItems, ...trulyNewItems];
    
    return {
      id: row._id,
      items: finalItems
    }
  })
  const updateInvoiceArray = invoice.map((row) => {
    // 1. Update existing items
    const updatedExistingItems = row.items.map((Item) => {
      const additionItem = sumToAdd.find((add) => Item.idRow === add.id)
      const differenceItem = difference.find((diff) => Item.idRow === diff.id)
      const addNewItem = newArrayAdd.find((Item2) => Item.idRow === Item2.id)
      const diffDeleteItem = deletedArray.find((diff) => Item.idRow === diff.id)
      const RelatedItem = items.find((Item2) => Item2.idRow === Item.idRow)
      const itemCost = RelatedItem && RelatedItem.itemRate !== 0 ? RelatedItem.itemRate : Item.itemCost
      let itemToUpdate = { ...Item, itemCost }

      if (additionItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) + parseFloat(additionItem.qty)
      }
      if (differenceItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) - parseFloat(differenceItem.qty)
      }
      if (addNewItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) + parseFloat(addNewItem.qty)
      }
      if (diffDeleteItem) {
        itemToUpdate.itemBuy = parseFloat(itemToUpdate.itemBuy) - parseFloat(diffDeleteItem.qty)
      }
      itemToUpdate.totalGenerale = itemToUpdate.itemCost * itemToUpdate.itemBuy;
      return itemToUpdate
    })

    // 2. Add truly new items
    const trulyNewItems = items.filter(ipItem => 
        !oldItems.find(old => old.idRow === ipItem.idRow) &&
        !row.items.find(pItem => pItem.idRow === ipItem.idRow)
    ).map(newItem => ({
        idRow: newItem.idRow,
        itemName: newItem.itemName,
        itemDescription: newItem.itemDescription,
        itemQty: newItem.itemQty,
        itemBuy: newItem.itemQty,
        itemCost: newItem.itemRate,
        totalGenerale: newItem.itemRate * newItem.itemQty
    }));

    const finalItems = [...updatedExistingItems, ...trulyNewItems];

    return {
      id: row._id,
      items: finalItems
    }
  })
  const handleUpdatePurchase = async () => {
    try {
      if (reason === 'Project' && projectName?._id) {
        // Fetch fresh project/purchase state
        const res = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`);
        const targetPurchase = res.data?.data?.find(row => row.projectName?._id === projectName._id);
        
        if (targetPurchase) {
          // Calculate updated items using the fresh targetPurchase data
          const updatedItems = targetPurchase.items.map((Item) => {
            const additionItem = sumToAdd.find((add) => Item.idRow === add.id);
            const differenceItem = difference.find((diff) => Item.idRow === diff.id);
            const addNewItem = newArrayAdd.find((Item2) => Item.idRow === Item2.id);
            const diffDeleteItem = deletedArray.find((diff) => Item.idRow === diff.id);
            const RelatedItem = items.find((Item2) => Item2.idRow === Item.idRow);
            const itemCost = RelatedItem && RelatedItem.itemRate !== 0 ? RelatedItem.itemRate : Item.itemCost;
            let itemToUpdate = { ...Item, itemCost };
            
            if (additionItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) + parseFloat(additionItem.qty);
            if (differenceItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) - parseFloat(differenceItem.qty);
            if (addNewItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) + parseFloat(addNewItem.qty);
            if (diffDeleteItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) - parseFloat(diffDeleteItem.qty);
            
            itemToUpdate.totalGenerale = (itemToUpdate.itemCost || 0) * (itemToUpdate.itemBuy || 0);
            return itemToUpdate;
          });

          const trulyNewItems = items.filter(ipItem => 
            !oldItems.find(old => old.idRow === ipItem.idRow) && 
            !targetPurchase.items.find(pItem => pItem.idRow === ipItem.idRow)
          ).map(newItem => ({
            idRow: newItem.idRow,
            itemName: newItem.itemName,
            itemDescription: newItem.itemDescription,
            itemQty: newItem.itemQty,
            itemBuy: newItem.itemQty,
            itemCost: newItem.itemRate,
            totalGenerale: (newItem.itemRate || 0) * (newItem.itemQty || 0)
          }));

          const finalItems = [...updatedItems, ...trulyNewItems];
          const purchaseAmount2 = finalItems.reduce((sum, row) => sum + (row.totalGenerale || 0), 0);

          await axios.put(`${ENDPOINT_URL}/update-purchase/${targetPurchase._id}`, {
            items: finalItems,
            purchaseAmount2
          });
        }
      } else if (reason === 'Maintenance' && projectName?._id) {
        const res = await axios.get(`${ENDPOINT_URL}/get-maintenance/${projectName._id}`);
        const targetMaintenance = res.data.data;
        
        if (targetMaintenance) {
          const updatedItems = targetMaintenance.items.map((Item) => {
            const additionItem = sumToAdd.find((add) => Item.idRow === add.id);
            const differenceItem = difference.find((diff) => Item.idRow === diff.id);
            const addNewItem = newArrayAdd.find((Item2) => Item.idRow === Item2.id);
            const diffDeleteItem = deletedArray.find((diff) => Item.idRow === diff.id);
            const RelatedItem = items.find((Item2) => Item2.idRow === Item.idRow);
            const itemCost = RelatedItem && RelatedItem.itemRate !== 0 ? RelatedItem.itemRate : Item.itemCost;
            let itemToUpdate = { ...Item, itemCost };

            if (additionItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) + parseFloat(additionItem.qty);
            if (differenceItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) - parseFloat(differenceItem.qty);
            if (addNewItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) + parseFloat(addNewItem.qty);
            if (diffDeleteItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) - parseFloat(diffDeleteItem.qty);
            
            itemToUpdate.totalGenerale = (itemToUpdate.itemCost || 0) * (itemToUpdate.itemBuy || 0);
            return itemToUpdate;
          });

          const trulyNewItems = items.filter(ipItem => 
            !oldItems.find(old => old.idRow === ipItem.idRow) &&
            !targetMaintenance.items.find(pItem => pItem.idRow === ipItem.idRow)
          ).map(newItem => ({
            idRow: newItem.idRow,
            itemName: newItem.itemName,
            itemDescription: newItem.itemDescription,
            itemQty: newItem.itemQty,
            itemBuy: newItem.itemQty,
            itemCost: newItem.itemRate,
            totalGenerale: (newItem.itemRate || 0) * (newItem.itemQty || 0)
          }));

          const finalItems = [...updatedItems, ...trulyNewItems];
          await axios.put(`${ENDPOINT_URL}/update-maintenance/${targetMaintenance._id}`, { items: finalItems });
        }
      } else if (reason === 'Invoice' && projectName?._id) {
        const res = await axios.get(`${ENDPOINT_URL}/get-invoice/${projectName._id}`);
        const targetInvoice = res.data.data;
        
        if (targetInvoice) {
          const updatedItems = targetInvoice.items.map((Item) => {
            const additionItem = sumToAdd.find((add) => Item.idRow === add.id);
            const differenceItem = difference.find((diff) => Item.idRow === diff.id);
            const addNewItem = newArrayAdd.find((Item2) => Item.idRow === Item2.id);
            const diffDeleteItem = deletedArray.find((diff) => Item.idRow === diff.id);
            const RelatedItem = items.find((Item2) => Item2.idRow === Item.idRow);
            const itemCost = RelatedItem && RelatedItem.itemRate !== 0 ? RelatedItem.itemRate : Item.itemCost;
            let itemToUpdate = { ...Item, itemCost };

            if (additionItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) + parseFloat(additionItem.qty);
            if (differenceItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) - parseFloat(differenceItem.qty);
            if (addNewItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) + parseFloat(addNewItem.qty);
            if (diffDeleteItem) itemToUpdate.itemBuy = (parseFloat(itemToUpdate.itemBuy) || 0) - parseFloat(diffDeleteItem.qty);
            
            itemToUpdate.totalGenerale = (itemToUpdate.itemCost || 0) * (itemToUpdate.itemBuy || 0);
            return itemToUpdate;
          });

          const trulyNewItems = items.filter(ipItem => 
            !oldItems.find(old => old.idRow === ipItem.idRow) &&
            !targetInvoice.items.find(pItem => pItem.idRow === ipItem.idRow)
          ).map(newItem => ({
            idRow: newItem.idRow,
            itemName: newItem.itemName,
            itemDescription: newItem.itemDescription,
            itemQty: newItem.itemQty,
            itemBuy: newItem.itemQty,
            itemCost: newItem.itemRate,
            totalGenerale: (newItem.itemRate || 0) * (newItem.itemQty || 0)
          }));

          const finalItems = [...updatedItems, ...trulyNewItems];
          await axios.put(`${ENDPOINT_URL}/update-invoice/${targetInvoice._id}`, { items: finalItems });
        }
      }
      
      // Rule 159: Stock recalculation is handled atomically by server-side stockUtils.js hooks
      // (calling client-side PUT /update-item/:id raced hooks and overwrote stock).
      handleOpenUpdate();
    } catch (error) {
      console.error('Error in handleUpdatePurchase:', error);
      handleError();
    }
  }
  {/** Update purchase end */ }
  {/** update Item Qty Start */ }
  const handleUpdateQty = async () => {
    // FIX: Added optional chaining and filters to ignore items without valid IDs (Reason: Other)
    if (difference && difference.length > 0) {
      const initialStateId = {}
      const QtyUpdate = {}
      //Get ItemName Id - Only process if idItems exists
      difference.filter((Item) => Item.idItems).forEach((Item, index) => {
        initialStateId[`item${index + 1}`] = { ids: Item.idItems, itemDbQty: parseFloat(Item.qty) }
      })

      if (Object.keys(initialStateId).length > 0) {
        // Get Value
        const getRequestId = Object.values(initialStateId).map(({ ids }) => {
          return axios.get(`${ENDPOINT_URL}/get-item/${ids}`);
        })
        try {
          const res = await Promise.all(getRequestId);
          res.forEach((resp, index) => {
            if (resp.data && resp.data.data) {
              QtyUpdate[`itemDb${index + 1}`] =
              {
                ids: resp.data.data._id,
                data: {
                  itemQuantity: resp.data.data.itemQuantity - initialStateId[`item${index + 1}`].itemDbQty
                }
              }
            }
          })
        } catch (error) {
          console.log('An error as occur in difference update');
        };
        // Update Value 
        const updateRequest = Object.values(QtyUpdate).map(({ ids, data }) => {
          return axios.put(`${ENDPOINT_URL}/update-item/${ids}`, data)
        })
        try {
          await Promise.all(updateRequest);
        } catch (error) {
          console.log('An error as occur');
        }
      }
    }

    if (sumToAdd && sumToAdd.length > 0) {
      const initialStateId = {}
      const QtyUpdate = {}
      //Get ItemName Id
      sumToAdd.filter((Item) => Item.idItems).forEach((Item, index) => {
        initialStateId[`item${index + 1}`] = { ids: Item.idItems, itemDbQty: parseFloat(Item.qty) }
      })

      if (Object.keys(initialStateId).length > 0) {
        const getRequestId = Object.values(initialStateId).map(({ ids }) => {
          return axios.get(`${ENDPOINT_URL}/get-item/${ids}`);
        })
        try {
          const res = await Promise.all(getRequestId);
          res.forEach((resp, index) => {
            if (resp.data && resp.data.data) {
              QtyUpdate[`itemDb${index + 1}`] =
              {
                ids: resp.data.data._id,
                data: {
                  itemQuantity: resp.data.data.itemQuantity + initialStateId[`item${index + 1}`].itemDbQty
                }
              }
            }
          })
        } catch (error) {
          console.log('An error as occur in sumToAdd update');
        };
        const updateRequest = Object.values(QtyUpdate).map(({ ids, data }) => {
          return axios.put(`${ENDPOINT_URL}/update-item/${ids}`, data)
        })
        try {
          await Promise.all(updateRequest);
        } catch (error) {
          console.log('An error as occur');
        }
      }
    }

    if (newArrayAdd && newArrayAdd.length > 0) {
      const initialStateId = {}
      const QtyUpdate = {}
      newArrayAdd.filter((Item) => Item.idItems).forEach((Item, index) => {
        initialStateId[`item${index + 1}`] = { ids: Item.idItems, itemDbQty: parseFloat(Item.qty) }
      })

      if (Object.keys(initialStateId).length > 0) {
        const getRequestId = Object.values(initialStateId).map(({ ids }) => {
          return axios.get(`${ENDPOINT_URL}/get-item/${ids}`);
        })
        try {
          const res = await Promise.all(getRequestId);
          res.forEach((resp, index) => {
            if (resp.data && resp.data.data) {
              QtyUpdate[`itemDb${index + 1}`] =
              {
                ids: resp.data.data._id,
                data: {
                  itemQuantity: resp.data.data.itemQuantity + initialStateId[`item${index + 1}`].itemDbQty
                }
              }
            }
          })
        } catch (error) {
          console.log('An error as occur in newArrayAdd update');
        };
        const updateRequest = Object.values(QtyUpdate).map(({ ids, data }) => {
          return axios.put(`${ENDPOINT_URL}/update-item/${ids}`, data)
        })
        try {
          await Promise.all(updateRequest);
        } catch (error) {
          console.log('An error as occur');
        }
      }
    }

    if (deletedArray && deletedArray.length > 0) {
      const initialStateId = {}
      const QtyUpdate = {}
      deletedArray.filter((Item) => Item.idItems).forEach((Item, index) => {
        initialStateId[`item${index + 1}`] = { ids: Item.idItems, itemDbQty: parseFloat(Item.qty) }
      })

      if (Object.keys(initialStateId).length > 0) {
        const getRequestId = Object.values(initialStateId).map(({ ids }) => {
          return axios.get(`${ENDPOINT_URL}/get-item/${ids}`);
        })
        try {
          const res = await Promise.all(getRequestId);
          res.forEach((resp, index) => {
            if (resp.data && resp.data.data) {
              QtyUpdate[`itemDb${index + 1}`] =
              {
                ids: resp.data.data._id,
                data: {
                  itemQuantity: resp.data.data.itemQuantity - initialStateId[`item${index + 1}`].itemDbQty
                }
              }
            }
          })
        } catch (error) {
          console.log('An error as occur in deletedArray update');
        };
        const updateRequest = Object.values(QtyUpdate).map(({ ids, data }) => {
          return axios.put(`${ENDPOINT_URL}/update-item/${ids}`, data)
        })
        try {
          await Promise.all(updateRequest);
        } catch (error) {
          console.log('An error as occur');
        }
      }
    }
  }
  {/** update Item Qty End */ }
  {/** loading Start */ }
  const [open2, setOpen2] = useState(false);

  const handleOpenUpdateReason = (e) => {
    e.preventDefault()
    setOpen2(true);
  };
  const handleCloseUpdateReason = () => {
    setOpen2(false);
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
    if (window.opener && window.history.length <= 1) {
      window.close();
      return;
    }
    if (window.history.length > 1 && window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/ItemPurchaseAdmin');
    }
  };
  const handleCloseUpdate = () => {
    setLoadingOpenModalUpdate(false);
  };
  const handleCloseError = () => {
    setErrorOpenModal(false);
  };
  const handleDecision = (decision) => {
    setLoadingOpenModal(false);
    if (decision === 'previous') {
      if (window.opener && window.history.length <= 1) {
        window.close();
        return;
      }
      if (window.history.length > 1 && window.history.state && window.history.state.idx > 0) {
        navigate(-1);
      } else {
        navigate('/ItemPurchaseAdmin');
      }
    } else if (decision === 'stay') {
      setLoadingOpenModal(false);
    }
  };
  {/** loading End */ }
  const [hideBack, setHideBack] = useState('');
  const handleCreateComment = async () => {
    const data = {
      idInfo: id,
      person: user.data.userName + ' Modify ITEM PURCHASE ' + ' IP-' + String(itemPurchaseNumber).padStart(6, '0'),
      reason: reason2,
      dateNotification: new Date()
    };
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification/`, data)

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
  const getItemDisplayName = (it) => {
    if (!it) return '';
    if (it.itemName && typeof it.itemName === 'object') {
      if (it.itemName.itemName && it.itemName.itemName.trim() !== '') return it.itemName.itemName.trim();
      if (it.itemName.name && it.itemName.name.trim() !== '') return it.itemName.name.trim();
      if (it.itemName._id) {
        const found = (ItemInformation || []).find(x => x._id === it.itemName._id) || (autocompleteOptions || []).find(x => x._id === it.itemName._id);
        if (found && found.itemName) return found.itemName.trim();
      }
    }
    if (typeof it.itemName === 'string' && it.itemName.trim() !== '') {
      const found = (ItemInformation || []).find(x => x._id === it.itemName || x.itemName === it.itemName) || (autocompleteOptions || []).find(x => x._id === it.itemName || x.itemName === it.itemName);
      if (found && found.itemName) return found.itemName.trim();
      return it.itemName.trim();
    }
    if (it._id) {
      const found = (ItemInformation || []).find(x => x._id === it._id);
      if (found && found.itemName) return found.itemName.trim();
    }
    return '';
  };

  const itemMasterById = useMemo(() => {
    const map = new Map();
    (ItemInformation || []).forEach(it => { if (it && it._id) map.set(String(it._id), it); });
    (autocompleteOptions || []).forEach(it => { if (it && it._id && !map.has(String(it._id))) map.set(String(it._id), it); });
    return map;
  }, [ItemInformation, autocompleteOptions]);

  const getLinePriceGuard = (line) => {
    const rawId = line?.itemName && typeof line.itemName === 'object' ? line.itemName._id : '';
    const masterItem = rawId ? itemMasterById.get(String(rawId)) : null;
    return evaluatePurchaseLinePriceGuard(line, masterItem);
  };

  const handleNewSellingPriceChange = (idRow, val) => {
    setItems(prev => prev.map(it => it.idRow === idRow ? { ...it, newSellingPrice: val } : it));
  };

  const blockedPriceViolations = useMemo(() => {
    return (items || [])
      .map(line => ({ idRow: line.idRow, ...getLinePriceGuard(line) }))
      .filter(pg => pg.guarded && pg.blocked);
  }, [items, itemMasterById]);

  const renderPriceGuardControls = (Item, pg) => {
    if (!pg || !pg.guarded) return null;
    if (pg.blocked) {
      return (
        <Box sx={{ mt: 0.75, p: 0.75, borderRadius: 1, backgroundColor: '#fee2e2', border: '1px solid #ef4444', maxWidth: 220 }}>
          <Typography variant="caption" sx={{ color: '#b91c1c', fontWeight: 700, display: 'block', lineHeight: 1.25 }}>
            {pg.message}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', mt: 0.75 }}>
            <TextField
              size="small"
              type="number"
              inputProps={{ step: '0.01', min: 0 }}
              label="New Selling Price ($)"
              value={Item.newSellingPrice !== undefined ? Item.newSellingPrice : ''}
              onChange={(e) => handleNewSellingPriceChange(Item.idRow, e.target.value)}
              sx={{ width: 125, backgroundColor: 'white', '& .MuiInputBase-input': { fontSize: '0.78rem', py: 0.6 } }}
            />
            {pg.suggestedSellingPrice > 0 && (
              <Button
                type="button"
                size="small"
                variant="contained"
                color="error"
                onClick={() => handleNewSellingPriceChange(Item.idRow, String(pg.suggestedSellingPrice))}
                sx={{ minWidth: 'auto', px: 0.75, py: 0.5, fontSize: '0.68rem', textTransform: 'none', whiteSpace: 'nowrap' }}
              >
                Set ${pg.suggestedSellingPrice.toFixed(2)}
              </Button>
            )}
          </Box>
        </Box>
      );
    }
    return (
      <Box sx={{ mt: 0.5, display: 'flex', flexDirection: 'column', gap: 0.5, maxWidth: 210 }}>
        {pg.hasValidNewSelling && (
          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
            <TextField
              size="small"
              type="number"
              inputProps={{ step: '0.01', min: 0 }}
              label="New Selling Price ($)"
              value={Item.newSellingPrice !== undefined ? Item.newSellingPrice : ''}
              onChange={(e) => handleNewSellingPriceChange(Item.idRow, e.target.value)}
              sx={{ width: 130, backgroundColor: '#f0fdf4', '& .MuiInputBase-input': { fontSize: '0.78rem', py: 0.5 } }}
            />
            <Chip size="small" label={`Sell $${pg.newSellingPrice.toFixed(2)}`} color="success" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }} />
          </Box>
        )}
        {pg.lowMargin && (
          <Chip
            size="small"
            label={pg.message}
            sx={{ backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b', fontWeight: 700, fontSize: '0.7rem', height: 22, width: 'fit-content' }}
          />
        )}
      </Box>
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (blockedPriceViolations.length > 0) return;
    const itemsWithoutData = items.map(({ data, contentType, _id, ...rest }) => {
      const item = { ...rest };
      if (_id && _id !== '') {
        item._id = _id;
      }
      let nameStr = '';
      let idVal = '';
      if (item.itemName && typeof item.itemName === 'object') {
        nameStr = item.itemName.itemName || item.itemName.name || '';
        idVal = item.itemName._id || '';
      } else if (typeof item.itemName === 'string' && item.itemName.trim() !== '') {
        nameStr = item.itemName;
        idVal = item.itemId || item._id || '';
      }

      if (idVal && (!nameStr || nameStr.trim() === '' || nameStr === idVal)) {
        const found = (ItemInformation || []).find(x => x._id === idVal) || (autocompleteOptions || []).find(x => x._id === idVal);
        if (found && found.itemName) nameStr = found.itemName;
      }
      if (!nameStr && item.newDescription) {
        nameStr = item.newDescription;
      }

      item.itemName = {
        _id: idVal,
        itemName: (nameStr || '').toUpperCase()
      };
      item.itemDescription = (item.itemDescription || '').toUpperCase();
      if (item.newDescription && String(item.newDescription).trim() !== '') { item.newDescription = String(item.newDescription).trim().toUpperCase(); } else { delete item.newDescription; }
      return item;
    });
    const cleanedProjectName = (reason === 'Other' || !projectName || Object.keys(projectName).length === 0 || (!projectName._id && !projectName.name && !projectName.projectName))
      ? null
      : projectName;
    const data = {
      itemPurchaseDate,
      itemPurchaseNumber,
      manufacturer, note,
      manufacturerNumber, manufacturerID,
      description, total, totalUSD, totalFC, items: itemsWithoutData, reason,
      projectName: cleanedProjectName
    };
    try {
      const res = await axios.put(`${ENDPOINT_URL}/update-itemPurchase/${id}`, data, lockConfig)
      if (res) {
        invalidateCache('/item');
        invalidateCache('/itemPurchase');
        // Open Loading View
        //Update Item Qty
        //handleUpdateQty();
        await handleUpdatePurchase()
        handleCreateComment();
        handleOpen();
        handleQty()
      } else {
        console.log('An Error as Occur');
      }
    } catch (error) {
      if (error) {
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
  const newArray2 = search2 !== '' ? items.filter((Item) => {
    const dName = getItemDisplayName(Item);
    const desc = Item.itemDescription || '';
    const newDesc = Item.newDescription || '';
    const s = search2.toLowerCase();
    return dName.toLowerCase().includes(s) || desc.toLowerCase().includes(s) || newDesc.toLowerCase().includes(s);
  }) : items

  const tableRows = reason === 'Project' || reason === 'Maintenance' || reason === 'Invoice' ? newArray2.map((Item, i) => {
    const displayName = getItemDisplayName(Item);
    const pg = getLinePriceGuard(Item);
    return (
      <tr key={Item.idRow} style={{ backgroundColor: pg.blocked ? '#fef2f2' : pg.lowMargin ? '#fffbeb' : undefined }}>
        <td ><DragIndicatorRounded /></td>
        <td  >
          {
            displayName ? (
              (
                <Box sx={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                  <ItemThumbnail
                    itemId={Item.itemName?._id}
                    initialData={Item.data}
                    initialType={Item.contentType}
                  />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <Typography sx={{ fontSize: '20px', fontWeight: 'bold' }}>{displayName}</Typography>
                    <TextField
                      name='itemDescription' id='itemDescription'
                      value={Item.itemDescription || ''}
                      multiline
                      placeholder='Description'
                      rows={3}
                      onChange={(e) => handleChange(e, Item.idRow)}
                      size="small"
                      disabled={user.data.role === 'User'}
                      sx={{ width: '300px', backgroundColor: 'white', fontSize: 12 }}
                    />
                    </Box>
                    <Box>
                      <BlackTooltip title="Clear" placement='top'>
                        <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                          <RemoveCircleOutline style={{ color: '#202a5a' }} />
                        </IconButton>
                      </BlackTooltip>
                    </Box>
                  </Box>)
            ) : (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Autocomplete
                  disableClearable
                  options={availableAutocompleteOptions}
                  getOptionLabel={(option) => (option.itemName || "") + (option.itemBrand ? '/' + option.itemBrand : "")}
                  renderOption={(props, option) => (<Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>{option.itemName + (option.itemBrand ? '/' + option.itemBrand : "")}</Box>)}
                  renderInput={(params) =>
                    <TextField multiline
                      rows={4} {...params} required
                      placeholder="Search Item..."
                    />}
                  loading={autocompleteLoading}
                  onChange={(e, newValue) => {
                    handleChangeItem(Item.idRow, newValue);
                    setAutocompleteSearch('');
                  }}
                  size="small"
                  onInputChange={(event, newInputValue) => {
                    setAutocompleteSearch(newInputValue);
                  }}
                  filterOptions={(x) => x}
                  PaperComponent={AutocompletePaper_1}
                  sx={{ width: '300px', backgroundColor: 'white' }}
                />
              </div>
            )
          }
        </td>
        <td>
          <TextField
            required
            name='itemQty' id='itemQty'
            label='Qty'
            value={Item.itemQty}
            onChange={(e) => handleChange(e, Item.idRow)}
            size="small"
            sx={{ width: '100px', backgroundColor: 'white' }}
          />

        </td>
        <td >
          <TextField
            required
            name='itemRate' id='itemRate'
            label='Price$'
            value={Item.itemRate}
            error={pg.blocked}
            helperText={'Purchase Cost: $' + Item.cost}
            onChange={(e) => handleChange(e, Item.idRow)}
            size="small"
            sx={{ width: '100px', backgroundColor: 'white', marginTop: '22px' }}
          />
          {renderPriceGuardControls(Item, pg)}
        </td>
        <td style={{ textAlign: 'center' }}>
          <span style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>

            <TextField
              required
              name='totalAmountFC' id='totalAmountFC'
              value={Item.totalAmountFC !== undefined ? Item.totalAmountFC : 0}
              label='FC'
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='Taux' id='Taux'
              value={Item.Taux !== undefined ? Item.Taux : 0}
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='totalAmount' id='totalAmount'
              value={Item.totalAmount !== undefined ? Item.totalAmount : 0}
              label='$'
              size="small"
              onChange={(e) => handleChange(e, Item.idRow)}
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
          </span>
          <span>Total Cost USD: {Item.totalAmountUSD !== undefined ? Item.totalAmountUSD.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</span>
        </td>
        <td id='amountTotalInvoice'>{Item.fcConvertToUsdTotal !== undefined ? Item.fcConvertToUsdTotal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
      </tr>
    )
  }) : null

  const tableRows2 = newArray2.map((Item, i) => {
    const displayName = getItemDisplayName(Item);
    const pg = getLinePriceGuard(Item);
    return (
      <tr key={Item.idRow} style={{ backgroundColor: pg.blocked ? '#fef2f2' : pg.lowMargin ? '#fffbeb' : undefined }}>
        <td ><DragIndicatorRounded /></td>
        <td  >
          {
            displayName ? (
              (
                <Box sx={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                  <ItemThumbnail
                    itemId={Item.itemName?._id}
                    initialData={Item.data}
                    initialType={Item.contentType}
                  />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <Typography sx={{ fontSize: '20px', fontWeight: 'bold' }}>
                      {displayName}
                    </Typography>
                    <TextField
                      name='itemDescription' id='itemDescription'
                      value={Item.itemDescription || ''}
                      multiline
                      placeholder='Description'
                      rows={3}
                      onChange={(e) => handleChange(e, Item.idRow)}
                      size="small"
                      disabled={user.data.role === 'User'}
                      sx={{ width: '300px', backgroundColor: 'white', fontSize: 12 }}
                    />
                  </Box>
                  <Box>
                    <BlackTooltip title="Clear" placement='top'>
                      <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                        <RemoveCircleOutline style={{ color: '#202a5a' }} />
                      </IconButton>
                    </BlackTooltip>
                  </Box>
                </Box>)
            ) : (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Autocomplete
                  disableClearable
                  options={availableAutocompleteOptions}
                  getOptionLabel={(option) => (option.itemName || "") + (option.itemBrand ? '/' + option.itemBrand : "")}
                  renderOption={(props, option) => (<Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>{option.itemName + (option.itemBrand ? '/' + option.itemBrand : "")}</Box>)}
                  renderInput={(params) =>
                    <TextField multiline
                      rows={4} {...params} required
                      placeholder="Search Item..."
                    />}
                  loading={autocompleteLoading}
                  onChange={(e, newValue) => {
                    handleChangeItem(Item.idRow, newValue);
                    setAutocompleteSearch('');
                  }}
                  size="small"
                  onInputChange={(event, newInputValue) => {
                    setAutocompleteSearch(newInputValue);
                  }}
                  filterOptions={(x) => x}
                  PaperComponent={AutocompletePaper_1}
                  sx={{ width: '300px', backgroundColor: 'white' }}
                />
              </div>
            )
          }
        </td>
        <td>
          <TextField
            name='itemQty' id='itemQty'
            label='Qty'
            value={Item.itemQty}
            onChange={(e) => handleChange(e, Item.idRow)}
            size="small"
            sx={{ width: '100px', backgroundColor: 'white' }}
          />

        </td>
        <td >
          <TextField
            required
            name='itemRate' id='itemRate'
            label='Price$'
            value={Item.itemRate}
            error={pg.blocked}
            helperText={'Purchase Cost: $' + Item.cost}
            onChange={(e) => handleChange(e, Item.idRow)}
            size="small"
            sx={{ width: '100px', backgroundColor: 'white', marginTop: '22px' }}
          />
          {renderPriceGuardControls(Item, pg)}
        </td>
        <td style={{ textAlign: 'center' }}>
          <span style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>

            <TextField
              required
              name='totalAmountFC' id='totalAmountFC'
              value={Item.totalAmountFC !== undefined ? Item.totalAmountFC : 0}
              label='FC'
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='Taux' id='Taux'
              value={Item.Taux !== undefined ? Item.Taux : 0}
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='totalAmount' id='totalAmount'
              value={Item.totalAmount !== undefined ? Item.totalAmount : 0}
              label='$'
              size="small"
              onChange={(e) => handleChange(e, Item.idRow)}
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
          </span>
          <span>Total Cost USD: {Item.totalAmountUSD != null ? Item.totalAmountUSD.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</span>
        </td>
        <td id='amountTotalInvoice'>{Item.fcConvertToUsdTotal != null ? Item.fcConvertToUsdTotal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
        <td align="center" >
          <LightTooltip title="Delete" sx={{}}>
            <IconButton onClick={() => deleteItem(Item.idRow)} >
              <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
            </IconButton>
          </LightTooltip>
          <BlackTooltip title="New-Row" placement="bottom">
            <span>
              <IconButton onClick={() => addItemRow(i)} disabled={reason !== 'Other'}>
                <Add style={{ color: '#202a5a' }} />
              </IconButton>
            </span>
          </BlackTooltip>
        </td>
      </tr>
    )
  });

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
  const AutocompletePaper_2 = useCallback(({ children, ...other }) => (
                            <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                              {children}
                              <div>
                                <button onClick={(e) => handleOpenOpenAutocomplete1(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                  ADD NEW SUPPLIER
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
          <Button variant="contained" color="primary" onClick={() => { window.dispatchEvent(new CustomEvent('gg-force-bypass-unsaved')); if (window.history.length > 1) navigate(-1); else navigate('/ItemPurchaseViewAdmin'); }}>Go Back</Button>
          <Button variant="outlined" onClick={retryLock} sx={{ borderColor: '#93c5fd', color: '#93c5fd', '&:hover': { bgcolor: 'rgba(147, 197, 253, 0.1)', borderColor: '#60a5fa' } }}>Retry</Button>
          {isCEO && (
            <Button variant="outlined" color="error" onClick={forceRelease} sx={{ borderColor: '#ef4444', color: '#ef4444', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)', borderColor: '#dc2626' } }}>Force Unlock / Take Over</Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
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
              update Item Purchase
            </Typography>
            {
              hideBack === 'true' ?
                <IconButton>
                  <ArrowBack style={{ color: 'white' }} />
                </IconButton> :
                <>
                  <IconButton onClick={handleOpenBack}>
                    <ArrowBack style={{ color: 'white' }} />
                  </IconButton>
                  <NotificationVIewInfo />
                </>
            }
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
            <div>
              <form onSubmit={handleOpenUpdateReason}>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2} component={Paper}>
                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          required
                          name='itemPurchaseDate'
                          label='Date'
                          value={dayjs(itemPurchaseDate)}
                          onChange={(date) => setItemPurchaseDate(date)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl sx={{ width: '100%', backgroundColor: 'white' }}>
                      <InputLabel htmlFor="itemPurchaseNumber">Item Purchase Number</InputLabel>
                      <OutlinedInput
                        disabled
                        type='number'
                        id='itemPurchaseNumber'
                        name='itemPurchaseNumber'
                        label='Item Purchase Number'
                        value={'00' + itemPurchaseNumber}
                        startAdornment={<InputAdornment position="start">IP</InputAdornment>}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    {
                      manufacturer !== null ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <p >{manufacturer}</p>
                          <BlackTooltip title="Clear" placement='top'>
                            <IconButton onClick={handleClearCustomer} style={{ position: 'relative', float: 'right' }}>
                              <RemoveCircleOutline style={{ color: '#202a5a' }} />
                            </IconButton>
                          </BlackTooltip>
                        </div>

                      ) : (
                        <Autocomplete
                          disableClearable
                          options={supplier}
                          getOptionLabel={(option) => option.supplierName + ' | ' + option.storeName}
                          renderOption={(props, option) => (<Box {...props}> {option.supplierName} | {option.storeName} </Box>)}
                          onChange={(e, newValue) => { handleChangeSupplier(newValue) }}
                          inputValue={inputValue3}
                          onInputChange={(event, newInputValue) => {
                            setInputValue3(newInputValue);
                          }}
                          filterOptions={(options, { inputValue }) => {
                            const lower = (inputValue || '').trim().toLowerCase();
                            if (!lower) return options;
                            return options.filter((option) => {
                              if (!option) return false;
                              const supp = (option.supplierName || '').toLowerCase();
                              const store = (option.storeName || '').toLowerCase();
                              const desc = (option.description || '').toLowerCase();
                              return supp.includes(lower) || store.includes(lower) || desc.includes(lower);
                            })
                          }}
                          PaperComponent={AutocompletePaper_2}
                          renderInput={(params) => <TextField {...params} label="Manufacturer" required />}
                        />
                      )
                    }
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      id='manufacturerNumber'
                      name='manufacturerNumber'
                      label='Reference '
                      value={manufacturerNumber !== undefined ? manufacturerNumber : ''}
                      onChange={(e) => setManufacturerNumber(e.target.value)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="reason">Reason</InputLabel>
                      <Select
                        required
                        id="reason"
                        value={reason !== undefined ? reason : ''}
                        onChange={(e) => handleReason(e)}
                        name="reason"
                        label="Reason"
                      >
                        <MenuItem value="Project">Project</MenuItem>
                        <MenuItem value="Maintenance">Maintenance</MenuItem>
                        <MenuItem value="Invoice">Invoice</MenuItem>
                        <MenuItem value="Other">Other</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    {
                      reason === 'Project' && (
                        <Autocomplete
                          options={projects}
                          getOptionLabel={(option) => {
                            if (!option) return '';
                            if (typeof option === 'string') return option;
                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                            const proj = option?.projectName || option?.name || '';
                            const projNum = option?.projectNumber !== undefined ? 'P-' + String(option.projectNumber).padStart(6, '0') : '';
                            if (projNum) return cust ? `${projNum} / ${cust} - ${proj}` : `${projNum} / ${proj}`;
                            return cust ? `${cust} / ${proj}` : proj;
                          }}
                          value={projects.find(p => p._id === projectName?._id) || (projectName?.name ? { _id: projectName._id, projectName: projectName.name, name: projectName.name } : null)}
                          isOptionEqualToValue={(option, value) => option?._id === value?._id || option?.projectName === value?.projectName}
                          renderOption={(props, option) => {
                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                            const proj = option?.projectName || '';
                            const desc = option?.description || '';
                            const projNum = option?.projectNumber !== undefined ? 'P-' + String(option.projectNumber).padStart(6, '0') : '';
                            return (<Box {...props}> {projNum ? `${projNum} | ` : ''}{cust} | {proj} | {desc}</Box>);
                          }}
                          onChange={(e, newValue) => { handleChangeProject(newValue) }}
                          inputValue={inputValue2}
                          onInputChange={(event, newInputValue) => {
                            setInputValue2(newInputValue);
                          }}
                          filterOptions={(options, { inputValue }) => {
                            const q = (inputValue || '').toLowerCase();
                            return options.filter((option) => {
                              const cust = (option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '').toLowerCase();
                              const proj = (option?.projectName || '').toLowerCase();
                              const desc = (option?.description || '').toLowerCase();
                              const projNum = option?.projectNumber !== undefined ? ('p-' + String(option.projectNumber).padStart(6, '0')).toLowerCase() : '';
                              return cust.includes(q) || proj.includes(q) || desc.includes(q) || projNum.includes(q);
                            });
                          }}
                          renderInput={(params) => <TextField {...params} label="Project / Client" required />}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                        />
                      )
                    }
                    {
                      reason === 'Maintenance' && (
                        <Autocomplete
                          options={maintenanceList}
                          getOptionLabel={(option) => {
                            if (!option) return '';
                            if (typeof option === 'string') return option;
                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                            const serv = option?.serviceName || option?.name || '';
                            return cust ? `${serv} / ${cust}` : serv;
                          }}
                          value={maintenanceList.find(m => m._id === projectName?._id) || (projectName?.name ? { _id: projectName._id, serviceName: projectName.name, name: projectName.name } : null)}
                          isOptionEqualToValue={(option, value) => option?._id === value?._id || option?.serviceName === value?.serviceName}
                          renderOption={(props, option) => {
                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                            const serv = option?.serviceName || '';
                            return (<Box {...props}> {serv} | {cust}</Box>);
                          }}
                          renderInput={(params) => <TextField {...params} label="Maintenance / Customer" required />}
                          onChange={(e, newValue) => handleChangeService(newValue)}
                          inputValue={inputValue4}
                          onInputChange={(event, newInputValue) => {
                            setInputValue4(newInputValue);
                          }}
                          filterOptions={(options, { inputValue }) => {
                            const q = (inputValue || '').toLowerCase();
                            return options.filter((option) => {
                              const cust = (option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '').toLowerCase();
                              const serv = (option?.serviceName || '').toLowerCase();
                              return cust.includes(q) || serv.includes(q);
                            });
                          }}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                        />
                      )
                    }
                    {
                      reason === 'Invoice' && (
                        <Autocomplete
                          options={invoiceList}
                          getOptionLabel={(option) => {
                            if (!option) return '';
                            if (typeof option === 'string') return option;
                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                            const invNum = option?.invoiceNumber !== undefined ? 'INV-' + String(option.invoiceNumber).padStart(6, '0') : (option?.invoiceName || option?.name || '');
                            return cust ? `${cust} / ${invNum}` : invNum;
                          }}
                          value={invoiceList.find(inv => inv._id === projectName?._id) || (projectName?.name ? { _id: projectName._id, invoiceName: projectName.name, name: projectName.name } : null)}
                          isOptionEqualToValue={(option, value) => option?._id === value?._id || option?.invoiceName === value?.invoiceName}
                          renderOption={(props, option) => {
                            const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                            const invNum = option?.invoiceNumber !== undefined ? 'INV-' + String(option.invoiceNumber).padStart(6, '0') : '';
                            return (<Box {...props}> {invNum} | {cust}</Box>);
                          }}
                          renderInput={(params) => <TextField {...params} label="Invoice / Customer" required />}
                          onChange={(e, newValue) => handleChangeInvoice(newValue)}
                          inputValue={inputValueInvoice}
                          onInputChange={(event, newInputValue) => {
                            setInputValueInvoice(newInputValue);
                          }}
                          filterOptions={(options, { inputValue }) => {
                            const q = (inputValue || '').toLowerCase();
                            return options.filter((option) => {
                              const cust = (option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '').toLowerCase();
                              const invNum = option?.invoiceNumber !== undefined ? ('inv-' + String(option.invoiceNumber).padStart(6, '0')).toLowerCase() : '';
                              return cust.includes(q) || invNum.includes(q);
                            });
                          }}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                        />
                      )
                    }
                    {
                      reason === 'Other' && (
                        <TextField
                          id='description'
                          name='description'
                          label='Description'
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                        />
                      )
                    }
                  </Grid>
                  <Grid item xs={12}>
                    <div>
                      <div style={{ position: 'fixed', zIndex: 1, float: 'right', right: '-6px' }}>
                        <BlackTooltip title="Add" placement="left">
                          <span>
                            <IconButton onClick={addItem} disabled={reason === 'Project' || reason === 'Maintenance'}>
                              <Add className='btn1' style={{ fontSize: '40px' }} />
                            </IconButton>
                          </span>
                        </BlackTooltip>
                      </div>
                      <TableContainer sx={{ marginLeft: '-15px' }}>
                        {
                          reason !== 'Other' ? (
                            <>
                              <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                                <TextField
                                  label='Search'
                                  id='search2'
                                  value={search2}
                                  variant="standard"
                                  onChange={handleSearch2}
                                />
                              </section>
                              <table className='tableInfo10'>
                                <thead>
                                  <tr>
                                    <th>#</th>
                                    <th>Item</th>
                                    <th>Quantity</th>
                                    <th>Price$</th>
                                    <th>Amount Paid</th>
                                    <th>Total Paid</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {tableRows}
                                  <tr>
                                    <td colSpan={2}>Total</td>
                                    <td colSpan={2}>
                                      <FormControl >
                                        <OutlinedInput
                                          id='totalFC'
                                          size="small"
                                          label='Amount Fc'
                                          value={totalFC}
                                          sx={{ width: '150px', backgroundColor: 'white' }}
                                          startAdornment={<InputAdornment position="start">FC</InputAdornment>}
                                        />
                                      </FormControl>
                                    </td>
                                    <td colSpan={1}>
                                      <FormControl >
                                        <OutlinedInput
                                          id='total'
                                          size="small"
                                          label='Amount $'
                                          value={total}
                                          sx={{ width: '120px', backgroundColor: 'white' }}
                                          startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                        />
                                      </FormControl>
                                    </td>
                                    <td >
                                      <FormControl >
                                        <OutlinedInput
                                          id='totalUSD'
                                          size="small"
                                          label='Total USD'
                                          value={isNaN(totalUSD) ? 0 : parseFloat(totalUSD)}
                                          sx={{ width: '120px', backgroundColor: 'white' }}
                                          startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                        />
                                      </FormControl>
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </>
                          ) : (<>
                            <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                              <TextField
                                label='Search'
                                id='search2'
                                value={search2}
                                variant="standard"
                                onChange={handleSearch2}
                              />
                            </section>
                            <table className='tableInfo10'>
                              <thead>
                                <tr>
                                  <th>#</th>
                                  <th>Item</th>
                                  <th>Quantity</th>
                                  <th>Price$</th>
                                  <th>Amount Paid</th>
                                  <th>Total Paid</th>
                                  <th>Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {tableRows2}
                                <tr>
                                  <td colSpan={2}>Total</td>
                                  <td colSpan={2}>
                                    <FormControl >
                                      <OutlinedInput
                                        id='totalFC'
                                        size="small"
                                        label='Amount Fc'
                                        value={totalFC}
                                        sx={{ width: '150px', backgroundColor: 'white' }}
                                        startAdornment={<InputAdornment position="start">FC</InputAdornment>}
                                      />
                                    </FormControl>
                                  </td>
                                  <td colSpan={1}>
                                    <FormControl >
                                      <OutlinedInput
                                        id='total'
                                        size="small"
                                        label='Amount $'
                                        value={total}
                                        sx={{ width: '120px', backgroundColor: 'white' }}
                                        startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                      />
                                    </FormControl>
                                  </td>
                                  <td >
                                    <FormControl >
                                      <OutlinedInput
                                        id='totalUSD'
                                        size="small"
                                        label='Total USD'
                                        value={isNaN(totalUSD) ? 0 : parseFloat(totalUSD)}
                                        sx={{ width: '120px', backgroundColor: 'white' }}
                                        startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                      />
                                    </FormControl>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </>

                          )}

                      </TableContainer>
                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      id='note'
                      name='note'
                      multiline
                      rows={4}
                      value={note !== undefined ? note : ''}
                      label='Note'
                      onChange={(e) => setNote(e.target.value)}
                      sx={{ width: '60%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    {blockedPriceViolations.length > 0 && (
                      <Alert severity="error" sx={{ mb: 1.5, fontWeight: 600 }}>
                        Cannot save: {blockedPriceViolations.map(v => v.message).join(' | ')}. Adjust the purchase cost or enter a New Selling Price ($) above cost.
                      </Alert>
                    )}
                    <button
                      type='submit'
                      className='btnCustomer6'
                      disabled={blockedPriceViolations.length > 0}
                      style={{ width: '100%', opacity: blockedPriceViolations.length > 0 ? 0.5 : 1, cursor: blockedPriceViolations.length > 0 ? 'not-allowed' : 'pointer' }}
                    >
                      Save
                    </button>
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
              <Typography>Do you want to stop creating customer ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop creating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/ItemPurchaseViewAdmin')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
            </Grid>
            <Grid item xs={6}>
              <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{ width: '100%' }}>No</button>
            </Grid>
          </Grid>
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
            <SupplierForm2 onCreateOption={handleCreateCustomer} onClose={handleCloseOpenAutocomplete1} />
          </div>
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
          <form onSubmit={handleSubmit}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id='reason'
                  name='reason'
                  multiline
                  rows={4}
                  value={reason2}
                  onChange={(e) => setReason2(e.target.value)}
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
    </div>
  )
}

export default ItemPurchaseUpdateForm
